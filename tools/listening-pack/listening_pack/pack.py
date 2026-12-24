import math
import os
import re
import zipfile
from datetime import datetime, timezone

from .common import digest, json_text, media_command, probe, read_json, temporary_file, tracks, write_json
from .timing import make_clips, split_sentences, timed_words
from .transcribe import transcript_words

FORMAT = "ielts-listening-pack"
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
TRACK_ID = re.compile(r"t[0-9]{3,}")
ENCODING = "aac-mono-64000-44100-faststart-v1"


def encoded_track(work, track_id, source, fingerprint):
    audio = work / "encoded" / f"{track_id}.m4a"
    metadata = audio.with_suffix(".json")
    if audio.is_file() and metadata.is_file():
        try:
            cached = read_json(metadata)
            if cached == {"source": fingerprint, "encoding": ENCODING, "audio": digest(audio)}:
                return audio
        except (OSError, ValueError):
            pass
    with temporary_file(audio) as temp:
        media_command("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", source,
                      "-map", "0:a:0", "-map_metadata", "-1", "-map_chapters", "-1",
                      "-ac", "1", "-ar", "44100", "-c:a", "aac", "-b:a", "64k",
                      "-movflags", "+faststart", temp)
        audio_hash = digest(temp)
        os.replace(temp, audio)
    write_json(metadata, {"source": fingerprint, "encoding": ENCODING, "audio": audio_hash})
    return audio


def put_file(archive, name, path):
    # Explicit metadata makes ZIP entries independent of local file times and permissions.
    with path.open("rb") as source, archive.open(zipfile.ZipInfo(name), "w", force_zip64=True) as target:
        while chunk := source.read(1024 * 1024):
            target.write(chunk)


def build(work, pack_id, title, level, out):
    require(SLUG.fullmatch(pack_id), "invalid pack id")
    require(out.suffix.lower() == ".ieltspack", "output must have an .ieltspack extension")
    require(title.strip() and level.strip(), "title and level must be nonempty")
    rows = []
    for track_id, source in tracks(work):
        fingerprint = digest(source)
        words = transcript_words(work, track_id, source, fingerprint)
        audio = encoded_track(work, track_id, source, fingerprint)
        duration = round(probe(audio), 3)
        words = timed_words(words, duration)
        sentences = split_sentences(words)
        rows.append(({
            "id": track_id, "title": source.stem, "file": f"audio/{track_id}.m4a",
            "durationSec": duration,
            "avgProb": round(sum(word["p"] for word in words) / len(words), 6) if words else 0,
            "sentences": sentences, "clips": make_clips(sentences, duration, track_id),
        }, audio))
    manifest = {
        "format": FORMAT, "version": 1, "id": pack_id, "title": title, "level": level,
        "createdAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "tracks": [track for track, _ in rows],
    }
    validate_manifest(manifest)
    with temporary_file(out) as temp:
        with zipfile.ZipFile(temp, "w") as archive:
            entry = zipfile.ZipInfo("manifest.json")
            entry.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(entry, json_text(manifest).encode("utf-8"))
            for track, audio in rows:
                put_file(archive, track["file"], audio)
        os.replace(temp, out)
    return manifest


def require(condition, message):
    if not condition:
        raise ValueError(message)


def number(value):
    return type(value) in (int, float) and math.isfinite(value)


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def interval(start, end, lower, upper):
    return (number(start) and number(end) and lower <= start < end <= upper
            and start == round(start, 3) and end == round(end, 3))


