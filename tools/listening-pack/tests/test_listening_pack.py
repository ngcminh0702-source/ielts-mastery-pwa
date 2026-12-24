import io
import json
import random
import shutil
import subprocess
import sys
import tempfile
import unittest
import zipfile
from contextlib import redirect_stdout
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

from listening_pack.common import write_json
from listening_pack.extract import UNRAR, audio_name, extract
from listening_pack.pack import build, inspect
from listening_pack.timing import make_clips, split_sentences, timed_words
from listening_pack.transcribe import transcribe
from listening_pack.wer import clean_reference, normalize, word_errors

UNICODE = "Ti\u1ebfng Vi\u1ec7t"


def word(token, start, end):
    return {"w": token, "s": start, "e": end, "p": 0.95}


def cli(*args):
    return subprocess.run(
        [sys.executable, "-X", "utf8", "-m", "listening_pack", *args],
        capture_output=True, encoding="utf-8",
    )


class TimingTests(unittest.TestCase):
    def test_abbreviations_decimals_initials_and_closing_quote(self):
        tokens = "Mr. J. Smith paid 3.14 at 9.30 yesterday. Did he?\u201d Yes!".split()
        words = [word(token, i, i + 0.25) for i, token in enumerate(tokens)]
        result = split_sentences(words)
        self.assertEqual([s["text"] for s in result], [
            "Mr. J. Smith paid 3.14 at 9.30 yesterday.", "Did he?\u201d", "Yes!",
        ])

    def test_pauses_and_long_sentence_break(self):
        words = [word(token, start, start + 0.1) for token, start in
                 zip("one two three four five six seven".split(), [0, 0.2, 1.4, 1.6, 2.6, 2.8, 4])]
        self.assertEqual([len(s["words"]) for s in split_sentences(words)], [6, 1])
        words = [word("comma," if i == 9 else "word", i * 0.25, i * 0.25 + 0.125)
                 for i in range(25)]
        self.assertEqual([len(s["words"]) for s in split_sentences(words)], [10, 15])
        words[12]["e"] = words[12]["s"] + 0.01
        self.assertEqual([len(s["words"]) for s in split_sentences(words)], [13, 12])

    def test_rounding_zero_width_and_overlapping_asr_words(self):
        words = timed_words([word("First.", 0.0001, 1.0051), word("again", 1.001, 1.001),
                             word("last", 1.9999, 2.0008)], 2.0)
        self.assertEqual([(w["s"], w["e"]) for w in words], [(0, 1.005), (1.005, 1.006), (1.999, 2)])
        self.assertEqual(split_sentences(words)[1]["start"], 1.005)

    def test_seeded_streams(self):
        for seed in range(30):
            with self.subTest(seed=seed):
                rng = random.Random(seed)
                words = []
                now = 0
                for i in range(rng.randrange(380, 700)):
                    duration = rng.uniform(0.18, 0.55)
                    token = f"word{i}" + ("." if rng.random() < 0.12 else "")
                    words.append(word(token, now, now + duration))
                    now += duration + rng.uniform(0.02, 0.6)
                duration = round(now + 1, 3)
                words = timed_words(words, duration)
                sentences = split_sentences(words)
                self.assertEqual([w for s in sentences for w in s["words"]], words)
                self.assertTrue(all(0 < len(s["words"]) <= 18 for s in sentences))
                clips = make_clips(sentences, duration, "t001")
                self.assertEqual([j for c in clips for j in c["sentenceIds"]], list(range(len(sentences))))
                previous = 0
                for clip in clips:
                    start, end = clip["start"], clip["end"]
                    first, last = clip["sentenceIds"][0], clip["sentenceIds"][-1]
                    self.assertLessEqual(previous, start)
                    self.assertLessEqual(end, duration)
                    self.assertLessEqual(start, sentences[first]["start"])
                    self.assertLessEqual(sentences[last]["end"], end)
                    self.assertLessEqual(round(sentences[first]["start"] - start, 3), 0.15)
                    self.assertLessEqual(round(end - sentences[last]["end"], 3), 0.15)
                    self.assertTrue(30 <= round(end - start, 3) <= 60)
                    previous = end

    def test_tail_and_preferred_pause(self):
        sentences = split_sentences([word("Hello.", 0, 39), word("Okay.", 40, 48)])
        self.assertEqual(make_clips(sentences, 48, "t001")[0]["sentenceIds"], [0, 1])
        sentences = split_sentences([word("Hello.", 0, 34), word("Okay.", 36, 39),
                                     word("Goodbye.", 49, 82)])
        self.assertEqual([c["sentenceIds"] for c in make_clips(sentences, 82, "t001")], [[0, 1], [2]])


