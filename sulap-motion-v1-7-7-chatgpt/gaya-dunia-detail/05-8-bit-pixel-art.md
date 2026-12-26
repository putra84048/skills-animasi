# Gaya 5 — 8-Bit Pixel Art

Path `assets/...`, `scripts/...`, dan `references/...` di berkas ini relatif terhadap folder skill `skills/sulap-motion/`.

Gim platform 8-bit yang polos dan tegas, ditonton seperti orang sedang bermain: kota malam ungu di bawah bulan piksel,
pelari kecil bertopi merah di atas dinding bata, koin kuning, HUD skor gelap, dan kotak dialog yang diketik. Gridnya
sangat kasar (160×90, satu piksel = 12 px layar) dan semua warnanya datar: tidak ada dither, gradasi, bloom, maupun
garis scan; garis tepi hanya bingkai putih kotak dialog. Kesan gimnya datang dari gulir per piksel utuh dengan tiga
kecepatan, aksi yang berirama, dan efek suara gim di tiap aksi, tanpa VO.

**Cocok untuk**: fakta dan angka yang bisa "dikumpulkan" (skor, rekor, hitungan), intro kanal gim, iklan aplikasi
kasual, dan konten anak. Fakta dibawa kotak dialog, banner `LEVEL n`, dan HUD berhuruf 3×5, bukan caption besar
maupun VO.

**Starter dan setelan**
- Contoh lengkap: `assets/contoh/8-bit-pixel-art.html` (sumber potret katalog; 16:9, dan 9:16 lewat `?r=916`). Salin
  sebagai titik awal, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- `assets/starter-explainer-piksel.html`. Setel `LW=W/12, LH=H/12` (160×90; 9:16 lewat `TEGAK`: 90×160, panggung 1080×1920).
- `POST={cahaya:0, scan:0, vig:0}`. `SHOTS` diam (satu kunci di tengah) dan tanpa zoom.
- Huruf: `teks35()` bitmap 5 baris dari contoh: lebar glif 3, kecuali M dan W 5 dan N 4 (versi 3 kolomnya terbaca H dan
  n), jarak 1; S bersudut terpotong supaya beda dari 5; '×' = x kecil, juga `, / % & ±`. Putih untuk HUD dan dialog,
  kuning untuk "+1", banner, dan kata kunci dialog. Bayangan (`bayang`) selalu 1 piksel ke kanan-bawah di skala berapa
  pun. Glif baru = bit baris demi baris di `F35` (15 bit = lebar 3, 25 bit = lebar 5); `lebar35()` mengukur lebar teks.
- Palet wajib (dari acuan): HUD `#0C061D`; langit `#180E3D #28155E #481E77 #78288A #B63E89 #EC706A #F8B160`;
  gedung `#3A1F61` / `#1E1337`, jendela `#FED153`, jalan `#000000`, rumput `#3ECD59`; bata `#A8502A #B6582F`, nat
  `#974720`; bulan `#FBE8A6`; bintang `#FFFFFF #7C6CAF`; topi `#EB4332`, kulit `#F1CA99`, baju `#2D69FD`, kaki
  `#1C1418`; koin `#FCD248` + sorot `#FDF4AC`.

**Resep teknis**
- Lapisan berurutan: pita langit + bintang + bulan, gedung belakang, jalan hitam, gedung depan, rumput, bata, benda
  (penghalang, power-up), koin, tokoh, efek sekejap, dan "+1". HUD, banner, dan kotak dialog digambar di kanvas HUD
  terpisah, jadi tidak ikut bergetar.
- Pita langit = `T.B.fill(warna, baris)` per baris, tanpa transisi. Bulan = 16 baris dengan lebar `[8,8,12,12,16×8,12,12,8,8]`.
- Gedung prosedural: lebar, celah, dan puncak dari `hash(n)`; posisi layar = posisi dunia − `FL(S(t)·v)`. Belakang
  `v=15`, lebar 9–13, celah 1. Depan `v=36`, lebar 12–18, celah 2–6, jendela 2×2 tiap 4 kolom × 5 baris (±55 % menyala).
- Bata `v=60`: pita nat 2 baris, lalu bata 7×5 + nat 1 yang bergeser 4 piksel tiap baris. Nada per baris bata: dua baris
  `#A8502A`, lalu satu baris `#B6582F` (baris bata ketiga dari atas terang). Di contoh `r=FL((y−bata+5)/6)`, jadi baris
  bata pertama r=1 dan terang bila `r%3===0`; bila baris pertama dihitung r=0, terang bila `r%3===2`.
- Tokoh `spr()` 8×10 + dua frame kaki (12 fps pada laju 1), x tetap ±24 % lebar. Lompatan dari jadwal `AKSI`:
  `h = 14·4u(1−u)`, `u = (t − tLompat)/0,5`, jadi puncaknya 0,25 dtk sesudah lompat; irama dasarnya satu lompatan tiap 1 dtk.
- Gulir memakai jarak tempuh `S(t)` (integral laju; laju 1 = 60/36/15 piksel/dtk), bukan `t`, supaya dunia bisa
  berhenti, mundur, atau lebih cepat. Koin dan benda lain dijadwalkan dari waktu sentuh:
  `x = xTokoh + (S(tSentuh) − S(t))·60`, sehingga tepat tersentuh di puncak lompatan atau di tanah. Setelah tersentuh:
  skor +50, jumlah +1, dan "+1" naik 40 piksel/dtk selama 0,45 dtk.
