# Detail: S08 3D cartoon shorts (Blender)

Big-headed cartoon people in fully dressed 3D sets, rendered in Blender EEVEE: white ball heads with drawn grey faces that change on the words, coloured bean torsos, black noodle limbs, ball hands, near-black ink outlines, soft cel light with a shape (window panes, lamp pools, blind stripes), soft contact shadows, creamy depth of field and real motion blur on camera flights. The camera rarely cuts: it flies from framing to framing inside one continuous set and creeps while it holds. Good for explainers, dark comedy, "true story" narrations and mini sitcoms. Typical length 30 to 60 s, 9:16 (1080x1920), or 16:9 (1920x1080) for the same scenes.

**Best route:** Blender MCP (jittered DOF, soft area-light shadows, vector motion blur and contact shading are what make the look, and three.js only fakes them); Route 0 shipped engine `toon-blender` first for whole videos when `node TOOLS/engine.mjs where` finds it. Full tables, engine commands, Route B code steps 1-12, shot cards, traps: Detail Files.

## Fingerprint (condensed; full table in detail file)

| Property | Value |
|---|---|
| Aspect / frame rate | 9:16 1080x1920; 16:9 1920x1080 (sensor fits height: same framing height, more width). 30 fps on ones; lip-sync mouths on twos; frame 1 = 0.0 s, frame of a word = round(t x 30) + 1 |
| Engine / colour | EEVEE, 48 samples final, 12 tests, GI off. View transform Standard, look None, display sRGB (AgX/Filmic desaturate the picked hexes; colours still render 15-25% lighter, so pick every base a step darker) |
| World / skin / ink | World `#2a2622` at 0.6 indoors; outdoors the sky's top colour; nights 0.6-0.9. Skin/heads `#f4f3ef` near-white under every light, shade side light grey never beige. Limbs/hands `#14100c`, shoe soles `#1a1410`, ink `#140d0a` (near-black, not pure black) |
| Shirt / hair colours | One strong colour per hero, a step darker than wanted: denim `#3a5a8c`, teal `#1e6a6a`, brick `#8c2f2a`, plum `#5a3f7a`, mustard `#c08a1e`. Hair dark bases only: `#2e180b`, `#7a3f20`, `#1c1a1e`, grey `#8a8478` (a warm key lifts hair about 3x) |
| Line weight | Inverted-hull ink, about 7 px on screen at 1080 wide, kept constant per frame (keyed from camera distance); heavier on the shadow side (lit side ~30% of shadow side). Widths: 6 mm bodies, 7 mm heads, 4-5 mm small props, 9-10 mm parts over 2 m |
| Camera / lenses | Sensor 24 mm VERTICAL (fits height). 9:16 hfov = 2 atan(6.75/lens): 18 mm 41 deg, 24 mm 31.4 deg, 35 mm 21.8 deg. Wides 16-24 mm; MS/MCU 24-35 mm; CU 35-40 mm; long-lens CU 40-45 mm; top-down inserts 13-35 mm |
| DOF / motion blur | Focus on the subject's head every frame; f/2.2 (min f/1.9, f/2.4 dressed sets), f/5-7 wides, f/8-11 exteriors; jittered bokeh, overblur 5. Motion blur on, shutter 0.3, 1 step; 0.08 keyed only on whip moves |
| Light rig | Key AREA 900 W 4 m `#fff0dc`; rim AREA 320 W 3 m `#e8f0ff`; fill 40% of key in complementary colour; practicals POINT 22-150 W `#ffa24a`-`#ffb466`; night face kick POINT 16 W shadowless on the head pivot. The cel lift compresses light power: change bases and the key, not fills |
| Shadows / contact | Soft (big area lights), shadow rays 2, steps 8, shadow pool 1024 MB (512 overflows in dressed sets); decorative lights shadow off. AO inside every material: distance 0.35 m, strength 0.55 |
| Post (grade) | Bloom 0.5, midtone lift 0.5 -> 0.575, saturation x1.2, unsharp 0.9, vignette pi/5, grain 5; targets luminance ~131, saturation ~113, contrast ~55 (0-255). Red rooms and violet nights want saturation 1.0 and a gentler curve; probe variants on every 20th frame and look |
| Grammar | 4.5-5.5 framings per 10 s; hold median ~21 f (0.7 s); flights authored 16-20 f with in-out ease; creep 0.19% of distance per frame in holds. Cut only on set change or time jump; push accelerating into every set change; dissolves 8-12 f on story jumps |