class ArchiveTests(unittest.TestCase):
    def test_rejects_unsafe_paths_before_copying(self):
        for unsafe in ("../x.mp3", "/x.mp3", "C:/x.mp3", "C:x.mp3", "sub\\..\\x.mp3",
                       "\\\\server\\folder\\x.mp3", "../ignored.txt"):
            with self.subTest(unsafe=unsafe), tempfile.TemporaryDirectory() as directory:
                root = Path(directory)
                source = root / "bad.zip"
                with zipfile.ZipFile(source, "w") as archive:
                    archive.writestr("good.mp3", b"audio")
                    archive.writestr(unsafe, b"bad")
                with self.assertRaisesRegex(ValueError, "unsafe archive path"):
                    extract([source], root / "work")
                self.assertFalse((root / "work" / "raw").exists())

    def test_selection_sort_and_resume_extraction(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            folder = root / "source folder"
            folder.mkdir()
            (folder / "Track 1.m4a").write_bytes(b"folder")
            source = root / f"{UNICODE}.zip"
            with zipfile.ZipFile(source, "w") as archive:
                for name in ("audio/Track 10.mp3", "audio/Track 2.mp3", "extra.txt",
                             "__MACOSX/Skip.mp3", "audio/._Skip.mp3"):
                    archive.writestr(name, name.encode())
                link = zipfile.ZipInfo("link.mp3")
                link.create_system = 3
                link.external_attr = 0o120777 << 16
                archive.writestr(link, "Track 2.mp3")
            for _ in range(2):
                paths = extract([folder, source], root / "work")
                self.assertEqual([p.name for p in paths], ["Track 1.m4a", "Track 2.mp3", "Track 10.mp3"])
            self.assertIsNone(audio_name("dir/._x.m4a"))

    @unittest.skipUnless(UNRAR.with_name("Rar.exe").is_file() and UNRAR.is_file(), "WinRAR required")
    def test_unicode_rar(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            folder = root / UNICODE
            folder.mkdir()
            name = f"{UNICODE} 2.mp3"
            (folder / name).write_bytes(b"payload")
            (folder / "ignore.txt").write_bytes(b"no")
            archive = root / f"{UNICODE} archive.rar"
            subprocess.run([UNRAR.with_name("Rar.exe"), "a", "-cfg-", "-idq", archive,
                            str(Path(UNICODE) / name), str(Path(UNICODE) / "ignore.txt")],
                           cwd=root, capture_output=True, check=True)
            paths = extract([archive], root / "work")
            self.assertEqual([(p.name, p.read_bytes()) for p in paths], [(name, b"payload")])


class TranscribeTests(unittest.TestCase):
    def test_resume_failure_range_and_force(self):
        with tempfile.TemporaryDirectory() as directory:
            work = Path(directory)
            (work / "raw").mkdir()
            for i in (1, 2, 3):
                (work / "raw" / f"Track {i}.mp3").write_bytes(bytes([i]))

            class FakeEngine:
                fail_second = True

                def transcribe(self, path, **options):
                    self_outer.assertEqual(options, {"word_timestamps": True, "vad_filter": True})
                    if "t002" in path and self.fail_second:
                        raise RuntimeError("fake failure")
                    words = [SimpleNamespace(word="Hello.", start=0.1, end=0.8, probability=0.95)]
                    return iter([SimpleNamespace(words=words)]), None

            self_outer = self
            engine = FakeEngine()
            output = io.StringIO()
            with patch("listening_pack.transcribe.probe", return_value=1), \
                    patch("listening_pack.transcribe.media_command") as decode, redirect_stdout(output):
                args = (work, "small.en", "cpu", "int8")
                factory = lambda *args: engine
                self.assertEqual(transcribe(*args, None, False, factory), 1)
                self.assertEqual(decode.call_count, 3)
                self.assertFalse((work / "transcripts" / "t002.json").exists())
                engine.fail_second = False
                self.assertEqual(transcribe(*args, None, False, factory), 0)
                self.assertEqual(decode.call_count, 4)
                self.assertEqual(transcribe(*args, (3, 3), True, factory), 0)
                self.assertEqual(decode.call_count, 5)
                self.assertEqual(transcribe(*args, None, False, lambda *args: self.fail("loaded engine")), 0)
            self.assertIn("Transcribed 2, skipped 0, failed 1.", output.getvalue())
            self.assertIn("Transcribed 1, skipped 2, failed 0.", output.getvalue())
            self.assertIn("Transcribed 0, skipped 3, failed 0.", output.getvalue())
            self.assertEqual(len(list((work / "transcripts").iterdir())), 3)


class WerTests(unittest.TestCase):
    def test_normalization(self):
        self.assertEqual(normalize("I\u2019m sure it won\u2019t cost $12.50 for 1,205 at 3.14!"),
                         normalize("I am sure it will not cost twelve dollars and fifty cents "
                                   "for one thousand two hundred and five at three point one four"))
        self.assertEqual(normalize("\u00a31.25 and \u20ac2 and can't"),
                         normalize("one pound twenty-five pence and two euros and can not"))

    def test_alignment_and_differences(self):
        reference = normalize(clean_reference("Book header\nPage 12\nSpeaker 1: I can't go today.\nNext page"))
        hypothesis = normalize("I cannot go today")
        start, end, changes = word_errors(reference, hypothesis, True)
        self.assertEqual(reference[start:end], hypothesis)
        self.assertFalse(changes)
        _, _, changes = word_errors("a b c d".split(), "a x c e d".split())
        self.assertEqual(changes, {("b", "x"): 1, (None, "e"): 1})
        self.assertEqual(word_errors(["a"], [])[2], {("a", None): 1})


class PackStructureTests(unittest.TestCase):
    def test_pack_writes_manifest_and_audio(self):
        with tempfile.TemporaryDirectory() as directory:
            work = Path(directory)
            (work / "raw").mkdir()
            source = work / "raw" / "Track 01.m4a"
            source.write_bytes(b"audio fixture")
            write_json(work / "transcripts" / "t001.json", {
                "words": [word("Hello.", 0.2, 0.5), word("Goodbye.", 0.6, 0.8)],
            })
            out = work / "structure.ieltspack"
            with patch("listening_pack.pack.encoded_track", return_value=source), \
                    patch("listening_pack.pack.probe", return_value=1):
                expected = build(work, "structure", UNICODE, "A2", out)
            self.assertEqual(inspect(out), expected)
            with zipfile.ZipFile(out) as archive:
                entry = archive.getinfo("audio/t001.m4a")
                self.assertEqual(entry.compress_type, zipfile.ZIP_STORED)
                self.assertEqual(archive.read(entry), b"audio fixture")

@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"), "ffmpeg and ffprobe required")
class BuildTests(unittest.TestCase):
    def test_build_and_inspect(self):
        with tempfile.TemporaryDirectory(prefix=UNICODE + " ") as directory:
            work = Path(directory)
            raw = work / "raw"
            raw.mkdir()
            source = raw / f"{UNICODE} 2.wav"
            subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-f", "lavfi", "-i",
                            "sine=frequency=440:duration=2", source], capture_output=True, check=True)
            write_json(work / "transcripts" / "t001.json", {"words": [
                word("Hello,", 0.2, 0.5), word("world!", 0.6, 0.9),
                word("Again.", 1.1, 1.6),
            ]})
            out = work / "sine.ieltspack"
            args = ("build", "--work", work, "--id", "sine", "--title", UNICODE,
                    "--level", "A2-B1", "--out", out)
            result = cli(*args)
            self.assertEqual(result.returncode, 0, result.stderr)
            original = inspect(out)
            encoded = work / "encoded" / "t001.m4a"
            timestamp = encoded.stat().st_mtime_ns
            first_audio = encoded.read_bytes()
            self.assertLess(first_audio.index(b"moov"), first_audio.index(b"mdat"))
            probe = subprocess.run([
                "ffprobe", "-v", "error", "-show_streams", "-of", "json", encoded,
            ], check=True, capture_output=True)
            stream = json.loads(probe.stdout)["streams"][0]
            self.assertEqual((stream["codec_name"], stream["channels"], stream["sample_rate"]),
                             ("aac", 1, "44100"))
            result = cli(*args)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertEqual(encoded.stat().st_mtime_ns, timestamp)
            rebuilt = inspect(out)
            original.pop("createdAt")
            rebuilt.pop("createdAt")
            self.assertEqual(original, rebuilt)
            with zipfile.ZipFile(out) as archive:
                info = archive.getinfo("audio/t001.m4a")
                self.assertEqual(info.compress_type, zipfile.ZIP_STORED)
                self.assertEqual(archive.read(info), first_audio)
            result = cli("inspect", out)
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("1 tracks, 0.03 minutes, 2 sentences, 1 clips.", result.stdout)

            reference = work / "reference.txt"
            reference.write_text("Page 17\nNarrator: Hello, world! Again.\nNext track", encoding="utf-8")
            result = cli("verify", "--work", work, "--track", "t001",
                         "--reference", reference, "--best-region")
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("Accuracy: 100.00%", result.stdout)

            malformed = work / "bad.ieltspack"
            rebuilt["createdAt"] = "2026-12-24T00:00:00+00:00"
            rebuilt["tracks"][0]["clips"][0]["sentenceIds"] = [1]
            with zipfile.ZipFile(malformed, "w") as archive:
                archive.writestr("manifest.json", json.dumps(rebuilt))
                archive.writestr("audio/t001.m4a", first_audio)
            with self.assertRaisesRegex(ValueError, "invalid clip coverage"):
                inspect(malformed)
