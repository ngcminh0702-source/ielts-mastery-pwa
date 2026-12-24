import os
import re
import shutil
import stat
import subprocess
import zipfile
from pathlib import Path, PureWindowsPath

from .common import AUDIO, digest, natural_key, temporary_file

UNRAR = Path("C:/Program Files/WinRAR/UnRAR.exe")


def audio_name(name):
    parts = name.replace("\\", "/").split("/")
    if not parts[0] or ".." in parts or re.search(r"[:\x00-\x1f]", name):
        raise ValueError(f"unsafe archive path: {name!r}")
    if any(p.casefold() == "__macosx" or p.startswith("._") for p in parts):
        return None
    leaf = PureWindowsPath(parts[-1])
    if leaf.suffix.lower() not in AUDIO:
        return None
    if leaf.is_reserved() or any(re.search(r'[<>"|?*]', part) for part in parts):
        raise ValueError(f"unsafe audio path: {name!r}")
    return leaf.name


def save_audio(raw, name, copy_to):
    path = raw / name
    with temporary_file(path) as temp:
        with temp.open("wb") as stream:
            copy_to(stream)
        taken = {p.name.casefold(): p for p in raw.iterdir() if p != temp}
        index = 1
        while path.name.casefold() in taken:
            other = taken[path.name.casefold()]
            if other.is_file() and not other.is_symlink() and digest(other) == digest(temp):
                return other
            index += 1
            leaf = Path(name)
            path = raw / f"{leaf.stem} ({index}){leaf.suffix}"
        os.replace(temp, path)
    return path


def copy_stream(incoming, outgoing):
    with incoming as stream:
        shutil.copyfileobj(stream, outgoing)


def rar_command(command, archive, *files, **kwargs):
    flags = ["-inul"] if command == "p" else ["-c-", "-scf"]
    result = subprocess.run(
        [UNRAR, command, "-cfg-", "-p-", "-@", *flags, "--", archive.resolve(), *files],
        stdin=subprocess.DEVNULL, **kwargs,
    )
    if result.returncode:
        raise ValueError(f"UnRAR {command} exited {result.returncode}: {archive}")
    return result.stdout


def extract(sources, work):
    raw = work / "raw"
    collected = set()
    for source in sources:
        if source.is_dir():
            paths = sorted(source.rglob("*"), key=lambda p: natural_key(p.as_posix()))
            for path in paths:
                if not path.is_file() or path.is_symlink() or path.resolve().is_relative_to(raw.resolve()):
                    continue
                name = audio_name(path.relative_to(source).as_posix())
                if name:
                    collected.add(save_audio(raw, name, lambda out: copy_stream(path.open("rb"), out)))
        elif source.suffix.lower() in AUDIO and source.is_file():
            name = audio_name(source.name)
            if name:
                collected.add(save_audio(raw, name, lambda out: copy_stream(source.open("rb"), out)))
        elif source.suffix.lower() == ".zip":
            with zipfile.ZipFile(source) as archive:
                members = [(audio_name(info.orig_filename), info) for info in archive.infolist()]
                for name, info in sorted(members, key=lambda pair: natural_key(pair[1].filename)):
                    if name and not info.is_dir() and not stat.S_ISLNK(info.external_attr >> 16):
                        collected.add(save_audio(raw, name, lambda out: copy_stream(archive.open(info), out)))
        elif source.suffix.lower() == ".rar":
            listing = rar_command("lb", source, stdout=subprocess.PIPE).decode("utf-8-sig")
            entries = [(entry, audio_name(entry)) for line in listing.split("\n") if (entry := line.removesuffix("\r"))]
            names = [entry.replace("\\", "/").casefold() for entry, name in entries if name]
            if len(names) != len(set(names)):
                raise ValueError(f"ambiguous RAR member names: {source}")
            for entry, name in sorted(entries, key=lambda pair: natural_key(pair[0])):
                if name:
                    collected.add(save_audio(raw, name, lambda out: rar_command("p", source, entry, stdout=out)))
        else:
            raise ValueError(f"expected an audio file, folder, ZIP, or RAR: {source}")
    return sorted(collected, key=lambda p: natural_key(p.name))
