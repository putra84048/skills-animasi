# Detail: S08 fingerprint, cast, stages, motion, words, sound and routes

Source: S08 in boris-3d-skill.md (pre-curation 2026-12-16), preserved verbatim. Open with muse.read when exact values or route-choice detail beyond the main S08 summary are needed (Route 0 and Route B code: s08-code-snippets.md).

### Fingerprint

| Property | Value |
|---|---|
| Aspect | 9:16 1080x1920; 16:9 1920x1080 (sensor fits height: same framing height, more width) |
| Frame rate | 30 fps, animated on ones; lip-sync mouths on twos; frame 1 = 0.0 s, frame of a word = round(t x 30) + 1 |
| Engine | EEVEE, 48 samples final, 12 for tests, GI off |
| Colour management | View transform Standard, look None, display sRGB |
| World | #2a2622 at 0.6 indoors; outdoors the sky's top colour; nights 0.6 to 0.9 |
| Skin / heads | #f4f3ef, kept near-white under every light; shade side a light grey, never beige |
| Limbs, hands | #14100c; shoe soles #1a1410; ink #140d0a (near-black, not pure black) |
| Shirt colours | one strong colour per hero, picked a step darker than wanted: e.g. #3a5a8c denim blue, #1e6a6a teal, #8c2f2a brick, #5a3f7a plum, #c08a1e mustard |
| Hair | dark bases only: #2e180b deep brown, #7a3f20 auburn, #1c1a1e black, #8a8478 grey (a warm key lifts hair about 3x) |
| Line weight | inverted-hull ink, about 7 px on screen at 1080 wide, kept constant per frame; heavier on the shadow side (lit side ~30 % of the shadow side) |
| Camera | sensor 24 mm VERTICAL (fits height). 9:16 hfov = 2 atan(6.75 / lens): 18 mm 41 deg, 24 mm 31.4 deg, 35 mm 21.8 deg |
| Lenses | wides 16 to 24 mm; MS / MCU 24 to 35 mm; CU 35 to 40 mm; long-lens CU 40 to 45 mm; top-down inserts 13 to 35 mm |
| Depth of field | focus on the subject's head every frame; f/2.2 (min f/1.9, f/2.4 dressed sets), f/5 to 7 wides, f/8 to 11 exteriors; jittered bokeh, overblur 5 |
| Motion blur | on, shutter 0.3, 1 step; shorter (0.08) keyed only on whip moves |
| Light rig | key AREA 900 W 4 m #fff0dc; rim AREA 320 W 3 m #e8f0ff; fill 40 % below the key in the complementary colour; practicals POINT 22 to 150 W #ffa24a to #ffb466; face kick POINT 16 W shadowless (see Route B) |
| Shadows | soft (big area lights), shadow rays 2, steps 8, shadow pool 1024 MB; decorative lights shadow off |
| Contact shading | AO inside every material: distance 0.35 m, strength 0.55 (darkens to 45 % in tight corners) |
| Post (grade) | bloom 0.5, midtone lift 0.5 -> 0.575, saturation x1.2, unsharp 0.9, vignette pi/5, grain 5; targets luminance ~131, saturation ~113, contrast ~55 (0 to 255) |
| Grammar | 4.5 to 5.5 framings per 10 s; hold median ~21 f (0.7 s); flights authored 16 to 20 f with in-out ease; creep 0.19 % of the distance per frame in holds |
| Cuts / transitions | cut only on a set change or a time jump; a push that accelerates into every set change; dissolves 8 to 12 f where the story jumps |

### Cast

Every character is an original design built from primitives. Total height about 1.3 m (all sizes in metres at scale 1):

- **Head:** UV sphere radius 0.24 (0.48 wide), 48 x 24 segments, centre ~1.05 m above the floor. The head pivot sits at 0.93 of the torso height; the sphere centre sits 0.86 x radius above the pivot. Outline 7 mm.
- **Torso:** capsule radius 0.165, height 0.46, depth x0.8 (x belly 1.0 to 1.3), shaped into a bean (fuller below the middle, narrower at the shoulders, belly forward). Bottom at the hips, 0.42 m. Outline 6 mm.
- **Limbs:** legs 0.42 long, radius 0.023, hips 0.075 off centre; arms 0.47 long, radius 0.021. Each a 3-point curve that bends like a hose, never stiff cylinders.
- **Hands:** black spheres radius 0.05; for a thumbs-up add a mitten (sphere 0.055 squashed 0.8 / 1.2 / 1.25) and a thumb cylinder 0.026 x 0.085.
- **Feet:** coloured shoe sphere 0.058 squashed (0.95, 1.55, 0.62) on a dark sole (1.0, 1.6, 0.3); black feet read as extra hands.
- **Hair:** a cut-sphere shell at radius x1.06, 3 cm thick, hairline at 31 deg elevation (43 deg when brows must read), an ink line along the hairline; buns and quiffs as spheres and tapered tubes.
- **Costume:** collars, tags, ties, lanyards, aprons, badges ON the bean's visual surface (compute it; the capsule radius puts them inside). Decals 1.2 mm off, no outline.
- **Face:** drawn, not modelled: soft grey features, lidded half-oval resting eyes, rings with pupils for surprise, closed arcs for joy, big rounded mouths, brows that ride up onto the hair. Face area 84 % of the head width, centred 3 % below the equator.
- **Smoothness:** spheres 48 x 24, or a Subdivision Surface (viewport 1, render 2) on low-poly parts, placed BEFORE the outline Solidify.

