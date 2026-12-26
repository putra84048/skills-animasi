# Stick stories — Route 0: shipped engine

stickstory engine commands, settings and limits for S09. Open when using the shipped engine.

## Route 0: the shipped engine

This style ships with its own engine: `stickstory` (runtime in `engines/stickstory/` of the engines folder, its own skill folder in `engine-skills/stickstory-videos/`). When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: the cast, sets, faces, fonts and finishing passes described in this file are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md.

```
node TOOLS/engine.mjs new stickstory my-video          # project from the engine's sample
node TOOLS/engine.mjs timeline my-video          # after captions.mjs: word cues for the engine
node TOOLS/engine.mjs frame my-video --t 1.5     # one still
node TOOLS/engine.mjs check my-video             # every frame drawn once, errors listed
node TOOLS/engine.mjs render my-video --audio out/mix.m4a
```

**Engine id:** `stickstory` (runs on the host page: `engine.mjs frame / sheet / check / render` all work). Sample:
`samples/stickstory` (a kitchen wide with a time label and a pill, a walk in, a close-up with a face change).

**project.json settings that matter**
- `format`: `landscape` (default, 1920 x 1080, letterboxed to 2.0:1) or `vertical` (1080 x 1920, no letterbox).
  Only the exact word `vertical` gives 9:16: `portrait` comes out landscape.
- `look`: `story` (default: soft depth of field, warm practical glows, film grain, vignette) or `clean` (flatter, no grain).
- Optional: `letterbox: false` (never, in this style), `captions` (off by default; on, size, y, words), `post` (bloom,
  threshold, dof, vignette, grain, sharpen), `camera.drift`, `transitions.duration`, `quality`, `brand.color`,
  `hud.items` (the persistent counter), `characters.main` / `characters.custom` (own looks).
- The engine animates on 1s at 24 fps (`const F = 1 / 24` in scenes) and exports at 30 fps.

**Read first (paths in the pack)**
1. `engine-skills/stickstory-videos/references/engine_api.md` (shot, S.place, S.char + the Actor timeline, camera framings,
   overlays: S.label, S.pill, S.counter, S.tag; S.info, S.fx, hand inserts; section 17 lists the examples that ran)
2. `engine-skills/stickstory-videos/references/catalog.md` (44 places with their spots and cams, cast, poses, faces, props)
3. `engine-skills/stickstory-videos/PITFALLS.md`, then `references/storyboard.md`, `references/motion.md`, `references/style.md`

**Scene shape:** `shot({ say: 'first words', build(S) {...; return st} })`; the cut lands 2 frames before the words.
Places hand out named spots (`'door'`, `'chair1'`) and cameras (`P.cam.wide`, `P.cam.full`).

**App-only steps in the skill docs, and what to use instead**
- `check_preview`, `render_frames`, motion frames: `engine.mjs frame <dir> --t <s> --scale 0.5` and `sheet`;
  frames 1/24 s apart for a strip. `list_shots`: `engine.mjs info <dir>`.
- The "narration tool" (every word with its time): read `audio/timeline.json` (from `captions.mjs` + `engine.mjs timeline`).
- `check_layout`: `node TOOLS/engine.mjs check <dir> --layout` runs the engine's own layout pass and prints its findings
  (cut-off text, overlaps, hidden faces and so on). Still look at a still of every shot.
- Sound events: `node TOOLS/engine.mjs events <dir>` writes what the scenes scheduled to `out/events.json` and a draft
  `cues.engine.json` already mapped to the built-in sounds of `mix.mjs`; review it, then use it as `cues.json`.
- Sound (`S.sfx`, `audio/beds.json`, `scripts/sound_design.py`): the app runs that pass. Use `window.suite.events()` for
  the scheduled sfx, write a `cues.json` for `mix.mjs` (built-in pop click tick blip ding thud whoosh riser; map door to
  thud, swish to whoosh) and add a quiet `--music` bed if wanted.
- Crew parts and Ultraedit: not needed for one person; one scene file per chapter.

**Limits hit**
- `a.walk('entry')` in the kitchen walked the hero out of the frame; walking to another person (`you.walk(pip, t)`)
  stops 2.4 heads short and stays in the wide.
- `S.stamp` and stamp options exist in the engine but are banned by the style.
- `--verbose` lists `fonts/orbitron.woff2` and `fonts/share-tech-mono.woff2` as missing: the host only probes them. Harmless.
