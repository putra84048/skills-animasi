# S12 PS1 shorts — Routes and code (detail)

Full detail for `s12-ps1-shorts.md`. Open with `muse.read` when building or rendering in this style (Route 0 engine, Route A three.js steps + Snippets 1-3 verbatim, Route B Blender recipe + Python).

### Route 0: the shipped engine

This style ships as a standalone pack with its own renderer: `packs/ps1-shorts/` in the engines folder (`node TOOLS/engine.mjs where` prints that folder). Read the pack's own SKILL.md and follow its setup; it brings its template project, scene API and render scripts. Use the pack for whole videos when it is there. The voice, captions and mix steps (K3 to K6) work the same with our tools. Without the pack, build the style from scratch with Route A below.

### Route A: three.js

1. `node TOOLS/new.mjs my-ps1 --size 1080x1920 --fps 30 --dur 36` (use `--size 2160x3840` for a 4K master; the internal render stays 540 x 960). Fonts and any GLB go in `my-ps1/assets/`.
2. Script (rules in Sound), voice, then `node TOOLS/captions.mjs my-ps1 --audio audio/voice.wav --script script.txt --max-words 4`. Check that every script word came back; fix numbers in `words.json`.
3. Beat list: one beat per clause, start = anchor word onset minus 0.05 s, the first beat at 0. Store anchors as phrases and look them up in `words.json`, so a new voice re-times the whole edit. All in-shot timings are relative to the beat start or a word, never absolute seconds.
4. Renderer: `antialias: false`, `setPixelRatio(1)`. Render the scene into a `WebGLRenderTarget(540, 960)` with depth, `NearestFilter`, then a fullscreen pass to the 1080 x 1920 `film` canvas (Snippet 2). Use the same nearest scale for the overlay.
5. Materials: one custom `ShaderMaterial` (Snippet 1) for everything lit; share the light and fog uniform objects between all materials (a `material.clone()` deep-copies uniforms and silently freezes lights and fog on the clone). Skinned meshes need the skinning chunks in the vertex shader; instanced meshes need the instance matrix, or they vanish.
6. Geometry: subdivide every plane and box so no edge exceeds 0.5 m; build floors from subdivided grids, never one big quad. Custom geometry must have normals and UVs (else it renders black). Origins at the bottom-centre contact point, fronts toward +Z.
7. Textures: `CanvasTexture` painted by code (tiles, wood, wallpaper, labels, faces), 16 to 128 px, posterised to 32 levels, `NearestFilter`, `generateMipmaps = false`.
8. Lights: pick the 8 point lights nearest the camera each frame and write them into the shared uniforms; two-temperature rule per set.
9. Characters: primitives with pose functions of time, or a GLB. For GLB clips do NOT rely on `AnimationMixer` playback state: sample each track's interpolant at the clip time and write the bones every frame (Snippet 3), restoring the bind pose first, so any frame renders identically in any order and additive head turns never pile up.
10. Overlay: a 540 x 960 2D canvas with `imageSmoothingEnabled = false`; draw captions, big numbers and callouts, threshold alpha at 0.5, then draw it over the upscaled frame with nearest scaling.
11. Check: `node TOOLS/preview.mjs my-ps1 --t 0.15` (the thumbnail frame must be a settled pose), `--t 2.0`, then `--sheet 12` and a second sheet at beat starts. Render: `node TOOLS/mix.mjs my-ps1 --voice audio/voice.wav --cues cues.json`, then `node TOOLS/render.mjs my-ps1 --audio out/mix.m4a`. Phone copy: scale to 720 x 1280 with nearest and keep it under 30 MB (K6).

Snippet 1, a PS1 surface (my own; per-vertex light, snap, affine, per-vertex fog):

