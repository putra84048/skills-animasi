# S07. 3D cartoon shorts (three.js)

Fast, dry explainer shorts told to "you": a big-headed cartoon hero acts out the story in small, densely dressed 3D sets lit by warm practical lamps. Every clause is a literal picture, every spoken number is an object that changes on its word, the painted face swaps on the stressed word, the camera never stops creeping. Matte shading, warm ink outlines, depth of field, bloom, 6-frame dissolves, bold white captions. 35 to 45 s (range 30 to 70), 9:16 first, 16:9 too. Two looks: Cinema (default: strong focus fall-off, warm bloom, vignette, faint grain) and Clean (brighter, flatter, for map and diagram explainers).

**Best route:** three.js, because faces swapped per frame, word-keyed acting and the post chain are all pure functions of t and render headless with the shipped tools. When the shipped `toon` engine is found, use it for whole videos (Route 0 below); pick Blender (S08) only when the user already runs Blender with MCP, wants richer shadows/AO, or owns assets to reuse.

## Fingerprint

- Aspect/master: 9:16 at 1080x1920 primary, 16:9 at 1920x1080; 3D rendered at full size so outlines stay crisp; drafts only at `--scale 0.5`. 30 fps on ones (camera moves every frame); F = 1/30 s. Units metres, floor y = 0, characters face +z.
- Ink #2a1d17 warm brown-black, never pure black. Fonts: captions Inter ExtraBold 800 (or similar open-licence heavy sans).
- Colour: saturated, never neon on surfaces; 2 to 3 tones per object; one complementary accent per set; hero in one strong colour contrasting the set; always 6-digit hex. Skin/core/material/sky hex palettes: see Detail Files → fingerprint & cast.
- Line weights: world head/torso 0.017 m (3.5% of the 0.49 m head), limbs 0.0045, small parts 0.0055, fine 0.0035, props 0.6–1% of their size. Screen: characters 4–14 px at 1080 wide, props 2–4 px.
- Camera: vertical FOV 40° default (~50 mm portrait full-frame), 34° ECU/CU, 60° corridors/low arrivals/aerials, 22° tele two-shot over blurred foreground. Tilt 6° above subject (18° extreme wides, 70° aerials), roll 0, never shake. Framing table (head width/frame width, head centre from top — ECU 128%/44%, CU 57/40, MCU 40/36, MS 27/32, MWS 19/33, WS 11/40, EWS 4/46, aerial 1.7/50): Detail Files → fingerprint & cast.
- Light rig: directional key + fill + rim from behind + hemisphere; soft PCF shadows from the key only, 2048 map over 12 m (28–40 m outdoors). Per-mood hex/intensity/direction numbers: Detail Files → routes & snippets. Fog exteriors only, linear #cfe8f6 from 40 to 160 m.
- Post, Cinema: DOF aperture 0.12 (amount 1), bloom 0.32 over threshold 0.82, vignette 0.28, grain 0.006, chroma fringe 0, sharpen 0.12, camera micro-drift 1. Post, Clean: DOF amount 0.45, bloom 0.20 over 0.88, vignette 0.12, grain 0, fringe 0, sharpen 0.10, micro-drift 0.6. Tone curve: linear light, soft shoulder `c / (1 + max(c - 0.8, 0) * 0.85)`, then sRGB; no filmic curve.
- Shot length: one shot per sentence, 2.5–5 s (travelling shots up to 10 s), a beat every 1.1–1.5 s, 10–13 shots in 40 s.
- Transitions: dissolve 6 frames (4–8; 11 for a slow change of place) on every sentence; match dissolve 7; zoom-through 9; whip 12–16 (same set only); flash 4; dip to black 16 (one time skip); hard cuts only in the five allowed cases (Motion law below).

## Cast and faces

