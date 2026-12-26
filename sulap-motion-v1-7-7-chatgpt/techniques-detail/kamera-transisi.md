# Motion blur, kamera & transisi — versi lengkap

Versi lengkap §2–4 `techniques.md` (nomor sub-bab di bawah mengikuti versi lengkap): motion blur SVG, push-through, rig ukuran shot, pan 3D, prioritas & menu transisi, light leak. Buka dengan `muse.read` saat membangun rig kamera atau memilih transisi.

---

## 2. Motion blur berarah — `feGaussianBlur` SVG


`filter: blur()` milik CSS mengaburkan ke segala arah → terlihat "tidak fokus". Motion blur ala AE
mengaburkan SEARAH gerakan. `feGaussianBlur` menerima `stdDeviation="x y"` secara terpisah:

```js
// buat <filter> sekali per tween, perlebar kotaknya (bawaannya memotong ekor)
f.setAttribute('x','-70%'); f.setAttribute('y','-70%');
f.setAttribute('width','240%'); f.setAttribute('height','240%');
// tween nilai 30→0 saat masuk, 0→50 saat keluar; sumbunya mengikuti arah gerak
blur.setAttribute('stdDeviation', `${v} ${v*0.08}`);   // gerak horizontal
```

Pasang filter ketika tween dimulai dan LEPAS ketika selesai (`filter:'none'`) — elemen yang terus
memakai filter SVG dirasterisasi ulang di setiap frame, dan itu mahal.

## 3. Kamera: push-through (opsional, harus ada alasannya)


Salah satu transisi dari menu §4c — jatahnya sekitar 1 kali per video, hanya bila ada alasan (§4b),
bukan transisi untuk semua segmen. Tiga langkah pada rig `#world` (seluruh dunia):

```js
const camThrough = (atCut, {push=2.0, from=1.5, inDur=.5, outDur=.95,
                            oOut='50% 50%', oIn='50% 50%'} = {}) => {
  tl.set(rig, {transformOrigin:oOut}, atCut-inDur);
  tl.to (rig, {scale:push, duration:inDur, ease:'power2.in'}, atCut-inDur);
  tl.set(rig, {transformOrigin:oIn, scale:from}, atCut);
  tl.to (rig, {scale:1, duration:outDur, ease:'power3.out'}, atCut);
};
```

- Dorong MASUK ke teks yang sedang pergi (`power2.in` = makin cepat), cut, lalu tarik MUNDUR dari teks
  baru yang lahir dalam ukuran berlebih (`power3.out`).
- Lompatan scale di titik cut TIDAK terlihat karena terjadi ketika frame kosong / tertutup light leak —
  disengaja, ini teknik film.
- `transformOrigin` diarahkan ke POSISI TEKS (tengah untuk hero; sekitar '50% 22%' untuk adegan yang
  teksnya di atas) — zoom harus menuju subjek.
- Menyelaraskan dengan kamera WebGL (`camZ`) menambah kedalaman, namun rig DOM-lah yang menghadirkan
  rasa "kamera".

## 3b. Ukuran shot — kamera menuju elemen (agar tidak terasa diam)


"Zoom in-out" dalam motion graphic artinya **pergantian ukuran shot**: kamera mendekati satu elemen
yang sedang bercerita, lalu mundur lagi. Napas kamera beberapa persen (§4b) hampir tidak kelihatan —
itu lapisan dasar, bukan solusi bila video terasa diam.

**Kosakata shot** (skala dihitung dari ukuran elemen, bukan angka tetap)
- **Wide** — seluruh komposisi tampak; dipakai ketika banyak elemen atau teks lebar perlu dibaca
  bersamaan.
- **Medium close-up** — elemen utama beserta sedikit konteksnya; target mengisi kira-kira sepertiga
  hingga setengah frame.
- **Close-up** — satu elemen atau detailnya mengisi sebagian besar frame; dipakai untuk penekanan, momen
  aksi, atau detail kecil yang harus terbaca.

**Menentukan target dan waktunya**
- Titik fokus = pusat elemen yang *sedang* bercerita: teks yang baru muncul, benda yang tiba, tombol
  yang diklik, detail yang disebut dalam kalimat. Kamera menyambut, bukan mengejar.
- Shot berganti mengikuti ketukan isi. Pola yang lazim: dekat ke elemen A → mundur ke wide saat
  komposisi butuh seluruh frame → dekat ke elemen B. Variasikan ukurannya; dua shot berurutan dengan
  ukuran sama terasa datar.
- Dua tempo gerak: **perpindahan shot** (ringkas, ease in-out) dan **push pelan saat menahan** (lambat,
  ease sine) agar jeda tidak terasa mati.
