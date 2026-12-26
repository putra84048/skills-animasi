# Detail: S06 Low poly shorts

A narrated short that looks like a capture from a modern low-poly 3D game: rigged low-poly people playing motion-capture clips in ready-made sets (casino, office, street, hospital, lab), drawn at a tiny internal resolution, scaled up soft, then sharpened until edges halo and fringed in red and blue. Every clause of the voice gets its own literal picture; numbers appear as 8-bit banners and bold callouts inside the picture, next to the thing they count. Master 1080x1920 (9:16) or 1920x1080 (16:9), 30 fps, full-rate motion (no animating on twos).

- **Bright:** flat daylight, saturated, small yellow lowercase captions, 30-45 s, about 30 cuts a minute.
- **Moody:** dark rooms, warm key on the subject, glowing lamps, heavy halos, white captions, 45-90 s, about 24 cuts a minute.

**Best route:** three.js (GLB people with `AnimationMixer.setTime(t)` are exact and deterministic, and the low-res plus sharpen plus fringe chain is one small shader pass). Route 0 shipped engine `lowpoly` first for whole videos (see Routes). Full steps, code, shot cards, traps: Detail Files.

## Fingerprint (condensed; full table in detail file)

| Property | Bright | Moody |
|---|---|---|
| Internal render | 320x568 (short side 320 px) | 270x480 (short side 270 px) |
| Upscale | bilinear (soft), NOT nearest — the softness is the style; never "fix" it | same |
| Sharpen | unsharp at internal res, k = 0.28 | k = 0.75 (clear 1 px halos) |
| Chroma fringe | ca 0.35, faint | ca 1.0, about 1 px at centre, 2-3 px at corners; overlay text gets 55% of the same fringe |
| Bloom | threshold 0.88, added 0.18 | threshold 0.82, added 0.40; lamps/screens/neon only, nothing else above 0.8 luminance |
| Vignette / grain | 0 / none | 0.5 (darkening 12% to 72% of radius) / none |
| Camera | vertical FOV 56 deg default; face close-up 72 deg | 42 deg default and face; insert 50 deg + 14 deg dutch (both looks); POV 68 deg, low 64 deg, never above 84 deg. Subject fills 74% of frame height (face 74%, insert 62%, wide 45%, low 70%, top-down 60%) |
| Light | hemisphere sky `#dcebf9` / ground `#8c8a62` at 2.1; one directional `#fff3e0` 1.6 from (4, 9, 6) to (0, 0.8, 0); NO shadows | hemisphere `#2a3f66` / `#0a0a12` at 0.55; warm spot `#ffc98a` 40-80 (45 default) 3 m above and in front of the SUBJECT, re-aimed shot by shot; blue rim `#4a6fb0` 0.45; soft shadows 1024, blur 4 |
| Fog | exteriors linear haze `#c9dcef` 30 m to about 260 m | interiors exponential `#06080f`, density 0.05, background same colour |
| Key colours | sky `#659dda`, caption yellow `#f0f000`, fact yellow `#ffd21a`, hazard `#f2c200`, void teal `#34808d` | room black `#070408`, fog `#06080f`, navy `#0a192f`, felt `#0f5a2a`, dealer red `#ab3a27`, loss red `#e8231d`, gold `#c69c73`, lamp `#ffcf86`, money green `#36e24a`, cream `#efe6d2` (paper instead of white) |
| Fonts | Inter 700/800 (any similar open-licence heavy grotesque) for captions and numbers; an original 5x7 pixel font (capitals, digits, `$ % + - / : ! ?`) for 8-bit banners and labels | same |
| Shot length | median 1.5 s, 28% under 1 s, 30-33 cuts/min | median 1.8 s, mean 2.4 s, about 24 cuts/min; never above 4 s unless the camera travels |
| Transitions (all 0.36 s) | 90% hard cuts; rest push wipes (mostly vertical), 7-strip blinds, colour-shift time lapse | 85% hard cuts; pixel-mosaic dissolve for one object's state change, white flash on a shock (peak 70% white, 0.1 s), drop to black, split screens with 1.5 px white seam |

Sharpen formula: `c + k * 1.7 * (c - mean of 4 neighbours)`. Fringe offset = ca x 1 internal px x (1.2 + 6r^2), red/blue sampled outward/inward from centre. Internal short side usable range 240-540 px (below 240 faces stop reading, above 540 the look turns clean); long side = short x 16/9 rounded to even. Optional strict PS1 toggles (vertex snap, affine warp, Bayer dither) are off by default, only for a "retro console" brief. 16:9 is a reframed second version: re-aim every camera, never just crop.

