# S08. 3D cartoon shorts (Blender)

Big-headed cartoon people in fully dressed 3D sets, rendered in Blender EEVEE: white ball heads with drawn grey faces that change on the words, coloured bean torsos, black noodle limbs, ball hands, near-black ink outlines, soft cel light with a shape (window panes, lamp pools, blind stripes), soft contact shadows, creamy depth of field and real motion blur on camera flights. The camera rarely cuts: it flies from framing to framing inside one continuous set and creeps while it holds. Good for explainers, dark comedy, "true story" narrations and mini sitcoms. Typical length 30 to 60 s, 9:16 (1080x1920), or 16:9 (1920x1080) for the same scenes.

**Best route:** Blender MCP (jittered DOF, soft area-light shadows, vector motion blur and contact shading are what make the look, and three.js only fakes them). Full code, engine commands and example prompts live in the detail files listed at the end — open them only when building.

## Fingerprint

- Aspect 9:16 1080x1920; 16:9 1920x1080 (sensor fits height: same framing height, more width). 30 fps, animated on ones; lip-sync mouths on twos; frame 1 = 0.0 s, frame of a word = round(t x 30) + 1.
- Engine EEVEE, 48 samples final, 12 for tests, GI off. View transform Standard, look None, display sRGB.
- World #2a2622 at 0.6 indoors; outdoors the sky's top colour; nights 0.6 to 0.9.
- Heads/skin #f4f3ef, kept near-white under every light; shade side light grey, never beige. Limbs/hands #14100c; shoe soles #1a1410; ink #140d0a (near-black, not pure black).
- Shirts: one strong colour per hero, picked a step darker than wanted — e.g. #3a5a8c denim blue, #1e6a6a teal, #8c2f2a brick, #5a3f7a plum, #c08a1e mustard.
- Hair, dark bases only: #2e180b deep brown, #7a3f20 auburn, #1c1a1e black, #8a8478 grey (a warm key lifts hair about 3x).
- Ink: inverted hull, about 7 px on screen at 1080 wide, kept constant per frame; heavier on the shadow side (lit side ~30% of the shadow side). Design widths 6 mm bodies, 7 mm heads, 4–5 mm small props, 9–10 mm parts over 2 m.
- Camera sensor 24 mm VERTICAL (fits height). 9:16 hfov = 2 atan(6.75 / lens): 18 mm 41°, 24 mm 31.4°, 35 mm 21.8°. Lenses: wides 16–24 mm; MS/MCU 24–35 mm; CU 35–40 mm; long-lens CU 40–45 mm; top-down inserts 13–35 mm.
- DOF: focus on the subject's head every frame; f/2.2 (min f/1.9, f/2.4 dressed sets), f/5–7 wides, f/8–11 exteriors; jittered bokeh, overblur 5.
- Motion blur on, shutter 0.3, 1 step; 0.08 keyed only on whip moves.
- Light rig: key AREA 900 W 4 m #fff0dc; rim AREA 320 W 3 m #e8f0ff; fill 40% below the key in the complementary colour; practicals POINT 22–150 W #ffa24a to #ffb466; face kick POINT 16 W shadowless (Route B detail).
- Shadows soft (big area lights), shadow rays 2, steps 8, shadow pool 1024 MB; decorative lights shadow off.
- Contact shading: AO inside every material, distance 0.35 m, strength 0.55 (darkens to 45% in tight corners).
- Post grade: bloom 0.5, midtone lift 0.5 → 0.575, saturation x1.2, unsharp 0.9, vignette pi/5, grain 5; targets luminance ~131, saturation ~113, contrast ~55 (0–255). Probe variants per film (red rooms / violet nights want lower saturation — see Route B detail).
- Grammar: 4.5–5.5 framings per 10 s; hold median ~21 f (0.7 s) (flight and creep timing under Motion law). Cut only on a set change or a time jump; a push accelerates into every set change; dissolves 8–12 f where the story jumps.

