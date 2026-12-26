# Gaya 9 — Stickman

Path `assets/...`, `scripts/...`, dan `references/...` di berkas ini relatif terhadap folder skill `skills/sulap-motion/`.

Animasi cerita 2D yang datar tetapi bercahaya sinematik. Satu tokoh stickman berdiri di kamar datar: rak buku, jam
dinding, jendela, meja kerja dengan laptop dan lampu, dan karpet oval. Yang bercerita adalah **cahayanya**. Kamar mulai
dalam malam biru gelap (bulan di jendela, lampu meja hangat, debu melayang), lalu di momen kunci layar dihantam
letupan cahaya emas dengan kata besar serif miring, dan sesudahnya kamar yang sama tampil dalam siang krem hangat
(matahari di jendela, berkas sinar miring, pendar di belakang tokoh). Tokohnya berkepala bulat putih bergaris tebal
dengan peci kecil berpita emas, badan kapsul hijau ramping, serta lengan dan kaki lidi hitam. Caption-nya serif miring
dengan kata yang sedang diucapkan berwarna emas.

**Cocok untuk**: kebiasaan sehari-hari dengan sebelum dan sesudah (tidur, belajar, kerja, olahraga), "kenapa…?" yang
jawabannya mengubah keadaan, cerita motivasi pendek, dan iklan satu tokoh yang beralih dari masalah ke solusi.

**Starter dan setelan**
- Contoh lengkap: `assets/contoh/stickman.html` (sumber potret katalog; 16:9, dan 9:16 lewat `?r=916`). Salin
  sebagai titik awal, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- `assets/starter-explainer-panggung.html` hanya memberi rig `J()`, pemutar, dan modul suara. Caption, `ik()`, `kunci()`,
  `lompat()`, `pendar()`, `tampak()`, kepala berekspresi, dan lapis cahaya ada di contoh; catatan "tanpa caption" di
  starter tidak berlaku untuk gaya ini. Semua gambar per frame didaftarkan di `TIAP`; `render(t)` memanggil semuanya
  tiap frame dan tiap seek.
- Tiga babak cahaya: malam (0 sampai `T_LETUP`), letupan cahaya di `T_LETUP`, lalu siang sampai akhir. Contoh 11 dtk
  dengan letupan di 6,9 dtk. Video yang lebih panjang boleh punya lebih dari satu babak, tetapi tiap pergantian cahaya
  selalu lewat letupan cahaya.
- Kamera diam yang mendorong pelan: grup `KAM` diskalakan di sekitar `L.fokus` (dada tokoh), malam 1,03 → 1,11,
  lalu kembali lebar di letupan cahaya dan mendorong lagi 1,02 → 1,065. Tidak ada potongan atau geser kamera.
- Tata letak lewat objek `L` per rasio (koordinat layar). 16:9: lantai y 790, tokoh di (760, 815) skala 1, jendela
  (1330, 95, 540×345) di kanan atas, meja di kanan (x 1250–1870, permukaan y 665), rak (185, 300) di kiri atas, jam
  (1010, 200).
- **9:16**: bukan potongan 16:9. Lantai y 1236, tokoh di (510, 1300) skala 1,3, fokus kamera (510, 980), jendela
  (640, 250, 380×420) di kanan atas, jam (250, 330) r 62 dan rak (70, 640) di kiri, meja mulai x 700 dan terpotong tepi
  kanan. Caption 76 px, paling banyak dua baris (±6 kata; baris ketiga turun ke y ±1540): pindah baris bila lebih dari
  860 px (jarak baris 1,22 × ukuran), kalimat yang lebih panjang dipecah per frasa jadi potongan `KAL` sendiri; rata
  tengah x 510, pusat y 1440, di bawah kaki. Kata besar 116 px di (84, 930), di kiri lengan tokoh. Dasar gelap caption mulai 60 % tinggi.
- Huruf: Lora italic dari Google Fonts. Caption 500, 64 px di 16:9 (y 968, rata tengah) dengan
  `drop-shadow(0 2px 2px rgba(0,0,0,.6)) drop-shadow(0 0 12px rgba(20,12,4,.45))`, isi `#F7EFDF`, kata aktif `#E8C15A`.
  Kata besar momen kunci 700, 150 px di (200, 500), isi `#E2B23E` dengan pendar emas dan bayangan cokelat 5 px.
  Tanda tanya dan "z" memakai Lora italic 700 yang sama.
- Palet wajib: garis `#14162A`; dinding `#F2E3C5` bergaris tegak `#E8D3AD`; plint `#A27C55`; lantai `#CDA97C` →
  `#A9845B`; kayu `#9C6B43` / `#7B5233`; karpet `#8E2D2C` berpita `#C99B42`; kepala `#FFFFFF` (malam `#E3E8F6`);
  baju `#1F7A55` (malam `#1B6455`); peci `#20212C` berpita `#E0B64A`; emas `#E8C15A`; krem `#F7EFDF`; multiply malam
  `#3A50C4`; langit malam `#0B1650` → `#1D2C78`; langit siang `#86BDE8` → `#CFE5F2`; matahari `#F4D35E`; cahaya layar
  `#8FE3FF`; letupan cahaya `#EEC659`.