**Body plan.** A sphere head sits directly on a bean torso (no neck: the head's bottom sinks into the shoulder dome), thin stick limbs, mitten hands, tiny rounded shoes. Law: head diameter 1 : torso 1.2–1.4 : leg 1.2–1.3 : limb thickness 0.05–0.07. Regular build: head r 0.245 m, torso 0.60 m, total height 1.63 m. Variant bodies (slim/round/strong/kid/elder), lathe/IK/hand/shoe/hair build numbers and materials: Detail Files → fingerprint & cast.

**Identity and count.** Same body recipe for everyone; a character is told apart by top type and colour, a hair cap or hat and ONE accessory (round glasses, moustache, beard, scarf, backpack). 2–4 characters per short: the hero ("you", one strong colour, identical in every shot), 1–2 supporting roles named by job, optional extras with one calm face. Objects can be characters (a coin, a pill, a gate) with the same faces and stick limbs.

**The face system.** A face is a 512x512 transparent canvas texture holding only the features in ink #2a1d17, projected flat onto the front of the head along +z (1 texture px = head diameter / 512), so it turns with the head and wraps in three-quarter view; never a billboard. Layout: eye centres x 184 and 328, y 254; eye white rx 41, ry 45, fill #ffffff, 11 px ink ring; pupil r 28 with white catch-light r 7 up-left; brows 70 px long, 10 px thick at y 196; mouth centred x 256, y 352. Pupils look: offset = look (-1 to 1) × (eye radius − pupil radius), 2 frames to get there, leading the head by 2 frames. Lids: skin fill from top of white with ink edge — 0 open, 0.45 sleepy, 0.5 half, 1 shut. Full expression table (neutral to asleep/dead, exact eye/brow/mouth geometry) and extras (sweat, blush, stress dashes, tears, gloom): Detail Files → fingerprint & cast.

**Face rules.** Swaps are instant: between different emotions show half-lid then shut (1 frame each), then the new face; shock faces (shocked, surprised, scared, terrified) skip that and pop at 85% size for 1 frame. Each big swap tips the head about 6° of roll, alternating sides. Never lip-sync the narrator; only an on-screen character saying one short quoted line moves its mouth. A face carrying an expression is at least 8% of frame width (subtle ones 15%). Faces without whites (laugh, pain, asleep, dead) cannot blink or look.

**Never:** breathing or idle sway; squash and stretch on heads or bodies (except a 2–3 frame +24% torso stretch in a startle); morphing faces; real people; a copy of a known show's character; a deep-skin face carrying a beat in a dim room (light it well).

## Stages

- Density: 12+ distinct story props per interior; exteriors get a dressed midground and a far layer (skyline, tree line, sea). No bare floor or wall over a third of the frame. A sparse room only when one swinging bulb does all the work (strong vignette, bold patterned floor).
- Three depth layers from MS outward: a blurred foreground piece within about 1 m of the lens, the character plane, a soft background.
- Practicals: 2+ glowing sources per set (lamps, screens, windows, signs) with emissive materials so they bloom; about 6 real lights per shot, the rest glow only.
- One ticking element per set (fan, creeping counter, lamp swinging 3–5° on a 2.7 s period, scrolling screen, drifting dust/clouds) and one joke sign per short (original, deadpan, 4 words or fewer, where the camera lingers).
- Shapes rounded and chunky (bevelled boxes, capsules, lathes), slightly exaggerated, nothing razor-thin; give objects their telltale features. Room shell sizes, prop sizes, placement offsets (wall items 1 cm off wall, rugs/posters +1 cm): Detail Files → stages, motion, words & sound.
- Facts are props: counters, calendars, gauges, stacks of real objects, documents with a marker highlight. A screen-style view (map with YOU marker, x-ray, thermal) is its own 1.5–3 s insert, followed by a reaction shot. At most one 2D label with a leader line per short.

## Motion law

**Pose to pose.** A move takes 2–6 frames on outCubic with no overshoot, the body follows 3 frames later, then the body is dead still. Life in holds comes only from the camera, the face, blinks, lights and particles.

| Event | Lands at |
|---|---|
| Gesture | end pose reached 4 frames before the stressed word (3–5) |
| Face swap | fully on 2 frames before the stressed word (0–6 before, never more than 3 after) |
| Startle (jolt, hop) | the impact + 4–6 frames, never a word |
| Reaction to a touch / a finished reveal | 2–4 / 6–10 frames after |
| A number's object | ON its word (a counter lands exactly on the spoken value) |
| A concrete noun's picture | within 0–10 frames of the word |
| Camera move / reaction push | within 3 frames of its word / 5–7 frames after the swap |

- One thing at a time: a gesture lands and holds 15+ frames before the next; the second arm starts about 10 frames after the first; back to rest over 8 frames. Gestures 4–6 frames; arms out ("this big") 11.
- A new face on the subject about every 1.2 s; an emotional beat is a chain of 2–3 faces. A dry line gets a deadpan held 20–40 frames with a nod as the button. Blinks, look/head-turn limits, walk/sit/jolt/hop/fall and hand timings: Detail Files → stages, motion, words & sound.
- **Camera, every shot:** arrive moving (decelerating out of the dissolve over 0.7–1.2 s); live (creep 6% of the distance per second after a 0.4 s ease-in, capped at 35%, plus a wander of 0.4% of the distance at 0.35 Hz); leave accelerating (cubic ease-in over the last 0.6–1.0 s, peak speed on the dissolve's middle frame). Beats: reaction push +6–13% over 19 frames sine; punchline gag punch-in +15% (MCU→CU) over 12 frames ENDING on the swap frame; impact bump +2.4%/9 frames or flinch pull-back 12%/9; "the whole street" reveal pull-out CU→WS over 1.0–1.6 s starting 0.55 s before the place word; next subject same set whip 12–16 frames or re-aim 18 frames cubic-out; going inside a thing fly-through (door opens AHEAD of the lens, inCubic, then zoom transition); full stop at most 2 per short, each under 1 s. A creep on a close-up pushes the head down toward the caption band: check every shot's last frame.
- **Shot planner.** New sentence = new shot, its transition starting 0–3 frames before the first word; a clause inside it = a beat (a move, a swap, a prop pop, a light change). 2–4 beats per shot. Frame 1 is mid-action; the hook pays off by 2–3 s. Framings: CU for reactions/gags, MCU the default delivery, MS for hands/two-shots, MWS/WS for walks/sets, EWS/aerial for "where", top-down for tables, POV (hero's hands at the bottom) for "you see". One analogy built as a real place per short; the last shot loops into the first or bookends it.
- **The five allowed hard cuts:** match on action; the same prop filling both shots; the end of a rush from outside to inside (or out of a zoom-through hole); under a 3–4 frame white flash; one quick jump in the same set (once).
- **Light is a beat:** an alarm turns the world red over 3–6 frames on its word; going deeper cools the key over 1 s; a day passing slides sunset to night over 0.6 s.
- **Banned:** static shots beyond the 2 stops, shake, idle breathing, lip-sync to the narrator, 2D panels over a character shot, rubber stamps and red verdict plaques, any notice that the voice is synthetic, smiles in a death or disaster beat (effort, fear, grief; the comedy stays in the objects).

## Words on screen

- Inter ExtraBold 800 (or similar), white #ffffff, 72 px at 1080x1920, 86 px at 1920x1080. Black #000000 outer stroke 0.2× size (14 px), round joins; thin white stroke 0.055× size on top; shadow rgba(0,0,0,0.45), blur 0.18× size, offset down 0.06× size.
- Centred; middle at 70.5% of height (9:16) or 80% (16:9). The band 66–76% of height, 20–80% of width, never holds a face, eyes or key prop.
- 1–2 words, max 15 characters; a short function word ("a", "the", "to") glues to the next; break at sentence ends and commas. On 3 frames before the first word, swapped instantly (no animation), held to the next caption if the gap is under 0.7 s, else cleared 0.35 s after the last word. No highlight colour: emphasis comes from the face and the picture. Drawn over transitions too.
- In-world signs: 4 words or fewer, dark text on a light board, labels fade in over 3–6 frames.

## Sound

- Narrator: warm, dry, a little mischievous, about 215 words a minute (205–240), 125–160 words for 35–45 s; pauses 0.2 s at sentence ends, 0.18 s at commas, never over 0.3 s; one 0.5 s beat per short, filled with an effect. The hero never speaks.
- SFX only on visible events: 3–5 in the first 5–8 s, then one every 3–5 s (12–20 a minute). Under the voice: impacts about 10 LU, pops/whooshes 15, foley 16, landing dings 20, UI ticks 22. Built-in cue names (`pop`, `thud`, `whoosh`, `click`, `tick`, `ding`, `blip`, `riser`) and CC0 files: Detail Files → stages, motion, words & sound.
- No music by default; if asked, a bed about 18 LU under the voice, constant. Final mix about -14 LUFS.

## Routes

**Route 0 — shipped `toon` engine (preferred for whole videos when found).** Runtime in `engines/toon/` of the engines folder, its own skill folder in `engine-skills/toon-shorts/`. When `node TOOLS/engine.mjs where` finds the engines, use this route: cast, sets, faces, fonts and finishing passes are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md. Commands: `new toon <video>`, `timeline <video>` (after captions), `frame <video> --t <s>`, `check <video>`, `render <video> --audio out/mix.m4a`. Engine id `toon`; sample `samples/toon` (dressed kitchen, two characters, face swaps on words). `project.json`: `format` vertical (default)/landscape, `look` cinema (default)/clean, plus optional `post`, `captions`, `camera.drift`, `transitions.duration`, `quality`, `brand.color`, and `characters` (`main`, `custom` looks, `palette: "white"`). Scene shape `shot({ say: 'first words', build(S) {...} })`; `S.at('word')` for every time; shots are placed from their `say` words, so the timeline must contain them, in order. The engine draws captions from `audio/timeline.json` by itself; keep faces out of the 66–76% band. App-only steps and their CLI substitutes, read-first paths, and limits (S.char overrides replace whole parts; a second character in front hides the subject — use `S.camera('creep', { on: [x, 1.2, z], frame: 3.4 })` on a midpoint for two-shots; harmless missing-font probes under `--verbose`): Detail Files → routes & snippets.

**Route A — three.js (hand-built).** 1) `node TOOLS/new.mjs my-video --size 1080x1920 --fps 30 --dur 40`; voice in `audio/voice.wav`, then `node TOOLS/captions.mjs my-video --audio audio/voice.wav --script script.txt --max-words 2`; write the storyboard table first (one row per clause: time, words, literal picture, set, framing, camera move, faces, event on the stressed word, transition, sfx). 2) Renderer/post chain, materials and inverted-hull ink outlines, cast keyed poses, per-mood light rigs, sets, camera maths, transitions and the ordered post chain (DOF → bloom → sharpen → soft shoulder/grade → vignette → sRGB/grain): Detail Files → routes & snippets, with Snippets 1–2 (painted face + planar projection; caption layer). 3) Check with `node TOOLS/preview.mjs my-video --t 2.0` and `--sheet 12`, stills per shot and 6-frame strips around gestures/walks/swaps/transitions, then `cues.json`, `node TOOLS/mix.mjs`, `node TOOLS/render.mjs` — exact commands in the same detail file.

