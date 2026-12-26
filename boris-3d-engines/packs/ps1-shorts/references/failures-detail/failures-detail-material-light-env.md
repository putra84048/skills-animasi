# Failure detail — Material, geometry, lighting and environment failures (F-001, F-002, F-004–F-007, F-022, F-024, F-029, F-034, F-037, F-040, F-044, F-052, F-053, F-071)

Full symptom / cause / fix narratives. IDs are permanent; `../FAILURES.md` keeps the index and the distilled prevention rule for each ID.

## F-001 Affine texture swim on large polygons
- **Symptom:** tile grout and ceiling grids bend into waves near the camera (diner lab, v1).
- **Cause:** the PS1 interpolates UVs linearly in screen space. The error grows with polygon screen size, so big floor quads warp badly.
- **Fix:** (1) every builder subdivides faces with `maxEdge` (default 0.5 m, `engine/core/geo.js`); (2) per-surface `affine` strength: floors, ceilings and walls use 0.35-0.4, props default to 0.7 (`engine/core/material.js`).
- **Prevention:** [enforced] defaults. Never build a floor with `new THREE.PlaneGeometry(w,d)` directly. Use `geo.plane()`.
- **See also:** STYLE_GUIDE §Affine, F-002.

## F-002 Inconsistent texel density
- **Symptom:** one prop's texture looks blurry-huge next to another's fine one, which reads as asset-flip slop.
- **Cause:** default 0..1 UVs stretch one texture over any size face.
- **Fix:** `worldUV(g, mpr)` projects UVs from local position in metres. All `geo.box/plane/wallPlane` use it.
- **Prevention:** [enforced] builders. Target ~64 texels/m (a 64px texture over 1 m, or 32px over 0.5 m).

## F-004 Decals / blob shadows vanish
- **Symptom:** blob shadows under tables and chairs are invisible even though the objects exist and are configured correctly.
- **Diagnosis:** forcing `depthTest=false` made them appear, so the depth test was rejecting them.
- **Cause:** vertex snapping moves each triangle's screen position by up to half a pixel. On an oblique floor 2-3 m away that shifts the depth plane by more than the decal's 4 mm lift.
- **Fix:** `geo.decal(material)` applies `polygonOffset(-2,-8)`, and the default lift is 12 mm. `blobShadow` uses it.
- **Prevention:** [enforced] use `geo.decal()` for ANY coplanar overlay (posters, stains, labels on walls, road markings).

## F-005 Coloured light muddies saturated props
- **Symptom:** red chairs came out brown under green fluorescent light.
- **Cause:** a light colour multiplies the albedo, and red × green-tinted light gives brown.
- **Fix:** keep practical light colours near-white with only a slight tint. Put the scene's colour cast into ambient/hemi, fog, and the grade (`gain`/`lift`), which is how reference 1 keeps vivid reds under green light.
- **Prevention:** [rule] STYLE_GUIDE §Lighting: key light saturation < 0.15. Colour identity comes from grade + fog + emissives.

## F-006 Windows invisible behind wall plane
- **Symptom:** window frames rendered, but the "glass" sky was dark.
- **Cause:** the wall was a solid plane in front of the glass.
- **Fix:** `room({ openings: { e: [{x,w,y0,y1}] } })` builds the wall with real holes (`wallWithHoles`). Wainscot height is clamped below the holes.
- **Prevention:** [enforced] use openings for any window or door.

## F-007 Flat surfaces clip to white under lights
- **Symptom:** a tabletop right under a troffer turned pure white and lost its texture.
- **Cause:** Gouraud light sums > 1 plus bloom.
- **Fix:** a highlight shoulder in the composite (`post.shoulder`, default 0.72) rolls highlights off exponentially.
- **Prevention:** [enforced] default on. V-HOT flags frames with more than 25% clipped pixels.

## F-022 Flat black cavity reads as a hole
- **Symptom:** the TV stand's open front (a flat 0x0a0806 box) read as a missing-geometry hole and dominated the frame.
- **Fix:** model real detail: doors, panels, pulls, reveal gaps. Never use flat near-black to fake depth on a hero-visible surface.
- **Prevention:** [rule] STYLE_GUIDE §Assets.

## F-024 Matcap iridescence is constant on flat surfaces
- **Symptom:** the CD data side rendered pure white.
- **Cause:** matcap UVs come from the view-space normal. A flat disc has one normal, so it samples one texel, and additive env plus spec saturates.
- **Fix:** paint the iridescence into the albedo map (angular sectors); the spin supplies the shimmer. Keep `env` for curved surfaces only.

## F-029 Monochrome grade
- **Symptom:** the bedroom rendered entirely blue.
- **Cause:** blue wallpaper × blue moonlight × blue ambient × blue TV light.
- **Fix:** neutral or warm surfaces. One cool key (the CRT) against one warm practical (desk lamp). Colour contrast comes from opposing light temperatures.
- **Prevention:** [rule] STYLE_GUIDE §Lighting "two-temperature rule". See also F-005.

