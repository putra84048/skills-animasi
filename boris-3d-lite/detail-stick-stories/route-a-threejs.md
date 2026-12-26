# Stick stories — Route A three.js (full)

Detail for `stick-stories.md` (S09). Open with `muse.read` when building that part.

### Route A: three.js

1. `node TOOLS/new.mjs what-if-faces --size 1920x1080 --fps 30 --dur 90` (9:16: `--size 1080x1920`). Write the script, record or generate the voice into `audio/voice.wav`, then `node TOOLS/captions.mjs what-if-faces --audio audio/voice.wav --script script.txt --max-words 4` to get `words.json` (word times drive every cut and gesture; you need it even with captions off).
2. Write the storyboard as a JS array in `shots.js`: `{ from: 'first words', t0, t1, place, framing, build }`. Resolve each `from` to a time with `words.json` (search after the previous shot's words so repeated phrases do not land early). Cut 2 to 6 frames (24 fps) before the first word.
3. Renderer: `WebGLRenderer({ canvas: film, antialias: true })`, `setPixelRatio(1)`, size = FILM size, `outputColorSpace = SRGBColorSpace`, `toneMapping = NoToneMapping` (flat hex colours must come out exact). Render the scene into a `WebGLRenderTarget` with `samples: 4`, then one full-screen post pass (bloom, vignette, grain), then a 2D overlay canvas on top for letterbox, HUD and text.
4. Materials: `MeshBasicMaterial` everywhere (no lights in the scene), `depthWrite: true` for opaque cards; each figure's parts get z steps of 0.0005 m inside the figure (back hair, far arm, legs, torso, garment, neck, head, face, front hair, hat, near arm) so they never z-fight. Practical glows: a `CanvasTexture` radial gradient on a plane with `AdditiveBlending`.
5. Time: `const tq = Math.floor(t * 24 + 1e-6) / 24;` drives every pose, face, gesture and count (on 1s at 24). Camera nudges may use continuous `t`. All randomness from a seeded PRNG keyed by shot and frame.
6. Camera: `PerspectiveCamera`, FOV from the framing table, but widen it to cover the full 1080 frame including bars: `fovFull = 2 * atan(tan(fov/2) * 1080/960)`. Place it at the subject's head height (y), at z = subject z + picture height / 2 / tan(fov/2); look straight down -z. Nudge = dolly toward the subject by 3 % of that distance.
7. Sets: build each place as a function returning a `Group` of cards at the z table depths. Paint wall, floor, window views and big props into `CanvasTexture`s at build time; the DOF is baked per shot: when a shot starts, repaint each layer texture with `ctx.filter = 'blur(Npx)'` where N comes from the framing and the layer's distance (snippet 3). Exteriors always include a sky card at z -35 and a far layer.
8. Cast: build the figure from the table (snippet 1): flattened `CapsuleGeometry` limbs, `CircleGeometry` head, rounded-rect torso, clothes as shapes with an outline copy 0.022 D larger behind. Build the rim twin from the same function in the rim colour, offset 0.06 D toward the light and 0.002 m behind; pose both with the same pose call every frame.
9. Faces: draw the face parts on a 256x256 `CanvasTexture` per character per frame where the face changes (cache by expression + blink + mouth-open); the face plane sits 0.001 m in front of the head disc; scale 1.3x in close-ups.
10. Post pass (snippet 2) order: bloom (threshold 0.90, add 0.18 of a 1/4-size blurred bright pass) -> vignette multiply -> grain -> composite overlay canvas. Clean look: bloom 0.10 at 0.92, DOF halved, vignette 0.18, grain 0.
11. Overlay canvas (2D, same size, absolutely positioned over `#film`): letterbox bars (60 px, or 128 px in scope stretches, eased 4 in / 5 out), pills, tags, labels, counters, ring, maps and the optional captions, all drawn from `t`. Load fonts with `FontFace` into `window.FILM.ready`.
12. Check: `node TOOLS/preview.mjs what-if-faces --t 2.0` on the first shot, then `--sheet 12`. Fix, then mix (`node TOOLS/mix.mjs what-if-faces --voice audio/voice.wav --music audio/music.mp3 --cues cues.json`, with `blip`, `whoosh`, `pop`, `click`, `thud`, `riser`, `ding` cues on visible events) and `node TOOLS/render.mjs what-if-faces --audio out/mix.m4a`. Draft first with `--scale 0.5`.

Snippet 1, a stick figure with its rim twin (my own code):

```js
import * as THREE from 'three';
const D = 1.70 / 5.35, u = k => k * D;                     // head diameter in metres
const flat = c => new THREE.MeshBasicMaterial({ color: c });
function limb(len, w, mat, z) {                           // capsule hanging down from its pivot
  const g = new THREE.CapsuleGeometry(w / 2, Math.max(0.001, len - w), 4, 12);
  g.translate(0, -len / 2 + w / 2, 0);
  const m = new THREE.Mesh(g, mat); m.scale.z = 0.01; m.position.z = z; return m;
}
export function stick(color) {                             // color: '#0b080e' or a rim colour
  const m = flat(color), far = color === '#0b080e' ? flat('#2f2333') : m;
  const root = new THREE.Group(), hip = new THREE.Group(); hip.position.y = u(2.41); root.add(hip);
  const J = { hip };
  for (const [s, mat, z] of [[1, far, 0.003], [-1, m, 0.007]]) {   // far leg, near leg
    const th = new THREE.Group(); th.position.x = s * u(0.13); hip.add(th); th.add(limb(u(0.85), u(0.25), mat, z));
    const sh = new THREE.Group(); sh.position.y = -u(0.85); th.add(sh); sh.add(limb(u(1.56), u(0.25), mat, z));
    J[s > 0 ? 'thighF' : 'thighN'] = th; J[s > 0 ? 'shinF' : 'shinN'] = sh;
  }
  const torso = new THREE.Mesh(new THREE.PlaneGeometry(u(0.52), u(1.80)), m);
  torso.position.set(0, u(0.86), 0.010); hip.add(torso);
  const head = new THREE.Mesh(new THREE.CircleGeometry(D / 2, 48), m);
  head.position.set(0, u(1.72 + 0.22 + 0.5), 0.016); hip.add(head); J.head = head;
  // arms: shoulder pivots at y = u(1.62), x = +-u(0.26); upper u(0.92), fore u(0.87), same limb() calls
  return { root, J };
}
// rim twin: const rim = stick('#f8ba74'); rim.root.position.set(dx * u(0.06), dy * u(0.06), -0.002)
// relative to the black figure, with [dx, dy] = the place's light direction; pose(fig.J, p) and pose(rim.J, p) every frame.
```

Snippet 2, the final pass (vignette formula and grain from the Fingerprint):

```js
const post = new THREE.ShaderMaterial({
  uniforms: { tScene: { value: null }, tBloom: { value: null }, bloom: { value: 0.18 },
              vig: { value: 0.36 }, grain: { value: 0.035 }, frame: { value: 0 }, aspect: { value: 16 / 9 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D tScene, tBloom; uniform float bloom, vig, grain, frame, aspect; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + frame * 13.7) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tScene, vUv).rgb + texture2D(tBloom, vUv).rgb * bloom;
      vec2 d = (vUv - .5) * vec2(1920., 1920. / aspect);
      c *= max(0., 1. - vig * pow(length(d) / 960., 1.6));
      float l = dot(c, vec3(.299, .587, .114));
      c += (h(gl_FragCoord.xy) - .5) * grain * (1. - l * .5);
      gl_FragColor = vec4(c, 1.); }` });
// frame = Math.floor(t * 30): new grain every delivered frame, same grain for the same t.
```

Snippet 3, per-shot depth blur baked into layer textures:

```js
// sigma at 1080 px: background 1 (ws), 3-5 (ms), 11 (cu); foreground cards 7-10. Clean look: half.
function sigmaFor(framing, layerZ, look) {
  const base = { ecu: 14, cu: 11, mcu: 7, ms: 4, mls: 2, ls: 1.5, ws: 1 }[framing] ?? 1;
  const k = layerZ > 0.5 ? Math.min(10, base * 0.9 + 3) : base * Math.min(1, Math.abs(layerZ) / 3.5);
  return k * (look === 'clean' ? 0.5 : 1) * (FILM.height / 1080);
}
function paintLayer(layer, sigma) {               // layer = { canvas, tex, draw(ctx) }
  const ctx = layer.canvas.getContext('2d');
  ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
  ctx.filter = sigma > 0.3 ? `blur(${sigma.toFixed(1)}px)` : 'none';
  layer.draw(ctx); ctx.filter = 'none'; layer.tex.needsUpdate = true;
}
// call paintLayer for each layer only when the shot index changes (cache the last index), never per frame.
```
