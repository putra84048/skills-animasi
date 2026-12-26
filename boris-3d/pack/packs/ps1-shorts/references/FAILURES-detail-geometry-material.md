# FAILURES detail — geometry & material

Detail behind `FAILURES.md`. Open when building geometry, materials, decals, or overlays, or when a validator code points here. IDs match the main index.

## F-001 Affine texture swim on large polygons
- Symptom: tile grout and ceiling grids bend into waves near the camera.
- Cause: PS1 interpolates UVs linearly in screen space; error grows with polygon screen size.
- Fix: every builder subdivides faces with `maxEdge` (default 0.5 m, `engine/core/geo.js`); per-surface `affine` strength — floors/ceilings/walls 0.35–0.4, props default 0.7 (`engine/core/material.js`).
- Prevention: [enforced] defaults. Never build a floor with `new THREE.PlaneGeometry(w,d)` directly — use `geo.plane()`. See STYLE_GUIDE §Affine.

## F-002 Inconsistent texel density across props
- Symptom: one prop's texture looks blurry-huge next to another's fine one.
- Cause: default 0..1 UVs stretch one texture over any size face.
- Fix: `worldUV(g, mpr)` projects UVs from local position in metres; all `geo.box/plane/wallPlane` use it.
- Prevention: [enforced] builders. Target ~64 texels/m (64px texture over 1 m, or 32px over 0.5 m).

## F-004 Decals / blob shadows vanish (z-fight under vertex snap)
- Symptom: blob shadows under tables/chairs invisible though objects exist and are configured.
- Diagnosis: forcing `depthTest=false` made them appear — the depth test was rejecting them.
- Cause: vertex snapping moves each triangle up to half a pixel; on an oblique floor 2–3 m away that shifts the depth plane by more than the decal's 4 mm lift.
- Fix: `geo.decal(material)` applies `polygonOffset(-2,-8)`; default lift 12 mm. `blobShadow` uses it.
- Prevention: [enforced] use `geo.decal()` for ANY coplanar overlay (posters, stains, labels, road markings). See also F-053.

## F-024 Matcap iridescence is constant on flat surfaces
- Symptom: CD data side rendered pure white.
- Cause: matcap UVs come from the view-space normal; a flat disc has one normal, so it samples one texel, and additive env + spec saturates.
- Fix: paint iridescence into the albedo map (angular sectors); the spin supplies the shimmer. Keep `env` for curved surfaces only.

## F-034 InstancedMesh ignored by PS1 shader (stars, chip pins invisible)
- Symptom: starfield missing; chip pins never rendered (chips still looked plausible).
- Cause: custom vertex shader never applied `instanceMatrix`; every instance collapsed onto the origin inside the chip body.
- Fix: `#ifdef USE_INSTANCING lp = instanceMatrix * lp` (and normals) in `material.js`.
- Lesson: "looks plausible" ≠ correct. Verify every asset feature at least once in isolation (debug camera).

## F-037 material.clone() severs shared light/fog uniforms
- Symptom: `clonedLed.uniforms.uFogColor !== G.uFogColor` — every cloned material kept lights/fog from clone time.
- Fix: `ps1()` materials override `clone()` to re-link every global uniform in `G`.
- Rule: never deep-clone uniforms for PS1 materials. Use patched `mat.clone()` or build a new `ps1({...})`.

## F-044 Custom BufferGeometry without normal/uv renders black
- Symptom: snap-demo triangle rendered solid black.
- Cause: PS1 shader reads `normal` and `uv`; hand-built geometry had only `position`.
- Rule: every custom geometry sets `normal` and `uv` (dummy values fine for unlit materials).

## F-053 Screen overlay 0.5 mm off the body z-fights under vertex snap
- Symptom: handset screen looked "torn" — diagonal bite changing as camera moved.
- Cause: screen plane 0.5 mm (scaled) in front of body face; clip-space vertex snap moves vertices up to half a snap cell in depth-affecting ways, so part of the screen fell behind the body.
- Fix: 3 mm gap plus `geo.decal()` polygon offset on the screen material.
- Rule: any coplanar-ish overlay (screen, label, sticker) gets ≥2 mm clearance at real scale AND `decal()`. Same rule as F-004 (blob shadows).