## Cast

Every character is an original design built from primitives. Total height about 1.3 m (all sizes in metres at scale 1):

- Head: UV sphere radius 0.24 (0.48 wide), 48 x 24 segments, centre ~1.05 m above the floor. Head pivot at 0.93 of torso height; sphere centre 0.86 x radius above the pivot. Outline 7 mm.
- Torso: capsule radius 0.165, height 0.46, depth x0.8 (belly x1.0–1.3), shaped into a bean (fuller below the middle, narrower at shoulders, belly forward). Bottom at hips, 0.42 m. Outline 6 mm.
- Limbs: legs 0.42 long, radius 0.023, hips 0.075 off centre; arms 0.47 long, radius 0.021. Each a 3-point curve that bends like a hose, never stiff cylinders.
- Hands: black spheres radius 0.05; thumbs-up adds a mitten (sphere 0.055 squashed 0.8/1.2/1.25) and thumb cylinder 0.026 x 0.085.
- Feet: coloured shoe sphere 0.058 squashed (0.95, 1.55, 0.62) on a dark sole (1.0, 1.6, 0.3); black feet read as extra hands.
- Hair: cut-sphere shell at radius x1.06, 3 cm thick, hairline at 31° elevation (43° when brows must read), ink line along the hairline; buns and quiffs as spheres and tapered tubes.
- Costume: collars, tags, ties, lanyards, aprons, badges ON the bean's visual surface (compute it; the capsule radius puts them inside). Decals 1.2 mm off, no outline.
- Face: drawn, not modelled — soft grey features, lidded half-oval resting eyes, rings with pupils for surprise, closed arcs for joy, big rounded mouths, brows that ride up onto the hair. Face area 84% of head width, centred 3% below the equator.
- Smoothness: spheres 48 x 24, or Subdivision Surface (viewport 1, render 2) on low-poly parts, placed BEFORE the outline Solidify.

Acting: heads 15–20° yaw plus 3–6° roll; expressions land in 5 frames with overshoot, brows 2 frames ahead; a take squashes the head 10% for 2 f, overshoots by f5, settles by f11; blinks 3 frames, every 45–120 frames plus one per beat; breath 0.8% squash per 3.4 s is the only idle motion; gestures 3–5 frames before the stressed word, 3-frame anticipation on big ones.

Never: real people or likenesses, photo faces, a cast copied from any show, arms straight up (they read as antennae: use hands at x ±0.42, y -0.14, z 0.8 m from the hips), object scale on an outlined mesh (bake the scale into the mesh), more than 4 speaking characters in one set.

## Stages

- One continuous set per sequence: four walls, every corner closed, a ceiling only where a camera looks up, REAL holes behind doors and windows, a 360-degree sky cylinder (r ~26 m) outdoors; world colour = the sky's top colour.
- Scale: characters 1.3 m, so furniture is toy-sized: chairs with seats 0.30–0.36 m, tables 0.6–0.72 m, counters 0.84–0.93 m, room height 2.5–2.8 m, doors 0.9 x 2.0 m.
- Order: layout, light (test the widest framing), painted surfaces with wear (stains, scuffs, ghost rectangles, a worn path), props, then ONE foreground object per camera.
- Density: no flat untextured area bigger than a sheet of paper on camera; every shelf full; foreground, mid and background in every framing; 8–15 readable props in an MS, 25–40 in a wide. Posters, calendars, wall cables, little lights, floor clutter read at phone size; switches and pens vanish below MCU.
- Layers: painted walls and floor, wall dressing, furniture, clutter, practicals, foreground. Decals 1.2 mm off surfaces, floor inserts 1 cm up.
- Colour script per set: one motivated key with a shape, a complementary fill, rims, glowing practicals. Nights blue-violet and BRIGHT, never realistic: sky #2a2c6e to #5a3f9a, moonlight #7ea6ff, warm practicals #ffb466. Interiors light.
- Shape over detail: pointed folded leaves, thin soft smoke without outline, dust lifted 15–35 cm; touching parts need a value step.

