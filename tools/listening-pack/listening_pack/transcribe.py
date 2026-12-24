import time

from .common import digest, media_command, probe, read_json, temporary_file, tracks, write_json
from .timing import timed_words, word_fields


def transcript_path(work, track_id):
    return work / "transcripts" / f"{track_id}.json"


def transcript_words(work, track_id, source=None, fingerprint=None):
    data = read_json(transcript_path(work, track_id))
    words = data["words"]
    if not isinstance(words, list):
        raise ValueError(f"{track_id}: transcript words must be a list")
    if source is not None and "sourceSha256" in data:
        if data["sourceSha256"] != (fingerprint or digest(source)):
            raise ValueError(f"{track_id}: audio changed since transcription")
    for word in words:
        word_fields(word)
    return words


def create_engine(model, device, compute_type):
    from faster_whisper import WhisperModel

    return WhisperModel(model, device=device, compute_type=compute_type, local_files_only=True)


def transcribe(work, model, device, compute_type, only, force, engine_factory=create_engine):
    selected = [(i, track_id, path) for i, (track_id, path) in enumerate(tracks(work), 1)
                if only is None or only[0] <= i <= only[1]]
    if not selected:
        raise ValueError("no tracks match the selection")

    engine = None
    completed = skipped = failed = 0
    for _, track_id, source in selected:
        begin = time.monotonic()
        duration = None
        try:
            destination = transcript_path(work, track_id)
            fingerprint = digest(source)
            finished = False
            if destination.is_file() and not force:
                try:
                    transcript_words(work, track_id, source, fingerprint)
                    finished = True
                except (OSError, ValueError, TypeError, KeyError):
                    pass
            if finished:
                status = "skipped"
                skipped += 1
            else:
                if engine is None:
                    engine = engine_factory(model, device, compute_type)
                duration = probe(source)
                with temporary_file(destination.with_suffix(".wav")) as decoded:
                    media_command("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", source,
                                  "-map", "0:a:0", "-ac", "1", "-ar", "16000",
                                  "-c:a", "pcm_s16le", decoded)
                    segments, _ = engine.transcribe(str(decoded), word_timestamps=True, vad_filter=True)
                    words = [
                        # faster-whisper trả về số của numpy, JSON và phần kiểm tra cần float thường.
                        {"w": word.word, "s": float(word.start), "e": float(word.end), "p": float(word.probability)}
                        for segment in segments for word in segment.words if word.word.strip()
                    ]
                timed_words(words, duration)
                write_json(destination, {"sourceSha256": fingerprint, "words": words})
                completed += 1
                status = "transcribed"
        except Exception as error:
            failed += 1
            status = "failed (" + " ".join(str(error).splitlines()) + ")"
        elapsed = time.monotonic() - begin
        speed = f"{duration / max(elapsed, 0.001):.2f}x" if duration is not None else "-"
        print(f"{track_id} {source.name}: {status}, {elapsed:.2f}s, speed {speed}", flush=True)
    print(f"Transcribed {completed}, skipped {skipped}, failed {failed}.")
    return int(failed > 0)
