# S12 PS1 shorts — Fingerprint, Cast, Stages (detail)

Full detail for `s12-ps1-shorts.md`. Open with `muse.read` when exact values are needed while building.

### Fingerprint

| Property | Value |
|---|---|
| Aspect | 9:16 only |
| Master resolution | 1080 x 1920 (x2) or 2160 x 3840 (x4) |
| Internal render | 540 x 960, vertex snap step 1.5 internal px (grid of 180 x 320 cells); a chunkier variant is 360 x 640 with snap 1 (x3 to 1080) |
| Upscale | Nearest neighbour, whole-number factor only. Draft and phone copies also scale with nearest |
| Frame rate | 30 fps, every frame rendered; motion is smooth, the wobble comes from the snap |
| Vertex snap | Clip-space XY rounded to the snap grid each frame |
| Affine warp | Screen-linear UV mix: props 0.7, floors, walls and ceilings 0.35 to 0.4; sky domes 0. Subdivide every face to max edge 0.5 m (0.35 m on hero floors) |
| Lighting model | Per-vertex (Gouraud) with half-Lambert wrap 0.35; at most 8 point + 2 directional lights per frame (the 8 nearest the camera) |
| Colour depth | 5 bits per channel (32 levels), 4 x 4 Bayer ordered dither at strength 0.5 (night 0.55) |
| Textures | Painted by code at 16 to 128 px, about 64 texels per metre (small macro props 256 to 512 texels/m), posterised to 5 bits, nearest filter, no mipmaps, binary alpha |
| Post per look | day: bloom 0.22 above 0.86 (knee 0.1), vignette 0.16, grain 0.012, contrast 1.06, saturation 1.12, highlight shoulder 0.8. interior: bloom 0.28 above 0.82, vignette 0.20, grain 0.012, saturation 1.10, exposure 1.02. night: bloom 0.45 above 0.70, vignette 0.25, grain 0.015, contrast 1.08. void: bloom 0.35 above 0.78, vignette 0.12, grain 0.01, saturation 1.15. Bloom at quarter resolution. Hard limits: bloom 0.3 or less on day/interior, vignette 0.2 or less, grain 0.015 or less |
| Light rig, bright office | ambient `#4e4a44`, hemisphere sky `#9a968e` / ground `#5a4c3c`, near-white key `#fff0d8` 0.62 from high front-left, ceiling troffer point `#fff4e4` 0.85 range 6.5 m, cool screen point `#a8c8ff` 0.7 range 1.8 m (two-temperature rule) |
| Light rig, concept void | ambient `#2a2a30`, hemisphere `#8a8a9a` / `#2a2a30`, white key 0.8 from front-top-left, cool rim `#c8d8ff` 0.35 from right |
| Key light colour | Saturation under 0.15; the colour of a set comes from ambient, fog, emissives and the grade, never from tinted keys |
| Fog | Per-vertex linear; background colour = fog colour always. Bright office `#e0d8c8` from 6 to 16 m; void black from 30 to 60 m |
| Shadows | No shadow maps. Soft blob shadow decal under every grounded object (flat core 35% or more), plus vertex-colour darkening at floor contact |
| Palette | caption yellow `#ffe52a`, big-number green `#6aff3a`, impact pink `#ff3a8a`, callout leader `#ffe14a`, outline black `#101010`; sets saturated primaries with near-white highlights, no crushed blacks |
| Fonts | Captions: bold Arial-style sans (Arimo Bold or Liberation Sans Bold, open licence). Big numbers: a 900-weight black sans (Archivo Black or similar). Diegetic screens and HUD: VT323 (16 / 20 / 24 / 32 px internal), Silkscreen (8 / 16), Press Start 2P (titles 8 / 16). All drawn at internal resolution with alpha thresholded, so glyphs are hard pixels |
| Camera | Vertical FOV 45 deg default (29 mm on a 24 mm-tall sensor), 40 deg for close-ups (33 mm), 50 deg for voids (25.7 mm). Elevation 5 deg. Eye height 1.6 m standing, 1.2 m seated. Face close-up about 0.55 m at 40 deg; full body about 3.2 m at 45 deg. Clearance 12 cm from any surface (3 cm on macro with near plane 0.01) |
| Subject fill | ECU 100%, CU 90%, MCU and MS 85%, full shot 82%, insert 80%, wide 50% of the limiting frame dimension; never under 25% |
| Shot length | 1.0 to 3.5 s, median 2.3 s, mean 2.8 s; punch words 0.4 to 1.0 s; about 13 shots (6 to 20) in a 34 s short |
| Cuts | Hard cuts landing 0.05 s before the anchor word. No fades in or out, no black dips. Match-dissolve 0.35 s only when the SAME framing changes state. White flash 0.4 strength, 2 to 3 frames, only on impacts. Same-set cuts change angle by 20 deg or more, or distance by 0.6 m or more |

