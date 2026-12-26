# S06. Low poly shorts (game-capture people, one shot per clause)

A narrated short that looks like a capture from a modern low-poly 3D game: rigged low-poly people playing motion-capture clips in ready-made sets (casino, office, street, hospital, lab), drawn at a tiny internal resolution, scaled up soft, then sharpened until edges halo and fringed in red and blue. Every clause of the voice gets its own literal picture; numbers appear as 8-bit banners and bold callouts inside the picture, next to the thing they count.

Two looks: **Bright** (flat daylight, saturated, small yellow lowercase captions, 30 to 45 s, about 30 cuts a minute) and **Moody** (dark rooms, warm key on the subject, glowing lamps, heavy halos, white captions, 45 to 90 s, about 24 cuts a minute). Master 1080 x 1920 (9:16) or 1920 x 1080 (16:9), 30 fps, full-rate motion (no animating on twos).

**Best route:** three.js — GLB people with `AnimationMixer.setTime(t)` are exact and deterministic, and the low-res plus sharpen plus fringe chain is one small shader pass. The shipped `lowpoly` engine (Route 0) builds whole videos with cast, sets, faces, fonts and finishing already done; Blender (Route B) suits crowded Moody soft-shadow floors and hand-tuned contact poses. Full steps, snippets and engine workarounds: Detail Files below.

### Fingerprint

| Property | Value |
|---|---|
| Aspect | 9:16 default; 16:9 as a reframed second version (re-aim every camera, never just crop) |
| Master / internal | 1080 x 1920 or 1920 x 1080 at 30 fps, every frame animated. Internal short side 320 px Bright (320 x 568) or 270 px Moody (270 x 480); long side = short x 16/9 rounded to even. Usable range 240 to 540 px; below 240 faces stop reading, above 540 the look turns clean |
| Upscale | Bilinear (soft), NOT nearest. The softness is the style; never "fix" it |
| Palette, Bright | sky `#659dda`, horizon haze `#dcebf9`, grass `#808851`, caption yellow `#f0f000`, fact yellow `#ffd21a`, hazard `#f2c200`, void teal `#34808d`, void purple `#4e0170`, void red `#440201`, radio green `#3cff3c`, skin `#e0ac8a`, brand accent `#f0c000` |
| Palette, Moody | room black `#070408`, fog `#06080f`, navy `#0a192f`, felt `#0f5a2a` / `#024a1c`, dealer red `#ab3a27`, loss red `#e8231d`, chip blue `#536b9d`, gold `#c69c73`, lamp `#ffcf86`, money green `#36e24a`, cream `#efe6d2` (use instead of white paper), ink `#101014` |
| Callout colours | gain `#36e24a`, loss `#e8231d`, fact `#ffd21a`, also blue `#3aa0ff`, orange `#ff8a1c`, pink `#ff4fa3`, cyan `#3ff0ff`; UI panel blue `#2186e8` |
| Fonts | Inter 700 / 800 (any similar open-licence heavy grotesque) for captions and numbers; an original 5 x 7 pixel font (capitals, digits, `$ % + - / : ! ?`) for 8-bit banners and labels |
| Camera | Vertical FOV 56 deg default Bright (about 22.6 mm on a 24 mm-tall sensor), 42 deg default Moody (31 mm); face close-up 72 deg Bright (16.5 mm, wide-angle face) / 42 deg Moody; insert 50 deg + 14 deg dutch; POV 68 deg; low 64 deg; FOV never above 84 deg. Subject fills 74% of frame height by default (face 74%, insert 62%, wide 45%, low 70%, top-down 60%) |
| Light, Bright | Hemisphere sky `#dcebf9` / ground `#8c8a62` at 2.1; one directional `#fff3e0` at 1.6 from (4, 9, 6) aimed at (0, 0.8, 0); NO shadows; outdoors ambient 2.1, interiors 1.5 |
| Light, Moody | Hemisphere `#2a3f66` / `#0a0a12` at 0.55; one warm spot `#ffc98a` at 40 to 80 (45 default), range 20 m, cone 42 to 46 deg, penumbra 0.65, decay 1.6, 3 m above and in front of the SUBJECT and following it shot by shot; blue rim fill directional `#4a6fb0` at 0.45 from (-5, 4, -3); visible lamps = emissive bulb + point light `#ffc070` 9, range 7 m, decay 1.8; neon pair `#ff2fb0` / `#2fe0ff` at 18 for club rooms |
| Shadows / fog | Bright: no shadows; linear haze `#c9dcef` from 30 m to about 260 m outdoors. Moody: soft shadows, 1024 map, blur radius 4, bias -0.0006, normal bias 0.03; exponential fog `#06080f`, density 0.05, background the same colour |
| Sharpen | Unsharp at internal res: `c + k * 1.7 * (c - mean of 4 neighbours)`; k = 0.28 Bright, 0.75 Moody (Moody shows clear 1 px halos) |
| Chroma fringe | Red and blue sampled outward / inward from centre; offset = ca x 1 internal px x (1.2 + 6 r^2); ca 0.35 Bright, 1.0 Moody (about 1 px at the centre, 2 to 3 px at the corners). Overlay text gets 55% of the same fringe |
| Bloom / vignette / grain | Half-res bright pass, threshold 0.88 Bright / 0.82 Moody (soft knee +0.25), 4 separable blur passes, added at 0.18 Bright / 0.40 Moody. Soft shoulder above 0.85 luminance. Vignette 0 Bright; 0.5 Moody (darkening from 12% to 72% of the radius). Grain none |
| Optional strict PS1 toggles | Off by default: vertex snap to a grid of (internal W/2 x internal H/2), affine texture warp, 4 x 4 Bayer dither to 32 levels per channel. Only for a "retro console" brief |
| Shot length | Bright: median 1.5 s, 28% under 1 s, 30 to 33 cuts/min. Moody: median 1.8 s, mean 2.4 s, about 24 cuts/min. Never above 4 s unless the camera travels |
| Cuts / transitions | Bright 90% hard cuts, rest push wipes (mostly vertical), 7-strip blinds, colour-shift time lapse. Moody 85% hard cuts, pixel-mosaic dissolve for a state change of one object, white flash on a shock (peak 70% white, 0.1 s), drop to black, split screens with a 1.5 px white seam. All transitions 0.36 s |

