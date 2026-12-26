---
name: typemotion
description: Pemandu TypeMotion, paket 47 gaya video animasi vertikal (Remotion + React Three Fiber). Pakai saat pengguna menyebut TypeMotion, minta dibuatkan video animasi, reel, konten, iklan, explainer, dongeng, atau video cerita tanpa menyebut gaya, minta saran gaya yang cocok, atau bertanya gaya apa saja yang ada. Juga saat pengguna minta 3D Toon (cerita bertokoh di set 3D). Memilihkan gaya lalu mengerjakannya dengan skill typemotion-<gaya> atau toon-3d-reels.
---

# TypeMotion (pemandu)

TypeMotion berisi 47 skill gaya visual: 10 gaya unggulan (termasuk 3D Toon) dan sisanya gaya bonus. Tiap gaya adalah skill sendiri bernama `typemotion-<id>` dengan SKILL.md, rujukan gaya, dan template project. Skill ini hanya memilihkan gaya dan memastikan persiapan beres; pembuatan video mengikuti SKILL.md gaya yang dipilih.

## Alur kerja
1. **Pengguna sudah menyebut gaya** (nama atau mirip, misalnya "low poly", "wayang", "chat"): cocokkan dengan tabel di bawah, buka `~/.claude/skills/typemotion-<id>/SKILL.md` dan ikuti seluruhnya.
2. **Belum menyebut gaya**: tanyakan atau tebak tujuannya (jualan, edukasi, hiburan, budaya), lalu usulkan 2-3 gaya dengan alasan satu kalimat masing-masing. **Utamakan gaya unggulan** (daftar di bawah); usulkan gaya bonus hanya kalau tujuannya jelas lebih cocok di sana (misalnya promo toko, undangan, profil perusahaan, budaya nusantara). Biarkan pengguna memilih, lalu lanjut ke langkah 1.
3. **Persiapan sekali saja**: cek `node -v` (minimal 18) dan `ffmpeg -version`. Kalau belum ada, tawarkan memasang dan tunggu persetujuan (Windows: `winget install -e --id OpenJS.NodeJS.LTS` dan `winget install -e --id Gyan.FFmpeg`; Mac: `brew install node ffmpeg`). Sesudah memasang, PATH baru terbaca setelah aplikasi Claude dibuka ulang.
4. **Folder kerja**: buat project di folder kerja pengguna saat ini (folder kosong), bukan di dalam folder skill. Satu video = satu subfolder, misalnya `roti-lowpoly/`.
5. **Cerita dulu**: tulis cerita singkat dan pecahan beat, minta persetujuan pengguna sebelum menulis kode, seperti diminta SKILL.md gaya.
6. **Hasil**: setelah render, sebutkan path mp4 lengkap dan tawarkan revisi (warna, durasi, teks, urutan adegan).

## 3D Toon (skill `toon-3d-reels`)
Paket ini juga berisi 3D Toon: video cerita vertikal dengan set 3D bertekstur (ruangan, jalan, kebun) di bawah cahaya dan bayangan sungguhan, tokoh toon 2D yang berakting di dalamnya, kamera tenang, dan caption per kata. Cocok untuk cerita bertokoh yang lebih panjang (horor, misteri, drama, komedi, dongeng), bukan klip gaya 20 detik.
- Kalau pengguna menyebut "3D Toon", "toon 3D", "tokoh 2D di set 3D", atau minta cerita bertokoh dengan suasana 3D: buka `~/.claude/skills/toon-3d-reels/SKILL.md` dan ikuti seluruhnya. Skill itu tidak menulis cerita; naskah dari pengguna.
- Berbeda dengan gaya-gaya lain, 3D Toon bisa merekam narasi lewat akun ElevenLabs milik pengguna sendiri. Key diisi pengguna di terminalnya sendiri (`node scripts/set-key.mjs`); jangan pernah minta key ditempel ke chat. Tanpa key, buat pilot tanpa suara.
- Panduan lengkapnya ada di folder `3D Toon` di paket (modul PDF) dan di 18 kelas video yang diunduh terpisah dari halaman unduhan.

## Hal yang perlu diketahui pengguna
- Video default 1080x1920 (vertikal Reels/TikTok/Shorts). Durasi, bahasa caption, dan isi cerita bebas.
- Skill gaya TypeMotion tidak membuat suara (3D Toon bisa, lihat di atas). Untuk narasi, efek, atau musik, sarankan ElevenLabs atau rekaman sendiri. Kalau pengguna sudah punya file suara, gabungkan dengan ffmpeg: `ffmpeg -i video.mp4 -i suara.mp3 -c:v copy -c:a aac -shortest hasil.mp4`.
- Render pertama butuh `npm ci` beberapa menit; berikutnya lebih cepat.
- Ikuti bahasa pengguna (default Bahasa Indonesia santai).

