# Detail: S07 code snippets

Source lines 3145-3561 of boris-3d-skill.md (pre-curation 2026-12-16), preserved verbatim. Open with `muse.read` when implementing Route A (three.js).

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
