# Route A: three.js

### Route A: three.js

1. **Project.** `node TOOLS/new.mjs my-video --size 1080x1920 --fps 30 --dur 40` (16:9: `--size 1920x1080`). Voice in `audio/voice.wav`, then `node TOOLS/captions.mjs my-video --audio audio/voice.wav --script script.txt --max-words 2` (K3, K4). Write the storyboard table first: one row per clause with time, words, literal picture, set, framing, camera move, faces, the event on the stressed word, transition, sfx.
2. **Renderer.** In `shots.js`: `WebGLRenderer({ canvas: document.getElementById('film'), antialias: false, preserveDrawingBuffer: true })`, `setPixelRatio(1)`, `setSize(FILM.width, FILM.height, false)`, `shadowMap.type = THREE.PCFSoftShadowMap`, `toneMapping = THREE.NoToneMapping`. Render into a `WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 })` with a `DepthTexture`, then the post chain to the canvas. `FILM.ready` awaits `document.fonts.load('800 72px Inter')`, `words.json`, `captions.json` and all face textures.
3. **Materials and ink.** `MeshStandardMaterial` roughness 0.82 (plastic 0.3 to 0.5, metal metalness 0.4 to 0.7), smooth shading (never `flatShading`), shared per colour. Emissive only on real light sources, emissiveIntensity 1 to 2 so they pass the bloom threshold. Patterns from small seeded `CanvasTexture`s, never photos. Outlines: an inverted hull child per solid mesh, `MeshBasicMaterial({ color: '#2a1d17', side: THREE.BackSide })`, vertices pushed out along normals by the world width (`transformed += normal * width;` in `onBeforeCompile`). Skip glass, particles and parts under 2 cm; use rounded boxes or merged vertices so hulls do not split at corners.
4. **Cast.** One build function per spec (cast-and-face detail), posed every frame from keyed poses: a sorted list of { t, pose, dur } blended with outCubic, constant between keys. Draw every expression once (open, half-lid and shut variants) into its own canvas at load; the face layer is a second sphere at 1.004 R with planar UVs (snippet 1) whose `map` the timeline sets each frame.
5. **Lights per mood** (key directional from dir, fill from the opposite front side, rim from behind and above, `HemisphereLight(sky, ground, int)`; only the key casts shadows):

| Rig | key hex / int / dir | fill hex / int | rim hex / int | hemi sky / ground / int |
|---|---|---|---|---|
| neutral | #fff1dc / 2.4 / [3, 6, 4] | #bcd2ff / 0.55 | #ffffff / 1.1 | #dfe9ff / #8a7a6a / 0.55 |
| interior | #ffd9a8 / 2.2 / [2.5, 5, 3] | #9fb4e8 / 0.5 | #ffe6c0 / 1.2 | #d9d2c4 / #5a4636 / 0.5 |
| day | #fff4e0 / 2.9 / [6, 9, 5] | #a9cfff / 0.6 | #ffffff / 0.9 | #bfe3ff / #c9b48a / 0.75 |
| sunset | #ffb46b / 2.6 / [-6, 3, 4] | #7f8fe0 / 0.55 | #ffd0a0 / 1.4 | #ffcf9e / #5a3c4a / 0.45 |
| night | #a8c4ff / 1.1 / [-3, 6, 4] | #3c4f9a / 0.45 | #9fd8ff / 1.3 | #28356b / #141020 / 0.35 |
| one bulb | 0, plus a warm #ffc985 spot from the bulb with a visible cone | #3a4670 / 0.18 | #ffd7a0 / 0.6 | #3a3530 / #141010 / 0.16 |
| neon | #c9b6ff / 0.6 / [2, 6, 4] | #3a2a7a / 0.4 | #ff5fc0 / 1.6 | #3b2a6a / #0c0818 / 0.3 |
| alarm | #ff5a4a / 2.2 / [2, 6, 3] | #6a1a2a / 0.5 | #ff8a7a / 1.2 | #5a1a22 / #200808 / 0.4 |

   The hero is lit by the scene, never by a private spotlight. Sky domes are gradient spheres: day #4a9be0 to #cfeaff, dusk #2c3a78 to #ff9e6b, night #060a1c to #1d2b58 with 600 stars. Shadow box half-width 6 m indoors, 14 to 20 m outdoors.