## Cast

- Source: a CC0 low-poly character pack (realistic low-poly bodies, not toy-rounded) plus a CC0 universal animation library whose clips share that pack's skeleton (Quaternius publishes both), loaded as GLB. One video = one pack style; never mix rounded toy people with realistic ones.
- Height 1.6-1.9 m at real scale. Seats 0.45 m, desks 0.75-0.78 m, standing work surface 1.0 m (standing typing hands at 1.03 m).
- One recurring protagonist with costume and expression changes, plus roles (dealer, doctor, boss, clerk, police, stranger). Same body, hair and outfit colours for a role across the whole video.
- Faces: drawn, not modelled eyes. Paint a 3x3 sheet of original expressions (neutral, shocked, grin, grimace, crying, smug, scared, thinking, laughing; eyes and mouth as separate layers) on a canvas, show one cell on a small plane/decal on the front of the head, change the cell on the word that carries the feeling, never on a timer.
- Outfits must read as cloth: no skin-coloured tops. Dark suits `#1d2230`, dealer vest `#ab3a27`, scrubs `#4fa3a5`, lab coat `#e6e6df` (not pure white), police `#1f3466`.
- Primitives fallback (no pack): 1.75 m person from boxes (feet 0.10x0.08x0.26, legs 0.86 m with knee break, hips 0.34x0.20, torso 0.38x0.55x0.22, arms 0.09x0.62 in two segments, head 0.22x0.26x0.24 with face plane, hair box cap); pivot each limb at its joint, walks need foot-plant logic. Full dims in detail file.
- Never: T-poses on screen, sliding feet, photos of real faces, a real person's likeness, platform logos, three people side by side across a 9:16 frame (stack them along the camera axis instead).

## Stages

- Sets: casino (slot cabinets, green felt tables, chips), office (desks, monitors, water cooler), street (sidewalk, road tiles, storefronts, parked cars), hospital (beds, curtains, drip stand, monitors), lab (benches, screens, glassware), plus bedroom, living room, kitchen, diner, classroom, courtroom, park, farm, desert, stadium. Build from CC0 furniture/city packs (Kenney, Quaternius) and CC0 textures (Poly Haven, ambientCG).
- Rooms are closed boxes: four walls and a ceiling, 3.0 m high, typically 8x8 m; the camera always stays inside. Exteriors need ground at least 20 m in radius plus haze, so no world edge shows.
- Three depths in every frame: foreground prop or shoulder, subject, background dressing or extras. No empty floor in the bottom third: the caption lives there, but the picture must not die there.
- Furniture faces its use: chairs face their table with the same yaw as the sitter; signs sit 1 cm in front of their wall; rugs scale in width only with fixed 1-2 cm height (uniform scale turns a rug into an 18 cm slab).
- Symbolic "void" sets for abstract beats: flat teal `#34808d`, glowing grid floor, black with white grid, wavy purple `#4e0170` or red `#440201` backdrop, star field. ONE object plus one label or number, lit hemisphere 1.4 + white key 1.8.
- Library prop sizes are approximate (+-30%): set an explicit height for anything next to a person. Stack vertically in 9:16 (a coin stack, not a row of coins). Moody: no white surfaces under a lamp; tint paper, sheets and table tops cream or grey, glow only lamps, screens and neon.

## Motion law

- People ALWAYS act: a clip that fits the words (talk, phone call, typing, point, shrug, facepalm, hands on head, cheer, pick up, sit, fall, get up), an expression, a head turn toward what matters. Idle is the fallback, never the plan.
- Clips blend 0.2-0.25 s. Non-looping gestures start and end on idle; start a gesture after a walk has ended, not during it.
- Walks: move the root at the clip's own ground speed (measure the planted foot over one cycle on this body), about 2 steps a second; never slide a body by hand. Walk at least 1.2 m; a walk crossing a shot starts at the shot's first frame. Planted-foot slide must stay under 3.5 cm.
- Head turns at most 70 deg from the body; beyond that turn the body first. Hand-overs: giver's hold ends at time T, taker's begins at T, both hands at the prop at T.
- The camera ALWAYS moves: default push-in 5-6% of distance per second, eased in-out cubic (a push needs at least 2.5 s to read). Other moves: sideways drift, orbit 6-12 deg/s, dutch push 10-25 deg (16 default), insert macro with 14 deg dutch, wide-angle face close-up, POV from a person's eyes, top-down over tables/beds with slow turn, tracking alongside a walker at hip height 0.6 m, follow from behind at 1.7 m, fast pull-out over 10 frames (0.33 s) from insert to wide.
- One clause = one shot: split the timed script at commas, "and", "but", "so", "because", "which", or a new verb; 4-8 words = 1.2-2.5 s; a 2-3 word punch = 0.6-1 s. Cut on the last word of the clause.
- Frame 0 is a finished, lit, moving shot of the strongest moment (the hook). The last shot either lands a punchline image or replays the opening so the video ends on its first frame (a loop). Nothing after the last word.
- Banned: red rubber-stamp verdicts ("DENIED", "CLOSED"), any on-screen notice about the voice, strobing white flashes on every bolt (flash once, about 0.1 s), cutting faster than a shot can be read.