Acting: heads 15 to 20 deg yaw plus 3 to 6 deg roll; expressions land in 5 frames with overshoot, brows 2 frames ahead; a take squashes the head 10 % for 2 f, overshoots by f5, settles by f11; blinks 3 frames, every 45 to 120 frames plus one per beat; breath 0.8 % squash per 3.4 s is the only idle motion; gestures 3 to 5 frames before the stressed word, 3-frame anticipation on big ones.

Never: real people or likenesses, photo faces, a cast copied from any show, arms straight up (they read as antennae: use hands at x +-0.42, y -0.14, z 0.8 m from the hips), object scale on an outlined mesh (bake the scale into the mesh), more than 4 speaking characters in one set.

### Stages

- One continuous set per sequence: four walls, every corner closed, a ceiling only where a camera looks up, REAL holes behind doors and windows, a 360-degree sky cylinder (r ~26 m) outdoors; world colour = the sky's top colour.
- Scale: characters 1.3 m, so furniture is toy-sized: chairs with seats 0.30 to 0.36 m, tables 0.6 to 0.72 m, counters 0.84 to 0.93 m, room height 2.5 to 2.8 m, doors 0.9 x 2.0 m.
- Order: layout, light (test the widest framing), painted surfaces with wear (stains, scuffs, ghost rectangles, a worn path), props, then ONE foreground object per camera.
- Density: no flat untextured area bigger than a sheet of paper on camera; every shelf full; foreground, mid and background in every framing; 8 to 15 readable props in an MS, 25 to 40 in a wide (my working counts). Posters, calendars, wall cables, little lights, floor clutter read at phone size; switches and pens vanish below MCU.
- Layers: painted walls and floor, wall dressing, furniture, clutter, practicals, foreground. Decals 1.2 mm off surfaces, floor inserts 1 cm up.
- Colour script per set: one motivated key with a shape, a complementary fill, rims, glowing practicals. Nights blue-violet and BRIGHT, never realistic: sky #2a2c6e to #5a3f9a, moonlight #7ea6ff, warm practicals #ffb466. Interiors light.
- Shape over detail: pointed folded leaves, thin soft smoke without outline, dust lifted 15 to 35 cm; touching parts need a value step.

### Motion law

- Framings arrive 0 to 3 frames BEFORE their word and hold through it; a beat spoken during a flight is lost.
- Flights: 16 to 20 frames authored (reads as ~13), smoothstep / sine in-out so speed peaks in the middle. Keep at least 0.3 s (0.4 s for wides) of hold between the end of one flight and the start of the next.
- Creep in holds: dolly 0.19 % of the eye-to-target distance per frame, capped at 35 %; 0.04 % near a foreground head.
- Into a set change: a push of 22 to 32 % of the distance over 0.4 to 0.6 s, cubic-in (fastest ON the cut).
- A hit: one decaying jolt, amplitude 0.035 m, 8 frames. Nothing else ever wobbles.
- Lens changes in a hold or on a cut, never mid-flight.
- Walks: stride 0.34 m, bob 0.07 m, arms opposite legs, ease in over 25 %, out over 20 %, paths 0.45 m from furniture.
- Banned: idle wobble, handheld shake, orbiting for its own sake, the same framing twice in a row, a dead-frontal head, a walk into a closed door.

### Words on screen

- Font: a heavy open-licence sans (Archivo Black, Anton, or any similar open-licence font), white #ffffff, outline 6 px #1e1a14, soft drop shadow 2 px at 40 % black.
- Size 74 px at master resolution on the frame's short side (same pixels in 9:16 and 16:9). Centre-aligned at 70 % of the height in 9:16, 82 % in 16:9.
- 1 to 3 words: a group closes after a word over 3 letters or with punctuation; pops 82 % -> 104 % -> 100 % in 110 ms; on at its first word, off at the next group (max 0.6 s after its last word).
- In-world text (signs, screens, documents) carries facts; never a stamp or red verdict word slammed over the picture. Text held 1.5 s or longer after it settles; whole in frame or out of it.
- Burn captions after the render with the K4 overlay page; Blender text objects only when words must sit in 3D.

### Sound

- Voiceover leads: one warm, dry narrator, 150 to 170 words per minute (my own range). Quoted lines are lip-synced; the narrator is never on screen.
- SFX palette: soft whoosh on long flights (-18 dB), pop on a face take, thud on a jolt, tick for clocks, ding for a realisation, cloth rustle on sits, door creak. Keep SFX sparse: one per framing at most.
- Music: none unless asked; then a light bed ducked under the voice.
- Loudness about -14 LUFS for the final mix (K5).

### Which route when

Blender MCP wins for this style: soft area shadows, jittered DOF, vector motion blur and AO contact shading are the look, and they cost nothing extra in EEVEE. Use three.js (S07) when Blender is not installed, on a machine without a usable GPU, for a fast storyboard animatic before the Blender build, or when the user wants a 20 s draft in minutes rather than a finished short in two to three hours.
