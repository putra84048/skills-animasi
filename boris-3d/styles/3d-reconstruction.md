# S05. 3D reconstruction (bright clay tabletop and dark investigation)

Real events re-staged as matte clay 3D: real OSM maps, free elevation relief, public-domain photos in white print frames, CC0/CC-BY models, faceless jointed mannequins for every person. **Bright clay:** high-key tabletop in a seamless grey room (3–12 min, or 40–90 s shorts). **Investigation:** dark cinematic documentary on any topic, 1–15 min. Both 16:9 (1920x1080) or 9:16 (1080x1920), 30 fps, 2x supersampled averaged down.

**Best route:** either. three.js wins on maps, overlays, word-timed cuts and long films; Blender MCP wins on rigged mannequins, hand contacts and soft clay light. When the shipped `recon` engine is found, use it for whole videos (Route 0 below). Full fingerprint, cast, stages, motion, route steps and code: Detail Files.

## Fingerprint

| Property | Bright clay look | Investigation look |
|---|---|---|
| Room / background | seamless floor and backdrop #dadad6 (never near-white) | near-black #07080a, floor #24272b (roughness .5; darker reads as a hole) |
| Clay / props | clay #f2f1ee (rough .88), clay2 #dcdbd6, clay3 #bdbcb6 (rough .9), dark #25282c (rough .45), glass #3a4048, accent blue #7fa6e6, water #a9b8c4 | props #6a6e74 / #4b4f55 / #2e3136 (rough .72), dark #0d0e10, glass #1a1f26, water #2a3540 |
| Text / ink | ink #16181b, sub #2f3438, card #f8f8f6, accent #2f6fd6, alarm red #d23b3b (alarms only) | text #e1e7e7, sub #a7aeb1, one crimson #d30007 (dots #c00014), highlighter #e6d63a, "mind" blue #3c5a86 |
| Camera | vertical FOV 32 deg (about 35 mm on a 36 mm-wide 16:9 sensor); sizes 22 to 40 deg (Motion law) | FOV 30 deg (about 38 mm) |
| 9:16 lens | keep the 16:9 FOV meaning, widen the portrait lens by 1.45x on tan(fov/2) | same |
| Ambient / key / map sun | hemi #fff/#b4b3ad 0.66, env 0.3; key dir #fffcf6 2.2 from [6,14,8], shadow r6/4096/bias -0.0004/normal 0.02; map sun #fff4e6 2.6, 24° NW | hemi #8496ac/#050506 0.2, env 0.12; key #e6edf5 1.37 + rim #a9c0e0 1.5 behind; three-point rig key 30–45° off/15–35° up, fill 25–50%, rim 60–120%, practicals #ffe2bd; map sun #ffdcb4 4.4, 22° |
| Ambient occlusion | GTAO radius 0.5 m, strength 1: this IS the depth | same |
| Fog | linear, start 54 m, end 264 m, colour = background (far past the frame only) | same distances, colour #07080a |
| Tone map / grade | neutral (Khronos PBR Neutral), exposure 1. No grade; grain 0.014, vignette ≤0.07, no bloom/fringe/contrast curve/heavy DOF | same, then contrast 1.18 pivot 0.32, desat 55 %, highlight cap 0.90 knee 0.72, shadow crush 0.035 tint (-0.004,+0.001,+0.009), vignette 0.30–0.45, grain 0.03, fringe 0.0035, bloom 0.14 >0.86 |
| Depth of field | off, or very subtle on close shots only | on the look point: aperture 0.0045, max blur 0.012; blur only BEHIND the subject |
| Map palette | land #e2e1dc, water #b7c4cf, shore band #9eb0bf, roads #fafaf8, parks rgba(200,210,190,.55), borders #787c82, edge fade to #dadad6; roofs #eceae4, walls #9aa4ad; markers #d0342c | land #2a2c30, water #10161d, band #1c2731, roads #787c82, parks rgba(44,56,46,.6), edge fade to #07080a; roofs #aeb2b7, walls #2c3138; markers #d30007 |
| Fonts | Inter 600/800 (titles, tags), JetBrains Mono 400/700 (labels, credits); any similar open-licence fonts | same |
| Visibility gate | frame mean luma >= 90 (0-255), < 2 % pixels clipped at >= 250 | frame mean luma >= 45, < 35 % pixels below 16, subject mean >= 70 and 1.4x its surround, faces and hands >= 80 and sharp |
| Shot length | 4 to 8 s per narration beat | median 2.3 s; bursts of 0.6 to 0.8 s, holds 3 to 19 s |
| Cuts | hard cut, or a dip through the #dadad6 grey (0.4 s); never a cross-dissolve of two 3D scenes | 95 % hard cuts about 1 frame (0.04 s) before the word; white flash for a hit, a 5-frame glitch out of archive, black for chapters; never a dissolve |

