# Detail — Fingerprint, Cast, Stages & Getting a Real Place (S05 3D reconstruction)

Open with `muse.read` when building colours/materials/lights, mannequins/hands, sets, or fetching a real place (OSM/terrain). Exact numbers here are authoritative; the parent file (`styles/3d-reconstruction.md`) summarises them.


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

