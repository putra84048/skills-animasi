# S05 fingerprint, cast/motion/text, and routes (full)

Open with `muse.read` when exact values, the move catalogue, Route 0 engine commands/settings, or Route A/B implementation steps are needed beyond the condensed main S05 file.

### Fingerprint

| Property | Bright clay look | Investigation look |
|---|---|---|
| Aspect / master | 1920x1080 or 1080x1920 | same |
| Internal render | 2x supersampled, averaged down (kills city-edge shimmer) | same |
| Frame rate | 30 fps, no stepping | 30 fps |
| Room / background | seamless floor and backdrop #dadad6 (never near-white) | near-black #07080a, floor #24272b (roughness .5; darker reads as a hole) |
| Clay materials | clay #f2f1ee (rough .88), clay2 #dcdbd6, clay3 #bdbcb6 (rough .9), dark #25282c (rough .45), glass #3a4048, accent blue #7fa6e6, water #a9b8c4 | props #6a6e74 / #4b4f55 / #2e3136 (rough .72), dark #0d0e10, glass #1a1f26, water #2a3540 |
| Text / ink | ink #16181b, sub #2f3438, card #f8f8f6, accent #2f6fd6, alarm red #d23b3b (alarms only) | text #e1e7e7, sub #a7aeb1, one crimson #d30007 (dots #c00014), highlighter #e6d63a, "mind" blue #3c5a86 |
| Camera | vertical FOV 32 deg (about 35 mm on a 36 mm-wide 16:9 sensor); sizes 22 to 40 deg (Motion law) | FOV 30 deg (about 38 mm) |
| 9:16 lens | keep the 16:9 FOV meaning, widen the portrait lens by 1.45x on tan(fov/2) | same |
| Ambient | hemisphere sky #ffffff, ground #b4b3ad, 0.66; room environment reflections 0.3 | hemisphere #8496ac / #050506, 0.2; environment 0.12 |
| Key light | directional #fffcf6, 2.2, from [6, 14, 8] (upper right front), soft shadow radius 6, 4096 map, bias -0.0004, normal bias 0.02 | directional #e6edf5, 1.37 + rim #a9c0e0, 1.5 from behind [-6, 7, -8]; per scene a three-point rig: key 30 to 45 deg off axis, 15 to 35 deg up, fill 25 to 50 % of key, rim 60 to 120 % of key, practicals #ffe2bd |
| Map sun (outdoor) | #fff4e6, 2.6, 24 deg elevation, from the north-west | #ffdcb4, 4.4, 22 deg (low warm raking light on dark land) |
| Ambient occlusion | GTAO radius 0.5 m, strength 1: this IS the depth | same |
| Fog | linear, start 54 m, end 264 m, colour = background (far past the frame only) | same distances, colour #07080a |
| Tone map | neutral (Khronos PBR Neutral), exposure 1 | same, then the grade below |
| Grade | none. Grain at most 0.015 (use 0.014), vignette at most 0.07, no bloom, no colour fringe, no contrast curve, no heavy DOF | contrast 1.18 around pivot 0.32, desaturate 55 %, highlight cap 0.90 with knee 0.72, shadow crush 0.035, shadow tint (-0.004, +0.001, +0.009), vignette 0.30 to 0.45 (inner 0.06, outer 0.62), grain 0.03, colour fringe 0.0035, bloom 0.14 above 0.86 |
| Depth of field | off, or very subtle on close shots only | on the look point: aperture 0.0045, max blur 0.012; blur only BEHIND the subject |
| Archive grade (photos, film) | lift 0.045, cap 0.80, desat 15 %, grain 0.02, vignette 0.25, contrast 0.95 | lift 0.055, cap 0.775, desat 25 %, grain 0.035, vignette 0.38, contrast 0.92 |
| Map palette | land #e2e1dc, water #b7c4cf, shore band #9eb0bf, roads #fafaf8, parks rgba(200,210,190,.55), borders #787c82, edge fade to #dadad6; roofs #eceae4, walls #9aa4ad; markers #d0342c | land #2a2c30, water #10161d, band #1c2731, roads #787c82, parks rgba(44,56,46,.6), edge fade to #07080a; roofs #aeb2b7, walls #2c3138; markers #d30007 |
| Fonts | Inter 600/800 (titles, tags), JetBrains Mono 400/700 (labels, credits); any similar open-licence fonts | same |
| Visibility gate | frame mean luma >= 90 (0-255), < 2 % pixels clipped at >= 250 | frame mean luma >= 45, < 35 % pixels below 16, subject mean >= 70 and 1.4x its surround, faces and hands >= 80 and sharp |
| Shot length | 4 to 8 s per narration beat | median 2.3 s; bursts of 0.6 to 0.8 s, holds 3 to 19 s |
| Cuts | hard cut, or a dip through the #dadad6 grey (0.4 s); never a cross-dissolve of two 3D scenes | 95 % hard cuts about 1 frame (0.04 s) before the word; white flash for a hit, a 5-frame glitch out of archive, black for chapters; never a dissolve |

