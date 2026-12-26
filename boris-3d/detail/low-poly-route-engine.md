# Low-poly shorts — Route 0: shipped engine

Open when `node TOOLS/engine.mjs where` finds the engines and you will build a whole video with the `lowpoly` engine instead of hand-rolling three.js/Blender.

This style ships with its own engine: `lowpoly` (runtime in `engines/lowpoly/` of the engines folder, its own skill folder in `engine-skills/lowpoly-shorts/`). When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: the cast, sets, faces, fonts and finishing passes described in the main style sheet (`styles/low-poly-shorts.md`) are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md.

```
node TOOLS/engine.mjs new lowpoly my-video          # project from the engine's sample
node TOOLS/engine.mjs timeline my-video          # after captions.mjs: word cues for the engine
node TOOLS/engine.mjs frame my-video --t 1.5     # one still
node TOOLS/engine.mjs check my-video             # every frame drawn once, errors listed
node TOOLS/engine.mjs render my-video --audio out/mix.m4a
```

**Engine id:** `lowpoly` (runs on the host page: `engine.mjs frame / sheet / check / render` all work). Sample: `samples/lowpoly`.

**project.json settings that matter**
- `format`: `vertical` (default, 1080 x 1920) or `landscape` (1920 x 1080). Any value other than `landscape` is vertical.
- `look`: `bright` (daylight, saturated sets, 320 px internal render, small yellow lowercase captions) or `moody` (dark
  rooms, warm key light, 270 px render, heavy sharpening, colour fringe, vignette, bold white captions).
- Optional, normally left to the look: `render.short` (internal pixels, 160 to 720), `post` (sharpen, ca, bloom, vignette,
  grain), `captions` (on, size, y, case), `camera` (push, shake), `transitions.duration`, `ps1` (snap, affine, dither),
  `brand.color` ('#rrggbb').
- The engine draws captions from `audio/timeline.json` by itself. Never "fix" the soft low-res upscale: it is the style.

**Read first (paths in the pack)**
1. `engine-skills/lowpoly-shorts/references/engine_api.md` (shot, S.person, sets, kit, callouts, cameras, transitions)
2. `engine-skills/lowpoly-shorts/references/library.md` and `references/motion.md` (asset ids, the mocap clip names)
3. `engine-skills/lowpoly-shorts/references/style.md`, then `PITFALLS.md`

**Scene shape:** `shot({ say: 'first words', set: 'office', build(S) {...}, trans })`. Shots are timed from their words
in the timeline (`say`), so the timeline must contain the scene's words. Library ids are plain strings in the scene
files: the engine scans and preloads them from `__lib/` (served by engine.mjs from `engines/lowpoly/library`).
The hero is `S.person({ ...HERO })` from `models.js`; without the app the main character falls back to the roster default.

**App-only steps in the skill docs, and what to use instead**
- `check_preview`, `render_frames`: use `engine.mjs frame <dir> --t <s> --scale 0.5` (or `--times a,b,c`) and `sheet`.
- `check_layout`: `node TOOLS/engine.mjs check <dir> --layout` runs the engine's own layout pass and prints its findings
  (cut-off text, overlaps, hidden faces and so on). Still look at a still of every shot.
- Sound events: `node TOOLS/engine.mjs events <dir>` writes what the scenes scheduled to `out/events.json` and a draft
  `cues.engine.json` already mapped to the built-in sounds of `mix.mjs`; review it, then use it as `cues.json`.
- `lowpoly_asset` search / add / credits: not available. Search `engines/lowpoly/library/index.json` (ids, kinds, tags,
  licence) and look at `engines/lowpoly/library/previews/*.webp`. New models: put the .glb in the project's own
  `library/` folder (engine.mjs serves it before the pack library at `__lib/`) with its own index entry.
  Credits: the CC-BY authors are in `engines/lowpoly/library/CREDITS.json`; copy the lines for the ids you used.
- Sound design (`sfx()` in scenes, `scripts/sound_design.py`): the engine's `sfx()` calls make no sound outside the app.
  Write a `cues.json` by hand from the same picture times and run `mix.mjs` (built-in pop click tick blip ding thud
  whoosh riser). No music bed, as the skill says.
- Captions: none to do; the engine draws them. For real narration run `captions.mjs`, then `engine.mjs timeline <dir>`.

**Known limits**
- `--verbose` lists `fonts/orbitron.woff2` and `fonts/share-tech-mono.woff2` as missing: the host page only probes for
  them, the engine uses its own Inter fonts. Harmless.
- `S.callout(..., { x, y })` is not a thing: a callout with no `on` sits at 30 % height; nudge it with `dx` / `dy`.
- A seated typing person: `person.sit({ pos: [0, .45, -.75], ry: Math.PI }, { enter: false, clip: 'G_Typing_Seated_Loop' })`
  in the office set, camera `side` 60 to 90 (from behind, the chair back hides him).
