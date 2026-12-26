# Teknik — kumpulan resep efek yang sudah diuji

Semua resep ditulis secara umum; angka-angkanya adalah titik awal yang sudah terbukti nyaman, bukan
aturan mati. Font, warna, dan konten selalu mengikuti brand milik user. Dokumen ini menyimpan
*keputusan*nya (aturan keras, jatah, urutan prioritas); kode dan menu lengkapnya ada di file detail
pada akhir dokumen — buka file detail itu dengan `muse.read` saat menulis kode untuk bagiannya.
Nomor bagian (§1, §3b, §7c, …) dipertahankan karena file lain merujuk ke nomor-nomor itu.

## 1. Tipografi hidup

Pola gagal (kaku): semua judul KAPITAL, font lebar bobot 800, selalu di tengah, stagger sama, tanpa
penekanan/variasi ukuran. Pola hidup: sentence case bobot 500, SATU kata kunci ditekankan per kalimat,
tanda baca terpisah, ukuran/arah masuk berganti per adegan, sebagian kalimat dekat objeknya, gelap–
terang berselang.

Penekanan wajib, sorotan kata **opsional** — tanpa sorotan, penekanan dari kata demi kata redup →
penuh, ukuran, jeda, atau ikon/UI di samping kata. Menu bentuk (`tanpa`, `pill`, `under`, `marker`,
`box`, `color`, `strike`) + CSS/JS lengkap: detail §1. Pill + bintang pada satu opener berhasil adalah
tanda tangan proyek itu, bukan aturan: bentuk dipilih di style brief, satu per video, tidak di setiap
kalimat, ornamen dari brand. Dua proyek dengan pill + bintang sama = menyalin kulit. Urutan kalimat
bersorotan: pintu teks → sorotan +0,4–0,6 dtk → tanda baca +0,25 dtk (hanya bila memang bertanda baca).

Aturan keras:

1. Sentence case, bobot 500–600. KAPITAL + bobot 800 + font lebar hanya untuk SATU adegan penekanan.
2. Sorotan kata opsional dan ditetapkan di style brief, bukan bawaan. Yang ditolak adalah kalimat
   datar tanpa penekanan apa pun.
3. Dua adegan berurutan tidak boleh sama dalam ukuran (sm/md/lg/xl), arah masuk, dan posisi.
4. Kalimat panjang dipecah dua baris dengan bobot berbeda (500 lalu 600), atau baris kedua menjadi
   `.txt2` yang muncul menyusul.
5. Judul, klaim, dan frasa pendek SECARA DEFAULT TANPA TITIK (terutama ≤ 4 kata / satu baris). `?`
   hanya untuk pertanyaan sungguhan, titik hanya untuk gaya dua kalimat pendek yang disengaja, `!`
   sangat jarang. Gaya ditetapkan sekali di style brief dan konsisten; bila dipakai, tanda baca adalah
   elemen terpisah yang muncul terakhir — jangan menambah titik hanya karena resepnya menyediakan
   `popDot`.
6. Teks yang melekat pada objek (mockup, kartu) ditaruh di sisinya (`.pos`), bukan dipaksakan ke
   tengah di atas objek.

## 1b. Kontras: latar harus mengalah pada teks

Kegagalan tolok ukurnya: 96 batang cahaya putih ber-bloom aditif lebih terang daripada judulnya →
huruf putih kehilangan tepinya. Aturan yang bisa diukur:

- **Area teks**: luminance latar ≤ 25 % (gelap) untuk teks putih, atau ≥ 80 % (terang) untuk teks ink.
  Latar ramai → `.pocket` radial-gradient gelap 55 % → transparan di bawah teks, menyala bersama teks.
- **Setiap elemen latar**: warna dari sisi GELAP palet (bukan putih), opacity ≤ .35 di area teks,
  elemen terang terlihat ≤ 40, ukuran kecil. Bloom hanya untuk objek, bukan lapisan latar (§6).
- **Uji cepat**: potret frame saat judul penuh, ubah ke grayscale; bagian latar seterang huruf = latar
  terlalu ramai. Latar sendiri (teks disembunyikan) harus terasa TENANG, bukan "menarik".