Archive grade (bright/dark lift, cap, desat, grain, vignette, contrast numbers): Detail Files → fingerprint, cast & stages.

## Cast

Every person is a faceless, jointed mannequin: no faces, hair or clothes, never downloaded. A person is told apart by **body + finish + colour**, and **the colour is the identity** for the whole film.

- **Bodies:** male 1.80 m, female 1.68 m: a CC0 rigged mannequin (a universal animation library such as Quaternius, or a CC0 character pack), recoloured. Primitive build dimensions (head egg, chest, pelvis, limbs, paddle hands), female scale 0.32 shoulders / 0.933: Detail Files → fingerprint, cast & stages.
- **Finishes:** matte roughness 0.85 (suits bright clay); glossy porcelain roughness 0.3, clearcoat 1, coat roughness 0.12, joints #b9bdc2 on #e8ebee (best on dark: the rim draws a streak on the head); glow = emissive body 0.85 / joints 0.45, not tone mapped, lighter fresnel rim, inverted-hull outline (dark look only). Matte joints = body colour x 0.12 mixed 70 % toward #1c1e23.
- **Roles:** main #e8742a (male, glossy), suspect #c9343a, victim #e6d9c2 (female), detective #3f6fc4, witness #3fa68c (female), accomplice #8a5fb0, official #c9a43c, prisoner #cf611f, police #3c5a8a, tactical #5a6068, unknown #8a9097, extra #b9b2a6 (matte unless said). Groups share one look. A withheld person stays the grey unknown until the reveal. Crime roles only in a crime story; elsewhere they are the coach, founder, referee.
- **Posing:** 1 to 4 people per shot; crowds 0.95 m apart when arms swing, 0.6 m when still. Everyone plays a fitting motion-capture clip, never a frozen pose; crossfades sit/stand 0.5 s, gestures 0.25, walk start/stop 0.35. Walkers at clip foot speed 1.0 to 1.4 m/s, 0 cm slide. Seated: 0.45 m seat, thighs 3 mm on it, back 1.2 cm off backrest, soles on floor. Spine lean at most 25 deg; pick-ups from about 1 m within 45 cm. Doorways: radius at least shoulder half-width + 10 cm, a real hole. Full posing/hand rules: Detail Files → fingerprint, cast & stages.
- **Hands:** anything held is parented to the hand bone; wrist within 2 cm of the grip, palm facing it, fingers closed to touch (no air, no penetration), clipping at most 1 cm. Thin bars, handles, sheets/phones, two-hand carries, hand-overs, reach arcs, typing hover fix (bring to 2 to 3 mm over keys): Detail Files → fingerprint, cast & stages.

## Stages