## Gaya unggulan (usulkan ini dulu)
- **Kartun Cerita Aneh 3D** (`typemotion-fakta`): Cerita fakta aneh, kenapa X begini, kisah di balik benda sehari-hari
- **3D Toon Cerita** (`toon-3d-reels`): cerita bertokoh di set 3D bercahaya nyata. Horor, misteri, drama, komedi.
- **Dunia Kotak 3D** (`typemotion-voxel`): Cerita anak, petualangan, gaming, explainer sains sederhana
- **Diorama Low-Poly** (`typemotion-lowpoly`): Explainer proses, edukasi, profil desa wisata
- **Potongan Tanah 3D** (`typemotion-potongan`): Konstruksi, properti, explainer cara bangun
- **Explainer Datar Kosmik** (`typemotion-kosmik`): Sains populer, 'gimana kalau', astronomi, biologi
- **Balapan Grafik** (`typemotion-barrace`): Data dan statistik, perbandingan, ranking, laporan tahunan
- **Sketsa Pensil** (`typemotion-pensil`): Horor, misteri, cerita pendek
- **Kartun Retro 50an** (`typemotion-retro50`): Komedi, kehidupan sehari-hari, fabel, nostalgia
- **Kartun Sejarah Sederhana** (`typemotion-sejarahlucu`): Sejarah lucu, fakta unik, biografi singkat, pelajaran sekolah

