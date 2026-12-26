#!/bin/bash
# 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md.
# Creates .venv with the Python packages and checks Blender, ffmpeg and whisper-cli.
set -e
cd "$(dirname "$0")"
PYTHON=${PYTHON:-python3}
"$PYTHON" -m venv .venv
.venv/bin/python -m pip install --quiet --upgrade pip
.venv/bin/python -m pip install --quiet -r requirements.txt
echo "python:  $(.venv/bin/python --version)"
echo "blender: $(${BLENDER:-blender} --version 2>/dev/null | head -1 || echo 'NOT FOUND: install Blender 5.2.3 LTS and put blender on PATH, or set BLENDER')"
echo "ffmpeg:  $(ffmpeg -version 2>/dev/null | head -1 | cut -d' ' -f1-3 || echo 'NOT FOUND: brew install ffmpeg')"
echo "whisper: $(command -v whisper-cli || echo 'not found (needed for word timings): brew install whisper-cpp')"
echo "Ready. Next: .venv/bin/python -I engine/director.py examples/canoe-stand-up board --jobs 3"
