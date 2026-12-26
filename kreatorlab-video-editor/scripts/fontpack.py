#!/usr/bin/env python3
"""kreatorlab-video-editor · fontpack.py

The release zip carries every font as ONE file, assets/fonts/fonts.pack.json (a claude.ai skill may hold at most 200
files; the build tool packs them). fonts_dir() returns a folder with the real font files:
  - the skill's own assets/fonts when the font files are there (the source tree, or an unpacked copy), else
  - the pack unpacked once into a cache folder, every file checked against its sha256 (byte-identical).
The skill folder itself is never written to (it can be read-only in a Claude chat).

  python3 fontpack.py            # prints the folder (unpacks first if needed)
"""
import base64, hashlib, json, os, shutil, sys, tempfile
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
FONT_EXT = (".ttf", ".woff2", ".otf")


def _has_fonts(d):
    return d.is_dir() and any(f.suffix in FONT_EXT for f in d.iterdir())


def _unpack(raw, key, base):
    out = base / f"fonts-{key}"
    if (out / ".ok").exists():
        return out
    pack = json.loads(raw)
    files, sums = pack["files"], pack.get("sha256", {})
    tmp = base / f".fonts-{key}-{os.getpid()}"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir(parents=True)
    for name, b64 in files.items():
        data = base64.b64decode(b64)
        if name in sums and hashlib.sha256(data).hexdigest() != sums[name]:
            raise ValueError(f"font {name} does not match its checksum")
        (tmp / name).write_bytes(data)
    (tmp / ".ok").write_text(key)
    if out.exists() and not (out / ".ok").exists():
        shutil.rmtree(out, ignore_errors=True)  # left over from an interrupted run
    try:
        tmp.rename(out)
    except OSError:  # another run finished first
        shutil.rmtree(tmp, ignore_errors=True)
        if not (out / ".ok").exists():
            raise
    return out


def fonts_dir():
    src = SKILL / "assets" / "fonts"
    if _has_fonts(src):
        return src
    pack = src / "fonts.pack.json"
    if not pack.exists():
        raise FileNotFoundError(f"no font files in {src} and no fonts.pack.json")
    raw = pack.read_bytes()
    key = hashlib.sha256(raw).hexdigest()[:16]
    bases = [os.environ.get("KREATORLAB_FONTS_CACHE"), Path.home() / ".cache" / "kreatorlab-video-editor",
             Path(tempfile.gettempdir()) / "kreatorlab-video-editor"]
    last = None
    for b in bases:
        if not b:
            continue
        try:
            Path(b).mkdir(parents=True, exist_ok=True)
            return _unpack(raw, key, Path(b))
        except OSError as e:  # not writable here: try the next folder
            last = e
    raise OSError(f"could not unpack fonts.pack.json into a cache folder: {last}")


def font_files():
    return sorted(f for f in fonts_dir().iterdir() if f.suffix in FONT_EXT)


if __name__ == "__main__":
    d = fonts_dir()
    print(d)
    print(f"{len(font_files())} font files", file=sys.stderr)