**Resep teknis**
- Kamar digambar **sekali** dalam warna siang. Malam = satu persegi `#3A50C4` dengan `mix-blend-mode:multiply` di atas
  kamar, sehingga dinding, buku, meja, dan lantai ikut jadi biru tua tanpa digambar dua kali. Lampu yang dimatikan
  ditambah persegi multiply kedua `#7A86BE` (opasitas sampai .55). Benda yang digambar di depan tokoh (di atas
  multiply, mis. tepi baskom yang dimasuki tangan) memakai warna malam = warna siang × `#3A50C4` per kanal
  (`#44629E` → `#0F1F79`).
- Lapis di atas multiply: langit malam (bintang berkedip, bulan berpendar) yang di-klip ke empat kaca jendela, cahaya
  lampu meja (`mix-blend-mode:screen`: pendar bulat + kerucut gradasi ke lantai), dan berkas matahari siang (dua poligon
  gradasi miring dari jendela ke lantai, juga `screen`). Sesudahnya tokoh, efek, debu, vinyet (malam biru, siang cokelat
  hangat), dasar gelap di bawah caption, dan persegi letupan cahaya.
- Semua cahaya memakai `radialGradient` dari `pendar(id, warna, a, b, tengah)`, tanpa filter blur SVG. Lapis yang
  opasitasnya 0 disembunyikan dengan `tampak()` (`display:none`).
- Letupan cahaya: persegi `#EEC659` naik ke .92 dalam 0,08 dtk lalu meluruh `exp(−4,2·t)`; malam di bawahnya langsung
  dimatikan. Bersamaan dengan itu cincin emas melebar dari ikon di atas kepala, 7 bintang kilau berdenyut, dan kata
  besar muncul dengan skala 1,3 → 1 (`easeBack`), bertahan ±2,6 dtk, lalu memudar.
- Tokoh: kepala r 58 bergaris 7 px, peci trapesium miring 4° dengan pita emas; badan = dua garis bertumpuk dari bahu ke
  pinggul (tepi 38 px `#14162A`, isi 27 px hijau) + kerah V; lengan 11 px dan kaki 13 px dihitung `ik()` dua tulang
  (lengan 86 + 86, kaki 91,5 + 91,5; siku dan lutut dipilih yang menjauhi badan); tangan bulat putih r 10, sepatu elips
  putih 20×11. Posisi tangan diberi kunci `[t, x, y]` dalam koordinat tokoh berdiri dan ikut badan saat melompat.
- Ekspresi = grup wajah yang ditukar: `melek` (mata bulat lebar berkantung, pupil melirik ke benda yang dipegang),
  `bingung` (satu alis naik, mulut berombak, tetes keringat), `ngantuk` (mata setengah, mulut O), `tidur`, `senang`
  (mulut terbuka lebar berlidah), dan `kedip`.
- Benda pemicu di tangan (di contoh HP) membawa cahayanya sendiri: layar `#8FE3FF` yang isinya menggulir, pendar
  `screen` r 190 di wajah, dan berkas gradasi dari layar ke mata. Semuanya padam saat benda dimatikan.
- Lambang di atas kepala (di contoh baterai penuh yang terisi tiga batang, siang) memakai 10 sinar berdenyut dan
  pendar krem r 250 di belakang kepala. Pilih lambang yang cocok dengan topik; boleh tampil sejak malam. Detail kecil
  di tangan atau jari (keriput, cincin, luka) tidak terbaca di tangan bulat r 10, jadi digambar besar sebagai lambang ini.
- Caption: SVG text per kata yang diukur setelah font siap, pudar masuk-keluar 0,15 dtk; kata aktif = kata terakhir
  yang waktunya sudah lewat. Waktu tiap kata diambil dari bagian "Waktu per kata" di `references/suara-elevenlabs.md`.

**Gerak khas**: kamera mendorong pelan; tokoh bernapas (naik-turun 2,5 px); malam: memegang benda, menggaruk kepala
dengan tanda tanya yang meletup, menguap dengan "z" naik; letupan cahaya; siang: jongkok, lompat kodok (kaki ditekuk ke
samping, tinggi 150), mendarat, lalu kedua tangan di atas sambil bergoyang. Jarum jam berputar cepat menandai waktu;
uap cangkir, awan, bintang, dan debu selalu bergerak; grafik laptop naik batang demi batang di siang.

**Jebakan**
- Malam yang digambar ulang dengan warna sendiri hampir selalu tidak serasi dengan siangnya. Pakai multiply.
- Multiply yang terlalu gelap membuat buku dan perabot hilang; malam harus tetap memperlihatkan isi kamar.
- Kaki yang terlalu panjang untuk jarak pinggul–lantai membuat lutut menekuk ke luar seperti kaki busur saat berdiri.
- Caption krem di lantai siang yang terang tidak terbaca tanpa dasar gelap dan bayangan ganda.
- Lapis blend dan pendar layar penuh yang tetap tergambar walau opasitasnya 0 memperlambat render.

**Jangan**: menyalin kalimat acuan, memakai topik "buntu lalu dapat ide", atau menampilkan merek dan logo apa pun.
