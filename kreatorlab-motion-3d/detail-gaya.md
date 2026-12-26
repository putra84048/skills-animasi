# Detail gaya — Kreatorlab Motion 3D

Buka file ini dengan `muse.read` saat pengguna memilih atau menanyakan gaya tertentu (contoh prompt, arahan/revisi khas gaya, dan batas fitur gaya itu). Tabel ringkas semua gaya ada di `PANDUAN.md`.

## Semua gaya

Gambar contoh di folder `references/quality-bar/` adalah acuan kualitas untuk Claude, bukan jaminan hasil yang sama
persis. Semua gaya: vertikal 9:16, landscape 16:9 kalau diminta (kecuali PALUNG). Gaya dengan sutradara sendiri baru
diuji di Mac Apple Silicon.

### CINÉSTORY 3D (#09)
Voice-over yang bercerita — misteri, horor, kisah sehari-hari, "bagaimana kalau…" — jadi film 3D: Claude membangun
lokasinya (kantor malam, toko, jalan kota, pesisir; rumah, sekolah, kantor, minimarket, dan perpustakaan sudah siap
pakai jadi lebih cepat), menyutradarai tokoh, kamera, cahaya, teks, musik, dan efek suara. Subtitle di area aman
TikTok/Reels + file `.srt`.
- Contoh: `Buatkan video CINÉSTORY 3D dari VO ini: @/Users/kamu/Downloads/vo.mp3 (naskahnya: @/Users/kamu/Downloads/naskah.txt)`
- Arahan: "Tokohnya perempuan berhijab, latar kos malam hari." · "Akhiri dengan suasana pagi yang hangat." · Versi
  YouTube: "versi landscape 16:9" (subtitle-nya file `.srt`, kecuali kamu minta ditempel).
- Revisi: "Di bagian lampu laut, kabutnya lebih tebal." · "Tambahkan close-up saat dia kaget." · "Ganti tokohnya jadi
  bapak berkacamata." · "Subtitle-nya matikan saja (cukup file .srt)."
- Batas: tokoh stylized tanpa lip-sync, 1–2 tokoh per adegan; bangunan dari luar, benda rumit, dan sosok/makhluk
  (misalnya hantu) dibuat sebagai bentuk sederhana. Kebakaran besar, ledakan, hujan/salju, keramaian, hewan bergerak, dan
  kendaraan ditampilkan lewat suasana, suara, atau di luar layar. Belum bisa: berkelahi, olahraga, menari, berenang,
  memanjat/naik tangga, berpelukan, makan/minum, jatuh. VO dan naskah berbahasa Indonesia.

### CHARACTER FLOW (#10)
Voice-over tentang kehidupan sehari-hari, psikologi, sekolah, kerja, pertemanan, atau keluarga diperankan tokoh 3D:
Claude menulis alur adegan, akting, kamera, teks, musik, dan efek suara.
- Contoh: `Buatkan video CHARACTER FLOW dari VO ini: @/Users/kamu/Downloads/vo.mp3`
- Arahan: "Tokohnya cewek." · "Di kamar malam hari." · "Dua tokoh di kampus, dibuat lucu." · "Di kafe, tokohnya cewek
  berhijab." · "Pindah-pindah: rumah, sekolah, kantor."
- Revisi: "Di bagian 'tapi tangan malah membuka HP', ambil gambar lebih dekat." · "Tokohnya ganti jadi Raka." ·
  "Suasananya sore." · "Musiknya lebih hangat."
- Batas: 6 lokasi siap pakai (kampus, kamar tidur, ruang kelas, kantor, kafe, ruang tamu) + tempat lain yang dibangun
  dari naskahmu, boleh pindah-pindah dalam satu video;
  10 tokoh (termasuk berhijab, ibu, ayah, anak sekolah) dengan warna baju, rambut, hijab, dan rok yang bisa diganti;
  maksimal 2 tokoh per lokasi; tanpa lip-sync, lari, kendaraan, hewan, atau keramaian.

### PANELVERSE (#11)
Cerita jadi halaman komik pop yang bergerak: panel membanting, terbelah, membesar jadi adegan 3D, pecah; titik halftone,
tulisan komik, efek suara; tokoh, tempat, dan minimal satu benda dirancang khusus untuk naskahmu. Cocok untuk cerita
relatable yang punya belokan: overthinking, ekspektasi vs realita, "pernah ga…", lalu punchline ("padahal…").
- Contoh: `Buatkan video PANELVERSE dari VO ini: @/Users/kamu/Downloads/vo.mp3`
- Arahan: "Tokohnya ibu-ibu berhijab." · "Endingnya dicap LUNAS." · "Bagian tiga alasan dibuat tiga panel." · "Warnanya
  dominan merah-kuning."