- 16:9: HUD 9 baris (teks di baris 2), pita langit dirapatkan, jalan di baris 60–63, rumput 64–67, bata 68–89.
  Banner di baris 14–24; kotak dialog di bata, kolom 20–138 × baris 69–88: 2 baris selebar 28 huruf 3 kolom (111 piksel).
- 9:16 (90×160), ukuran benda sama: HUD 20 baris dengan teks di baris 13–17 (y 156, di bawah kepala layar Shorts),
  skor mulai kolom 6, 3 nyawa di kolom 36–54, ikon + jumlah koin berakhir di kolom 76. Pita langit mulai baris 20
  (`[20,24,36,48,62,68,77]`), bulan di (62, 42), banner di baris 22–32. Gedung, jalan, rumput, dan bata = susunan 16:9
  digeser 30 baris: puncak gedung belakang 59–66, depan 67–77, jalan 90–93, rumput 94–97, bata 98–159 (baris 125 ke
  bawah tertutup UI, cukup bata). Pelari di kolom 18–25, tokoh/koin/"+1" di baris 47–93. Kotak dialog di bata, kolom
  6–76 × baris 98–124 (x 72–924, y 1176–1500): 3 baris selebar 16 huruf 3 kolom (63 piksel). Semua teks di kolom 6–76 dan
  baris 13–124.
- Kotak dialog (`kotak()` + `dialog()` di contoh): isi `#0C061D`, bingkai putih 1 piksel dengan 4 sudut terpotong,
  jarak bingkai ke teks 3 piksel, huruf 3×5 putih, kata kunci (`*kata*` di teks) kuning `#FCD248`, jarak baris 7.
  Membuka dan menutup dari tengah (0,12 / 0,1 dtk), teks diketik 30 huruf/dtk. Halaman utuh tampil selama syarat baca
  (kata ÷ 2,5 + 0,5 dtk per kalimat) dengan ▼ 3×2 putih berkedip 2× per dtk di kanan bawah (rata kanan teks, 1 piksel di
  atas bingkai), lalu halaman berikutnya diketik di kotak yang sama atau kotak menutup. `bungkus()` memecah kalimat per
  kata menurut lebar piksel glif; isi yang lebih dari 3 baris (9:16) atau 2 baris (16:9) dijadikan halaman berikutnya.
- Banner `LEVEL n`: `teks35` skala 2, kuning, bayangan `#0C061D` 1 piksel; masuk dari kanan 0,2 dtk, diam 0,8 dtk,
  keluar ke kiri 0,2 dtk.
- Tanpa VO. Semua aksi ada di satu tabel `AKSI` (`{t, jenis}`) yang dipakai gambar dan suara sekaligus: `mulai`,
  `dialog`, `lompat`, `koin`, `tabrak` (dunia mundur 0,15 dtk lalu diam sampai lompatan berikutnya, getar 1–2 piksel
  0,3 dtk, tokoh berkedip), `kalah` (satu nyawa berkedip 0,5 dtk lalu kosong), `power-up` (tokoh berganti warna
  0,8 dtk, laju ×1,5), dan `naik-level` (banner). `rencanaSuara()` mengubahnya menjadi `AUDIO_PLAN` dengan `vo:[]`: `sfx-pilih` .30
  (mulai, kotak membuka, ganti halaman), `sfx-ketik` .25 tiap 2 huruf yang muncul, `sfx-lompat` .22, `sfx-koin` .32,
  `sfx-tabrak` .45, `sfx-kalah` .40, `sfx-power-up` .50, `sfx-naik-level` .50. Berkasnya dari ElevenLabs atau
  `python scripts/sfx_gim.py assets/audio`. Musik chiptune opsional `{src:'assets/audio/music.mp3', vol:.5}` dari
  `python scripts/musik_main.py assets/audio/music.mp3 --gaya gim --detik <D>`; di contoh lapis musik ±6,5 LU di bawah
  lapis efek. Kerapatan contoh: ±1 lompatan dan 1–2 koin per dtk, 97 entri efek untuk 16 dtk.

**Gerak khas**: kamera diam, dunia bergulir dengan tiga kecepatan per piksel utuh (60/36/15), lompatan berirama ±1 dtk,
koin "+1" yang naik, angka HUD yang bertambah, teks dialog yang diketik, dan aksi gim (tabrak, power-up, naik level)
yang masing-masing berbunyi.

**Jebakan**
- Font Google tidak terbaca di grid 160×90: pakai huruf bitmap 3×5.
- Celah gedung belakang lebih dari 1 piksel membuka bidang koral yang lebar; di acuan koral hanya garis tipis.
- Gedung yang terlalu rendah memperlihatkan pita koral/jingga sebagai bidang, bukan celah.
- Nada bata acak per bata tampak belang; acuan memakai nada per baris.

**Jangan**: menambah dither, bloom, atau garis scan, karena acuan polos; jangan memakai blok tanda tanya,
pipa hijau, jamur, atau tokoh bermerek; angka HUD dan teks tetap milik sendiri.