## Motion law

- Framings arrive 0–3 frames BEFORE their word and hold through it; a beat spoken during a flight is lost.
- Flights: 16–20 frames authored (reads as ~13), smoothstep / sine in-out so speed peaks in the middle. Keep at least 0.3 s (0.4 s for wides) of hold between the end of one flight and the start of the next.
- Creep in holds: dolly 0.19% of the eye-to-target distance per frame, capped at 35%; 0.04% near a foreground head.
- Into a set change: a push of 22–32% of the distance over 0.4–0.6 s, cubic-in (fastest ON the cut).
- A hit: one decaying jolt, amplitude 0.035 m, 8 frames. Nothing else ever wobbles.
- Lens changes in a hold or on a cut, never mid-flight.
- Walks: stride 0.34 m, bob 0.07 m, arms opposite legs, ease in over 25%, out over 20%, paths 0.45 m from furniture.
- Banned: idle wobble, handheld shake, orbiting for its own sake, the same framing twice in a row, a dead-frontal head, a walk into a closed door.

## Words on screen

- Font: a heavy open-licence sans (Archivo Black, Anton, or any similar), white #ffffff, outline 6 px #1e1a14, soft drop shadow 2 px at 40% black.
- Size 74 px at master resolution on the frame's short side (same pixels in 9:16 and 16:9). Centre-aligned at 70% of the height in 9:16, 82% in 16:9.
- 1–3 words: a group closes after a word over 3 letters or with punctuation; pops 82% → 104% → 100% in 110 ms; on at its first word, off at the next group (max 0.6 s after its last word).
- In-world text (signs, screens, documents) carries facts; never a stamp or red verdict word slammed over the picture. Text held 1.5 s or longer after it settles; whole in frame or out of it.
- Burn captions after the render with the K4 overlay page; Blender text objects only when words must sit in 3D.

## Sound

- Voiceover leads: one warm, dry narrator, 150–170 words per minute. Quoted lines are lip-synced; the narrator is never on screen.
- SFX palette: soft whoosh on long flights (-18 dB), pop on a face take, thud on a jolt, tick for clocks, ding for a realisation, cloth rustle on sits, door creak. Keep SFX sparse: one per framing at most.
- Music: none unless asked; then a light bed ducked under the voice.
- Loudness about -14 LUFS for the final mix (K5).

## Routes

