# S05. 3D reconstruction (bright clay tabletop and dark investigation)

Real events re-staged as matte clay 3D: real street maps from OpenStreetMap, real relief from free elevation tiles, public-domain photos and footage in white print frames, free CC0 / CC-BY 3D models for vehicles and objects, and faceless jointed mannequins for every person. Two looks share one build method. The **bright clay look** is a clean, high-key tabletop reconstruction ("what really happened" explainers, 3–12 min, or 40–90 s shorts). The **investigation look** is a dark cinematic investigative documentary for any topic (sport, business, history, science, crime), 1–15 min. Both run at 16:9 (1920×1080) or 9:16 (1080×1920), 30 fps (no stepping), rendered 2× supersampled and averaged down (kills city-edge shimmer).

**Best route:** either. three.js wins on maps, overlays, word-timed cuts and long films; Blender MCP wins on rigged mannequins, hand contacts and soft clay light. See "Routes" below.

### Fingerprint

| Property | Bright clay look | Investigation look |
|---|---|---|
| Aspect / master | 1920×1080 or 1080×1920 | same |
| Room / background | seamless floor and backdrop #dadad6 (never near-white) | near-black #07080a, floor #24272b (roughness .5; darker reads as a hole) |
| Clay materials | clay #f2f1ee (rough .88), clay2 #dcdbd6, clay3 #bdbcb6 (rough .9), dark #25282c (rough .45), glass #3a4048, accent blue #7fa6e6, water #a9b8c4 | props #6a6e74 / #4b4f55 / #2e3136 (rough .72), dark #0d0e10, glass #1a1f26, water #2a3540 |
| Text / ink | ink #16181b, sub #2f3438, card #f8f8f6, accent #2f6fd6, alarm red #d23b3b (alarms only) | text #e1e7e7, sub #a7aeb1, one crimson #d30007 (dots #c00014), highlighter #e6d63a, "mind" blue #3c5a86 |
| Camera | vertical FOV 32° (about 35 mm on a 36 mm-wide 16:9 sensor); sizes 22–40° (Motion law) | FOV 30° (about 38 mm) |
| 9:16 lens | keep the 16:9 FOV meaning, widen the portrait lens by 1.45× on tan(fov/2) | same |
| Ambient | hemisphere sky #ffffff, ground #b4b3ad, 0.66; room environment reflections 0.3 | hemisphere #8496ac / #050506, 0.2; environment 0.12 |
| Key light | directional #fffcf6, 2.2, from [6, 14, 8] (upper right front), soft shadow radius 6, 4096 map, bias −0.0004, normal bias 0.02 | directional #e6edf5, 1.37 + rim #a9c0e0, 1.5 from behind [−6, 7, −8]; per scene a three-point rig: key 30–45° off axis, 15–35° up, fill 25–50% of key, rim 60–120% of key, practicals #ffe2bd |
| Map sun (outdoor) | #fff4e6, 2.6, 24° elevation, from the north-west | #ffdcb4, 4.4, 22° (low warm raking light on dark land) |
| Ambient occlusion | GTAO radius 0.5 m, strength 1: this IS the depth | same |
| Fog | linear, start 54 m, end 264 m, colour = background (far past the frame only) | same distances, colour #07080a |
| Tone map | neutral (Khronos PBR Neutral), exposure 1 | same, then the grade below |
| Grade | none. Grain at most 0.015 (use 0.014), vignette at most 0.07, no bloom, no colour fringe, no contrast curve, no heavy DOF | contrast 1.18 around pivot 0.32, desaturate 55%, highlight cap 0.90 with knee 0.72, shadow crush 0.035, shadow tint (−0.004, +0.001, +0.009), vignette 0.30–0.45 (inner 0.06, outer 0.62), grain 0.03, colour fringe 0.0035, bloom 0.14 above 0.86 |
| Depth of field | off, or very subtle on close shots only | on the look point: aperture 0.0045, max blur 0.012; blur only BEHIND the subject |
| Archive grade (photos, film) | lift 0.045, cap 0.80, desat 15%, grain 0.02, vignette 0.25, contrast 0.95 | lift 0.055, cap 0.775, desat 25%, grain 0.035, vignette 0.38, contrast 0.92 |
| Map palette | land #e2e1dc, water #b7c4cf, shore band #9eb0bf, roads #fafaf8, parks rgba(200,210,190,.55), borders #787c82, edge fade to #dadad6; roofs #eceae4, walls #9aa4ad; markers #d0342c | land #2a2c30, water #10161d, band #1c2731, roads #787c82, parks rgba(44,56,46,.6), edge fade to #07080a; roofs #aeb2b7, walls #2c3138; markers #d30007 |
| Fonts | Inter 600/800 (titles, tags), JetBrains Mono 400/700 (labels, credits); any similar open-licence fonts | same |
| Visibility gate | frame mean luma ≥ 90 (0–255), < 2% pixels clipped at ≥ 250 | frame mean luma ≥ 45, < 35% pixels below 16, subject mean ≥ 70 and 1.4× its surround, faces and hands ≥ 80 and sharp |
| Shot length | 4–8 s per narration beat | median 2.3 s; bursts of 0.6–0.8 s, holds 3–19 s |
| Cuts | hard cut, or a dip through the #dadad6 grey (0.4 s); never a cross-dissolve of two 3D scenes | 95% hard cuts about 1 frame (0.04 s) before the word; white flash for a hit, a 5-frame glitch out of archive, black for chapters; never a dissolve |