**Route B — Blender MCP.** S08 ("3D cartoon shorts (Blender)") is the full Blender recipe for this look; keep this file's Cast, Stages, Motion law, Words on screen and Sound unchanged (same metres, same face table, same 30 fps timings). Differences: EEVEE with view transform "Standard" (not AgX/Filmic, so the palette lands on its hex values); Solidify outlines (0.017 m head/torso, 0.0045 limbs, ink #2a1d17, backface culling) or Line Art 2–4 px for props; faces as PNGs planar-mapped along local +z, swapped with constant interpolation; camera DOF f-stop ~2.0–2.8 CU/MCU, 8–11 wides (Clean: double); Bloom threshold 0.82 (Legacy Bloom or compositor Glare — check the name in your version); vignette via Ellipse Mask + Blur + multiply; Bezier ease-out keys 2–6 frames, Constant holds; captions burnt afterwards, then mix with `--mux`. Full text: Detail Files → routes & snippets.

## Shot cards

Worked prompt cards P28 (whole cartoon explainer short), P29 (counter-top two-character dialogue), P30 (reaction close-up gag), P31 (number lands on word), P32 (dive into the machine) — settings, scene/motion/words/sound/checks text ready to adapt: Detail Files → shot cards. Open the matching card when a request has that shape; the rules above still govern.

