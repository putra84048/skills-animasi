# Detail: S06 fingerprint, cast, stages, motion, words, sound, and routes

Source lines 2777-3144 of boris-3d-skill.md (pre-curation 2026-12-16), preserved verbatim except code blocks moved to `s06-code-snippets.md`. Open with `muse.read` when exact values, route steps, or Route 0 engine details beyond the core summary are needed.

### Fingerprint

| Property | Value |
|---|---|
| Aspect | 9:16 default; 16:9 as a reframed second version (re-aim every camera, never just crop) |
| Master resolution | 1080 x 1920 (or 1920 x 1080) |
| Internal render | Short side 320 px (Bright: 320 x 568) or 270 px (Moody: 270 x 480); long side = short x 16/9 rounded to even. Usable range 240 to 540 px short side; below 240 faces stop reading, above 540 the look turns clean |
| Upscale | Bilinear (soft), NOT nearest. The softness is the style; never "fix" it |
| Frame rate | 30 fps, every frame animated (mocap motion is smooth) |
| Palette, Bright | sky `#659dda`, horizon haze `#dcebf9`, grass `#808851`, caption yellow `#f0f000`, fact yellow `#ffd21a`, hazard `#f2c200`, void teal `#34808d`, void purple `#4e0170`, void red `#440201`, radio green `#3cff3c`, skin `#e0ac8a`, brand accent `#f0c000` |
| Palette, Moody | room black `#070408`, fog `#06080f`, navy `#0a192f`, felt `#0f5a2a` / `#024a1c`, dealer red `#ab3a27`, loss red `#e8231d`, chip blue `#536b9d`, gold `#c69c73`, lamp `#ffcf86`, money green `#36e24a`, cream `#efe6d2` (use instead of white paper), ink `#101014` |
| Callout colours | gain `#36e24a`, loss `#e8231d`, fact `#ffd21a`, also blue `#3aa0ff`, orange `#ff8a1c`, pink `#ff4fa3`, cyan `#3ff0ff`; UI panel blue `#2186e8` |
| Fonts | Inter 700 / 800 (any similar open-licence heavy grotesque) for captions and numbers; an original 5 x 7 pixel font (capitals, digits, `$ % + - / : ! ?`) for 8-bit banners and labels |
| Camera | Vertical FOV 56 deg default Bright (about 22.6 mm on a 24 mm-tall sensor), 42 deg default Moody (31 mm); face close-up 72 deg Bright (16.5 mm, wide-angle face) / 42 deg Moody; insert 50 deg + 14 deg dutch; POV 68 deg; low 64 deg; FOV never above 84 deg. Subject fills 74% of frame height by default (face 74%, insert 62%, wide 45%, low 70%, top-down 60%) |
| Light, Bright | Hemisphere sky `#dcebf9` / ground `#8c8a62` at 2.1; one directional `#fff3e0` at 1.6 from (4, 9, 6) aimed at (0, 0.8, 0); NO shadows; outdoors ambient 2.1, interiors 1.5 |
| Light, Moody | Hemisphere `#2a3f66` / `#0a0a12` at 0.55; one warm spot `#ffc98a` at 40 to 80 (45 default), range 20 m, cone 42 to 46 deg, penumbra 0.65, decay 1.6, 3 m above and in front of the SUBJECT and following it shot by shot; blue rim fill directional `#4a6fb0` at 0.45 from (-5, 4, -3); visible lamps = emissive bulb + point light `#ffc070` 9, range 7 m, decay 1.8; neon pair `#ff2fb0` / `#2fe0ff` at 18 for club rooms |
| Shadows | Bright: none. Moody: soft shadows, 1024 map, blur radius 4, bias -0.0006, normal bias 0.03 |
| Fog | Bright exteriors: linear haze `#c9dcef` from 30 m to about 260 m. Moody interiors: exponential `#06080f`, density 0.05, background the same colour |
| Sharpen | Unsharp at internal res: `c + k * 1.7 * (c - mean of 4 neighbours)`; k = 0.28 Bright, 0.75 Moody (Moody shows clear 1 px halos) |
| Chroma fringe | Red and blue sampled outward / inward from centre; offset = ca x 1 internal px x (1.2 + 6 r^2); ca 0.35 Bright, 1.0 Moody (about 1 px at the centre, 2 to 3 px at the corners). Overlay text gets 55% of the same fringe |
| Bloom | Half-res bright pass, threshold 0.88 Bright / 0.82 Moody (soft knee +0.25), 4 separable blur passes, added at 0.18 Bright / 0.40 Moody. Soft shoulder above 0.85 luminance |
| Vignette | 0 Bright; 0.5 Moody (darkening from 12% to 72% of the radius) |
| Grain | none |
| Optional strict PS1 toggles | Off by default: vertex snap to a grid of (internal W/2 x internal H/2), affine texture warp, 4 x 4 Bayer dither to 32 levels per channel. Only for a "retro console" brief |
| Shot length | Bright: median 1.5 s, 28% under 1 s, 30 to 33 cuts/min. Moody: median 1.8 s, mean 2.4 s, about 24 cuts/min. Never above 4 s unless the camera travels |
| Cuts / transitions | Bright 90% hard cuts, rest push wipes (mostly vertical), 7-strip blinds, colour-shift time lapse. Moody 85% hard cuts, pixel-mosaic dissolve for a state change of one object, white flash on a shock (peak 70% white, 0.1 s), drop to black, split screens with a 1.5 px white seam. All transitions 0.36 s |

