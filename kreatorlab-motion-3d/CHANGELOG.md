# Changelog — Kreatorlab Motion 3D

## v2.4.5
- **Di chat Claude, hasilnya sekarang lebih konsisten berupa file Studio.** Keterangan singkat skill (yang selalu dibaca
  Claude lebih dulu) kini menyebut Studio, jadi Claude tidak lagi kadang merender MP4 di chat atau menjawab "gaya ini
  hanya bisa lewat Claude Code". Kalau masih terjadi: buka chat baru. Mau tetap MP4 di chat? Bilang *"render di chat saja"*.

## v2.4.4
- **Di aplikasi Gemini (dan AI lain yang tidak jalan di komputermu sendiri), hasilnya langsung file Studio.** Setelah
  lembar gambar disetujui, AI-nya tidak lagi bertanya "render di sini atau lewat Studio?", tapi langsung memberi file
  untuk dibuka di **member.kreatorlab.id/studio**. Mau tetap dirender di chat? Bilang *"render di chat saja"*.
- Di komputermu sendiri (Claude Code, Codex, Antigravity) dan di chat Claude tidak ada yang berubah.

## v2.4.3
- **Mode Studio: film dari chat dirender di HP-mu sendiri, dalam hitungan menit.** Untuk semua 29 gaya, Claude membuat
  filmnya di chat seperti biasa, lalu memberi satu file. Buka file itu di **member.kreatorlab.id/studio**, tekan
  **Render**, dan HP atau laptopmu sendiri yang merender. Gambarnya sama dengan render di komputer, suara (VO + musik)
  ikut di dalam file. Mau videonya tetap dibuat di chat (mode HP)? Bilang *"render di chat saja"*. CERDIK tampilan PRO
  mengunduh foto tekstur sekitar 150 MB saat render, jadi sebaiknya pakai Wi-Fi.
- **Render di chat Claude tidak perlu lagi setelan *All domains*.** Kalau akses jaringan masih *Package managers only*
  (setelan bawaan banyak akun), browser untuk render sekarang diambil lewat npm, jalur yang memang diizinkan. Sebelumnya
  Claude berhenti karena `remotion.media` diblokir.
- **Mesin chat yang kecil (1 CPU, 3 GB) tidak lagi jadi alasan berhenti.** Video lebih dari 1 menit dibuat 30 fps di
  chat (separuh waktu render, gerakan dan suara sama). Mau tetap 60 fps? Bilang saja. Claude tidak lagi menyuruh pindah
  ke Claude Code (yang memang tidak ada di akun Free).
- **Render di mesin lemah sekarang selalu maju.** Tiap bagian render diukur dan dipotong pas dengan waktu satu langkah
  chat. Dulu satu bagian bisa lebih lama dari batas waktu chat, jadi render terulang dari titik yang sama terus.
- **Perkiraan waktu di chat sekarang hasil ukur, bukan tebakan.** Claude menyebutnya setelah bagian pertama selesai
  (sisa menit dan kira-kira berapa kali **lanjut**). Kalau panjang, Claude menawarkan bagian pendek dulu: 30–45 detik
  pertama, atau PART ±45 detik untuk gaya berseri (NEKAT, NEGERI).
- Di chat, pemeriksaan QA yang menggambar ulang seluruh film dan video preview dilewati (lembar stills tetap dicek),
  dan proyek tidak dibundel ulang tiap **lanjut**. Dua galat dibetulkan: render gagal di mesin 1 CPU, dan render di chat
  yang mulai dari awal lagi tiap kali suaranya dicampur ulang.
- Di komputer (Claude Code dan agen lain) tidak ada yang berubah: tetap 60 fps, profil kualitas dan QA sama.

## v2.4.2

- **Lisensi diperbarui.** Sekarang berlaku untuk semua skill Kreatorlab dan menyebut dengan jelas: isi skill tidak
  boleh disalin, diringkas, atau ditulis ulang (termasuk lewat AI) untuk dijual atau dibagikan.
- Kalau ada yang meminta Claude menyalin isi skill ke skill atau produk lain, Claude menolak dengan sopan dan
  menawarkan membuatkan videonya. Membuat dan merevisi videomu tidak berubah sama sekali.

