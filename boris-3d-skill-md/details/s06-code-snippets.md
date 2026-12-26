# Detail: S06 code snippets

Source lines 2777-3144 of boris-3d-skill.md (pre-curation 2026-12-16), preserved verbatim. Open with `muse.read` when implementing Route A (three.js) or Route B (Blender).

## Snippet 1 + 2 (Route A)

Snippet 1, the full-size final pass (my own; drop it on a fullscreen quad with an orthographic camera):

```js
const finalPass = new THREE.ShaderMaterial({
  uniforms: { tLow: { value: lowRT.texture }, texel: { value: new THREE.Vector2(1 / RW, 1 / RH) },
              sharpen: { value: MOODY ? 0.75 : 0.28 }, ca: { value: MOODY ? 1.0 : 0.35 },
              vig: { value: MOODY ? 0.5 : 0.0 }, aspect: { value: W / H } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D tLow; uniform vec2 texel; uniform float sharpen, ca, vig, aspect; varying vec2 vUv;
  vec3 sharp(vec2 uv){ vec3 c = texture2D(tLow, uv).rgb;
    vec3 n = (texture2D(tLow, uv + vec2(texel.x, 0.)).rgb + texture2D(tLow, uv - vec2(texel.x, 0.)).rgb
            + texture2D(tLow, uv + vec2(0., texel.y)).rgb + texture2D(tLow, uv - vec2(0., texel.y)).rgb) * .25;
    return max(c + sharpen * 1.7 * (c - n), 0.); }
  void main(){ vec2 d = vUv - .5; float r2 = dot(d * vec2(aspect, 1.), d * vec2(aspect, 1.));
    vec2 off = d * ca * texel.x * (1.2 + 6. * r2);
    vec3 c = vec3(sharp(vUv - off).r, sharp(vUv).g, sharp(vUv + off).b);
    c = c / (1. + max(c - .85, 0.) * .9);
    c *= 1. - vig * smoothstep(.12, .72, r2 * 1.9);
    gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }` });
```

Snippet 2, a person driven purely by t (cross-fade between two clips, walk at the clip's speed):

```js
function poseActor(a, t) {               // a = { mixer, actions: { name: AnimationAction }, plan: [...] }
  const seg = a.plan.findLast(p => t >= p.at) || a.plan[0];
  const prev = a.plan[a.plan.indexOf(seg) - 1];
  const k = prev ? Math.min(1, (t - seg.at) / 0.25) : 1;      // 0.25 s blend
  for (const act of Object.values(a.actions)) act.setEffectiveWeight(0);
  a.actions[seg.clip].play().setEffectiveWeight(k);
  a.actions[seg.clip].time = (t - seg.at) % a.actions[seg.clip].getClip().duration;
  if (prev && k < 1) { a.actions[prev.clip].play().setEffectiveWeight(1 - k);
    a.actions[prev.clip].time = (t - prev.at) % a.actions[prev.clip].getClip().duration; }
  a.mixer.update(0);                                          // apply weights and times, no clock
  if (seg.path) {                                             // walk: distance = clip ground speed x time
    const d = Math.min(seg.length, (t - seg.at) * seg.speed);
    seg.path.getPointAt(d / seg.length, a.root.position);
  }
}
```

## Route B code (Blender setup + ffmpeg finish)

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