### Cast

- Source: a CC0 low-poly character pack (realistic low-poly bodies, not toy-rounded) plus a CC0 universal animation library whose clips share that pack's skeleton (Quaternius publishes both). Load as GLB. One video = one pack style; never mix rounded toy people with realistic ones.
- Height 1.6 to 1.9 m, at real scale. Seats 0.45 m high, desks 0.75 to 0.78 m, standing work surface 1.0 m (standing typing hands sit at 1.03 m).
- One recurring protagonist with costume and expression changes, plus roles (dealer, doctor, boss, clerk, police, stranger). Keep the same body, hair and outfit colours for a role across the whole video.
- Faces: a drawn face, not modelled eyes. Paint a 3 x 3 sheet of original expressions on a canvas (neutral, shocked, grin, grimace, crying, smug, scared, thinking, laughing; eyes and mouth as separate layers) and show one cell on a small plane or decal on the front of the head. Change the cell on the word that carries the feeling, never on a timer.
- Outfits must read as cloth: no skin-coloured tops. Dark suits `#1d2230`, dealer vest `#ab3a27`, scrubs `#4fa3a5`, lab coat `#e6e6df` (not pure white), police `#1f3466`.
- Primitives fallback (no pack available): 1.75 m person = feet boxes 0.10 x 0.08 x 0.26, legs 0.86 m (two boxes 0.15 x 0.43, knee break), hips 0.34 x 0.20, torso 0.38 x 0.55 x 0.22, arms 0.09 x 0.62 in two segments, head box 0.22 x 0.26 x 0.24 with the face plane, hair a slightly larger box cap. Pivot each limb at its joint and drive it with your own keyed angles; walks then need foot-plant logic (see Motion law).
- Never: T-poses on screen, sliding feet, photos of real faces, a real person's likeness, platform logos, three people side by side across a 9:16 frame (stack them along the camera axis instead).

### Stages

- Sets: casino (rows of upright slot cabinets, green felt tables, chips), office (desks, monitors, water cooler), street (sidewalk, road tiles, storefronts, parked cars), hospital (beds, curtains, drip stand, monitors), lab (benches, screens, glassware), plus bedroom, living room, kitchen, diner, classroom, courtroom, park, farm, desert, stadium. Build them from a CC0 furniture / city pack (Kenney, Quaternius) and CC0 textures (Poly Haven, ambientCG: felt, carpet, wood floor, concrete, asphalt, tiles, marble, brick, grass).
- Rooms are closed boxes: four walls and a ceiling, 3.0 m high, typically 8 x 8 m; the camera always stays inside. Exteriors need a ground at least 20 m in radius plus haze, so no world edge shows.
- Three depths in every frame: a foreground prop or shoulder, the subject, background dressing or extras. No empty floor in the bottom third: the caption lives there, but the picture must not die there.
- Furniture faces its use: chairs face their table with the same yaw as the sitter; signs sit 1 cm in front of their wall; rugs are scaled in width with a fixed 1 to 2 cm height (a uniform scale turns a rug into an 18 cm slab).
- Symbolic "void" sets for abstract beats: flat teal `#34808d`, glowing grid floor, black with white grid, wavy purple `#4e0170` or red `#440201` backdrop, star field. ONE object plus one label or number in the void, lit by hemisphere 1.4 + white key 1.8.
- Library prop sizes are approximate (+-30%): set an explicit height for anything next to a person. Stack things vertically in 9:16 (a coin stack, not a row of coins: wide objects frame small).
- Moody: no white surfaces under a lamp; tint paper, sheets and table tops to cream or grey, glow only lamps, screens and neon.