```js
const U = { uRes: { value: new THREE.Vector2(540, 960) }, uSnap: { value: 1.5 },
  uKeyDir: { value: new THREE.Vector3(-0.8, -0.55, -0.15).normalize() }, uKey: { value: new THREE.Color(0xfff0d8).multiplyScalar(0.62) },
  uSky: { value: new THREE.Color(0x9a968e) }, uGround: { value: new THREE.Color(0x5a4c3c) }, uAmb: { value: new THREE.Color(0x4e4a44) },
  uFogCol: { value: new THREE.Color(0xe0d8c8) }, uFogNear: { value: 6 }, uFogFar: { value: 16 } };
const ps1 = (map, affine = 0.7) => new THREE.ShaderMaterial({ uniforms: { ...U, map: { value: map }, uAff: { value: affine } },
  vertexShader: `uniform vec2 uRes; uniform float uSnap; uniform vec3 uKeyDir, uKey, uSky, uGround, uAmb; uniform float uFogNear, uFogFar;
    varying vec3 vLight; varying vec3 vUvw; varying vec2 vUv; varying float vFog;
    void main(){ vec3 n = normalize(mat3(modelMatrix) * normal); vec4 vp = modelViewMatrix * vec4(position, 1.);
      vec4 cp = projectionMatrix * vp; vec2 g = uRes * .5 / uSnap; cp.xy = floor(cp.xy / cp.w * g + .5) / g * cp.w;
      float d = max((dot(n, -uKeyDir) + .35) / 1.35, 0.);
      vLight = uAmb + mix(uGround, uSky, n.y * .5 + .5) + uKey * d;
      vUv = uv; vUvw = vec3(uv * cp.w, cp.w); vFog = smoothstep(uFogNear, uFogFar, -vp.z); gl_Position = cp; }`,
  fragmentShader: `uniform sampler2D map; uniform float uAff; uniform vec3 uFogCol; varying vec3 vLight; varying vec3 vUvw; varying vec2 vUv; varying float vFog;
    void main(){ vec2 uv = mix(vUv, vUvw.xy / vUvw.z, uAff); vec4 c = texture2D(map, uv); if (c.a < .5) discard;
      gl_FragColor = vec4(mix(c.rgb * vLight, uFogCol, vFog), 1.); }` });
// vUv is perspective-correct. Interpolating (uv * w, w) and dividing in the fragment cancels the correction,
// giving the screen-linear (affine) UV of the old hardware; uAff mixes the two (props 0.7, floors 0.35).
```

Snippet 2, the final pass at master size (grade, shoulder, vignette, grain, 4 x 4 Bayer dither to 5 bits, nearest upscale):

```js
fragmentShader: `uniform sampler2D tLow; uniform float bloomAmt, vig, grain, dith, sat, con, shoulder, frame; uniform sampler2D tBloom;
  varying vec2 vUv;
  float bayer(vec2 p){ vec2 q = mod(floor(p), 4.); float i = q.x + q.y * 4.; return mod(i * 7. + floor(i / 4.) * 3., 16.) / 16.; }
  void main(){ vec2 px = floor(vUv * vec2(540., 960.));                        // nearest: one internal pixel per block
    vec2 uv = (px + .5) / vec2(540., 960.);
    vec3 c = texture2D(tLow, uv).rgb + texture2D(tBloom, uv).rgb * bloomAmt;
    c = mix(c, min(c, shoulder + (1. - shoulder) * (1. - exp(-(c - shoulder) / (1. - shoulder)))), step(shoulder, c));
    float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, sat); c = (c - .5) * con + .5;
    vec2 d = uv - .5; c *= 1. - vig * smoothstep(.2, .8, length(d * vec2(.5625, 1.)) * 1.6);
    c += (fract(sin(dot(px + frame, vec2(12.9898, 78.233))) * 43758.5453) - .5) * grain;
    c = floor(c * 31. + .5 + (bayer(px) - .5) * dith) / 31.;
    gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`
```

Snippet 3, a GLB clip as a pure function of time (no mixer state):

```js
function makeSampler(clip, root) {
  const parts = clip.tracks.map(tr => { const [node, prop] = tr.name.split('.');
    return { obj: root.getObjectByName(node), prop, interp: tr.createInterpolant() }; });
  return (time) => { const tt = Math.min(time % clip.duration, clip.duration - 1e-4);
    for (const p of parts) { if (!p.obj) continue; const v = p.interp.evaluate(tt);
      if (p.prop === 'quaternion') p.obj.quaternion.fromArray(v);
      else if (p.prop === 'position') p.obj.position.fromArray(v);
      else if (p.prop === 'scale') p.obj.scale.fromArray(v); } };
}
// per frame: skeleton.pose(); walk(t - beat.t0); then add head turns; root.position.z = z0 + speed * (t - beat.t0)
```
(GLTFLoader strips `.` `:` `[` `]` `/` from node names, so `thigh.L` arrives as `thighL`; log the bone map of every new rig once and check both sides were found.)

