# VOXELVERSE — Cinematic handcrafted 3D miniature worlds

**In this package:** the voxel engine in `kits/voxelverse/` (chamfered-box modelling, architecture kit, spec-driven buildings with instanced glow windows, diorama plinth, dusk atmosphere, rain, Hermite camera shots, post chain) with an 8 s dusk-street example; see `kits/voxelverse/KIT.md`. Voxel characters are built per film with the kit's modelling and animation helpers.

## Identity

Original 3D voxel worlds that feel like hand-directed miniature films: real geometry, tactile materials, carefully composed environments, believable environmental activity, cinematic light and motivated character actions. Not a copy of an existing block game, a raw Three.js demo, or a toy cube carousel.

## Visual grammar

- Real perspective depth and foreground/midground/background. Use authored shapes with varied silhouettes and detail density.
- Warm practical highlights, readable muted teal/cool fills, tasteful atmosphere and soft shadows. Small glowing features can drive story, not dominate every pixel.
- Distinct buildings with windows, gutters, poles, steps, signs, objects and subtly asymmetrical compositions. Use repeated pieces only when architecturally plausible.
- Characters have articulated voxel body parts and a clear silhouette; use anticipation, small purposeful gestures and reaction timing.
- Compose each location as a diorama in service of a scene. The world needs visual logic: pathways, entrances, windows, lights, and places for characters to act.
- Use filmic camera movement with clear staging, changing image scale and motivated reveals. Start and end on authored hero compositions.

## Production pipeline

1. Establish the central event and characters from the brief.
2. Design a location that communicates the story on a paused frame.
3. Build the geometry with React Three Fiber / Three.js under Remotion's `ThreeCanvas`; use InstancedMesh for suitable repetitions, avoiding thousands of wasteful draw calls.
4. Create material families and a deliberate key/fill/practical-light plan. Ensure frame-to-frame determinism.
5. Stage character paths and camera paths together with the spoken words or soundtrack beats.
6. Render an initial 3–5 second lookdev clip, inspect actual frames, then expand.

## Technique

- **Voxel modelling kit:** models authored as lists of *chamfered* boxes inside a transform stack, merged into one geometry per material class with per-box vertex colour. The small chamfer on every edge is what makes it read as a crafted miniature instead of default cubes.
- **Architectural pieces:** brick walls with openings, window frames, sills, planters in a local wall frame, placed into the layout.
- **Light as story:** outside an overcast dusk (cool key + hemisphere + environment map for wet reflections); inside practical lights — pendant, the monitor as an area light, a desk lamp that clicks on, a cool window fill.
- **FX layer:** additive light effects (cones, halos, rain, pulses) on a separate render layer so AO and depth of field ignore them.
- **Rain:** world-anchored streak volume wrapped around the lens (no swimming), ripples near the camera, culled inside buildings.
- **Camera:** shots as timed keys (position, aim, lens, focus) on time-based Hermite splines with Catmull–Rom tangents; pure `cameraAt(frame)`.
- **VO timing:** cues placed on measured narration (silencedetect phrase boundaries, word onsets from an RMS envelope).

## Suggested signatures

Ambient weather, glowing window interactions, one small memorable creature or object, observable cause-and-effect across a wider physical space, an earned miniature-world reveal.

The previous exemplar's elements — rainy city, programmer in a warmly lit room, orange robot, spark activating a world — are examples only. **Do not replicate this exact story for every user prompt.** Rebuild original spaces and actions according to the new brief.

## Hard bans

- Flat CSS layers pretending to be 3D.
- Hundreds of floating cubes as the whole scene.
- Generic orbiting camera, purposeless particle storm, excessive bloom.
- Black/crushed backgrounds that hide the voxel craft.
- Every building with the same silhouette and window layout.
- `useFrame()` time loops that render differently at different Remotion frames.
- Empty beauty shots without characters, mechanical interactions, or environmental story.

## Example briefs that suit this style

- A tiny programmer and robot trigger life across a rainy city, voiceover-led.
- A remote Antarctic research station wakes up to an unusual aurora, with a snow vehicle and moving machinery.

