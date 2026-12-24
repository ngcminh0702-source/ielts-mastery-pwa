"""Tìm và chép lại những đoạn có người nói mà lượt nhận dạng đầu bỏ sót."""
import time

from .common import digest, read_json, tracks, write_json
from .timing import timed_words
from .transcribe import create_engine, transcript_path, transcript_words

RATE = 16000
MIN_GAP = 4.0
MIN_SPEECH = 2.0
MIN_CONFIDENCE = 0.5


def missed_regions(words, speech, duration):
    """Khoảng trống dài giữa hai từ mà bên trong vẫn có tiếng nói, trả về (đầu, cuối) theo giây."""
    regions = []
    edges = [0.0, *(value for word in words for value in (word["s"], word["e"])), duration]
    for left, right in zip(edges[::2], edges[1::2]):
        if right - left < MIN_GAP:
            continue
        inside = [(max(start, left), min(end, right)) for start, end in speech if min(end, right) - max(start, left) > 0.3]
        if sum(end - start for start, end in inside) >= MIN_SPEECH:
            regions.append((max(left, inside[0][0] - 0.2), min(right, inside[-1][1] + 0.2)))
    return regions


def drop_invented(found):
    """Whisper hay bịa câu chào kết và lặp mãi một từ khi đoạn cắt có nhạc hoặc im lặng."""
    plain = ["".join(c for c in word["w"].lower() if c.isalnum()) for word in found]
    for i in range(len(plain)):
        if plain[i:i + 3] == ["thanks", "for", "watching"] or (plain[i] and plain[i:i + 4] == [plain[i]] * 4):
            return found[:i]
    return found


def merge(words, found, region):
    """Chèn các từ mới vào đúng chỗ, bỏ từ nào lấn ra ngoài khoảng trống."""
    left, right = region
    fresh = []
    for word in found:
        start, end = max(left, word["s"]), min(right, word["e"])
        if end >= start and word["s"] < right and word["e"] > left:
            fresh.append({**word, "s": start, "e": end})
    if not fresh or sum(word["p"] for word in fresh) / len(fresh) < MIN_CONFIDENCE:
        return words, 0
    at = next((i for i, word in enumerate(words) if word["s"] >= right - 0.001), len(words))
    return [*words[:at], *fresh, *words[at:]], len(fresh)


def repair(work, model, device, compute_type, check_only=False, engine_factory=create_engine):
    from faster_whisper.audio import decode_audio
    from faster_whisper.vad import VadOptions, get_speech_timestamps

    engine = None
    total = added = 0
    for track_id, source in tracks(work):
        path = transcript_path(work, track_id)
        if not path.is_file():
            continue
        words = transcript_words(work, track_id, source, digest(source))
        audio = decode_audio(str(source), sampling_rate=RATE)
        duration = len(audio) / RATE
        speech = [(part["start"] / RATE, part["end"] / RATE)
                  for part in get_speech_timestamps(audio, VadOptions(min_silence_duration_ms=500))]
        regions = missed_regions(words, speech, duration)
        total += len(regions)
        for region in regions:
            note = f"{track_id} {region[0]:.1f}-{region[1]:.1f}s"
            if check_only:
                print(note, flush=True)
                continue
            if engine is None:
                engine = engine_factory(model, device, compute_type)
            begin = time.monotonic()
            clip = audio[int(region[0] * RATE):int(region[1] * RATE)]
            segments, _ = engine.transcribe(clip, language="en", word_timestamps=True, condition_on_previous_text=False)
            found = [{"w": word.word, "s": float(word.start) + region[0], "e": float(word.end) + region[0], "p": float(word.probability)}
                     for segment in segments for word in segment.words if word.word.strip()]
            found = drop_invented(found)
            words, count = merge(words, found, region)
            added += count
            text = "".join(word["w"] for word in found).strip()
            print(f"{note}: +{count} words, {time.monotonic() - begin:.1f}s | {text}", flush=True)
        if regions and not check_only:
            timed_words(words, duration)
            write_json(path, {**read_json(path), "words": words})
    print(f"{total} missed regions, {added} words added.")
    return 0
