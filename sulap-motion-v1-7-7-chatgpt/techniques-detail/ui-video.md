# Tile/mockup UI, ketikan & video layer — versi lengkap

Versi lengkap §7–8 `techniques.md` (nomor sub-bab di bawah mengikuti versi lengkap): tile ikon, mockup UI, kamera mengikuti klik UI, ketikan/angka deterministik, video sebagai layer footage. Buka dengan `muse.read` saat menyajikan fitur/UI atau memakai klip video.

---

## 8. Tile ikon & mockup UI


**Tile ikon** (SATU cara menyajikan fitur, bukan bawaan — menu lengkapnya di `opener-konsep.md`;
jumlahnya mengikuti fitur, tidak selalu tiga): rounded-square sekitar 210px, rim border aksen terang 2px,
inner glow yang naik dari bawah (radial di 50% 115%), ikon stroke putih 3.5–4.5 + `drop-shadow`, label
1–2 kata di bawahnya. Masuk dengan `back.out(1.9)` stagger 0.15.

**Mockup UI**: bezel dengan `border-radius` besar + layar `overflow:hidden`; isi mockup memakai FONT &
WARNA PRODUK ASLI (bukan font display) — mockup dinilai sebagai "aplikasinya", bukan hiasan. Elemen hidup
di dalamnya (spektrum, angka, sparkline) digerakkan dari sumber data yang sama dengan latar 3D agar
konsisten. Masuk sebagai OBJEK (naik dari bawah frame, rotateY ±10–24° dengan parent `perspective`),
bukan sebagai kolom layout.

**Animasi UI app/SaaS** — UI dirakit dari komponen, dipakai (kursor/jari/aksi UI), datanya hidup, dan
transisinya dibawa oleh UI (panel mekar, lencana menyusut, karusel jendela): panduan layout-warna-ritme
dan menu gerak ada di `opener-konsep.md` bagian "Animasi UI untuk app & SaaS".

**Kamera mengikuti interaksi UI** — agar demo tidak terasa diam dan jelas apa yang diklik. UI yang
memenuhi frame dengan hanya kursor yang bergerak terasa seperti rekaman layar yang mati, dan klik kecil
tidak terbaca. Bila sebuah klik penting bagi cerita, kamera ikut:

1. **Dekati sebelum klik**: 0,3–0,5 dtk sebelum kursor tiba, kamera zoom ke area target (scale 1,4–2,2,
   `power2.inOut` 0,6–0,9 dtk); target sedikit di atas tengah frame.
2. **Klik yang terbaca**: kursor berhenti sekitar 0,2 dtk, tombol tertekan (scale .92 → 1), sorot tipis
   pada tombol; kamera hampir diam saat klik.
3. **Ikuti hasilnya**: kamera mundur ke wide atau bergeser ke panel yang berubah (0,7–1 dtk), tidak
   melompat.
4. **Pilih, jangan semuanya**: 1–3 klik penting per babak mendapat zoom; klik lainnya cukup di kamera wide
   atau pan pelan. Adegan UI yang memang tenang (dasbor dipamerkan, data terisi) boleh tanpa zoom. Hindari
   zoom masuk-keluar bolak-balik lebih cepat dari sekitar 1,5 dtk — bikin pusing.
5. Halus, tanpa blur radial — berbeda dari zoom yang menghentak.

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
Kursor berada DI DALAM `ui` agar ikut membesar bersama tombolnya. Target yang bersarang di dalam elemen
berposisi lain: hitung posisinya dengan menjumlahkan `offsetLeft/Top` hingga `ui`.

## 9. Ketikan & angka hidup (deterministik)


Efek ketikan hanya untuk teks yang memang diketik di dunia konsep (pesan, perintah, pencarian yang
menjadi inti produk) — bukan kotak input yang dipasang di setiap opener.

- Ketikan: `tl.fromTo(o,{i:0},{i:n, ease:'none', onUpdate: el.textContent =
  str.slice(0, Math.round(o.i))})` — BUKAN setInterval.
- Uptime/counter: `f(t) = base + (t - tStart)`, diformat di render loop.
- Sparkline/spektrum: penjumlahan sinus berbeda frekuensi atas `t` — murah, tampak organik, dan bisa
  direproduksi.

## 9b. Video sebagai layer footage


