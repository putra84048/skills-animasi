# Low-poly shorts — Route B: Blender MCP

Open when rendering in Blender (EEVEE) and finishing in ffmpeg, or when shots need hand-tuned contact poses / many-person soft shadows.

Blender works well for the people and the light (real soft shadows, EEVEE bloom) but the look's signature (bilinear upscale + unsharp halo + edge fringe) is a post step. Render the internal resolution from Blender and finish in ffmpeg.

1. New file, save it as `lowpoly_short.blend` at once. Scene: 30 fps, frame range from the voice length x 30.
2. Render engine: EEVEE (fast, bloom-like glow, soft shadows; Cycles adds nothing at 320 px). Resolution 320 x 568 (Bright) or 270 x 480 (Moody), percentage 100. Colour management: view transform **Standard**, look None, exposure 0, gamma 1 (AgX / Filmic would wash out the saturated Bright primaries and the black Moody rooms). Film filter size 0.5 px or less, so the low-res image stays crisp before the post sharpen.
3. Camera: sensor fit Vertical, sensor height 24 mm; lens 22.6 mm (56 deg Bright default), 31 mm (42 deg Moody default), 16.5 mm (72 deg face close-up), 25.7 mm (50 deg insert). Camera roll 14 to 16 deg on inserts and dutch shots.
4. Cast: import the CC0 character GLB (File > Import > glTF), then the CC0 animation library GLB; its actions share the skeleton. Per person: duplicate the armature with linked meshes, push clips as NLA strips with 6 to 8 frame blend in / out (0.2 to 0.25 s). Walks: animate the root along a path at the clip's measured ground speed; check the planted foot in the viewport at 3 frames 3 apart. Never use Mixamo-licensed clips. Faces: an image texture plane on the head with the 3 x 3 expression sheet; switch cells with a keyed UV offset (constant interpolation).
5. Light, Bright: world colour `#dcebf9` strength 1.0, Sun `#fff3e0` strength 3.0, angle 10 deg, rotation pointing down from (4, 9, 6), shadows off in the light. Moody: world `#0a0a12` strength 0.15, Spot `#ffc98a` 400 to 800 W, spot size 44 deg, blend 0.65, radius 0.3 m, placed 3 m above and 1.2 m in front of the subject; Area fill `#4a6fb0` 60 W from back-left; lamp bulbs = emission 5 spheres + Point `#ffc070` 50 W.
6. Glow: in Blender 4.2 and later EEVEE bloom moved to the compositor (Glare node, type Bloom or Fog Glow, threshold 0.82 to 0.88, mix 0.18 Bright / 0.4 Moody); in older EEVEE use the Bloom panel. Check the node and property names in your version.
7. Fog (Moody): a world Volume Scatter is too heavy at this size; use the compositor Mist pass mixed toward `#06080f` (mist start 2 m, depth 18 m).
8. Render the frames as PNG at internal resolution, then upscale and finish in ffmpeg, then mix and mux (`node TOOLS/mix.mjs ... --mux`). Captions and callouts: burn them with the overlay page (K4); Blender text objects would be fringed and pixelated with the scene, which is wrong for captions.

```python
import bpy
s = bpy.context.scene
s.render.engine = 'BLENDER_EEVEE_NEXT' if 'BLENDER_EEVEE_NEXT' in [e.identifier for e in
    bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE'
moody = True
s.render.resolution_x, s.render.resolution_y = (270, 480) if moody else (320, 568)
s.render.resolution_percentage = 100
s.render.fps = 30
s.view_settings.view_transform = 'Standard'
s.view_settings.look = 'None'
cam = bpy.data.objects.get('CAM_main') or bpy.data.objects.new('CAM_main', bpy.data.cameras.new('CAM_main'))
if cam.name not in s.collection.objects: s.collection.objects.link(cam)
cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 24
cam.data.lens = 31.3 if moody else 22.6
s.camera = cam
bpy.ops.wm.save_mainfile()
```

ffmpeg finish for the PNG sequence (Moody numbers; Bright: unsharp amount 0.5, rgbashift 1 px, no vignette):
`scale=1080:1920:flags=bilinear,unsharp=5:5:1.3:5:5:0,rgbashift=rh=-2:bh=2,vignette=angle=0.55`
