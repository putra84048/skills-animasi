# S15. Roblox-style story shorts (block characters)

Vertical 9:16 story shorts acted by blocky toy-like avatars: six-part block bodies (head, torso, two arms, two legs), flat face decals, simple bright block worlds, and a fast narrator ("In this world, every time you sneeze, you teleport..."). Every clause is acted literally, a cut lands every 1 to 1.5 s on the words, the camera never stops moving, white captions sit in the upper fifth, and a deep boom lands on each punchline. Typical length 30 to 50 s, 25 to 45 shots.

**Originality rule:** "Roblox-style" here is only a plain description of a blocky look. Every character, face and asset in this style is original geometry and original drawings made in code. Use no platform logos, no catalogue faces, no catalogue items or avatars, no platform UI, fonts or sounds. This skill is not affiliated with, endorsed by or connected to the platform or its owner.

**Best route:** three.js (boxes, three lights and a canvas-drawn face texture are all this look needs, and 40 cuts on word times are easiest to script in one page). Use Blender only for a big hand-modelled set or nicer global light; keep the same code-drawn faces and burn captions afterwards.

## Look (fixed)

- 1080x1920 only, rendered full size, 30 fps, continuous motion (no on-twos). 1 unit = one block step; floor y=0, room ceilings y=10.
- Avatar about 5.3 u tall with hair, 4 u arm to arm; kids scale 0.75, small kids 0.6. Six rounded boxes (see Detail Files for exact sizes, pivots, palettes, materials and light-rig values): torso 2x2x1, arms and legs 1x2x1, head 1.25x1.2x1.2.
- Faces are flat ink drawings on a transparent 512x512 canvas (#111111, brows 12 px / eye outlines 10 px / mouths 12 px, same eye grid on every expression). Swap instantly on the stressed word; the hero gets a new face on almost every beat. No lip-sync: mouths are fixed per expression, the narrator does the talking. Moustaches/glasses stay on every expression.
- ACES filmic tone mapping, sRGB output, PCF soft sun shadows. Soft vignette always on (radial 0.30 H to 0.75 H, black alpha 0.28); no grain. Optional grade/bloom only for a deliberate mood beat.
- Camera: perspective, vertical FOV 50 deg. Close-up at head height 4.6 u, 4.4 u in front of the face, always on the face side (+z of facing). Shot types and distances are in Detail Files.

## Sets

- One location per set, each at least 300 u apart on x (300, 600, 900...), so cameras never see another set. Switch the whole light rig (hemisphere, sun, ambient, background, fog) at every cut between locations.
- One avatar per character per location: never let one avatar slide across a cut to another location; hide it outside its time window.
- Rooms: floor texture, three walls, optional ceiling at y=10, 3 u wainscot band, skirting strip. Outdoors: grass plane, paths, round block trees, gradient sky, fog 60 to 160 u. 8 to 15 props per room against walls, middle clear for action and cameras. Bright, saturated, toy-clean; no grime, no realistic textures. Exact room/prop sizes are in Detail Files.
- Nothing but captions in the top 22% of the frame, in any shot: no signs, labels, title cards or floating text there.

## Motion and cuts

- Poses are named body states blended over 0.22 s (smoothstep): idle, talk, walk, run, jump, point, arms up, wave, sit, crouch, lie, faint, fall/flail, hug, cry, shove, scared, shrug, facepalm, float, sleep. Exact rates/amplitudes are in Detail Files. Walks are position keys on the floor, then idle on arrival; no IK needed, but the body must not drift through furniture.
- Shot length 0.3 to 2.0 s, median about 1.15 s; hard cuts on word starts. Optional whip on a cut (0.16 s, blur 22 px, zoom +8%), white flash 0.25 s; fades only at the very end.
- The camera never stops. A shot with no explicit move gets an automatic dolly toward its look point: 17.5% of the camera-to-subject distance per second, clamped to 12 to 30%, ease in-out. Shots under 1.0 s get a fixed 12% ease-out punch. Every 5th automatic shot pulls out instead of in. Add a small float (1.2% of distance) sideways/vertically, a different direction each shot. Reference shorts measure about 81% push-ins, 3% static.
- Explicit moves only for a deliberate beat: pull-out reveal, low-angle hero rise, whip. Shake (0.3 u decaying over 0.45 s) only on impacts; handheld drift (0.06 u) only for a creepy beat.
- Literal staging: every noun and verb gets its own picture. "You sneeze" = the sneeze close-up; "and land in the cafeteria" = a wide of the cafeteria with a puff and the avatar appearing.
- Banned: camera inside a wall, prop or car; a static camera; the last shot being a wide of a tiny figure (the payoff is big: a face or the gag filling the frame).

## Words on screen

- Captions: Nunito Black (900) or similar rounded open-licence font, 66 px, white #ffffff fill, #141414 stroke 12 px round joins, soft shadow. Centred at 22% of frame height, max width 80%, line height 1.08. They follow the spoken words exactly (`words.json`), sentence case, no highlight colour.
- Chunking: up to 7 words (typical 3 to 5); break at punctuation once a chunk has 2+ words, after any sentence end, and at gaps over 0.45 s. A caption holds to the next one's start, at most 0.7 s after its last word. One emphasis word per sentence may be ALL CAPS.
- Labels and floating counters ("x3", money) use the same white/stroke style, below 25% of the height, never over a face.
- No title cards; the first spoken line is the hook.

## Sound and script

- Narrator: one bright, fast, deadpan storyteller, about 170 to 190 wpm, dead air removed (no pause longer than about 0.3 s except before a punchline). Characters rarely speak; when they do, the narrator voices the quote.
- The star sound is a deep cartoon boom (about 1.3 s) on each punchline, at the end of the punchline word or +0.05 s, 5 to 10 per short. One heavier bass drop at most, on the single biggest twist. Risers (2.6 to 3.9 s) must END on the twist (start = twist time minus length). Full cue categories, gains and the boom synthesis recipe are in Detail Files.
- Music is optional: a light bouncy bed far under the voice (the mix ducks it); many shorts run effects-only. Loudness about -14 LUFS, true peak below -1 dBTP.
- Script shape (30 to 50 s, about 90 to 150 words): hook line with the rule ("In this world, every time you X, Y happens."), 3 to 5 escalating examples each with a punchline, a twist that turns the rule on the hero, a payoff line. One sentence per beat; 2 to 4 beats per sentence on screen.

## Routes

**Route 0 — shipped engine (`roblox`).** When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos; the cast, sets, faces, fonts and finishing passes are already built. Read `guides/engines.md` first, then the engine skill folder's `SKILL.md`. Warning: the engine does not run on the host page (own `boot(url)` / `ready()` / `renderAt(t)` contract, no `three.module.js` in its `vendor/`), so `engine.mjs frame/check/render` fail; the working path is the sample `index.html` runner (`window.FILM`, `window.renderAt(t)`) rendered with the plain film tools after copying the engine files in. Exact commands, `project.json` shape, app-only substitutions and limits are in Detail Files.

**Route A — three.js (default).** One page scripts the auto dolly, word-timed cuts, face swaps and captions, and renders with one command. Recipe, avatar/face/camera snippets and the clip-check debug function are in Detail Files.

**Route B — Blender MCP.** Good for bevelled boxes and hand-modelled sets, but the 40 word-timed cuts and captions are more work: build with Bevel modifiers at the Cast sizes, swap faces as PNG planes with CONSTANT `hide_render` keys, animate the auto dolly with two keys per shot, vignette in the compositor, captions burned afterwards. Exact settings and the Python helper are in Detail Files.

## Ship check

- [ ] 1080x1920, 30 fps, duration = last word end + about 0.5 s
- [ ] 25 to 45 shots for 30 to 50 s; no shot over 2.0 s unless one continuous action; median near 1.15 s
- [ ] Every cut on a word start (within 2 frames); no static camera (camera position changes every shot)
- [ ] Middle frame of every shot: subject in frame (head centre x 0.08 to 0.92, y 0.25 to 0.95), face readable, right location lit
- [ ] Clip check clean: no CAM, CUT or HIDDEN; no CLIP of 0.4 u or more
- [ ] Captions 66 px white, 12 px dark outline, at 22% height, at most 7 words, matching the spoken words; nothing else in the top 22%
- [ ] Hero's face changes on most beats and matches the beat (shocked on reveals, sob on loss, smug on schemes)
- [ ] Every face, character, sign and prop original; no platform logos, catalogue faces or real brand names
- [ ] 5 to 10 booms on punchline word ends; risers end on the twist; every effect has a visible event
- [ ] Final shot is a big readable face or gag, not a tiny wide
- [ ] Final mix about -14 LUFS, voice clear over effects, true peak below -1 dBTP

## Detail Files

- `roblox-style-story-shorts-details/fingerprint-cast-faces.md` — fingerprint table (palettes, materials, sky, light rigs, shadows, post), block-body sizes/pivots, hair/accessory/kid rules, and the full 512 px face-expression table. Open with `muse.read` when building avatars, faces or lighting.
- `roblox-style-story-shorts-details/stages.md` — room/outdoor build rules, typical room sizes, prop sizes, density, vehicles/animals from blocks. Open when building a set.
- `roblox-style-story-shorts-details/motion-law.md` — pose list with exact rates/amplitudes, turn/walk easing, auto-dolly numbers, shot types. Open when posing or moving the camera.
- `roblox-style-story-shorts-details/words-sound.md` — caption chunking detail, narrator/boom rules, full sound-category gains, cue names, CC0/synthesis recipes, music/loudness. Open when writing captions or cues.
- `roblox-style-story-shorts-details/route0-engine.md` — shipped `roblox` engine commands, host-page failure and runner workaround, `project.json`, read-first list, app-only substitutions, limits. Open when using Route 0.
- `roblox-style-story-shorts-details/route-a-threejs.md` — three.js build steps 1 to 10, avatar snippet, scared-face snippet, auto-dolly snippet, CAM/CLIP/CUT/HIDDEN clip check. Open when building Route A.
- `roblox-style-story-shorts-details/route-b-blender.md` — Blender settings, avatar/face/light/camera recipe, compositor vignette, Python `part()` helper. Open when building Route B.
- `roblox-style-story-shorts-details/shot-cards.md` — worked prompts P61 lie-growing shoes, P62 hallway jaw-drop, P63 kitchen argument, P64 park poof payoff. Open when you need a complete example prompt.
- `roblox-style-story-shorts-details/traps-shipcheck.md` — known-traps table (what went wrong → do this instead). Open when a still/render looks wrong.