## Ship check

- [ ] Storyboard: every clause has a literal picture, no stretch over 1.5 s without a change, hook pays off by 2–3 s.
- [ ] Contact sheet (frame every 1.2 s): no face/eyes in 66–76% of height, including each shot's last frame. Face ≥8% of frame width when it carries an expression, lit, frontal or three-quarters.
- [ ] Interiors: 12+ props, three depth layers, 2+ glowing practicals, no bare surface over a third of the frame. Ink #2a1d17 outlines on every solid; character lines 4–14 px at 1080 wide.
- [ ] Swaps instant (half-lid/shut frames, or 85% pop); no morph, no lip-sync. Faces on 0–6 frames before their words (never >3 after); gestures landed 3–5 frames before. Every spoken number's object event exactly on its word.
- [ ] Six frames around each gesture: 2–6 frames of move, then dead hold; feet never slide, hands stay on held props, nothing floats or intersects.
- [ ] Camera moves in every shot; at most 2 planned stops, each under 1 s. Dissolves 4–8 frames with both shots moving; every hard cut is one of the five allowed.
- [ ] Cinema: CU background blur 1–1.5% of width, near-lens objects heavily blurred; Clean: wides mostly sharp, no grain. No blown whites except lamp glows; no surface flicker; grain invisible at phone size.
- [ ] Captions 1–2 words, 72 px (86 px in 16:9), centred at 70.5% (80%), on 3 frames before the word.
- [ ] 12–20 effects a minute, 3–5 in the first 6 s, each on a visible event; mix about -14 LUFS.
- [ ] Last shot loops into the first or bookends it; last word ends about 0.25 s before the final frame.
- [ ] Every name, sign and character original; no stamps, no verdict plaques, no synthetic-voice notice.

