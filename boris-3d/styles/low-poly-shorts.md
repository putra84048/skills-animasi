# S06. Low poly shorts (game-capture people, one shot per clause)

A narrated short that looks like a capture from a modern low-poly 3D game: rigged low-poly people playing motion-capture clips in ready-made sets (casino, office, street, hospital, lab), drawn at a tiny internal resolution, scaled up soft, then sharpened until edges halo and fringed in red and blue. Every clause of the voice gets its own literal picture; numbers appear as 8-bit banners and bold callouts inside the picture, next to the thing they count.

Master 1080x1920 (9:16) or 1920x1080 (16:9), 30 fps, full-rate motion (no animating on twos). 16:9 is a reframed second version — re-aim every camera, never just crop.

**Best route:** three.js — GLB people with `AnimationMixer.setTime(t)` are exact and deterministic, and the low-res + sharpen + fringe chain is one small shader pass. If the shipped `lowpoly` engine is found (`node TOOLS/engine.mjs where`), use Route 0 for whole videos instead. Blender (Route B) only when shots need real soft shadows across many people, hand-tuned contact poses fixed by eye, or a cast already rigged in `.blend`; its ffmpeg fringe is uniform, not radial, so slightly flatter.

## Two looks

| | Bright | Moody |
|---|---|---|
| Feel | Flat daylight, saturated | Dark rooms, warm key on subject, glowing lamps |
| Internal render (short side) | 320 px (320x568 vertical) | 270 px (270x480 vertical) |
| Duration / cuts | 30–45 s, ~30 cuts/min (30–33) | 45–90 s, ~24 cuts/min (22–26) |
| Captions | Small yellow lowercase | Bold white, sentence case |
| Sharpen k / fringe ca | 0.28 / 0.35 (faint) | 0.75 / 1.0 (clear 1 px halos, ~1 px fringe centre → 2–3 px corners) |
| Bloom add / vignette | 0.18 / 0 | 0.40 / 0.5 |

Shared finish: internal long side = short × 16/9 rounded to even (usable range 240–540 px short side; below 240 faces stop reading, above 540 the look turns clean). Upscale **bilinear (soft), NOT nearest** — the softness is the style; never "fix" it. Sharpen: `c + k·1.7·(c − mean of 4 neighbours)` at internal res. Chroma fringe: red/blue sampled outward/inward from centre, offset = ca × 1 internal px × (1.2 + 6r²); overlay text gets 55% of the same fringe. Grain: none. Optional strict PS1 toggles (vertex snap, affine warp, 4x4 Bayer dither to 32 levels/channel) are off by default, only for a "retro console" brief.

Shot length: Bright median 1.5 s, 28% under 1 s; Moody median 1.8 s, mean 2.4 s. Never above 4 s unless the camera travels. Transitions all 0.36 s: Bright 90% hard cuts, rest push wipes (mostly vertical), 7-strip blinds, colour-shift time lapse; Moody 85% hard cuts, pixel-mosaic dissolve for a one-object state change, white flash on a shock (peak 70% white, 0.1 s), drop to black, split screens with a 1.5 px white seam.

Exact palettes, light-rig numbers, shadow/fog/bloom parameters, camera FOVs and frame-fill percentages: see Detail Files → fingerprint.

## Cast

- Source: a CC0 low-poly character pack (realistic low-poly bodies, not toy-rounded) plus a CC0 universal animation library sharing that pack's skeleton (Quaternius publishes both), loaded as GLB. One video = one pack style; never mix rounded toy people with realistic ones.
- Real scale: height 1.6–1.9 m; seats 0.45 m, desks 0.75–0.78 m, standing work surface 1.0 m (standing typing hands at 1.03 m).
- One recurring protagonist (costume/expression changes) plus roles (dealer, doctor, boss, clerk, police, stranger). Same body, hair and outfit colours for a role across the whole video. Outfits must read as cloth — no skin-coloured tops.
- Faces are drawn, not modelled: paint a 3x3 sheet of original expressions on a canvas (neutral, shocked, grin, grimace, crying, smug, scared, thinking, laughing; eyes and mouth as separate layers), show one cell on a small plane/decal on the front of the head, and change the cell on the word that carries the feeling, never on a timer.
- Never: T-poses on screen, sliding feet, photos of real faces, a real person's likeness, platform logos, or three people side by side across a 9:16 frame (stack them along the camera axis instead; stack objects vertically too — a coin stack, not a row of coins).