- Revisi: "Panel pertama ganti jadi layar terbelah." · "Tulisan BOROS lebih besar." · "Tambahkan suara uang jatuh saat
  kata 'habis'." · "Ending-nya ditahan lebih lama."
- Batas: tokoh komik 3D stylized (tangan bulat), tanpa lip-sync; tanpa berkelahi, menari, olahraga, atau keramaian;
  tempat berupa ruangan, jalan/taman sederhana, atau panggung komik; tulisan di layar berupa kata singkat dan kotak narasi
  (bukan subtitle penuh).

### STORYBOOK (#12)
Dongeng atau cerita anak jadi buku cerita bergambar sungguhan di meja: sampul dibuka, halaman dibalik, gambar kertas yang
dicat dengan boneka kertas yang bergerak, tulisan tercetak di halaman, musik kotak musik dan suara kertas.
- Contoh: `Buatkan video STORYBOOK dari naskah ini: @/Users/kamu/Downloads/naskah-buku.txt (VO: @/Users/kamu/Downloads/vo.mp3)`
  · Ide saja juga bisa: "Buatkan buku cerita anak tentang kelinci yang takut gelap, 6 halaman, untuk anak 5 tahun."
- Format naskah: `JUDUL:`, `TOKOH: Nama = deskripsi`, lalu `[HALAMAN] waktu, tempat, benda. Siapa melakukan apa.` dan teks
  halamannya (lengkapnya di `FORMAT-NASKAH-BUKU.md` di folder proyek).
- Revisi: "Halaman 3 suasananya malam." · "Raka pakai kaos merah." · "Tambahkan kucing di halaman terakhir." ·
  "Penutupnya 'Selamat tidur'."
- Batas: boneka kertas (anak, dewasa, nenek/kakek; hijab, peci; hewan apa saja: kancil, gajah, kura-kura, ayam, naga…
  dibuat dari namanya atau dari ciri yang kamu sebut, tapi bentuknya sederhana dan belum bisa memegang benda); benda
  cerita sendiri (timun, bola, keranjang, gerobak…); 13 tempat (kebun, taman, desa, hutan, pantai, laut, gunung, sawah, sungai, kamar, sekolah, kota,
  langit); 20 aksi; sampai 5 tokoh per halaman; tanpa kendaraan, berkelahi, atau menari; tulisan berbahasa Indonesia
  tercetak di halaman (tanpa subtitle).

### CHRONICLE (#13)
Cerita sejarah jadi dokumenter 3D bergaya siluet: lokasi hangat dengan tokoh siluet hitam, peta relief 3D dengan rute
dan titik kota, tanggal besar, angka, kutipan, dan kartu sumber; musik orisinal bernuansa gamelan. Cukup topiknya: Claude
menyusun naskah lengkap dengan sumbernya dulu untuk kamu setujui.
- Contoh: `Buatkan video CHRONICLE dari VO ini: @/Users/kamu/Downloads/vo.mp3 (naskahnya: @/Users/kamu/Downloads/naskah.txt)`
  · "Video CHRONICLE: perjalanan Cut Nyak Dien sampai diasingkan ke Sumedang."
- Format naskah: tag `[PETA]`, `[RUTE]`, `[TEMPAT] … TOKOH: …`, `[TANGGAL]`, `[NAMA]`, `[ANGKA]`, `[SUMBER]`,
  `[PENUTUP]` (lengkapnya di `FORMAT-NASKAH.md` di folder proyek). Naskah polos tanpa tag juga jalan.
- Revisi: "Adegan benteng jadi malam." · "Perwira Belanda outline merah." · "Tambahkan rute kapal Batavia ke Ambon." ·
  "Tanggalnya 20 Juli 1825."
- Batas: tokoh siluet (tanpa wajah, tanpa lip-sync) dengan kostum sesuai peran dan zaman; 10 lokasi (makam,
  pendopo/istana, kamar, dek kapal, pelabuhan, benteng, hutan, desa, pantai, medan/kemah) + latar yang dibangun sesuai
  zaman (masjid, candi, pasar, alun-alun, sawah, kota…; tempat yang tidak dikenali dibangun netral dan diberi tahu); peta untuk Asia Tenggara, Indonesia, dan Australia utara; tanpa pertempuran berkoreografi, kuda, atau armada
  kapal berlayar (perjalanan laut lewat rute di peta); tokoh nyata hanya sebagai siluet; fakta wajib bersumber.

