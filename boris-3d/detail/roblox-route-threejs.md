# Roblox-style story shorts — Route A three.js detail

Full three.js build for S15 in `styles/roblox-style-story-shorts.md`, including the avatar, scared-face, and auto-dolly snippets and the clip check. Open when hand-rolling a short in three.js.

### Route A: three.js

1. `node TOOLS/new.mjs shoe-lies --size 1080x1920 --fps 30 --dur 40`. Put the voice in `audio/voice.wav`, then `node TOOLS/captions.mjs shoe-lies --audio audio/voice.wav --script script.txt --max-words 6` for `words.json` and `captions.json`. Set `FILM.duration` = last word end + 0.5 s.
2. Beat list at the top of `shots.js`: one beat per clause with start time (a word start from `words.json`), location, who, pose, face, camera type, prop, sound. 25 to 45 shots.
3. Renderer: `WebGLRenderer({ canvas: film, antialias: true })`, pixel ratio 1, `shadowMap.enabled = true` with `PCFSoftShadowMap`, `toneMapping = ACESFilmicToneMapping`, `toneMappingExposure` from the rig (1.05 day and indoor, 1.0 night), `outputColorSpace = SRGBColorSpace`.
4. Geometry: `RoundedBoxGeometry` from `three/addons/geometries/RoundedBoxGeometry.js` (segments 3), cached per size. All avatar parts `castShadow` and `receiveShadow`.
5. Avatar: build the Cast table in `detail/roblox-fingerprint-cast.md` as nested groups (root -> tilt group -> hips group at y 2 -> torso, arm pivots, leg pivots, neck -> head). A pose is a function of (t, time since the pose started) returning rotations for both arms, both legs and the head plus body offsets; blend from the previous pose over 0.22 s (snippet 1).
6. Faces: one 512x512 canvas per expression, drawn once at load (snippet 2), wrapped in a `CanvasTexture` with `anisotropy = renderer.capabilities.getMaxAnisotropy()`, mipmaps on, `premultiplyAlpha` on; the face plane material is `MeshStandardMaterial({ transparent: true, alphaTest: 0.01, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })`. Swap `material.map` on the face key.
7. Locations: functions that build each room or outdoor area at its x offset and return its light rig; at each cut set the hemisphere, sun (position = location centre + [12, 30, 16]), ambient, background and fog for the shot's location.
8. Camera: per shot `{ t0, pos, look, fov: 50 }` where pos and look may follow an avatar (head position + offset each frame). Apply the auto dolly (snippet 3) unless the shot has an explicit move. Run a camera-inside-geometry test at the shot's first and last frame.
9. Overlay: a 2D canvas over `#film` with the vignette (radial gradient, alpha 0.28), floating counters and labels, then the captions from `captions.json` on top. Load the caption font in `FILM.ready`.
10. Test: `node TOOLS/preview.mjs shoe-lies --t 2.0`, then `--sheet 12` (look at every shot's middle frame: subject in frame, face readable, nothing between camera and face, right room lit). Write `cues.json` (booms at punchline word ends + 0.05 s, pops, whooshes), then `node TOOLS/mix.mjs shoe-lies --voice audio/voice.wav --cues cues.json` (add `--music` if used) and `node TOOLS/render.mjs shoe-lies --audio out/mix.m4a`.

Snippet 1, the six-part avatar:

```js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const std = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
function block(w, h, d, r, mat, y, parent) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat);
  m.position.y = y; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
export function avatar({ skin = '#f2c99b', shirt = '#2b62d9', pants = '#1d1f2a', sleeve = 0.8 } = {}) {
  const root = new THREE.Group(), hips = new THREE.Group(); hips.position.y = 2; root.add(hips);
  block(2, 2, 1, 0.1, std(shirt), 1, hips);                         // torso
  const J = {};
  for (const [k, x] of [['la', 1.5], ['ra', -1.5]]) {               // arms hang from the shoulder
    const g = new THREE.Group(); g.position.set(x, 1.5, 0); hips.add(g); J[k] = g;
    if (sleeve > 0) block(1, sleeve, 1, 0.08, std(shirt), 0.5 - sleeve / 2, g);
    block(0.98, 2 - sleeve, 0.98, 0.08, std(skin, 0.5), 0.5 - sleeve - (2 - sleeve) / 2, g);
  }
  for (const [k, x] of [['ll', 0.5], ['rl', -0.5]]) {               // legs hang from the hips
    const g = new THREE.Group(); g.position.x = x; hips.add(g); J[k] = g;
    block(1, 2, 1, 0.08, std(pants), -1, g);
  }
  const neck = new THREE.Group(); neck.position.y = 2; hips.add(neck); J.hd = neck;
  const head = new THREE.Group(); head.position.y = 0.62; neck.add(head);
  block(1.25, 1.2, 1.2, 0.3, std(skin, 0.5), -0.6, head);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.08), FACE_MAT());   // see step 6
  face.position.set(0, -0.62, 0.606); head.add(face);
  return { root, hips, J, face };
}
```

Snippet 2, one face drawn in code (the "scared" row):

```js
function drawScared(g) {                     // g = 2D context of a 512x512 canvas
  g.clearRect(0, 0, 512, 512); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#111';
  for (const [x, s] of [[176, -1], [336, 1]]) {
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 210, 50, 0, 7); g.fill();
    g.lineWidth = 10; g.stroke();                                   // eye outline
    g.fillStyle = '#111'; g.beginPath(); g.arc(x + 22, 216, 16, 0, 7); g.fill();   // pupils glance right
    g.lineWidth = 12; g.beginPath();                                // worried brow: inner end up
    g.moveTo(x + s * 55, 140); g.lineTo(x - s * 25, 112); g.stroke();
  }
  g.lineWidth = 12; g.beginPath(); g.moveTo(186, 365);              // wavy mouth, 3 waves over 140 px
  for (let i = 1; i <= 6; i++) g.quadraticCurveTo(186 + i * 23.3 - 11.7, 365 + (i % 2 ? -14 : 14), 186 + i * 23.3, 365);
  g.stroke();
  g.fillStyle = '#7fc8ff'; g.beginPath();                           // sweat drop at the top right
  g.moveTo(420, 120); g.quadraticCurveTo(445, 165, 420, 180); g.quadraticCurveTo(395, 165, 420, 120); g.fill();
}
```

Snippet 3, the automatic camera move:

```js
// shot = { t0, t1, pos: Vector3, look: Vector3 }, index i; numbers from the Motion law
function autoDolly(shot, i, autoCount, t, pos, look) {
  const len = Math.max(0.05, shot.t1 - shot.t0), u = Math.min(1, Math.max(0, (t - shot.t0) / len));
  const punch = len < 1.0, out = !punch && autoCount % 5 === 0;
  const amt = punch ? 0.12 : Math.min(0.30, Math.max(0.12, 0.175 * len));
  const k = punch ? 1 - (1 - u) ** 2 : (u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2);
  const dir = look.clone().sub(pos), d = dir.length(); dir.normalize();
  pos.addScaledVector(dir, d * amt * (out ? 1 - k : k));
  const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  const ph = i * 2.399;                                             // a different float per shot
  pos.addScaledVector(side, d * 0.012 * Math.sin(ph) * (u - 0.5) * 2);
  pos.y += d * 0.012 * Math.cos(ph) * 0.5 * Math.sin(u * Math.PI);
}
```

**Clip check (write it into the page as a debug function, run it on each shot's middle frame):** collect the world bounding boxes of every non-avatar mesh. CAM = the camera position inside any box (shrunk 0.05 u). CLIP = an avatar's torso or head box overlapping a prop box by 0.4 u or more on all three axes. CUT = the subject's head centre projects outside x 0.08 to 0.92 or y 0.25 to 0.95 of the frame. HIDDEN = a ray from the camera to the face centre hits a non-avatar mesh first. Fix every CAM, CUT and HIDDEN, and every CLIP of 0.4 u or more.
