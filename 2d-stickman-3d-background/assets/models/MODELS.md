<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# Model slots

The kit renders with no downloaded models: every set, prop and character is built in code. A few held props also take your own model when you drop one in. Put the file here, named after the slot, and the engine uses it instead of its built stand-in:

| Slot file | Used by | Orientation | Size in frame |
|---|---|---|---|
| `rubber_duck.glb` | prop kind `rubber_duck` (one hand) | Z up, beak along +X | scaled to `size` (default 0.30 m, beak to tail) |
| `pillow.glb` | prop kind `pillow` (both hands) | Z up, thin along Y | scaled to `size` (default 0.55 m, longest side) |

- Formats: `.glb`, `.gltf`, `.fbx` or `.obj` (first one found, in that order).
- The engine joins the file's meshes, centres them on their bounding box and keeps their materials.
- Keep hero props at about 10k–15k faces; check them at their closest framing at 1/10, 1/20 and 1/100 of the face count and keep the lowest that still looks right.
- Use only models whose licence allows use in your videos, and credit them where their licence asks for it.

To add a new slot, copy `_rubber_duck` in `engine/props.py`: call `_slot_source('<slot>', <builder>)`, where the builder makes the stand-in from `bmesh` primitives, and register the kind in `KINDS`.
