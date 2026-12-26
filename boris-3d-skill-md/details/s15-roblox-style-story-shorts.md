# S15 — Roblox-style story shorts (block characters)

Vertical 9:16 story shorts acted by blocky toy-like avatars: six-part block bodies (head, torso, two arms, two legs), flat face decals drawn in code, simple bright block worlds, and a fast narrator ("In this world, every time you sneeze, you teleport..."). Every clause is acted literally, a hard cut lands every 1 to 1.5 s on the spoken words, the camera never stops moving, white captions sit in the upper fifth, and a deep boom lands on each punchline. Typical length 30 to 50 s, 25 to 45 shots.

**Originality rule:** "Roblox-style" here is only a plain description of a blocky look. Every character, face and asset is original geometry and original drawings made in code. Use no platform logos, no catalogue faces, no catalogue items or avatars, no platform UI, fonts or sounds. This skill is not affiliated with, endorsed by or connected to the platform or its owner.

**Best route:** three.js — boxes, three lights and a canvas-drawn face texture are all this look needs, and 40 cuts on word times are easiest to script in one page.

## Format

- 9:16 only, master 1080x1920 rendered at full size (no low-res pass), 30 fps continuous motion (no on-twos rule). 1 unit (u) = one block step; floor y = 0, room ceilings y = 10.
- Shots 0.3 to 2.0 s, median about 1.15 s; hard cuts on word starts; optional whip on a cut (0.16 s, blur 22 px, zoom +8%), white flash 0.25 s, fades only at the very end.
- Post: ACES filmic tone mapping, sRGB output, soft vignette always on (radial 0.30 H to 0.75 H, black alpha 0.28), no grain. Optional per-range grade (bloom, tint, contrast) only for a deliberate mood beat.

## Cast

- Block body, origin between the feet, +z = face side: hips pivot y 2.0; torso 2x2x1 (edge radius 0.1) centred y 3.0, shirt print on the front; arms 1x2x1 at shoulder pivots x ±1.5, y 3.5; legs 1x2x1 at hip pivots x ±0.5, y 2.0; neck y 4.0; head 1.25x1.2x1.2 (radius 0.3) spanning about y 4.0 to 5.2; flat face decal 1.08x1.08 on the head front. Total height about 5.3 u with hair, 4 u arm to arm.
- Two-colour limbs: sleeves are the shirt colour for the top 0.8 u (short), 1.75 u (long) or 0 (sleeveless), skin below; trousers cover the whole leg, or the bottom 0.35 u is a shoe colour. Shirt prints: plain (most), stripes, a hoodie pocket, a simple invented emblem or a short word — never a real logo.
- Hair styles built from boxes and spheres: messy, spiky, bun, long, curly, cap, quiff, pigtails, ponytail, buzz, afro, beanie, fedora, bald. At most one accessory per person (glasses, crown, moustache, headphones). Kids scale 0.75, small kids 0.6; giants/tiny people scale and move the camera to their size.
- A main character keeps one look for the whole short; extras get seeded random looks from the palettes, at least 1.5 u apart and out of furniture. **One avatar per character per location:** never let one avatar slide across a cut from one location to another; hide it outside its time window.
- Faces drawn in code on a 512x512 transparent canvas, ink #111111, round caps and joins; line weights brows 12 px, eye outlines 10 px, mouths 12 px; eye centres (176, 210) and (336, 210), mouth centre (256, 360). The 13-expression table (smile, happy, goofy, smug, neutral, sleepy, surprised, shocked, scared, sad, sob, angry, furious/yell — exact geometry and when to use each) plus optional love/evil/monster is in Detail Files. Moustaches/glasses are part of the face drawing, the same on every expression.
- Swap faces instantly on the stressed word; the hero gets a new face on almost every beat. No lip-sync: mouths are fixed per expression, the narrator does the talking.

## Stages

- One location per set, each in its own region at least 300 u apart on x (300, 600, 900...), so cameras in one never see another. Switch the whole light rig (hemisphere, sun, ambient, background, fog) at every cut between locations; each location stores its own rig.
- Rooms: floor with tile/carpet/wood canvas texture, three walls and optional ceiling at y 10, contrasting low wall band (wainscot) 3 u high, white skirting. Typical sizes: bedroom 18x18, kitchen 20x18, living room 22x18, classroom 26x26, hallway 12 wide x 90 deep. Density 8 to 15 props per room against the walls, middle clear for action and cameras; bright, saturated, toy-clean, no grime or realistic textures.
- Outdoors: 200x200 grass plane, concrete paths 6 to 14 u wide, round block trees, gradient sky, fog 60 to 160 u. Vehicles and animals are built from the same blocks.
- **No text or signs in the top 22% of the frame in any shot:** that band belongs to the captions.

