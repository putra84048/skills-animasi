# Detail: S05 3D reconstruction

Real events re-staged as matte clay 3D: OSM maps, free elevation relief, PD photos in white print frames, CC0/CC-BY models, faceless jointed mannequins. Two looks, one build, 16:9 (1920x1080) or 9:16 (1080x1920), 30 fps, 2x supersampled averaged down.

- **Bright clay look:** clean high-key tabletop in a seamless light-grey room; "what really happened" explainers, 3-12 min, or 40-90 s shorts. Shots 4-8 s per narration beat.
- **Investigation look:** dark cinematic investigative documentary on any topic (sport, business, history, science, crime), 1-15 min. Median shot 2.3 s; bursts 0.6-0.8 s, holds 3-19 s.

**Route choice:** three.js wins maps/overlays/word-timed cuts/long films; Blender MCP wins rigged mannequins/hand contacts/soft clay light. Serious split: maps/cards/timeline three.js, 3-6 hardest people scenes Blender clips. Blender alone only <60 s mostly-people. Full steps: Detail Files.

## Fingerprint (condensed; full table in detail file)

| Property | Bright clay | Investigation |
|---|---|---|
| Room/background | #dadad6 floor+backdrop, never near-white | #07080a, floor #24272b roughness .5 (darker reads as a hole) |
| Clay/props | clay #f2f1ee rough .88, clay2 #dcdbd6, clay3 #bdbcb6 rough .9, dark #25282c rough .45, glass #3a4048, accent blue #7fa6e6, water #a9b8c4 | props #6a6e74/#4b4f55/#2e3136 rough .72, dark #0d0e10, glass #1a1f26, water #2a3540 |
| Text/ink | ink #16181b, sub #2f3438, card #f8f8f6, accent #2f6fd6, alarm red #d23b3b (alarms only) | text #e1e7e7, sub #a7aeb1, one crimson #d30007 (dots #c00014), highlighter #e6d63a, "mind" blue #3c5a86 |
| Camera | FOV 32 deg (~35 mm on 36 mm-wide 16:9); sizes 22-40 deg | FOV 30 deg (~38 mm) |
| Ambient | hemisphere sky #ffffff / ground #b4b3ad, 0.66; env reflections 0.3 | hemisphere #8496ac/#050506, 0.2; env 0.12 |
| Key light | directional #fffcf6, 2.2, from [6,14,8], soft shadow radius 6, 4096 map, bias -0.0004, normal bias 0.02 | directional #e6edf5, 1.37 + rim #a9c0e0, 1.5 from [-6,7,-8]; per scene three-point: key 30-45 deg off axis, 15-35 deg up, fill 25-50% of key, rim 60-120%, practicals #ffe2bd |
| Map sun | #fff4e6, 2.6, 24 deg elevation from north-west | #ffdcb4, 4.4, 22 deg low warm raking on dark land |
| Depth/fog/tone | GTAO radius 0.5 m strength 1 (this IS the depth); fog linear 54-264 m colour = background; Khronos PBR Neutral, exposure 1 | same distances/colour #07080a, then grade below |
| Grade | none; grain at most 0.015 (use 0.014), vignette at most 0.07, no bloom/fringe/contrast curve/heavy DOF | contrast 1.18 pivot 0.32, desaturate 55%, highlight cap 0.90 knee 0.72, shadow crush 0.035, shadow tint (-0.004,+0.001,+0.009), vignette 0.30-0.45 (inner 0.06, outer 0.62), grain 0.03, fringe 0.0035, bloom 0.14 above 0.86 |
| DOF | off, or very subtle on close shots only | on look point: aperture 0.0045, max blur 0.012; blur only BEHIND subject |
| Archive grade | lift 0.045, cap 0.80, desat 15%, grain 0.02, vignette 0.25, contrast 0.95 | lift 0.055, cap 0.775, desat 25%, grain 0.035, vignette 0.38, contrast 0.92 |
| Map palette | land #e2e1dc, water #b7c4cf, shore #9eb0bf, roads #fafaf8, parks rgba(200,210,190,.55), borders #787c82, edge fade to #dadad6; roofs #eceae4, walls #9aa4ad; markers #d0342c | land #2a2c30, water #10161d, band #1c2731, roads #787c82, parks rgba(44,56,46,.6), edge fade to #07080a; roofs #aeb2b7, walls #2c3138; markers #d30007 |
| Fonts | Inter 600/800 titles/tags, JetBrains Mono 400/700 labels/credits (or similar open-licence) | same |
| Visibility gate | mean luma >=90/255, <2% pixels >=250 | mean luma >=45, <35% pixels <16, subject mean >=70 and 1.4x surround, faces/hands >=80 and sharp |
| Cuts | hard cut, or dip through #dadad6 grey (0.4 s); never cross-dissolve two 3D scenes | 95% hard cuts ~1 frame (0.04 s) before the word; white flash for a hit, 5-frame glitch out of archive, black for chapters; never a dissolve |