- **Irama gelap–terang**: selang-seling adegan gelap dan terang — kontras antar adegan lebih kuat
  daripada efek apa pun di dalam adegan.

## 2. Motion blur berarah

`filter: blur()` CSS mengaburkan ke segala arah (terlihat "tidak fokus"); `feGaussianBlur` SVG
menerima `stdDeviation="x y"` terpisah sehingga blur searah gerak, ala AE — pembeda utama dari
"animasi web". Pasang filter saat tween dimulai, lepas saat selesai (`filter:'none'`): elemen yang
terus memakai filter SVG dirasterisasi ulang tiap frame dan itu mahal. Kotak filter diperlebar
(x/y −70 %, 240 %) agar ekor tidak terpotong. Kode: detail §2.

## 3. Kamera: push-through (opsional, harus ada alasannya)

Tiga langkah pada rig `#world`: dorong MASUK ke teks yang pergi (`power2.in`), cut, tarik MUNDUR dari
teks baru yang lahir berlebih (`power3.out`). Lompatan scale di cut tidak terlihat karena frame sedang
kosong/tertutup light leak — disengaja, ini teknik film. `transformOrigin` diarahkan ke posisi teks
(tengah untuk hero; ~'50% 22%' untuk teks di atas). Jatah dan syaratnya di §4b prioritas 4; kode
`camThrough`: detail §3.

## 3b. Ukuran shot: kamera menuju elemen

"Zoom in-out" artinya **pergantian ukuran shot**: kamera mendekati elemen yang sedang bercerita lalu
mundur lagi. Napas kamera beberapa persen (§4b) hanya lapisan dasar, bukan solusi bila video terasa
diam.

- Kosakata: **wide** (seluruh komposisi), **medium close-up** (elemen utama + sedikit konteks, mengisi
  ~⅓–½ frame), **close-up** (satu elemen mengisi sebagian besar frame). Skala dihitung dari ukuran
  elemen, bukan angka tetap.
- Titik fokus = pusat elemen yang *sedang* bercerita: teks yang baru muncul, benda yang tiba, tombol
  yang diklik, detail yang disebut kalimat. Kamera menyambut, bukan mengejar. Pola lazim: dekat ke A →
  mundur wide → dekat ke B; dua shot berurutan sama ukurannya terasa datar.
- Dua tempo: perpindahan shot (ringkas, ease in-out) dan push pelan saat menahan (lambat, sine).
  Di cut kamera boleh langsung close-up (adegan lahir dari dekat lalu mundur) dan video boleh dibuka
  close-up. Penutup yang ditahan (logo, CTA) tetap diberi push pelan, jangan dibekukan. Jangan
  bolak-balik dekat–jauh lebih cepat daripada kecepatan membaca; teks muncul setelah kamera tiba.
- Satu sistem skala per pembungkus: adegan `shot()` tidak sekaligus men-tween `scale` `#world` dari
  `breathe()`/push-through; napas ditumpuk di dalam `applyCam`. Starter explainer: `look()` = shot ke
  titik, `home()` = wide. Dunia harus lebih lebar dari frame (overscan) agar klem tepi tidak mengunci.
- Lapisan: elemen dunia ikut ter-zoom; label/caption/antarmuka layar di lapisan layar (HUD) di luar
  rig. Kamera lokal per babak (area klik, penyingkapan dari skala besar) boleh tanpa mengganggu kamera
  dunia; getaran benturan di pembungkus terpisah.
- Periksa: potret puncak tiap shot — teks tidak terpotong tepi, tepi dunia tidak tersingkap; aset
  raster cukup tajam untuk close-up (resolusi ≥ skala × ukuran tampil). Rig `CAM/shot/frameOn/
  applyCam` lengkap: detail §3b.

## 4. Pan 3D menyusuri kalimat

Untuk 1 (paling banyak 2) segmen spesial: satu kalimat LEBIH LEBAR dari frame, kamera menyusurinya,
tiap kata menyala saat dilewati. Kuncinya: kata di DEPAN kamera redup (~20 %) menunggu, kata yang
sudah dilewati tetap terang; `rotateY` berayun (tidak statis) agar terasa dolly melengkung; kamera
WebGL ikut bergeser `camX` searah untuk paralaks. Kode: detail §4.

