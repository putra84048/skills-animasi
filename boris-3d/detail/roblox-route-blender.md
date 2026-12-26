# Roblox-style story shorts — Route B Blender detail

Blender MCP recipe and route choice for S15 in `styles/roblox-style-story-shorts.md`. Open when rendering in Blender, modelling a big custom set by hand, or deciding between routes.

### Route B: Blender MCP

Blender is a good fit for this look (bevelled boxes, a sun and a sky, clean EEVEE renders), but the 40 word-timed cuts and the captions are more work there. Recipe:

1. `scene.render.engine = 'BLENDER_EEVEE_NEXT'` (or `BLENDER_EEVEE`: check the name in your version), 1080x1920, fps 30. Colour management: view transform AgX (Blender 4.x; Filmic on older versions), look "Medium High Contrast", for the ACES-like toy look; switch to Standard if the shirt colours must match hex exactly. Shadows on, soft shadows on, light threshold 0.01.
2. Units: 1 Blender unit = 1 u. Avatar: cubes with a Bevel modifier (width 0.08 limbs, 0.1 torso, 0.3 head, segments 3), sizes and pivots from the Cast table in `detail/roblox-fingerprint-cast.md` (set each limb's origin to its shoulder or hip). Principled BSDF, roughness 0.5 skin / 0.6 cloth, metallic 0, base colours from the Fingerprint table in the same file (enter hex in the colour picker).
3. Face: render each expression to a 512x512 PNG first (run the Route A face drawer once in the page and save the canvases into `assets/faces/`), then a 1.08 x 1.08 plane 0.606 in front of the head with an Image Texture (alpha blend mode "Alpha Clip" or "Dithered", threshold 0.01). One plane per expression, keyframing `hide_render` with CONSTANT interpolation, is the most reliable way to swap.
4. Lights (Blender units are watts and sun strength, so these are starting points tuned to look like the three.js rig): Sun strength 3.0, colour #fff6e8, angle 3 deg, rotation so it comes from [12, 30, 16]; world colour #dfeeff strength 0.8 for day (#5a6fb0, 0.3 at night); indoor ceiling Point lights 300 W #fff1d8, radius 0.5, at y 9; ceiling panels with Emission #ffffff strength 4.
5. Camera: `sensor_fit = 'VERTICAL'`, `sensor_height = 24`, `lens = 25.7` (50 deg vertical). Close-up: 4.4 u in front of the face at height 4.6, Track To constraint on an empty at the head. Animate the auto dolly with two keys per shot (start position, end position 12 to 30 % closer), Bezier ease in-out; keyframe camera cuts with CONSTANT interpolation, or use one camera per shot bound with timeline markers (`marker.camera = cam`).
6. Sets: build each location at x = 300 n; put the world colour per location on keyframes at the cuts (CONSTANT).
7. Vignette in the compositor: Ellipse Mask (width 0.9, height 0.9) -> Blur 300 px -> Mix Multiply with black at factor 0.28. Captions are better burned afterwards with the overlay page: render the PNG sequence, then `node TOOLS/mix.mjs <project> --voice audio/voice.wav --cues cues.json --mux out/blender.mp4`.

```python
import bpy
s = bpy.context.scene
s.render.resolution_x, s.render.resolution_y, s.render.fps = 1080, 1920, 30
def part(name, size, loc, bevel, color, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 3
    m = bpy.data.materials.new(name + '_mat'); m.use_nodes = True
    r, g, bl = (int(color[i:i+2], 16) / 255 for i in (1, 3, 5))
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (r ** 2.2, g ** 2.2, bl ** 2.2, 1)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.6
    o.data.materials.append(m); o.parent = parent; return o
# Blender is Z-up: the avatar's y (up) becomes Z here
torso = part('HERO_torso', (2, 1, 2), (0, 0, 3), 0.1, '#2b62d9')
head = part('HERO_head', (1.25, 1.2, 1.2), (0, 0, 4.62), 0.3, '#f2c99b', torso)
```

### Which route when

three.js is the better default: the auto dolly, word-timed cuts, face swaps and captions live in one script and render with one command, and the soft shadows and tone mapping already give the toy look. Use Blender when the short needs a big custom set you would rather model by hand (a whole block town, a vehicle chase) or nicer global light; keep faces as the same code-drawn PNGs and burn captions afterwards.