9:16 lens: keep the 16:9 FOV meaning, widen the portrait lens by 1.45x on tan(fov/2).

## Cast: colour is identity

Every person is a faceless, jointed mannequin: no faces, hair or clothes, never downloaded. A person is told apart by body + finish + colour, and the colour stays the identity for the whole film.

- **Bodies:** male 1.80 m, female 1.68 m; a CC0 rigged mannequin (e.g. Quaternius universal library / CC0 pack), recoloured. Primitive build (male): head egg 0.22x0.16x0.20 m, neck r0.05x0.10, chest rounded box 0.36x0.30x0.22 shoulders 1.48 m, pelvis 0.34x0.18 hips 0.94 m, upper arm r0.045x0.29, forearm r0.04x0.26, hand 0.09x0.18x0.03 paddle with thumb and hinged finger block (2.5 cm thick), thigh r0.075x0.44, shin r0.055x0.42, foot 0.10x0.07x0.26; joints separate darker spheres. Female: scale 0.933, shoulders 0.32.
- **Finishes:** matte roughness 0.85 (suits bright clay); glossy porcelain roughness 0.3, clearcoat 1, coat roughness 0.12, joints #b9bdc2 on #e8ebee (best on dark: rim streaks the head); glow = emissive body 0.85/joints 0.45, not tone-mapped, lighter fresnel rim, inverted-hull outline (dark only). Matte joints = body colour x0.12 mixed 70% toward #1c1e23.
- **Roles (one colour per role, groups share one look):** main #e8742a (male, glossy), suspect #c9343a, victim #e6d9c2 (female), detective #3f6fc4, witness #3fa68c (female), accomplice #8a5fb0, official #c9a43c, prisoner #cf611f, police #3c5a8a, tactical #5a6068, unknown #8a9097, extra #b9b2a6 (matte unless said). A withheld person stays grey unknown until the reveal. Crime roles only in a crime story; elsewhere they are the coach, founder, referee.
- **Posing:** 1-4/shot; crowds 0.95 m apart swinging arms, 0.6 m still, arm-out only row ends. Mocap clip fitting words (walk/idle/sit/typing/phone/talk/point/carry/pick-up), never frozen; crossfade sit/stand 0.5 s, gestures 0.25, walk 0.35. Walkers at clip planted speed 1.0-1.4 m/s, slide 0 cm. Seated: 0.45 m seat, thighs 3 mm on it, back 1.2 cm off, soles floor; sit from standing spot never inside chair. Spine ≤25 deg; pick-ups ~1 m high within 45 cm. Doorways radius ≥ shoulder half-width+10 cm, real hole.
- **Hands:** held things parented to the hand bone; wrist within 2 cm of grip, palm facing it, fingers closed to touch (no air, no penetration), clipping at most 1 cm. Thin bars: palm centre 3 cm toward wrist. Handles: at least 4.5 cm clear under bar, at most 2 cm deep. Sheets/phones: palm beside edge, thumb in front, index+middle behind. Two-hand carries: hands at back corners, box against belly. Hand-overs: 0.85 m apart, both hands on it on one frame, parent switches that frame. Reach starts 0.5 s early, lifts in 6 cm arc. Typing clips hover hands 13-16 cm up: bring to 2-3 mm over keys. One hold per hand; no holds during fist clips (point, punch, folded arms).

## Stages