### BEDAH (#14)
"Gimana sih dibikinnya, dan kenapa begitu", kalimat demi kalimat: lokasi bangunan 3D yang realistis, tanah dipotong
sehingga pondasi kelihatan, tukang yang bekerja, tiap bagian muncul saat disebut lengkap dengan labelnya.
- Contoh: `Buatkan video BEDAH dari VO ini: @/Users/kamu/Downloads/vo.mp3 (naskahnya: @/Users/kamu/Downloads/naskah.txt)`
  · "Video BEDAH tentang kenapa genteng disusun tumpang-tindih."
- Pola naskah: "Kalau kamu …, kamu udah punya …. Tapi …. Jadi kamu …", satu kalimat pendek per adegan, istilahnya disebut
  di kalimat tempat bendanya muncul, ditutup satu kalimat hasil + satu ajakan.
- Revisi: "Adegan kuda-kuda dari samping." · "Label 'Reng' muncul lebih awal." · "Kalimat ketiga tambahkan hujan." ·
  "Penutupnya ganti: 'Besok kita bedah apa?'"
- Batas: bagian atap (rumbia, genteng, rangka bambu, kuda-kuda, gording, usuk, reng, kerpus, plafon) dan pondasi (tembok
  bata, galian, batu kali, sloof) sudah tersedia; topik lain dibuatkan bendanya dulu (lebih lama, ±40–90 menit). Satu
  tukang tanpa wajah, satu lokasi desa siang hari (+ hujan), tampilan realistis-bergaya. Videonya menjelaskan ide, bukan
  pengganti tukang atau insinyur.

### CERDIK (#15)
Cerita singkat trik cerdik yang awalnya diketawain lalu terbukti benar: tokoh kepala bulat putih berwajah lucu di dunia
3D yang kaya warna, potongan adegan cepat, teks satu kata, sorotan bercahaya di benda kuncinya, potongan isi benda.
- Contoh: `Buatkan video CERDIK tentang kenapa lumbung padi dibangun di atas tiang.` · dari VO + naskah juga bisa.
- Pola cerita: aksi aneh di kalimat pertama → taruhannya apa → diketawain → cara biasa kelihatan menang → keadaan berubah
  → triknya terbukti di kalimat terakhir. 8–14 kalimat, 35–65 detik.
- Tokoh sendiri: ketik **"kartu tokoh"** → gambar pilihan bernomor, lalu tulis pilihanmu: "Tokoh utama T5, baju W7,
  kerudung W2, kacamata. Saingannya T3, rambut R2, kumis, badan gemuk." Untuk serial: "Simpan tokoh ibu ini namanya Bu
  Sari" → video berikutnya "Pakai tokoh Bu Sari."
- Revisi: "Penjualnya pakai kerudung hijau." · "Adegan ketiga dari bawah." · "Kendinya dibelah lebih lama." · "Tambah
  antrean di akhir." · "Jadikan malam hari."
- Batas: 18 tokoh siap pakai, 10 ekspresi, 30 gerakan; dunia desa adat, pasar, pantai nelayan, rumah, istana/pendopo
  (siang, sore keemasan, terik, malam, subuh) + tempat yang dibangun dari naskah; benda yang bisa dibelah; efek sorotan,
  embun, uap, kilau, dingin, panas. Bisa lari, memanjat tangga, berbaring, naik motor/pikap/hewan; hewan dan benda di
  luar daftar dibuat khusus untuk ceritamu (hewannya sederhana, tanpa ekspresi wajah). Belum bisa: berkelahi, berenang,
  melompati celah, benda jatuh/runtuh, lip-sync — adegan seperti itu tetap ada di cerita tapi ditampilkan lewat
  potongan dan akibatnya, dan Claude akan bilang. Tampilan PRO mengunduh tekstur foto sekali (±180 MB).

### NEGERI (#16)
Serial harian "bikin negara dari nol": follower jadi warga, komen teratas jadi bangunan berikutnya. Pemimpin chibi, angka
warga berputar, kartu komen, bangunan berdiri bertahap, papan nama warga, drama kecil, "besok bangun apa?"; negaranya
diingat dari hari ke hari.
- Contoh: `Buatkan video NEGERI hari 1. Negaranya "Republik Komen", presidennya pakai peci dan batik tosca. Follower
  12.480. Komen teratas: @budi.santuy "bikin pos ronda dong pak pres" (4.812 like). Rumah warga pertama buat @sari.kopi,
  @dimas_07.` · Hari berikutnya: "Lanjut NEGERI hari 2: follower 25.310, komen teratas @sari.kopi 'warung dong'."