## Words on screen

| | Bright | Moody |
|---|---|---|
| Caption | Inter 700, 46 px, `#f0f000` fill, black stroke 5.5 px | Inter 800, 50 px, `#ffffff` fill, black stroke 7 px, shadow `rgba(0,0,0,0.55)` offset 2, 3 px |
| Position | centre at 67.5% of height (9:16); 82% in 16:9 | centre at 75% of height; 82% in 16:9 |
| Case / chunk | all lowercase, trailing comma removed; 2-4 words, max 26 characters | as spoken (sentence case); 2-5 words, max 24 characters |
| Width | one line, shrink to fit 90% of width (70% in 16:9) | same |

Chunk breaks at a pause over 0.28 s, at punctuation once 2 words are in, or at the limit; join a lone one-word chunk to the one before. Hard swaps, no animation; a chunk stays until the next starts or 1.2 s after its last word.

In-picture numbers (one at a time, anchored to their object and following it, never on a face or hair, never in the caption band):

- "num": Inter 800, 110 px, black stroke 16% of size, drop shadow offset 6%/8% at 85% black, vertical gradient to 18% darker; green gains `#36e24a`, red losses `#e8231d`, yellow facts `#ffd21a`; optional sub line at 45% size.
- "banner" (the 8-bit number): pixel font 70 px tall, white text, red `#e8231d` bar with 3 font-pixel padding and a darker bar (35% darker) offset one font pixel down-right.
- "pixel" label: 56 px pixel font, green, dark-green outline `#04210a`.

Pop in over 0.25 s with back-overshoot (scale about 1.15 peak), float 4 px up/down at 1.6 rad/s, fade out 0.15 s. Hold every text at least 1.5 s after it settles. Game-UI panels 640x340 px (blue `#2186e8` bevelled frame, title 92 px, sub 34 px); LIVE scoreboard red tag 120 px wide, Inter 800 at 36-40 px. Minimum text height on the 1080-wide master: 26 px. Keep the bottom 20% of the picture free of important action.

## Sound