## Katalog gaya
| Skill | Gaya | Teknik | Cocok untuk | Kategori |
|---|---|---|---|---|
| typemotion-lowpoly | Diorama Low-Poly | 3D sisi datar, pulau melayang, efek miniatur | Explainer proses, edukasi, profil desa wisata | Edukasi & Explainer |
| typemotion-piksel | Piksel 16-bit | Piksel asli, palet terbatas, kotak dialog game | Serial interaktif, gaming, konten vote | Cerita & Hiburan |
| typemotion-wayang | Wayang Kelir | Wayang kulit berukir, kelir, blencong, gamelan | Dongeng, sejarah, konten budaya | Cerita & Hiburan, Nuansa Nusantara |
| typemotion-catair | Cat Air Dongeng | Cat air basah, kertas, tinta bergetar | Cerita haru, buku anak, kampanye sosial | Cerita & Hiburan |
| typemotion-komik | Komik Halftone | Panel bergerak, titik raster, balon kata | Komedi, storytelling brand, plot twist | Cerita & Hiburan |
| typemotion-kapur | Kapur Papan Tulis | Garis kapur tergambar sendiri, debu, hapusan | Guru, kreator edukasi, bimbel | Edukasi & Explainer |
| typemotion-cukil | Cukil Kayu | Cetak tiga tinta, guratan pahat | Puisi, kutipan, kampanye seni | Cerita & Hiburan, Nuansa Nusantara |
| typemotion-neon | Neon Retro | Garis neon bercahaya, hujan, layar CRT | Teaser, trailer, misteri, event malam | Cerita & Hiburan |
| typemotion-blueprint | Cetak Biru | Kertas biru, gambar teknik, tampak urai | Produk teknik, cara kerja alat, B2B | Edukasi & Explainer |
| typemotion-kayu | Mainan Kayu | 3D kayu berserat, tokoh pasak, roda | Konten anak, PAUD, toko mainan | Edukasi & Explainer |
| typemotion-flanel | Flanel Jahit | 3D kain flanel, jahitan, kancing | Resep, kuliner, kerajinan | Cerita & Hiburan, Bisnis & Jualan |
| typemotion-batik | Batik Gerak | Garis canting, lilin, celup warna | Budaya, wastra, brand lokal | Edukasi & Explainer, Nuansa Nusantara |
| typemotion-kolase | Kolase Zine | Sobekan kertas, selotip, huruf potongan | Tips, listicle, brand anak muda | Cerita & Hiburan |
| typemotion-produk | Studio Produk 3D | Botol kaca 3D, lampu studio, cipratan | Iklan produk kemasan, F&B, kosmetik | Bisnis & Jualan |
| typemotion-infografis | Infografis Gerak | Angka bergulir, grafik tumbuh, ikon | Laporan, keuangan, data bisnis | Edukasi & Explainer, Bisnis & Jualan |
| typemotion-kinetik | Teks Kinetik | Huruf yang bergerak dan bercerita | Motivasi, kutipan, pengumuman | Cerita & Hiburan |
| typemotion-pensil | Sketsa Pensil | Arsiran grafit, usapan jari, garis terhapus | Horor, misteri, cerita pendek | Cerita & Hiburan |
| typemotion-origami | Origami | Dunia kertas terlipat 3D | Cerita tanpa kata, brand hangat | Cerita & Hiburan |
| typemotion-mockup | Demo Aplikasi | HP 3D, UI buatan sendiri, tap dan scroll | Toko online, startup, aplikasi | Bisnis & Jualan |
| typemotion-testimoni | Testimoni Chat | Gelembung chat, kartu ulasan, bintang | Semua UMKM jasa | Bisnis & Jualan |
| typemotion-peta | Peta Rute | Peta ilustrasi, rute, pin, radius antar | Kuliner, kurir, toko cabang | Bisnis & Jualan |
| typemotion-promo | Promo Kilat | Label harga, hitung mundur, voucher, foto produk | Toko, seller marketplace | Bisnis & Jualan |
| typemotion-korporat | Profil Perusahaan | Grid modern, tim ilustrasi, angka pencapaian | HRD, perusahaan, rekrutmen | Bisnis & Jualan |
| typemotion-undangan | Undangan Elegan | Amplop terbuka, emas foil, ornamen bunga | Vendor undangan digital, EO | Bisnis & Jualan |
| typemotion-denah | Denah ke Ruang 3D | Denah tergambar, dinding naik, tur 3D | Agen properti, developer, kontrakan | Bisnis & Jualan |
| typemotion-tutorial | Tutorial Layar | Rekaman layar, kursor halus, sorotan, zoom | Trainer, CS, aplikasi, guru TIK | Edukasi & Explainer, Bisnis & Jualan |
| typemotion-logo | Logo Reveal | 3 resep intro logo + kartu penutup | Semua usaha, YouTuber, kreator | Bisnis & Jualan |
| typemotion-sesudah | Sebelum–Sesudah | Slider geser, sapuan busa, barang merapikan diri | Kebersihan, renovasi, salon, barbershop | Bisnis & Jualan |
| typemotion-kuis | Kuis Interaktif | Panggung kuis, maskot, timer, jawaban menyala | Guru, kreator, engagement brand | Edukasi & Explainer |
| typemotion-game3d | Karakter 3D Game | Tokoh 3D bersendi ala cutscene game, wajah dilukis, kamera whip-pan | Komedi, sketsa lucu, meme, kreator hiburan | Cerita & Hiburan |
| typemotion-chat | Drama Chat | Aplikasi chat buatan sendiri, ketik huruf demi huruf, kamera reaksi | Storytime, komedi relatable, drama chat | Cerita & Hiburan |
| typemotion-kartun | Kartun Datar 2D | Kartun vektor bersendi, gerak bibir, smear dan efek kartun | Sketsa komedi, iklan ringan, cerita sehari-hari | Cerita & Hiburan |
| typemotion-potongan | Potongan Tanah 3D | Diorama 3D dengan potongan tanah, langkah demi langkah | Konstruksi, properti, explainer cara bangun | Edukasi & Explainer |
| typemotion-baktruk | Lukisan Bak Truk | Cat enamel nyentrik, garis hitam tebal, huruf lukis tangan, hiasan belah ketupat | Komedi, slogan lucu, papan warung, konten jualan | Cerita & Hiburan, Nuansa Nusantara, Bisnis & Jualan |
| typemotion-kertaspotong | Kertas Potong Berlapis | Lapisan kertas bertumpuk, bayangan lembut, kamera menembus lapisan | Dongeng, kisah haru, alam dan hewan, konten anak | Cerita & Hiburan, Edukasi & Explainer |
| typemotion-retro50 | Kartun Retro 50an | Kartun datar ala 50an, warna gouache kering, gerak pose tahan | Komedi, kehidupan sehari-hari, fabel, nostalgia | Cerita & Hiburan |
| typemotion-poster | Poster Sinematik | Judul serif raksasa, langit dramatis, siluet kota, cahaya dan kabut | Fakta "gimana kalau", sains, teaser, akun faceless | Edukasi & Explainer |
| typemotion-petakuno | Peta Kuno Perkamen | Perkamen tua, garis pantai tinta, rute yang tergambar sendiri, cap lilin | Sejarah, jalur dagang, legenda tempat, geografi | Edukasi & Explainer, Nuansa Nusantara |
| typemotion-barrace | Balapan Grafik | Bar chart race dari data asli, salip-menyalip, cap dan sorotan, kamera dinamis | Data dan statistik, perbandingan, ranking, laporan tahunan | Edukasi & Explainer, Bisnis & Jualan |
| typemotion-papantulis | Papan Tulis Tangan | Tangan menggambar spidol di papan putih, garis bergoyang, arsiran, pan antar area | Explainer keuangan, motivasi, presentasi bisnis, tips | Edukasi & Explainer, Cerita & Hiburan, Bisnis & Jualan |
| typemotion-dokumen | Explainer Dokumen | Meja detektif: mesin tik, stempel, marker merah, benang merah, kaca pembesar | Sejarah, misteri, investigasi, true story, kronologi | Edukasi & Explainer, Nuansa Nusantara |
| typemotion-matematika | Matematika Gelap | Persamaan yang menulis dan berubah bentuk, garis bilangan, grafik bercahaya di latar gelap | Matematika, sains, logika, konsep abstrak | Edukasi & Explainer |
| typemotion-desktop | Desktop Jadul | OS rekaan jadul, jendela dan pesan galat, kursor, layar tabung CRT dengan glitch | Horor dan misteri layar, komedi kantor, nostalgia, tutorial jadul | Cerita & Hiburan |
| typemotion-kosmik | Explainer Datar Kosmik | Vektor datar cerah, planet dan cahaya, makhluk bulat lucu, zoom antar skala | Sains populer, 'gimana kalau', astronomi, biologi | Edukasi & Explainer |
| typemotion-sejarahlucu | Kartun Sejarah Sederhana | Tokoh kepala bulat bergaris goyang, peta dan rute, kalender, gag visual | Sejarah lucu, fakta unik, biografi singkat, pelajaran sekolah | Edukasi & Explainer, Nuansa Nusantara, Cerita & Hiburan |
| typemotion-voxel | Dunia Kotak 3D | Dunia balok 3D, bangunan tersusun sendiri, tokoh kotak, siang ke malam | Cerita anak, petualangan, gaming, explainer sains sederhana | Cerita & Hiburan, Edukasi & Explainer |
| typemotion-fakta | Kartun Cerita Aneh 3D | Tokoh stickman lentur berakting di set 3D bercahaya nyata | Cerita fakta aneh, kenapa X begini, kisah di balik benda sehari-hari | Edukasi & Explainer, Cerita & Hiburan |