def validate_manifest(data):
    require(isinstance(data, dict), "manifest must be an object")
    require(data["format"] == FORMAT and type(data["version"]) is int and data["version"] == 1,
            "unsupported pack format or version")
    require(isinstance(data["id"], str) and SLUG.fullmatch(data["id"]), "invalid pack id")
    require(nonempty(data["title"]) and nonempty(data["level"]), "missing title or level")
    require(nonempty(data["createdAt"]) and "T" in data["createdAt"]
            and datetime.fromisoformat(data["createdAt"]).utcoffset() is not None, "invalid createdAt")
    require(isinstance(data["tracks"], list) and data["tracks"], "pack must have tracks")
    ids = set()
    for track in data["tracks"]:
        track_id = track["id"]
        require(isinstance(track_id, str) and TRACK_ID.fullmatch(track_id) and track_id not in ids,
                "invalid or duplicate track id")
        ids.add(track_id)
        require(nonempty(track["title"]) and track["file"] == f"audio/{track_id}.m4a",
                f"{track_id}: invalid title or file")
        duration = track["durationSec"]
        require(number(duration) and duration > 0 and duration == round(duration, 3),
                f"{track_id}: invalid duration")
        require(number(track["avgProb"]) and 0 <= track["avgProb"] <= 1,
                f"{track_id}: invalid probability")
        sentences = track["sentences"]
        clips = track["clips"]
        require(isinstance(sentences, list) and isinstance(clips, list),
                f"{track_id}: invalid sentences or clips")
        previous_end = 0
        for i, sentence in enumerate(sentences):
            start, end = sentence["start"], sentence["end"]
            require(type(sentence["id"]) is int and sentence["id"] == i and nonempty(sentence["text"])
                    and interval(start, end, previous_end, duration), f"{track_id}: invalid sentence {i}")
            words = sentence["words"]
            require(isinstance(words, list) and 1 <= len(words) <= 18, f"{track_id}: invalid word list")
            word_end = start
            for word in words:
                require(nonempty(word["w"]) and interval(word["s"], word["e"], word_end, end)
                        and number(word["p"]) and 0 <= word["p"] <= 1, f"{track_id}: invalid word")
                word_end = word["e"]
            require(words[0]["s"] == start and word_end == end, f"{track_id}: invalid sentence bounds")
            previous_end = end
        previous_end = covered = 0
        for i, clip in enumerate(clips, 1):
            start, end = clip["start"], clip["end"]
            require(clip["id"] == f"{track_id}-c{i}" and interval(start, end, previous_end, duration),
                    f"{track_id}: invalid clip {i}")
            sentence_ids = clip["sentenceIds"]
            require(isinstance(sentence_ids, list) and sentence_ids
                    and all(type(j) is int for j in sentence_ids)
                    and sentence_ids == list(range(covered, covered + len(sentence_ids)))
                    and sentence_ids[-1] < len(sentences), f"{track_id}: invalid clip coverage")
            first, last = sentence_ids[0], sentence_ids[-1]
            require(start <= sentences[first]["start"] and sentences[last]["end"] <= end
                    and round(sentences[first]["start"] - start, 3) <= 0.15
                    and round(end - sentences[last]["end"], 3) <= 0.15
                    and (first == 0 or sentences[first - 1]["end"] <= start)
                    and (last + 1 == len(sentences) or end <= sentences[last + 1]["start"]),
                    f"{track_id}: invalid clip padding")
            covered += len(sentence_ids)
            previous_end = end
        require(covered == len(sentences), f"{track_id}: clips must cover all sentences")


def inspect(path):
    import json

    with zipfile.ZipFile(path) as archive:
        names = archive.namelist()
        require(len(names) == len(set(names)), "duplicate ZIP entries")
        manifest = json.loads(archive.read("manifest.json").decode("utf-8"))
        validate_manifest(manifest)
        expected = {"manifest.json"}
        for track in manifest["tracks"]:
            entry = archive.getinfo(track["file"])
            expected.add(entry.filename)
            require(entry.compress_type == zipfile.ZIP_STORED and entry.file_size > 0,
                    f"{entry.filename}: expected stored audio")
        require(set(names) == expected, "unexpected ZIP entries")
        bad = archive.testzip()
        require(bad is None, f"ZIP data failed its CRC check: {bad}")
    return manifest