## 4b. Transisi antar adegan — urutan prioritas

Dua jenis yang terasa murahan: whip translasi (menyingkap celah hitam, terbaca "pindah halaman") dan
spin/yaw/roll yang mengagetkan (bahasa preset editor video, bukan motion design). Urutan yang benar:

1. **Kamera bernapas** (fondasi, selalu aktif): drift zoom pelan `sine.inOut` ±4–5 % per adegan, arah
   bergantian, tanpa lompatan. Hanya lapisan dasar — bukan "zoom in-out" (§3b).
2. **Koreografi elemen beririsan**: elemen lama keluar cepat (`power2.in`, blur berarah) SEMENTARA
   elemen baru masuk; irisan waktunyalah yang membuat perpindahan hidup.
3. **Object wipe**: ornamen/bentuk brand menyapu DEKAT lensa menutup frame tepat di cut (z ≈ camZ − 3,
   skala ~2× tinggi-frame-pada-jarak-itu, diagonal ~1 dtk, puncak di cut, arah bergantian). Tween lama
   yang masih menulis properti ornamen yang sama mematikan wipe — cek tumpang tindih waktunya.
4. **Zoom beralasan**: push-through sebagai transisi ~1 kali per video HANYA bila ada alasannya
   (menyelam ke layar mockup, masuk lubang logo). Kamera mendekati area UI yang diklik lalu mundur
   (§8) adalah bahasa demo dan tidak dihitung dalam jatah ini.

Exit yang digerakkan elemen tetap bagus: elemen lama terbang MELINTASI lensa (scale ~2.2 + blur +
stagger), kamera hanya menyusul halus tanpa lompatan.

### 4c. Menu transisi — bukan balok persegi yang menyapu

Kegagalan lazim: "object wipe" berupa balok warna datar raksasa menyapu miring terasa murahan dan
gampang terulang bila contoh menyebut wipe lebih dulu. Yang berhasil memakai kedalaman: push-through
3D, kartu kaca berputar masuk, tile `rotateY` dari kedalaman, elemen bervolume melintasi lensa.
Aturan: dalam satu video minimal DUA jenis transisi, minimal SATU berkedalaman (3D/perspektif), wipe
paling banyak dua kali. Menu 1–9 lengkap: detail §4c. Ditolak sebagai default: persegi datar menyapu
penuh frame, garis tipis menyapu, satu jenis diulang di setiap cut; wipe hanya bila objeknya bermakna
dan berkedalaman (kartu kaca, logo ekstrusi, tile). Transisi tanpa cut yang dibawa objek ada di
`opener-konsep.md` → "Menu transisi yang dibawa benda". Bidang warna palet yang MENJADI latar babak
berikutnya (logo tetap, warnanya berbalik di garis bidang) boleh, paling banyak dua kali — itu bukan
balok dekoratif yang lewat.

## 5. Light leak sebagai transisi

Bukan garis cahaya menyapu (murahan), melainkan bola cahaya lembut merembes dari tepi, bergantian
kiri/kanan: div bulat ~2400px, radial-gradient inti terang → transparan, `blur(64px)`,
`mix-blend-mode:screen`, di lapisan PALING ATAS (di atas vignette — cahaya di depan lensa, bukan
bagian dunia); masuk `sine.in` 40 % durasi → keluar `sine.out` 60 %, drift diagonal pelan, warna
mengikuti aksen brand.

## 6. Memakai glow dengan benar

Pelajaran mahal: glow di semua judul = teks kusam dan norak. Judul: putih penuh + `text-shadow:
0 4px 28px rgba(0,0,0,.5)` saja (drop shadow keterbacaan, bukan glow). Glow disimpan untuk OBJEK
produk: tile/kartu (rim terang + inner glow naik dari bawah), mockup, ornamen, bar spektrum. Elemen
realistis (baris app store, tombol) TANPA glow sama sekali — semakin realistis elemennya, semakin
salah glow-nya. Bloom WebGL: threshold ≥ .5 (pass-nya .52, §7); lapisan latar ≥ .55 (§1b). Threshold rendah
membuat latar ikut mekar dan seluruh frame memutih (pernah terjadi).

