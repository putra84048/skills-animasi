# Roblox-style story shorts — Route 0 shipped engine detail

Full Route 0 (`roblox` engine) detail for S15 in `styles/roblox-style-story-shorts.md`. Open when `node TOOLS/engine.mjs where` finds the engines and building a whole video there.

### Route 0: the shipped engine

This style ships with its own engine: `roblox` (runtime in `engines/roblox/` of the engines folder, its own skill folder in `engine-skills/roblox-story-shorts/`). When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: the cast, sets, faces, fonts and finishing passes described in S15 (`styles/roblox-style-story-shorts.md`) are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md.

```
node TOOLS/engine.mjs new roblox my-video          # project from the engine's sample
node TOOLS/engine.mjs timeline my-video          # after captions.mjs: word cues for the engine
node TOOLS/engine.mjs frame my-video --t 1.5     # one still
node TOOLS/engine.mjs check my-video             # every frame drawn once, errors listed
node TOOLS/engine.mjs render my-video --audio out/mix.m4a
```

**Engine id:** `roblox` (block characters with face decals, 9:16 only). Sample: `samples/roblox`.

**It does not run on the host page.** This engine has its own contract (`boot(url)`, scene imports, `ready()`,
`renderAt(t)`), not the shot API the host page expects, and its `vendor/` has no `three.module.js`. So
`engine.mjs frame / check / render` stop with "Failed to fetch dynamically imported module ... engine.js".
What works today: the sample ships an `index.html` runner that defines `window.FILM` and `window.renderAt(t)`, so the
plain film tools render it, once the engine files sit in the project folder:
1. `node engine.mjs new roblox my-short`
2. copy `engines/roblox/{engine.js,models.js,faces,fonts,vendor,sfx,lib}` into `my-short/`, and copy
   `engines/lowpoly/vendor/three.module.js` (three r170) into `my-short/vendor/`
3. `node preview.mjs my-short --times 1.2,3.6` (stills) and `node render.mjs my-short --to 3` (video)

**project.json**
- `settings.format`: `portrait` only (the engine is fixed at 1080 x 1920). `end` = the video length; the runner uses it
  as `FILM.duration`. The engine itself has no other settings: the look is fixed (studs, Nunito captions at 22 % height).
- `scenes`: one or more files that import from `'../engine.js'`. Everything is declared at load time (set, avatars,
  keys, cams), then evaluated at time t. No `shot()`, no `cue()`: write times in seconds from `audio/timeline.json`.

**Read first (paths in the pack)**
1. `engine-skills/roblox-story-shorts/references/api.md` (the whole engine; `engine_api.md` is the same file)
2. `engine-skills/roblox-story-shorts/references/shots.md`, `references/PITFALLS.md`, `references/faces.md`
3. `engine-skills/roblox-story-shorts/examples/sneeze.scene.js` (technique only)

**App-only steps in the skill docs, and what to use instead**
- Captions: the docs use `captions('audio/clean.json')` (a word list `{ words: [{ word, start, end }] }`). With our
  timeline, fetch `../audio/timeline.json` in the scene and pass `captions(null, { words: [...] })` (see the sample).
- `render_frames`: `preview.mjs` with `--times` (full-size PNGs; there is no `--scale`).
- `check_layout` (CLIP / CUT / HIDDEN / CAM): no equivalent. Look at a still in the middle of every shot.
- `check_preview`: `render.mjs` and `preview.mjs` print page errors; an unknown set, prop or face shows there.
- Sound (`sfx()` in the scene, `audio/sfx.json`, `scripts/mix.py`): `sfx()` only records cues. Write `cues.json` with
  the same times and the engine's own files (for example `"sfx": "sfx/boom/vine_boom.wav"`) and run `mix.mjs`.
- `scripts/tighten.py`, `rbxaudio.py`: not needed; write the scene in the voice's own time.

**Limits hit**
- `rel(a, [dx, dy, dz])` cameras at 9 studs still frame one person in 9:16. For a two-shot use world points
  (`pos: [0, 4.6, 17], look: [0, 3.2, 2]`, fov 50) with the two people about 4 studs apart.
- A `label()` over a head lands in the caption zone (top 22 %): leave it out or keep heads low in the frame.