## Stages

Sets: casino, office, street, hospital, lab, plus bedroom, living room, kitchen, diner, classroom, courtroom, park, farm, desert, stadium — built from CC0 furniture/city packs and CC0 textures (exact sources in fingerprint detail).

- Rooms are closed boxes: four walls and a ceiling, 3.0 m high, typically 8x8 m; the camera always stays inside. Exteriors need ground at least 20 m in radius plus haze, so no world edge shows.
- Three depths in every frame: foreground prop or shoulder, subject, background dressing/extras. No empty floor in the bottom third — the caption lives there, but the picture must not die there.
- Furniture faces its use: a chair has the same yaw as its sitter and faces its table; signs sit 1 cm in front of their wall; rugs scale in width only, fixed 1–2 cm height (uniform scale turns a rug into an 18 cm slab).
- Library prop sizes are approximate (±30%): set an explicit height for anything next to a person.
- Symbolic "void" sets for abstract beats: flat teal `#34808d`, glowing/black-and-white grid, wavy purple `#4e0170` or red `#440201` backdrop, star field — ONE object plus one label or number, lit by hemisphere 1.4 + white key 1.8.
- Moody: no white surfaces under a lamp. Tint paper, sheets and table tops cream (`#efe6d2`) or grey, keep non-light surfaces under 0.8 luminance, and glow only lamps, screens and neon — otherwise bloom eats them.

## Motion law

- People ALWAYS act: a clip that fits the words (talk, phone call, typing, point, shrug, facepalm, hands on head, cheer, pick up, sit, fall, get up), an expression, a head turn toward what matters. Idle is the fallback, never the plan. Blend clips 0.2–0.25 s; non-looping gestures start and end on idle, and start a gesture **after** a walk has ended, not during it (a walk ending in idle overrides a gesture started mid-walk).
- Walks: move the root at the clip's own ground speed (measure the planted foot over one cycle on this body), about 2 steps/second; never slide a body by hand. Walk at least 1.2 m; a walk crossing a shot starts at the shot's first frame. Planted-foot slide must stay under 3.5 cm.
- Head turns at most 70° from the body; beyond that, turn the body first (`yaw = atan2(dx, dz)` — `lookAt` on a body facing away twists the head ~180°).
- Hand-overs: the giver's hold ends at time T and the taker's begins at T, both hands at the prop at T. Hold props within 3.5 cm of the palm.
- The camera ALWAYS moves: default push-in 5–6% of distance per second, eased in-out cubic (a push needs at least 2.5 s to read). Other moves — sideways drift, orbit 6–12°/s, dutch push 10–25° (16° default), insert macro with 14° dutch, wide-angle face close-up, POV from a person's eyes, top-down over tables/beds with slow turn, tracking alongside a walker at hip height 0.6 m, follow from behind at 1.7 m, fast pull-out over 10 frames (0.33 s) from insert to wide — are listed with FOVs in the fingerprint detail.
- One clause = one shot: split the timed script at commas, "and", "but", "so", "because", "which", or a new verb. 4–8 words = 1.2–2.5 s; a 2–3 word punch = 0.6–1 s. Cut on the last word of the clause.
- Frame 0 is a finished, lit, moving shot of the strongest moment (the hook). The last shot either lands a punchline image or replays the opening so the video ends on its first frame (a loop). Nothing after the last word.
- Banned: red rubber-stamp verdicts ("DENIED", "CLOSED" and the like), any on-screen notice about the voice, strobing white flashes on every bolt (flash once, ~0.1 s), cutting faster than a shot can be read.

## Words on screen