## Cast

Every character is an original design built from primitives, total height about 1.3 m (all sizes in metres at scale 1); full build numbers in the detail file.

- **Head:** UV sphere radius 0.24 (0.48 wide), 48x24 segments, centre ~1.05 m above the floor; pivot at 0.93 of torso height, sphere centre 0.86 x radius above pivot. Outline 7 mm.
- **Torso:** capsule radius 0.165, height 0.46, depth x0.8 (belly x1.0-1.3), shaped into a bean (fuller below middle, narrower at shoulders, belly forward). Bottom at hips, 0.42 m. Outline 6 mm.
- **Limbs/hands/feet:** legs 0.42 long r 0.023, hips 0.075 off centre; arms 0.47 long r 0.021; each a 3-point curve bending like a hose, never stiff cylinders. Hands black spheres r 0.05 (thumbs-up: mitten + thumb cylinder). Feet coloured shoe spheres squashed on dark soles; black feet read as extra hands.
- **Hair/costume:** cut-sphere shell at r x1.06, 3 cm thick, hairline 31 deg elevation (43 deg when brows must read), ink line along hairline; buns/quiffs as spheres and tapered tubes. Collars, ties, aprons, badges sit ON the bean's visual surface (capsule radius puts them inside); decals 1.2 mm off, no outline.
- **Face:** drawn, not modelled: soft grey features, lidded half-oval resting eyes, rings with pupils for surprise, closed arcs for joy, big rounded mouths, brows riding up onto the hair. Face area 84% of head width, centred 3% below the equator. Smoothness: 48x24 spheres or Subdivision Surface (viewport 1, render 2) placed BEFORE the outline Solidify.
- **Acting:** heads 15-20 deg yaw plus 3-6 deg roll; expressions land in 5 frames with overshoot, brows 2 frames ahead; a take squashes the head 10% for 2 f, overshoots by f5, settles by f11; blinks 3 frames, every 45-120 frames plus one per beat; breath 0.8% squash per 3.4 s is the only idle motion; gestures 3-5 frames before the stressed word, 3-frame anticipation on big ones.
- **Never:** real people or likenesses, photo faces, a cast copied from any show, arms straight up (they read as antennae: use hands at x +-0.42, y -0.14, z 0.8 m from the hips), object scale on an outlined mesh (bake scale into the mesh), more than 4 speaking characters in one set.

## Stages

- One continuous set per sequence: four walls, every corner closed, a ceiling only where a camera looks up, REAL holes behind doors and windows, a 360-degree sky cylinder (r ~26 m) outdoors; world colour = the sky's top colour.
- Scale: characters 1.3 m, so furniture is toy-sized: chairs seats 0.30-0.36 m, tables 0.6-0.72 m, counters 0.84-0.93 m, room height 2.5-2.8 m, doors 0.9 x 2.0 m.
- Order: layout, light (test the widest framing), painted surfaces with wear (stains, scuffs, ghost rectangles, worn path), props, then ONE foreground object per camera.
- Density: no flat untextured area bigger than a sheet of paper on camera; every shelf full; foreground, mid and background in every framing; 8-15 readable props in an MS, 25-40 in a wide. Posters, calendars, wall cables, little lights, floor clutter read at phone size; switches and pens vanish below MCU.
- Layers: painted walls and floor, wall dressing, furniture, clutter, practicals, foreground. Decals 1.2 mm off surfaces, floor inserts 1 cm up.
- Colour script per set: one motivated key with a shape, a complementary fill, rims, glowing practicals. Nights blue-violet and BRIGHT, never realistic: sky `#2a2c6e`-`#5a3f9a`, moonlight `#7ea6ff`, warm practicals `#ffb466`. Interiors light.
- Shape over detail: pointed folded leaves, thin soft smoke without outline, dust lifted 15-35 cm; touching parts need a value step.