- Bangunan yang belum ada: "warga minta menara pandang — bikinin bangunannya ya." Tokoh: ketik **"kartu tokoh"**;
  "simpan presidennya" supaya dipakai tiap hari. Nama akun yang muncul hanya yang kamu kirim.
- Revisi: "Papan nama rumahnya lebih lama." · "Drama warganya ganti rebutan jadi kiper." · "Adegan malamnya ditahan."
- Batas: 19 bangunan (tenda, rumah warga, pos ronda, warung, musala, sekolah, puskesmas, lapangan, istana, pasar, kantor,
  jalan, jembatan, menara air, taman, kolam, gapura, stasiun, bandara mini) + bangunan baru per cerita; 5 pemimpin + 13
  warga; satu peta negara (17 kavling + 40 rumah bernama). Belum bisa: tokoh berjalan, kendaraan bergerak, hewan, hujan,
  lip-sync; warga tidak bicara (hanya suara pemimpin). Pakai folder proyek yang sama tiap hari.

### TIPIKAL (#17)
Komedi "tipe-tipe orang …" yang bikin penonton nge-tag temannya: 3–5 tipe bernomor, tokoh kartun 3D di tempat yang akrab,
muka kaget, tanda "?"/"!", tulisan bunyi komik, musik dan efek suara, ditutup "Kamu tipe yang mana?". Tanpa narator.
- Contoh: `Buatkan video TIPIKAL tentang tipe-tipe orang di kondangan.` · Tipe sendiri: "Video tipe-tipe pengendara
  motor: 1) sein kiri belok kanan, 2) bonceng anak tiga + galon, 3) ngerem pakai sandal." · Pakai VO: ucapkan satu
  kalimat per tipe sesuai urutannya.
- Tokoh: ketik **"kartu tokoh"** (tokoh, rambut, helm/kerudung, baju, warna), "simpan tokoh ini" untuk serial.
- Revisi: "Tipe 2 ganti jadi yang main HP sambil nyetir." · "Tambah tulisan GUBRAK! waktu jatuh." · "Jadikan sore hari."
- Batas: 17 tokoh, 21 ekspresi, 52 gerakan; jalan raya + lampu merah, gang + warung, kelas, kantor, tenda kondangan,
  rumah (+ tempat yang dibangun dari naskah); motor, sepeda, mobil, dan angkot yang benar-benar jalan. Belum bisa:
  lip-sync, hewan, kejar-kejaran, berkelahi, benda pecah/tumpah. ±15–30 detik.

### NEKAT (#18)
Tantangan bersambung: tokoh yang sama melawan hewan yang makin banyak tiap dicoba. Penghitung melompat (1 → 2 → 4 → … →
1.024), alat makin absurd tiap level, akhir lucu atau "PART 2", 3D gaya mainan tanah liat. Tanpa narator.
- Contoh: `Buatkan video NEKAT: Bisa gak Bu Sri ngusir ayam tetangga dari jemuran? Tiap diusir ayamnya nambah.` · "Satpam sekolah ngusir
  bebek, alatnya toa, payung, drone, ember. Akhirnya dia kabur."
- Serial: "Simpan Pak Darto dan Si Oren, terus bikin part 2: ending cliffhanger." Angka, tempat, dan tokoh lanjut dari
  episode sebelumnya (di folder proyek yang sama).
- Revisi: "Level 3 ganti kipas raksasa." · "Angkanya lompat ke 64, jangan 16." · "Endingnya dia menyerah aja."
- Batas: gang rumah, kebun + kandang, halaman sekolah; satu jenis hewan per video (kucing, ayam, bebek, kambing; 11
  warna) dan paling banyak 2 orang; 13 alat; 5 akhir. Tokohnya tetap di tempat (atau naik mobil damkar mini), tanpa
  lip-sync. Terisi sampai ±1.000 hewan. 15–30 detik tanpa narator, sampai ±45 detik dengan narator.

### BONGKAR (#19)
Benda sehari-hari membongkar dirinya: baut berputar keluar, part terangkat satu per satu jadi susunan berlabel dengan
hitungan "n / N part", kamera masuk ke bagian jantungnya, lalu semuanya menyatu lagi. Tanpa narator; di akhir Claude
memberi naskah VO yang urutannya sama dengan urutan bongkar — rekam, kirim, dan tiap part lepas tepat saat namanya disebut.
- Contoh: `Buatkan video BONGKAR setrika, isinya ada berapa part?` · "Bongkar kipas angin berdiri, jantungnya dinamo."
  · "Exploded view setrika listrik biasa, warna biru muda."
