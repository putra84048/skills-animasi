# Gaya 12 — 3D Cutaway

Path `assets/...`, `scripts/...`, dan `references/...` di berkas ini relatif terhadap folder skill `skills/sulap-motion/`.

Gaya 3D Cutaway memperlihatkan diorama halaman rumah dari sudut tinggi: rumput bergaris potong, rumah dua lantai
berdaun jendela biru, pohon, dan pagar kayu, dalam cahaya siang mendung yang lunak. Di depan, tanah dipotong lurus
sehingga lapisan di bawah permukaan terlihat (cokelat muda, lempung jingga, cokelat tua berserat) dan memenuhi
sepertiga bawah layar. Benda di atas tanah ikut bercerita (parit terisi air, lubang resapan, akar, pipa), sementara
satu kata caption putih bergaris gelap berganti di tengah adegan.

**Cocok untuk**: air dan tanah (banjir, resapan, sumur, biopori), pondasi, pipa dan kabel bawah tanah, akar
tanaman, hama, dan segala "apa yang terjadi di bawah halaman rumah".

**Starter dan setelan**
- Contoh lengkap: `assets/contoh/3d-cutaway.html` (sumber potret katalog; 16:9, dan 9:16 lewat `?r=916`). Salin sebagai titik awal, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- `starter-explainer-3d.html`, render langsung ke kanvas (`antialias:true`) dengan ACES, tanpa grain atau vinyet.
- **9:16** (`?r=916`, `SH9` sendiri): kamera simetris `pos [0,17,31] → [0,16.4,29.8]`, lihat `[0,-2.5,-6]`, fov 50, elevasi ±28° (16:9: `[0,19.5,24.5] → [0,18.9,23.4]`, lihat `[0,-2.4,-7]`, fov 50, elevasi ±35°). Hasilnya: puncak atap y ±250 dengan langit di atasnya, tepi potong y ±995, lapis jingga y ±1085–1535 (±23 % tinggi, sama dengan 16:9), lapis bawah mengisi sisa di bawah zona UI. Lebar pandang 9:16 sempit, jadi benda bercerita di penampang dirapatkan ke x 70–930 (lubang biopori berjarak 3,2 m, bukan 7 m; pendar `scale.x` 1+u·1,8, bukan 1+u·3,6). Caption tetap dari titik `[0,0,-4.2]` (y ±845).
- Caption: satu kata huruf kecil, Arimo 700 putih 84 px, `white-space:nowrap`, berpusat di titik proyeksi (`translate(-50%,-50%)`), garis tepi #2a2a2a 3 px dari delapan `text-shadow` (±3 px di sumbu, ±2 px di diagonal) + bayangan `0 5px 8px rgba(0,0,0,.35)`.
- Palet wajib: rumput #8b9c52/#7a8c45 (garis miring yang dilembutkan; hasil render terukur #acbb6d, sama dengan acuan), penampang #3a291e (tipis, 5 % atas tekstur penampang; di bawah ACES tampil ±#22140d) → #9b5a33 bergurat →
  #6e5747 bergurat tak beraturan, dasar #7f5f3d bertekstur halus, stuko #a7a49c, atap #7c5c4f, daun jendela #3e79c0, pintu #a8c8d8,
  air #8fd3df, langit abu-biru #a9b8c8 → #d3d8dc.