### Cast

- Source: a CC0 low-poly character pack (realistic low-poly bodies, not toy-rounded) plus a CC0 universal animation library whose clips share that pack's skeleton (Quaternius publishes both). Load as GLB. One video = one pack style; never mix rounded toy people with realistic ones. Primitive-person fallback dimensions are in `detail/low-poly-routes.md`.
- Height 1.6 to 1.9 m, at real scale. Seats 0.45 m high, desks 0.75 to 0.78 m, standing work surface 1.0 m (standing typing hands sit at 1.03 m).
- One recurring protagonist with costume and expression changes, plus roles (dealer, doctor, boss, clerk, police, stranger). Keep the same body, hair and outfit colours for a role across the whole video.
- Faces: a drawn face, not modelled eyes. Paint a 3 x 3 sheet of original expressions on a canvas (neutral, shocked, grin, grimace, crying, smug, scared, thinking, laughing; eyes and mouth as separate layers) and show one cell on a small plane or decal on the front of the head. Change the cell on the word that carries the feeling, never on a timer.
- Outfits must read as cloth: no skin-coloured tops. Dark suits `#1d2230`, dealer vest `#ab3a27`, scrubs `#4fa3a5`, lab coat `#e6e6df` (not pure white), police `#1f3466`.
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

### Ship gate (short form)

Before rendering, confirm:

- Internal res and bilinear upscale correct; a 300% crop shows halos and corner-growing fringe.
- Every clause has its own shot at the stated cut rate, no shot over 4 s without travel; frame 0 is the lit moving hook, last frame is the punchline or the loop; camera differs first-to-last frame of every shot.
- No T-pose; planted-foot slide under 3.5 cm over three frames 0.1 s apart; no body through furniture, people or itself; props within 3.5 cm of the palm.
- Moody: subject never a silhouette, at least 23% of frame near black, no white-out outside lamps/screens. Bright: saturated, no shadows.
- Captions and the single anchored callout meet the sizes and holds above; every on-screen number equals the voice; no stamps, brands, logos or real faces.
- -14 LUFS / -2 dBTP; same frame twice is identical; CC-BY credits written.

The full trap table and checklist are in Detail Files below — open them before rendering.

## Detail Files

- `detail/low-poly-routes.md` — Route 0 shipped `lowpoly` engine (commands, `project.json`, scene shape, app-only replacements, limits), Route A three.js steps 1–11 with the final-pass shader and `poseActor` snippets, Route B Blender MCP settings with Python and ffmpeg finish, which-route-when, and the primitive-person fallback dimensions. Open with `muse.read` when building or rendering in any route.
- `detail/low-poly-shot-cards.md` — Shot cards P23 (whole vertical short), P24 (Moody casino number banner), P25 (Bright clinic walk and track), P26 (lab void explainer orbit), P27 (office dutch insert pull-out) as ready prompts. Open with `muse.read` when starting a whole short or one of those shot types; replace bracketed TOPIC/LOOK/LINE values.
- `detail/low-poly-traps-checklist.md` — Known traps table (what went wrong → do this instead) and the full ship-check list. Open with `muse.read` before rendering, and when a frame shows black heads, silhouettes, sliding feet, blown-out whites or cut-off text.
