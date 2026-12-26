# Teknik — resep efek yang sudah diuji

Angka di dokumen ini adalah titik awal yang terbukti nyaman, bukan aturan mati. Font, warna, dan konten selalu mengikuti brand milik user. Resep lengkap dengan CSS/JS ada di file detail (lihat ## Detail Files); dokumen ini memuat aturan yang wajib diputuskan sebelum menulis kode.

## 1. Tipografi hidup

Opener yang kaku: semua judul HURUF KAPITAL, satu font lebar bobot 800, selalu di tengah, stagger sama, tanpa penekanan. Opener yang hidup: sentence case bobot 500, satu kata kunci ditekan per kalimat, tanda baca muncul terpisah, ukuran dan arah masuk berganti tiap adegan, sebagian kalimat dekat objeknya, adegan gelap berselang terang.

Aturan keras:

1. Sentence case, bobot 500–600. KAPITAL + bobot 800 + font lebar hanya untuk SATU adegan penekanan.
2. Sorotan kata OPSIONAL, ditetapkan di style brief — bukan bawaan. Bentuk pill biru + sparkle di opener yang berhasil adalah tanda tangan proyek itu, bukan aturan; dua proyek berbeda dengan pill + bintang yang sama = menyalin kulit. Bila dipakai: satu bentuk per video dari menu `tanpa` (redup→penuh/ukuran/jeda/ikon di samping), `pill`, `under`, `marker`, `box`, `color`, `strike`; tidak harus di setiap kalimat; ornamen diturunkan dari bentuk brand. Yang ditolak adalah kalimat datar tanpa penekanan apa pun.
3. Dua adegan berurutan tidak boleh sama dalam ukuran (sm/md/lg/xl), arah masuk (inUp/inLeft), dan posisi (tengah/dekat objek/kiri-atas).
4. Kalimat panjang dipecah dua baris dengan bobot berbeda (500 lalu 600), atau baris kedua menjadi `.txt2` yang menyusul.
5. Judul, klaim, frasa pendek SECARA DEFAULT TANPA TITIK (terutama ≤4 kata/satu baris). `?` hanya pertanyaan sungguhan, titik hanya gaya dua kalimat pendek yang disengaja, `!` sangat jarang. Gaya ditetapkan sekali di style brief dan konsisten; bila dipakai, tanda baca adalah elemen terpisah yang muncul terakhir — jangan menambah titik hanya karena resep menyediakan `popDot`.
6. Teks yang melekat pada objek diletakkan di sisinya (`.pos` + left/top), bukan dipaksakan ke tengah di atas objek.

Kode: hanya `.txt` dipecah per huruf; sorotan dan tanda baca punya tween sendiri. Urutan kalimat bersorotan: `inUp(ch)` → `mark(hl)` 0,4–0,6 dtk kemudian → `popDot(txt2)` 0,25 dtk setelahnya, hanya bila memang bertanda baca. Lihat `techniques-detail/tipografi-dan-blur.md`.

## 1b. Kontras: latar mengalah pada teks

Kegagalan acuan: 96 batang cahaya putih + bloom aditif lebih terang daripada judul putih → huruf kehilangan tepi.

- Area teks: luminance latar ≤25% (gelap) untuk teks putih, atau ≥80% (terang) untuk teks ink. Latar ramai → `.pocket` radial-gradient gelap 55%→transparan di bawah teks, menyala bersama teks.
- Elemen latar: dari sisi GELAP palet, opacity ≤.35 di area teks, ≤40 elemen terang terlihat, ukuran kecil. Bloom threshold ≥.55 dan hanya untuk objek, bukan lapisan latar.
- Uji cepat: potret frame judul penuh, ubah grayscale; bila ada latar seterang huruf, terlalu ramai. Bila semua teks disembunyikan, latar harus terasa TENANG, bukan "menarik".
- Irama gelap–terang antar adegan lebih kuat daripada efek apa pun di dalam adegan.

## 2. Motion blur berarah

`filter: blur()` CSS mengaburkan ke segala arah → terlihat "tidak fokus". Pakai SVG `feGaussianBlur` dengan `stdDeviation="x y"` terpisah searah gerak (masuk 30→0, keluar 0→50), kotak filter diperlebar (-70%/240%). Pasang saat tween mulai, lepas (`filter:'none'`) saat selesai — filter SVG yang terus menempel dirasterisasi ulang tiap frame dan mahal. Kode lengkap: `techniques-detail/tipografi-dan-blur.md`.

## 3. Kamera: ukuran shot, napas, dan push-through

"Zoom in-out" yang benar adalah pergantian ukuran shot, bukan napas beberapa persen. Napas kamera (±4–5% `sine.inOut` per adegan, arah bergantian, tanpa lompatan) adalah lapisan dasar yang selalu aktif agar kamera tidak pernah diam atau menyentak — bukan solusi bila video terasa diam.

Ukuran shot dihitung dari ukuran elemen, bukan angka tetap:

- **Wide**: seluruh komposisi; banyak elemen/teks lebar perlu dibaca bersamaan.
- **Medium close-up**: elemen utama + sedikit konteks; mengisi ±1/3–1/2 frame.
- **Close-up**: satu elemen/detail mengisi sebagian besar frame; penekanan atau detail kecil yang harus terbaca.

Titik fokus = pusat elemen yang sedang bercerita (teks baru muncul, benda tiba, tombol diklik, detail yang disebut kalimat). Kamera menyambut, bukan mengejar. Pola lazim: dekat ke A → mundur wide → dekat ke B; dua shot berurutan berukuran sama terasa datar. Dua tempo: perpindahan shot ringkas (`power2.inOut`) dan push pelan saat menahan (`sine`) agar jeda tidak mati. Di titik cut kamera boleh langsung lahir dalam close-up; video boleh dibuka close-up; penutup logo/CTA tetap diberi push pelan, jangan dibekukan. Jangan bolak-balik dekat–jauh lebih cepat daripada penonton membaca; teks muncul setelah kamera tiba.

Push-through adalah SATU transisi dari menu §4, jatah ±1 kali per video dan hanya bila ada alasan (menyelam ke layar mockup, masuk lubang logo): dorong masuk ke teks yang pergi (`power2.in`), cut, tarik mundur dari teks baru berukuran berlebih (`power3.out`); lompatan scale di cut tak terlihat karena frame kosong/tertutup. `transformOrigin` diarahkan ke posisi teks. Zoom kamera ke area UI yang sedang diklik (§7) adalah bahasa demo dan tidak dihitung dalam jatah ini.

Aturan rig: satu sistem skala per pembungkus — bila memakai `shot()`, jangan sekaligus men-tween `scale` `#world` dari `breathe()`/push-through; tumpuk napas di dalam `applyCam`. Dunia/latar harus lebih lebar dari frame (overscan). Elemen dunia ikut ter-zoom; label/caption/UI layar di lapisan HUD di luar rig. Kamera lokal per babak boleh; getaran benturan di pembungkus terpisah. Periksa di puncak tiap shot: teks tak terpotong, tepi dunia tak tersingkap, aset raster tajam pada skala close-up. Rig lengkap (`CAM`, `shot`, `cutTo`, `frameOn`, `applyCam`, `camThrough`): `techniques-detail/kamera-shot.md` dan `techniques-detail/push-through.md`.

Pan 3D menyusuri kalimat (maks. 2 segmen spesial): kalimat lebih lebar dari frame, kata di depan kamera redup ±20% menunggu lalu terang saat dilewati dan tetap terang; `rotateY` berayun ±10° (bukan statis), kamera WebGL ikut `camX` untuk paralaks. Kode: `techniques-detail/tipografi-dan-blur.md`.

## 4. Transisi antar adegan

Yang murahan: whip translasi (celah hitam, terbaca "pindah halaman") dan spin/yaw/roll mengejutkan (bahasa preset editor). Urutan prioritas:

1. Kamera bernapas (§3) — fondasi, selalu aktif.
2. Koreografi elemen beririsan: lama keluar cepat (`power2.in` + blur berarah) sementara baru masuk; irisan waktunya yang membuat perpindahan hidup.
3. Object wipe: ornamen/bentuk brand menyapu dekat lensa, menutup frame tepat di cut — hanya bila objeknya bermakna dan bervolume (kartu kaca, logo ekstrusi, tile), bukan bidang datar.
4. Zoom beralasan: push-through, ±1 kali per video (§3).

Exit yang digerakkan elemen tetap bagus: elemen lama terbang melintasi lensa (scale ±2.2 + blur + stagger), kamera menyusul halus tanpa lompatan.

Dalam satu video minimal DUA jenis transisi, minimal SATU berkedalaman (3D/perspektif), wipe paling banyak dua kali. Ditolak sebagai default: persegi/balok warna datar menyapu penuh frame, garis tipis menyapu, satu jenis diulang di setiap cut. Menu lengkap 9 transisi + transisi tanpa cut yang dibawa benda (daftar di `opener-konsep.md` → "Menu transisi yang dibawa benda"): `techniques-detail/transisi-detail.md`. Bidang warna palet yang MENJADI latar babak berikutnya (logo tetap, warnanya berbalik di garis bidang) boleh, maks. dua kali — itu bukan balok dekoratif yang lewat.

## 5. Light leak dan glow

Light leak bukan garis menyapu: bola cahaya lembut ±2400px (radial inti terang→transparan, `blur(64px)`, `mix-blend-mode:screen`) merembes dari tepi bergantian kiri/kanan, di lapisan PALING ATAS di atas vignette; masuk `sine.in` 40% durasi, keluar `sine.out` 60%, drift diagonal pelan, warna aksen brand. Sebagai transisi ia menutupi 40–60% frame di titik cut, bukan 100%.

Glow di semua judul = teks kusam dan norak. Judul: putih penuh + `text-shadow: 0 4px 28px rgba(0,0,0,.5)` (drop shadow, bukan glow). Glow hanya untuk objek produk (tile/kartu: rim border terang + inner glow dari bawah; mockup, ornamen, bar spektrum). Elemen realistis (baris app store, tombol) tanpa glow sama sekali — semakin realistis, semakin salah glow-nya. Bloom WebGL threshold ≥.5 (pass latar di §6 memakai .52); threshold rendah membuat seluruh frame memutih.

## 6. Latar dan gaya render

Latar gelap WebGL hanyalah satu bahasa. Latar boleh berganti per segmen mengikuti suasana/topik (masalah gelap → solusi terang → penekanan gelap → CTA blok warna sebagai contoh, bukan templat) atau brand warna-warni; bumper bersuasana tunggal boleh satu warna, tetapi latarnya tetap bergerak. Yang tidak sah: latar tak pernah dipikirkan (otomatis gelap karena starter) dan pergantian tanpa pemicu. Pergantian terjadi di cut/ketukan, di balik wipe/benda, atau sebagai akibat aksi di layar — tidak pernah cross-fade tanpa alasan. Di adegan terang: teks `.ink`, `.pocket` dimatikan, vignette diringankan (0,3–0,4), bloom WebGL dimatikan.

Aturan latar yang selalu berlaku:

- Latar tidak pernah diam di adegan mana pun. Gerak latar dipilih di style brief dari menu (tekstur+napas, gradien berpindah, blob, grain dari `t`, satu sapuan cahaya per segmen, geometris besar berparalaks, partikel naik, grid bernapas, teks hantu, foto Ken Burns, aliran horizontal hanya untuk tema kecepatan/aliran, bidang palet bergantian) dan harus berbeda dari proyek sebelumnya. Satu bahasa per opener (dua bila latar berganti segmen), ditulis terpisah dari "tanda tangan gerak" (yang menggerakkan objek/teks). "Gerak setiap detik" tidak berarti benda melintas — menafsirkannya sempit membuat semua opener memakai batang cahaya melesat menyamping.
- Setiap latar ≥2 lapis (dasar + cahaya/tekstur/blob); warna dari palet tema, bukan hitam/putih murni. Aturan ≤25%/≥80% di §1b adalah aturan area teks, bukan perintah latar flat.
- Three.js: nebula `NormalBlending` (jangan additive — menumpuk lewat bloom jadi putih); grid lantai memudar JAUH sebelum horizon, opacity per adegan 0.2–0.6; ornamen 3D `ExtrudeGeometry` + `MeshStandardMaterial` (Basic = flat = PPT), goyang Y sinus ±0.55 rad, JANGAN putar penuh (benda pipih dari samping = sebatang garis); partikel tunnel pendek (len 0.8–2.5), ≤300, opacity ≤.6; bloom `UnrealBloomPass` strength .75–.95, radius .7, threshold .52 + denyut beat kecil.
- Satu keluarga gaya render objek per video (flat, clay/soft 3D, glossy, kaca, isometrik, logam/marmer realistis, garis neon, ilustrasi karakter flat), atau dua bila pergantiannya dijadikan momen; dicampur tanpa alasan terasa seperti kumpulan aset stok. Objek realistis paling efisien dibuat generator/render 3D lalu dianimasikan sebagai lapisan — jangan paksa Three.js bila hasilnya jauh di bawah. Dicatat di style brief, berbeda dari proyek sebelumnya.

Menu lengkap gerak latar, permukaan, gaya render, kode latar terang, dan nilai Three.js: `techniques-detail/latar-detail.md`.

## 7. Tile ikon, mockup UI, dan kamera mengikuti klik

Tile ikon adalah SATU cara menyajikan fitur, bukan bawaan (menu lengkap di `opener-konsep.md`; jumlah mengikuti fitur, tidak selalu tiga). Mockup UI memakai font & warna PRODUK ASLI — dinilai sebagai "aplikasinya", bukan hiasan; elemen hidup di dalamnya (spektrum, angka, sparkline) digerakkan dari sumber data yang sama dengan latar 3D. Mockup masuk sebagai OBJEK (naik dari bawah, `rotateY` ±10–24° dengan parent `perspective`), bukan kolom layout. Panduan animasi UI app/SaaS: `opener-konsep.md` bagian "Animasi UI untuk app & SaaS".

UI yang memenuhi frame dengan hanya kursor bergerak terasa seperti rekaman layar mati. Bila klik penting bagi cerita, kamera ikut: dekati 0,3–0,5 dtk sebelum kursor tiba (scale 1,4–2,2, `power2.inOut` 0,6–0,9 dtk, target sedikit di atas tengah) → klik terbaca (kursor berhenti ±0,2 dtk, tombol scale .92→1, sorot tipis, kamera hampir diam) → ikuti hasilnya ke wide/panel berubah (0,7–1 dtk, tanpa lompatan). Pilih 1–3 klik penting per babak; klik lain cukup wide/pan pelan; dasbor tenang boleh tanpa zoom. Hindari zoom masuk-keluar <±1,5 dtk. Halus tanpa blur radial. Kode `camTo`/`camWide` (kursor di dalam `ui` agar ikut membesar): `techniques-detail/ui-video-detail.md`.

## 8. Ketikan, angka hidup, dan video sebagai layer

Ketikan hanya untuk teks yang memang diketik di dunia konsep (pesan, perintah, pencarian inti produk), bukan kotak input di setiap opener. Selalu deterministik dari timeline: ketikan via `onUpdate` + slice (BUKAN setInterval), counter `f(t) = base + (t - tStart)`, sparkline/spektrum dari penjumlahan sinus atas `t`.

Video adalah layer footage (dipotong, diposisikan, di-mask, di-grade, dianimasikan bersama elemen lain; semua starter membawa helper `clip()`). Kuat bila gerak nyata berfungsi sebagai bukti (rekaman layar produk, orang memakai produk, proses berjalan, suasana tempat) sebagai satu momen penekanan 3–8 dtk — bukan pengganti motion design; teks/angka/transisi tetap dianimasikan di atasnya. Bila gambar diam cukup, pakai gambar. Sumber ditanyakan ke user seperti foto: file user prioritas, stok berlisensi, atau generate (cek biaya dulu; paling konsisten gambar gaya proyek → image-to-video). Konteks faktual: klip generate dilabeli "ilustrasi/rekonstruksi", wajah orang nyata tidak di-generate. Animasikan PEMBUNGKUSNYA, bukan `<video>`-nya; pola: di dalam perangkat, di dalam wadah, layar terbelah, layar penuh dengan grade/vignette. Isi video mengikuti jam timeline (seek tepat saat scrub, koreksi >0,2 dtk saat putar; tanpa `autoplay`/`loop`/`play()` sendiri); `OPENER.seekFrame(t)` menunggu frame klip siap dan dipakai `snap.mjs`/`export-frames.mjs` otomatis. Maks. 2–3 klip bersamaan; ekspor MP4 lebih lambat; selisih ±1 frame real-time wajar, ekspor tetap presisi; periksa dengan `snap.mjs` di detik klip, jangan hanya browser. Format, ffmpeg, dan API `clip()`: `techniques-detail/ui-video-detail.md`. Hasil akhir menjadi `index.html` + folder `assets/` — sampaikan itu ke user.

## 9. Jebakan

| Gejala | Penyebab | Solusi |
|---|---|---|
| Seluruh frame memutih | bloom threshold rendah + lapisan additive | threshold ≥.5; latar NormalBlending |
| Elemen muncul sebelum animasinya | selector CSS lebih spesifik daripada state awal `opacity:0` | jangan tulis opacity di selector spesifik; biarkan GSAP memberi nilai akhir |
| Editan JS "tidak berpengaruh" | browser meng-cache module | server `Cache-Control: no-store` |
| Ornamen 3D jadi garis putih | benda pipih diputar penuh sumbu Y | goyangan sinus, bukan rotasi penuh |
| Ekor blur terpotong | region filter bawaan 110% | x/y -70%, width/height 240% |
| Teks kusam | tumpukan glow menyedot kontras | hapus glow judul, putih penuh |
| Pita terang memotong teks di horizon | garis grid menumpuk di vanishing point | pudarkan grid sebelum horizon |
| Scrub menghasilkan gambar berbeda-beda | random/akumulasi di render | lihat daftar larangan determinisme |
| Teks patah/lebar salah saat di-split | split sebelum font termuat | tunggu `document.fonts.ready` |
| Huruf/pill "berkedip" sebelum masuk | `tl.set(autoAlpha:1)` lalu `fromTo(immediateRender:false)` beberapa frame kemudian | state awal `.ch`, `.hl-t`, tanda baca = `opacity:0` DI CSS, bukan hanya pembungkus |
| Kartu/teks bergetar lebarnya saat angka berjalan | digit proporsional (1 lebih sempit dari 8) | `font-variant-numeric:tabular-nums` + `min-width` elemen angka |
| Screenshot scrub tertinggal satu langkah | GSAP menulis gaya lazy tick berikut; kanvas menunggu rAF (melambat di tab tersembunyi) | sediakan `OPENER.seek(t)` = `tl.pause(); tl.time(t); gsap.ticker.tick(); render(t)` untuk puppeteer/konsol |

## Detail Files

- `references/techniques-detail/tipografi-dan-blur.md` — menu penekanan, CSS/JS tipografi lengkap (kelas `.line`/`.hl`, `inUp`/`inLeft`/`outUp`/`outLeft`/`mark`/`popDot`), kode motion blur SVG, dan kode pan 3D. Buka dengan `muse.read` saat menulis kode tipografi/blur/pan.
- `references/techniques-detail/push-through.md` — kode `camThrough` dan detail `transformOrigin`/`camZ`. Buka saat menerapkan transisi push-through.
- `references/techniques-detail/kamera-shot.md` — kode rig ukuran shot (`CAM`, `shot`, `cutTo`, `rectIn`, `frameOn`, `applyCam`). Buka saat kamera perlu mendekat ke elemen.
- `references/techniques-detail/transisi-detail.md` — resep object wipe dan menu 9 transisi. Buka saat memilih transisi.
- `references/techniques-detail/latar-detail.md` — nilai spesifik latar Three.js, kode latar terang, menu gerak latar 12 bahasa, menu permukaan, dan menu gaya render objek. Buka saat membangun/memilih latar.
- `references/techniques-detail/ui-video-detail.md` — spesifikasi tile ikon, kode `camTo`/`camWide`, dan detail teknis video sebagai layer (format, ffmpeg, pola, API `clip()`). Buka saat membangun UI demo atau memakai klip video.