### Motion law

- People ALWAYS act: a clip that fits the words (talk, phone call, typing, point, shrug, facepalm, hands on head, cheer, pick up, sit, fall, get up), an expression, a head turn toward what matters. Idle is the fallback, never the plan.
- Clips: blend 0.2 to 0.25 s between them. Non-looping gestures start and end on idle; start a gesture after a walk has ended, not during it.
- Walks: move the root at the clip's own ground speed (measure the planted foot over one cycle on this body), about 2 steps a second; never slide a body by hand. Walk at least 1.2 m. A walk that crosses a shot starts at the shot's first frame. Planted-foot slide must stay under 3.5 cm.
- Head turns at most 70 deg from the body; beyond that turn the body first.
- Hand-overs: the giver's hold ends at time T and the taker's begins at T, both hands at the prop at T.
- The camera ALWAYS moves: default push-in of 5 to 6% of the distance per second, eased in-out cubic. Other moves: drift sideways, orbit 6 to 12 deg/s, dutch push 10 to 25 deg (16 default), insert macro with 14 deg dutch, wide-angle face close-up, POV from a person's eyes, top-down over tables and beds with a slow turn, tracking alongside a walker at hip height 0.6 m, follow from behind at 1.7 m, fast pull-out over 10 frames (0.33 s) from an insert to the wide. A push needs at least 2.5 s to read.
- One clause = one shot: split the timed script at commas, "and", "but", "so", "because", "which", or a new verb; 4 to 8 words = 1.2 to 2.5 s; a 2 to 3 word punch = 0.6 to 1 s. Cut on the last word of the clause.
- Frame 0 is a finished, lit, moving shot of the strongest moment (the hook). The last shot either lands a punchline image or replays the opening so the video ends on its first frame (a loop). Nothing after the last word.
- Banned: red rubber-stamp verdicts ("DENIED", "CLOSED" and the like), any on-screen notice about the voice, strobing white flashes on every bolt (flash once, about 0.1 s), cutting faster than a shot can be read.

### Words on screen

| | Bright | Moody |
|---|---|---|
| Caption font | Inter 700, 46 px | Inter 800, 50 px |
| Colour / outline | `#f0f000` fill, black stroke 5.5 px | `#ffffff` fill, black stroke 7 px, shadow `rgba(0,0,0,0.55)` offset 2, 3 px |
| Position | centre at 67.5% of height (9:16); 82% in 16:9 | centre at 75% of height; 82% in 16:9 |
| Case | all lowercase, trailing comma removed | as spoken (sentence case) |
| Chunk | 2 to 4 words, max 26 characters | 2 to 5 words, max 24 characters |
| Width | one line, shrink to fit 90% of width (70% in 16:9) | same |

- Chunk breaks at a pause over 0.28 s, at punctuation once 2 words are in, or at the limit. Join a lone one-word chunk to the one before. Hard swaps, no animation; a chunk stays until the next starts or 1.2 s after its last word.
- In-picture numbers (one at a time, anchored to their object and following it, never on a face or hair, never in the caption band):
  - "num": Inter 800, 110 px, black stroke 16% of size, drop shadow offset 6% / 8% at 85% black, vertical gradient to 18% darker; green gains, red losses, yellow facts; optional sub line at 45% size.
  - "banner" (the 8-bit number): pixel font 70 px tall (10 px per font pixel), white text, red `#e8231d` bar with 3 font-pixel padding and a darker bar (35% darker) offset one font pixel down-right.
  - "pixel" label: 56 px pixel font, green, dark-green outline `#04210a`.
  - Pop in over 0.25 s with a back-overshoot (scale about 1.15 peak), float 4 px up and down at 1.6 rad/s, fade out 0.15 s. Hold every text at least 1.5 s after it settles.
- Game-UI panels: 640 x 340 px, blue `#2186e8` bevelled frame with a 6 px dark inner line, title 92 px, sub 34 px. LIVE scoreboard: red `#e8231d` tag 120 px wide, Inter 800 at 36 to 40 px.
- Minimum text height on the 1080-wide master: 26 px. Keep the bottom 20% of the picture free of important action.

### Sound