- Di titik cut, kamera boleh langsung berada di close-up tanpa tween — adegan lahir dari dekat, lalu
  mundur. Video juga boleh dibuka langsung dalam close-up.
- Penutup yang ditahan (logo, CTA) tetap diberi push pelan; jangan dibekukan.
- Hindari bolak-balik dekat–jauh lebih cepat daripada kecepatan penonton membaca atau melihat — bikin
  pusing. Teks muncul setelah kamera tiba, bukan di tengah perpindahan.

**Rig**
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
- Satu sistem skala per pembungkus: bila adegan memakai `shot()`, jangan sekaligus men-tween `scale`
  pada `#world` dari `breathe()`/push-through; tumpuk napasnya di dalam `applyCam`. Starter explainer
  sudah punya padanannya: `look()` = shot ke suatu titik, `home()` = wide.
- Dunia/latar harus lebih lebar dari frame (overscan) agar klem tepi tidak mengunci shot.

**Lapisan**
- Elemen yang merupakan bagian dunia ikut ter-zoom. Label, caption, dan antarmuka layar ditaruh di
  lapisan layar (HUD) di luar rig, agar tidak membesar atau terpotong tepi.
- Kamera lokal boleh dipasang per babak (misalnya mendekat ke area klik, atau penyingkapan yang ditarik
  mundur dari skala besar) tanpa mengganggu kamera dunia. Getaran benturan diletakkan di pembungkus
  terpisah.

**Periksa**
- Potret di puncak setiap shot: teks tidak terpotong tepi, tepi dunia tidak tersingkap.
- Aset raster cukup tajam untuk skala close-up (resolusi ≥ skala × ukuran tampil).

## 4. Pan 3D menyusuri kalimat


Untuk 1 (paling banyak 2) segmen spesial: satu kalimat yang LEBIH LEBAR dari frame, kamera
menyusurinya, dan setiap kata menyala ketika dilewati.

```js
// x menaruh pivot di tengah frame; xPercent (relatif terhadap lebar kalimat)
// yang menggerakkan kamera — tidak bergantung pada lebar font sebenarnya
tl.set(line, {x:W/2, xPercent:-6, rotateY:10});          // parent: perspective
tl.to (line, {xPercent:-94, duration:2.9, ease:'power1.inOut'});
tl.to (line, {rotateY:-10,  duration:2.9, ease:'power1.inOut'});
// kata: redup → terang saat kamera lewat
tl.fromTo(words, {opacity:.2, yPercent:16, scale:.96},
  {opacity:1, yPercent:0, scale:1, duration:.55, ease:'power2.out',
   stagger: panDur/(nKata-1) * 0.95});
```

Kunci rasanya: kata yang berada di DEPAN kamera redup (sekitar 20%) menunggu, kata yang sudah dilewati
tetap terang; `rotateY` berayun (tidak statis) agar terasa seperti dolly melengkung; kamera WebGL ikut
bergeser `camX` searah untuk paralaks latar.

## 4b. Transisi antar adegan — urutan prioritas yang benar


Dua jenis transisi yang terasa murahan: whip translasi (menyingkap celah hitam, terbaca "pindah
halaman"), dan spin/yaw/roll yang mengagetkan (zoom mendadak + blur adalah bahasa preset editor video,
bukan motion design). Urutan yang benar:

1. **Kamera bernapas** (fondasi, selalu aktif): rig dunia drift zoom pelan `sine.inOut` ±4-5% per adegan,
   arahnya bergantian, dirangkai tanpa lompatan. Kamera tidak pernah diam dan tidak pernah menyentak.
   Napas ini hanya lapisan dasar — tidak terbaca sebagai "zoom in-out"; untuk itu gunakan ukuran shot
   (§3b).
2. **Koreografi elemen yang beririsan**: elemen adegan lama keluar (cepat, `power2.in`, blur berarah)
   SEMENTARA elemen adegan baru masuk — irisan waktunyalah yang membuat perpindahan terasa hidup, bukan
   efek kameranya.
3. **Object wipe**: ornamen (bintang/bentuk brand) menyapu DEKAT lensa dan menutup frame tepat di titik
   cut; adegan berganti di baliknya. Resepnya: posisi z ≈ (camZ - 3), skala dunia ~2× tinggi-frame-pada-
   jarak-itu, lintasan diagonal `power1.inOut` sekitar 1 detik, puncak skala tepat di cut, arah
   bergantian setiap kali dipakai. Waspadai tween lama yang masih menulis properti ornamen yang sama —
   itu mematikan wipe (cek tumpang tindih waktunya).
