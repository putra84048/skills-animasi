# Detail: tile ikon, kamera UI, video sebagai layer

Pasangan `techniques.md` §7–§8. Aturan mockup, kamera mengikuti klik, dan kapan video dipakai ada di dokumen utama; file ini hanya spesifikasi tile, kode kamera, dan detail teknis video.

## Tile ikon — spesifikasi

Rounded-square sekitar 210px, rim border aksen terang 2px, inner glow yang naik dari bawah (radial di 50% 115%), ikon stroke putih 3.5–4.5 + `drop-shadow`, label 1–2 kata di bawahnya. Masuk dengan `back.out(1.9)` stagger 0.15.

## Kamera mengikuti klik UI — kode

```js
/* ui = pembungkus seluruh UI + kursor (position:relative; transform-origin:0 0), berada di dalam
   frame yang overflow:hidden. target = elemen di dalam ui (ui sebagai offsetParent). */
const camTo=(ui,target,at,{s=1.8,dur=.8,fy=.45}={})=>{
  const W=ui.offsetWidth,H=ui.offsetHeight;
  const cx=target.offsetLeft+target.offsetWidth/2, cy=target.offsetTop+target.offsetHeight/2;
  tl.to(ui,{x:W/2-cx*s,y:H*fy-cy*s,scale:s,duration:dur,ease:'power2.inOut'},at);};
const camWide=(ui,at,dur=.9)=>tl.to(ui,{x:0,y:0,scale:1,duration:dur,ease:'power2.inOut'},at);
/* pola: camTo(ui,btn,T-.5) → klik di T → camWide(ui,T+.6) atau camTo(ui,panelBaru,T+.6,{s:1.3}) */
```

Target yang bersarang di dalam elemen berposisi lain: hitung posisinya dengan menjumlahkan `offsetLeft/Top` hingga `ui`.

## Video sebagai layer — format dan pola

Format: MP4 H.264 (`yuv420p`, `+faststart`) atau WebM VP9; tanpa suara (musik/VO tetap berupa trek terpisah); 720p–1080p; potong ke bagian yang dipakai agar ringan.

```bash
ffmpeg -i sumber.mov -ss 2 -t 6 -vf "scale=1920:-2" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart -an assets/klip.mp4
```

Pola pemakaian (animasikan PEMBUNGKUSNYA, bukan `<video>`-nya):

- Di dalam perangkat: layar laptop/ponsel pada opener SaaS; kamera menembus ke layar.
- Di dalam wadah: kartu foto, bingkai membulat, lingkaran, huruf raksasa (`clip-path`/mask).
- Layar terbelah: video di satu sisi, klaim/angka di sisi lain.
- Layar penuh dengan lapisan di atasnya: grade/tint palet (`filter` atau lapisan `mix-blend-mode`), vignette, teks di area kontras (`techniques.md` §1b).
- Waktu: potong `in/out`, `rate` untuk slow/fast motion, `hold` untuk freeze frame di akhir.
- Transisi masuk/keluar sama seperti elemen lain (wipe benda, kartu membesar, match cut).

## Video sebagai layer — API helper

Tersedia di semua starter, setelah baris `window.OPENER=`:

```html
<div class="clipbox" id="box1"><video id="v1" src="assets/klip.mp4" muted playsinline preload="auto"></video></div>
```

```js
clip($('#v1'), {at:4, in:1.5, out:6, rate:1, hold:false});  // at = detik timeline; in/out = potongan sumber
tl.set('#box1', {autoAlpha:1}, 4);                             // tampilkan pembungkus saat klip dimulai
tl.fromTo('#box1', {scale:.8}, {scale:1, duration:1, ease:'power3.out', immediateRender:false}, 4);
```

- `OPENER.seekFrame(t)` men-seek timeline SEKALIGUS menunggu frame klip siap; `snap.mjs` dan `export-frames.mjs` memakainya secara otomatis, dan menunggu `OPENER.clipsReady()` sebelum mulai.
- Sembunyikan pembungkus di luar rentang klip (`autoAlpha`) — di luar rentang, video dijeda.
