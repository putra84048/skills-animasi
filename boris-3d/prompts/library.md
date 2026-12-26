# Prompt library

68 numbered prompts (P01–P68) in 17 categories for the Boris 3D skill. This file is the short map; the full prompt texts live in the detail files listed at the end, and the same texts appear verbatim under "Shot cards" in each style file. `INDEX.md` in this folder tabulates every prompt's title, what it makes, its route, and its style file.

## How to use

- Paste one prompt after `/boris-3d`, change the parts in square brackets (each has an example value you can keep), and send. Or name it: `/boris-3d use P23 about volcanoes`.
- The first prompt in most categories makes a whole video; the rest make single shots or beats to drop into one. Categories that differ: 3D reconstruction has two whole-film prompts (P17 bright clay, P18 dark investigation), and the editing kits (P65–P68) work on the user's own footage instead of building scenes.
- Route is stated per prompt. three.js is the default; "either (better: …)" means the named route is preferred; Blender prompts (P33–P36, and P20 for hand contacts) need a Blender MCP connection; P65–P68 run on ffmpeg plus an overlay page.
- Nearly every prompt ends with a Checks line asking for test frames before rendering. Keep that habit: show the named frames, then render.

## Categories at a glance

| Prompts | Category | Pick it when | Default route |
|---|---|---|---|
| P01–P04 | Pixel art explainer | 16:9 explainer at low internal resolution (640x360 or 480x270) upscaled hard, limited palette, dithered fog | three.js |
| P05–P08 | Newspaper collage | Front-page explainer from paper panels, cut-out engravings, halftone 0.07, looping finale | three.js |
| P09–P12 | Flat explainer | Flat-vector science explainer with one recurring character and word-colour coding; vertical except the landscape hub diagram P11 | three.js |
| P13–P16 | MS Paint stick figures | Scribbly paint-program history, drawn at 960x540 doubled, hard cuts, voice only | three.js |
| P17–P22 | 3D reconstruction | Real event or journey restaged: bright clay tabletop (P17, P19, P21) or dark investigation look with mannequins, maps and documents (P18, P20, P22) | three.js; Blender for P20 hand contacts |
| P23–P27 | Low poly shorts | Vertical game-capture look, one shot per clause; Bright (320x568, flat daylight) or Moody (270x480, near-black rooms, warm key) | three.js |
| P28–P32 | 3D cartoon shorts (three.js) | Big-headed cartoon hero, dense sets, Cinema look (or Clean in P31), faces swap on the word | three.js |
| P33–P36 | 3D cartoon shorts (Blender) | Same cartoon family with soft film light, depth of field and lip-sync in EEVEE | Blender MCP |
| P37–P40 | Stick stories | "What if you…" silhouette stories with cream faces, running counters and maps; letterboxed 2.0:1 except the vertical night walk P40 | three.js |
| P41–P44 | Editorial paper collage | Vertical desk-collage essay: boards, pins, tape, halftone 0.14, one text animation at a time | three.js (Blender option in P44) |
| P45–P48 | PS1-style low-poly film | 16:9 first-generation-console film, 960x540 upscaled x2, vertex snap, pixel captions | three.js |
| P49–P52 | PS1-style shorts | The same console look as a vertical hard-cut short, drawn at 540x960 | three.js |
| P53–P56 | Hand-drawn ink and watercolour | Calm landscape essay on paper, ink lines boiling every 3 frames, washes under the ink | three.js |
| P57–P60 | Editorial mind reel | Monochrome kinetic-print reel, paper and dark chalk worlds, hero words landing on the voice | three.js (HTML/canvas page) |
| P61–P64 | Roblox-style story shorts | Vertical block-character rule stories, captions in the top 22%, boom on punchlines | three.js |
| P65–P66 | Talking-head recut | Tighten the user's own recording: script-first cuts, last clean take of each needed sentence, 20 ms crossfades | ffmpeg + overlay page |
| P67–P68 | Intro edit | On-camera intro with dark glass UI cards beside the speaker, one zoom per beat | ffmpeg + overlay page |

## Detail Files

Open with `muse.read` when the user names a prompt number or asks for that style's full prompt text. Each file holds the complete, verbatim prompt blocks (Makes / Route / Settings / full text) for its category.

- `~/workspace/custom-skills/boris-3d/prompts/detail/pixel-art-explainer.md` — P01–P04 pixel art explainer. Open for palette, upscaling and HUD prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/newspaper-collage.md` — P05–P08 newspaper collage. Open for front-page, ransom-hook and finale-loop prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/flat-explainer.md` — P09–P12 flat explainer. Open for the vertical science short and its single shots.
- `~/workspace/custom-skills/boris-3d/prompts/detail/ms-paint-stick-figures.md` — P13–P16 MS Paint stick figures. Open for paint-program history prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/3d-reconstruction-bright-clay-tabletop-and-dark-investigation.md` — P17–P22 3D reconstruction. Open for bright clay and dark investigation prompts, including terrain and route maps.
- `~/workspace/custom-skills/boris-3d/prompts/detail/low-poly-shorts-game-capture-people-one-shot-per-clause.md` — P23–P27 low poly shorts. Open for Bright/Moody game-capture prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/3d-cartoon-shorts-three-js.md` — P28–P32 3D cartoon shorts (three.js). Open for big-headed hero prompts in three.js.
- `~/workspace/custom-skills/boris-3d/prompts/detail/3d-cartoon-shorts-blender.md` — P33–P36 3D cartoon shorts (Blender). Open for the Blender/EEVEE versions.
- `~/workspace/custom-skills/boris-3d/prompts/detail/stick-stories-what-if-you-silhouette-stories.md` — P37–P40 stick stories. Open for "What if you…" silhouette prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/editorial-paper-collage.md` — P41–P44 editorial paper collage. Open for desk-collage prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/ps1-style-low-poly-film.md` — P45–P48 PS1-style low-poly film. Open for 16:9 console-film prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/ps1-style-shorts-vertical-hard-cuts-wobbling-low-res-3d.md` — P49–P52 PS1-style shorts. Open for vertical console-short prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/hand-drawn-ink-and-watercolour.md` — P53–P56 hand-drawn ink and watercolour. Open for ink-and-wash essay prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/editorial-mind-reel-monochrome-kinetic-print.md` — P57–P60 editorial mind reel. Open for monochrome kinetic-type prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/roblox-style-story-shorts-block-characters.md` — P61–P64 Roblox-style story shorts. Open for block-character story prompts.
- `~/workspace/custom-skills/boris-3d/prompts/detail/talking-head-recut.md` — P65–P66 talking-head recut. Open for editing the user's own footage into a tight tutorial or clip.
- `~/workspace/custom-skills/boris-3d/prompts/detail/intro-edit.md` — P67–P68 intro edit. Open for glass-card intro prompts.
- `~/workspace/custom-skills/boris-3d/prompts/INDEX.md` — per-prompt table (title, makes, route, style file). Open to find which prompt or style file matches a request without reading the full texts.