### Cast

Every person is a faceless, jointed mannequin: no faces, hair or clothes, never downloaded. A person is told apart by **body + finish + colour**, and **the colour is the identity** for the whole film.

- **Bodies:** male 1.80 m, female 1.68 m: a CC0 rigged mannequin (a universal animation library such as Quaternius, or a CC0 character pack), recoloured. From primitives for 1.80 m: head egg 0.22 h x 0.16 w x 0.20 d; neck r 0.05 x 0.10; chest rounded box 0.36 w x 0.30 h x 0.22 d, shoulders at 1.48 m; pelvis 0.34 w x 0.18 h, hips at 0.94 m; upper arm r 0.045 x 0.29, forearm r 0.04 x 0.26; hand a 0.09 x 0.18 x 0.03 paddle with a thumb and a hinged finger block (2.5 cm thick); thigh r 0.075 x 0.44, shin r 0.055 x 0.42, foot 0.10 x 0.07 x 0.26. Joints are separate darker spheres. Female: scale 0.933, shoulders 0.32.
- **Finishes:** matte roughness 0.85 (suits bright clay); glossy porcelain roughness 0.3, clearcoat 1, coat roughness 0.12, joints #b9bdc2 on #e8ebee (best on dark: the rim draws a streak on the head); glow = emissive body 0.85 / joints 0.45, not tone mapped, lighter fresnel rim, inverted-hull outline (dark look only). Matte joints = body colour x 0.12 mixed 70 % toward #1c1e23.
- **Roles:** main #e8742a (male, glossy), suspect #c9343a, victim #e6d9c2 (female), detective #3f6fc4, witness #3fa68c (female), accomplice #8a5fb0, official #c9a43c, prisoner #cf611f, police #3c5a8a, tactical #5a6068, unknown #8a9097, extra #b9b2a6 (matte unless said). Groups share one look. A withheld person stays the grey unknown until the reveal. Crime roles only in a crime story; elsewhere they are the coach, founder, referee.
- **Posing:** 1 to 4 people carry a shot; crowds 0.95 m apart centre to centre when arms swing, 0.6 m when still, arm-out poses only at row ends. Everyone plays a motion-capture clip that fits the words (walk, idle, sit, typing, phone, talk, point, carry, pick-up), never a frozen pose; act changes crossfade (sit/stand 0.5 s, gestures 0.25, walk start/stop 0.35). Walkers move at the clip's planted-foot speed (1.0 to 1.4 m/s): 0 cm foot slide. Seated: 0.45 m seat, thighs 3 mm on it, back 1.2 cm off the backrest, soles on the floor; sit down from the standing spot, never inside the chair. Spine lean at most 25 deg; pick-ups only from about 1 m high within 45 cm. Doorways: opening radius at least shoulder half-width + 10 cm, a real hole.
- **Hands:** anything held is parented to the hand bone; wrist within 2 cm of the grip, palm facing it, fingers closed to touch (no air, no penetration), clipping at most 1 cm. Thin bars: palm centre 3 cm toward the wrist so the bar lies across the finger bases. Handles: at least 4.5 cm clear under the bar, at most 2 cm deep. Sheets and phones: palm beside the edge, thumb in front, index and middle behind. Two-hand carries: hands at the back corners, box against the belly. Hand-overs: 0.85 m apart, both hands on it on one frame, parent switches on that frame. Reach starts 0.5 s early and lifts in a 6 cm arc. Typing clips hover hands 13 to 16 cm up: bring them to 2 to 3 mm over the keys. One hold per hand; no holds during fist clips (point, punch, folded arms).

### Stages