## F-034 InstancedMesh ignored by the PS1 shader
- **Symptom:** the starfield in the LLM "embedding space" was missing, and chip pins in videos 1-2 never rendered (nobody noticed, since the chips still looked plausible).
- **Cause:** the custom vertex shader never applied `instanceMatrix`, so every instance collapsed onto the origin inside the chip body.
- **Fix:** `#ifdef USE_INSTANCING lp = instanceMatrix * lp` (and normals) in `material.js`. Videos 1-2 re-rendered.
- **Lesson:** "looks plausible" ≠ correct. Verify every asset feature at least once in isolation (debug camera).

## F-037 material.clone() severs shared uniforms
- **Symptom:** found by probe: `clonedLed.uniforms.uFogColor !== G.uFogColor`. Every cloned material (per-panel flashes, gates, crates) kept the lights and fog from clone time.
- **Fix:** `ps1()` materials override `clone()` to re-link every global uniform in `G`.
- **Rule:** never deep-clone uniforms for PS1 materials. Use `mat.clone()` (patched) or build a new `ps1({...})`.

## F-040 Sky dome clipped by the far plane
- **Symptom:** a huge pale hexagon hung over the GTA skyline. I first misdiagnosed it as affine warp; setting `affine:0` changed nothing.
- **Cause:** dome radius 800 plus the camera 150 m off-centre is more than the set's `far` of 900, so the far side of the dome was clipped. The flat background colour showed through a polygonal hole.
- **Fix/Rule:** `set.far > domeRadius + max |camera - dome centre|`, and keep domes `affine:0` with ≥32 segments. Lesson: verify a hypothesis by the fix changing the frame. When it doesn't, the diagnosis was wrong.

## F-044 Custom geometry without normal/uv
- **Symptom:** the snap-demo triangle rendered solid black.
- **Cause:** the PS1 shader reads `normal` and `uv` attributes, and a hand-built BufferGeometry had only `position`.
- **Rule:** every custom geometry sets `normal` and `uv` (dummy values are fine for unlit materials).

## F-052 Face texture smeared across the cheek at 3/4 angles
- **Symptom:** in MCU/ECU shots from 30°+ off-axis, the hero's cheek showed blocky brown and skin stripes, like dirt or a bruise (v2_scifi "that was science", "you just didn't notice").
- **Cause:** the head is an indexed sphere. Front vertices used the planar face projection and back vertices used the corner texel. Triangles straddling the side had mixed UVs, so the interpolation swept the whole 64×64 face texture (hairline, brows, eyes) across a thin band on the cheek. The painted hard-edged side shading (6 px bands plus temple blocks) added more dark patches.
- **Fix:** `toNonIndexed()` plus per-triangle UV assignment, so a triangle is either all planar or all back texel. Side shading is now 4 px and soft (Gouraud already darkens the sides), and side hair is 7 px wide and ends above the ear.
- **Rule:** never mix UV projections across the vertices of one triangle. Split the geometry at the seam. Check every character asset from 0°, 45°, 90° and 180° before use.
- **Follow-up (same night, caught in the final ECU):** the first fix gave the whole back hemisphere the hair texel, so a hard brown band ran from the temple down to the jaw behind the ear. Back triangles now use the hair texel above ear level (avg y ≥ 0.10) and a soft-skin texel below it (long hair excepted). I verified it on the scifi ECU, a from-behind CPU shot and the PS1 over-the-shoulder shot. Lesson: verify a fix in the *final master* at the angle that exposed it, not only in a mid-beat still.

## F-053 Screen decal z-fights the bezel under vertex snap
- **Symptom:** the Android handset screen looked "torn": a diagonal bite out of its top-left corner that changed as the camera moved (v2_phones "first android phone").
- **Cause:** the screen plane sat 0.5 mm (scaled) in front of the body face. The clip-space vertex snap moves vertices by up to half a snap cell in depth-affecting ways, so part of the screen fell behind the body.
- **Fix:** 3 mm gap plus `geo.decal()` polygon offset on the screen material.
- **Rule:** any coplanar-ish overlay (screen, label, sticker) gets ≥ 2 mm clearance at real scale **and** `decal()`. The blob-shadow rule (F-004) applies to every overlay, not just floors.

## F-071 Clear colour ≠ fog colour = a black hole at the end of the corridor
- **Symptom:** the unfinished Backrooms showed a black rectangle at the corridor's vanishing point.
- **Cause:** that variant used a black background and a yellow fog. Beyond the level's bounds, the un-fogged clear colour showed through.
- **Fix/Rule:** background = fog colour for any set whose geometry ends in view. Voids that should read as black get their darkness from geometry (the missing-tile planes) or from beat-level fog changes (`voidState` / `dollState`).