| | Bright | Moody |
|---|---|---|
| Font | Inter 700, 46 px | Inter 800, 50 px |
| Colour / outline | `#f0f000` fill, black stroke 5.5 px | `#ffffff` fill, black stroke 7 px, shadow `rgba(0,0,0,0.55)` offset 2, 3 px |
| Position (centre) | 67.5% of height (9:16); 82% in 16:9 | 75% of height; 82% in 16:9 |
| Case | All lowercase, trailing comma removed | As spoken (sentence case) |
| Chunk | 2–4 words, max 26 characters | 2–5 words, max 24 characters |
| Width | One line, shrink to fit 90% of width (70% in 16:9) | Same |

Chunk breaks at a pause over 0.28 s, at punctuation once 2 words are in, or at the limit; join a lone one-word chunk to the one before. Hard swaps, no animation; a chunk stays until the next starts or 1.2 s after its last word. Fonts throughout: Inter 700/800 (or a similar open-licence heavy grotesque) for captions and numbers; an original 5x7 pixel font (capitals, digits, `$ % + - / : ! ?`) for 8-bit banners and labels.

In-picture numbers — one at a time, anchored to their object and following it, never on a face or hair, never in the caption band:

- "num": Inter 800, 110 px, black stroke 16% of size, drop shadow offset 6%/8% at 85% black, vertical gradient to 18% darker; green gains (`#36e24a`), red losses (`#e8231d`), yellow facts (`#ffd21a`); optional sub line at 45% size.
- "banner" (the 8-bit number): pixel font 70 px tall (10 px per font pixel), white text, red `#e8231d` bar with 3 font-pixel padding and a darker bar (35% darker) offset one font pixel down-right.
- "pixel" label: 56 px pixel font, green, dark-green outline `#04210a`.
- Pop in over 0.25 s with back-overshoot (scale ~1.15 peak), float 4 px up/down at 1.6 rad/s, fade out 0.15 s. Hold every text at least 1.5 s after it settles.

Minimum text height on the 1080-wide master: 26 px. Keep the bottom 20% of the picture free of important action. (Game-UI panel and LIVE scoreboard specs: fingerprint detail.)

## Sound

