<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# 2D Stickman 3D Background

Turn a script into a finished vertical Short: flat 2D cartoon characters standing in a bright, stylised 3D world, a camera that never stops moving, one-word captions and a tight, zero-pause voiceover. Everything is built in code from a `plan.json`, so there is nothing to animate by hand and nothing to download.

- **Output:** 1080×1920, 30 fps, H.264 + AAC, −14 LUFS integrated, true peak −2 dBTP. A 16:9 option is one plan key (`"format": "16:9"`).
- **Characters:** camera-facing cards with ink outlines, rubber-hose limbs and three face styles (`pebble`, `round`, `seeded`), lit by the scene.
- **Worlds:** code-built sets (stage, sky, sea, ship, giant wave, lake with canoe, city, 1940s bomber, fire and smoke FX), CC0 textures for surface detail.
- **Camera:** you name a subject, a shot size and an angle; the solver frames it every frame. Long continuous takes, pushes, whips and match-zooms.
- **Checks:** a script checker, a storyboard with automatic checks under every panel, a full-video scan every 0.25 s, a camera-rhythm check and a colour/richness check.

## Requirements

- macOS 15 or later (the engine loads Arial Black and other fonts from the macOS system fonts).
- **Blender 5.2.3 LTS**, on `PATH` as `blender` (or set `BLENDER=/path/to/blender`). Homebrew: `brew install --cask blender`.
- **Python 3.15** with the packages in `requirements.txt` (numpy, opencv-python-headless, pillow, scipy, matplotlib). `./setup.sh` puts them in `.venv`.
- **ffmpeg 9.0.2** on `PATH`: `brew install ffmpeg`.
- **whisper.cpp** (`whisper-cli`) for word timings: `brew install whisper-cpp`, plus the model `ggml-large-v3-turbo-q5_0.bin` in `~/.cache/whisper-models/` (or set `WHISPER_MODEL`).
- For voices: an ElevenLabs account and API key (`ELEVENLABS_API_KEY`), or your own recorded or generated takes.
- For sound effects: your own sound library.

## Setup

```bash
cd 2d-stickman-3d-background
./setup.sh
```

`setup.sh` creates `.venv`, installs the Python packages and prints the Blender, ffmpeg and whisper versions it finds. Every command below runs from the kit folder with:

```bash
PY=.venv/bin/python
```

### First run: the example
`examples/canoe-stand-up/` is a 7-second, three-take Short ("Why you never stand up in a canoe") with its beats, world, storyboard plan and word timings. Run the director stage on it:

```bash
E=examples/canoe-stand-up
$PY -I engine/director.py $E board --jobs 3      # one engine still per take + checks -> $E/board/storyboard_p1.jpg
$PY -I engine/director.py $E promote             # board_plan.json -> plan.json
$PY -I engine/director.py $E scan                # every take checked every 0.25 s -> report
```

Then render it whenever you want the video:

```bash
$PY -I engine/run.py $E/plan.json all --previs --pct 50 --out out/previs.mp4   # greybox previs, half size
$PY -I engine/run.py $E/plan.json all --pct 100 --out out/final.mp4            # full quality
```

The example ships with word timings and no voiceover, so the video plays silent with captions; add a `vo.mp3` to hear it.

## Folder layout

| Path | What it is |
|---|---|
| `engine/` | the engine: `run.py` (render + edit), `director.py` (storyboard, scan, checks), `build.py` (Blender side), `camera.py`, `actors.py`, `poses.py`, `props.py`, `fx.py`, `checks.py`, `rhythm.py`, `look_metrics.py` |
| `engine/sets/` | set builders (`basic`, `world`, `sky`, `sea`, `ship`, `giant_wave`, `capsize`, `slick`, `canoe`, `city`, `plane`, `fire`); contract in `engine/sets/CONTRACT.md` |
| `engine/pebble/`, `engine/seeded/` | face styles |
| `engine/tests/` | one test script per set and module: `blender -b -P engine/tests/test_<name>.py` writes stills to `engine/tests/out/` |
| `kit/` | card characters (`cutout.py`), materials and the locked render preset (`look.py`), set primitives (`setkit.py`) |
| `edit/` | assembly, captions, click checks |
| `scripts/` | script checker, voiceover builder |
| `assets/textures/` | CC0 textures; `assets/models/` model slots for your own props |
| `videos/<slug>/` | one folder per video you make |
| `STYLE_BIBLE.md` | the look: colours, characters, camera, captions, sound, render preset |
| `engine/DIRECTOR_RULES.md` | the staging rules (R0–R17) the storyboard and scan enforce |
| `scripts/SCRIPT_RULES.md` | the writing rules the script checker enforces |
| `engine/plan_schema.md` | every `plan.json` key |
| `engine/README.md` | engine reference: actions, props, FX calls |