- **The room (bright):** one floor plane, the backdrop the same #dadad6, no horizon line; the key shadow lands on the floor. Interiors are cutaways (two or three walls, camera outside) and switch the room floor off: one floor surface only.
- **The room (investigation):** near-black void with a lit set: a practical (lamp, monitor, window) in frame and a pool of light behind the subject. Sets: bedroom with screens, office, lobby, night street, a void with a desk, a pinned board with red string, a red network grid, an evidence desk.
- **Map table (both looks):** a real region 2 to 18 km across draped on real relief (1.6x), buildings standing (2x), markers resting on the ground; a map shot frames the place (radius 1 to 5 km), not the whole region.
- **Close sets:** real-size props (desk 140x75x70 cm, chair seat 46 cm, door 104x217 cm, A4 21x30 cm, phone 7x15 cm), resting 0.8 mm proud of what holds them, 1 cm inside its edge, facing what they serve, parts overlapping 2 mm (no loose bits).
- **Downloaded objects** (vehicles, aircraft, spacecraft, animals): CC0, public domain or CC-BY from sources needing no account (NASA 3D Resources, Smithsonian CC0, Poly Pizza, Quaternius, Kenney, Khronos glTF samples). Check the licence on the model's own page (no NC / ND / editorial), under 40 MB, credit in `assets/CREDITS.json`. Restyle its light and dark parts as two or three clay tones, real size, upright, contacts by raycast, never bounding boxes. Each asset is viewed alone, front and side, before use.
- **Real media:** photos from Wikimedia Commons (public domain, CC0, CC-BY, CC-BY-SA), credited on screen and in the description. Bright look: a white print frame (#fbfbfa, 14 px border, soft shadow 40 px blur, 14 px down) 520 px wide at the right third (x = width - w - 90, y = 170), or 780 px centred in the upper half in 9:16, caption Inter 800 19 px, credit mono 14 px. Investigation look: full screen edge to edge with the archive grade and a numbered credit bottom-left. Never magnify a picture more than 1.5x (Ken Burns included).
- **Scale and depth range per scene:** interiors near 0.05 to 0.1, far 60 to 120; km maps near 0.02, far 120 to 200 (in km units); metre exteriors near 1 to 2, far 12000 to 16000. Wrong ranges z-fight.
- **Period rule:** only what existed at the time (no later roads or bridges); remove land thinner than about 40 m (modern bridge decks and piers hide in coastline and elevation data).

#### Getting a real place (method, both routes)

1. **Box:** the event's coordinates, square of half-side 2 to 9 km (7.5 default), fetched 8 % larger. km around the centre: x = (lon - lon0) x 111.32 x cos(lat0), y = (lat - lat0) x 110.57; world = (x, height, -y).
2. **Elevation:** free Terrarium tiles (open AWS Terrain Tiles: SRTM, GMTED, ETOPO) `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`, zoom 13. Height m = R x 256 + G + B / 256 - 32768. Tile x = (lon + 180) / 360 x 2^z, y = (1 - asinh(tan(lat)) / pi) / 2 x 2^z. Stitch, crop, smooth about 30 m. Water flattened to its level, seabed 10 m below.
3. **Layers:** Overpass API (`https://overpass-api.de/api/interpreter`, a public mirror as fallback, 4 to 6 retries with growing waits, generic User-Agent), `[out:json][timeout:120]; <query>(south,west,north,east); out geom;` per layer: coast `natural=coastline`; water `natural=water` + `waterway=riverbank`; rivers `waterway~river|stream|canal`; roads `highway~motorway|trunk|primary|secondary|tertiary`; parks `leisure=park`, `landuse=forest`; airport `aeroway~runway|taxiway|apron|terminal|hangar`; buildings `way["building"]` (box under 2 km in city centres).
4. **Texture** 4096 px: land x (1 + 0.05 x normalised height) + north-west hillshade clamped so it never clips; rivers 14 / streams 4 px; roads 7 / 6 / 4 / 3 px by class; runways at real width with a 30 m on / 20 m off centreline; 8 % edge fade into the room colour. Bake both palettes. Keep a 512x512 int16 height grid.
5. **Terrain:** a plane of 256 to 512 segments, y = height x 1.6 (km units), smooth normals, receives shadows.
6. **Buildings:** extrude footprints; height = `height` tag, else `building:levels` x 3.2 m, else 9 m (estimates: say so in the description); x2 on map shots; walls flat-shaded, foot vertex colour 0.86 to 1.0 at the top; base sunk 3 m under the footprint's lowest ground point.
7. **Credit:** "Map data (c) OpenStreetMap contributors, ODbL; elevation: AWS Terrain Tiles (SRTM and others)".

### Motion law

- **Everything eases** (smoothstep or easeInOutCubic). A push or dolly lasts at least 2.5 s, an orbit at least 4 s, hold at least 1.5 s before and after a big move. At most 20 deg/s (8 in close-ups), at most 0.25 x subject distance per second, no speed jump over 50 % of peak within 0.2 s, one continuous move per shot. Handheld only if declared: 0.25 deg under 1.5 Hz.
- **Paths:** anything travelling follows one CatmullRom curve sampled by arc length; the drawn route line samples the same curve. Real speeds: walking 1 to 1.4 m/s, ferry about 6 m/s, airliner climb about 77 m/s, a bird 15 m/s. Aircraft pitch at most 15 deg (divide out the altitude exaggeration), bank at most 25 deg from smoothed curvature. A following camera tracks position after the subject moved, with a fixed offset, never its heading.
- **Nothing pops:** objects leave the frame, hide inside an effect, or fade with a cause. Never switch visibility on screen.
- **Shot sizes** (person: share of body; object: share of frame height; vertical FOV in deg):

| Size | Person | Object fill | FOV |
|---|---|---|---|
| EWS (establishing) | ~8 % of frame height, high angle | 0.10 | 40 |
| WS | full body ~45 % | 0.35 | 34 |
| FS | full body ~80 % | 0.55 | 32 |
| MFS | knees up | 0.68 | 30 |
| MS | waist up | 0.80 | 30 |
| MCU | chest up | 0.92 | 28 |
| CU | head and shoulders | 1.10 | 26 |
| ECU | face, a hand, a detail | 2.20 | 22 |

  Angles: eye, low (-18 deg), worm (-40), high (+30), overhead (+60), top-down (90), profile (side 90), dutch (roll 10). Default side offset 20 deg for people, 30 for objects. Headroom: top of head at least 6 % of frame height below the top edge, FS to CU.
- **Move catalogue** (defaults): static; dutch roll 10 deg; two-shot with 4 % creep; over-the-shoulder at MCU; pan 18 deg onto the subject (reveal: from 40 deg away); tilt down from 22 deg above; zoom one size (FOV only); slow zoom 15 % of FOV over 7 s; dolly zoom pulling back 1.8x; rack focus; dolly in/out one size; creep 8 % closer over 6 s; truck 1.2 m; parallax slide; push through an opening; track side-on with 6 % look room; follow / lead; steadicam with 1.5 cm bob; orbit 60 to 90 deg; arc up to 30 deg (default 24); turntable 360 deg in 34 s or more; crane up/down one size; crane reveal to EWS; boom over to top-down; flyover at 12 % of the map extent looking 38 deg down; drone rise to EWS; top-down descend whole region to 30 % with a 25 deg turn; aerial orbit 45 deg; satellite zoom straight down, start at least 3x the end height. Snap moves only across a cut on motion: whip pan 70 deg in 0.45 s, crash zoom two sizes in 0.35 s.
- **On the words:** push on the word that matters, pull out on aftermath, crane up to close a chapter, satellite zoom on "where". Every event lands on its word (word times from K3). Investigation: the cut lands 0.04 s before its word, inserts lead by 0.15 to 0.7 s, highlighter wipes lead by 0.4 s and take 0.7 s, labels unscramble in 0.4 s and finish within 0.6 s.
- **Investigation pacing:** about 16 to 18 cuts/min (median 2.3 s); cold open and montages 40 to 60/min; archive bursts ~1.2 s; dialogue ~3 s; grid or quote explanations 8 to 40 s holds. Burst then hold: 3 to 12 cuts under a second, then a 3 to 19 s hold. List items 0.6 to 0.8 s each. Keyboard stutter: three 0.65 s typing close-ups. Black and chapter cards only inside narration pauses. Never shorter than the read time.
- **Banned:** cross-dissolves between 3D scenes, linear starts, two moves with a dead stop between, a push under 2.5 s, camera inside geometry, random camera shake.

#### Investigation script structure (12 min master, about 1,770 words; scale by target words / 1,770)

| # | Beat | Words | What it does |
|---|---|---|---|
| 1 | Cold open | 95 | "It's [Month Year], [detail]." The peak moment; stakes by 0:30 |
| 2 | Inversion + list | 85 | Not who you think; three things they did |
| 3 | Title sting | 0 | 0.3 to 0.8 s cuts, black frame, 8 s title |
| 4 | Setup A | 200 | Origin, the habit; plant object 1 |
| 5 | First set piece | 205 | First time it works, step by step |
| 6 | Escalation | 170 | Bigger goal, partner; plant object 2 |
| 7 | Plant + foreshadow | 110 | Precaution; foreshadow line, flash-forward, break 4 s |
| 8 | Context hinge | 205 | Wider world; withheld identity revealed |
| 9 | Setup B | 95 | Second protagonist (rival, reporter) |
| 10 | Climax (starts ~63 %) | 245 | Reuses the cold open's words and shots |
| 11 | Hubris / the turn | 95 | The planted object decides it |
| 12 | Outcome (~83 %) | 140 | 4 to 8 word sentences, break 8 to 12 s |
| 13 | Aftermath | 65 | Past tense from here |
| 14 | Coda (last ~5 %) | 60 | Moral, dated big number, one line to the viewer |

Under 4 minutes: cold open 15 %, setup 15 %, central event 20 %, break 2 s, turn 20 %, reveal 15 %, aftermath + coda 15 %. Rules: historical present (past only in the aftermath); median sentence 12 words, none over 35, micro-beats end on a 2 to 5 word punch; a hard fact every ~8 s; first mention "[role], [name]"; at most 2 numbers per sentence, the big one last; each chapter opens with a date and a place; no hype words. Each sentence starts with one visual tag, not read aloud: `[MANNEQUIN] [PHOTO name] [DOC] [HEADLINE] [UI] [GRID] [BOARD] [PLACE+DATE] [STOCK] [ARCHIVE] [SIDEVIEW] [MAP] [QUOTE: name] [CHAPTER: title] [LIST] [BREAK Ns]`; the shot list is built from them.

### Words on screen

- **Bright clay:** black name tag (#16181b box, 3 px radius) on a 2 px leader line to an anchor dot ON the subject: title Inter 800 24 px uppercase white, subtitle JetBrains Mono 17 px #c3c8cd letter-spacing 1.5 px, box 42 px tall (64 with a subtitle), kept 40 px inside the frame, wipes in left to right in 0.3 s. Timecard bottom-left (x 64, baseline 132 px above the bottom): accent bar #2f6fd6 5 x 66 px, title Inter 800 38 px #16181b, sub mono 19 px #2f3438. Source line bottom-left mono 14 to 16 px. Minimum: labels 16 px, body 22 px, dark charcoal, never light grey.
- **Investigation:** lower third (name ~48 px light #e1e7e7 over a faint grid plate, role in mono #a7aeb1) at x 130, baseline y 690 (16:9), decodes in 0.4 s, holds 3 s; place/date tag at x 150, y 690, holds 2.8 s, rolling year allowed, carried across the cut; minimum body 28 px, labels 22 px, credits 16 px on a dark box, contrast at least 4.5:1. Never over a face, the subject or the centre third of a photo.
- **Both:** one soft neutral drop shadow only (black 0.3 to 0.5 alpha, 10 to 14 px blur, 2 to 3 px down, plus a tight 0.2 to 0.3 contact shadow); never a coloured glow behind text. Text holds at least 1.5 s after it settles, plus 0.3 s per word beyond 5. Never two tags at once.
- **Captions** (K4): Inter 800, 58 px (16:9) / 64 px (9:16), 2 to 3 words, white with a 6 px #16181b outline on bright, #e1e7e7 with the drop shadow on dark; active word in the accent (#2f6fd6 bright, #d30007 dark). 16:9 at 86 % of height; 9:16 at 62 % (above the bottom 400 px of platform buttons; top 190 px also reserved, sides 60 px).
- **Banned:** red rubber stamps, plaques or verdict marks ("CASE CLOSED", "DENIED"), any notice that the voice is synthetic, a drawn primitive faking evidence. Show the real document with a highlight.

### Sound

- Voice: calm, measured narrator. Bright: 150 to 160 wpm. Investigation: ~175 wpm inside a paragraph, 145 to 155 wpm over the whole track with breaks; 0.30 s between sentences, 0.10 to 0.25 s after commas, 0.8 s at paragraph ends.
- Bright clay: one soft bed per stretch at about -30 dB (wind, water, low drone indoors); sparse effects on the frame that shows them (impact, splash, alarm, tick); a soft whoosh on grey dips.
- Investigation: no sound effects unless the user supplies them (they read as disruptive); voice plus a dark ambient music bed ducked under the voice; music-only stretches live in the breaks (4 s after cliffhangers, 8 to 12 s after climax and outcome).
- Loudness: about -14 LUFS integrated for the mix (K5).

### Route 0: the shipped engine

This style ships with its own engine: `recon` (runtime in `engines/recon/` of the engines folder, its own skill folder in `engine-skills/recon-reconstruction/`). When `node TOOLS/engine.mjs where` finds the engines, use this route for whole videos: the cast, sets, faces, fonts and finishing passes described in this file are already built. Read `guides/engines.md` first, then the engine skill folder's SKILL.md.

```
node TOOLS/engine.mjs new recon my-video          # project from the engine's sample
node TOOLS/engine.mjs timeline my-video          # after captions.mjs: word cues for the engine
node TOOLS/engine.mjs frame my-video --t 1.5     # one still
node TOOLS/engine.mjs check my-video             # every frame drawn once, errors listed
node TOOLS/engine.mjs render my-video --audio out/mix.m4a
```

**Engine id:** `recon` (3D reconstruction: matte clay sets and faceless mannequins, name tags on leader lines,
timecards, chapter titles). Sample: `samples/recon` (a tabletop scene: kit props + one mannequin, no map or model
downloads). Runs on the host page: `engine.mjs frame / sheet / check / render`.

**project.json settings that matter**
- `theme`: leave it out for the bright clay look (light grey room, high key); `"investigation"` for the dark look
  (near-black room, glossy mannequins, crimson accent, depth of field). The same scene renders in both.
- `format`: `landscape` (1920 x 1080) or `vertical` (1080 x 1920: keep overlays in the centre column, `OV_SAFE`).
- `quality.ss`: supersampling, 2 by default; `1` renders four times fewer pixels (the sample uses 1 for drafts).
- `figures`: per role body / finish / colour (`main`, `suspect`, `witness`, ...); `brand.color`; `badge` (corner tag).
- `graphics` belongs to the user (exposure, AO, DOF, bloom): never write it from a scene.

**Read first (paths in the pack)**
1. `engine-skills/recon-reconstruction/references/engine_api.md` (shot, S.studio, overlays, figures, checks)
2. `references/props.md` (the prop kit and `place()`), `characters.md` (`figure(role)`), `camera_moves.md` (`camera(S).move`)
3. `references/quality.md`, `no_slop.md`, `failures.md`; for the dark look `investigation_shots.md`

**Scene shape:** `shot({ t0, trans, build(S) })`: `S.studio({ near, far })`, kit props put down with `place(S, prop(kind),
{ on, uv })`, people with `figure('main', { parent: S.scene, x, z, ry })` and `S.tick(t => f.act('point', { t }))`, the
camera with `camera(S).move('dollyIn', { subject, t0, dur, from, to, side: <degrees> })`, overlays with `S.over(tag(...))`.

**App-only steps in the skill docs, and what to use instead**
- `scripts/region.py`, `fetch_terrain.py`, `bake_region.py` (OpenStreetMap + AWS terrain maps) and `fetch_model.py`
  (CC0 / CC-BY models): free sources, no account, but they need internet, Python with numpy, scipy and Pillow, and the
  credits written into the description. Without them: build places from the prop kit and procedural shapes.
- `web_image`, `make_image`, `make_texture`, `make_target` (image services): use public-domain photos and footage
  frames you download yourself (list them in `setup({ images })`, credit them with `source()`), or none.
- `view_prop`, `check_preview`, `render_frames`: `engine.mjs frame --times a,b,c --scale 0.5`, `sheet`, `check`.
- `check_layout`: `node TOOLS/engine.mjs check <dir> --layout` runs the engine's own layout pass and prints its findings
  (cut-off text, overlaps, hidden faces and so on). Still look at a still of every shot.
- Sound events: `node TOOLS/engine.mjs events <dir>` writes what the scenes scheduled to `out/events.json` and a draft
  `cues.engine.json` already mapped to the built-in sounds of `mix.mjs`; review it, then use it as `cues.json`.
- Sound (`audio/events.json` from the app's event pass, `beds.json`, `scripts/sound_design.py`): the script also needs
  `sfxlib.py`, not in this folder. Write `cues.json` from your `sfx()` moments and run `mix.mjs` (`--lufs -16`).
- People are never downloaded: `figure(role)` uses the two mannequins and the CC0 clips that ship with the engine.

**What a user without any image service can and cannot do**
- Can: both looks, the full prop kit (office, home, building, things), both mannequin bodies with 131 clips, every
  overlay and the dark-look kit (board, network grid, side view, evidence desk, cards).
- Cannot (without internet for the fetch scripts): real maps, terrain or downloaded 3D models.

**Limits hit**
- `side` in camera moves is degrees; a word like `'left'` gives an empty grey frame with no error.
- `tag()` draws its leader line only with `line: true`.
- `__anims/catalog.json` (the user's own clip library) 404s: harmless, the built-in clips are catalogued from their names.

### Route A: three.js

1. `node TOOLS/new.mjs my-recon --size 1920x1080 --fps 30 --dur 60` (or `--size 1080x1920`). Script with visual tags, voice (K3), then `node TOOLS/captions.mjs my-recon --audio audio/voice.wav --script script.txt --max-words 3`.
2. **Assets first.** curl the terrain tiles and Overpass JSON into `my-recon/assets/map/`, Commons photos into `assets/photos/`, CC0 GLB models and a CC0 rigged mannequin into `assets/models/`, credits into `assets/CREDITS.json`. Load all of them in `FILM.ready` (GLTFLoader, images, `fetch('words.json')`) so frame 1 never misses a texture.
3. **Renderer** on the `film` canvas: `setPixelRatio(1)`, render into a 2x WebGLRenderTarget (4 MSAA samples) and downsample; NeutralToneMapping, exposure 1, sRGB output, PCFSoftShadowMap; RoomEnvironment via PMREM at 0.3 (bright) / 0.12 (dark).
4. **Materials:** MeshStandardMaterial clay (Fingerprint), smooth shading; `flatShading` only on extruded profiles and building walls. Glossy figures: MeshPhysicalMaterial roughness 0.3, clearcoat 1, clearcoatRoughness 0.12. Glow: emissive, `toneMapped: false`, plus a back-face hull scaled 1.02.
5. **Cast:** clone the mannequin per person with SkeletonUtils, recolour per role. Per frame: `mixer.setTime(t - shotStart)` with crossfade weights, then two-bone IK (upper arm, forearm) to the grip with a pole behind the elbow, then held props parented to the hand bone. Walkers: start + dir x clipSpeed x (t - t0).
6. **Set or map** (snippets 1 and 2); camera near/far per scene. Investigation: add the per-scene rig (SpotLight key with 2048 shadows, fill 25 to 35 %, rim 60 to 120 %, PointLight practicals #ffe2bd 1.4 with range 9 m and a visible emissive bulb, a wall wash).
7. **Post** (EffectComposer): RenderPass, GTAOPass (radius 0.5), BokehPass (dark only: aperture 0.0045, maxblur 0.012, focus on the look point), UnrealBloomPass (dark only: 0.14, radius 0.55, threshold 0.86), OutputPass, then your own ShaderPass grade with the Fingerprint numbers and grain seeded by the frame number. GTAO and Bokeh draw `scene.background` as a quad at the origin: clear it during those passes or use a background mesh.
8. **Overlays** on a 2D canvas over `film`; anchors by `v.project(camera)`, skipped when z > 1 (behind the camera).
9. **Check and ship:** `node TOOLS/preview.mjs my-recon --t 2.0` at each shot's start, middle and end (`--sheet 12` for pacing only), then `node TOOLS/mix.mjs my-recon --voice audio/voice.wav --music audio/music.mp3 --cues cues.json` (investigation: empty cues unless the user gave sounds) and `node TOOLS/render.mjs my-recon --audio out/mix.m4a`; drafts `--scale 0.5`, parts `--from/--to`.


### Route B: Blender MCP

Blender suits this style well: real IK, Child Of constraints for held props, and Cycles soft shadows and AO make mannequin scenes and the bright clay light cleaner than in a browser. Fetch map data outside Blender (curl, as in "Getting a real place"), build it inside. One job per call, name every object, save the .blend once the room exists.

1. **Scene:** 1920x1080 or 1080x1920, 30 fps. Bright: Cycles, 64 to 128 samples, denoise, max bounces 6. Investigation and drafts: EEVEE with AO distance 0.5 m and soft shadows. Colour management: "Khronos PBR Neutral" view if present (check the name in your version), else AgX (look None for bright, Medium High Contrast for dark); never Filmic High Contrast on bright (it greys the whites).
2. **World:** bright #dadad6 at strength 0.6; dark #07080a at 0.15. Room: a 40 m plane with a curved backdrop (back edge bevelled 4 m), Principled base = room colour, roughness 1 (dark floor #24272b, roughness 0.5). Interiors are cutaways with no room floor under them.
3. **Lights:** bright = Sun #fffcf6 strength 3.5, angle 8 deg, from (6, 8, 14) (Z-up) + a 4x4 m Area 6 m up at 150 W as sky fill. Dark = Spot key #e6edf5 600 to 1000 W, size 45 deg, blend 0.6, 30 to 45 deg off axis and 15 to 35 deg up; Area fill at 25 to 35 % of key; Area rim #a9c0e0 behind at 80 %; Point practicals #ffe2bd 20 to 60 W beside an emissive bulb (strength 8); a 2 m Area wall wash behind the subject.
4. **Camera:** sensor fit Vertical, sensor 20.25 mm, lens = 20.25 / (2 x tan(fov/2)) (FOV 32 deg = about 35 mm). Bright: no DOF. Dark: DOF on an empty at the subject's head, f/2.8 to 4. Bezier "Ease In and Out" on every key; check the Graph Editor for speed spikes.
5. **Materials:** Principled, Fingerprint colours, roughness 0.88, specular IOR level 0.3. Glossy mannequin: roughness 0.3, coat weight 1, coat roughness 0.12 (coat inputs were renamed in 4.0: check the name in your version). Glow: Emission 4 to 6 + Solidify (-0.015, flipped normals, back-face culling) as the outline.
6. **Mannequins:** import the CC0 rigged mannequin GLB or build from primitives (Cast) parented to an armature; apply the CC0 library clips. Hands: IK on the forearm, chain 2, target an empty at the grip, pole behind the elbow; the prop gets Child Of to the hand bone, influence keyed 0 to 1 over 2 frames at contact. Measure wrist-to-grip under 2 cm with a script.
7. **Map:** terrain from the baked 512 grid (see `details/s05-code-snippets.md`); buildings: read the Overpass JSON, create each footprint face in bmesh 3 m below ground, extrude it up height x 2 + 3 m (same height rule as Route A). 1 unit = 1 m for close maps, or 1 unit = 1 km with clip 0.02 to 200 for wide ones.
8. **Compositor:** bright = only an Ellipse Mask vignette (multiply 0.93 at corners). Dark = Hue Saturation Value saturation 0.45, RGB Curves for contrast 1.18 and a 0.9 cap, Color Balance cool shadows, Glare Bloom threshold 0.86 mix -0.85, Lens Distortion dispersion 0.01, vignette to 0.62 at the corners, 3 % noise grain.
9. **Output:** PNG sequence, burn tags and captions with the overlay page (K4), then `node TOOLS/mix.mjs my-recon --voice audio/voice.wav --music audio/music.mp3 --cues cues.json --mux out/blender.mp4` writes `out/final.mp4`.
Code for Snippet 1 (bright room), Snippet 2 (terrain/buildings), Snippet B1 (Blender room) and the Blender terrain note: `details/s05-code-snippets.md`.

### Which route when

three.js is better for word-locked cuts and long films (16 shots per minute for 10 minutes), every overlay (tags, timecards, lower thirds, boards, grids, highlighted documents), draped map shots, both looks from one codebase, and one-frame previews. Blender MCP is better for mannequin scenes with real hand contacts (IK + Child Of), seated and walking people, soft Cycles clay light and AO, and hero model shots. The honest split for a serious film: build maps, cards and the whole timeline in three.js; render the 3 to 6 hardest people scenes in Blender as clips and drop them in as footage. Pick Blender alone only for short films (under 60 s) that are mostly people.
