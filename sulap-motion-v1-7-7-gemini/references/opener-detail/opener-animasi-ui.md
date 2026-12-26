# Animasi UI untuk app & SaaS — layout, warna, ritme

Detail animasi UI dari `opener-konsep.md`. Buka file ini dengan `muse.read` untuk opener app/SaaS (konsep 16 menjadikan animasi UI tulang punggung seluruh video; konsep 5, 9, 10, 15 memakai minimal satu babak UI hidup). Palet dan gaya tetap diturunkan dari brand (Hukum #3, Hukum kerangka #7 di dokumen utama).

Untuk produk aplikasi atau SaaS, bukti paling meyakinkan adalah produknya BEKERJA. Apa pun konsep
induknya (5, 9, 10, 15, 16…), opener app/SaaS memiliki minimal satu babak UI hidup: UI dirakit, dipakai,
dan menghasilkan sesuatu — bukan screenshot diam yang di-zoom. Konsep 16 menjadikan animasi UI tulang
punggung seluruh video.

**Hanya itu yang wajib.** Semua isi bagian ini — kursor, avatar, lencana, karusel, perangkat, angka
layout dan proporsi warna — adalah perbendaharaan, bukan resep. Pilih yang sesuai produk; palet, latar,
dan gaya tetap diturunkan dari brand (Hukum #3).

**Membangun UI untuk animasi**
- Susun ulang UI produk user sebagai komponen DOM/vektor yang disederhanakan, bukan tangkapan layar:
  judul, tombol, dan label yang diceritakan tetap terbaca; teks kecil lainnya menjadi garis abu membulat.
- Komponen, warna, istilah, dan font diambil dari produk milik user (font UI = font produk). Bila user
  belum punya UI, rancang UI minimal yang masuk akal untuk kategorinya dan tunjukkan dulu bersama style
  brief.
- Satu layar = satu tugas: satu panel, satu aksi, satu hasil. Bagian yang tidak dipakai di-crop keluar
  frame atau diburamkan.
- Panel melayang tanpa bingkai perangkat: kartu putih, sudut membulat, bayangan lembut lebar yang jatuh
  jauh di bawah (bukan garis tepi). Perangkat (laptop/ponsel) disimpan untuk babak pernyataan dan
  penutup.
- Pemicu aksi bebas dipilih: kursor biasa, jari/tap untuk app ponsel, atau tanpa kursor sama sekali (UI
  bereaksi sendiri). Salah satu variasi OPSIONAL: kursor persona — panah kursor dengan avatar bulat
  pengguna di sebelahnya, dipakai bila penting menunjukkan SIAPA yang sedang bekerja (avatar dari user
  atau dibuat baru).
- Data selalu hidup: bar terisi berurutan, progres bertingkat, angka berjalan, baris daftar muncul
  stagger (deterministik, `techniques.md` §9).
- Kamera mengikuti interaksi bila perlu: sebelum klik penting kamera mendekati area target, klik terbaca
  besar, lalu mundur/bergeser ke hasilnya (`techniques.md` §8). Tidak di setiap klik — babak UI yang
  tenang boleh wide saja, asalkan video tidak terasa diam.

**Contoh urutan — konsep 16** (bukan naskah — Hukum kerangka #7; alurnya diambil dari produk user)
1. Alat-alat lama berserakan: jendela dan berkas melayang di bidang miring 3D, kamera drift.
2. Ikon produk lahir dari balik tumpukan: simbol berputar sendirian, lalu wadah ikon aplikasi tumbuh di
   belakangnya.
3. Ikon naik sambil mengecil; judul muncul; UI dirakit (input, chip saran); pemicu aksi (kursor, jari,
   atau UI sendiri) menjalankannya.
4. Panel mekar ke langkah berikutnya: unggah/pilih → proses dengan progres.
5. Hasil: dokumen/dashboard dengan data yang terisi; kamera bergeser pelan.
6. Hasil dikunci ke dalam lencana yang menyusut hingga tinggal ikon; lencana integrasi menempel.
7. Siapa yang memakai: avatar peran + pil label muncul tersebar.
8. Ekosistem: jendela dan ikon berkas muncul, lalu melengkung menjadi karusel di sekitar ikon.
9. Isi berganti, wadah tetap: satu dokumen, judul kasus pemakaian berganti 3–5 kali.
10. Kalimat manfaat + baris chip kemampuan yang berjalan.
11. Sisi ikon 3D raksasa lewat sebagai bidang warna → ikon mundur → letupan & orbit integrasi.
12. Pernyataan posisi di samping ikon; perangkat masuk mendorong kalimat, ikon terbang ke layarnya,
    jendela UI keluar dari layar.
13. Babak masalah (opsional): satu benda simbol gelap besar + kalimat masalah.
14. Penutup: perangkat di atas alas berputar pelan dengan UI asli, ikon + kalimat ajakan kata demi kata
    di sisinya; ikon membesar ke lensa sebagai bumper.

**Menu gerak UI** (pilih yang dibutuhkan alur produk; jangan semuanya)
- **Perakitan komponen**: judul → bar input mekar dari tengah → placeholder diketik → baris chip saran
  menyusul stagger dari bawah.
- **Klik yang terasa**: kursor tiba dengan ease-out, berhenti sekitar 0,2 dtk, tombol tertekan (scale .92
  → 1), baru layar bereaksi; bila klik itu penting, kamera mendekat sebelum klik dan mundur/bergeser
  sesudahnya.
- **Panel mekar ke langkah berikutnya**: panel yang diklik membesar dan isinya berganti menjadi layar
  langkah berikutnya — satu wadah, bukan ganti slide.
- **Berkas terbang ke dropzone**: thumbnail berkas dibawa kursor ke area unggah; begitu jatuh, baris
  progres analisis terisi satu per satu.
- **Grafik terisi berurutan**: bar horizontal tumbuh dari kiri dengan stagger sekitar 0,08 dtk; warna
  data bergradasi dari warna brand ke warna kedua.
- **Jendela melayang miring 3D**: jendela UI dan kartu tabel di bidang miring (rotateX 20–35°, rotateZ
  −10…−20°); ikon jenis berkas/integrasi menempel di sudutnya.
- **Karusel jendela**: jendela-jendela melengkung membentuk silinder yang berputar mengelilingi ikon
  produk; ikon flip di tengahnya.
- **Isi berganti, wadah tetap**: satu panel diam; judul di atasnya berganti dengan roll vertikal (yang
  lama naik memudar, yang baru naik dari bawah) dan glyph ikonnya flip — setiap sekitar 1,5 dtk. Banyak
  kasus pemakaian tanpa perlu menjejerkan kartu.
- **Chip berjalan**: 2–3 baris chip kemampuan/templat bergeser horizontal pelan, arahnya bergantian per
  baris; setiap chip punya garis aksen warna di tepi kiri.
- **Peran muncul + pil label**: avatar bulat muncul satu per satu di posisi tersebar asimetris; dari tiap
  avatar garis tipis terbentang lalu menjadi pil label peran.
- **Lencana integrasi**: produk dan layanan yang terhubung masing-masing di lencana bulat putih; lencana
  kedua mekar dari sebuah titik lalu menempel di samping yang pertama.
- **Letupan & orbit integrasi**: ikon layanan meletup keluar dari ikon produk, melayang tersebar, lalu
  tersedot kembali.
- **Ikon app 3D tebal**: ikon produk memiliki ketebalan sisi yang terlihat saat berputar; dipakai sebagai
  pemisah bab dan bumper penutup.
- **Perangkat membawa UI**: perangkat masuk dari tepi mendorong kalimat keluar; ikon flip lalu terbang
  ke layarnya; jendela UI keluar dari layar dan melayang di sekelilingnya.
- **Kartu diangkat keluar**: UI meredup ke abu, satu widget terangkat melayang di depan, latar di
  belakangnya berubah menjadi bidang warna brand.
- **UI meledak menjadi diagram**: kolom satu bagian terlepas menjadi kartu-kartu yang terhubung garis
  induk → anak.
- **Fokus kedalaman**: satu kartu membesar tajam, kartu lain mengecil dan buram.
- **Layar terbelah UI / klaim**: belahan terang berisi potongan UI, belahan berwarna berisi klaim;
  belahannya menutup menjadi zoom ke detail berikutnya.

**Layout** (angka titik tolak, bukan target)
- Contoh: latar satu bidang abu sangat terang di hampir semua babak dan kartu UI putih murni yang
  terangkat hanya oleh bayangan. Latar gelap, berwarna brand, atau bergradien sama sahnya bila brand
  memintanya; latar tetap bergerak (§7c) dan boleh berganti warna per bab.
- Satu objek fokus per momen: ikon produk sekitar 15–27 % tinggi frame, panel UI demo 60–90 % lebar
  frame, perangkat sekitar 45–55 % lebar.
- Teks satu gaya: grotesk geometris bobot regular, sentence case, hampir hitam; tinggi baris sekitar 6 %
  tinggi frame, 1–2 baris. Teks tidak ditumpuk di atas UI — ia berdiri di SISI objek (kiri
  ikon/perangkat, atau di atas panel sebagai judul); ikon produk boleh menjadi "kata terakhir" sebuah
  kalimat.
- Chip dan tombol yang merupakan bagian UI boleh banyak; itu antarmuka, bukan badge dekoratif.

**Warna** (proporsi titik tolak; warnanya dari brand)
- Contoh: sekitar 86 % luas layar putih/abu sangat terang, sekitar 7 % abu sedang (garis teks UI,
  bayangan), sekitar 2 % gelap (teks), sekitar 4 % warna brand (ikon, tombol, pil, bar). Warna lain hanya
  dari data (gradien grafik) dan ikon integrasi.
- Warna brand memenuhi layar hanya satu atau dua kali, sebagai permukaan ikon 3D raksasa yang lewat di
  depan kamera — itulah penanda bab.
- Satu benda gelap besar boleh muncul sekali di babak masalah agar kontras emosinya terasa.

**Ritme**
- 50–60 dtk, 12–16 babak 2–6 dtk; musik kontinu tanpa VO — semua terbaca tanpa suara.
- Hampir semua perpindahan dibawa UI (menu transisi di bawah); cut keras paling banyak dua,
  masing-masing menandai bab.
- Kalimat muncul kata demi kata dari abu muda/buram ke gelap tajam (sekitar 0,12–0,2 dtk per kata);
  ketika kalimat berganti, kata baru masuk sementara kata lama memudar dan barisnya ikut bergeser.
- Tanpa kata sorotan: penekanan datang dari ikon di samping kalimat, urutan kata, dan jeda.

**Hal yang perlu dijaga**
- Logo layanan pihak ketiga hanya bila produk user memang terintegrasi dan user setuju menampilkannya;
  selain itu pakai ikon jenis berkas yang generik (dokumen, tabel, surat, grafik).
- Istilah, kalimat, nama templat, dan data diambil dari produk user — jangan menyalin isi UI referensi.
- Screenshot asli boleh dipakai sebagai isi layar perangkat di babak penutup; demo di babak inti tetap
  berupa komponen yang bisa dianimasikan.