- Voice: deadpan third person (Bright: weird facts, dumb crimes, body horror) or second person ("You run a casino…", Moody, ends on a rhetorical question). 3.3–3.4 words/second (~200 wpm), speech from 0.1 s, almost no pauses.
- SFX only on picture events, never on every cut: whoosh on wipes/pull-outs, pop on callouts, coin/cash on gains, thud on landing, glass, door, phone ring before a call, typing under keyboards (cut to length with a fade), chips on bets, gasp on a shock, heartbeat under tension. Prefer whole CC0 recorded packs (Kenney audio) over single downloads; synthesized pop/click/tick/whoosh/thud are fine.
- Music: none by default (music is the user's choice). If asked, one quiet bed about 27 dB under the voice — normalise any user music to -16 LUFS first, then apply the offset, and measure voice-to-music while speaking. Ambience only when the scene needs it (rain/crowd/city at -40 to -34 dB, room tone at most -45 dB).
- Master: -14 LUFS integrated, true peak -2 dBTP, voice always on top. (Method: K5.)

## Routes

**Route 0 — shipped engine (`lowpoly`).** When `node TOOLS/engine.mjs where` finds the engines, build whole videos there: cast, sets, faces, fonts and finishing passes already exist, and the engine draws captions from `audio/timeline.json` by itself. Read `guides/engines.md`, then the engine skill's `SKILL.md`. Commands, `project.json` settings, scene shape, app-only substitutions and known limits: Detail Files → route-engine.

**Route A — three.js (hand-rolled, best generic fit).** Deterministic `setTime(t)` posing, one shader pass for the whole look, a 40 s short renders in minutes. Non-negotiables: the low-res render target **must have a depth buffer** (without it hair draws over faces and far walls over people); keep pack `MeshStandardMaterial` (roughness 0.8–1, metalness 0), switch `vertexColors` off if the character GLB stores a mask there (or heads render black), screens/lamps/neon as `MeshBasicMaterial` to feed bloom; in Moody re-aim the warm spot at the current shot's subject every frame (a keyframed camera must still tell the light who the subject is, or people become black silhouettes). Full 11-step build, post-chain order, and the final-pass + `poseActor` code snippets: Detail Files → route-threejs.

**Route B — Blender MCP.** EEVEE at internal resolution, finished with ffmpeg (bilinear upscale, unsharp, rgbashift fringe, vignette); view transform **Standard**, look None (AgX/Filmic wash out Bright primaries and Moody blacks). Captions/callouts go on an overlay page, never as Blender text (it would fringe/pixelate with the scene). Full setup, light values, Python snippet and ffmpeg finish: Detail Files → route-blender.

## Ship check

- [ ] Internal render 320x568 (Bright) / 270x480 (Moody), swapped for 16:9; upscale bilinear, not nearest
- [ ] 300% crop of a test frame shows edge halos and red/blue fringe growing toward corners (Moody clearly, Bright faintly)
- [ ] Every clause has its own shot; 28–33 cuts/min Bright, 22–26 Moody; no shot over 4 s without a travelling camera
- [ ] Frame 0 is a lit, moving picture of the hook; last frame matches frame 0 (loop) or is the punchline; nothing after the last word
- [ ] Camera position or FOV differs between first and last frame of every shot
- [ ] Every person plays a fitting clip; no T-pose on any frame of the 12-frame sheet
- [ ] Walks: three frames 0.1 s apart show planted-foot slide under 3.5 cm; feet neither float over 5 cm nor sink
- [ ] No body part through furniture, other people (keep 0.6 m apart) or its own body; props within 3.5 cm of the palm
- [ ] Moody: subject never a silhouette; at least 23% of frame near black; no white-out surface outside lamps/screens. Bright: high median brightness, saturated primaries, no shadows, no grey haze on the subject
- [ ] Captions: correct font/size (46/50 px), colour, outline, height (67.5%/75%, 82% in 16:9), 2–4 / 2–5 words, one line inside 90% width
- [ ] One callout/banner at a time, anchored to its object, ≥26 px tall, inside frame, off faces/hair, out of caption band, held 1.5 s
- [ ] Every on-screen number equals the number in the voice; counts of people/objects match the words
- [ ] No red stamp verdicts, no notice about the voice, no real brands/logos/faces; all names invented
- [ ] Loudness -14 LUFS integrated (±1), true peak ≤ -2 dBTP; no music unless asked; SFX only on picture events
- [ ] Same frame rendered twice is identical (determinism)
- [ ] CC-BY credits (if any asset is not CC0) written into the description file

## Detail Files

- `detail/low-poly-fingerprint.md` — exact hex palettes (Bright/Moody/callouts), outfit colours, light rigs, shadows, fog, bloom, camera FOVs and frame-fill, UI panels, primitive-person dimensions, set/texture sources. Open with `muse.read` when building a renderer or lighting a set, or checking any exact number not in the table above.
- `detail/low-poly-route-engine.md` — Route 0 shipped `lowpoly` engine: commands, `project.json` settings, scene shape, app-only step substitutions, asset/credit handling, known limits. Open when `engine.mjs where` finds the engines and building a whole video there.
- `detail/low-poly-route-threejs.md` — Route A full build: 11 steps (project, renderer, low-res target, materials, cast driving, sets, cameras, post chain, overlay, check/render) plus final-pass shader and `poseActor` snippets. Open when hand-rolling in three.js.
- `detail/low-poly-route-blender.md` — Route B Blender/EEVEE setup, light values, Python scene snippet, ffmpeg finish. Open when rendering in Blender or fixing contact poses by eye.
- `detail/low-poly-shot-cards.md` — shot-card prompt templates P23 (whole short), P24 (Moody casino banner), P25 (Bright clinic walk/track), P26 (lab void orbit), P27 (office dutch insert pull-out). Open when starting a whole short or a single named shot; replace [TOPIC]/[LOOK]/[LINE].
- `detail/low-poly-traps.md` — full known-traps table with exact fixes (depth buffer, black heads, hair rebinding, chair/rug/seat geometry, lying clips, labels on hair, archive rate limits, music normalisation, etc.). Open when a render shows a symptom or before a first build.
