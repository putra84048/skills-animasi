# S15. Roblox-style story shorts (block characters)

Vertical 9:16 story shorts acted by blocky toy-like avatars: six-part block bodies (head, torso, two arms, two legs), flat face decals, simple bright block worlds, and a fast narrator ("In this world, every time you sneeze, you teleport..."). Every clause is acted literally, a cut lands every 1 to 1.5 s on the words, the camera never stops moving, white captions sit in the upper fifth, and a deep boom lands on each punchline. Typical length 30 to 50 s, 25 to 45 shots.

**Originality rule:** "Roblox-style" here is only a plain description of a blocky look. Every character, face and asset in this chapter is original geometry and original drawings made in code. Use no platform logos, no catalogue faces, no catalogue items or avatars, no platform UI, fonts or sounds. This skill is not affiliated with, endorsed by or connected to the platform or its owner.

**Route choice:** if `node TOOLS/engine.mjs where` finds the shipped `roblox` engine, use Route 0 for whole videos — cast, sets, faces, fonts and finishing passes are already built. Hand-rolling? three.js is the default: boxes, three lights and a canvas-drawn face texture are all this look needs, and 40 cuts on word times are easiest to script in one page. Use Blender (Route B) only when the short needs a big custom set modelled by hand (a whole block town, a vehicle chase) or nicer global light; keep the same code-drawn faces and burn captions afterwards.

## Fingerprint in brief

Master 1080x1920 at full size (no low-res pass), 30 fps, continuous motion (no on-twos rule). Units: 1 u = one block step; avatar about 5.3 u tall with hair, 4 u wide arm to arm; floor y = 0, room ceilings y = 10. Materials: MeshStandardMaterial, roughness 0.5 (skin) to 0.6 (clothes), 0.85 to 0.9 (floors, grass), metalness 0; rounded box edges (radius 0.08 limbs, 0.1 torso, 0.3 head). Camera: Perspective, vertical FOV 50 deg; close-up at head height 4.6 u, 4.4 u in front of the face. Tone: ACES filmic, sRGB output. Post: soft vignette always on (radial from 0.30 H to 0.75 H, black at alpha 0.28), no grain; optional per-range grade only for a deliberate mood beat. Shots 0.3 to 2.0 s, median about 1.15 s; hard cuts on word starts, optional whip on a cut (0.16 s, blur 22 px, zoom +8 %), white flash 0.25 s, fades only at the very end.

Palettes (skin, shirts, trousers, hair, face ink, set colours, sky, fog), the day/indoor/night light rigs, and shadow settings: Detail Files → fingerprint-cast.

## Cast

Six-part block body, origin between the feet, +z = the side the face looks at: torso 2 x 2 x 1 (edge radius 0.1, centre y 3.0, front face carries the shirt print); arms 1 x 2 x 1 (radius 0.08) hanging from shoulder pivots at x ±1.5, y 3.5 down to y 2.0; legs 1 x 2 x 1 hanging from hip pivots at x ±0.5, y 2.0 to the floor; head 1.25 x 1.2 x 1.2 (radius 0.3) spanning about y 4.0 to 5.2; flat face decal 1.08 x 1.08 on the head front. Hair/hat built on the head adds about 0.1 to 0.3 u. Full pivot table, two-colour limb rules (sleeve lengths, shoe band, shirt prints — never a real logo), hair styles, accessories (at most one per person), and kid scaling (whole avatar 0.75, small kids 0.6): Detail Files → fingerprint-cast.

- A main character keeps one look for the whole short; extras get seeded random looks from the palettes, at least 1.5 u apart and out of furniture.
- One avatar per character per location: never let one avatar slide across a cut from one location to another; hide it outside its time window.

