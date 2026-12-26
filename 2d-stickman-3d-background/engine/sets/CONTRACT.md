<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# Set builder contract (engine/sets/<name>.py)

```python
def build(ctx, **params) -> None
```
- `ctx` is `engine/core.py:Ctx`. Use `ctx.F(t)` for absolute frames, `ctx.t0/ctx.t1` (take seconds), `ctx.fr0/ctx.fr1`
  (frame range that will render, padded), `ctx.storm` (0 calm … 1 full storm; params may override), `ctx.cam` (camera object;
  may move every frame), `ctx.scene`.
- Register every place the camera or actors need with `ctx.anchor('prefix.name', loc, size, parent=obj)`.
  `size` = the height in metres a "CU" of that thing should fill (e.g. wheel 1.2, whole ship 18, mast 11).
  Parent anchors to moving objects (rolling ship) so characters standing on them ride along.
- Animate only with keyframes on absolute frames inside `[ctx.fr0-10, ctx.fr1+10]` (or drivers). Builds must be deterministic.
- Heavy modifiers (Ocean) → also call `ctx.solve_hide(modifier)`; the camera solver turns `show_viewport` off while it calls
  `frame_set` per frame (rendering uses `show_render`, unaffected).
- Materials: use `kit/look.py` (`flat` = unlit ink for 2D things, `paint` = lit Principled for 3D sets). Build from
  `kit/setkit.py` primitives (`box`, `cyl`, …) and bmesh. Stylised and bright: chunky simple shapes, painted bands,
  a few hero details (planks, rivets, rope coils). No downloads, no external assets.
- Keep render cost low: EEVEE, no world volume (it kills the sun); a bounded haze box is OK.
- World conventions: metres, Z up, sea surface z = 0, 30 fps, camera azimuth 0 = camera at −Y looking +Y.
- Each module gets a test script `engine/tests/test_<name>.py` that builds the set with `core.standalone()`, places a
  camera with `setkit.cam_key`, and writes 30% stills (8 samples) to `engine/tests/out/<name>_*.png`.
  Run from the kit root: `blender -b -P engine/tests/test_<name>.py`.
- **No coplanar surfaces.** Two faces must never sit in the same plane where both can be seen, and surfaces seen from far away (roads over ground, floors over slabs) need a real height gap: at least 20 cm for anything visible from 100 m+. Name see-through panes with `glass`.
