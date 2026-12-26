# S08. 3D cartoon shorts (Blender)

Big-headed cartoon people in fully dressed 3D sets, rendered in Blender EEVEE: white ball heads with drawn grey faces that change on the words, coloured bean torsos, black noodle limbs, ball hands, near-black ink outlines, soft cel light with a shape (window panes, lamp pools, blind stripes), soft contact shadows, creamy depth of field and real motion blur on camera flights. The camera rarely cuts: it flies from framing to framing inside one continuous set and creeps while it holds. Good for explainers, dark comedy, "true story" narrations and mini sitcoms. Typical length 30 to 60 s, 9:16 (1080x1920), or 16:9 (1920x1080) for the same scenes.

**Best route:** Blender MCP (or the shipped engine, Route 0) — jittered DOF, soft area-light shadows, vector motion blur and contact shading are what make the look, and three.js only fakes them. Use three.js (S07) only when Blender is not connected, there is no usable GPU, or for a fast storyboard animatic / 20 s draft in minutes.

## Fingerprint

- Aspect 9:16 1080x1920; 16:9 1920x1080 (sensor fits height: same framing height, more width). 30 fps animated on ones; lip-sync mouths on twos; frame 1 = 0.0 s, frame of a word = round(t x 30) + 1.
- Engine EEVEE, 48 samples final, 12 for tests, GI off. Colour management Standard / look None / display sRGB (never AgX/Filmic — cel materials end in Emission and hex values must land as picked; colours still render 15–25 % lighter, so pick every base a step darker).
- World #2a2622 at 0.6 indoors; outdoors the sky's top colour; nights 0.6 to 0.9.
- Skin/heads #f4f3ef, kept near-white under every light; shade side light grey, never beige.
- Limbs/hands #14100c; shoe soles #1a1410; ink #140d0a (near-black, not pure black).
- Shirt colours: one strong colour per hero, a step darker than wanted — e.g. #3a5a8c denim blue, #1e6a6a teal, #8c2f2a brick, #5a3f7a plum, #c08a1e mustard.
- Hair dark bases only: #2e180b deep brown, #7a3f20 auburn, #1c1a1e black, #8a8478 grey (a warm key lifts hair about 3x — salmon hair means the base was too light).
- Line weight: inverted-hull ink, about 7 px on screen at 1080 wide, kept constant per frame; lit side ~30 % of the shadow side.
- Camera sensor 24 mm VERTICAL (fits height). 9:16 hfov = 2 atan(6.75 / lens): 18 mm 41°, 24 mm 31.4°, 35 mm 21.8°. Lenses: wides 16–24 mm; MS/MCU 24–35 mm; CU 35–40 mm; long-lens CU 40–45 mm; top-down inserts 13–35 mm.
- Depth of field: focus on the subject's head every frame; f/2.2 (min f/1.9, f/2.4 dressed sets), f/5–7 wides, f/8–11 exteriors; jittered bokeh, overblur 5.
- Motion blur on, shutter 0.3, 1 step; shorter (0.08) keyed only on whip moves.
- Light rig: key AREA 900 W 4 m #fff0dc; rim AREA 320 W 3 m #e8f0ff; fill 40 % below the key in the complementary colour; practicals POINT 22–150 W #ffa24a to #ffb466; face kick POINT 16 W shadowless at night.
- Shadows soft (big area lights), shadow rays 2, steps 8, shadow pool 1024 MB; decorative lights shadow off.
- Contact shading: AO inside every material, distance 0.35 m, strength 0.55 (darkens to 45 % in tight corners).
- Post grade: bloom 0.5, midtone lift 0.5 → 0.575, saturation x1.2, unsharp 0.9, vignette pi/5, grain 5; targets luminance ~131, saturation ~113, contrast ~55 (0–255).
- Grammar: 4.5–5.5 framings per 10 s; hold median ~21 f (0.7 s); flights authored 16–20 f with in-out ease; creep 0.19 % of the distance per frame in holds. Cut only on a set change or time jump; a push accelerates into every set change; dissolves 8–12 f where the story jumps.

## Cast

Every character is an original design built from primitives, total height about 1.3 m (all sizes in metres at scale 1):