### Route B: Blender MCP

Blender is a poor fit for this style. Vertex snap in screen space, affine texture warp and per-vertex Gouraud lighting are rendering-pipeline effects that EEVEE and Cycles do not expose; Geometry Nodes can only fake the snap in world or camera space, and the affine swim cannot be reproduced. What Blender does well here is the low-res render, nearest textures, the 5-bit colour, the bright two-temperature light and real character animation. Use it when the user wants Blender or already has the sets there, and accept a "clean low-poly with 15-bit colour" result, or render in Blender and push the cast and sets to three.js as GLB.

1. Save the file first (`ps1_short.blend`). Scene 30 fps, resolution 540 x 960 at 100%, frame range from the voice length.
2. Engine: EEVEE (fast; no need for path tracing at 540 px). Colour management **Standard**, look None (AgX / Filmic would compress the saturated primaries and grey the highlights the style keeps near-white). Film filter size at its minimum (check the name and range in your version); no motion blur; shadows off on lights (blob decals do the grounding).
3. Camera: sensor fit Vertical, sensor height 24 mm; lens 29 mm (45 deg), 33 mm (40 deg close-ups), 25.7 mm (50 deg voids); clip start 0.05 m (0.01 for macro).
4. Materials: Principled BSDF roughness 1, specular 0; every Image Texture node interpolation **Closest**; textures 16 to 128 px painted by code (Python PIL or a canvas exported to PNG) at about 64 texels per metre.
5. Light (bright office): world `#4e4a44` strength 1; Sun `#fff0d8` strength 2.5, angle 20 deg (soft); Area `#fff4e4` 1 x 0.3 m at 2.35 m height, 80 W (the troffer); Point `#a8c8ff` 15 W, radius 0.05 m at the screen. Mist pass for fog: start 6 m, depth 10 m, mixed toward `#e0d8c8` in the compositor.
6. Fake snap (optional): a Geometry Nodes modifier with Set Position = Snap(position, 0.01 to 0.02 m) on moving characters only. It jitters in world space, not on the pixel grid; keep it subtle or skip it.
7. Characters: import a CC0 GLB character and a CC0 animation library; actions as NLA strips; walk root speed = the clip's measured speed. Expressions: an image-texture face strip with a keyed UV offset (constant interpolation).
8. Compositor: Glare node (type Bloom where available, else Fog Glow), threshold 0.86, mix low (about 0.2); Posterize node with 32 steps for 15-bit colour; Ellipse Mask + Mix for vignette 0.16.
9. Render PNG frames, then upscale with nearest and, if you skipped the Posterize node, add the 5-bit ordered dither in ffmpeg. For example `scale=1080:1920:flags=neighbor`; for Bayer quantisation try `scale=540:960:sws_dither=bayer,format=rgb555le,format=rgb24` before the upscale, and compare one frame against the three.js look, because dither support varies by ffmpeg build. Then `node TOOLS/mix.mjs ... --mux <video.mp4>`. Captions: burn them with the overlay page at internal size and nearest upscale (K4).

```python
import bpy
s = bpy.context.scene
s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = 540, 960, 100
s.render.fps = 30
s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
for img_node in [n for m in bpy.data.materials if m.use_nodes for n in m.node_tree.nodes if n.type == 'TEX_IMAGE']:
    img_node.interpolation = 'Closest'
cam = bpy.data.objects.get('CAM_ps1') or bpy.data.objects.new('CAM_ps1', bpy.data.cameras.new('CAM_ps1'))
if cam.name not in s.collection.objects: s.collection.objects.link(cam)
cam.data.sensor_fit = 'VERTICAL'; cam.data.sensor_height = 24; cam.data.lens = 29; cam.data.clip_start = 0.05
s.camera = cam
bpy.ops.wm.save_mainfile()
```

### Which route when

three.js, clearly: the signature (snap wobble, affine swim, Gouraud light, Bayer 5-bit) is about 40 lines of shader, every frame is a pure function of t, and a 36 s short renders quickly at 540 x 960. Pick Blender only to model or pose a hero asset or a dense set by eye, then export GLB into the three.js project; a Blender-only render loses the wobble and the swim, which are what make it read as a first-generation console.