### Cast

Every person is a faceless, jointed mannequin: no faces, hair or clothes, never downloaded. A person is told apart by **body + finish + colour**, and **the colour is the identity** for the whole film.

- **Bodies:** male 1.80 m, female 1.68 m (scale 0.933, shoulders 0.32): a CC0 rigged mannequin (e.g. Quaternius or a CC0 character pack), recoloured; joints are separate darker spheres. Primitive dimensions: detail file `cast-and-place-detail.md`.
- **Finishes:** matte roughness 0.85 (bright clay); glossy porcelain roughness 0.3, clearcoat 1, coat roughness 0.12, joints #b9bdc2 on #e8ebee (best on dark); glow = emissive body 0.85 / joints 0.45, not tone mapped, fresnel rim, inverted-hull outline (dark only). Matte joints = body colour × 0.12 mixed 70% toward #1c1e23.
- **Roles:** main #e8742a (male, glossy), suspect #c9343a, victim #e6d9c2 (female), detective #3f6fc4, witness #3fa68c (female), accomplice #8a5fb0, official #c9a43c, prisoner #cf611f, police #3c5a8a, tactical #5a6068, unknown #8a9097, extra #b9b2a6 (matte unless said). Groups share one look; withheld person stays grey unknown until reveal. Crime roles only in crime stories; elsewhere coach, founder, referee.
- **Posing:** 1–4 people carry a shot; crowds 0.95 m apart when arms swing, 0.6 m when still, arm-out only at row ends. Everyone plays a clip fitting the words, never a frozen pose; act changes crossfade (sit/stand 0.5 s, gestures 0.25, walk 0.35). Walkers at clip planted-foot speed (1.0–1.4 m/s), 0 cm slide. Seated: 0.45 m seat, thighs 3 mm on it, back 1.2 cm off backrest, soles on floor; sit from standing, never inside the chair. Spine lean ≤25°; pick-ups from ~1 m within 45 cm. Doorways: real hole, radius ≥ shoulder half-width + 10 cm.
- **Hands:** held things parented to the hand bone; wrist <2 cm from grip, palm facing it, fingers touching, clipping ≤1 cm. Thin bars across finger bases (palm centre 3 cm toward wrist); handles ≥4.5 cm clear under bar, ≤2 cm deep; sheets/phones palm beside edge, thumb front, index/middle behind; two-hand carries at back corners, box on belly; hand-overs 0.85 m apart, both hands on one frame, parent switches then. Reach 0.5 s early, 6 cm arc. Typing: hands to 2–3 mm over keys (clips hover 13–16 cm). One hold per hand; none during fist clips.

### Stages