## Motion law

- Framings arrive 0-3 frames BEFORE their word and hold through it; a beat spoken during a flight is lost.
- Flights: 16-20 frames authored (reads as ~13), smoothstep/sine in-out so speed peaks in the middle. Keep at least 0.3 s (0.4 s for wides) of hold between the end of one flight and the start of the next.
- Creep in holds: dolly 0.19% of eye-to-target distance per frame, capped at 35%; 0.04% near a foreground head.
- Into a set change: a push of 22-32% of the distance over 0.4-0.6 s, cubic-in (fastest ON the cut).
- A hit: one decaying jolt, amplitude 0.035 m, 8 frames. Nothing else ever wobbles.
- Lens changes in a hold or on a cut, never mid-flight (no long-to-wide blend during a blurred flight).
- Walks: stride 0.34 m, bob 0.07 m, arms opposite legs, ease in over 25%, out over 20%, paths 0.45 m from furniture.
- Banned: idle wobble, handheld shake, orbiting for its own sake, the same framing twice in a row, a dead-frontal head, a walk into a closed door.

## Words on screen

- Font: a heavy open-licence sans (Archivo Black, Anton, or similar), white `#ffffff`, outline 6 px `#1e1a14`, soft drop shadow 2 px at 40% black.
- Size 74 px at master resolution on the frame's short side (same pixels in 9:16 and 16:9). Centre-aligned at 70% of the height in 9:16, 82% in 16:9.
- 1-3 words: a group closes after a word over 3 letters or with punctuation; pops 82% -> 104% -> 100% in 110 ms; on at its first word, off at the next group (max 0.6 s after its last word).
- In-world text (signs, screens, documents) carries facts; never a stamp or red verdict word slammed over the picture. Text held 1.5 s or longer after it settles; whole in frame or out of it.
- Burn captions after the render with the K4 overlay page; Blender text objects only when words must sit in 3D.

## Sound

- Voiceover leads: one warm, dry narrator, 150-170 words per minute. Quoted lines are lip-synced; the narrator is never on screen.
- SFX palette: soft whoosh on long flights (-18 dB), pop on a face take, thud on a jolt, tick for clocks, ding for a realisation, cloth rustle on sits, door creak. Keep SFX sparse: one per framing at most.
- Music: none unless asked; then a light bed ducked under the voice.
- Loudness about -14 LUFS for the final mix (K5).

## Routes (summary; full steps and code in detail files)