## Motion law

- Poses are named body states blended over 0.22 s (smoothstep): idle, talk, walk, run, jump, point, arms up, wave, sit, crouch, lie, faint, fall and flail, hug, cry, shove, scared, shrug, facepalm, float, sleep — exact swing amplitudes, speeds and offsets in Detail Files. Body yaw eases over the last 0.35 s before its key, head pitch/yaw over 0.3 s. Walks are position keys on the floor with the walk pose, then idle on arrival; no IK needed, but the body must not drift through furniture.
- **The camera never stops.** A shot with no explicit move gets an automatic dolly toward its look point: 17.5% of the camera-to-subject distance per second, clamped to 12 to 30%, ease in-out. Shots under 1.0 s get a fixed 12% ease-out "punch". Every 5th automatic shot pulls OUT instead of in. Add a small float (1.2% of distance, sideways and vertically, a different direction each shot). Reference measurement: 81% push-ins, 3% static.
- Explicit moves only for a deliberate beat: pull-out reveal, low-angle hero rise, whip (0.16 s). Shake 0.3 u decaying over 0.45 s only on impacts; handheld drift 0.06 u only for a creepy beat.
- Shot types: close-up (4.4 u in front of the face at head height 4.6 u), medium (8 to 10 u away at height 4), wide (15 to 25 u, height 6 to 9), over-the-shoulder (behind one head, 1 u to the side), low angle (height 1 to 2 looking up). The camera always sits on the face side of its character.
- Literal staging: every noun and verb gets its own picture. "You sneeze" = the sneeze close-up; "and land in the cafeteria" = a wide of the cafeteria with a puff and the avatar appearing.
- Banned: camera inside a wall, prop or car; a static camera; the last shot being a wide of a tiny figure (the payoff is big — a face or the gag filling the frame).

## Words on screen

- Captions: Nunito Black (900) or similar rounded open-licence font, 66 px, white #ffffff fill, #141414 stroke 12 px with round joins, drop shadow rgba(0,0,0,0.55) blur 10 offset y 5 px. Centred at 22% of frame height, max width 80%, line height 1.08, balanced two-line wrap when a chunk is wider than 42% of the frame.
- Chunking: up to 7 words (typical 3 to 5); break at punctuation once a chunk has 2 or more words, after any sentence end, and at any gap over 0.45 s. A caption holds to the next one's start, at most 0.7 s after its last word. Optional: one emphasis word per sentence in ALL CAPS. Captions follow the spoken words exactly (from `words.json`), sentence case, no highlight colour.
- Labels and floating counters are white rounded text with the same stroke, placed below 25% of the height, never over a face. No title cards: the first spoken line is the hook.

## Sound and script

- Narrator: one bright, fast, deadpan storyteller voice, about 170 to 190 wpm, dead air removed (no pause longer than about 0.3 s except before a punchline). Characters rarely speak; when they do, the narrator voices the quote.
- The star sound: a deep cartoon boom (about 1.3 s) on each punchline, at the end of the punchline word or 0.05 s after, 5 to 10 per short. A heavier bass drop on the single biggest twist, at most once. Boom/bonk from CC0 files in the project assets, or synthesized (45 to 60 Hz sine, fast pitch drop, 1.2 s decay, plus a short noise click).
- Other effects, relative to the boom at 0 dB: meme stingers -6 to -10 dB, pops -6 dB, whooshes -8 to -10 dB, impacts -6 to -10 dB, risers -10 to -11 dB (2.6 to 3.9 s, placed so they END on the twist), fx -9 to -10 dB. Full category list in Detail Files.
- Music: optional light, bouncy bed far under the voice (the mix ducks it); many shorts run with effects only. Loudness about -14 LUFS.
- Script shape (30 to 50 s, about 90 to 150 words): hook line with the rule ("In this world, every time you X, Y happens."), 3 to 5 escalating examples each with a punchline, a twist that turns the rule on the hero, a payoff line. One sentence per beat; 2 to 4 beats per sentence on screen.