Motion graphic tidak hanya berisi gambar dan shape: klip video bisa menjadi layer layaknya footage di
After Effects — dipotong, diposisikan, di-mask, di-grade, dan dianimasikan bersama elemen lain. Semua
starter sudah membawa helper `clip()`.

**Kapan video lebih kuat daripada gambar**
- Gerakan nyata yang berfungsi sebagai bukti: rekaman layar produk, orang memakai produk, proses yang
  sedang berjalan, suasana suatu tempat.
- Satu momen penekanan 3–8 dtk — bukan pengganti seluruh motion design. Teks, angka, anotasi, dan
  transisi tetap dianimasikan di atas/sekitar klip.
- Bila gambar diam sudah cukup menjelaskan, pakai gambar (lebih ringan, ekspor lebih cepat).

**Sumber klip** (ditanyakan ke user, sama seperti foto — `opener-konsep.md` "Foto dalam opener")
- File dari user (prioritas): rekaman layar produk, B-roll brand, footage acara.
- Generate lewat MCP Higgsfield bila disetujui — cek biayanya dulu (klip video jauh lebih mahal daripada
  gambar). Paling konsisten: generate gambar dengan gaya proyek, lalu image-to-video.
- Stok berlisensi. Untuk konteks faktual (berita, sejarah, data): klip hasil generate diberi label
  "ilustrasi/rekonstruksi" — jangan disajikan sebagai rekaman asli; wajah orang nyata tidak di-generate.

**Format**
- MP4 H.264 (`yuv420p`, `+faststart`) atau WebM VP9; tanpa suara (musik/VO tetap berupa trek terpisah);
  720p–1080p; potong ke bagian yang dipakai agar ringan.
```bash
ffmpeg -i sumber.mov -ss 2 -t 6 -vf "scale=1920:-2" -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart -an assets/klip.mp4
```
- Hasil akhirnya menjadi `index.html` + folder `assets/` berisi klip; sampaikan hal itu ke user.

**Pola pemakaian** (animasikan PEMBUNGKUSNYA, bukan `<video>`-nya)
- Di dalam perangkat: layar laptop/ponsel pada opener SaaS; kamera menembus ke layar.
- Di dalam wadah: kartu foto, bingkai membulat, lingkaran, huruf raksasa (`clip-path`/mask).
- Layar terbelah: video di satu sisi, klaim/angka di sisi lain.
- Layar penuh dengan lapisan di atasnya: grade/tint palet (`filter` atau lapisan `mix-blend-mode`),
  vignette, teks di area kontras (§1b).
- Waktu: potong `in/out`, `rate` untuk slow/fast motion, `hold` untuk freeze frame di akhir.
- Transisi masuk/keluar sama seperti elemen lain (wipe benda, kartu membesar, match cut).

**API helper** (tersedia di semua starter, setelah baris `window.OPENER=`)
```html
<div class="clipbox" id="box1"><video id="v1" src="assets/klip.mp4" muted playsinline preload="auto"></video></div>
```
```js
clip($('#v1'), {at:4, in:1.5, out:6, rate:1, hold:false});  // at = detik timeline; in/out = potongan sumber
tl.set('#box1', {autoAlpha:1}, 4);                             // tampilkan pembungkus saat klip dimulai
tl.fromTo('#box1', {scale:.8}, {scale:1, duration:1, ease:'power3.out', immediateRender:false}, 4);
```
- Isi video mengikuti jam timeline: saat diputar disinkronkan (dikoreksi bila selisihnya > 0,2 dtk), saat
  scrub/jeda di-seek dengan tepat. Jangan memakai atribut `autoplay`/`loop` dan jangan memanggil `play()`
  sendiri.
- `OPENER.seekFrame(t)` men-seek timeline SEKALIGUS menunggu frame klip siap; `snap.mjs` dan
  `export-frames.mjs` memakainya secara otomatis, dan menunggu `OPENER.clipsReady()` sebelum mulai.
- Sembunyikan pembungkus di luar rentang klip (`autoAlpha`) — di luar rentang, video dijeda.

**Hal yang perlu dijaga**
- Paling banyak 2–3 klip tampil bersamaan; klip besar yang tak terlihat tetap di-decode.
- Ekspor MP4 menjadi lebih lambat karena setiap frame menunggu decoder video.
- Selisih ±1 frame saat diputar real-time itu wajar; hasil ekspor tetap presisi per frame.
- Periksa hasilnya dengan `snap.mjs` di detik yang ada klipnya, jangan hanya di browser.