## 7. Latar Three.js

Lapisan belakang→depan, terikat `state` (angka lengkap: detail §7): **nebula** shader fbm,
`NormalBlending` (JANGAN additive — jadi putih lewat bloom), horizon menyala, atas diredup ~70 %;
**debu** 1000–1500 `Points` ∝ 1/z; **grid** memudar JAUH sebelum horizon (garis bertemu di horizon =
pita terang pemotong teks), opacity .2–.6; **ornamen 3D** extrude + bevel + `MeshStandardMaterial`
(Basic = flat = PPT), goyang Y sinus ±0.55 rad, JANGAN putar penuh; **tunnel/rush** partikel PENDEK
≤300, opacity ≤.6; **bloom** strength .75–.95, radius .7, threshold .52 + denyut beat; **kamera
WebGL** dolly `camZ` + handheld sinus + guncangan beat. Tambahan murah: div radial aksen
`mix-blend-mode:screen` DI DALAM rig `#world`.

## 7b. Latar terang & pergantian latar antar adegan

Latar gelap §7 hanyalah satu bahasa. Contoh yang diterima — gelap (masalah) → terang (solusi) → gelap
(penekanan) → blok warna (CTA) — adalah CONTOH, bukan templat: latar terang bisa gradien lembut dua
warna palet, pastel flat + blob, blok warna solid, kertas bertekstur, atau foto bergradasi (CSS resep
`.paper`/`.ink` dan kode pergantiannya: detail §7b).

Pergantian direncanakan di style brief: suasana/topik segmen berubah, brand warna-warni menuntut ritme
warna, atau aksi di layar memicunya (toggle dinyalakan, benda menutup lensa, ikon memenuhi frame).
Bumper/opener satu suasana boleh satu warna latar, tetapi latarnya tetap BERGERAK (§7c) — latar diam
ditolak, begitu juga latar yang tidak pernah dipikirkan (gelap otomatis karena starter gelap).
Pergantian terjadi di titik cut/ketukan, di balik wipe/benda, atau sebagai akibat aksi layar — tidak
pernah cross-fade tanpa alasan; saat berganti teks memakai varian `.ink`, `.pocket` dimatikan di
adegan terang, vignette diringankan (.3–.4), bloom WebGL dimatikan.

## 7c. Menu gerak latar — "gerak setiap detik" tidak berarti benda melintas