## Routes

- **Route 0 — shipped engine `roblox`:** for whole videos when `node TOOLS/engine.mjs where` finds the engines (`engines/roblox/`, skill folder `engine-skills/roblox-story-shorts/`); cast, sets, faces, fonts and finishing passes are already built. Commands `new` / `timeline` / `frame` / `check` / `render` — but note the engine does not run on the host page (`engine.mjs frame/check/render` fail fetching the module); the working path copies the engine files into the project and uses the plain film tools (`preview.mjs`, `render.mjs`). Read `guides/engines.md` first, then the engine skill's `SKILL.md`.
- **Route A — three.js from scratch (best default):** project → voice → `words.json` → beat list in `shots.js` (one beat per clause at a word start) → renderer (ACES, PCF soft shadows, sRGB) → `RoundedBoxGeometry` avatar with pose functions blended over 0.22 s → canvas face textures swapped on the stressed word → locations at x offsets with per-cut light rigs → per-shot camera with the auto dolly → 2D overlay (vignette, counters, captions) → preview stills/sheet → `cues.json` → mix → render. Three verbatim snippets (six-part avatar, "scared" face, auto dolly) in Detail Files.
- **Route B — Blender MCP:** bevelled cubes with the same sizes/pivots and hex colours, EEVEE Next, AgX "Medium High Contrast" (Standard if shirt colours must match hex exactly), code-drawn 512 px face PNGs on planes swapped with `hide_render`, auto dolly as two keys per shot, vignette in the compositor, captions burned afterwards with the overlay page. Recipe and Python snippet in Detail Files.

## Ship check (short gate — full list in Detail Files)

- 1080x1920, 30 fps, duration = last word end + about 0.5 s; 25 to 45 shots for 30 to 50 s, none over 2.0 s unless one continuous action; every cut on a word start (within 2 frames).
- Middle frame of every shot: subject in frame (head centre inside x 0.08 to 0.92, y 0.25 to 0.95), face readable, right location lit. Clip check clean: no CAM, CUT or HIDDEN finding, no CLIP of 0.4 u or more. No static camera anywhere.
- Captions 66 px white with 12 px dark outline at 22% height, at most 7 words, matching the spoken words; nothing but captions in the top 22%.
- Hero's face changes on most beats and matches the beat (shocked on reveals, sob on loss, smug on schemes). Every face, character, sign and prop original; no platform logos, catalogue faces or real brand names.
- 5 to 10 booms, each on a punchline word end; risers end on the twist; every effect has a visible event. Final shot is a big readable face or gag, not a tiny wide.
- Final mix about -14 LUFS, voice clear over effects, true peak below -1 dBTP.

## Detail Files

- `s15-fingerprint-cast-stages.md` — full fingerprint table (aspect/resolution/units, skin/shirt/trouser/hair/face-ink and set/sky palettes, materials, camera, day/indoor/night light rigs, shadows, tone/post, shot length and cuts), cast build table, limb/printing/hair/accessory rules, the full 13-expression face table, and stage builds (room/outdoor, prop sizes, density, vehicles/animals). Open with `muse.read` when exact values are needed while building.
- `s15-motion-sound-words.md` — pose table with exact parameters, turn/walk rules, auto-dolly and explicit camera moves, shot types, literal staging, caption/label specs and chunking rules, narrator and boom specs, full sound categories and gains, built-in cue names and boom synthesis, music/loudness, and the script shape. Open with `muse.read` for exact timings when animating, mixing or writing to the beat sheet.
- `s15-routes-engine-threejs-blender.md` — Route 0 (`roblox` engine: commands, host-page failure and copy-into-project workaround, `project.json` settings, read-first paths, app-only replacements, known limits), Route A three.js 10 steps with three verbatim code snippets (avatar, scared face, auto dolly) and the clip check, Route B Blender recipe with Python snippet, and which route when. Open with `muse.read` when building or rendering in this style.
- `s15-shot-cards-traps-shipcheck.md` — worked example prompts P61 (lie-growing shoes, 40 s), P62 (hallway jaw-drop reveal, 4 s), P63 (kitchen argument two-shot, 5 s), P64 (park poof payoff, 4 s); the full known-traps table; the full ship-check list. Open with `muse.read` for a worked example, when something looks wrong, or before final delivery.