- **Bright room:** one floor, backdrop #dadad6, no horizon; interiors are cutaways (camera outside, room floor off, one floor only). **Investigation room:** near-black void with lit set — practical in frame, light pool behind subject (bedroom/office/lobby/night street/desk void/board/grid/evidence desk). **Map table:** real region 2–18 km on relief 1.6x, buildings 2x, markers on ground; shot frames place radius 1–5 km. **Close sets:** real-size props (desk 140x75x70, seat 46 cm, door 104x217, A4, phone 7x15 cm), 0.8 mm proud, 1 cm inside edge, 2 mm overlaps.
- **Downloaded objects:** CC0/PD/CC-BY only, no account needed (NASA, Smithsonian CC0, Poly Pizza, Quaternius, Kenney, Khronos samples), licence checked on the model's page (no NC/ND/editorial), under 40 MB, credit in `assets/CREDITS.json`; restyle as 2 to 3 clay tones, real size, upright, raycast contacts never bounding boxes; view each alone front/side first.
- **Real media:** Wikimedia Commons PD/CC0/CC-BY/CC-BY-SA, credited on screen and in description. Bright: white print frame (#fbfbfa, 14 px border) 520 px at right third, or 780 px centred upper half in 9:16. Investigation: full screen with archive grade, numbered credit bottom-left. Never magnify over 1.5x.
- **Scale and depth range per scene:** interiors near 0.05 to 0.1, far 60 to 120; km maps near 0.02, far 120 to 200 (in km units); metre exteriors near 1 to 2, far 12000 to 16000. Wrong ranges z-fight.
- **Period rule:** only what existed at the time (no later roads or bridges); remove land thinner than about 40 m (modern bridge decks and piers hide in coastline and elevation data).

**Getting a real place (summary):** half-side 2 to 9 km (7.5 default), fetched 8 % larger; Terrarium tiles zoom 13 (height = R x 256 + G + B/256 - 32768), smoothed ~30 m; Overpass layers with retries; 4096 px texture (roads 7/6/4/3 px, 8 % edge fade) + 512 int16 height grid; terrain x1.6; buildings from `height` / `building:levels` x3.2 / 9 m, x2 on maps, sunk 3 m. Credit: "Map data (c) OpenStreetMap contributors, ODbL; elevation: AWS Terrain Tiles (SRTM and others)". Full maths/queries: Detail Files → fingerprint, cast & stages.

## Motion law

- **Everything eases** (smoothstep or easeInOutCubic). A push or dolly lasts at least 2.5 s, an orbit at least 4 s, hold at least 1.5 s before and after a big move. At most 20 deg/s (8 in close-ups), at most 0.25 x subject distance per second, no speed jump over 50 % of peak within 0.2 s, one continuous move per shot. Handheld only if declared: 0.25 deg under 1.5 Hz.
- **Paths:** anything travelling follows one CatmullRom curve sampled by arc length; the drawn route line samples the same curve. Real speeds: walking 1 to 1.4 m/s, ferry about 6 m/s, airliner climb about 77 m/s, a bird 15 m/s. Aircraft pitch at most 15 deg (divide out the altitude exaggeration), bank at most 25 deg from smoothed curvature. A following camera tracks position after the subject moved, with a fixed offset, never its heading.
- **Nothing pops:** objects leave the frame, hide inside an effect, or fade with a cause. Never switch visibility on screen.
- **Shot sizes** (person share / object fill / FOV deg): EWS ~8%/0.10/40, WS ~45%/0.35/34, FS ~80%/0.55/32, MFS knees/0.68/30, MS waist/0.80/30, MCU chest/0.92/28, CU head+shoulders/1.10/26, ECU face/hand/detail/2.20/22. Angles eye/low -18/worm -40/high +30/overhead +60/top-down 90/profile 90/dutch roll 10; side offset default 20 deg people, 30 objects; headroom ≥6% frame height FS–CU.
- **Move catalogue:** static, dutch 10 deg, two-shot 4 % creep, over-shoulder MCU, pan 18 deg (reveal from 40 deg), tilt down from 22 deg above, zoom one size, slow zoom 15 % FOV/7 s, dolly zoom back 1.8x, rack focus, dolly in/out one size, creep 8 %/6 s, truck 1.2 m, parallax, push through opening, track side-on 6 % look room, follow/lead, steadicam 1.5 cm bob, orbit 60 to 90 deg, arc to 30 deg (default 24), turntable 360 deg/34 s+, crane one size, crane reveal to EWS, boom to top-down, flyover 12 % extent at 38 deg down, drone rise to EWS, top-down descend to 30 % with 25 deg turn, aerial orbit 45 deg, satellite zoom down from 3x end height. Snap only across a cut on motion: whip pan 70 deg/0.45 s, crash zoom two sizes/0.35 s. Full defaults: Detail Files → motion, words & sound.
- **On the words:** push on the key word, pull out on aftermath, crane up to close a chapter, satellite zoom on "where"; every event lands on its word (K3 times). Investigation cut 0.04 s before its word; inserts lead 0.15–0.7 s; highlighter lead 0.4 s/take 0.7 s; labels unscramble 0.4 s, done within 0.6 s.
- **Investigation pacing:** ~16–18 cuts/min (median 2.3 s); cold open/montages 40–60/min; archive bursts ~1.2 s; dialogue ~3 s; grid/quote holds 8–40 s. Burst then hold (3–12 cuts <1 s, then 3–19 s hold); list items 0.6–0.8 s; keyboard stutter three 0.65 s typing CUs; black/chapter cards only in narration pauses; never shorter than read time.
- **Banned:** cross-dissolves between 3D scenes, linear starts, two moves with a dead stop between, a push under 2.5 s, camera inside geometry, random camera shake.

**Investigation script (summary):** 12 min master ~1,770 words (scale by target/1,770): cold open 95, inversion+list 85, title sting 0, Setup A 200, first set piece 205, escalation 170, plant+foreshadow 110, context hinge 205, Setup B 95, climax from ~63 % 245 (reuses cold-open words/shots), hubris/turn 95, outcome ~83 % 140, aftermath 65, coda last ~5 % 60. Under 4 min: cold open 15 %, setup 15 %, central event 20 %, break 2 s, turn 20 %, reveal 15 %, aftermath+coda 15 %. Historical present (past only in aftermath); median sentence 12 words, none over 35, micro-beats end on a 2 to 5 word punch; hard fact every ~8 s; first mention "[role], [name]"; at most 2 numbers per sentence, big one last; each chapter opens with date and place; no hype words. Each sentence starts with one visual tag, not read aloud: `[MANNEQUIN] [PHOTO name] [DOC] [HEADLINE] [UI] [GRID] [BOARD] [PLACE+DATE] [STOCK] [ARCHIVE] [SIDEVIEW] [MAP] [QUOTE: name] [CHAPTER: title] [LIST] [BREAK Ns]`; the shot list is built from them. Full beat table: Detail Files → motion, words & sound.

## Words on screen

- **Bright clay:** black name tag (#16181b, 3 px radius) on 2 px leader to a dot ON subject: title Inter 800 24 px uppercase white, subtitle mono 17 px #c3c8cd, box 42 px (64 with subtitle), 40 px inside frame, wipe L→R 0.3 s. Timecard bottom-left: #2f6fd6 bar 5 x 66 px, title Inter 800 38 px, sub mono 19 px. Minimum labels 16 px, body 22 px, dark charcoal never light grey.
- **Investigation:** lower third (name ~48 px #e1e7e7 on faint grid plate, role mono #a7aeb1) x130 baseline y690, decodes 0.4 s holds 3 s; place/date tag x150 y690 holds 2.8 s carried across cut; min body 28 px, labels 22 px, credits 16 px, contrast ≥4.5:1; never over face/subject/centre third of photo.
- **Both:** one soft neutral drop shadow only (black 0.3–0.5, blur 10–14 px, down 2–3 px + tight contact 0.2–0.3); never coloured glow behind text. Hold ≥1.5 s after settling (+0.3 s/word over 5). Never two tags at once.
- **Captions (K4):** Inter 800, 58 px (16:9)/64 px (9:16), 2–3 words; white + 6 px #16181b outline on bright, #e1e7e7 + drop shadow on dark; active word accent (#2f6fd6/#d30007). 16:9 at 86% height; 9:16 at 62% (top 190 px, bottom 400 px, sides 60 px reserved).
- **Banned:** red rubber stamps, plaques or verdict marks ("CASE CLOSED", "DENIED"), any notice that the voice is synthetic, a drawn primitive faking evidence. Show the real document with a highlight.

## Sound

- Voice: calm narrator. Bright 150–160 wpm; investigation ~175 wpm in-paragraph, 145–155 wpm whole track; pauses 0.30 s sentences, 0.10–0.25 s commas, 0.8 s paragraphs. Bright: soft bed ~-30 dB, sparse on-frame effects, whoosh on grey dips. Investigation: no effects unless user supplies them; voice + dark music bed ducked, music-only in breaks (4 s cliffhangers, 8–12 s climax/outcome). Mix ~-14 LUFS (K5).

## Routes

**Route 0 — shipped `recon` engine (preferred for whole videos when found).** Runtime `engines/recon/`, skill folder `engine-skills/recon-reconstruction/`. When `node TOOLS/engine.mjs where` finds the engines, use it: cast, sets, faces, fonts and finishing passes are built. Read `guides/engines.md` first, then that SKILL.md. Commands: `new recon <video>`, `timeline <video>`, `frame <video> --t <s>`, `check <video>`, `render <video> --audio out/mix.m4a`. Sample `samples/recon`. `project.json`: `theme` omitted = bright, `"investigation"` = dark (same scene both); `format` landscape/vertical (`OV_SAFE`); `quality.ss` 2 default (1 drafts); `figures`/`brand.color`/`badge`; `graphics` is the user's — never write it from a scene. Scene shape `shot({ t0, trans, build(S) })`. App-only substitutes, read-first paths, can/cannot, limits (`side` is degrees; `tag()` needs `line: true`): Detail Files → routes & snippets.

**Route A — three.js (hand-built).** `new.mjs` project (1920x1080 or 1080x1920, 30 fps), visual-tag script + voice (K3), `captions.mjs --max-words 3`; assets first into `assets/map|photos|models/` + `CREDITS.json`, all loaded in `FILM.ready`; renderer `setPixelRatio(1)` into 2x MSAA target averaged down, NeutralToneMapping, RoomEnvironment PMREM (0.3 bright / 0.12 dark); clay/glossy/glow materials; SkeletonUtils cast with mixer + two-bone IK + hand parenting; set/map; post RenderPass → GTAO (0.5) → Bokeh/bloom (dark only) → OutputPass → own grade (grain seeded by frame; clear background during GTAO/Bokeh); 2D overlays by `v.project(camera)`, skip z > 1; check with `preview.mjs` per shot, then `mix.mjs` + `render.mjs`. Steps, commands and Snippets 1–2: Detail Files → routes & snippets.

**Route B — Blender MCP.** Best for IK/Child Of hand contacts, seated/walking people, soft Cycles clay light. Fetch maps outside Blender, build inside, one job per call. 1920x1080/1080x1920 at 30 fps; bright Cycles 64 to 128 samples (never Filmic High Contrast), dark/drafts EEVEE AO 0.5 m; Z-up lights equivalent to three.js ([6,14,8] → (6,8,14)); vertical-fit camera sensor 20.25 mm; forearm IK + Child Of props; bmesh buildings; compositor grades; PNG sequence + overlay burn + `mix.mjs --mux`. Steps and Snippet B1: Detail Files → routes & snippets.

**Which route when:** three.js for word-locked/long films, overlays, maps, both looks, previews; Blender for hand contacts, seated/walking, Cycles softness, hero models. Serious film: timeline/maps in three.js, hardest 3–6 people scenes in Blender dropped in. Blender alone only <60 s mostly-people films.

## Shot cards

Worked prompt cards P17 (bright clay full reconstruction, 75 s), P18 (dark investigation documentary, 3 min), P19 (mountain-pass terrain flyover, 8 s), P20 (seated-caller desk diorama, 6 s), P21 (tabletop photo evidence beat, 7 s), P22 (vertical dark route map, 10 s) — settings, scene/motion/words/sound/checks text ready to adapt: Detail Files → shot cards. Open the matching card when a request has that shape; the rules above still govern.

## Ship check

- [ ] Real places from coordinates, period layers, OSM/terrain credit on screen + description; every model/photo licence CC0/PD/CC-BY/CC-BY-SA with author/URL; no people downloaded. Bright luma ≥90, <2% ≥250, vignette ≤0.07, grain ≤0.015, no bloom. Investigation per shot ≥45 mean, <35% <16, subject ≥70 and 1.4x surround; written key/fill/rim/practical; DOF never on subject.
- [ ] No coplanar surfaces <1 cm apart; no flicker in 6 consecutive frames at transitions/fast moves; no body through body/solid in any 0.1 s sample, nobody hidden/headless. Held props: wrist ≤2 cm from grip, clipping ≤1 cm, 3 stills 0.3 s apart at contact; feet slide 0 cm, seated soles on floor, nobody frozen while narrated acting.
- [ ] Every camera move eased, pushes >= 2.5 s, < 20 deg/s (8 in close-ups), no stop-start. No tag/card covers a subject; tags 40 px inside the frame (9:16: inside 190 px top, 400 px bottom, 60 px sides); never two tags in one place.
- [ ] Every text held >= 1.5 s after it settles; no scramble unresolved at a cut; no coloured glow on text. Investigation: cuts within 0.05 s before their word; black/chapter cards only inside narration gaps; about 16 shots per minute.
- [ ] No red stamps or verdict plaques, no synthetic-voice notice; investigation mix has no effects the user did not supply. Mix about -14 LUFS; final file right size/fps; frames pulled from the encoded file match the previews.

Known traps with fixes: Detail Files → traps & ship check. Open it when a still looks wrong.

## Detail Files

- `~/workspace/custom-skills/boris-3d/detail/detail-s05-fingerprint-cast-stages.md` — full fingerprint (incl. archive grade), cast dimensions/hand rules, stages, full real-place method. Open with `muse.read` when building colours/lights, mannequins/hands, sets, or fetching a place.
- `~/workspace/custom-skills/boris-3d/detail/detail-s05-motion-words-sound.md` — full motion law/catalogue, 14-beat script table, words/sound specs. Open with `muse.read` when planning shots, writing investigation scripts, drawing text, or mixing.
- `~/workspace/custom-skills/boris-3d/detail/detail-s05-routes-and-snippets.md` — `recon` engine, three.js steps + Snippets 1–2, Blender steps + Snippet B1. Open with `muse.read` when building/rendering in any route.
- `~/workspace/custom-skills/boris-3d/detail/detail-s05-shot-cards.md` — cards P17–P22 full prompts. Open with `muse.read` when a request matches a card.
- `~/workspace/custom-skills/boris-3d/detail/detail-s05-traps-and-shipcheck.md` — traps table + full ship check. Open with `muse.read` before final render or when a still fails.
