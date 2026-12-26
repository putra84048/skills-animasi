# Low-poly shorts — Route A: three.js

Open when building the look by hand in three.js: project setup, renderer, cast driving, post chain, and the two code snippets.

1. Make the project at the master size: `node TOOLS/new.mjs my-short --size 1080x1920 --fps 30 --dur 38` (16:9: `--size 1920x1080`). Put the character GLB, the animation library GLB, furniture GLBs and textures in `my-short/assets/`. Use only uncompressed GLB (no Draco / Meshopt / KTX2) under about 8 MB each.
2. Voice and words: `node TOOLS/captions.mjs my-short --audio audio/voice.wav --script script.txt --max-words 4` (Bright) or `--max-words 5` (Moody). Then cut `words.json` into clauses (Motion law) and write a shot table: clause, literal picture, set, cast + clip, camera, callout, transition, start / end from the word times.
3. Renderer: `new THREE.WebGLRenderer({ canvas: film, antialias: false, preserveDrawingBuffer: true })`, `setPixelRatio(1)`, size = master. `shadowMap.enabled = true`, type `PCFSoftShadowMap` (Moody only casts). Output sRGB, tone mapping off (the final pass does a soft shoulder).
4. Low-res target: `WebGLRenderTarget(RW, RH, { type: HalfFloatType, depthBuffer: true, minFilter: LinearFilter, magFilter: LinearFilter })` with RW x RH = 320 x 568 (Bright) or 270 x 480 (Moody), swapped for 16:9. The depth buffer is not optional: without it hair draws over faces and far walls over people.
5. Materials: keep the pack's `MeshStandardMaterial`; set roughness 0.8 to 1, metalness 0 for cloth, walls and floors; `flatShading` only for primitive fallbacks. If the character GLB stores a mask in vertex colours, switch `vertexColors` off or heads render black. Screens, lamps, neon: `MeshBasicMaterial` (they feed the bloom). Moody: nothing else may exceed 0.8 luminance.
6. Cast: load the character pack once in `FILM.ready`, `SkeletonUtils.clone()` per person, one `AnimationMixer` per person. In `renderAt(t)` call `mixer.setTime(localTime)` with a manual cross-fade (weights from t) for the 0.25 s blends. Re-bind hair and accessories to the body's own skeleton. Face: a `CanvasTexture` sheet, cell chosen from t. The mixer only rewrites a bone when its sampled value changed, so head turns added on top pile up on held poses: call `skeleton.pose()` and sample the clip tracks yourself each frame if you add offsets (`track.createInterpolant().evaluate(time)` per track, written to the bone every frame).
7. Sets: build each set once as a `Group` (room box with ceiling, furniture, lamps) and toggle visibility per shot; shot-specific dressing hangs on a child group. Light rigs exactly as in `detail/low-poly-fingerprint.md`; in Moody re-aim the warm spot at the current shot's subject every frame.
8. Cameras: one `PerspectiveCamera` whose position, target, FOV and roll are pure functions of `(shot, t)`; ease with in-out cubic; keep the camera inside rooms.
9. Post chain, in this order: scene into the low-res target, then bloom (half-res bright pass plus blur) at internal resolution, then ONE full-size pass that samples the target bilinearly and applies sharpen, chroma fringe, bloom add, soft shoulder, grade, vignette. Transitions (push, blinds, mosaic, flash) mix two low-res targets before the final pass, like a real capture.
10. Overlay: a second 2D canvas, master size, on top of `film`: captions from `captions.json`, callouts projected from the 3D anchor (`vector.project(camera)`), banners, panels. Clamp callouts to 14 to 86% of width and 8 to 90% of height.
11. Check: `node TOOLS/preview.mjs my-short --t 2.0`, then `--sheet 12`; fix (L7); `node TOOLS/mix.mjs my-short --voice audio/voice.wav --cues cues.json` and `node TOOLS/render.mjs my-short --audio out/mix.m4a`.

Snippet 1, the full-size final pass (drop it on a fullscreen quad with an orthographic camera):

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