Known traps (face sliding into caption band, 9:16 two-shot edges, empty frames, vanishing small props, late faces/gestures, counter mismatch, NaN black squares, parked camera before dissolve, red stamps, etc.) with the fix for each: Detail Files → traps & ship check. Open it when a still looks wrong.

## Detail Files

- `~/workspace/custom-skills/boris-3d/detail/detail-fingerprint-cast.md` — full fingerprint table (palettes, framings, fog, tone curve), body-variant table, build steps, face layout and the full expression table. Open with `muse.read` when building cast, colours, camera framings, or any painted face.
- `~/workspace/custom-skills/boris-3d/detail/detail-stages-motion-words-sound.md` — room-shell/prop sizes and placement, full motion timings (blinks, look, walks, sit/stand/jolt/hop/fall, hands), camera beat table, caption spec and sound spec. Open with `muse.read` when dressing a set, keying animation, drawing captions, or mixing sound.
- `~/workspace/custom-skills/boris-3d/detail/detail-routes-and-snippets.md` — Route 0 `toon` engine commands/settings/read-first paths/limits, Route A three.js steps 1–11 with per-mood light rigs and ordered post chain, Snippets 1–2 code, Route B Blender differences. Open with `muse.read` when actually building or rendering in any route.
- `~/workspace/custom-skills/boris-3d/detail/detail-shot-cards.md` — shot cards P28–P32, full prompt texts. Open with `muse.read` when a request matches a card's shape.
- `~/workspace/custom-skills/boris-3d/detail/detail-traps-and-shipcheck.md` — known-traps table (failure → fix) and the unabridged ship-check list. Open with `muse.read` before final render, or when a still shows a listed failure.