4. **Zoom yang beralasan**: push-through sebagai TRANSISI (jatah sekitar 1 kali per video) HANYA bila
   ada alasannya — menyelam ke layar mockup, masuk ke lubang logo. Zoom tanpa alasan terasa sebagai efek
   kejutan. Jatah ini khusus untuk zoom transisi: kamera yang mendekati area UI yang sedang diklik lalu
   mundur lagi adalah bahasa demo, bukan efek kejutan, dan tidak dihitung dalam jatah (lihat
   "Kamera mengikuti interaksi UI" di file ui-video.md).

Exit yang digerakkan elemen tetap resep yang bagus: elemen lama terbang MELINTASI lensa (scale ~2.2 +
blur + stagger), kamera hanya menyusul dengan halus (tanpa lompatan).

### 4c. Menu transisi — bukan balok persegi yang menyapu

Kegagalan yang lazim: "object wipe" berupa balok warna datar raksasa yang melintas miring terasa aneh
dan murahan, dan gampang terulang bila contoh menyebut wipe objek lebih dulu. Opener yang berhasil
memakai kedalaman: push-through 3D, kartu kaca yang berputar masuk, tile yang `rotateY` dari kedalaman,
elemen bervolume yang melintasi lensa. Pilih dari menu ini; dalam satu video minimal DUA jenis, minimal
SATU yang berkedalaman (3D/perspektif), dan wipe paling banyak dua kali:

| # | Transisi | Caranya | Nuansa |
|---|---|---|---|
| 1 | Push-through 3D | `camThrough` + lapisan dengan `translateZ` berbeda (perspective 1400px) sehingga lapisan depan lewat lebih cepat | menyelam ke dalam dunia |
| 2 | Kartu/objek berputar masuk (`rotateY` −35° → 0, `perspective`) | objek berikutnya datang dari kedalaman sambil berputar, yang lama pergi dengan arah sebaliknya | premium, terasa nyata |
| 3 | Objek bervolume melintasi lensa | logo ekstrusi/kartu kaca/tile 3D (bukan persegi datar) membesar 1 → 2,5×, blur berarah, frame tertutup sesaat | sinematik |
| 4 | Sapuan cahaya (light leak / bloom through) | cahaya menutupi 40–60 % frame di titik cut, bukan 100 % | lembut |
| 5 | Mask reveal lewat bentuk brand | adegan baru terlihat melalui lubang berbentuk logo/huruf yang membesar (`clip-path`/`mask`) | brand kuat |
| 6 | Whip dengan blur berarah | dunia bergeser 120–200 px + blur 18 px, 0,3 dtk, ke arah yang bergantian | energik |
| 7 | Rack focus / kedalaman | adegan lama diblur & diperkecil ke belakang, adegan baru tajam dari depan | naratif |
| 8 | Koreografi beririsan tanpa cut | elemen lama keluar cepat sementara elemen baru sudah masuk; kamera terus bernapas | mengalir |
| 9 | Ganti latar di balik #1–#5 | pergantian gelap↔terang/blok warna terjadi saat frame tertutup | segmen baru |

Ditolak sebagai default: persegi/balok warna datar yang menyapu penuh frame, garis tipis yang menyapu,
dan satu jenis transisi yang diulang di setiap cut. Wipe hanya boleh bila objeknya bermakna dan
berkedalaman (kartu kaca, logo ekstrusi, tile), bukan bidang datar.

Transisi tanpa cut yang dibawa objek (benda dari adegan baru menjadi wipe, keluar dari layar, match cut
bentuk + ganti gaya render, tarik mundur menyingkap tujuan, tangan penjemput, menembus simbol, parade
yang mendorong, putaran tipis → kartu warna membuka, halaman naik bertumpuk, titik yang tumbuh, wadah
mekar/menyusut, hasil yang menjauh menjadi kalimat, zoom ke potongan UI, meredup lalu berganti,
hapus-ketik) tercantum di `opener-konsep.md` → "Menu transisi yang dibawa benda". Bidang warna palet
yang MENJADI latar babak berikutnya — logo tetap di tempat dan warnanya berbalik di garis bidang — bukan
balok dekoratif yang lewat: boleh, paling banyak dua kali per video.

## 5. Light leak sebagai transisi


Bukan garis cahaya yang menyapu (kesannya murahan), melainkan bola cahaya lembut yang merembes dari
tepi, bergantian kiri/kanan:

- div bulat sekitar 2400px, radial-gradient dengan inti terang → transparan, `blur(64px)`,
  `mix-blend-mode:screen`, **di lapisan PALING ATAS** (di atas vignette; ia cahaya di depan lensa, bukan
  bagian dari dunia)
- masuk `sine.in` 40% durasi → keluar `sine.out` 60%; drift diagonal pelan
- warnanya disesuaikan dengan aksen brand