- Voice: deadpan third person (Bright: weird facts, dumb crimes, body horror) or second person ("You run a casino...", Moody, ends on a rhetorical question). 3.3-3.4 words a second (about 200 wpm), speech from 0.1 s, almost no pauses.
- SFX only on picture events, never on every cut: whoosh on wipes and pull-outs, pop on callouts, coin/cash on gains, thud on landings, glass, door, phone ring before a call, typing under keyboards (cut to length with a fade), chips on bets, gasp on a shock, heartbeat under tension. Prefer whole CC0 recorded packs (Kenney audio) over single downloads; synthesized pop/click/tick/whoosh/thud are fine.
- Music: none by default (the user's choice). If asked, one quiet bed about 27 dB under the voice. Ambience only when the scene needs it (rain, crowd, city at -40 to -34 dB, room tone at most -45 dB).
- Master: -14 LUFS integrated, true peak -2 dBTP, voice always on top.

## Routes (summary; full steps in detail files)

- **Route 0 shipped engine `lowpoly`** (`engines/lowpoly/`, skill `engine-skills/lowpoly-shorts/`): if `node TOOLS/engine.mjs where` finds the engines, use it for whole videos — cast, sets, faces, fonts and finishing passes are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md. `project.json`: `format` vertical (default) / landscape (any value other than `landscape` is vertical); `look` bright / moody; optional `render.short`, `post`, `captions`, `camera`, `transitions.duration`, `ps1`, `brand.color`. The engine draws captions from `audio/timeline.json` itself. Commands, read-first paths, app-only substitutes, and limits (harmless missing-font probe; `S.callout` has no `x,y` — nudge with `dx`/`dy`; seated-typing recipe): detail file.
- **Route A three.js:** GLB assets (uncompressed, under about 8 MB each, no Draco/Meshopt/KTX2) in `assets/`; `captions.mjs` word times (`--max-words 4` Bright / 5 Moody), then a clause shot table. Renderer antialias off, pixel ratio 1, sRGB, tone mapping off (final pass does the soft shoulder), PCFSoft shadows Moody only. Scene renders into a HalfFloat low-res target WITH depth buffer (320x568 / 270x480) — without it hair draws over faces. `SkeletonUtils.clone()` per person, one `AnimationMixer` per person, `mixer.setTime(t)` with manual 0.25 s cross-fades; re-bind hair/accessories to the body's own skeleton. Post order: bloom at internal res, transitions mix two low-res targets, then ONE full-size pass (bilinear sample + sharpen + chroma fringe + bloom add + soft shoulder + grade + vignette). Overlay captions/callouts on a second 2D canvas at master size, callouts clamped to 14-86% width, 8-90% height. Steps + both code snippets: detail files.
- **Route B Blender MCP:** EEVEE at internal resolution, view transform Standard (AgX/Filmic wash out Bright primaries and Moody blacks), film filter 0.5 px or less; GLB cast + animation library as NLA strips (6-8 frame blends), never Mixamo clips; faces as UV-keyed expression-sheet planes. The signature upscale/sharpen/fringe is an ffmpeg finish on the PNG sequence (uniform fringe, not radial — acceptable but flatter); captions/callouts burned via the overlay page, never Blender text objects. Setup code + ffmpeg line: detail files.
- **Which route when:** three.js for the deterministic look and frame-exact mixers (a 40 s short renders in minutes). Blender when shots need real soft shadows across many people, hand-tuned contact poses fixed by eye in the viewport, or the user already has the cast rigged in a `.blend`.

## Ship check (condensed; full list in detail file)

Internal 320x568 / 270x480 bilinear (never nearest); 300% crop shows edge halos and corner-growing red/blue fringe; every clause its own shot, 28-33 cuts/min Bright / 22-26 Moody, no shot over 4 s without travelling camera; frame 0 = lit moving hook, last frame = punchline or loop back to frame 0, nothing after the last word; camera position or FOV differs first-to-last frame of every shot; every person in a fitting clip, no T-pose on the 12-frame sheet; walks: planted foot under 3.5 cm over 3 frames 0.1 s apart, feet neither float over 5 cm nor sink; no body through furniture/people (0.6 m apart)/itself, props within 3.5 cm of palm; Moody subject never a silhouette, at least 23% of frame near black, no white-out outside lamps/screens; Bright high median brightness, saturated, no shadows; captions at spec size/colour/height/words inside 90% width; one callout/banner at a time, anchored, at least 26 px, inside frame, off faces/hair, out of caption band, held 1.5 s; every on-screen number equals the voice number; no stamps, voice notices, real brands/logos/faces; -14 LUFS (+-1), peak at or below -2 dBTP, no music unless asked, SFX only on picture events; same frame twice = identical; CC-BY credits in the description file.

## Detail Files

- `details/s06-fingerprint-and-routes.md` — full Fingerprint table (all palettes, light rigs, fog, bloom, PS1 toggles), Cast (incl. primitives fallback dims), Stages, Motion law, Words on screen, Sound, Route 0 commands/settings/app-only substitutes/limits, Route A steps 1-11, Route B steps 1-8, Which-route-when. Open with `muse.read` when exact values or route steps beyond the summaries above are needed.
- `details/s06-code-snippets.md` — Snippet 1 full-size final-pass shader, Snippet 2 `poseActor` cross-fade/walk driver, Blender scene/camera Python setup, ffmpeg finish line, verbatim. Open with `muse.read` when implementing Route A or B.
- `details/s06-shot-cards.md` — shot cards P23 whole vertical short, P24 Moody casino number banner, P25 Bright clinic walk and track, P26 lab void explainer orbit, P27 office dutch insert pull-out, verbatim prompts with settings and checks. Open with `muse.read` when starting a matching job; replace bracketed slots.
- `details/s06-traps-and-ship-check.md` — Known traps table (20 failure -> fix rows) and full Ship check list, verbatim. Open with `muse.read` before rendering, when a failure matches a trap, and before delivery.