- Voice: deadpan third person (Bright: weird facts, dumb crimes, body horror) or second person ("You run a casino...", Moody, ends on a rhetorical question). 3.3 to 3.4 words a second (about 200 wpm), speech from 0.1 s, almost no pauses.
- SFX only on picture events, never on every cut: whoosh on wipes and pull-outs, pop on callouts, coin / cash on gains, thud when someone lands, glass, door, phone ring before a call, typing under keyboards (cut to length with a fade), chips on bets, gasp on a shock, heartbeat under tension. Prefer whole CC0 recorded packs (Kenney audio) over single downloads; synthesized pop / click / tick / whoosh / thud are fine.
- Music: none by default (music is the user's choice). If asked, one quiet bed about 27 dB under the voice. Ambience only when the scene needs it (rain, crowd, city at -40 to -34 dB, room tone at most -45 dB).
- Master: -14 LUFS integrated, true peak -2 dBTP, voice always on top. (Method: K5.)

### Route 0: the shipped engine

This style ships with its own engine: `lowpoly` (runtime in `engines/lowpoly/` of the engines folder, its own skill folder in `engine-skills/lowpoly-shorts/`). When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: the cast, sets, faces, fonts and finishing passes described in this file are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md.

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

**Limits hit**
- `--verbose` lists `fonts/orbitron.woff2` and `fonts/share-tech-mono.woff2` as missing: the host page only probes for
  them, the engine uses its own Inter fonts. Harmless.
- `S.callout(..., { x, y })` is not a thing: a callout with no `on` sits at 30 % height; nudge it with `dx` / `dy`.
- A seated typing person: `person.sit({ pos: [0, .45, -.75], ry: Math.PI }, { enter: false, clip: 'G_Typing_Seated_Loop' })`
  in the office set, camera `side` 60 to 90 (from behind, the chair back hides him).

### Route A: three.js

1. Make the project at the master size: `node TOOLS/new.mjs my-short --size 1080x1920 --fps 30 --dur 38` (16:9: `--size 1920x1080`). Put the character GLB, the animation library GLB, furniture GLBs and textures in `my-short/assets/`. Use only uncompressed GLB (no Draco / Meshopt / KTX2) under about 8 MB each.
2. Voice and words: `node TOOLS/captions.mjs my-short --audio audio/voice.wav --script script.txt --max-words 4` (Bright) or `--max-words 5` (Moody). Then cut `words.json` into clauses (Motion law) and write a shot table: clause, literal picture, set, cast + clip, camera, callout, transition, start / end from the word times.
3. Renderer: `new THREE.WebGLRenderer({ canvas: film, antialias: false, preserveDrawingBuffer: true })`, `setPixelRatio(1)`, size = master. `shadowMap.enabled = true`, type `PCFSoftShadowMap` (Moody only casts). Output sRGB, tone mapping off (the final pass does a soft shoulder).
4. Low-res target: `WebGLRenderTarget(RW, RH, { type: HalfFloatType, depthBuffer: true, minFilter: LinearFilter, magFilter: LinearFilter })` with RW x RH = 320 x 568 (Bright) or 270 x 480 (Moody), swapped for 16:9. The depth buffer is not optional: without it hair draws over faces and far walls over people.
5. Materials: keep the pack's `MeshStandardMaterial`; set roughness 0.8 to 1, metalness 0 for cloth, walls and floors; `flatShading` only for primitive fallbacks. If the character GLB stores a mask in vertex colours, switch `vertexColors` off or heads render black. Screens, lamps, neon: `MeshBasicMaterial` (they feed the bloom). Moody: nothing else may exceed 0.8 luminance.
6. Cast: load the character pack once in `FILM.ready`, `SkeletonUtils.clone()` per person, one `AnimationMixer` per person. In `renderAt(t)` call `mixer.setTime(localTime)` with a manual cross-fade (weights from t) for the 0.25 s blends. Re-bind hair and accessories to the body's own skeleton. Face: a `CanvasTexture` sheet, cell chosen from t. The mixer only rewrites a bone when its sampled value changed, so head turns added on top pile up on held poses: call `skeleton.pose()` and sample the clip tracks yourself each frame if you add offsets (`track.createInterpolant().evaluate(time)` per track, written to the bone every frame).
7. Sets: build each set once as a `Group` (room box with ceiling, furniture, lamps) and toggle visibility per shot; shot-specific dressing hangs on a child group. Light rigs exactly as in the Fingerprint table; in Moody re-aim the warm spot at the current shot's subject every frame.
8. Cameras: one `PerspectiveCamera` whose position, target, FOV and roll are pure functions of `(shot, t)`; ease with in-out cubic; keep the camera inside rooms.
9. Post chain, in this order: scene into the low-res target, then bloom (half-res bright pass plus blur) at internal resolution, then ONE full-size pass that samples the target bilinearly and applies sharpen, chroma fringe, bloom add, soft shoulder, grade, vignette. Transitions (push, blinds, mosaic, flash) mix two low-res targets before the final pass, like a real capture.
10. Overlay: a second 2D canvas, master size, on top of `film`: captions from `captions.json`, callouts projected from the 3D anchor (`vector.project(camera)`), banners, panels. Clamp callouts to 14 to 86% of width and 8 to 90% of height.
11. Check: `node TOOLS/preview.mjs my-short --t 2.0`, then `--sheet 12`; fix (L7); `node TOOLS/mix.mjs my-short --voice audio/voice.wav --cues cues.json` and `node TOOLS/render.mjs my-short --audio out/mix.m4a`.

Code snippets (final-pass shader, poseActor, Blender setup, ffmpeg finish) are in `details/s06-code-snippets.md` — open with `muse.read` when implementing Route A or B.

### Route B: Blender MCP

Blender works well for the people and the light (real soft shadows, EEVEE bloom) but the look's signature (bilinear upscale + unsharp halo + edge fringe) is a post step. Render the internal resolution from Blender and finish in ffmpeg.

1. New file, save it as `lowpoly_short.blend` at once. Scene: 30 fps, frame range from the voice length x 30.
2. Render engine: EEVEE (fast, bloom-like glow, soft shadows; Cycles adds nothing at 320 px). Resolution 320 x 568 (Bright) or 270 x 480 (Moody), percentage 100. Colour management: view transform **Standard**, look None, exposure 0, gamma 1 (AgX / Filmic would wash out the saturated Bright primaries and the black Moody rooms). Film filter size 0.5 px or less, so the low-res image stays crisp before the post sharpen.
3. Camera: sensor fit Vertical, sensor height 24 mm; lens 22.6 mm (56 deg Bright default), 31 mm (42 deg Moody default), 16.5 mm (72 deg face close-up), 25.7 mm (50 deg insert). Camera roll 14 to 16 deg on inserts and dutch shots.
4. Cast: import the CC0 character GLB (File > Import > glTF), then the CC0 animation library GLB; its actions share the skeleton. Per person: duplicate the armature with linked meshes, push clips as NLA strips with 6 to 8 frame blend in / out (0.2 to 0.25 s). Walks: animate the root along a path at the clip's measured ground speed; check the planted foot in the viewport at 3 frames 3 apart. Never use Mixamo-licensed clips. Faces: an image texture plane on the head with the 3 x 3 expression sheet; switch cells with a keyed UV offset (constant interpolation).
5. Light, Bright: world colour `#dcebf9` strength 1.0, Sun `#fff3e0` strength 3.0, angle 10 deg, rotation pointing down from (4, 9, 6), shadows off in the light. Moody: world `#0a0a12` strength 0.15, Spot `#ffc98a` 400 to 800 W, spot size 44 deg, blend 0.65, radius 0.3 m, placed 3 m above and 1.2 m in front of the subject; Area fill `#4a6fb0` 60 W from back-left; lamp bulbs = emission 5 spheres + Point `#ffc070` 50 W.
6. Glow: in Blender 4.2 and later EEVEE bloom moved to the compositor (Glare node, type Bloom or Fog Glow, threshold 0.82 to 0.88, mix 0.18 Bright / 0.4 Moody); in older EEVEE use the Bloom panel. Check the node and property names in your version.
7. Fog (Moody): a world Volume Scatter is too heavy at this size; use the compositor Mist pass mixed toward `#06080f` (mist start 2 m, depth 18 m).
8. Render the frames as PNG at internal resolution, then upscale and finish in ffmpeg, then mix and mux (`node TOOLS/mix.mjs ... --mux`). Captions and callouts: burn them with the overlay page (K4); Blender text objects would be fringed and pixelated with the scene, which is wrong for captions.

(Python setup and ffmpeg finish line: see `details/s06-code-snippets.md`.)


### Which route when

three.js is the better fit: the whole look (internal res, sharpen, radial fringe, bloom, overlay with its own lighter fringe) is one deterministic pass, mixers are frame-exact, and a 40 s short renders in minutes. Pick Blender when the shots need real soft shadows across many people (a crowded Moody casino floor), hand-tuned contact poses (sitting, lying, hand-overs) that you want to fix by eye in the viewport, or when the user already has the cast rigged in a .blend. The ffmpeg fringe in Route B is uniform, not radial; that is acceptable but slightly flatter.