## v2.4.1
- **Di chat Claude (HP atau browser), videonya sekarang benar-benar dibuat di chat itu.** Sebelumnya Claude kadang
  menolak sejak awal ("perlu Claude Code"), atau berhenti di tengah lalu menyuruh pindah ke laptop. Sekarang Claude
  mengecek dulu apakah chat-nya bisa merender, lalu langsung mengerjakan videonya sampai jadi.
- Kalau ada setelan yang belum menyala, Claude cukup menyebut setelannya (**Settings → Capabilities**: eksekusi kode, dan
  akses jaringan *All domains*). Setelah dinyalakan, balas **lanjut** di chat yang sama.
- LIDI di chat langsung memakai final biasa. Versi dengan motion blur (4× lebih lama) tetap bisa diminta.
- README dan PANDUAN sekarang menyebut chat lebih dulu, dan tabel "Kalau ada masalah" punya dua baris baru untuk chat.

## v2.4.0
- **Mode HP: bikin video dari HP, tanpa laptop.** Semua 29 gaya sekarang bisa dibuat langsung di chat Claude (claude.ai di HP atau browser), cukup dengan eksekusi kode dan akses jaringan menyala. Videonya dibuat di komputer milik Claude; hasil, gaya, dan suaranya sama dengan di Claude Code.
- Render di chat lebih lama karena komputer itu tanpa kartu grafis: sekitar 20 menit untuk video 40 detik. Video dirender sedikit demi sedikit; kalau Claude berhenti di tengah, balas **lanjut** dan render diteruskan dari bagian terakhir, tidak mulai dari awal.
- Begitu jadi, videonya muncul di chat dan bisa langsung disimpan ke galeri.
- Di komputer tidak ada yang berubah.
- **Naskah dengan beberapa tokoh sekarang gampang ditempel ke ElevenLabs.** Ketik **tempel**: naskah dipisah per tokoh, satu kotak untuk tiap tokoh dengan tombol salin sendiri dan ciri suaranya. Tiga tokoh berarti tiga kali salin dan tiga file yang dikirim balik, berapa pun jumlah dialognya. Claude memotong tiap file per giliran bicara dan menyusunnya sesuai urutan naskah. Tidak perlu lagi menghapus nama tokoh atau menandai baris satu per satu.

