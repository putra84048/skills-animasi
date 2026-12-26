# Stick stories — Route B Blender (full) + route choice

Detail for `stick-stories.md` (S09). Open with `muse.read` when building that part.

### Route B: Blender MCP

Blender can do this look, but it fights it: every card, face swap and pill must be scripted, flat colours need the Standard transform, and the HUD layer is easier outside Blender. Shortest workable recipe:

1. Scene: `scene.render.engine = 'BLENDER_EEVEE_NEXT'` (named `BLENDER_EEVEE` in some versions: check the name in your version), resolution 1920x1080 (or 1080x1920), fps 24 for animation, `film_transparent = False`. Colour management: view transform **Standard**, look None, exposure 0, gamma 1 (AgX or Filmic would shift the exact hex colours). World colour #000000, strength 0.
2. Units: 1 Blender unit = 1 m; people at y = 0 plane in Blender's terms means: put every card on the XZ plane facing -Y, depth along Y (Blender's camera looks down its -Z; rotate it 90 deg on X so it looks along +Y). Back wall at Y = +3.5, foreground at Y = -1 to -3.
3. Materials: one Emission shader per colour (strength 1.0) through a Mix with Transparent BSDF for alpha images, or simply Emission into the output; no lamps needed. Image layers (set paintings) as planes: `Import Images as Planes` add-on or a plane with an Image Texture node, Interpolation Closest for small art, Linear otherwise.
4. Figures: build from bevelled boxes scaled flat (Y thickness 0.003) or 2D curves with fill mode Both: head = Bezier circle radius 0.159, limbs = rounded rectangles 0.0795 wide (0.25 D) at the lengths in the Cast table, parented to empties at hip, knee, shoulder, elbow. Rim twin: duplicate the hierarchy with a rim-colour emission material, offset 0.019 m (0.06 D) toward the light and 0.002 m behind. Faces: an image texture per expression on a plane in front of the head, swapped with keyframed node mute or by keying the Image Texture's image via drivers; simpler: one plane per expression, keyframe `hide_render` with CONSTANT interpolation.
5. Animate on 1s: set every keyframe's interpolation to CONSTANT for face swaps and turns, BEZIER with auto-clamped handles for 2 to 6 frame moves; no overshoot.
6. Camera: `cam.data.sensor_fit = 'VERTICAL'`, `sensor_height = 24`, and lens by framing for a full 1080 frame: ws 55 mm, ls 50, mls 46, ms 38, mcu 31, cu 25, ecu 22 (the picture-only values in the Fingerprint divided by 1.125). Clip start 0.05, end 300. Depth of field on, focus object = the subject's head empty; starting f-stops: ws 16, ms 5.6, cu 1.4 (scale-dependent; tune on a test frame until the back wall blur matches sigma about 11 px in a close-up).
7. Bloom: EEVEE Legacy has a Bloom checkbox (threshold 0.9, intensity 0.05); EEVEE Next removed it, use the compositor Glare node (type Bloom or Fog Glow, threshold 0.9, mix -0.8). Vignette: compositor Ellipse Mask (width 1.1, height 1.1) -> Blur 200 px -> Mix Multiply factor 0.36 over the image. Letterbox: a Box Mask 1920x960 centred, Mix to black.
8. Grain: easier at encode time (K6) with ffmpeg `noise=alls=4:allf=t` (about sd 2.5/255) on the Story look; none on Clean.
9. Render a PNG sequence at 24 fps, convert to 30 fps at encode (K6), build the HUD, pills and maps as an overlay page (K4 overlay method) and composite, then `node TOOLS/mix.mjs <project> --voice audio/voice.wav --music audio/music.mp3 --cues cues.json --mux out/blender.mp4`.

```python
import bpy
s = bpy.context.scene
s.render.resolution_x, s.render.resolution_y, s.render.fps = 1920, 1080, 24
s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
def flat_mat(name, hexcol):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    r, g, b = (int(hexcol[i:i+2], 16) / 255 for i in (1, 3, 5))
    e.inputs['Color'].default_value = (r ** 2.2, g ** 2.2, b ** 2.2, 1)   # sRGB hex to linear (approx.)
    nt.links.new(e.outputs['Emission'], o.inputs['Surface']); return m
BODY, RIM = flat_mat('body', '#0b080e'), flat_mat('rim_warm', '#f8ba74')
cam = bpy.data.objects['Camera']; cam.name = 'CAM_main'
cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 24; cam.data.lens = 38   # ms
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = 5.6
```

### Which route when

three.js is the better route for this style: flat exact colours with no lighting, hundreds of short shots driven from word times, per-frame face part swaps, the HUD and maps drawn in the same page, and one command to render. Pick Blender only if you already have the sets as Blender scenes or want true 3D props (a vehicle, a building) inside the cut-out world; even then keep the HUD, pills and maps in the overlay page.
