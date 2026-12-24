# Listening pack CLI

Run the commands from `tools/listening-pack` in PowerShell. Keep each book in its own directory under `work`, including any reference transcripts. Put exports in `output`. Track IDs follow the natural filename order in `raw`, so finish adding audio before transcribing.

The tool uses Python 3.12+, FFmpeg and FFprobe on PATH, and `C:/Program Files/WinRAR/UnRAR.exe` for RARs. Transcription requires the `asr` extra in your Python environment and a locally cached model. You can pass a local model directory to `--model`.

```powershell
uv run --offline --no-project --no-python-downloads python -m listening_pack extract --source "D:/Listening/Book.zip" "D:/Listening/Extra audio" --work work/book
uv run --offline --extra asr --no-python-downloads python -m listening_pack transcribe --work work/book --model small.en --device cpu --compute-type int8 --only 1-5
uv run --offline --extra asr --no-python-downloads python -m listening_pack repair --work work/book --model small.en --device cpu --compute-type int8
uv run --offline --no-project --no-python-downloads python -m listening_pack verify --work work/book --track t001 --reference work/book/reference.txt --best-region
uv run --offline --no-project --no-python-downloads python -m listening_pack build --work work/book --id my-book --title "My Listening Book" --level A2-B1 --out output/my-book.ieltspack
uv run --offline --no-project --no-python-downloads python -m listening_pack inspect output/my-book.ieltspack
```

Use `--source` with one or more ZIPs, RARs, audio files, or folders containing MP3, M4A, or WMA files. Omit `--only` to transcribe all tracks. Use `--force` to redo the selected tracks. The recognizer sometimes skips whole sentences, so run `repair` before `build`: it finds gaps that still contain speech and transcribes only those (`--check` lists them without changing anything). Build requires a transcript for every track. Omit `--best-region` to score against the full reference.

```powershell
uv run --offline --no-project --no-python-downloads python -m unittest discover -s tests -v
```