- **Head:** UV sphere radius 0.24 (0.48 wide), 48 x 24 segments, centre ~1.05 m above the floor. Head pivot at 0.93 of torso height; sphere centre 0.86 x radius above the pivot. Outline 7 mm.
- **Torso:** capsule radius 0.165, height 0.46, depth x0.8 (belly x1.0–1.3), shaped into a bean (fuller below the middle, narrower at shoulders, belly forward). Bottom at hips, 0.42 m. Outline 6 mm.
- **Limbs:** legs 0.42 long, radius 0.023, hips 0.075 off centre; arms 0.47 long, radius 0.021. Each a 3-point curve that bends like a hose, never stiff cylinders.
- **Hands:** black spheres radius 0.05; thumbs-up adds a mitten (sphere 0.055 squashed 0.8/1.2/1.25) and thumb cylinder 0.026 x 0.085.
- **Feet:** coloured shoe sphere 0.058 squashed (0.95, 1.55, 0.62) on a dark sole (1.0, 1.6, 0.3); black feet read as extra hands.
- **Hair:** cut-sphere shell at radius x1.06, 3 cm thick, hairline at 31° elevation (43° when brows must read), ink line along the hairline; buns and quiffs as spheres and tapered tubes.
- **Costume:** collars, tags, ties, lanyards, aprons, badges ON the bean's visual surface (compute it; capsule radius puts them inside). Decals 1.2 mm off, no outline.
- **Face:** drawn, not modelled — soft grey features, lidded half-oval resting eyes, rings with pupils for surprise, closed arcs for joy, big rounded mouths, brows that ride up onto the hair. Face area 84 % of head width, centred 3 % below the equator.
- **Smoothness:** spheres 48 x 24, or Subdivision Surface (viewport 1, render 2) on low-poly parts, placed BEFORE the outline Solidify.

Acting: heads 15–20° yaw plus 3–6° roll; expressions land in 5 frames with overshoot, brows 2 frames ahead; a take squashes the head 10 % for 2 f, overshoots by f5, settles by f11; blinks 3 frames, every 45–120 frames plus one per beat; breath 0.8 % squash per 3.4 s is the only idle motion; gestures 3–5 frames before the stressed word, 3-frame anticipation on big ones.

Never: real people or likenesses, photo faces, a cast copied from any show, arms straight up (they read as antennae: use hands at x +-0.42, y -0.14, z 0.8 m from the hips), object scale on an outlined mesh (bake scale into the mesh), more than 4 speaking characters in one set.

## Stages

- One continuous set per sequence: four walls, every corner closed, a ceiling only where a camera looks up, REAL holes behind doors and windows, a 360-degree sky cylinder (r ~26 m) outdoors; world colour = the sky's top colour.
- Scale: characters 1.3 m, so furniture is toy-sized — chairs seats 0.30–0.36 m, tables 0.6–0.72 m, counters 0.84–0.93 m, room height 2.5–2.8 m, doors 0.9 x 2.0 m.
- Order: layout, light (test the widest framing), painted surfaces with wear (stains, scuffs, ghost rectangles, a worn path), props, then ONE foreground object per camera.
- Density: no flat untextured area bigger than a sheet of paper on camera; every shelf full; foreground, mid and background in every framing; 8–15 readable props in an MS, 25–40 in a wide. Posters, calendars, wall cables, little lights, floor clutter read at phone size; switches and pens vanish below MCU.
- Layers: painted walls and floor, wall dressing, furniture, clutter, practicals, foreground. Decals 1.2 mm off surfaces, floor inserts 1 cm up.
- Colour script per set: one motivated key with a shape, a complementary fill, rims, glowing practicals. Nights blue-violet and BRIGHT, never realistic: sky #2a2c6e to #5a3f9a, moonlight #7ea6ff, warm practicals #ffb466. Interiors light.
- Shape over detail: pointed folded leaves, thin soft smoke without outline, dust lifted 15–35 cm; touching parts need a value step.

## Motion law

- Framings arrive 0–3 frames BEFORE their word and hold through it; a beat spoken during a flight is lost.
- Flights: 16–20 frames authored (reads as ~13), smoothstep/sine in-out so speed peaks in the middle. Keep at least 0.3 s (0.4 s for wides) of hold between the end of one flight and the start of the next.
- Creep in holds: dolly 0.19 % of eye-to-target distance per frame, capped at 35 %; 0.04 % near a foreground head.
- Into a set change: a push of 22–32 % of the distance over 0.4–0.6 s, cubic-in (fastest ON the cut).
- A hit: one decaying jolt, amplitude 0.035 m, 8 frames. Nothing else ever wobbles.
- Lens changes in a hold or on a cut, never mid-flight.
- Walks: stride 0.34 m, bob 0.07 m, arms opposite legs, ease in over 25 %, out over 20 %, paths 0.45 m from furniture.
- Banned: idle wobble, handheld shake, orbiting for its own sake, the same framing twice in a row, a dead-frontal head, a walk into a closed door.

## Words on screen

- Font: heavy open-licence sans (Archivo Black, Anton, or similar), white #ffffff, outline 6 px #1e1a14, soft drop shadow 2 px at 40 % black.
- Size 74 px at master resolution on the frame's short side (same pixels in 9:16 and 16:9). Centre-aligned at 70 % of height in 9:16, 82 % in 16:9.
- 1–3 words: a group closes after a word over 3 letters or with punctuation; pops 82 % → 104 % → 100 % in 110 ms; on at its first word, off at the next group (max 0.6 s after its last word).
- In-world text (signs, screens, documents) carries facts; never a stamp or red verdict word slammed over the picture. Text held 1.5 s or longer after it settles; whole in frame or out of it.
- Burn captions after the render with the K4 overlay page; Blender text objects only when words must sit in 3D.

