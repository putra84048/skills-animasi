# S07. 3D cartoon shorts (three.js)

Fast, dry explainer shorts told to "you": a big-headed cartoon hero acts out the story in small, densely dressed 3D sets lit by warm practical lamps. Every clause is a literal picture, every spoken number is an object that changes on its word, the painted face swaps on the stressed word, the camera never stops creeping. Matte shading, warm ink outlines, depth of field, bloom, 6-frame dissolves, bold white captions. 35 to 45 s (range 30 to 70), 9:16 first, 16:9 too. Two looks: Cinema (default: strong focus fall-off, warm bloom, vignette, faint grain) and Clean (brighter, flatter, for map and diagram explainers).

**Best route:** three.js — faces swapped per frame, word-keyed acting and the post chain are pure functions of t and render headless with the shipped tools. Pick Blender (S08) only when the user already runs Blender with MCP, wants richer shadows/AO, or owns assets to reuse. A shipped `toon` engine also exists (Route 0 below).

## Fingerprint (condensed — full tables in Detail Files)

- Aspect/master: 9:16 at 1080x1920 (primary), 16:9 at 1920x1080; render 3D at full size so outlines stay crisp; drafts only at `--scale 0.5`. 30 fps on ones, F = 1/30 s. Units metres, floor y = 0, characters face +z.
- Ink #2a1d17 warm brown-black, never pure black. Skin: pale #f8e2cc, light #f1d3b3, warm #e8bd93, tan #d29b6c, brown #a66d43, deep #6e4529, white-head #f4f3ef. Core: red #e2432f, orange #f08a2a, yellow #f6c945, green #5fae4a, teal #2f9c95, blue #3f6fd1, navy #1d2b4f, purple #7a4fc4, pink #ee7fa6.
- Colour rule: saturated, never neon on surfaces; 2–3 tones per object; one complementary accent per set; hero in one strong contrasting colour; always 6-digit hex.
- Line weights: world head/torso 0.017 m (3.5% of 0.49 m head), limbs 0.0045, small parts 0.0055, fine 0.0035, props 0.6–1% of size. Screen: characters 4–14 px at 1080 wide, props 2–4 px.
- Camera: vertical FOV 40° default (~50 mm), 34° ECU/CU, 60° corridors/low arrivals/aerials, 22° tele two-shot over blurred foreground. Tilt 6° above subject (18° extreme wides, 70° aerials), roll 0, never shake. Framings (9:16, head width/frame width, head centre from top): ECU 128%/44%, CU 57/40, MCU 40/36, MS 27/32, MWS 19/33, WS 11/40, EWS 4/46, aerial 1.7/50.
- Light rig: directional key + fill + rim from behind + hemisphere (per-mood numbers in Detail). Shadows: soft PCF from key only, 2048 map over 12 m (28–40 m outdoors). Fog exteriors only, linear #cfe8f6 40–160 m.
- Post Cinema: DOF aperture 0.12 (amount 1), bloom 0.32 over threshold 0.82, vignette 0.28, grain 0.006, chroma fringe 0, sharpen 0.12, camera micro-drift 1. Post Clean: DOF amount 0.45, bloom 0.20 over 0.88, vignette 0.12, grain 0, fringe 0, sharpen 0.10, micro-drift 0.6. Tone: linear light, soft shoulder `c / (1 + max(c - 0.8, 0) * 0.85)`, then sRGB; no filmic curve.
- Shot length: one shot per sentence, 2.5–5 s (travelling up to 10 s), a beat every 1.1–1.5 s, 10–13 shots in 40 s.
- Transitions: dissolve 6 frames (4–8; 11 for slow change of place) on every sentence; match dissolve 7; zoom-through 9; whip 12–16 (same set only); flash 4; dip to black 16 (one time skip); hard cuts only in the five allowed cases (below).

## Cast and face (essentials — full build/expression tables in Detail)

Body law: sphere head directly on a bean torso, no neck (head bottom sinks into shoulder dome), thin stick limbs, mitten hands, tiny rounded shoes. Head diameter : torso 1 : 1.2–1.4 : leg 1.2–1.3 : limb thickness 0.05–0.07. Regular reference: head r 0.245, torso h 0.60, height 1.63 m. Same recipe for everyone; tell characters apart by top type/colour, hair cap or hat, and ONE accessory (glasses, moustache, beard, scarf, backpack). 2–4 characters: hero ("you", one strong colour, identical every shot), 1–2 supporting by job, optional calm extras. Objects can be characters (coin, pill, gate) with same faces/limbs.