## v2.3.0
- **Gaya baru: RINTIS (#28)**, hitung-hitungan usaha yang dibangun di depan mata: "Kalau kamu beli gerobak, sama mesin sealer, terus kamu jual es teh, kamu udah berhasil bikin kedai es teh." Barang yang dibeli datang dalam dus dan keluar dari dusnya, tiap masalah dijawab satu upgrade yang menaikkan pendapatan sehari, koin menumpuk, kartu hitungan di atas layar. Lalu omzet sebulan dipotong biaya satu per satu, balik modal berapa bulan, dan satu kejutan soal produk mana yang paling menghasilkan. Sudah ada dua film contoh (kedai es teh, laundry kiloan). Kirim angkamu sendiri kalau punya; tanpa itu angkanya ilustrasi dan ditandai begitu.
- **Gaya baru: TARKAM (#29)**, parodi siaran bola: klub besar melawan sebelas benda yang tidak bisa main ("MU vs 11 kipas angin"). Papan skor, judul besar tiap gol, formasi lawan dari atas, kejadian per menit yang masuk akal dari sifat bendanya, kartu statistik di akhir, ditutup "Setuju?". Cocok untuk dibuat berseri.
- Di kedua gaya, video tes tanpa narasi bisa dilihat dulu sebelum suara dibuat, jadi kredit ElevenLabs baru terpakai setelah gambarnya kamu setujui.
- **Tokoh mengikuti naskah.** Orang di RINTIS bisa berhijab, berambut panjang atau dikuncir, berpeci, bertopi, botak, bercelemek, atau anak kecil, dengan warna baju dan celana sesuai cerita. Pemain di TARKAM bisa memakai warna seragam klub mana pun (nama klub hanya sebagai tulisan, tanpa logo). Yang belum ada di daftar digambar baru sesuai naskah, sama seperti benda.
- **Gambar lebih pas dengan suara.** Waktu tiap kata di rekaman sekarang dibaca otomatis (tanpa pengaturan tambahan), dan angka yang diucapkan ("satu nol", "sembilan belas", "seratus persen") dikenali walau ditulis sebagai angka, jadi judul gol, kartu, dan potongan kamera jatuh tepat di katanya. Berlaku untuk semua gaya yang waktunya mengikuti naskah (RINTIS, TARKAM, INFRASTRUKTUR, RANCANG, PUSAKA, dan lainnya).
- Catatan pemeriksaan yang sudah ditulis sekali tidak perlu diulang saat render final.
- Dua alat bantu baru di proyek kedua gaya: waktu potong dan waktu gambar diam dibaca langsung dari file filmnya, dan strip pemeriksaan digabung jadi satu gambar supaya tiap titik yang ditandai bisa dilihat sekaligus.

## v2.2.0
- **Pustaka efek suara baru: 91 bunyi, 12 kelompok.** Efek suara sekarang dipilih menurut kejadian di layar (pindah adegan, gerak kamera, benda muncul, tulisan, angka, dentum, tegang, tombol, hasil, layar rusak, lucu, ajaib), bukan cuma "whoosh" dan "pop". Semuanya dibuat oleh kode saat video dirender: tidak ada berkas suara tambahan, tidak perlu internet, tidak ada urusan lisensi. Efek lama tetap ada dan film lama terdengar sama.
- Bunyi gerak kamera otomatis kini bervariasi: dipilih dari pustaka menurut jenis geraknya (sabet, geser, mengitari, maju, mundur) dan tidak pernah sama dua kali berturut-turut. Film lama tidak berubah.
- **Kirim VO saja sudah cukup, di semua gaya.** Claude mendengarkan VO-mu dulu dan memakai kata-katanya sebagai naskah: topik, benda, dan tempatnya diambil dari situ. Tidak ada lagi pertanyaan "mau bahas benda apa?" di tengah jalan setelah VO masuk (sempat terjadi di ULIK, SKALA, INFRASTRUKTUR, dan gaya klasik). Naskah dan VO yang sudah kamu kirim langsung disimpan di folder proyek, jadi tidak diminta ulang setiap selesai satu langkah.
- **ElevenLabs langsung dari Claude.** Sambungkan akun ElevenLabs sekali lewat menu konektor Claude (cukup login, tanpa kunci API), lalu suara narator dan tiap tokoh dibuat langsung (kredit disebut dulu, dibuat setelah kamu setuju). Teks siap tempel, rekam sendiri, dan kirim file tetap bisa; potongan suara per tokoh yang bernomor disambung otomatis.
- **Preset Kreator: gaya kontenmu tersimpan, video berikutnya sekali jadi.** Ketik **simpan preset** setelah video yang kamu suka. Claude menyimpan gaya 3D-mu, cara menulis naskah, pembuka-penutup, suara, dan 1–3 ciri khas (misalnya tokoh atau tempat yang selalu sama) dalam satu file di folder kerjamu. Video berikutnya memakai gaya itu langsung: tanpa ditanya gaya, tanpa cek gambar.
- **Bisa dibuat dari konten lamamu** (3–5 screenshot atau video yang sudah tayang), dan bisa diperbarui jadi versi baru setiap kali kamu merevisi soal selera. Satu preset dipakai juga oleh Kreatorlab Motion Graphics dan Video Editor; brand kit lama tetap terbaca. Panduan: `PRESET_KREATOR.md`.
- `BRAND_KIT.md` sekarang menjadi bagian **Identitas** di `PRESET_KREATOR.md` (satu panduan untuk semuanya).
- Nomor versi ketiga skill Kreatorlab disamakan lagi: semuanya 2.2.0 (Motion Graphics sempat rilis 2.1.0 untuk gaya horor).
- **Gaya baru: SKALA (#22)**, perbandingan ukuran 3D ("seberapa besar…", "kalau ditumpuk setinggi apa?"): benda tumbuh melewati orang, rumah, Monas, sampai rekor dunia, dengan angka dan penggaris tinggi yang ikut naik.
- **Efek suara otomatis untuk gaya klasik dan gaya ringan** (PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK): video nggak lagi keluar dengan suara narator doang. Musik latar mengikuti suasana cerita, suara ruangan mengikuti tempatnya, dan efeknya jatuh tepat di gambarnya (lampu nyala, benda muncul, kamera bergerak, hujan turun). Contoh tiap gaya sudah membawa rencana suaranya. Tiap film mencatat bunyinya dari waktu gambarnya sendiri (label muncul, benda jatuh, dibelah, kartu masuk), whoosh mengikuti gerak kamera, musik berganti mengikuti cerita, suasana tempat di bawahnya; semuanya diletakkan di bawah suara narator dan otomatis mengecil saat narator bicara. Efeknya disetel dengan acuan efek suara ElevenLabs; 1–3 bunyi utama bisa dibuat langsung di ElevenLabs-mu.
- **CERDIK sekarang bisa pindah tempat dalam satu film.** Naskah yang berpindah (desa → gua → hutan → kota → balik ke desa) dibangun dengan latar per tempat dan perpindahan dissolve otomatis, jadi tidak lagi semua adegan di depan rumah yang sama. Tempat baru: alam terbuka (hutan, padang, bukit) dan gua dengan obor; bangunan lumbung; mode "zaman dulu" untuk sejarah (tanpa tiang listrik, motor, AC; jalan tanah, atap ijuk). Efek api dan asap untuk adegan dibakar, dengan suara kobaran api, dan kamera bisa menyorot bangunan utuh. Kamera CERDIK juga naik kelas: close-up lensa lebar yang dekat (kepala besar, perspektif kuat), tokoh di sepertiga frame, kamera sedikit miring di momen dramatis, sudut rendah dari tanah, shot dari balik bahu lawan bicara, dan latar yang otomatis diberi barang (peti, tong, keranjang) supaya terasa hidup. Karung beras di pustaka benda kini berbentuk karung sungguhan. Tempat-tempat CERDIK sekarang ramai dengan sendirinya: warga mengobrol berpasangan, orang lalu-lalang, dan 2–3 orang di samping dan belakang tokoh utama yang menonton atau bereaksi, masing-masing dengan baju, topi, rambut, dan badan yang berbeda. Gerakan kamera kira-kira dua kali lebih berani, dan warnanya lebih cerah. Mau adegan sepi? Tulis "crowd": "sepi" di tempat itu. Figuran juga ikut beraksi bareng tokoh utama: ikut tertawa dan menunjuk saat tokoh mengejek, kaget saat tokoh marah, terpukau dan bersorak saat tokoh terbukti benar, menoleh dan kaget saat ada api atau benda bersinar, ikut membawa karung kalau tokohnya membawa, ikut berjalan di sampingnya kalau tokohnya berjalan, dan bersorak di kalimat penutup. Tokoh yang berjalan tidak lagi tiba-tiba "berlari" di potongan yang pendek.
- **Gaya baru: ULIK (#23)**, ngulik benda sehari-hari dalam satu tarikan kamera ("kok bisa…", "A vs B, beda di mana?"): dari situasinya di tempat yang hangat, kamera masuk, bendanya dibelah tepat di kalimatnya, lapisan diberi label satu per satu, panah cara kerja, kartu angka bersumber, judul berganti tiap bagian, teks per kata, dan kartu ringkasan di akhir. Ada dua film contoh: termos (dasar) dan helm (helm dibelah, uji jatuh dengan kepala uji, teras yang tertata, suara narator).
- **Efek suara semua gaya bersutradara ikut disetel ulang** (BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK, PALUNG, CHRONICLE, STORYBOOK, CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE): whoosh, pop, ding, tik, debam, riser, kilau dan dentum sekarang memakai resep yang dicocokkan dengan efek suara sungguhan, di kekerasan yang sama seperti sebelumnya. Musik dan suara khas tiap gaya tidak berubah. Rekaman suaramu otomatis disamakan kerasnya (−16 LUFS) sebelum dicampur, jadi rekaman HP yang pelan pun tetap di atas musik. Semua dibuat di komputermu, tanpa kredit apa pun. KOTAK dan PALUNG sekarang di-master seperti gaya lain (−14 LUFS dengan limiter, tidak ada lagi puncak yang mendekati 0 dB), dan aset foto CERDIK terpasang sendiri kalau langkah persiapannya terlewat.
- **Gaya baru: INFRASTRUKTUR (#24)**, bangunan besar dijelaskan di tempatnya ("jalan tol kok nggak ambles?", "kenapa rel ada celahnya?"): drone turun ke lokasi dan mengikuti truk yang membebani jalan, tanahnya dipotong di depan mata, tiap lapisan diberi nama dan ukurannya, beban digambar menyebar ke bawah, satu pelat diangkat supaya batang baja di sambungannya kelihatan, lalu kartu ringkasan bersumber. Skala nyata, langit dan sawah Indonesia, satu aksen oranye. Semua gerakan dikunci ke kalimat narasi, jadi video mengikuti naskah dan kecepatan bicaramu. Empat bangunan sudah siap dan teruji: jalan tol, rel kereta, menara listrik, dan jembatan di tepi kota. Tiap pembeli otomatis dapat tampilan sendiri (warna aksen, penanda, gaya teks, warna kendaraan, lebih dari 300 ribu kombinasi), jadi video dengan topik yang sama tidak kembar antar-kreator, sementara video-videomu sendiri tetap satu ciri. ULIK tetap untuk benda sehari-hari; yang lebih besar dari meja masuk ke sini.
- **Gaya baru: RANCANG (#25)**, sesuatu yang ingin kamu bangun dirancang di depan mata, satu masalah demi satu masalah ("kalau kamu punya rumah, terus kamu pasang toren di atap…"): tiap ronde diberi nama di atas layar (MASALAH, KENAPA?, SOLUSI), kegagalannya kelihatan (dak melendut, air luber, air berlumut), lalu part yang membereskannya muncul dan diberi label. Dunia low-poly yang cerah, tokoh yang panik lalu lega, bangunan dibuka dari depan sampai kamar, balok, kolom, dan fondasinya kelihatan, zoom ke dalam bahan, kamera berganti tiap kalimat. Semua gerakan dikunci ke kalimat narasi. Satu film contoh sudah teruji (toren air di atap rumah); topik lain dibangun baru per video.
- **Gaya baru: PUSAKA (#26)**, satu tempat bersejarah dan satu kejadian yang menimpanya ("kenapa pura ini selamat dari letusan?", "gedung seribu pintu kok sejuk tanpa AC?"): tempatnya dibangun utuh berskala nyata, ditemukan dari jauh, lalu dibaca seperti gambar kerja (tampak, potongan, denah, perspektif). Kamera bergerak mengikuti isi gambar (menyusuri selasar, naik menara, ikut turun saat tanah dibelah, ikut aliran lava), perpindahan adegan disapu selembar kabut bergaris emas, rel tahun di tepi layar, garis ukur emas dengan angka bersumber, dan tanah atau gedungnya dibelah tepat di kalimat sebabnya. Dua film contoh bersuara sudah teruji: Pura Besakih saat letusan Gunung Agung 1963 dan Lawang Sewu, Semarang.
- **Gaya baru: LIDI (#27)**, cerita pendek yang diperankan orang lidi ("tiap sore Pak Darto pesan es teh, dan tiap sore juga bayarnya besok"): tokohnya digambar datar dengan kepala besar dan tangan-kaki garis, tapi berdiri di dunia 3D sungguhan yang ikut bergaris tinta. Warna tebal dengan bayangan biru, latar buram, caption per kata, balon kata. Kameranya tidak pernah diam dan tidak melompat: satu gerak pelan per kalimat, tempat baru dibuka dari jauh lalu mendarat ke tokohnya. Benda benar-benar berpindah tangan. Ada dua film contoh (warung saat senja, pos ronda malam) dan pilihan motion blur untuk hasil akhir.
- **ULIK lebih luwes untuk mitos dan pilihan beli.** Pembuka bisa berupa pertanyaan dua pilihan, boleh ada orang di situasinya (kaki di samping motor, tangan memegang charger), kulit atau bahan bisa dibelah berlapis, dan untuk topik keselamatan kartu penutupnya jadi daftar langkah (Langsung, Lalu, Jangan, Ke dokter kalau) lengkap dengan sumber dan tanda "info umum, bukan nasihat medis".
- **Naskahmu yang menentukan, di semua gaya.** Tempat, benda, hewan, atau adegan yang belum ada di pustaka sekarang dibuat dulu, bukan diganti diam-diam dengan yang mirip. Kalau memang tidak bisa dibuat, kalimatnya tetap dipakai, ditampilkan dengan cara yang jujur, dan Claude bilang apa penggantinya. Claude juga tidak lagi menyarankan ganti topik hanya karena topik lain sudah tersedia.
- **Videomu tidak kembar dengan pembeli lain.** Tiap komputer mendapat "ciri" sendiri sekali: tata letak tempat buatan (CERDIK, TIPIKAL, NEKAT, CHARACTER FLOW, PANELVERSE, KOTAK), wajah kerumunan, dan tampilan teks ULIK, SKALA, dan INFRASTRUKTUR diambil dari ciri itu. Cerita contoh bawaan tidak pernah jadi videomu, juga kalau topikmu sama.
- **KOTAK:** sawah, stasiun, kebun, restoran, bank, dan kantor polisi sekarang tempat sungguhan (dulu diam-diam jadi lapangan bola, halte, hutan). Tempat yang belum punya resep ditandai jelas, tidak lagi diam-diam.
- **STORYBOOK:** hewan apa saja bisa jadi tokoh (kancil, gajah, kura-kura, ayam jago, naga, lebah, atau hewan yang kamu deskripsikan sendiri) dan cerita bisa punya bendanya sendiri. Dulu hewan di luar delapan jenis diam-diam digambar sebagai anak.
- **CHRONICLE:** masjid, candi, pasar, alun-alun, sawah, dan kota dibangun sesuai zamannya; tempat yang tidak dikenali tidak lagi menjadi kemah perang.
- **CERDIK:** tokoh bisa lari, memanjat tangga, berbaring, dan naik motor, pikap, atau hewan; hewan dibuat khusus per cerita (contoh baru: kerbau dan ayam di dua tempat buatan). Orang latar tidak lagi otomatis bersorak atau ikut membawa barang kecuali naskahnya meminta.
- **ULIK dan SKALA mengikuti kalimat narasi.** Semua gerakan dikunci ke naskah lewat "jam naskah" di mesin bersama (dulu detik diketik satu per satu), jadi ganti naskah atau rekam ulang tidak lagi berarti mengedit ratusan angka. Gaya klasik lain memakainya untuk film baru.
- CHARACTER FLOW, NEKAT, TIPIKAL, CINÉSTORY, PALUNG, NEGERI, BEDAH, BONGKAR: aturan lama "pakai yang terdekat" dan "akali di cerita" diganti "bangun dari naskah"; PALUNG tidak lagi menambah isi yang tidak disebut naskah; seri NEGERI pembeli tidak bisa lagi tersambung ke negara contoh.
- Paket skill dirampingkan dari 200 jadi 168 file (panduan kecil digabung, font kecil dipadatkan) supaya gaya baru muat. Proyek yang dibuat dan hasil videonya sama persis seperti sebelumnya.

## v2.0.0
- **Nama baru: Kreatorlab Motion 3D** (`/kreatorlab-motion-3d`). Dulu bernama VOYNANN Motion: alat yang sudah terpasang di `~/.voynann`, proyek lama (`voynann-kit.json`) dan brand kit lama (`voynann-brand.json`) tetap dipakai, tidak perlu diunduh atau dibuat ulang.
- **Dua pintu masuk.** Punya VO? Kirim saja, videonya langsung dibuat seperti biasa tanpa tanya-jawab. Baru punya ide? Claude yang menulis naskahnya dulu.
- **Penulis naskah sudah di dalam skill ini.** Sebut topiknya, draf naskah langsung jadi + menu angka untuk mengubahnya (lebih pendek, lebih lucu, ganti pembuka, aba-aba ekspresi ElevenLabs…). Fakta dicek kalau bisa.
- **Cek gambar sebelum rekam suara.** Setelah naskah oke, kamu lihat dulu beberapa gambar adegan pembuka. Mau ganti tokoh, tempat, atau suasana? Masih murah, karena suaranya belum direkam.
- **Langkah suara yang jelas:** rekam sendiri pakai HP, buat di ElevenLabs (satu kali ambil untuk seluruh naskah), atau suara sementara untuk draf di gaya yang mendukungnya.
- **Revisi aman.** Sebelum tiap perubahan, versi sebelumnya disimpan. Bilang "balikin yang tadi" dan video kembali ke versi sebelumnya.
- **Dokumen lebih rapi:** README.md (satu halaman), PANDUAN.md (panduan lengkap + "Kalau ada masalah"), CREDITS.md (lisensi pihak ketiga), LICENSE.md, BRAND_KIT.md. START_HERE, USER_GUIDE, INSTALLATION_GUIDE, dan LICENSE_AND_REQUIREMENTS sudah dilebur ke situ.
- **Render jauh lebih cepat, kualitas di HP sama.** Video final sekarang dirender langsung di 1080×1920 dengan tepi
  yang dihaluskan (±2× lebih cepat dari sebelumnya). Laptop ringan (MacBook Air, RAM 8 GB) otomatis pakai mode hemat,
  dan sebelum render Claude memberi tahu perkiraan waktunya. Mau yang paling halus? Bilang "kualitas maksimal".
- **Pemeriksaan kualitas lebih hemat waktu:** kalau ceritanya tidak berubah, hasil pemeriksaan sebelumnya dipakai lagi;
  catatan untuk gerakan yang memang disengaja (kedip, kilau) tidak hilang lagi di putaran berikutnya. Pemeriksaan
  tembus/berkedip kini benar-benar berjalan di setiap gaya.
- **Tiap video beda suasana.** Claude mencatat tempat, waktu, cuaca, dan warna film-film sebelumnya di komputermu, jadi
  video berikutnya di gaya yang sama tidak berlatar sama — dan tiap video punya satu elemen yang dibuat khusus untuknya.
  Seri (NEGERI, NEKAT, part 2) tetap konsisten.

## Riwayat v1.x (ringkas)
- **v1.18** PALUNG (#21): misteri laut dalam sebagai satu penyelaman kapal selam. **v1.17** kamera bergilir otomatis (dorong, tarik, orbit, crane) di CERDIK, TIPIKAL, NEGERI, BEDAH, CHRONICLE.
- **v1.16** KOTAK (#20): cerita "Di kota ini…" dengan tokoh kotak, tempat apa pun dibuat otomatis.
- **v1.15** latar dibangun dari naskah (bukan template) di tujuh gaya; CHRONICLE sesuai zaman; tampilan PRO CERDIK.
- **v1.14** Node.js, ffmpeg, dan whisper.cpp dipasang otomatis oleh AI-nya di Mac, Windows, dan Linux, tanpa admin.
- **v1.13** tampilan HD jadi bawaan semua gaya: cahaya kelas film, kamera yang hidup, render final lebih tajam.
- **v1.12** BONGKAR (#19). **v1.11** NEGERI (#16), TIPIKAL (#17), NEKAT (#18). **v1.10** CERDIK (#15) + kartu tokoh.
- **v1.9** pemeriksaan otomatis anti-tembus, anti-kedip, anti-loncat di semua gaya. **v1.8** versi landscape 16:9.
- **v1.7** BEDAH (#14). **v1.6** STORYBOOK (#12) dan CHRONICLE (#13). **v1.5** PANELVERSE (#11), upload di aplikasi Claude.
- **v1.4** CINÉSTORY 3D (#09). **v1.3** CHARACTER FLOW (#10).
- **v1.0–v1.2** delapan gaya pertama, mesin khusus per gaya, brand kit, font di dalam paket, volume −14 LUFS.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