6. **Sets.** Room shell, then dress what this camera sees: 12+ rounded props, 2+ emissive practicals, about 6 real `PointLight`s at most, one ticking element as a pure function of t, a blurred foreground piece, a joke sign on a `CanvasTexture`. One set function shared by the shots that use it.
7. **Camera.** `PerspectiveCamera`, near 0.05, far 400. From the framing table: frame width at the subject = head diameter / head-width %, frame height = width x 16/9, distance = (height / 2) / tan(FOV / 2); shift the look-at so the head centre sits at the table's % from the top. Add creep, pushes, exit push and drift as functions of t.
8. **Transitions.** Render outgoing and incoming shots into two targets and mix in the final pass (dissolve 6 frames ending on the sentence's first word, both cameras moving); whip = both images slide one frame width with a horizontal smear over 12 frames; flash = white overlay 4 frames.
9. **Post chain, in order:**
   1. DOF: circle of confusion c = clamp(aperture x |z - focus| / z, 0, 1), aperture 0.12 (Clean x 0.45), focus = distance to the subject's eyes; gather at half size with about 40 golden-angle taps; blur radius = 64 x c px at 1920 tall. That gives about 15 px on a far background in a CU (1 to 1.5 % of the width) and heavy blur within 1 m of the lens. Wides: aperture 0.04 to 0.06. Rack focus 2 to 5 frames (10 for a slow pull).
   2. Bloom: bright pass `c * smoothstep(th, th + 0.3, max(r, g, b))`, th 0.82 (Clean 0.88); Gaussian blurs at 1/2 and 1/4 size; add (half x 0.65 + quarter x 0.55) x bloom (0.32 / 0.20).
   3. Sharpen: `c + 1.5 x 0.12 x (c - mean of 4 neighbours)`.
   4. Soft shoulder, then grade (saturation, tint, lift; alarm wash tint [1 + 0.35k, 1 - 0.25k, 1 - 0.25k], k ramping over 4 frames).
   5. Vignette: darken by vignette x smoothstep(0.1, 0.78, 1.7 r^2), r = aspect-corrected distance from the centre.
   6. sRGB, then grain: per-pixel hash noise centred on 0 x 0.006, seeded by frame number.
   Shortcut: `EffectComposer` with `BokehPass`, `UnrealBloomPass` (strength 0.35, radius 0.4, threshold 0.82 as untested starting values) and one `ShaderPass` for steps 3 to 6.
10. **Captions.** A 2D canvas exactly FILM.width x FILM.height over `#film`, cleared each frame, drawing the caption active at t from `captions.json` (snippet 2, below); split entries longer than 2 words.
11. **Check and render.** `node TOOLS/preview.mjs my-video --t 2.0`, then `--sheet 12` (K7). Stills per shot at start + 0.25 s, each stressed word + 2 frames, end - 0.1 s; six frames 1/30 s apart around every gesture, walk, swap and transition. Then `cues.json`, `node TOOLS/mix.mjs my-video --voice audio/voice.wav --cues cues.json`, `node TOOLS/render.mjs my-video --audio out/mix.m4a` (K5, K6).

Snippet 1: a painted face and its planar projection (illustrative).

```js
function drawFace(spec, lid = 0) {                    // 512x512, numbers from the face table
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = '#2a1d17';
  for (const [i, x] of [[0, 184], [1, 328]]) {
    const e = spec.eyes[i] || spec.eyes[0], y = e.y ?? 254;
    if (lid >= 1) { g.beginPath(); g.ellipse(x, y + 6, e.rx * .9, 10, 0, .15, Math.PI - .15); g.stroke(); continue; }
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, e.rx, e.ry, 0, 0, 7); g.fill();
    g.fillStyle = '#2a1d17'; g.beginPath(); g.arc(x, y, e.p, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - e.p * .36, y - e.p * .36, e.p * .26, 0, 7); g.fill();
    if (lid > 0) { g.fillStyle = spec.skin; g.fillRect(x - e.rx - 6, y - e.ry - 6, 2 * e.rx + 12, (2 * e.ry + 6) * lid); }
    g.beginPath(); g.ellipse(x, y, e.rx, e.ry, 0, 0, 7); g.stroke();
  }
  spec.brows?.(g); spec.mouth?.(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function faceShell(R) {                               // front half only, UV = planar projection along +z
  const geo = new THREE.SphereGeometry(R * 1.004, 64, 48, 0, Math.PI);   // phi 0..pi = the +z half
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / (2 * R), .5 + p.getY(i) / (2 * R));
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ transparent: true, roughness: .78, depthWrite: false }));
}
```

In three.js the sphere's phi range 0 to pi is the +z half; check it on a test frame anyway. A swap at time T shows the half-lid texture at T - 2F, shut at T - F, the new face at T. Moving pupils: draw them as small ink discs parented to the head instead of baking them.

Snippet 2: the caption layer (illustrative). Acting keys follow the same pattern: compute each word time once from `words.json`, then key the gesture end at word - 4F and the face at word - 2F; between keys the pose is constant.

```js
function drawCaption(ctx, t, W, H) {
  ctx.clearRect(0, 0, W, H);
  const c = CAPS.find(c => t >= c.start - 3 / 30 && t < c.until); if (!c) return;
  const v = H > W, size = v ? 72 : 86, y = H * (v ? .705 : .80);
  ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = size * .18; ctx.shadowOffsetY = size * .06;
  ctx.strokeStyle = '#000000'; ctx.lineWidth = size * .2; ctx.strokeText(c.text, W / 2, y);
  ctx.shadowColor = 'transparent'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = size * .055;
  ctx.strokeText(c.text, W / 2, y); ctx.fillStyle = '#ffffff'; ctx.fillText(c.text, W / 2, y);
}
```
