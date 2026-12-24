import argparse
import re
import sys
import zipfile
from pathlib import Path

from .extract import extract
from .gaps import repair
from .pack import TRACK_ID, build, inspect
from .transcribe import transcribe, transcript_words
from .wer import clean_reference, normalize, word_errors


def track_range(value):
    if not re.fullmatch(r"[0-9]+(?:-[0-9]+)?", value):
        raise argparse.ArgumentTypeError("expected a track number or range such as 1-5")
    first, _, last = value.partition("-")
    low, high = int(first), int(last or first)
    if not 1 <= low <= high:
        raise argparse.ArgumentTypeError("expected an ascending, positive track range")
    return low, high


def parser():
    root = argparse.ArgumentParser(prog="python -m listening_pack")
    commands = root.add_subparsers(dest="command", required=True)
    extract_cmd = commands.add_parser("extract", help="collect local listening audio")
    extract_cmd.add_argument("--source", type=Path, nargs="+", action="extend", required=True)

    asr = commands.add_parser("transcribe", help="transcribe selected audio tracks")
    asr.add_argument("--model", default="small.en")
    asr.add_argument("--device", choices=("auto", "cpu", "cuda"), default="auto")
    asr.add_argument("--compute-type", default="default")
    asr.add_argument("--only", type=track_range)
    asr.add_argument("--force", action="store_true")

    fix = commands.add_parser("repair", help="transcribe speech that the first pass skipped")
    fix.add_argument("--model", default="small.en")
    fix.add_argument("--device", choices=("auto", "cpu", "cuda"), default="auto")
    fix.add_argument("--compute-type", default="default")
    fix.add_argument("--check", action="store_true", help="only list the skipped regions")

    build_cmd = commands.add_parser("build", help="encode audio and write a listening pack")
    for field in ("id", "title", "level"):
        build_cmd.add_argument(f"--{field}", required=True)
    build_cmd.add_argument("--out", type=Path, required=True)

    verify = commands.add_parser("verify", help="score a transcript against a reference")
    verify.add_argument("--track", required=True)
    verify.add_argument("--reference", type=Path, required=True)
    verify.add_argument("--best-region", action="store_true")

    for command in (extract_cmd, asr, fix, build_cmd, verify):
        command.add_argument("--work", type=Path, required=True)
    commands.add_parser("inspect", help="validate and summarize a listening pack").add_argument("pack", type=Path)
    return root


def main(argv=None):
    args = parser().parse_args(argv)
    try:
        if args.command == "extract":
            paths = extract(args.source, args.work)
            for path in paths:
                print(path.name)
            print(f"Collected {len(paths)} audio files.")
        elif args.command == "transcribe":
            return transcribe(args.work, args.model, args.device, args.compute_type, args.only, args.force)
        elif args.command == "repair":
            return repair(args.work, args.model, args.device, args.compute_type, args.check)
        elif args.command == "build":
            manifest = build(args.work, args.id, args.title, args.level, args.out)
            print(f"Wrote {args.out} with {len(manifest['tracks'])} tracks.")
        elif args.command == "verify":
            track_id = args.track
            if not TRACK_ID.fullmatch(track_id):
                raise ValueError("expected a track ID such as t001")
            text = args.reference.read_text(encoding="utf-8-sig")
            reference = normalize(clean_reference(text) if args.best_region else text)
            hypothesis = normalize(" ".join(word["w"] for word in transcript_words(args.work, track_id)))
            if not reference:
                raise ValueError("reference has no normalized words")
            if args.best_region and not hypothesis:
                raise ValueError("cannot align an empty transcript to a reference region")
            start, end, differences = word_errors(reference, hypothesis, args.best_region)
            if start == end:
                raise ValueError("alignment has no reference words")
            errors = differences.total()
            wer = errors / (end - start)
            print(f"Accuracy: {max(0, 1 - wer):.2%}  WER: {wer:.2%}  ({errors} errors / {end - start} words)")
            if args.best_region:
                print(f"Reference region: words {start + 1}-{end} of {len(reference)}")
            for (expected, actual), count in differences.most_common(20):
                print(f"{count:4}  {expected or '[insertion]'} -> {actual or '[deletion]'}")
        else:
            rows = inspect(args.pack)["tracks"]
            minutes = sum(track["durationSec"] for track in rows) / 60
            sentences = sum(len(track["sentences"]) for track in rows)
            clips = sum(len(track["clips"]) for track in rows)
            print(f"Valid pack: {len(rows)} tracks, {minutes:.2f} minutes, {sentences} sentences, {clips} clips.")
    except (OSError, ValueError, KeyError, TypeError, zipfile.BadZipFile, RuntimeError) as error:
        print(f"Error: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    raise SystemExit(main())