Face: 512x512 transparent canvas, ink #2a1d17 features only, projected flat onto front of head along +z (1 px = head diameter/512), turns with head, wraps in three-quarter view; never a billboard, never morphing. Swaps are instant: between emotions show half-lid then shut (1 frame each), then new face; shock faces pop at 85% size for 1 frame. Each big swap tips head ~6° roll, alternating sides. Never lip-sync the narrator; only an on-screen character's short quoted line moves its mouth. A face carrying an expression is ≥8% of frame width (subtle 15%). Faces without whites (laugh, pain, asleep, dead) cannot blink or look.

Never: breathing/idle sway; squash-and-stretch on heads/bodies except a 2–3 frame +24% torso stretch in a startle; morphing faces; real people; a copy of a known show's character; a deep-skin face carrying a beat in a dim room (light it well).

## Stages (essentials)

12+ distinct story props per interior; exteriors get dressed midground + far layer. No bare floor/wall over a third of frame (sparse-room exception: one swinging bulb, strong vignette, bold patterned floor). Three depth layers from MS outward: blurred foreground within ~1 m of lens, character plane, soft background. 2+ glowing practicals per set (emissive, so they bloom); ~6 real lights per shot, rest glow only. One ticking element per set (fan, creeping counter, swinging lamp 3–5°/2.7 s, scrolling screen, drifting dust/clouds) and one joke sign per short (original, deadpan, ≤4 words, where camera lingers). Rounded chunky shapes, telltale features on objects. Facts are props: counters, calendars, gauges, stacks, highlighted documents. A screen-style view (map with YOU marker, x-ray, thermal) is its own 1.5–3 s insert followed by a reaction shot; at most one 2D label with leader line per short.

## Motion law (essentials)

Pose-to-pose: move takes 2–6 frames on outCubic, no overshoot; body follows 3 frames later; then body is dead still. Life in holds comes only from camera, face, blinks, lights, particles.

| Event | Lands at |
|---|---|
| Gesture | end pose reached 4 frames before stressed word (3–5) |
| Face swap | fully on 2 frames before stressed word (0–6 before, never >3 after) |
| Startle | impact + 4–6 frames, never a word |
| Reaction to touch / finished reveal | 2–4 / 6–10 frames after |
| A number's object | ON its word (counter lands exactly on spoken value) |
| A concrete noun's picture | within 0–10 frames of the word |
| Camera move / reaction push | within 3 frames of its word / 5–7 frames after swap |

One thing at a time: gesture holds 15+ frames before next; second arm ~10 frames after first. New face on subject ~every 1.2 s; emotional beat = chain of 2–3 faces. Dry line: deadpan held 20–40 frames with nod button. Walks plant feet, never glide (full speeds/timings in Detail).