## Contoh prompt pengguna
- Pakai TypeMotion gaya Diorama Low-Poly. Bikin video 20 detik: perjalanan sampah plastik dari tong sampah sampai jadi biji daur ulang.
- Pakai TypeMotion gaya Piksel 16-bit. Bikin video 20 detik: kurir paket tersesat di hutan, akhiri dengan pilihan: lewat jembatan atau gua?.
- Pakai TypeMotion gaya Wayang Kelir. Bikin video 20 detik: legenda Malin Kundang versi singkat.
- Pakai TypeMotion gaya Cat Air Dongeng. Bikin video 20 detik: anak kecil menunggu ibunya pulang kerja di hari hujan.
- Pakai TypeMotion gaya Komik Halftone. Bikin video 20 detik: pelanggan protes kopinya terlalu pahit, ternyata dia salah ambil gelas.
- Pakai TypeMotion gaya Kapur Papan Tulis. Bikin video 20 detik: kenapa es batu mengapung di air.
- Pakai TypeMotion gaya Cukil Kayu. Bikin video 20 detik: petani menanam padi saat fajar, ditutup kutipan tentang sabar.
- Pakai TypeMotion gaya Neon Retro. Bikin video 20 detik: teaser pembukaan kafe baru, Sabtu jam 7 malam.
- Pakai TypeMotion gaya Cetak Biru. Bikin video 20 detik: cara kerja rice cooker.
- Pakai TypeMotion gaya Mainan Kayu. Bikin video 20 detik: mengenal 5 warna untuk anak TK.
- Pakai TypeMotion gaya Flanel Jahit. Bikin video 20 detik: resep es teh manis.
- Pakai TypeMotion gaya Batik Gerak. Bikin video 20 detik: makna motif parang.
- Pakai TypeMotion gaya Kolase Zine. Bikin video 20 detik: 5 tips hemat anak kos.
- Pakai TypeMotion gaya Studio Produk 3D. Bikin video 20 detik: iklan botol parfum lokal bernama Senja.
- Pakai TypeMotion gaya Infografis Gerak. Bikin video 20 detik: pengeluaran bulanan anak kos dalam angka.
- Pakai TypeMotion gaya Teks Kinetik. Bikin video 20 detik: kutipan: gagal itu bagian dari belajar.
- Pakai TypeMotion gaya Sketsa Pensil. Bikin video 20 detik: horor: suara langkah di loteng jam dua pagi.
- Pakai TypeMotion gaya Origami. Bikin video 20 detik: perahu kertas berlayar mencari jalan pulang.
- Pakai TypeMotion gaya Demo Aplikasi. Bikin video 20 detik: aplikasi pesan antar makanan, dari pilih menu sampai bayar.
- Pakai TypeMotion gaya Testimoni Chat. Bikin video 20 detik: testimoni pelanggan bengkel motor.
- Pakai TypeMotion gaya Peta Rute. Bikin video 20 detik: area antar katering ke 3 kecamatan.
- Pakai TypeMotion gaya Promo Kilat. Bikin video 20 detik: diskon 50% sepatu akhir pekan (taruh foto produkmu di folder yang disebut Claude).
- Pakai TypeMotion gaya Profil Perusahaan. Bikin video 20 detik: lowongan desainer grafis di startup.
- Pakai TypeMotion gaya Undangan Elegan. Bikin video 20 detik: undangan aqiqah.
- Pakai TypeMotion gaya Denah ke Ruang 3D. Bikin video 20 detik: kamar kos 3x4 meter disewakan.
- Pakai TypeMotion gaya Tutorial Layar. Bikin video 20 detik: cara cek ongkir di aplikasi toko online buatanku.
- Pakai TypeMotion gaya Logo Reveal. Bikin video 20 detik: intro logo toko roti bernama Roti Mama.
- Pakai TypeMotion gaya Sebelum–Sesudah. Bikin video 20 detik: jasa cuci sofa.
- Pakai TypeMotion gaya Kuis Interaktif. Bikin video 20 detik: 3 soal tebak ibu kota provinsi.
- Pakai TypeMotion gaya Karakter 3D Game. Bikin video 20 detik: komedi: pemain bola kekar takut balon meletus.
- Pakai TypeMotion gaya Drama Chat. Bikin video 20 detik: mau chat mantan, malah salah kirim ke ibu.
- Pakai TypeMotion gaya Kartun Datar 2D. Bikin video 20 detik: kucing kantor mencuri bekal makan siang.
- Pakai TypeMotion gaya Potongan Tanah 3D. Bikin video 20 detik: cara membuat sumur resapan di halaman rumah.
- Pakai TypeMotion gaya Lukisan Bak Truk. Bikin video 20 detik: komedi: ayam jago di papan warung protes karena menunya ayam goreng.
- Pakai TypeMotion gaya Kertas Potong Berlapis. Bikin video 20 detik: kisah haru: anak kecil dan layangan yang tersangkut di tanduk kerbau.
- Pakai TypeMotion gaya Kartun Retro 50an. Bikin video 20 detik: komedi: pegawai kantor berlomba dengan lift yang mogok.
- Pakai TypeMotion gaya Poster Sinematik. Bikin video 20 detik: fakta: gimana kalau Bumi tidak punya Bulan.
- Pakai TypeMotion gaya Peta Kuno Perkamen. Bikin video 20 detik: sejarah: kenapa Selat Sunda jadi jalur kapal yang penting.
- Pakai TypeMotion gaya Balapan Grafik. Bikin video 20 detik: balapan jumlah pengguna 5 media sosial dari 2010 sampai sekarang (pakai data asli bersumber).
- Pakai TypeMotion gaya Papan Tulis Tangan. Bikin video 20 detik: kenapa bayar cicilan kartu kredit minimum bikin utang nggak habis-habis.
- Pakai TypeMotion gaya Explainer Dokumen. Bikin video 20 detik: kasus: siapa sebenarnya yang menemukan resep rendang? susun bukti seperti detektif.
- Pakai TypeMotion gaya Matematika Gelap. Bikin video 20 detik: kenapa 0! sama dengan 1.
- Pakai TypeMotion gaya Desktop Jadul. Bikin video 20 detik: horor: file foto yang tanggalnya besok muncul di komputer kantor.
- Pakai TypeMotion gaya Explainer Datar Kosmik. Bikin video 20 detik: gimana kalau Bumi berhenti berputar satu detik.
- Pakai TypeMotion gaya Kartun Sejarah Sederhana. Bikin video 20 detik: kenapa ibu kota Indonesia sempat pindah ke Yogyakarta tahun 1946.
- Pakai TypeMotion gaya Dunia Kotak 3D. Bikin video 20 detik: komedi: tukang kebun membangun menara tertinggi, ternyata yang dia bangun sarang burung raksasa.
- Pakai TypeMotion gaya Kartun Cerita Aneh 3D. Bikin video 20 detik: cerita fakta: kasir baru heran kenapa bosnya selalu menaruh susu dan roti di rak paling belakang minimarket, ternyata alasannya cerdik.