- Revisi: "Badannya warna hijau tosca." · "Tombolnya juga dikasih label." · "Bikin versi landscape-nya."
- Batas: satu benda per video di studio putih, ±4–30 part (baut ikut dihitung), dari bentuk dasar dengan bahan yang tampak
  nyata. Part bergerak lurus (tanpa engsel, ulir, atau kabel yang melengkung); benda organik dan elektronik sangat detail
  belum cocok. Desain umum tanpa merek; jumlah part adalah versi sederhana. ±20–35 detik.

### KOTAK (#20)
Cerita "Di kota ini…" dengan tokoh kotak ala game: aturan kotanya kelihatan langsung di tokoh (angka di atas kepala, awan
yang jadi hujan dan badai, warna luntur, badan mengecil) dan di papan, gapura, layar, TV. Tempat apa pun dibuat otomatis.
- Contoh: `Buatkan video KOTAK: di kota ini setiap bohong bikin bayanganmu makin panjang.` · "Di pasar
  ini, harga barang naik tiap kali penjualnya cemberut."
- Revisi: "Raka rambutnya pirang, bajunya batik." · "Adegan ketiga pindah ke rumah sakit." · "Awannya jadi badai lebih
  cepat."
- Batas: tanpa lip-sync (ekspresi berganti tiap kalimat), tanpa berkelahi/berpelukan, kendaraan diparkir, tempat buatan
  otomatis lebih sederhana dari kota/kelas/rumah buatan tangan (27 tempat punya resep sendiri, termasuk sawah, stasiun,
  kebun, restoran, bank, kantor polisi, dermaga, mercusuar, laut; tempat lain dibuat mirip dan Claude akan bilang apa penggantinya). Tanpa VO videonya jalan dengan teks + musik.

### PALUNG (#21)
Misteri laut dalam sebagai satu penyelaman: kapal selam kuning turun melewati penggaris kedalaman; Monas, Burj Khalifa,
dan Everest tergantung terbalik sebagai pembanding; paus, ikan monster, cumi raksasa, ubur-ubur di cahaya lampunya; bola
bumi dengan titik peta dan gelombang suara; gunung es yang retak. Fakta dicek.
- Contoh: `Buatkan video PALUNG tentang kenapa laut dalam gelap total.` · "Paus yang bisa menyelam dua kilometer."
- Revisi: "Ganti ikan monsternya jadi cumi raksasa." · "Tambah titik Jakarta di bola bumi." · "Akhiri di dasar laut."
- Batas: satu kapal selam tanpa orang/penyelam; empat jenis makhluk; tiga pembanding; belum ada kapal karam, gua, atau
  ruangan; hanya vertikal 9:16.

### SKALA (#22)
Perbandingan ukuran 3D yang jujur: satu benda tumbuh (atau kamera mundur) melewati patokan yang kamu kenal, misalnya
orang, rumah, Monas, sampai rekor dunia, sementara angka dan penggaris tinggi ikut naik. Semua ukuran dicek, dan rumus
hitungannya tampil di akhir. Gaya ringan: dibangun di mesin bersama, jadi biasanya perlu satu putaran cek gambar
tambahan dibanding gaya dengan sutradara sendiri.
- Contoh: `Buatkan video SKALA: semua sampah plastik sehari di kotaku kalau ditumpuk setinggi apa?` · "Seberapa besar paus
  biru dibanding bus?" · "Kalau semua nasi yang dimakan orang Indonesia sehari dikumpulkan, segede apa?"
- Revisi: "Ganti patokannya jadi gedung di kotaku." · "Tambah satu patokan lagi sebelum Monas." · "Warna aksennya hijau."
- Batas: patokan digambar sebagai bentuk sederhana (bukan model detail bangunan asli); uang dan merek digambar
  bergaya, bukan tiruan aslinya.

### ULIK (#23)
Ngulik benda sehari-hari dalam satu tarikan kamera tanpa potongan: dimulai dari situasinya (teh di mug vs di termos,
AC di kamar, kamera di motor), lalu kamera masuk dan bendanya dibelah tepat saat narasi bilang begitu. Lapisan di
dalamnya diberi label satu per satu, cara kerjanya digambar sebagai panah menyala, angka tampil di kartu lengkap dengan
sumbernya, dan videonya ditutup kartu ringkasan. Judul di atas berganti tiap bagian, teks per kata menyorot kata yang
sedang diucapkan. Gaya ringan: dibangun di mesin bersama, jadi biasanya perlu satu putaran cek gambar tambahan.
- Contoh: `Buatkan video ULIK: rice cooker kok tahu nasinya sudah matang?` · "AC inverter vs AC biasa, beda di mana?" · "Kenapa galon
  ada busanya?"