- **Bright room:** one floor plane, backdrop same #dadad6, no horizon line; key shadow lands on floor. Interiors are cutaways (2-3 walls, camera outside) with room floor switched off: one floor surface only.
- **Investigation room:** near-black void, lit set with practical in frame + light pool behind subject (bedroom screens, office, lobby, night street, desk void, pinned board/red string, red network grid, evidence desk).
- **Map table (both):** real region 2-18 km across draped on real relief (1.6x), buildings standing (2x), markers resting on ground; a map shot frames the place (radius 1-5 km), not the whole region.
- **Close sets:** real-size props (desk 140x75x70 cm, chair seat 46 cm, door 104x217 cm, A4 21x30 cm, phone 7x15 cm), resting 0.8 mm proud of what holds them, 1 cm inside its edge, facing what they serve, parts overlapping 2 mm (no loose bits).
- **Downloaded objects:** CC0/PD/CC-BY no-account sources (NASA 3D, Smithsonian CC0, Poly Pizza, Quaternius, Kenney, Khronos glTF). Licence on model's own page (no NC/ND/editorial), <40 MB, credit `assets/CREDITS.json`; restyle 2-3 clay tones, real size, upright, raycast contacts never bounding boxes; view alone front+side before use.
- **Real media:** Wikimedia Commons PD/CC0/CC-BY/CC-BY-SA, credited screen+description. Bright: white print frame (#fbfbfa 14 px border, shadow 40 blur/14 down) 520 px right third (x=width-w-90, y=170) or 780 px centred upper 9:16; caption Inter 800 19 px, credit mono 14 px. Investigation: full-screen archive grade, numbered credit bottom-left. Never magnify >1.5x (Ken Burns included).
- **Depth ranges per scene:** interiors near 0.05-0.1, far 60-120; km maps near 0.02, far 120-200 (km units); metre exteriors near 1-2, far 12000-16000. Wrong ranges z-fight.
- **Period rule:** only what existed at the time (no later roads/bridges); remove land thinner than ~40 m (modern bridge decks/piers hide in coastline and elevation data).

### Getting a real place (method, both routes)

1. **Box:** event coordinates, square half-side 2-9 km (7.5 default), fetched 8% larger. km: x=(lon-lon0)x111.32xcos(lat0), y=(lat-lat0)x110.57; world=(x, height, -y).
2. **Elevation:** Terrarium tiles `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`, zoom 13. Height m = R x256 + G + B/256 - 32768. Tile x=(lon+180)/360 x2^z, y=(1-asinh(tan(lat))/pi)/2 x2^z. Stitch, crop, smooth ~30 m. Water flattened to its level, seabed 10 m below.
3. **Layers:** Overpass API `https://overpass-api.de/api/interpreter` (public mirror fallback, 4-6 retries growing waits, generic User-Agent), `[out:json][timeout:120]; <query>(south,west,north,east); out geom;` per layer: coast `natural=coastline`; water `natural=water`+`waterway=riverbank`; rivers `waterway~river|stream|canal`; roads `highway~motorway|trunk|primary|secondary|tertiary`; parks `leisure=park`, `landuse=forest`; airport `aeroway~runway|taxiway|apron|terminal|hangar`; buildings `way["building"]` (box under 2 km in city centres).
4. **Texture** 4096 px: land x(1+0.05x normalised height) + NW hillshade clamped never to clip; rivers 14/streams 4 px; roads 7/6/4/3 px by class; runways real width, 30 m on/20 m off centreline; 8% edge fade into room colour. Bake both palettes. Keep 512x512 int16 height grid.
5. **Terrain:** plane 256-512 segments, y=height x1.6 (km units), smooth normals, receives shadows.
6. **Buildings:** extrude footprints; height = `height` tag, else `building:levels` x3.2 m, else 9 m (estimates: say so in description); x2 on map shots; walls flat-shaded, foot vertex colour 0.86-1.0 at top; base sunk 3 m under footprint's lowest ground point.
7. **Credit:** "Map data (c) OpenStreetMap contributors, ODbL; elevation: AWS Terrain Tiles (SRTM and others)".

## Motion law

- **Everything eases** (smoothstep/easeInOutCubic). Push/dolly at least 2.5 s, orbit at least 4 s, hold at least 1.5 s before and after a big move. At most 20 deg/s (8 in close-ups), at most 0.25x subject distance per second, no speed jump over 50% of peak within 0.2 s, one continuous move per shot. Handheld only if declared: 0.25 deg under 1.5 Hz.
- **Paths:** anything travelling follows one CatmullRom curve sampled by arc length; the drawn route line samples the same curve. Real speeds: walking 1-1.4 m/s, ferry ~6 m/s, airliner climb ~77 m/s, bird 15 m/s. Aircraft pitch at most 15 deg (divide out altitude exaggeration), bank at most 25 deg from smoothed curvature. A following camera tracks position after the subject moved, with fixed offset, never its heading.
- **Nothing pops:** objects leave frame, hide inside an effect, or fade with a cause. Never switch visibility on screen.
- **Shot sizes** (person/object/FOV): EWS ~8%/0.10/40; WS ~45%/0.35/34; FS ~80%/0.55/32; MFS knees/0.68/30; MS waist/0.80/30; MCU chest/0.92/28; CU head+shoulders/1.10/26; ECU detail/2.20/22. Angles eye/low-18/worm-40/high+30/overhead+60/top90/profile90/dutch10. Side offset default 20 deg people, 30 objects. Headroom ≥6% frame height FS-CU. Full move catalogue: detail file.
- **On the words:** push on the word that matters, pull out on aftermath, crane up to close a chapter, satellite zoom on "where". Every event lands on its word (word times from K3). Investigation: cut lands 0.04 s before its word, inserts lead 0.15-0.7 s, highlighter wipes lead 0.4 s and take 0.7 s, labels unscramble in 0.4 s and finish within 0.6 s.
- **Investigation pacing:** ~16-18 cuts/min (median 2.3 s); cold open/montages 40-60/min; archive bursts ~1.2 s; dialogue ~3 s; grid/quote explanations 8-40 s holds. Burst then hold: 3-12 cuts under a second, then 3-19 s hold. List items 0.6-0.8 s each. Keyboard stutter: three 0.65 s typing close-ups. Black/chapter cards only inside narration pauses. Never shorter than read time.
- **Banned:** cross-dissolves between 3D scenes, linear starts, two moves with a dead stop between, a push under 2.5 s, camera inside geometry, random camera shake.

### Investigation script structure

12-min master ~1,770 words (scale target/1,770): cold open 95 ("It's [Month Year], [detail]." stakes by 0:30), inversion+list 85, title sting 0 (8 s title), setup A 200, first set piece 205, escalation 170, plant+foreshadow 110 (break 4 s), context hinge 205 (identity revealed), setup B 95, climax 245 ~63% (reuses cold-open words/shots), hubris 95, outcome 140 ~83% (break 8-12 s), aftermath 65, coda 60 last ~5%. Under 4 min: 15/15/20/2 s break/20/15/15%. Rules: historical present (past only aftermath); median sentence 12 words, none >35, micro-beats end 2-5 word punch; fact/~8 s; first mention "[role], [name]"; ≤2 numbers/sentence, big last; chapter opens date+place; no hype. Each sentence starts one visual tag not read aloud: `[MANNEQUIN] [PHOTO] [DOC] [HEADLINE] [UI] [GRID] [BOARD] [PLACE+DATE] [STOCK] [ARCHIVE] [SIDEVIEW] [MAP] [QUOTE: name] [CHAPTER] [LIST] [BREAK Ns]`; shot list built from them.

## Words on screen

- **Bright clay:** black name tag (#16181b box, 3 px radius) on 2 px leader line to anchor dot ON subject: title Inter 800 24 px uppercase white, subtitle JetBrains Mono 17 px #c3c8cd letter-spacing 1.5 px, box 42 px tall (64 with subtitle), kept 40 px inside frame, wipes in left-to-right 0.3 s. Timecard bottom-left (x64, baseline 132 px above bottom): accent bar #2f6fd6 5x66 px, title Inter 800 38 px #16181b, sub mono 19 px #2f3438. Source line bottom-left mono 14-16 px. Minimum: labels 16 px, body 22 px, dark charcoal, never light grey.
- **Investigation:** lower third (name ~48 px #e1e7e7 over faint grid plate, role mono #a7aeb1) at x130, baseline y690 (16:9), decodes 0.4 s, holds 3 s; place/date tag at x150, y690, holds 2.8 s, rolling year allowed, carried across cut; minimum body 28 px, labels 22 px, credits 16 px on dark box, contrast at least 4.5:1. Never over a face, the subject, or centre third of a photo.
- **Both:** one soft neutral drop shadow only (black 0.3-0.5 alpha, 10-14 px blur, 2-3 px down, plus tight 0.2-0.3 contact shadow); never coloured glow behind text. Text holds at least 1.5 s after it settles, plus 0.3 s per word beyond 5. Never two tags at once.
- **Captions (K4):** Inter 800, 58 px (16:9)/64 px (9:16), 2-3 words, white with 6 px #16181b outline on bright, #e1e7e7 with drop shadow on dark; active word in accent (#2f6fd6 bright, #d30007 dark). 16:9 at 86% of height; 9:16 at 62% (above bottom 400 px platform buttons; top 190 px also reserved, sides 60 px).
- **Banned:** red rubber stamps/plaques/verdict marks ("CASE CLOSED", "DENIED"), any notice voice is synthetic, drawn primitive faking evidence. Show the real document with a highlight.

## Sound

Calm measured narrator. Bright 150-160 wpm; investigation ~175 in-paragraph, 145-155 whole track; gaps 0.30 s sentences, 0.10-0.25 commas, 0.8 paragraph ends. Bright: soft bed ~-30 dB/stretch, sparse effects on showing frame, whoosh on grey dips. Investigation: no SFX unless user supplies; voice + dark ambient ducked; music breaks 4 s cliffhangers, 8-12 s climax/outcome. Mix ~-14 LUFS (K5); Route 0 draft in detail uses `mix.mjs --lufs -16` — keep contexts separate.

## Routes (summary)

- **Route 0 shipped engine `recon`** (`engines/recon/`, skill `engine-skills/recon-reconstruction/`): if `node TOOLS/engine.mjs where` finds the engines, use it for whole videos. Read `guides/engines.md` then that SKILL.md. `project.json`: omit `theme` bright / `"theme":"investigation"` dark (same scene both); `format` landscape/vertical (`OV_SAFE`); `quality.ss` 2 default (1 draft); `figures` per-role, `brand.color`, `badge`; `graphics` is user's — never write from a scene. Without internet fetch scripts: no real maps/terrain/models; prop-kit/procedural places + downloaded PD photos instead. Commands, read-first paths, substitutes, limits (`side` degrees — `'left'` = empty grey frame; `tag()` leader only `line:true`; `__anims/catalog.json` 404 harmless): detail file.
- **Route A three.js:** assets first loaded in `FILM.ready`; 2x RT (4 MSAA) downsampled, Neutral exposure 1, sRGB, PCFSoft, RoomEnvironment 0.3/0.12; clay MeshStandardMaterial (flat only extruded/buildings), glossy MeshPhysicalMaterial, glow emissive + hull 1.02; clone mannequin (SkeletonUtils), `mixer.setTime`, two-bone IK to grip, props parented to hand bone; post Render/GTAO/Bokeh(dark)/Bloom(dark)/Output/grade ShaderPass, grain seeded by frame (clear background during GTAO/Bokeh passes or bg mesh); overlays 2D canvas `v.project`, skip z>1; preview shot start/middle/end, mix, render. Steps + code: detail files.
- **Route B Blender MCP:** one job/call, name objects, save .blend after room; fetch maps outside, build inside. Bright Cycles 64-128 denoise bounces 6; dark/drafts EEVEE AO 0.5 m; Khronos Neutral if present else AgX (None bright, Medium High Contrast dark; never Filmic High Contrast bright). Sun #fffcf6 3.5 angle 8 deg (6,8,14) Z-up + Area 150 W; dark Spot 600-1000 W + fill/rim/practicals per Fingerprint. Camera vertical 20.25 mm sensor, lens=20.25/(2xtan(fov/2)); dark DOF f/2.8-4 empty at head; Bezier Ease In/Out. Hands IK chain 2, pole behind elbow, Child Of keyed 0-1/2 frames. Terrain 511x511 from baked 512 grid; buildings h x2+3 m. Compositor/output/code: detail files.

## Ship check (condensed; full list in detail file)

Places from coordinates, period layers, OSM/terrain credit screen+description; licences CC0/PD/CC-BY/CC-BY-SA author+URL, no people downloaded; bright luma >=90 <2% >=250 vignette <=0.07 grain <=0.015 no bloom; dark shot start/mid/end luma >=45 <35% <16 subject >=70 1.4x surround, written key/fill/rim/practical, DOF never subject; no coplanar <1 cm, no flicker 6 frames at transitions/fast moves; no body-through-solid 0.1 s samples, nobody hidden/headless; props wrist <=2 cm clip <=1 cm, 3 stills 0.3 s apart; walk slide 0, soles floor, nobody frozen acting; camera eased pushes >=2.5 s <20 deg/s (8 close); tags never cover subject, inside safe areas, never two in one place, held >=1.5 s, no scramble at cut/glow; dark cuts <=0.05 s before word, black/chapter only in gaps, ~16/min; no stamps/plaques/voice notice/unsupplied SFX; mix ~-14 LUFS, right size/fps, encoded frames match previews.

## Detail Files

- `details/s05-fingerprint-and-routes.md` — full Fingerprint, Cast/Stages/Motion/Script/Words/Sound, Route 0/A/B steps, Which-route-when. Open with `muse.read` when exact values, move catalogue, or route steps beyond summaries are needed.
- `details/s05-code-snippets.md` — Snippet 1 bright room/light, Snippet 2 terrain+buildings, Snippet B1 Blender room/light, and Blender terrain note, verbatim. Open with `muse.read` when implementing either route.
- `details/s05-shot-cards.md` — shot cards P17 bright full reconstruction, P18 dark investigation, P19 mountain-pass flyover, P20 seated-caller desk, P21 tabletop photo evidence, P22 vertical dark route map, verbatim prompts with settings/checks. Open with `muse.read` when starting a matching job; replace bracketed slots.
- `details/s05-traps-and-ship-check.md` — Known traps table (failure -> fix) and full Ship check list, verbatim. Open with `muse.read` before rendering, when a failure matches a trap, and before delivery.
