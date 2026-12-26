# Gaya khusus explainer: buku sketsa vintage & aksi kontinu — detail explainer.md

Buka file ini hanya bila gaya yang dipilih adalah gaya 2 (buku sketsa vintage/ukiran sepia) atau gaya 3 (aksi kontinu, satu subjek tak berhenti). Prinsip intinya diringkas di explainer.md.

## Gaya kedua: "buku sketsa vintage" (ukiran sepia di atas kertas tua)

Dipakai untuk explainer sejarah (mesin uap, 64 dtk, 9:16, tanpa audio).

- Semua gambar di-generate dalam satu batch dengan awalan prompt yang sama: "Vintage 19th-century
  copperplate engraving illustration, fine sepia ink cross-hatching, etching style … isolated on a plain
  white background, no text, no border". Potret tokoh sejarah: "engraved portrait … bust inside an oval" —
  sebutkan era/profesinya, bukan namanya, lalu beri label nama di layar dan kredit "ilustrasi gaya
  ukiran".
- Latar dihapus (remove background) lalu cutout dipasang dengan `mix-blend-mode:multiply` di atas
  tekstur kertas (juga hasil generate, 9:16) agar tinta seolah "meresap" ke kertas; bayangan hanya untuk
  objek besar.
- Tipografi: serif display tebal (Playfair Display 900) + Garamond italic untuk kalimat penghubung +
  small-caps berspasi (Cinzel) untuk label tahun/nama; anotasi tulisan tangan berwarna karat; highlighter
  emas transparan.
- Tahun besar sebagai "ghost" outline di bagian atas, label "Tempat · Tahun" di bawahnya — ini linimasa
  tanpa garis linimasa.
- Batas generator (maksimal 4 job bersamaan): kirim remove-background secara bertahap, 3–4 sekaligus.


## Gaya ketiga: "aksi kontinu" — satu subjek yang tak pernah berhenti

Penawar untuk explainer yang "terasa slide PPT" meski kameranya sudah dikoreografi. Contoh polanya:
explainer olahraga berkecepatan tinggi (ilustrasi flat, 16:9): semua fakta disampaikan TANPA menghentikan
aksinya. Bisa 100 % vektor SVG yang digambar secara prosedural di JS (tanpa gambar hasil generate) —
justru itulah yang menghadirkan rasa motion graphic After Effects.

Prinsip-prinsipnya (urutannya penting):

1. **Satu pahlawan, dari detik 0 sampai akhir.** Subjek utama (atlet, kereta, motor, kurir) tidak pernah
   keluar frame. Yang berganti adalah DUNIA di sekelilingnya, bukan subjeknya. Bila ada 10 adegan,
   pahlawan hadir di kesepuluhnya.
2. **Selalu bergerak.** Latar mengalir (parallax 2–3 lapis, looping), ada garis kecepatan, partikel
   percikan/debu/asap, subjek sendiri bergoyang halus. Tidak ada satu detik pun yang benar-benar diam —
   bahkan ketika angka besar sedang dibaca.
3. **Angka adalah properti panggung, bukan overlay.** Angka besar berdiri di dalam dunia (di belakang
   subjek, dengan kedalaman parallax), lalu subjek MELINTAS DI DEPANNYA dan menyapu angka itu keluar.
   Angka yang berubah (35 → 43) berputar seperti odometer di tempatnya, bukan fade in/out.
4. **Sudut pandang berganti, subjek tetap di tengah.** Samping → depan (head-on) → miring mengikuti
   tikungan (seluruh dunia di-rotate 8–15°) → atas (top-down). Pergantian sudut = pergantian adegan;
   tidak perlu cut.
5. **Perubahan palet = perubahan tempo.** Ketika cerita memuncak (kecepatan, bahaya), latar berganti
   warna dalam 0,3 dtk + blur gerak; subjek tetap. Kembali ke palet awal saat tempo menurun.
6. **Perbandingan tetap di dalam dunia yang sama** (angka pembanding berdiri di latar, objek pembanding
   lewat di jalur lain), bukan layar yang dibelah menjadi panel — membelah layar terasa "templat" dan
   menghentikan dunia.