- **Route 0 — shipped engine `toon-blender`:** use for whole videos when `node TOOLS/engine.mjs where` finds the engines; read `guides/engines.md` first, then the engine skill folder's SKILL.md. Commands, MCP blocks, project files and limits are in the Route 0 detail file. Status: written from the engine's code and not yet run on the writing machine — do one test frame before trusting it.
- **Route A — three.js (S07):** follow chapter S07 ("3D cartoon shorts (three.js)") when Blender is not connected. It builds the same cast, sets, grammar and faces with the shipped tools, but cannot match jittered DOF with clean bokeh on foreground edges (bokeh passes ring), soft shadows from 4 m area lights (three.js area lights cast none), true vector motion blur, or in-material contact AO. It is faster: frames preview in milliseconds instead of 2–6 s, nothing to install beyond Node, and a 40 s draft renders in minutes on any laptop.
- **Route B — Blender MCP, built by hand:** K2 rules apply (small blocks, named objects, save early). Everything that moves is computed per frame in Python and baked to keyframes (no drivers, no simulations), so any frame renders the same in any process. Full step-by-step code is in the Route B detail file. Rules that matter even without opening it:
  - Scene: Standard view transform, not AgX/Filmic — cel materials end in Emission and hex values must land as picked. Even so colours render 15–25% lighter than the hex: pick every base a step darker.
  - Cel material: diffuse converted to colour, lifted with gamma 0.62 (0.75 posters, 0.8 limbs/shoes, 0.45 flat paper), multiplied by base, darkened by AO, emitted. The lift compresses light power: change bases and the key, not fills.
  - Ink outlines are baked per frame after the camera bake, thickness keyed from camera distance; apply scale into the mesh first, booleans/thickness before the outline.
  - Faces are an image sequence drawn OUTSIDE Blender (Pillow; Blender's Python has no Pillow), projected on the head front in object space, numbered on GLOBAL frames; visemes on twos, leading sound by 2.5 frames.
  - Sitting: ray-find the seat top, hips ON it, knees 6 cm past the edge; contact-check every render (see traps).
  - Long renders NEVER run through the MCP call (it freezes Blender and times out): bake, save the .blend, render ranges headless from the shell in the background, count PNGs, resume after interrupts. At most 4 Blender processes total, counting the MCP one.

**Which route when:** Blender MCP wins for this style — soft area shadows, jittered DOF, vector motion blur and AO contact shading are the look, and they cost nothing extra in EEVEE. Use three.js (S07) when Blender is not installed, on a machine without a usable GPU, for a fast storyboard animatic before the Blender build, or when the user wants a 20 s draft in minutes rather than a finished short in two to three hours.

## Shot cards (index)

Full prompt texts are in the shot-cards detail file. Open it when adapting one.

- **P33 Whole cartoon short** — complete 40–45 s vertical short, narration, lip-synced quotes, captions. Blender MCP (three.js fallback S07). 1080x1920, 30 fps, ~42 s, EEVEE 48 samples, DOF on, motion blur 0.3.
- **P34 Two on a bench** — 7 s seated two-character dialogue with lip-sync and one reaction take. Blender MCP. 1080x1920, 30 fps, 7 s, 48 samples, 24 mm then 35 mm, f/4 then f/2.4.
- **P35 Night laundromat interior** — 9 s lit night interior, slow truck, practicals, lonely character. Blender MCP. 1080x1920, 30 fps, 9 s, 48 samples, 20 mm then 40 mm, f/5 then f/2.4, world #1c1f4a 0.8.
- **P36 Doorway entrance reveal** — 6 s entrance through a real door, camera flies wide to MCU on the word. Blender MCP. 1080x1920 or 1920x1080, 30 fps, 6 s, 48 samples, 18 mm then 32 mm, f/5 then f/2.2.

## Known traps

| What went wrong | Do this instead |
|---|---|
| Legs through chair seats; bodies "sunk" by hand offsets | Ray-find the seat top, hips ON it, knees 6 cm past the edge; contact check every render |
| Seated characters as tall as standing ones | Seats 0.30–0.36 m for 0.42 m legs (0.45 m lifts hips to standing height) |
| Sitter sank 40 cm into a cushion | `view_layer.update()` before rays or bounds in the script that built the seat |
| Faces read stamped and dead | 15–20° head yaw plus 3–6° roll in every shot |
| Faces grey under night light | 16 W shadowless cool point riding the head pivot, window side |
| Hair rendered salmon under a warm key | Darker bases: #2e180b, not #5c2c0f; #7a3f20, not #c4642a |
| Ink 0.4–6 mm thick on one squashed sphere | No object scale on outlined meshes: apply scale into the mesh |
| Outlines vanished on big objects, spiked on thin ones | 9–10 mm on parts over 2 m, ~2% of width on props, none on thin strips, glass, glows |
| Light-power tweaks changed nothing | The cel lift compresses light: change bases and the key; fills down ~40% |
| Shadows silently missing at full size | Shadow pool 1024 MB, decorative lights shadow off, search logs for "Shadow buffer full" |
| GI switched on for richer light did nothing | Materials end in Emission: GI off, AO inside the material |
| Nights unreadable on a phone | Blue-violet and bright: moon 2.2–4.2, fills 1600–5200 W, world 0.6–0.9 |
| Camera ended inside a door leaf, cabinet or head | Check camera spots against furniture and cast, not only walls; bend flights through a waypoint |
| A 358-degree spin smear mid-pan | Unwrap rotation keys across ±180° |
| Fast flights smeared to pure blur at shutter 0.5 | Shutter 0.3; 0.08 keyed only on whip frames |
| "The camera passes through him" | No long-to-wide lens blend during a blurred flight: change lens in a hold |
| Lines spoken during flights were lost | Land 0–3 frames before the word; 0.3 s hold minimum between flights |
| f/1.4 close-ups turned dense sets to mush | Never under f/1.9; f/2.4 in dressed sets |
| Framing maths from a 36 mm habit missed | Sensor is 24 mm VERTICAL; render, measure the head, correct aims 0.1–0.16 m |
| 8–10 Blenders on one 16 GB card: 90 s a frame | At most 4 Blender processes, including the MCP one |

## Ship check

- [ ] Cast lineup looked at: every head near-white, brows above the hairline, glasses as open rings, no costume part inside a body.
- [ ] Each set's widest framing: no hole, no bare world colour, key light with a shape, no flat untextured area bigger than a sheet of paper.
- [ ] Contact check clean on every shot: no limb point more than 8 mm inside a solid, no sitter more than 5 cm above or 3.5 cm into a seat.
- [ ] Every framing arrives 0–3 frames before its word; no spoken beat during a flight; hold of at least 0.3 s between flights.
- [ ] Framings per 10 s between 4.5 and 5.5; median flight 16–20 authored frames.
- [ ] Every face the shot is about is readable, lit, turned 15–20°, and changes on its word.
- [ ] Quoted lines lip-synced from first word start to last word end; the mouth never shut mid-line.
- [ ] 4–6 consecutive frames checked at every walk, sit, gesture and flight: no smear, no spin, nothing through the lens.
- [ ] Log of every final render contains no "Traceback" and no "Shadow buffer full".
- [ ] Graded frames sampled every 20 frames: luminance ~111–151, saturation ~90–136, contrast ~44–66 (0–255), colours not washed. Night interiors are the exception, measured on their own scale: luminance ~92 or higher, saturation 148–181 after the grade (Route B detail, step 6).
- [ ] Every shot boundary stepped frame by frame: dissolves 8–12 frames, no magenta or frozen pad frames.
- [ ] Captions: 1–3 words, 74 px, at 70% (9:16) or 82% (16:9) height, on screen while their words are spoken.
- [ ] Mix about -14 LUFS, voice clear over SFX; final file 1080x1920 (or 1920x1080), 30 fps, length = last word + ~1.2 s.
- [ ] All names, signs and characters original; no logos, real people, stamp overlays or AI-voice notice; watched once at full speed.

## Detail Files

- `~/workspace/custom-skills/boris-3d/detail/3d-cartoon-shorts-route0-engine.md` — Route 0 shipped `toon-blender` engine: headless commands (`frame`/`check`/`render`), env vars, Blender MCP blocks 1–5, project-file layout, settings, quoted render times, and limits. Open with `muse.read` when using the shipped engine route.
- `~/workspace/custom-skills/boris-3d/detail/3d-cartoon-shorts-route-b-code.md` — Route B Blender MCP build, steps 1–12: scene setup, cel material, ink outlines, character build, face image-sequence projection, day/night light rigs, camera/DOF, sitting/contact ray code, grade, render budget, background long renders, captions/mix delivery. Open with `muse.read` when building by hand in Blender.
- `~/workspace/custom-skills/boris-3d/detail/3d-cartoon-shorts-shot-cards.md` — full prompt texts for P33 (whole short), P34 (two on a bench), P35 (night laundromat), P36 (doorway entrance reveal). Open with `muse.read` when adapting an example shot.