- Revisi: "Ganti tempatnya jadi kamar kos." · "Tambah kartu harga." · "Bagian dibelahnya dibikin lebih lama."
- Batas: satu tempat dan 2–4 benda latar per video; merek digambar polos tanpa logo; angka contoh dan bagian yang
  diperbesar selalu diberi tanda ILUSTRASI.

### INFRASTRUKTUR (#24)
Bangunan besar yang tiap hari kita lewati, dijelaskan langsung di tempatnya. Drone turun ke lokasi (jalan tol di
tengah sawah, rel, jembatan, menara), mengikuti kendaraan yang membebaninya, lalu tanahnya dipotong di depan mata:
bagian depan turun dan penampangnya tertinggal. Tiap lapisan diberi nama dan ukurannya, beban digambar menyebar ke
bawah, satu detail konstruksi diangkat keluar supaya kelihatan isinya, dan videonya ditutup kartu ringkasan dengan
sumber. Skalanya nyata (1 banding 1), warnanya abu gelap dengan satu aksen oranye. Semua gerakan mengikuti kalimat
narasimu: ganti naskah atau rekam ulang, videonya ikut menyesuaikan. Tampilanmu juga milikmu sendiri: warna aksen, bentuk penanda, gaya teks, dan warna kendaraan diambil dari "ciri"
yang dibuat sekali di komputermu, jadi videomu tidak kembar dengan pembeli lain walau topiknya sama (mau ganti?
bilang saja "warna aksenku jadi hijau"). Sudah ada empat bangunan siap pakai (jalan tol,
rel kereta, menara listrik, jembatan); bangunan lain dibuat baru per video, jadi biasanya perlu satu putaran cek
gambar tambahan.
- Contoh: `Buatkan video INFRASTRUKTUR: bendungan kok bentuknya melengkung?` · "KRL kok bisa jalan tanpa bensin?" · "Menara
  SUTET setinggi itu kok nggak roboh kena angin?"
- Revisi: "Lokasinya ganti jadi pinggir kota." · "Bagian lapisannya dibikin lebih lama." · "Tambah satu detail lagi
  yang diangkat."
- Batas: satu lokasi per video; bangunan dan kendaraan digambar polos tanpa logo atau nama operator; angka ukuran
  adalah contoh dari pedoman resmi yang disebut di layar, tiap proyek bisa beda; bagian yang diperbesar atau
  disederhanakan diberi tanda.

### RANCANG (#25)
"Kalau kamu punya rumah, terus kamu pasang toren di atap…" Kamu jadi pemiliknya. Kamu membangun sesuatu dengan cara
paling gampang, lalu gagal. Tiap kegagalan jadi satu ronde yang namanya tampil di atas layar: MASALAH (kejadiannya
kelihatan: melendut, bocor, luber, berlumut), KENAPA? (satu alasan fisiknya, sering dengan angka atau zoom ke dalam
bahannya), SOLUSI (part aslinya muncul dan diberi label). Empat sampai tujuh ronde, lalu "Selamat, kamu punya …".
Dunianya low-poly yang cerah, tokohnya ikut panik dan lega, dan bangunannya dibuka dari depan seperti rumah boneka
sampai kamar, pelat, balok, kolom, dan fondasinya kelihatan. Kamera berganti tiap kalimat, teks mengikuti kata yang
diucapkan. Semua gerakan mengikuti kalimat narasimu, dan tampilan teksnya diambil dari "ciri" komputermu. Sudah ada
satu film contoh (toren air); bangunan dan part untuk topikmu dibuat baru per video, jadi biasanya perlu satu putaran
cek gambar tambahan.
- Contoh: `Buatkan video RANCANG: kalau kamu mau bikin kolam ikan di atap rumah.` · "Kalau kamu bangun kost sepuluh
  kamar mandi, airnya gimana?" · "Kalau kamu mau bikin basement di daerah banjir."
- Revisi: "Rumahnya jadi tiga lantai." · "Ronde ketiga dibikin lebih lama." · "Tokohnya pakai baju hijau."
- Batas: tokoh bertangan balok tanpa jari dan tanpa gerak bibir; air digambar pekat, tidak tembus pandang; ukuran
  dan lendutan dibesarkan supaya terbaca (diberi tanda); ini penjelasan, bukan gambar kerja untuk membangun.