- Cahaya: hemisfer 1.0 (langit #f2f6ff, tanah #7b7058) dan matahari .62. Bayangannya harus lunak, bukan siang terik.

**Resep teknis**
- Lempeng rumput = `ExtrudeGeometry` dari poligon halaman (`keShape()` + `ekstrusi()`, DP 1,25), dengan grup 0 = rumput
  dan grup 1 = sisi tanah. Parit atau takik = titik tambahan di poligon itu yang terbuka ke tepi potong `ZF`; isinya
  (air dan sebagainya) = ekstrusi bentuk yang sama, diskalakan di y saat mengisi.
- Lubang di penampang (contoh: biopori): bidang isi bertekstur selebar lubang tepat di depan bidang potong
  (`z = ZF+.015`), mulut setengah lingkaran gelap + cincin di rumput, dan pendar radial transparan yang membesar ke bawah.
- Penampang = `BoxGeometry` setinggi 11 (lapis jingga ±23 % tinggi bingkai di kedua rasio), lapis gelap 5%, dengan atas = dasar dan depan = kanvas lapisan (gelap tipis · oranye-cokelat
  bergurat). Lapisan bawah berupa `PlaneGeometry` yang menggantung dari tepi bawah balok dan dimiringkan menghadap
  kamera (`rotation.x` = −sudut tunduk kamera), dengan `MeshBasicMaterial` dan tekstur gurat tegak buram yang mulus
  berulang. Bidang tegak biasa membuat gurat menguncup ke bawah seperti efek zoom.
- Halaman berakhir di belakang rumah (`ZB` 31), sehingga langit abu-biru terlihat di atas.
- Pohon: batang dan cabang silinder, tajuk 30 `SphereGeometry` berlekuk lembut (verteks dikali 1+.16·sin·sin) di elips tinggi
  tak simetris, hijau tua kusam #5c6c47…#82905f dengan tekstur bercak abu muda dan gelap (sampel acuan). Jangan pakai jitter hash per verteks,
  karena hasilnya berduri.
- Gurat lapisan bawah: garis `stroke` dengan panjang `12+260·hash²`, tebal .8–4.4, miring ±.25 rad, berpita rapat/jarang,
  digambar ulang di tepi seberang lalu di-blur 3 px pada kanvas 3×3 supaya mulus berulang (`repeat` 6×5). Rumah cukup jauh di belakang tepi potong (±9 m), sehingga ada bentang rumput di antaranya.
- Tekstur kanvas yang diulang (`repeat`) WAJIB `RepeatWrapping`; kalau tidak, piksel tepi teregang jadi garis mendatar.
- Rumput bergaris: jajaran genjang dua hijau di kanvas 512, di-blur 9 px sekali lalu ditaburi bintik (`repeat 1/9`).
- Caption: satu kata tampil dari detik kata itu sampai kata berikutnya (kata terakhir sampai `selesai` + .3 dtk), dari
  tabel `[kata, mulai, selesai]` = keluaran `kataScribe()` ("Waktu per kata" di `references/suara-elevenlabs.md`; tabel
  tulis tangan cukup `[kata, detik]`), huruf kecil tanpa tanda baca. Titik jangkarnya dari kunci `JANGKAR` lewat `jalur()`,
  mulai di tengah halaman antara tepi potong dan rumah (`[0,0,-4.2]`); tambah kunci saat kamera pindah adegan (misalnya
  close-up penampang) supaya kata ikut ke tengah adegan baru. Posisi layar dijaga di zona aman (9:16 x 70–930,
  y 200–1450) dan dihitung sesudah `renderFrame()` supaya memakai kamera frame itu.

**Gerak khas**
- Kamera nyaris diam dari depan simetris, mendekat ±1,5 unit dalam 8 dtk.
- Satu perubahan besar di dunia, misalnya parit terisi air. Contoh katalog: hujan turun (1,2–7,9 dtk), lalu air meresap
  dari tiap lubang biopori (mulai 2,4 dtk, berjenjang .25 dtk) sebagai pendar biru yang membesar ke bawah.

**Jebakan**
- `ctx.filter='blur()'` pada ribuan `fillRect` membuat GPU macet dan konteks WebGL hilang (layar hitam tanpa galat
  JS). Blur sekali saja di akhir lewat `drawImage`.
- Kamera terlalu tinggi menipiskan penampang jadi garis (elevasi ±45° hanya menyisakan ±12 % tinggi); makin landai,
  makin tebal: contoh 16:9 ±35°, 9:16 ±28°. Lapis bawah dimiringkan sesuai elevasi (`MIRING` −.59 / −.49 rad).
- Cahaya + ACES menggelapkan warna gelap di bidang tegak (#3a291e tampil ±#22140d). Bila suatu bidang harus tampil persis
  sewarna palet, pakai `MeshBasicMaterial({color, toneMapped:false})` untuk bidang itu saja.

**Jangan** menyalin kalimat atau kata caption acuan; beri penampang yang menjelaskan topikmu, bukan parit acuan.
