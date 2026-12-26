# Appendix T. Tool scripts

Small Node scripts for this skill. Save each verbatim script from its detail file (see Detail Files) under its file name in a folder named `tools/`; `starter/` files go in `tools/starter/`. Requires Node 18+, ffmpeg, and — installed once, shared — puppeteer (plus three.js for page projects). Blender tools additionally need Blender 5.x and a Python 3 with Pillow.

The page contract every page project must meet: `window.FILM = { width, height, fps, duration }` (all positive) and `window.renderAt(t)` with `t` in seconds. Everything on screen is a pure function of `t` — no clocks, no unseeded randomness.

## Shared library — `tools/lib.mjs`

All other tools import this. It owns: argument parsing (`--flag value`, `--flag=value`, boolean flags), ffmpeg discovery (`FFMPEG` env or PATH/usual locations; duration parsed from ffmpeg's own report, so ffprobe is not needed), one-time shared npm installs into `~/.boris-3d` (override with `BORIS_HOME`; puppeteer-core is accepted where puppeteer is required) so projects stay small, engines-pack discovery (`BORIS_ENGINES`, path remembered by `engine.mjs setup`, plugin pack, or a `boris-3d-engines` folder in usual places), a local static server (ES modules do not load from `file://`; serves three at `/__three/` and falls back to the engine runtime folder), an optional render lock (`BORIS_RENDER_LOCK=<folder>` serializes renders on busy machines), and headless-browser launch (chrome-headless-shell first, full browser fallback; `BORIS_CHROME` forces a specific binary; `--no-sandbox` on Linux, Metal on macOS). `openFilm()` opens `index.html` headless, waits for `window.FILM` + `window.renderAt`, awaits `FILM.ready` and fonts, validates the FILM fields, and captures one PNG per `frameAt(t)` after a compositor frame.

Engine aliases: `pixel-art` → `pixel`, `collage` → `newspaper-collage`, `blender` → `toon-blender`, `paper` → `paper-editorial`.

## Page projects — `new.mjs`, `preview.mjs`, `render.mjs`

`node new.mjs <folder> [--size 1080x1920] [--fps 30] [--dur 10] [--no-install]` creates `index.html` + `shots.js` from `tools/starter/` (substituting width/height/fps/duration), `package.json`, empty `cues.json`/`captions.json`/`words.json`, and `assets/`, `audio/`, `out/`. Allowed fps: 24, 25, 30, 50, 60. First run installs three + puppeteer once into the shared folder. Existing files in the folder are kept, not overwritten.

`node preview.mjs <folder> [--t 2.0 | --times 0.5,3,7 | --sheet 12] [--size WxH] [--cols 4]` writes `out/preview_<t>.png` per time (default: mid-film), or a timestamped sheet `out/sheet.png` (2–60 frames, evenly spaced). Always preview/sheet before a full render.

`node render.mjs <folder> [--audio file] [--size WxH] [--fps 30|60] [--from s] [--to s] [--scale 0.5] [--crf 16] [--out file.mp4] [--keep-frames]` renders headless PNG frames piped to ffmpeg → H.264 `yuv420p` (default crf 16, `+faststart`). Full range → `out/final.mp4`; partial/scaled → `out/draft.mp4`. `--audio` is offset by `--from` and encoded AAC 192k/48kHz. Even dimensions are enforced for yuv420p.

## Captions — `tools/captions.mjs`

Word-timed captions from a voiceover, transcribed locally (nothing uploaded): `node captions.mjs <folder> --audio audio/voice.wav [--script script.txt] [--max-words 3] [--max-chars 18] [--engine name] [--model name] [--lang en] [--estimate] [--words file.json]`. Transcriber order: whisper-cli / whisper-cpp, whisper-ctranslate2, mlx_whisper, whisper (`--engine` picks one; whisper.cpp model via `--model` or `WHISPER_MODEL`). With `--script`, recognised timings are aligned to the script's spelling (warns below 80% matched). If no local transcriber is found — or `--estimate` forces it — timing is spread over the spoken stretches (ffmpeg silencedetect): draft quality only; say so and re-time before publishing. `--words` skips transcription. Captions close at the word/char limit, sentence punctuation, or a pause >0.45 s; each lingers 0.18 s past its last word, minimum 0.3 s, never overlapping the next. Writes `words.json`, `captions.json`, `captions.srt`.

## Mix — `tools/mix.mjs`

Repeatable mix: voice untouched + music bed ducked under the voice (sidechain) + sound effects on cues: `node mix.mjs <folder> [--voice file] [--music file] [--cues cues.json] [--dur s] [--music-gain -14] [--duck 4] [--lufs -14] [--tp -1.5] [--mux video.mp4]`. `cues.json` is `[{ "t": 1.20, "sfx": "pop", "gain": -8 }]` (cue gain defaults to −10 dB); built-in synthesised sounds (no downloads): `pop click tick blip ding thud whoosh riser`. Cue timing: a whoosh peaks at `t`, a riser ends at `t`, every other sound starts at `t`. Output `out/mix.m4a` (48 kHz stereo AAC), two-pass loudnorm to `--lufs` (default −14 for shorts, −16 for long 16:9) with true-peak limit `--tp` (default −1.5). Music fades in 1.2 s and out over min(2.5, dur/4) s. `--mux` also writes `out/final.mp4`.

## Shipped engines — `tools/engine.mjs`

Runs the engines pack (`boris-3d-engines`) without an app: local server + headless browser + ffmpeg. First: `node engine.mjs setup <unzip folder>`, then `where` / `list`. Commands: `new <engine> <folder> [--format portrait|landscape]` (copies the engine's sample; detects whether that engine reads `portrait` or `vertical` for 9:16), `timeline <folder>` (words/captions → `audio/timeline.json` phrases split at pauses ≥0.28 s, ≥0.18 s after a sentence end, or 14 words, plus `audio/script_timed.txt`), `info`, `frame [--t s | --times 1,2] [--scale 0.5]`, `sheet [--n 12]`, `check [--layout]`, `events`, `render [--from s] [--to s] [--fps 30] [--audio file]` (`--verbose` also prints engine progress lines and missing-file requests). A project folder has `project.json` (`engine`, `scenes`, `end`, `settings`), `scenes/*.js`, `audio/timeline.json`; engine files are served from the pack, never copied. `events` writes `out/events.json` and drafts `cues.engine.json` by mapping the engine's sound events to mix.mjs built-ins — review it, then copy over `cues.json`. Engines that bring their own page (`index.html` with `window.FILM`/`renderAt`) delegate `frame`/`sheet`/`render` to preview.mjs/render.mjs. Render mux uses `-t`, not `-shortest` (which can drop sound).

## Blender engine — `tools/blender-engine.mjs`

Runs the toon-blender engine in Blender background mode (`-b --factory-startup --python-exit-code 1`, engine's `engine/run.py` per shot; never opens a window): `setup <folder>`, `where`, `frame <project> --t 1.5 [--scale 0.5] [--samples 16]`, `check <project>`, `render <project> [--from s] [--to s] [--scale 1] [--samples 48] [--audio file]`. Shared options: `--blender <path>` (or `BORIS_BLENDER`/`CZ_BLENDER`), `--python <path>` (or `CZ_PY`; needs Pillow — the engine draws faces with it, without it logs say `CZ FACES MISSING`), `--dry` (print commands, render nothing), `--verbose`. Pack found via `BORIS_BLENDER_PACK`, `blender-engine.mjs setup`, the engines pack, or a `boris-3d-blender-pack` folder. Frames are global at 30 fps, frame 1 = 0.0 s. A project has `project.json` (`engine: toon-blender`), `audio/timeline.json`, and shot files `s01.py`, `s02.py`, … each with a literal `F0, F1 = <first>, <last>` line and a `build(ctx)` function. Shot order: `assemble.json` `shots`, else `project.json` `scenes`, else sorted `s*.py`; dissolves in `assemble.json` pad the outgoing/incoming ranges. `check` builds every shot and reports the contact report (`CZ CLIPCHECK clean`). Render assembles via the engine's `assemble.py` when dissolves/match cuts exist and a Pillow Python is available, else plain cuts, then encodes H.264 at crf 18; logs go to `out/.blender/*.log`.

## Starter files — `tools/starter/`

`index.html`: import map serving three at `/__three/build/three.module.js` and addons at `/__three/examples/jsm/`, with `#film` (picture) and `#overlay` (captions/titles, 2D) canvases. `shots.js`: a working example scene implementing the FILM/renderAt contract — helpers `clamp01`, `lerp`, `ease` (inOut/out/back), `span(t,a,b)`, seeded `seeded(seed)` (mulberry32); draws captions from `captions.json` with a pop-in scale and spoken-word highlighting. Replace the scene, keep the contract.

## Detail Files

- `details/appendix-t/lib.mjs.md` — verbatim `tools/lib.mjs`. Open with `muse.read` when saving the tools or changing shared helpers, pack discovery, server, or browser launch.
- `details/appendix-t/new.mjs.md` — verbatim `tools/new.mjs`. Open when scaffolding a page project.
- `details/appendix-t/preview.mjs.md` — verbatim `tools/preview.mjs`. Open when previewing a single frame, times list, or sheet.
- `details/appendix-t/render.mjs.md` — verbatim `tools/render.mjs`. Open when rendering a page project to MP4.
- `details/appendix-t/captions.mjs.md` — verbatim `tools/captions.mjs`. Open when timing captions from a voiceover or script.
- `details/appendix-t/mix.mjs.md` — verbatim `tools/mix.mjs`. Open when mixing voice, music, and cue sound effects.
- `details/appendix-t/engine.mjs.md` — verbatim `tools/engine.mjs`. Open when running a shipped page engine from the pack.
- `details/appendix-t/blender-engine.mjs.md` — verbatim `tools/blender-engine.mjs`. Open when running the toon-blender engine.
- `details/appendix-t/starter-index.html.md` — verbatim `tools/starter/index.html`. Open when starting a page project shell.
- `details/appendix-t/starter-shots.js.md` — verbatim `tools/starter/shots.js`. Open when adapting the starter scene or its caption drawing.