## Sound

- Voiceover leads: one warm, dry narrator, 150–170 words per minute. Quoted lines are lip-synced; the narrator is never on screen.
- SFX palette: soft whoosh on long flights (-18 dB), pop on a face take, thud on a jolt, tick for clocks, ding for a realisation, cloth rustle on sits, door creak. Keep SFX sparse: one per framing at most.
- Music: none unless asked; then a light bed ducked under the voice.
- Loudness about -14 LUFS for the final mix (K5).

## Routes

**Route 0 — shipped engine (`toon-blender`).** When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: cast, sets, faces, fonts and finishing passes are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md. Recorded status, still unverified at the 2026-12-16 curation: **written from the engine's code, not run yet** (Blender would not start on the machine the card was written on; checked by reading code and `--dry`) — do one test frame before trusting it. Full commands, MCP blocks, project files, env switches, render times and limits: see Detail Files.

**Route B — Blender MCP, built by hand.** K2 rules apply (small blocks, named objects, save early). Everything that moves is computed per frame in Python and baked to keyframes (no drivers, no simulations), so any frame renders the same in any process. Never render a range through the MCP call — it freezes the open Blender and times out; bake, save the .blend, then render headless from the shell as a background job. Scene/cel-material/outline/character/face/light/camera/sitting code, grade variants, render budget and delivery commands: see Detail Files.

**Route A — three.js (S07).** Same cast, sets, grammar and faces with the shipped tools. Cannot match jittered DOF with clean bokeh on foreground edges (bokeh passes ring), soft shadows from 4 m area lights (three.js area lights cast none), true vector motion blur, or in-material contact AO. Faster: frames preview in milliseconds instead of 2–6 s, nothing to install beyond Node, and a 40 s draft renders in minutes on any laptop — use it for a 20 s draft in minutes rather than a finished short in two to three hours.

## Ship check

- [ ] Cast lineup render looked at: every head near-white, brows above the hairline, glasses as open rings, no costume part inside a body.
- [ ] Each set's widest framing: no hole, no bare world colour, key light with a shape, no flat untextured area bigger than a sheet of paper.
- [ ] Contact check prints clean on every shot: no limb point more than 8 mm inside a solid, no sitter more than 5 cm above or 3.5 cm into a seat.
- [ ] Every framing arrives 0–3 frames before its word; no spoken beat during a flight; hold of at least 0.3 s between flights.
- [ ] Framings per 10 s between 4.5 and 5.5 (count / seconds x 10); median flight 16–20 authored frames.
- [ ] Every face the shot is about is readable, lit, turned 15–20°, and changes on its word.
- [ ] Quoted lines lip-synced from first word start to last word end; the mouth never shut mid-line.
- [ ] 4–6 consecutive frames checked at every walk, sit, gesture and flight: no smear, no spin, nothing through the lens.
- [ ] Log of every final render contains no "Traceback" and no "Shadow buffer full".
- [ ] Graded frames sampled every 20 frames: luminance ~111–151, saturation ~90–136, contrast ~44–66 (0–255), nights bright, colours not washed.
- [ ] Every shot boundary of the assembled film stepped frame by frame: dissolves 8–12 frames, no magenta or frozen pad frames.
- [ ] Captions: 1–3 words, 74 px, at 70 % (9:16) or 82 % (16:9) height, every caption on screen while its words are spoken.
- [ ] Mix about -14 LUFS, voice clear over SFX; final file 1080x1920 (or 1920x1080), 30 fps, length = last word + ~1.2 s.
- [ ] All names, signs and characters original; no logos, real people, stamp overlays or AI-voice notice; watched once at full speed.

## Detail Files

- `~/workspace/custom-skills/boris-3d-lite/detail/3d-cartoon-shorts-blender/route0-engine.md` — Route 0 shipped engine: headless commands, Blender-MCP blocks, project files, env switches, render times, limits. Open with `muse.read` when using the `toon-blender` engine.
- `~/workspace/custom-skills/boris-3d-lite/detail/3d-cartoon-shorts-blender/route-b-blender-mcp.md` — Route B hand-build code: scene setup, cel material, ink outlines, character build, face sequence/material, light rig (day/night), camera/DOF bake, sitting/contact checks, grade variants, render budget, background rendering, captions/mix delivery. Open with `muse.read` when building in Blender via MCP.
- `~/workspace/custom-skills/boris-3d-lite/detail/3d-cartoon-shorts-blender/shot-cards.md` — Shot cards P33 whole short, P34 two on a bench, P35 night laundromat, P36 doorway entrance reveal (full prompt blocks). Open with `muse.read` when starting one of those shapes.
- `~/workspace/custom-skills/boris-3d-lite/detail/3d-cartoon-shorts-blender/known-traps.md` — Known traps table (sunk sitters, missing shadows, smeared flights, salmon hair, outline widths, pool/process limits, and fixes). Open with `muse.read` when something looks wrong or before a final render.
