import hashlib
import json
import os
import re
import subprocess
import tempfile
from contextlib import contextmanager
from pathlib import Path

AUDIO = {".mp3", ".m4a", ".wma"}


def natural_key(name):
    parts = re.split(r"([0-9]+)", name.casefold())
    return [int(part) if i % 2 else part for i, part in enumerate(parts)], name


def tracks(work):
    raw = work / "raw"
    paths = sorted(
        (p for p in raw.rglob("*")
         if p.is_file() and p.suffix.lower() in AUDIO | {".wav"}),
        key=lambda p: natural_key(p.relative_to(raw).as_posix()),
    )
    return [(f"t{i:03d}", path) for i, path in enumerate(paths, 1)]


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


@contextmanager
def temporary_file(destination):
    destination.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(
        dir=destination.parent, prefix=f".{destination.stem}-",
        suffix=destination.suffix, delete=False,
    ) as handle:
        path = Path(handle.name)
    try:
        yield path
    finally:
        path.unlink(missing_ok=True)


def write_json(path, data):
    with temporary_file(path) as temp:
        temp.write_text(json_text(data), encoding="utf-8")
        os.replace(temp, path)


def json_text(data):
    return json.dumps(data, ensure_ascii=False, allow_nan=False, separators=(",", ":")) + "\n"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def media_command(*args):
    result = subprocess.run(
        args, stdin=subprocess.DEVNULL, capture_output=True,
        encoding="utf-8", errors="replace",
    )
    if result.returncode:
        raise ValueError(f"{args[0]} exited {result.returncode}: {result.stderr.strip()}")
    return result.stdout


def probe(path):
    return float(media_command(
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path,
    ))
