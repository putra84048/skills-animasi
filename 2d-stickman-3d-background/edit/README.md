<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# edit — takes → finished vertical short

These scripts use ffmpeg plus PIL, numpy and soundfile. `engine/run.py … edit` writes the edit JSON and calls
`assemble.py` for you; run them by hand from the kit root with `PY=.venv/bin/python` as `$PY -I edit/<script>.py …`.

| script | what it does |
|---|---|
| `captions.py` | turns word timings (and an optional script) into a transparent caption layer: `frames/####.png` plus an optional ProRes 4444 `.mov` |
| `assemble.py` | combines an edit JSON (takes, dissolves, audio, SFX, captions) into a 1080x1920 30 fps H.264 mp4 (yuv420p, AAC 192k, -14 LUFS) |
| `click_scan.py` | finds clicks in a voice track: a sample step counts when it is > 6x the median step of the 10 ms on each side and > 0.01; `--at t1,t2` reports the largest step within ±15 ms of each splice |
| `declick.py` | repairs clicks at voice joins without moving a sample: 2 ms equal-power fade down before each hard cut, 4 ms fade up after it, at automatic hard onsets, at `--at` splice times and at the file edges |

## Caption look (spec)
- **Font: Arial Black** from the system fonts (`/System/Library/Fonts/Supplemental/Arial Black.ttf`), tracking -3 px. A heavy grotesque, not a rounded geometric face.
- Size: 55 px from ascender to baseline (about 76 px Arial Black) at 1080 wide. Baseline at y=1377, so the ink centre sits at 70 % of the height. Centred on the ink width; a group wider than 960 px shrinks to fit.
- White fill, outline 5 px black. Shadow: the outlined shape offset (+4, +5), Gaussian blur 2, opacity 0.9. Edge thickness from the fill to the outer dark edge: 6/9/9/8 px up/down/left/right.
- Every value lives in `captions.CaptionStyle`; `--font` overrides the font path.

## Caption grouping and timing
- One word per caption by default. Auto grouping (no script): articles and determiners (a, the, every…) join the next word. Short subject pronouns and prepositions (<0.2 s) also join the next word. Short particles (in, out <0.15 s) and object pronouns (them <0.35 s) join the previous word. Groups are at most 3 words or 16 characters.
- `--script file.txt` sets the casing, punctuation and digits ("15"). Put `|` between captions to force exact groups. The script is aligned to the transcript with difflib, and words it does not cover keep auto grouping.
- `--sync -0.08` is the default: each caption switches 0.08 s *before* the whisper word start, because whisper onsets run late. For exact TTS alignment timestamps use `--sync 0.05`. The plan key `caption_sync` sets it for `run.py edit`.
- `--captions-json list.json` renders an explicit list `[{"text", "start", "end"}]` instead of word timings.

## Commands
```sh
PY=.venv/bin/python
# caption layer (frames named by absolute timeline frame) + ProRes alpha mov
$PY -I edit/captions.py videos/<slug>/words.json --script videos/<slug>/transcript.txt \
    --t0 0 --t1 64.6 --out videos/<slug>/out/captions --mov
# assemble
$PY -I edit/assemble.py videos/<slug>/edit_p30.json
# clicks at voice joins
$PY -I edit/click_scan.py videos/<slug>/vo.wav --at 20.03,28.27
$PY -I edit/declick.py videos/<slug>/vo.wav videos/<slug>/vo_declicked.wav --at 20.03,28.27
```
For a new assembly use real 5–10 ms equal-power overlap crossfades at every voice splice; `declick.py` is the repair when the sources' extra material isn't available or timing must not change.

## Edit JSON (assemble.py)
Relative paths resolve against the JSON file's folder.
```json
{
  "t0": 0.0, "t1": 64.6, "fps": 30, "size": [1080, 1920], "dissolve_frames": 6,
  "takes": [
    {"frames_dir": "renders/p30/T01", "t_start": 0.0, "t_end": 4.17},
    {"frames_dir": "renders/p30/T02", "t_start": 3.83, "t_end": 8.2, "dissolve_frames": 8},
    {"frames_dir": "renders/p30/T03", "t_start": 8.0, "t_end": 12.4, "dissolve_frames": 0, "white_frames": 6},
    {"video": "clips/T04_f372.mp4", "video_t0": 0.0, "t_start": 12.4, "t_end": 16.0}
  ],
  "audio": {"path": "vo.mp3", "offset": 0.0},
  "sfx": [{"t": 19.74, "file": "sfx/clang.wav", "gain_db": -8}],
  "captions": {"words": "words.json", "script": "transcript.txt", "sync": -0.08, "offset": 0.0},
  "grade": null,
  "lufs": -14, "true_peak": -2,
  "out": "out/my_video.mp4"
}
```
- **Takes.** `####.png` files are named by the absolute frame, `round(t*30)`. A take covers frames `[round(t_start*30), round(t_end*30))`. A missing frame holds the nearest available one, with a warning. A `video` take is decoded first; `video_t0` is the time inside the file of the take's first frame.
- **Joins.** A dissolve of N frames (per take `dissolve_frames`, default 6) is centred on the middle of the overlap `[next.t_start, prev.t_end]`. It is shortened if the overlap is shorter than N. If there is no overlap it becomes a hard cut, with a warning. `0` gives a hard cut on purpose. `white_frames` hides a hard cut inside a dip to white over that many frames each side.
- **Audio.** `timeline_t = audio_t + offset`. SFX cues are mixed under the VO, then loudness uses two-pass loudnorm (I=-14, TP=-2).
- **Captions.** Use one of `{"words","script","sync","offset"}` (rendered on the fly), `{"captions_json"}`, `{"dir": "out/captions"}` (a pre-rendered layer) or `null`.
- **Grade.** `grade` is an optional ffmpeg `-vf` filter string applied to the picture.
- **Size.** `[1920, 1080]` for a 16:9 plan, else 1080x1920.
