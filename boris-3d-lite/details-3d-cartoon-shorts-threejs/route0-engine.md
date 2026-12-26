# Route 0: the shipped `toon` engine

### Route 0: the shipped engine

This style ships with its own engine: `toon` (runtime in `engines/toon/` of the engines folder, its own skill folder in `engine-skills/toon-shorts/`). When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: the cast, sets, faces, fonts and finishing passes described in the main style doc are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md.

```
node TOOLS/engine.mjs new toon my-video          # project from the engine's sample
node TOOLS/engine.mjs timeline my-video          # after captions.mjs: word cues for the engine
node TOOLS/engine.mjs frame my-video --t 1.5     # one still
node TOOLS/engine.mjs check my-video             # every frame drawn once, errors listed
node TOOLS/engine.mjs render my-video --audio out/mix.m4a
```

**Engine id:** `toon` (runs on the host page: `engine.mjs frame / sheet / check / render` all work once the tool waits for
the page to finish loading, see Limits). Sample: `samples/toon` (a dressed kitchen, two characters, face swaps on words).

**project.json settings that matter**
- `format`: `vertical` (default, 1080 x 1920) or `landscape` (1920 x 1080). Any value other than `landscape` is vertical.
- `look`: `cinema` (default: soft key + rim light, depth of field on every shot, warm bloom, vignette, light grain) or
  `clean` (brighter and flatter: less depth of field, no grain, for map and diagram heavy videos).
- Optional, normally left to the look: `post` (bloom, threshold, dof, vignette, grain, ca, sharpen), `captions` (on, size,
  y, words), `camera.drift`, `transitions.duration`, `quality` (0.5 to 1, internal render scale), `brand.color`.
- `characters`: `main` (a cast id or an own character id: who `S.char('main')` is), `custom` (own looks:
  `{ "c_ab12": { name, role, body, skin, hair, top, bottom, shoes, hat, acc } }`), `palette: "white"` (white heads).
- The engine draws captions from `audio/timeline.json` by itself; keep faces out of the band at 66 to 76 % height.

**Read first (paths in the pack)**
1. `engine-skills/toon-shorts/references/engine_api.md` (shot, S.place / S.room / S.prop, S.char + the Actor timeline,
   S.camera framings, S.fx, S.info; section 12 has worked examples to copy)
2. `engine-skills/toon-shorts/references/catalog.md` (cast, poses, gestures, expressions, places) and `references/props.md`
3. `engine-skills/toon-shorts/references/sop.md`, `references/motion.md`, `references/style.md`, then `PITFALLS.md`

**Scene shape:** `shot({ say: 'first words', build(S) {...; return st} })`; `S.at('word')` for every time. Shots are
placed from their `say` words, so the timeline must contain them, in order.

**App-only steps in the skill docs, and what to use instead**
- `check_preview`, `render_frames`, motion frames: `engine.mjs frame <dir> --t <s> --scale 0.5` and `sheet --n 6`;
  several `frame` calls 1/30 s apart for a motion strip. `list_shots`: `engine.mjs info <dir>` (the `shots` list).
- `check_layout`: `node TOOLS/engine.mjs check <dir> --layout` runs the engine's own layout pass and prints its findings
  (cut-off text, overlaps, hidden faces and so on). Still look at a still of every shot.
- Sound events: `node TOOLS/engine.mjs events <dir>` writes what the scenes scheduled to `out/events.json` and a draft
  `cues.engine.json` already mapped to the built-in sounds of `mix.mjs`; review it, then use it as `cues.json`.
- The face pictures ship as images inside the engine (`lib/faces/`): no image generation step is needed.
- "New project" character maker: write `settings.characters.custom` by hand (colours always 6-digit hex).
- Sound (`S.sfx` + `scripts/sound_design.py`, which needs the app's event pass, numpy, scipy and a sound library): the
  host page's `window.suite.events()` returns every scheduled sfx (`{ t, type, gain, pan }`); turn them into a
  `cues.json` for `mix.mjs` (map swish to whoosh, door and impact to thud, sparkle to ding). No music unless asked.
- Crew parts, Ultraedit, `Project settings > Music`: not needed; music is `mix.mjs --music`.

**Limits hit**
- `S.char` look overrides replace whole parts; a second character placed in front of the camera subject hides it: a
  two-shot reads best with `S.camera('creep', { on: [x, 1.2, z], frame: 3.4 })` on a point between them.
- `--verbose` lists `fonts/orbitron.woff2` and `fonts/share-tech-mono.woff2` as missing: the host only probes them. Harmless.
