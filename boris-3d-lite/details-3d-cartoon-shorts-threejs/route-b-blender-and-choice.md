# Route B: Blender, and which route when

### Route B: Blender MCP

S08 ("3D cartoon shorts (Blender)") is the full Blender recipe for this look; keep the main style doc's Cast, Stages, Motion law, Words on screen and Sound unchanged (same metres, same face table, same frame timings at 30 fps). What differs from the three.js build:
1. EEVEE, 30 fps, view transform "Standard" (not AgX or Filmic: the palette must land on its hex values).
2. Outlines: Solidify modifier with flipped normals, thickness 0.017 m on head and torso (0.0045 limbs), an ink #2a1d17 material with backface culling; or Line Art at 2 to 4 px for props.
3. Faces: the same 512x512 drawings saved as PNGs, planar-mapped along the head's local +z, swapped by keyframing the image with constant interpolation.
4. DOF: camera DOF focused on an empty at the eyes, f-stop about 2.0 to 2.8 for CU/MCU, 8 to 11 for wides (Clean: double it).
5. Bloom: EEVEE Legacy Bloom (threshold 0.82) or, in newer versions, the compositor Glare node (Bloom or Fog Glow, threshold 0.82); check the name in your version. Vignette via Ellipse Mask + Blur + multiply in the compositor.
6. Keys: Bezier ease-out for the 2 to 6 frame moves, Constant for every hold.
7. Captions burnt afterwards with the overlay page (K4), then `node TOOLS/mix.mjs` with `--mux`.

### Which route when

three.js is better for this style: faces, word-keyed acting, the creep and the post chain are code that runs as a pure function of t, so a fix is one edit and one preview frame, and nothing beyond the tools must be installed. Pick Blender (S08) when the user already runs Blender with MCP, wants richer shadows and ambient occlusion, or owns assets to reuse.