7. **Teks hanya dua lapis: angka besar + label dunia.** Tanpa subtitle (lihat "Default yang sering salah
   dikira" di explainer.md); tanpa kicker/body/badge.

Resep teknis (HTML + GSAP):

- Pahlawan = beberapa lapisan PNG (badan, kepala/helm, kendaraan, bayangan) dalam satu `#hero` agar tiap
  bagian bisa bergoyang sendiri (`yoyo` ±6–10 px dengan periode berbeda) + `#hero` di-nudge ±25 px.
- Latar = 2–3 strip lebar (`width:300%`) yang `x`-nya di-loop (`repeat:-1`, `ease:'none'`); kecepatan
  lapisan belakang ½ dari lapisan depan. Ganti "tempat" dengan mengganti isi strip ketika berada di luar
  frame.
- Angka dunia: elemen di lapisan `.deep` (skala .9, bergerak ¾ kecepatan latar depan) sehingga subjek di
  depan menutupinya saat melintas. Odometer: dua `<span>` bertumpuk di dalam `overflow:hidden`, tween `y`.
- Ganti sudut: siapkan 2–3 set gambar pahlawan (samping/depan/atas) yang di-generate dalam satu batch
  dengan gaya sama; saat berganti, whip 0,25 dtk (blur gerak berarah + geser 60 px) lalu set berikutnya
  sudah dalam keadaan bergerak.
- Tikungan: `rotate` seluruh `#world` 8–15° selama 1,5 dtk, subjek ikut miring sedikit lebih banyak
  (lead 3–5°).
- Palet: semua warna lewat CSS variable; tween `--bg`, `--ink` dengan gsap (registerPlugin tidak perlu;
  tween sebuah objek lalu `style.setProperty`).
- Objek dunia diberi `t0` (masuk) dan `t1` (dibuang) agar gunung/portal yang sudah "ditembus" tidak tetap
  tergambar di depan subjek.
- Menyembunyikan satu view dengan `visibility:hidden` TIDAK menyembunyikan anak SVG yang punya atribut
  `visibility="visible"` sendiri — atribut anak mengalahkan induknya, sehingga objeknya "tembus" ke view
  lain (penanda peta muncul di atas kereta tampak samping, dan tampak buram karena view lama masih
  ber-filter). Untuk menampilkan anak, HAPUS atributnya (`removeAttribute('visibility')`), jangan diset
  'visible'.
- Bangunan/peron yang "melayang": hanya kanopi + tiang tipis tanpa dinding di belakang subjek dan lantai
  di depan roda. Tambahkan dinding berjendela di lapisan belakang dan lantai peron di lapisan depan yang
  menutupi bogie.
- Grup SVG yang di-scale/diputar dari titik (0,0) lokalnya (kereta yang mendekat, subjek yang miring):
  tulis atribut `transform` secara langsung (`translate(x y) scale(s)`), jangan `gsap.set` —
  `transformOrigin` GSAP diukur dari kotak pembatas elemen dan `svgOrigin` dari koordinat global,
  sehingga objek meloncat atau menghilang saat berukuran kecil.
- Ukuran teks tetap mematuhi aturan "Keterbacaan di ponsel" di explainer.md.

**Sudut pandang WAJIB berganti.** "Subjek tampak samping + teks" dari awal sampai akhir terasa diam dan
monoton, sekalipun latarnya mengalir dan kameranya bergerak. Aturannya: tidak boleh ada tiga adegan
berurutan dengan sudut yang sama, dan setiap fakta baru idealnya mendapat "instrumen" sendiri. Katalog
sudut yang sudah terbukti (semuanya vektor, semuanya dari rig yang sama):

| Fakta | Sudut / instrumen |
|---|---|
| pembuka & penutup | samping (jangkar visual — hanya di sini subjek boleh "sekadar lewat") |
| kecepatan | kabin pengemudi: jarum speedometer menyapu + angka digital mengikuti, rel mengalir di kaca depan |
| rute / jarak / titik henti | simulasi peta: rute tergambar, penanda berjalan, titik muncul, kamera zoom di awal → seluruh rute |
| medan / terowongan / tanjakan | profil ketinggian (grafik kontur), rute memotong bukit, terowongan sebagai segmen berongga, yang terpanjang disorot lalu di-zoom |
| perbandingan waktu | balapan di peta: tiga penanda berangkat bersamaan di jalurnya masing-masing, satu jam tempuh berjalan, pemenang tiba ketika yang lain baru menempuh ¼ jalan — bukan panel |
| jumlah / kapasitas | interior: lorong kabin berperspektif, deretan kursi menyala berurutan, jendela dengan pemandangan mengalir |
| kedekatan / skala | tampak depan: subjek mendekat dari titik hilang hingga memenuhi frame |

Urutan yang nyaman: samping → kabin → peta → profil → balapan di peta → depan → interior → samping. Setiap
view = satu `<div class="view">` berisi SVG sendiri, diganti dengan whip (blur + geser 0,3 dtk); render
setiap view tetap berupa fungsi murni dari waktu & jarak dunia yang sama, sehingga sinkronisasi VO tidak
terganggu saat view berganti.

Pemecah monoton paling murah bila hanya sempat membuat satu: **simulasi peta rute**. Peta vektor bergaya
(garis pantai, sungai, waduk, ikon gunung, jalan tol tipis, gumpalan kota, kompas + skala), rute digambar
dengan `stroke-dasharray = panjang` dan `dashoffset` mengikuti progres; penanda subjek bergerak lewat
`getPointAtLength` dan diputar mengikuti garis singgungnya; stasiun/titik "muncul" (scale 0→1 dengan sedikit
overshoot) ketika progres melewati fraksi panjangnya; kamera peta mulai dengan zoom 2–2,5× di titik awal,
mengikuti penanda, lalu melonggar ke seluruh rute (`translate(pusat) scale(z) translate(-cx -cy)` dihitung
dari progres). Angka total (jarak, waktu) muncul setelah zoom out. Tanpa ini, "subjek + teks" dari awal
sampai akhir tetap terasa diam meskipun latarnya mengalir.

Kamera tampak samping juga harus "bernapas": rangkaian keyframe `[t, zoom, cx, cy]` (dorong masuk
1,06–1,12× di momen penting: angka besar, mulut terowongan, kedatangan) + osilasi lambat ±0,6 %,
diterapkan pada satu `<g>` pembungkus isi SVG — bukan pada teks HTML yang menempel di kamera.

Jebakan: bila gambar pahlawan berganti di setiap adegan (pose baru, warna baru), efek "satu subjek" hilang
— jaga siluet, warna, dan posisinya di frame. Dan jangan hentikan latar demi membaca teks; cukup
perlambat sampai 40 %.