Camera every shot: arrive moving (decelerating out of dissolve over 0.7–1.2 s); live — creep 6% of distance/s after 0.4 s ease-in, capped 35%, plus wander 0.4% at 0.35 Hz; leave accelerating (cubic ease-in last 0.6–1.0 s, peak speed on dissolve's middle frame). Reaction push +6–13% over 19 frames; punchline gag punch-in +15% over 12 frames ENDING on swap frame; full stop at most 2 per short, each <1 s. A creep on a close-up pushes the head toward the caption band — check every shot's last frame.

Shot planner: new sentence = new shot, transition starting 0–3 frames before first word; clause = beat (2–4 beats/shot). Frame 1 is mid-action; hook pays off by 2–3 s. CU reactions/gags, MCU default, MS hands/two-shots, MWS/WS walks/sets, EWS/aerial "where", top-down tables, POV "you see". One analogy built as a real place per short; last shot loops into first or bookends it.

Five allowed hard cuts: match on action; same prop filling both shots; end of rush outside→inside (or out of zoom-through hole); under 3–4 frame white flash; one quick jump in same set (once). Light is a beat: alarm turns world red over 3–6 frames on its word; deeper cools key over 1 s; day passing slides sunset→night over 0.6 s.

Banned: static shots beyond the 2 stops, shake, idle breathing, lip-sync to narrator, 2D panels over a character shot, rubber stamps/red verdict plaques, any notice voice is synthetic, smiles in a death/disaster beat (effort/fear/grief; comedy stays in objects).

## Words on screen

Inter ExtraBold 800 (or similar heavy sans), white #ffffff, 72 px at 1080x1920, 86 px at 1920x1080. Black #000000 outer stroke 0.2×size round joins; thin white stroke 0.055×size on top; shadow rgba(0,0,0,0.45), blur 0.18×size, offset down 0.06×size. Centred; middle at 70.5% of height (9:16) or 80% (16:9). Band 66–76% height, 20–80% width, never holds a face, eyes or key prop. 1–2 words, max 15 characters; short function word glues to next; break at sentence ends/commas. On 3 frames before first word, swapped instantly, held to next caption if gap <0.7 s else cleared 0.35 s after last word. No highlight colour. Drawn over transitions too. In-world signs: ≤4 words, dark on light board, fade in 3–6 frames.

## Sound

Narrator warm, dry, a little mischievous, ~215 words/min (205–240), 125–160 words for 35–45 s; pauses 0.2 s at sentence ends, 0.18 s at commas, never >0.3 s; one 0.5 s beat per short filled with an effect. Hero never speaks. SFX only on visible events: 3–5 in first 5–8 s, then one every 3–5 s (12–20/min). Under voice: impacts ~10 LU, pops/whooshes 15, foley 16, landing dings 20, UI ticks 22. No music by default; if asked, bed ~18 LU under voice, constant. Final mix ~−14 LUFS. Built-in cue names in Detail Files.

## Routes (summary — full recipes in Detail)

- **Route 0 — shipped `toon` engine:** when `node TOOLS/engine.mjs where` finds the engines, use it for whole videos; cast/sets/faces/fonts/finishing are already built. Read `guides/engines.md`, then the engine skill SKILL.md. Commands: `new toon`, `timeline`, `frame`, `check`, `render`. Full settings/limits in Detail.
- **Route A — three.js (default build):** project → renderer/render-target → materials/ink outlines → cast keyed poses + face shell → per-mood lights → sets → camera maths → transitions → post chain (DOF→bloom→sharpen→shoulder/grade→vignette→sRGB/grain) → caption canvas → preview/check/render. Full steps, light table, and both code snippets in Detail.
- **Route B — Blender MCP:** S08 is the full recipe; keep the cast/stages/motion/words/sound above unchanged (same metres, face table, 30 fps timings). Differences (EEVEE Standard transform, Solidify/Line Art outlines, PNG faces, DOF f-stops, bloom, keys, burnt captions) in Detail.

## Ship check (condensed — full checklist + known traps in Detail)

Storyboard: every clause literal picture, no stretch >1.5 s without change, hook pays off by 2–3 s. Contact sheet: no face/eyes in 66–76% band incl. each shot's last frame. Face ≥8% width when expressive, lit, frontal/three-quarter. Interiors 12+ props, 3 layers, 2+ practicals, no bare surface >⅓ frame. Ink #2a1d17 outlines on every solid. Instant swaps, no morph/lip-sync. Faces 0–6 frames before words (never >3 after); gestures landed 3–5 before. Every number's object event exactly on its word. Camera moves every shot; ≤2 stops <1 s. Dissolves 4–8 frames, both shots moving; hard cuts only the five allowed. Captions 1–2 words at spec above. 12–20 SFX/min on visible events; mix ~−14 LUFS. Last shot loops/bookends; last word ends ~0.25 s before final frame. Every name/sign/character original; no stamps/plaques/synthetic-voice notice.

## Detail Files

Open each with `muse.read` when needed; the main doc above is the every-turn summary.

- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/fingerprint-full.md` — full Fingerprint table (palettes, materials, line weights, camera/FOV/framing numbers). Open when picking exact colours/sizes.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/cast-and-face.md` — body-plan table, build steps 1–7, identity rules, 512px face layout, all 13 expressions, extras, face rules. Open when building a character or drawing a face.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/stages-motion-camera.md` — room shell/sizes/placement, full motion timings (blinks, walks, sit/stand/jolt/hop/fall, hands), camera beat table, shot planner. Open when staging a set or keying motion.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/words-and-sound.md` — caption spec and sound/narrator/SFX cue levels. Open when writing captions or mixing.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/route0-engine.md` — shipped `toon` engine: commands, project.json, read-first refs, app-step replacements, limits. Open when using the engine route.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/route-a-threejs.md` — three.js Route A steps 1–11, per-mood light table, post-chain formulas, Snippet 1 (face/planar shell) and Snippet 2 (caption layer). Open when building in three.js.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/route-b-blender-and-choice.md` — Blender differences vs three.js and which-route guidance. Open when using Blender/S08.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/shot-cards.md` — full prompt cards P28–P32 (whole short, counter dialogue, reaction gag, number-lands, dive-into-machine). Open when a shot matches one of these shapes; copy/adapt the prompt.
- `~/workspace/custom-skills/boris-3d-lite/details-3d-cartoon-shorts-threejs/traps-and-shipcheck.md` — known-traps table (15 rows) and full ship-check list. Open before rendering/final check.