Faces are drawn in code on a 512x512 transparent canvas (ink #111111, round caps and joins; brows 12 px, eye outlines 10 px, mouths 12 px; eye centres (176, 210) and (336, 210), brow centres 70 px above the eyes, mouth centre (256, 360); the texture maps onto the 1.08 u face square, so 100 px is about 0.21 u). Thirteen expressions — smile (default), happy, goofy, smug, neutral/deadpan, sleepy, surprised, shocked, scared/nervous, sad, sob, angry, furious/yell — plus optional love/evil/monster, are specified eye-by-eye, brow-by-brow in Detail Files → fingerprint-cast. Swap faces instantly on the stressed word; the hero gets a new face on almost every beat. No lip-sync: mouths are fixed per expression, the narrator does the talking. Moustaches or glasses are part of the face drawing, the same on every expression.

## Stages

One location per set, each in its own region of the scene at least 300 u apart on x (300, 600, 900...), so cameras in one never see another. Switch the whole light rig at every cut between locations (each location stores its own hemisphere, sun, ambient, background and fog). Rooms: floor with tile/carpet/wood canvas texture, three walls and optional ceiling at y 10 with panels, contrasting low wall band 3 u high, white skirting; typical sizes bedroom 18 x 18, kitchen 20 x 18, living room 22 x 18, classroom 26 x 26, hallway 12 wide x 90 deep. Outdoors, prop sizes, density (8 to 15 props per room against the walls, middle clear), and block-built vehicles/animals: Detail Files → stages-motion-words-sound. Bright, saturated, toy-clean; no grime, no realistic textures. No text or signs in the top 22 % of the frame in any shot: that band belongs to the captions.

## Motion law

Poses are named body states blended over 0.22 s (smoothstep): idle, talk, walk, run, jump, point, arms up, wave, sit, crouch, lie, faint, fall and flail, hug, cry, shove, scared, shrug, facepalm, float, sleep — exact angles, speeds and bobs in Detail Files → stages-motion-words-sound. Walks are position keys on the floor with the walk pose; arrive, then switch to idle. Feet need no IK (the look is toy-like) but the body must not drift through furniture.

The camera never stops. A shot with no explicit move gets an automatic dolly toward its look point of 17.5 % of the camera-to-subject distance per second, clamped to 12 to 30 %, ease in-out; shots under 1.0 s get a fixed 12 % ease-out "punch"; every 5th automatic shot pulls OUT instead of in; plus a small float of 1.2 % of the distance sideways and vertically, a different direction each shot. (Measured on reference shorts: 81 % push-ins, 3 % static.) Explicit moves only for a deliberate beat: pull-out reveal, low-angle hero rise, whip (0.16 s). Shake 0.3 u decaying over 0.45 s only on impacts; handheld drift 0.06 u only for a creepy beat. Shot types: close-up (4.4 u in front of the face at head height 4.6), medium (8 to 10 u, height 4), wide (15 to 25 u, height 6 to 9), over-the-shoulder, low angle (height 1 to 2). The camera always sits on the face side of the character it is about.

Literal staging: every noun and verb gets its own picture. "You sneeze" = the sneeze close-up; "and land in the cafeteria" = a wide of the cafeteria with a puff and the avatar appearing. Banned: a camera inside a wall, a prop or a car; a static camera; the last shot being a wide of a tiny figure (the payoff is big: a face or the gag filling the frame).

## Words on screen

Captions: Nunito Black (900) or any similar rounded open-licence font, 66 px, white #ffffff fill, #141414 stroke 12 px with round joins, drop shadow rgba(0,0,0,0.55) blur 10 offset y 5 px. Centred at 22 % of the frame height, max width 80 %, line height 1.08, balanced two-line wrap when a chunk is wider than 42 % of the frame. Chunking: up to 7 words (typical 3 to 5); break at punctuation once a chunk has 2 or more words, after any sentence end, and at any gap over 0.45 s. A caption holds to the next one's start, at most 0.7 s after its last word. Optional: one emphasis word per sentence in ALL CAPS. Captions follow the spoken words exactly (from `words.json`), sentence case, no highlight colour. Labels and floating counters use the same white rounded style, below 25 % of the height, never over a face. No title cards; the first spoken line is the hook.

## Sound

Narrator: one bright, fast, deadpan storyteller voice, about 170 to 190 wpm, with dead air removed (no pause longer than about 0.3 s except before a punchline). Characters rarely speak; when they do, the narrator voices the quote. The star sound is a deep cartoon boom (about 1.3 s) on each punchline, at the end of the punchline word or 0.05 s after, 5 to 10 per short; a heavier bass drop on the single biggest twist, at most once. Other categories by gain relative to the boom at 0 dB — meme stingers, pops, whooshes, impacts, risers (placed so they END on the twist), fx — plus built-in cue names and how to source or synthesise the boom: Detail Files → stages-motion-words-sound. Music: an optional light, bouncy bed far under the voice (the mix ducks it); many shorts run with effects only. Loudness about -14 LUFS.

Script shape (30 to 50 s, about 90 to 150 words): hook line with the rule ("In this world, every time you X, Y happens."), 3 to 5 escalating examples each with a punchline, a twist that turns the rule on the hero, a payoff line. One sentence per beat; 2 to 4 beats per sentence on screen.

## Routes

**Route 0 — shipped engine (`roblox`).** When the engines are found, use this for whole videos: read `guides/engines.md`, then the engine skill folder's `SKILL.md`. This engine does not run on the host page (`engine.mjs frame / check / render` fail fetching `engine.js`); the working path copies the engine files into the project and renders with the plain film tools. Commands, `project.json`, app-only substitutions, and known limits (including the two-shot framing numbers): Detail Files → route-engine.

**Route A — three.js (hand-rolled default).** Beat list at the top of `shots.js` (one beat per clause: word-start time, location, who, pose, face, camera, prop, sound); renderer, avatar groups, face textures, location light rigs, auto-dolly, overlay and test/render steps, plus the avatar, scared-face and auto-dolly code snippets and the clip check: Detail Files → route-threejs.

**Route B — Blender MCP.** EEVEE at 1080x1920, 30 fps; bevelled cubes at the Cast sizes/pivots (Blender is Z-up); faces as the same code-drawn 512 px PNGs on planes, swapped with CONSTANT-interpolation `hide_render` keys; auto dolly as two keys per shot; vignette in the compositor; captions burned afterwards. Full recipe and Python snippet: Detail Files → route-blender.

## Shot cards

Self-contained prompt templates — P61 lie-growing shoes (whole 40 s short), P62 hallway jaw-drop reveal, P63 kitchen argument two-shot, P64 park poof payoff — are in Detail Files → shot-cards. Replace [PREMISE]/[LINE]; each card carries its own look, shots, motion, words, sound and checks.

## Known traps (highest impact)

- One avatar walked to a new location and slid across the cut — one avatar per character per location; hide it outside its window.
- Locations built side by side leaked into each other's shots and light — at least 300 u apart on x, switch the whole light rig at every cut.
- Camera inside a wall/prop/car, or a face hidden behind a chair back or another person — test camera against prop boxes and raycast camera→face on every shot (CAM / CUT / HIDDEN / CLIP in Detail Files → route-threejs).
- Close-ups showed the back of the head — camera on the face side (+z), 4.4 u away at head height.
- Signs/labels collided with captions; last shot a wide of a tiny figure — keep the top 22 % free, end on a big face or gag.
- Face decals flickered — polygon offset -2, premultiplied alpha, mipmaps, max anisotropy; one line-weight family (brows 12, outlines 10, mouths 12 px at 512).
- Booms on every line stopped being funny — 5 to 10, punchlines only, word end + 0.05 s; risers END on the twist.

Full 16-row traps table with exact fixes: Detail Files → traps-and-shipcheck.

## Ship check

- [ ] 1080x1920, 30 fps, duration = last word end + about 0.5 s
- [ ] 25 to 45 shots for 30 to 50 s; no shot over 2.0 s unless one continuous action; median near 1.15 s
- [ ] Every cut lands on a word start (within 2 frames); no static camera in any shot
- [ ] Middle frame of every shot: subject in frame (head centre x 0.08 to 0.92, y 0.25 to 0.95), face readable, right location lit; clip check clean (no CAM, CUT or HIDDEN; no CLIP of 0.4 u or more)
- [ ] Captions 66 px white, 12 px dark outline, at 22 % height, at most 7 words, matching the spoken words; nothing but captions in the top 22 %
- [ ] Hero's face changes on most beats and matches the beat (shocked on reveals, sob on loss, smug on schemes)
- [ ] Every face, character, sign and prop original; no platform logos, catalogue faces or real brand names
- [ ] 5 to 10 booms on punchline word ends; risers end on the twist; every effect has a visible event
- [ ] Final shot is a big readable face or gag, not a tiny wide
- [ ] Final mix about -14 LUFS, voice clear over effects, true peak below -1 dBTP

## Detail Files

- `detail/roblox-fingerprint-cast.md` — full Fingerprint table (all palettes, sky, light rigs day/indoor/night, shadows, post, cuts), the block-body pivot table, limb/hair/accessory/kid rules, and the 13-expression face table with optional looks. Open with `muse.read` when building avatars or faces, lighting a set, or checking any exact hex/pivot/expression number.
- `detail/roblox-stages-motion-words-sound.md` — stage builds and prop sizes, the full pose list with numbers, turn/walk rules, explicit camera moves and shot types, caption chunking and label rules, sound categories and gains, built-in cue names, boom synthesis, and the script shape in full. Open when building sets, posing, moving the camera, captioning, or placing cues.
- `detail/roblox-route-engine.md` — Route 0 shipped `roblox` engine: commands, why it does not run on the host page and the copy-into-project workaround, `project.json` settings, read-first paths, app-only substitutions, and known limits. Open when `engine.mjs where` finds the engines.
- `detail/roblox-route-threejs.md` — Route A full 10-step three.js build, the six-part avatar snippet, the "scared" face snippet, the auto-dolly snippet, and the clip check (CAM/CLIP/CUT/HIDDEN thresholds). Open when hand-rolling in three.js.
- `detail/roblox-route-blender.md` — Route B Blender/EEVEE recipe (setup, units/bevels, face PNG planes, lights, camera keys, compositor vignette, caption burn-after) with the Python `part()` snippet, plus which-route-when. Open when rendering in Blender or modelling a big set by hand.
- `detail/roblox-shot-cards.md` — shot-card prompt templates P61 (whole lie-growing-shoes short), P62 (hallway jaw-drop), P63 (kitchen argument), P64 (park poof payoff). Open when starting a whole short or a single named shot; replace [PREMISE]/[LINE].
- `detail/roblox-traps-and-shipcheck.md` — the full 16-row known-traps table with exact fixes and the complete ship-check list. Open when a render shows a symptom or before a first/final render.