### PUSAKA (#26)
"Tahun 1963, Gunung Agung meletus. Di lerengnya, berdiri pura terbesar di Bali." Satu tempat bersejarah, dan satu hal
yang terjadi padanya. Tempatnya dibangun utuh dengan ukuran nyata dari bagian yang bisa dihitung (teras, meru, lengkung,
pintu), di bawah matahari rendah dan kabut berlapis. Video dibuka dari jauh, sejajar mata, lalu tempat itu dibaca
seperti gambar kerja seorang insinyur: TAMPAK, POTONGAN, DENAH, PERSPEKTIF, masing-masing diberi nama seperti lembar
gambar. Kamera bergerak mengikuti isi gambarnya: menyusuri selasar, naik sepanjang menara, ikut turun saat tanahnya
dibelah, ikut aliran lava dari atas. Pindah adegan tidak dipotong mentah, tapi disapu selembar kabut bergaris emas
yang arahnya ikut gerak adegan berikutnya. Rel tahun di tepi layar mengikuti cerita, garis ukur emas membawa angka
bersumber, dan tepat di kalimat sebabnya, tanah atau gedungnya dibelah supaya isinya kelihatan. Sudah ada dua film
contoh bersuara: Pura Besakih saat letusan 1963 dan Lawang Sewu dengan ruang bawah tanah berairnya. Tempat lain
dibangun baru per video, jadi biasanya perlu satu putaran cek gambar tambahan.
- Contoh: `Buatkan video PUSAKA: Benteng Rotterdam di Makassar, kenapa denahnya seperti penyu?` · "Masjid Menara Kudus,
  bata disusun tanpa perekat." · "Kapal pinisi: lambung dulu, rangka belakangan."
- Revisi: "Suasananya jadi fajar berkabut." · "Bidikan menaranya lebih lama." · "Tambah garis ukur tinggi menara."
- Batas: orang hanya siluet kecil dari jauh, tanpa wajah; proporsi bangunan ilustrasi, bukan hasil ukur; angka di
  layar harus ada sumbernya di naskah, klaim yang lemah dilunakkan.

### LIDI (#27)
"Tiap sore, Pak Darto pesan es teh di warung Bu Sri. Dan tiap sore juga, bayarnya besok." Cerita pendek yang diperankan
orang lidi: tokohnya digambar datar (kepala besar, tangan dan kaki berupa garis), tapi berdiri di dunia 3D sungguhan.
Dunianya ikut bergaris tinta supaya menyatu dengan tokohnya, warnanya tebal dengan bayangan biru, dan latarnya buram
supaya mata tertuju ke tokoh. Kameranya tidak pernah diam dan tidak melompat: tiap kalimat punya satu gerak pelan, dan
tiap tempat baru dibuka dari jauh lalu mendarat ke tokohnya. Benda benar-benar berpindah tangan, tokoh berjalan masuk,
dan yang mendengar ikut bereaksi. Cocok untuk kisah nyata yang aneh, penipuan, sejarah kecil, dan sketsa lucu. Sudah
ada dua film contoh: warung saat senja dan pos ronda malam. Tempat dan tokoh dibangun baru per video.
- Contoh: `Buatkan video LIDI: tukang parkir yang selalu muncul pas kita mau pergi.` · "Kisah nyata: kapal yang
  berangkat tanpa penumpangnya." · "Kenapa uang kembalian selalu diganti permen?"
- Revisi: "Suasananya jadi malam." · "Kameranya lebih dekat ke wajah." · "Tokohnya pakai caping." · "Pakai motion blur."
- Batas: tokohnya datar, jadi tidak ikut terkena cahaya (warnanya diredupkan sesuai suasana); tanpa adegan berkelahi
  atau berpelukan; motion blur membuat render sekitar 4 kali lebih lama, jadi hanya dipakai kalau kamu minta; kisah
  nyata dicek faktanya dulu, sketsa karangan disebut karangan.