- **The room (bright):** one floor plane, the backdrop the same #dadad6, no horizon line; the key shadow lands on the floor. Interiors are cutaways (two or three walls, camera outside) and switch the room floor off: one floor surface only.
- **The room (investigation):** near-black void with a lit set: a practical (lamp, monitor, window) in frame and a pool of light behind the subject. Sets: bedroom, office, lobby, night street, desk void, pinned board with red string, red network grid, evidence desk.
- **Map table (both looks):** a real region 2–18 km across draped on real relief (1.6×), buildings standing (2×), markers resting on the ground; a map shot frames the place (radius 1–5 km), not the whole region.
- **Close sets:** real-size props (desk 140×75×70 cm, chair seat 46 cm, door 104×217 cm, A4 21×30 cm, phone 7×15 cm), resting 0.8 mm proud of what holds them, 1 cm inside its edge, facing what they serve, parts overlapping 2 mm (no loose bits).
- **Downloaded objects** (vehicles, aircraft, animals): CC0/PD/CC-BY only, no account needed (NASA 3D, Smithsonian CC0, Poly Pizza, Quaternius, Kenney, Khronos samples); licence checked on the model's page (no NC/ND/editorial), <40 MB, credit in `assets/CREDITS.json`; restyle as 2–3 clay tones, real size, upright, contacts by raycast never bounding boxes; view each asset alone front+side first.
- **Real media:** Wikimedia Commons photos (PD/CC0/CC-BY/CC-BY-SA), credited on screen + description. Bright: white print frame (#fbfbfa, 14 px border, soft shadow) 520 px at right third (x = width−w−90, y = 170), or 780 px centred upper half in 9:16; caption Inter 800 19 px, credit mono 14 px. Dark: full-screen with archive grade, numbered credit bottom-left. Never magnify >1.5×.
- **Scale and depth range per scene:** interiors near 0.05–0.1, far 60–120; km maps near 0.02, far 120–200 (in km units); metre exteriors near 1–2, far 12000–16000. Wrong ranges z-fight.
- **Period rule:** only what existed at the time (no later roads or bridges); remove land thinner than about 40 m (modern bridge decks and piers hide in coastline and elevation data).

#### Getting a real place (method, both routes)

Box around event coordinates (half-side 2–9 km, 7.5 default, fetched 8% larger); Terrarium elevation tiles (zoom 13, smooth ~30 m, water flattened); Overpass layers (coastline, water, rivers, roads by class, parks/forest, airport, buildings); 4096 px texture with 8% edge fade, both palettes baked, 512×512 int16 height grid kept; terrain relief ×1.6; buildings extruded (height tag else levels×3.2 m else 9 m, ×2 on map shots, base sunk 3 m). Credit: "Map data (c) OpenStreetMap contributors, ODbL; elevation: AWS Terrain Tiles (SRTM and others)". Full formulas, layer queries and texture rules: detail file `cast-and-place-detail.md`.

### Motion law

- **Everything eases** (smoothstep/easeInOutCubic): push/dolly ≥2.5 s, orbit ≥4 s, hold ≥1.5 s either side of a big move; ≤20°/s (8 close-ups), ≤0.25× subject distance/s, no speed jump >50% of peak in 0.2 s, one continuous move per shot. Handheld only if declared (0.25° under 1.5 Hz).
- **Paths:** one CatmullRom curve by arc length for traveller and drawn route line. Real speeds: walk 1–1.4 m/s, ferry ~6, airliner climb ~77, bird 15. Aircraft pitch ≤15° (divide out altitude exaggeration), bank ≤25°. Follow camera: fixed offset, tracks position after subject moved, never its heading.
- **Nothing pops:** objects leave the frame, hide inside an effect, or fade with a cause. Never switch visibility on screen.
- **Shot sizes** (person: share of body; object: share of frame height; vertical FOV in deg):

| Size | Person | Object fill | FOV |
|---|---|---|---|
| EWS (establishing) | ~8% of frame height, high angle | 0.10 | 40 |
| WS | full body ~45% | 0.35 | 34 |
| FS | full body ~80% | 0.55 | 32 |
| MFS | knees up | 0.68 | 30 |
| MS | waist up | 0.80 | 30 |
| MCU | chest up | 0.92 | 28 |
| CU | head and shoulders | 1.10 | 26 |
| ECU | face, a hand, a detail | 2.20 | 22 |

  Angles: eye, low (−18°), worm (−40), high (+30), overhead (+60), top-down (90), profile (side 90), dutch (roll 10). Default side offset 20° for people, 30 for objects. Headroom: top of head at least 6% of frame height below the top edge, FS to CU.
- **Move catalogue:** static, pan/tilt reveals, zoom/dolly one size, creep, truck, parallax, push-through, track/follow/lead, steadicam (1.5 cm bob), orbit 60–90°, arc up to 30° (default 24), turntable 360° in ≥34 s, crane, flyover, drone rise, top-down descend, aerial orbit, satellite zoom; snap moves only across a cut on motion (whip pan 70° in 0.45 s, crash zoom two sizes in 0.35 s). Full defaults and durations: detail file `motion-and-script-detail.md`.
- **On the words:** push on the word that matters, pull out on aftermath, crane up to close a chapter, satellite zoom on "where". Every event lands on its word (word times from K3). Investigation: the cut lands 0.04 s before its word, inserts lead by 0.15–0.7 s, highlighter wipes lead by 0.4 s and take 0.7 s, labels unscramble in 0.4 s and finish within 0.6 s.
- **Investigation pacing:** 16–18 cuts/min (median 2.3 s); cold open/montages 40–60/min; archive bursts ~1.2 s; dialogue ~3 s; grid/quote holds 8–40 s. Burst then hold: 3–12 sub-second cuts, then a 3–19 s hold. List items 0.6–0.8 s. Keyboard stutter: three 0.65 s typing close-ups. Black/chapter cards only in narration pauses. Never shorter than read time.
- **Banned:** cross-dissolves between 3D scenes, linear starts, two moves with a dead stop between, a push under 2.5 s, camera inside geometry, random camera shake.

#### Investigation script structure

12 min master, about 1,770 words (scale by target words / 1,770) in 14 beats: cold open, inversion + list, title sting, setup A, first set piece, escalation, plant + foreshadow, context hinge, setup B, climax from ~63% (reuses the cold open's words and shots), hubris/turn, outcome ~83%, aftermath, coda last ~5%. Word counts per beat: detail file `motion-and-script-detail.md`. Under 4 minutes: cold open 15%, setup 15%, central event 20%, break 2 s, turn 20%, reveal 15%, aftermath + coda 15%.

Rules: historical present (past only in aftermath); median sentence 12 words, none over 35, micro-beats end on a 2–5 word punch; hard fact every ~8 s; first mention "[role], [name]"; ≤2 numbers per sentence, big one last; each chapter opens with date + place; no hype words. Each sentence starts with one visual tag, not read aloud: `[MANNEQUIN] [PHOTO name] [DOC] [HEADLINE] [UI] [GRID] [BOARD] [PLACE+DATE] [STOCK] [ARCHIVE] [SIDEVIEW] [MAP] [QUOTE: name] [CHAPTER: title] [LIST] [BREAK Ns]`; shot list is built from them.

### Words on screen and Sound (summary)

Bright: black name tags (Inter 800 24 px) on 2 px leader lines to a dot ON the subject, 40 px inside frame; bottom-left timecard (#2f6fd6 bar); min labels 16 px / body 22 px. Investigation: ~48 px lower thirds (decode 0.4 s, hold 3 s), place/date tags held 2.8 s, min body 28 px, contrast ≥4.5:1, never over face/subject/photo centre. Both: one soft neutral shadow only, never coloured glow; text held ≥1.5 s after settling (+0.3 s/word over 5); never two tags at once. Captions (K4): Inter 800 58 px at 86% height (16:9) / 64 px at 62% (9:16 safe areas in detail), 2–3 words, active word in accent. Banned: red stamps/verdict plaques, synthetic-voice notices, drawn fakes. Full specs: `words-and-sound-detail.md`.

Sound: calm narrator, bright 150–160 wpm, investigation ~175 in-paragraph / 145–155 overall, 0.30 s between sentences. Bright: soft bed ~−30 dB + sparse on-frame effects. Investigation: no effects unless user-supplied; voice + ducked dark music bed, music-only in breaks. Mix ~−14 LUFS (K5). Full specs: `words-and-sound-detail.md`.

### Routes

Full steps: `routes-detail.md`. Code: `code-snippets.md`.

**Route 0 — shipped engine `recon` (preferred for whole videos).** Runtime `engines/recon/`, skill folder `engine-skills/recon-reconstruction/`; verify with `node TOOLS/engine.mjs where`, read `guides/engines.md` then that SKILL.md first. Cast, sets, faces, fonts and finishing passes are built. Commands: `new recon <dir>`, `timeline <dir>` (after captions), `frame <dir> --t <s>`, `check <dir>` (`--layout` for layout pass), `render <dir> --audio out/mix.m4a`. Sample `samples/recon`. `project.json`: `theme` omitted = bright, `"investigation"` = dark; `format` landscape/vertical (vertical: centre column, `OV_SAFE`); `quality.ss` 2 default (1 = drafts); `figures`/`brand.color`/`badge`; never write `graphics` from a scene. Critical limits: camera-move `side` is degrees (a word like `'left'` = empty grey frame, no error); `tag()` leader line only with `line: true`; `__anims/catalog.json` 404 is harmless. Without internet/fetch scripts: no real maps, terrain or downloaded models (prop kit + procedural instead); people are never downloaded (`figure(role)`, 131 shipped clips).

**Route A — three.js (hand-built).** `new.mjs` → script (visual tags) + voice (K3) → `captions.mjs --max-words 3`; assets first (`assets/map|photos|models/`, `CREDITS.json`, loaded in `FILM.ready`); `setPixelRatio(1)` into 2× MSAA target, Neutral tone map, PMREM RoomEnvironment 0.3/0.12; clay MeshStandardMaterial (glossy: MeshPhysicalMaterial .3/clearcoat 1); SkeletonUtils clones + crossfaded clips + two-bone IK, props parented to hand bone; EffectComposer Render→GTAO(.5)→Bokeh/Bloom (dark only)→Output→grade (clear background during GTAO/Bokeh or quad slab at origin); 2D overlays via `v.project(camera)`; `preview.mjs` per shot, ship `mix.mjs` + `render.mjs`.

**Route B — Blender MCP (hand contacts / soft clay).** Fetch maps outside Blender, build inside, one job per call, name objects, save .blend once room exists. Bright: Cycles 64–128, Khronos PBR Neutral or AgX (never Filmic High Contrast), Sun + Area fill, no DOF. Dark: EEVEE AO .5 m or Cycles, Spot key + fill/rim + practicals + wall wash, DOF f/2.8–4 on subject head. Hands: forearm IK chain 2 to grip empty, pole behind elbow, prop Child Of hand bone keyed 0→1 over 2 frames, wrist-to-grip <2 cm measured by script. Output PNGs → overlay page (K4) → `mix.mjs ... --mux out/blender.mp4`.

**Which route when:** three.js for word-locked cuts, long films, overlays, draped maps, both looks from one codebase, one-frame previews. Blender for real hand contacts, seated/walking people, soft Cycles light/AO, hero models. Serious film split: timeline/maps/cards in three.js, the 3–6 hardest people scenes in Blender dropped in as footage. Blender alone only for short (<60 s) mostly-people films.

### Known traps (critical ones)

Bright washed out → room #dadad6, stronger key, fog past 50 m; heavy post → vignette ≤0.07, grain ≤0.015, no bloom/fringe. Dark as underexposure → relight (three-point rig + practical + wall pool), never brighten in post. Floors flickered → one floor per space, near/far per scene, surfaces ≥1 cm proud. City shimmer → render 2×, average down. Dark slab with AO on → clear `scene.background` during override passes. Hands blobs / floating props / sliding walkers → IK to grip, prop parented to hand, walkers at clip foot speed. Period errors → only layers that existed, strip land <~40 m; scans: true up axis, raycast contacts never bounding boxes. Short cards/scrambled cuts/abrupt pushes → hold 1.5 s after settling, decode ≤0.6 s, pushes ≥2.5 s.

Full: `traps-and-ship-check.md`.

### Ship check

Full checklist: `traps-and-ship-check.md`. Never ship unless: OSM/terrain credit on screen + description, period-correct layers; every model/photo licence recorded (author + page URL), no people downloaded; Fingerprint visibility gates met in every shot (start/middle/end), investigation scenes with written key/fill/rim/practical; no coplanar surfaces <1 cm apart, no flicker in 6 consecutive frames; no body through body/solid in any 0.1 s sample, nobody hidden/headless/frozen; every held prop checked on 3 stills 0.3 s apart at contact; no tag/card over a subject, no coloured glow, never two tags in one place; no red stamps/verdict plaques or synthetic-voice notice; encoded-file frames match previews.

## Detail Files

- `detail-3d-reconstruction/shot-cards-p17-p22.md` — prompt cards P17–P22. Open with `muse.read` for a matching job; Fingerprint governs if a card differs.
- `detail-3d-reconstruction/code-snippets.md` — three.js/Blender room, terrain/buildings snippets. Open for hand-built Route A/B.
- `detail-3d-reconstruction/motion-and-script-detail.md` — full move catalogue + script table. Open when choosing a move or writing a dark script.
- `detail-3d-reconstruction/traps-and-ship-check.md` — full traps table + ship-check list. Open before final render/QA.
- `detail-3d-reconstruction/routes-detail.md` — full Route 0/A/B steps and engine API. Open when using `recon` or building by hand.
- `detail-3d-reconstruction/cast-and-place-detail.md` — mannequin dimensions + full real-place method. Open when building from primitives or fetching a place.
- `detail-3d-reconstruction/words-and-sound-detail.md` — full text/sound specs. Open when laying out text or mixing.