- **Route 0 shipped engine `toon-blender`** (`engines/toon-blender/`, skill `engine-skills/blender-toon-shorts/`): if `node TOOLS/engine.mjs where` finds the engines, use it for whole videos — cast, sets, faces, fonts and finishing passes are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md. Headless: `new toon-blender`, `blender-engine.mjs where/frame/check/render`; each shot is a Python file run inside Blender by `engine/run.py`; needs Blender 5.x, a Pillow Python (faces are drawn outside Blender) and ffmpeg. **Status: written from the engine's code, not run yet** — Blender would not start on the machine the card was written on, so it was checked by reading code and `--dry` only; do one test frame before trusting it. Quoted render times (original machine, not ours): test ~1-3 s/frame at 0.4x/12 samples plus 4-8 s build; final ~2.2 s/frame day, ~6.3 s dense night, 4 in parallel, 60 s film 35-70 min; at most 4 Blenders at once. Project files, MCP blocks, env switches, limits (no Pillow = no faces/dissolves, no grade/captions/sound in runner): detail file.
- **Route A three.js:** chapter S07 builds the same cast, sets, grammar and faces with the shipped tools; follow it when Blender is not connected. It cannot match jittered DOF, soft shadows from 4 m area lights, true vector motion blur, or in-material contact AO; it is faster (frames preview in milliseconds, a 40 s draft renders in minutes).
- **Route B Blender MCP:** K2 rules apply (small blocks, named objects, save early); everything that moves is computed per frame in Python and baked to keyframes (no drivers, no simulations). Recipe: scene in Standard with EEVEE settings (pool 1024 MB, jittered bokeh overblur 5); cel material (diffuse -> ShaderToRGB, gamma lift 0.62 clothes/walls, 0.75 posters, 0.8 limbs/shoes, 0.45 flat paper, AO 0.35 m multiplied in, emitted); inverted-hull ink Solidify with thickness keyed per frame to a constant ~7 px; character build from empties (bean pushed out below/front, 3-point Bezier limbs); faces as a Pillow-drawn PNG sequence projected in object space (visemes on twos leading sound by 2.5 frames, numbered on global frames, padded 24 frames past each shot); day/night light rigs with practical wattages; camera DOF/motion-blur bake with framing widths in head-widths; sitting by ray-finding the seat top plus a contact check; grade; render budget (time the second frame, drop samples only past ~10 s/frame); long renders headless in the background, never through the MCP call; then captions (K4), encode (K6), mix (K5). All code blocks verbatim: detail file.
- **Which route when:** Blender MCP wins for this style — soft area shadows, jittered DOF, vector motion blur and AO contact shading are the look and cost nothing extra in EEVEE. Use three.js (S07) when Blender is not installed, on a machine without a usable GPU, for a fast storyboard animatic, or for a 20 s draft in minutes rather than a finished short in two to three hours.

## Ship check (condensed; full list in detail file)

Cast lineup looked at (heads near-white, brows above hairline, glasses as open rings, no costume inside a body). Widest framing per set: no hole or bare world colour, key light with a shape, no flat area over a sheet of paper. Contact check clean on every shot (no limb >8 mm inside a solid; no sitter >5 cm above or 3.5 cm into its seat). Every framing arrives 0-3 frames before its word, no beat during a flight, >=0.3 s holds; 4.5-5.5 framings per 10 s, median flight 16-20 frames. Every face the shot is about readable, lit, turned 15-20 deg, changing on its word; quoted lines lip-synced first-to-last word, mouth never shut mid-line. 4-6 consecutive frames checked at every walk, sit, gesture and flight. Final-render logs free of "Traceback" and "Shadow buffer full". Graded samples every 20 frames in range (luminance ~111-151, saturation ~90-136, contrast ~44-66), nights bright. Shot boundaries stepped frame by frame (dissolves 8-12 f, no magenta/frozen pads). Captions 1-3 words, 74 px, at 70%/82% height, on screen while spoken. Mix ~-14 LUFS; final file 1080x1920 (or 1920x1080), 30 fps, length = last word + ~1.2 s. All names, signs and characters original; no logos, real people, stamp overlays or AI-voice notice; watched once at full speed.

## Detail Files

- `details/s08-fingerprint-and-routes.md` — full Fingerprint table, Cast build numbers, Stages, Motion law, Words on screen, Sound, Which-route-when, verbatim. Open with `muse.read` when exact values beyond the condensed versions above are needed.
- `details/s08-code-snippets.md` — Route 0 headless commands, flags, project files and MCP blocks 1-5, and Route B Blender MCP steps 1-12 with all code (scene, cel material, ink bake, character build, face material, light rigs, camera bake, seat ray-cast/contact check, grade, render budget, background renders, captions/mix/delivery), verbatim. Open with `muse.read` when implementing Route 0 or Route B.
- `details/s08-shot-cards.md` — shot cards P33 whole cartoon short (lighthouse keeper), P34 two on a bench, P35 night laundromat interior, P36 doorway entrance reveal, verbatim prompts with settings and checks. Open with `muse.read` when starting a matching job; replace bracketed slots.
- `details/s08-traps-and-ship-check.md` — Known traps table (20 failure -> fix rows) and the full Ship check list, verbatim. Open with `muse.read` before rendering, when a failure matches a trap, and before delivery.