Kegagalan lazim: dua produk berbeda sama-sama memakai batang cahaya melesat menyamping, karena aturan
"objek melintas setiap detik" ditafsirkan sempit — model memilih cara termurah lalu mencari
pembenaran dari produk. Gerak latar dipilih di style brief dari menu 12 bahasa (detail §7c: tekstur +
napas, gradien berpindah, blob melayang, grain hidup dari `t`, sapuan cahaya sekali per segmen,
bentuk besar berputar 20–40 dtk, partikel NAIK, grid bernapas, teks hantu, foto Ken Burns, aliran
horizontal, bidang warna bergantian) dan harus berbeda dari proyek sebelumnya. Aliran horizontal
(#11, termasuk "tunnel/rush" §7) HANYA bila temanya kecepatan/aliran; sudah dipakai dua proyek
berturut → hindari kecuali dengan cara yang benar-benar baru.

Aturan: satu bahasa per opener (boleh dua bila latar berganti antar segmen), ditulis di baris
"gerak latar" style brief, terpisah dari "tanda tangan gerak" (yang menggerakkan OBJEK/teks). Berlaku
juga untuk latar WebGL §7. Latar tidak pernah diam di adegan mana pun; pergantian warna (§7b) boleh
ditambahkan di atas bahasa gerak apa pun.

## 7d. Menu permukaan latar — gradien, cahaya, tekstur (jangan flat)

Angka ≤25 % / ≥80 % di §1b adalah aturan AREA TEKS, bukan perintah membuat seluruh latar flat satu
warna. Latar yang diterima kaya: gelap dengan glow radial di horizon, terang dengan gradien lembut
dan blob palet. Menu enam permukaan (glow horizon, duotone diagonal, mesh terang, spotlight + tint,
langit berlapis, tekstur + tint) dengan CSS-nya: detail §7d. Aturan: setiap latar ≥ 2 lapis (dasar +
cahaya/tekstur/blob); warna dari palet tema, bukan hitam/putih murni.

## 7e. Menu gaya render objek — satu keluarga untuk satu video

Pilih satu keluarga material per video (flat solid, flat + titik warna, clay/soft 3D, glossy 3D,
kaca/bola bercahaya, isometrik, logam/marmer realistis, garis neon, ilustrasi karakter flat — ciri,
cara web, dan kecocokan: detail §7e), atau dua bila pergantiannya dijadikan momen (flat berputar
ternyata benda 3D). Mencampur tanpa alasan terasa seperti kumpulan aset stok. Objek realistis paling
efisien dibuat sebagai gambar/video generator atau render 3D lalu dianimasikan sebagai lapisan
(parallax, masuk/keluar, DOF palsu) — jangan memaksakan Three.js bila hasilnya jauh di bawah. Gaya
dicatat di style brief dan berbeda dari proyek sebelumnya.

## 8. Tile ikon & mockup UI

**Tile ikon** adalah SATU cara menyajikan fitur, bukan bawaan (menu lengkap: `opener-konsep.md`;
jumlah mengikuti fitur, tidak selalu tiga): rounded-square ~210px, rim border aksen terang 2px, inner
glow naik dari bawah, ikon stroke putih 3.5–4.5 + `drop-shadow`, label 1–2 kata; masuk `back.out(1.9)`
stagger 0.15.

**Mockup UI**: bezel radius besar + layar `overflow:hidden`; isi memakai FONT & WARNA PRODUK ASLI
(mockup dinilai sebagai "aplikasinya", bukan hiasan); elemen hidup (spektrum, angka, sparkline)
digerakkan dari sumber data yang sama dengan latar 3D; masuk sebagai OBJEK (naik dari bawah frame,
`rotateY` ±10–24° dengan parent `perspective`), bukan kolom layout. Animasi UI app/SaaS (komponen
dipakai lewat kursor/aksi, data hidup, transisi dibawa UI): panduan di `opener-konsep.md` bagian
"Animasi UI untuk app & SaaS".

**Kamera mengikuti interaksi UI** — UI memenuhi frame dengan hanya kursor bergerak terasa seperti
rekaman layar mati, dan klik kecil tidak terbaca:

1. Dekati sebelum klik: 0,3–0,5 dtk sebelum kursor tiba, zoom ke target (scale 1,4–2,2,
   `power2.inOut` 0,6–0,9 dtk), target sedikit di atas tengah.
2. Klik terbaca: kursor berhenti ~0,2 dtk, tombol tertekan (.92 → 1), sorot tipis; kamera hampir diam.
3. Ikuti hasilnya: mundur ke wide atau geser ke panel berubah (0,7–1 dtk), tidak melompat.
4. Pilih 1–3 klik penting per babak untuk zoom; lainnya cukup wide/pan pelan. Babak UI yang tenang
   (dasbor dipamerkan) boleh tanpa zoom. Hindari zoom bolak-balik lebih cepat dari ~1,5 dtk.
5. Halus, tanpa blur radial.

Kode `camTo/camWide` (kursor di DALAM `ui` agar ikut membesar; target bersarang dijumlahkan
`offsetLeft/Top`-nya sampai `ui`): detail §8.

## 9. Ketikan & angka hidup (deterministik)

Efek ketikan hanya untuk teks yang memang diketik di dunia konsep (pesan, perintah, pencarian yang
menjadi inti produk) — bukan kotak input di setiap opener. Ketikan lewat tween GSAP `onUpdate`
(mengiris string), BUKAN `setInterval`; uptime/counter `f(t) = base + (t − tStart)` diformat di render
loop; sparkline/spektrum = jumlah sinus beda frekuensi atas `t` — murah, organik, bisa direproduksi.
Kode: detail §9.

## 9b. Video sebagai layer footage

Klip video bisa menjadi layer layaknya footage After Effects — dipotong, diposisikan, di-mask,
di-grade, dianimasikan bersama elemen lain; semua starter membawa helper `clip()`. Video lebih kuat
bila gerakan nyatanya berfungsi sebagai bukti (rekaman layar produk, orang memakai produk, proses
berjalan, suasana tempat) dan dipakai sebagai SATU momen penekanan 3–8 dtk — bukan pengganti seluruh
motion design; teks, angka, anotasi, transisi tetap dianimasikan di atas/sekitarnya. Bila gambar diam
cukup, pakai gambar (lebih ringan, ekspor lebih cepat).

Sumber klip ditanyakan ke user seperti foto (`opener-konsep.md` "Foto dalam opener"): file user
(prioritas), generate Higgsfield bila disetujui — cek biaya dulu (video jauh lebih mahal; paling
konsisten: gambar bergaya proyek lalu image-to-video), atau stok berlisensi. Konteks faktual: klip
generate dilabeli "ilustrasi/rekonstruksi", jangan disajikan sebagai rekaman asli; wajah orang nyata
tidak di-generate. Format: MP4 H.264 (`yuv420p`, `+faststart`)/WebM VP9, tanpa suara, 720p–1080p,
dipotong ke bagian yang dipakai; hasil akhir `index.html` + `assets/` berisi klip — sampaikan ke user.

Pola (animasikan PEMBUNGKUSNYA, bukan `<video>`-nya): di perangkat, wadah (kartu/bingkai/lingkaran/
huruf raksasa), layar terbelah, layar penuh + grade/tint + teks di area kontras (§1b); `in/out`,
`rate`, `hold`; transisi seperti elemen lain. API: video mengikuti jam timeline (sinkron saat diputar,
koreksi bila selisih > 0,2 dtk; seek tepat saat scrub); jangan `autoplay`/`loop`/`play()` sendiri;
`OPENER.seekFrame(t)` menunggu frame klip siap (dipakai `snap.mjs`/`export-frames.mjs`); sembunyikan
pembungkus di luar rentang (`autoAlpha`). Maks 2–3 klip tampil; ekspor lebih lambat (menunggu decoder);
±1 frame real-time wajar; periksa via `snap.mjs` di detik berklip. ffmpeg + contoh `clip()`: detail §9b.

## 10. Jebakan

Tabel gejala→penyebab→solusi (12 baris: frame memutih, muncul sebelum animasi, cache module, ornamen
jadi garis, ekor blur terpotong, teks kusam, pita horizon, scrub tak deterministik, split sebelum font
siap, huruf berkedip, angka proporsional, screenshot scrub tertinggal): detail §10.

## Detail Files

- `techniques-detail/01-tipografi-kontras.md` — §1 + §1b lengkap: menu penekanan 7 varian, CSS
  `.line/.hl` semua varian, markup, JS empat pintu + `mark()`/`popDot`, angka luminance. Buka dengan
  `muse.read` saat menulis tipografi judul/klaim.
- `techniques-detail/02-kamera-transisi.md` — §2–§5 lengkap: kode motion blur SVG, `camThrough`,
  rig ukuran shot `CAM/shot/frameOn/applyCam`, pan 3D, prioritas transisi, tabel menu transisi 1–9,
  light leak. Buka saat menulis kamera/transisi.
- `techniques-detail/03-latar-objek.md` — §6–§7e lengkap: glow, resep Three.js per lapisan, CSS
  latar terang + kode pergantian, tabel 12 gerak latar, CSS 6 permukaan latar, tabel 9 gaya render
  objek. Buka saat menulis latar/objek.
- `techniques-detail/04-ui-video-jebakan.md` — §8–§10 lengkap: tile ikon & mockup, kode kamera UI
  `camTo/camWide`, ketikan deterministik, §9b format/pola/API `clip()` + perintah ffmpeg, tabel 12
  jebakan. Buka saat menulis UI, memasang klip, atau debugging.
