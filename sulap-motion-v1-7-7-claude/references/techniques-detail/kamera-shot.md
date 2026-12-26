# Detail: rig ukuran shot

Pasangan `techniques.md` §3. Kosakata shot, target, tempo, lapisan, dan daftar periksa ada di dokumen utama; file ini hanya kode rig-nya. Starter explainer sudah punya padanannya: `look()` = shot ke suatu titik, `home()` = wide.

```js
const CAM = {s:1, fx:W/2, fy:H/2};                       // skala + titik fokus (koordinat dunia)
const shot  = (at, dur, s, fx, fy, ease='power2.inOut') => tl.to(CAM, {s, fx, fy, duration:dur, ease}, at);
const cutTo = (at, s, fx, fy) => tl.set(CAM, {s, fx, fy}, at);   // lompat di titik cut
// ukuran berdasarkan elemen: fill ≈ porsi frame yang diisi target (close-up besar, medium close-up sedang)
const rectIn = (el, root) => { let x = 0, y = 0, n = el;
  while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return {x, y, w: el.offsetWidth, h: el.offsetHeight}; };          // elemen SVG: gunakan getBBox()
const frameOn = (el, fill) => { const r = rectIn(el, world);
  return [Math.max(1, Math.min(W * fill / r.w, H * fill / r.h)), r.x + r.w / 2, r.y + r.h / 2]; };
// di dalam render(t):
function applyCam(t){
  const s = CAM.s * (1 + .01 * Math.sin(t * .7));                  // napas halus di atas shot (opsional)
  let tx = W/2 - CAM.fx * s, ty = H/2 - CAM.fy * s;
  tx = Math.min(0, Math.max(W - W * s, tx)); ty = Math.min(0, Math.max(H - H * s, ty));   // tepi dunia tidak tersingkap
  world.style.transform = `translate(${tx}px,${ty}px) scale(${s})`; }
// contoh: shot(T, .8, ...frameOn($('#judul'), .6)); shot(T + 2, .7, 1, W/2, H/2);
```