## The pipeline

Each video lives in `videos/<slug>/`. Make the folder first:

```bash
V=videos/my-topic
mkdir -p $V scripts/drafts
```

### 1. Script
Write `scripts/drafts/my-topic.md` in the table format at the top of `scripts/check_script.py` (one row per sentence, with a beat tag and a picture). Rules: `scripts/SCRIPT_RULES.md`.

```bash
$PY -I scripts/check_script.py scripts/drafts/my-topic.md          # 0 FAIL before you move on
$PY -I scripts/check_script.py scripts/drafts/my-topic.md --vo     # plain narration text
```

### 2. Voiceover
Put your voice IDs in `voices.json` (one per role: narrator and each speaking character). Write `$V/vo_lines.json`, one entry per line in order:

```json
[{"role": "narrator", "text": "[excited] She slashed every loaf before it went in the oven."},
 {"role": "rival", "text": "[smug] Bread doesn't need a haircut."}]
```

```bash
export ELEVENLABS_API_KEY=...        # or put your own takes in $V/vo_takes/01_narrator.mp3, 02_rival.mp3, ...
$PY -I scripts/make_vo.py $V
```

This writes `$V/vo.mp3` (trimmed, narration ×1.2, characters ×1.08, every line matched to the narration's loudness, zero pauses, −14 LUFS / −2 dBTP), `$V/transcript.txt` and, with whisper-cli installed, `$V/words.json`.

### 3. Beats
```bash
$PY -I engine/director.py $V words        # numbered word timings
```
Write `$V/beats.json`: one beat per clause (1.5–3 s) with the line, the point, the visual, the subject and the take. Then `$V/world.json`, the top-down layout of the world:

```bash
$PY -I engine/director.py $V map          # board/world_map.png
```

### 4. Storyboard
Write `$V/board_plan.json`, the draft plan (cast, takes, sets, actors, beats, camera keys). Then:

```bash
$PY -I engine/director.py $V board --jobs 4      # one real engine still per beat + checks -> board/storyboard_p*.jpg
$PY -I engine/director.py $V board --panels 3,7  # redo some panels after a fix
$PY -I engine/director.py $V look                # colour and richness at final quality -> board/look_checks.txt
```

Each panel shows the narration, the rules in play and the automatic checks in red or green. Approve the board before going on.

### 5. Plan
```bash
$PY -I engine/director.py $V promote             # board_plan.json -> plan.json (the old plan is backed up)
```

### 6. Scan
```bash
$PY -I engine/director.py $V scan                # every take, checked every 0.25 s
$PY -I engine/director.py $V scan --takes T04,T06   # only the takes you fixed
```
It reports framing, hidden subjects, faces under the caption band, clashes with furniture, held props, impact words, pop-ins and more. Fix everything it reports in `board_plan.json`, promote and scan again.

### 7. Previs
```bash
$PY -I engine/run.py $V/plan.json all --previs --pct 50 --out out/previs_v1.mp4
$PY -I engine/rhythm.py $V/out/previs_v1.mp4     # camera rhythm PASS / FAIL
```

### 8. Final render
```bash
$PY -I engine/run.py $V/plan.json stills --takes T03 --at beats     # spot-check stills
$PY -I engine/run.py $V/plan.json all --pct 100 --out out/final_v1.mp4
$PY -I engine/run.py $V/plan.json render --takes T01,T02 --pct 100  # re-render some takes
$PY -I engine/run.py $V/plan.json edit --pct 100 --out out/final_v2.mp4   # re-assemble only
```
The final render uses the locked EEVEE preset in `kit/look.py` (`FINAL`).

### 9. Sound
Add sound-effect cues to `plan.json` and assemble again:

```json
"sfx": [{"t": 3.42, "file": "sfx/whoosh_low.wav", "gain_db": -13, "ss": 0.0, "dur": 0.6, "fade_in": 0.01, "fade_out": 0.1}]
```

```bash
$PY -I engine/run.py $V/plan.json edit --pct 100 --out out/final_v3.mp4
ffmpeg -i $V/out/final_v3.mp4 -vn -af ebur128=peak=true -f null -    # I = -14 LUFS, true peak <= -2 dBTP
```
About one effect a second, every whip gets a low whoosh, the voice sits 14–15 dB over the effects. Full sound rules: `STYLE_BIBLE.md`.

## Driving it with an AI coding agent
`CLAUDE.md` tells an AI coding agent how to run this pipeline from a script: what to write at each step, which commands to run and where to stop for your approval. Open the kit folder in your agent and give it a script or a topic.

## Licence
Personal and commercial use; your videos are yours. No resale or redistribution of the kit. See `LICENSE.md`.