### Cast

- Proportions (50th percentile, metres): stature 1.75 (women 1.63), eye 1.63, shoulder 1.44, elbow 1.08, hip joint 0.92, knee 0.50, seated eye 1.20, shoulder breadth 0.42, head 0.23, upper arm 0.30, forearm 0.26, hand 0.19, thigh 0.44, shin 0.42.
- One recurring everyman protagonist of your own design, in a costume that contrasts with every set wall (a jacket colour that matches the wallpaper makes him read as two different people). Extras get role costumes that read at 540 px: white coat, orange jumpsuit, hi-vis vest, pilot epaulettes.
- Build A (primitives, recommended): jointed low-poly body from tapered, 45 deg chamfered prism blocks (pelvis, belly, V-shaped chest), not plain boxes; flat textured fronts for clothing (seams, pockets, belt, laces painted in the 64 texel/m texture). Head: a shaped low-poly skull (jaw, chin, brow ridge, cheekbones) with ONE continuous wrap texture (512 x 256, face centred at u = 0.5) holding skin shading, hair region, and a dynamic layer for eyes, brows and mouth. Hair: a shell with a ragged hairline that hugs the skull, ending above the ears and above the eyebrows.
- Faces: 12 exaggerated expressions (neutral, smile, grin, shock, scared, sad, angry, pain, sleep, scream, smug, confused) plus blink and eye look. Expressions are big: the reference style lives on screaming, shocked and dead-eyed faces.
- Hands: never straight flat boards. Give every pose a relaxed finger curl (fingers about -0.55 rad, index -0.4 rad) unless the pose sets them (point, cheer).
- Build B (rigged GLB): a CC0 low-poly character (3 to 8k triangles, humanoid rig) plus a CC0 universal animation library (Quaternius publishes one). Re-material it with the PS1 shader, resample its base colour to 256 px and posterise to 5 bits; multiply light by 0.8 to 0.9 if the texture was painted bright.
- POV first-person hands appear in about 40% of reference shorts: arms 0.075 m either side of centre, raised 0.2 m, rolled inward, thumbs attached on the front of the held object.
- Never: a real person's likeness, a mascot or character that resembles a known game hero, a face texture that changes projection inside one triangle, a body with parts missing (remove the whole body or nothing).

### Stages

- Real sizes: desk and table top 0.74 to 0.76 m (depth 0.6 to 0.75), kitchen counter 0.90 x 0.60, bar 1.05, chair seat 0.45 (depth 0.42), sofa seat 0.42, bed top 0.55 to 0.6, door 2.03 x 0.91 with handle at 0.95 to 1.0, window sill 0.9 and head 2.1, ceilings 2.44 to 2.7 home / 3.0 or more commercial, 20 inch CRT 0.5 x 0.45 x 0.48, phone 0.072 x 0.15 x 0.008. Street: lane 3.5 to 3.7, sidewalk 1.5 to 2.5 with 0.15 kerb, sedan 4.6 x 1.8 x 1.45, streetlight 6 to 10 m, storey 3.0.
- Every set is dressed: wallpaper, trim and pictures on walls, furniture on every wall, props on surfaces, parked cars and poles on streets. No empty dark rooms. Open cabinet fronts and cavities get real panels and handles, never a flat near-black box (it reads as a hole).
- Coplanar things (posters, screens, labels, road lines, blob shadows) sit 12 mm off their surface with polygon offset (-2, -8); screens 3 mm in front of a bezel. Vertex snap shifts depth enough to swallow anything closer.
- Concept voids for inner or abstract beats: one object over an animated liquid-noise background (flesh red, green goo, blue water, purple, circuit, gold), fog to black.
- Fictional brands only: invent can labels, shop signs and app names. Name real things in the narration only if needed, never on a surface.
- Comparisons in 9:16 stack in depth or height, never left and right: at 45 deg vertical FOV the frame is only about 26 deg wide (under 1.2 m of width at 2 to 3 m).
- Sky domes: the far plane must exceed dome radius plus the camera's distance from the dome centre; 32 or more segments, no affine.