Every film must remain detailed, readable, original and fully 3D at 60 FPS.

## HD look
The default look is now HD in the example; a film switches the kit with one provider.
- **Look**: wrap the canvas content in `<VoxLookProvider look="hd">` (`lib/look.ts`) and pass `cameraAt(shots, f, { hd: true })`. Then every `VoxModel` box gets a small fixed tone offset (laid blocks, not one CG colour; no flicker), the dusk sky gets a deeper zenith over a paler horizon with a bluer, lower fill and a bluer haze, `Post` switches to a neutral tone map (keeps toy colours; exposure ×1.12) with a little split tone and S-curve, depth of field ×0.55 (far houses stay crisp) and AO scaled to the frame size, and each shot gets its own slow drift (a shot that continues the previous one keeps its seed). Optional pieces in `world/Atmosphere.tsx`: `VoxelClouds` (a blocky, world-anchored cloud deck that drifts without ever wrapping) and `RimLight` (a shadowless warm edge from behind the subject — for dry or daylight worlds; on wet streets it mirrors off puddles and glass, so the example leaves it out).
- **Final** (render profiles, [production-kit.md › Render profiles](production-kit.md)): `npm run render:final -- --comp=<Name>Final …` draws the final at its own size (1×) with SMAA as the last pass of `camera/Post.tsx` — **kualitas standar**, the default. **Mode hemat** (the same without AO and depth of field) is chosen automatically on a lighter computer (≤ 8 GB RAM, or an estimate over 20 min). Only when the buyer asks for **kualitas maksimal**: `--hd` (KREATORLAB_QUALITY=maks) draws the twin `<Name>FinalHD` (the same component and props at 1.5×, `hdSize()` from `src/core/hd/hd.ts`: 1620×2880; wide `<Name>FinalWideHD` 2880×1620), downscales with lanczos and encodes x264 slow crf 14 + AAC 256k — keep registering the twin so `--hd` works. Relay the `PROFIL RENDER` line as one plain sentence ("Render sekitar 6 menit."). `--range=a-b` renders a clip (gate and scan on those seconds).
- **Old look**: `look="klasik"` (or no provider, and `cameraAt` without `hd`) = the v1.12 render. `--fast` = the default 1× path.
- **Cost** (8 s example, 2 s timed on an M4 Pro under load from other renders): maks ≈12.9, standar ≈4.7, hemat ≈4.7–5.6 s per film-second; SSIM vs maks at 5 s (rain, heavy grain) 0.896 standar / 0.854 hemat at full size, 0.965 / 0.928 at phone size (540×960) — the grain and rain streaks are drawn per pixel, so the 1× frame differs most there, not on the blocks.

## Variasi
Each film is a new world, so consecutive VOXELVERSE films must not look alike. Before designing the location: `node SKILL_DIR/scripts/variasi.mjs lihat voxelverse`; map the plan to the ledger keys — **dunia** (the place: street, harbour, station, farm…), **tata** (the plinth layout: one street, crossroads, terrace, island), **waktu** (dusk / night / dawn / day), **cuaca** (rain, snow, fog, clear), **palet** (façade materials and the light colours), **kamera** (crane up, street-level dolly, top-down reveal…). Check with `variasi.mjs cek voxelverse '<json>'` (≥ 3 keys different from each of the last 3 films) and give the film one **elemen** built only for it — a hero prop, landmark or creature authored with `Vox` in a `VoxModel` builder (see *Suggested signatures*). After delivery: `variasi.mjs catat voxelverse '<json>'`.

## Landscape 16:9 (only when the buyer asks)
Portrait 9:16 stays the default. Follow [production-kit.md › Landscape](production-kit.md) (second pair of compositions from `PRESETS_WIDE`, directed for the wide frame, never a crop). For this style: a street becomes a panorama — frame along the façades, build both sides and the far rows out to the new frame edges (the wide lens shows where the world stops), narrow the lens with `wideFov()`, and keep the hero action inside the middle half.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