### RINTIS (#28)
"Kalau kamu beli booth dua belas juta, sama mesin sealer tiga juta, terus kamu jual es teh tiga ribu segelas, kamu udah
berhasil bikin kedai es teh." Usaha kecil yang dibangun di depan mata. Barang yang dibeli jatuh sebagai dus, dusnya
terbuka, barangnya keluar. Lalu tiga kali "Tapi… Jadi…": ada masalah yang kelihatan (gelasnya kecil, antreannya
kepanasan, pembelinya bosan), ada satu upgrade, dan pendapatan sehari naik; koin di lantai ikut menumpuk dan kartu
hitungan di atas layar ikut berubah. Sesudah itu masuk ke meja hitung: omzet sebulan jadi balok kuning, tiap biaya
dipotong dari balok itu, sisanya laba bersih, nampan bulan menunjukkan kapan balik modal, dan timbangan membuka
kejutannya: produk mana yang ternyata paling menghasilkan. Ditutup "Mau bikin bisnis apa lagi?".
- Contoh: `Buatkan video RINTIS: usaha fotokopi dekat kampus.` · "Hitung-hitungan buka laundry kiloan." · "Kalau aku
  buka rental PS, balik modalnya berapa bulan?"
- Revisi: "Harga jualnya jadi lima ribu." · "Tambah satu masalah: parkirannya sempit." · "Tokoh pembelinya lebih banyak."
- Kalau kamu punya angka sendiri (harga, modal, biaya), kirim saja: angka itu yang dipakai. Tanpa angka darimu, Claude
  mengarang angka yang masuk akal dan menandainya sebagai ilustrasi di tiap kartu.
- Batas: ini ilustrasi, bukan nasihat keuangan; kejutannya membandingkan dua kelompok produk; balik modal dihitung
  dalam bulan utuh; properti usahamu dibangun baru per video, jadi gambar pertama biasanya perlu satu-dua putaran
  perbaikan; video tes tanpa narasi sekitar seperempat lebih panjang daripada versi bernarasi.

### TARKAM (#29)
"Laga persahabatan hari ini. MU melawan sebelas kipas angin. Putarannya tiga kecepatan. Kepalanya bisa geleng. Dan
tidak bisa lari." Parodi siaran bola: klub besar kalah dari sebelas benda yang tidak bisa main. Ada papan skor di
pojok, judul besar dua baris tiap gol, formasi lawan dari atas, lalu kejadian per menit yang semuanya masuk akal dari
sifat bendanya (kipas meniup bola balik, mati lampu baru MU bisa cetak gol). Di akhir ada kartu statistik: penguasaan
bola seratus persen dan tetap kalah, lalu satu saran dan "Setuju?". Cocok dibuat berseri: episode berikutnya dibuka
dengan rekap episode lama.
- Contoh: `Buatkan video TARKAM: MU vs 11 galon air.` · "Episode berikutnya: lawan sebelas kursi plastik." · "Timnas
  lawan sebelas tiang jemuran."
- Revisi: "Skor akhirnya jadi empat satu." · "Tambah satu gol dari sepak pojok." · "Stadionnya malam hari."
- Batas: nama klub hanya sebagai tulisan, tanpa logo, sponsor, atau nama dan wajah pemain asli; gaya ini tidak pakai
  caption per kata (ceritanya dibawa judul dan keterangan singkat); lawan baru dan cara tiap gol terjadi dibangun per
  video.

### Delapan gaya klasik
| Gaya | Contoh kalimat |
|---|---|
| **PIXELSTORY** | "Animasi pixel tentang penjaga mercusuar yang menyalakan lampu saat badai. Musik saja." |
| **VOXELVERSE** | "Kota mini voxel saat malam hujan, robot kecil mengantar surat bercahaya. Aku punya VO." |
| **PRECISION** | "Iklan 3D botol minum fiktif, close-up material, bagian-bagiannya terpisah lalu menyatu." |
| **PAPERWORLD** | "Cerita kertas tentang tukang kebun kecil yang mengembalikan warna ke kota kertas." |
| **INNERWORKS** | "Cara kerja kipas angin listrik, casingnya terbuka dan bagian dalamnya kelihatan." |
| **WORLDFORGE** | "Bayangkan kota di dasar laut dengan kubah kaca dan terowongan transparan. Ini MP3-nya: @/path/narasi.mp3" |
| **TIMEFORGE** | "Evolusi televisi dari TV tabung sampai TV tipis sekarang." |
| **BUILDFORGE** | "Rumah dua lantai dibangun dari tanah kosong sampai jadi: fondasi, rangka, dinding, atap, taman." |

PIXELSTORY, VOXELVERSE, PAPERWORLD, WORLDFORGE, TIMEFORGE, dan BUILDFORGE punya mesin gaya sendiri; Claude tinggal menyusun
cerita, tokoh, dan dunianya. PRECISION dan INNERWORKS dibangun di atas mesin inti (studio, cahaya, efek kamera). Animasi
konstruksi adalah ilustrasi, bukan panduan teknik; desain masa depan adalah konsep, bukan prediksi.
