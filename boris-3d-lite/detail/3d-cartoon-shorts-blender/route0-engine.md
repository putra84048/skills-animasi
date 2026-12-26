# Route 0 detail — shipped `toon-blender` engine

Open when using the shipped engine (`node TOOLS/engine.mjs where` finds the engines), headless or Blender-MCP runs of that engine, or checking its project-file/env/render-time limits.

This style ships with its own engine: `toon-blender` (runtime in `engines/toon-blender/` of the engines folder, its own skill folder in `engine-skills/blender-toon-shorts/`). When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: the cast, sets, faces, fonts and finishing passes described in this file are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md.

The Blender cartoon engine is the optional Blender pack (large). It runs in Blender, not in the page host: drive it with `node TOOLS/blender-engine.mjs` or through a Blender MCP connection.

**Status (still unverified at the 2026-12-16 curation): written from the engine's code, not run yet.** Blender would not start on the machine this card was written on, so `blender-engine.mjs` and the sample were checked by reading the code and with `--dry` (it prints the Blender command lines). Do one test frame before you trust it.

**What it is.** 3D cartoon shorts drawn by Blender 5.x (EEVEE): big white heads with drawn faces that change on the words, noodle limbs, ink outlines, a 148-prop library, a flying camera. Each shot is a Python file that the engine's `engine/run.py` runs inside Blender. Engine: `<pack>/engines/toon-blender/`, guide: `<pack>/skills/blender-toon-shorts/` (SKILL.md, then references/engine_api.md). Needs Blender 5.x, a Python 3 with Pillow (the faces are drawn outside Blender) and ffmpeg.

**Headless (recommended).** Start from the sample with `node engine.mjs new toon-blender my-short`, then:
- `node blender-engine.mjs where` shows the Blender, the Pillow Python and the pack it found.
- `node blender-engine.mjs frame my-short --t 1.5` gives one still (half size, 16 samples) in `my-short/out/frame_1.50.png`.
- `node blender-engine.mjs check my-short` builds every shot and prints the contact report (limbs through furniture, nobody on their seat).
- `node blender-engine.mjs render my-short [--from 0 --to 2] [--scale 1 --samples 48] [--audio voice.m4a]` writes `out/final.mp4`.
- `--blender <path>` or `BORIS_BLENDER` picks Blender, `--python <path>` or `CZ_PY` picks the Pillow Python, and `--verbose` prints the whole log. Logs go to `out/.blender/`.
- Underneath, every run is `CZ_PY=<python> <blender> -b --factory-startup --python-exit-code 1 -P <engine>/engine/run.py -- <project>/s01.py --frames 1-30 --scale 0.5 --samples 16 --out <dir>`. That is one Blender per shot, in background mode, with no window.

**Through a Blender MCP connection** (a tool that runs Python in your open Blender). Save your work first, because block 2 empties the open file. Send small blocks. If your tool forgets variables between calls, send blocks 1 to 3 as one call.
1. Setup: `import sys, os, importlib, bpy`; set `ENG='<pack>/engines/toon-blender/engine'` and `PROJ='<project>'`; `os.environ['CZ_PY']='<python with Pillow>'`; `sys.path[:0]=[ENG, PROJ]`; `import cz, char, cam`; reload all three in that order (this clears the old cast list); `sys.modules.pop('cast', None); sys.modules.pop('common', None)`.
2. Clear the scene WITHOUT `cz.reset()`, because it calls `read_factory_settings`, which would also unload the MCP add-on. Use: `for b in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.node_groups): [b.remove(x) for x in list(b)]`.
3. Build (what run.py does): make a `ctx` object with `cz, char, cam`, `args={}`, `lab=cz.LAB`; `ctx.dir = cz.use_scene(PROJ + '/s01.py')`; `ctx.words = cz.words`; load s01.py with `importlib.util.spec_from_file_location` and run `f0, f1 = mod.build(ctx)`. This bakes the faces (they need CZ_PY) and the camera.
4. One frame: `sc = bpy.context.scene`; `sc.eevee.taa_render_samples = 16`; `sc.render.resolution_percentage = 50`; `sc.frame_set(46)`; `sc.render.filepath = PROJ + '/out/mcp_0046.png'`; `bpy.ops.render.render(write_still=True)`.
5. Optional contact report: `import clipcheck; clipcheck.clip_check(char.ALL, f0, f1, step=4)`.
Rendering a frame range in the UI blocks Blender. Render ranges headless with the runner.

**Project files.** `project.json` (`"engine": "toon-blender"`, `"end"`, `"settings": {"format": "portrait"|"landscape"}`), `audio/timeline.json` (phrases with `words: [{w, s, e}]`, read by `cz.words()`), and the shot files at the project root, named letters + digits (`s01.py`). Each shot file has the literal line `F0, F1 = 1, 109` (global frames, 30 fps, frame 1 = 0 s) and `build(ctx)`. Helper modules sit next to them (`cast.py`, `common.py`). `assemble.json` gives the shot order and the dissolves. Optional: a `props/<kind>.py` folder overrides a library prop. The engine writes `faces/` and `.suite/btex/`.

**Settings that matter.** `--samples` = EEVEE TAA samples (engine default 48, 16 for stills, the guide tests at 12). `--scale` = share of 1080x1920 (1920x1080 when the format is landscape). The render engine is always EEVEE, set by `cz.setup()`. Env switches: `CZ_CLIPCHECK=0` skips the contact check, `CZ_AO=0`, `CZ_JITTER=0`, `CZ_SHUTTER`.

**Render times, as the skill's own docs give them** (measured on the original machine, not by us): "Test render: ~1-3 s a frame at 0.4x / 12 samples plus the build (4-8 s)". "Final: ~2.2 s a frame per Blender with 4 in parallel (day sets), ~6.3 s for dense night sets; a 60 s film 35-70 min". "48 -> 24 samples saves only 16-28 %". The guide also says "8-10 Blenders filled a 16 GB card and every frame took 90 s instead of 2", so run at most 4 at a time. The runner runs one at a time.

**Limits.**
- Untested here (see Status above).
- The code uses Blender 5.x names (`BLENDER_EEVEE` and the 5.x shadow and raytracing options); older versions are likely to fail in `cz.setup`.
- Without a Pillow Python the log says `CZ FACES MISSING` and the heads have no faces.
- Dissolves need the Pillow Python too (the engine's `tools/assemble.py`); without it they become cuts.
- No grade, captions or sound in the runner: use `captions.mjs` and `mix.mjs`. The guide's `tools/post.py` is the original finish.
- The guide was written for the desktop app. Where it says render_frames, the preview or export, use `frame` and `render` here.
