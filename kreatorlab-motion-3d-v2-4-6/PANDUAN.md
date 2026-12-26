# Panduan — Kreatorlab Motion 3D (v2.4.6)

Skill Claude untuk membuat **video animasi 3D sinematik** dari ide, atau dari naskah + voice-over. User tidak perlu bisa coding. Claude memilih gaya, menyiapkan proyek, mengecek gambarnya sendiri, lalu merender **1080×1920, 60 fps** (vertikal 9:16); **1920×1080** kalau diminta landscape.

## Cara menjalankan

Dua tempat, hasil sama:

- **Chat Claude dari HP/browser** — perlu eksekusi kode + akses jaringan menyala (*Package managers only* cukup). Semua gaya dirender di **Studio** (member.kreatorlab.id/studio) oleh HP/laptop user dalam hitungan menit; kalau Studio tak bisa, dirender di chat (mode HP, lebih lama). Lihat "Mode Studio & HP".
- **Claude Code di komputer** — paling cepat. Butuh akun Claude berbayar/API, Node ≥22.18, ffmpeg, whisper.cpp; semuanya dipasang otomatis tanpa admin ke folder `.kreatorlab`. Detail spesifikasi dan cara pasang skill: `detail/setup-dan-produksi.md`.

Proyek pertama: Claude membuat `~/Kreatorlab/<nama-video>`, memasang paket (±370 MB), mengecek komputer, merender tes kecil, dan mengunduh browser render (±170 MB) — 2–15 menit. Hasil akhir selalu di subfolder `out/` proyek (mis. `~/Kreatorlab/kipas-angin/out/final.mp4`); Claude selalu menyebut lokasi lengkapnya.

## Mode Studio & HP

**Studio (v2.4.3+, semua 29 gaya):** Claude menulis film, mengecek gambar, dan membuat suara di chat, lalu memberi satu file `…-studio.zip`. User membuka member.kreatorlab.id/studio → *Buka file film* → **Render** (*Ringan* untuk cek cepat, *HD* untuk final). Yang merender HP/laptop user sendiri; gambar dan suara sama dengan render komputer. CERDIK tampilan PRO mengunduh tekstur foto ±150 MB saat render — pakai Wi-Fi. Studio ada di member area akses All Access. Bilang *"render di chat saja"* untuk menolak Studio. Revisi tetap di chat yang sama.

**HP (render di chat):** video dibuat di komputer Claude (tanpa GPU, 1–2 CPU) — jauh lebih lama: adegan ringan belasan menit untuk 40 detik, 3D penuh (mis. NEKAT) bisa beberapa jam. Claude mengukur setelah bagian pertama dan menyebut perkiraannya. Kalau berhenti di tengah, balas **lanjut**; bagian selesai tetap tersimpan. Video >1 menit dibuat 30 fps di chat (bilang saja kalau mau tetap 60 fps, waktunya 2×). Kalau perkiraan >±1 jam, Claude menawarkan 30–45 detik pertama atau PART ±45 detik untuk gaya berseri. Satu video satu chat; chat baru mulai dari nol. Akun Free bisa kehabisan kuota di video panjang.

## Membuat video

Ketik `/kreatorlab-motion-3d` + permintaanmu. Nama gaya tidak wajib; Claude memilih dari pesan pertama.

**Pintu A — baru punya ide.** Claude memberi draf naskah (±60 detik; ±30 detik untuk komedi/tantangan) + menu angka (lebih pendek/lucu/serius, ganti pembuka, ekspresi suara, hapus aba-aba ekspresi, ✅ lanjut). Balas angkanya saja. Ketik **kasih ide** untuk 5 ide. Naskah sendiri boleh ditempel; fakta dicek kalau bisa (ketik **sumber**). `[kecil]` = aba-aba ekspresi ElevenLabs (tidak dibaca); `[HURUF BESAR]` = arahan gambar.

Lalu Claude menyiapkan proyek dan membuat gambar adegan pembuka **sebelum suara direkam** — ganti tokoh/tempat/warna/suasana sekarang, masih murah.

Suara, tiga jalan:
- **Rekam sendiri:** HP ±20 cm dari mulut, ruangan sepi, seluruh naskah sekali rekam, kirim file di chat.
- **ElevenLabs dibuatkan Claude:** user login sekali via Customize → Connectors → ElevenLabs (tanpa kunci API di aplikasi Claude; di Codex/Antigravity diminta kunci API, disimpan hanya di komputer user). Claude memilih suara narator/tokoh, menyebut perkiraan kredit, membuat setelah user setuju. Belum mau connect? Claude memberi teks siap tempel (model **Eleven v4** atau v3, unduh MP3, kirim ke chat) — satu kali ambil untuk seluruh naskah.
- **File sudah ada:** satu file utuh, atau potongan per tokoh bernomor (`01-narator.mp3`, …) yang disambung otomatis. Pilihan ketiga, tergantung gaya: suara sementara komputer (draf) atau tanpa narator (teks + musik + efek suara).

Kata di rekaman harus sama persis dengan naskah. Untuk naskah multi-tokoh yang mau dibuat sendiri di ElevenLabs, ketik **tempel**: Claude memisahkan naskah per tokoh, satu kotak salin per tokoh; generate per tokoh, kirim semua file, Claude memotong dan menyusunnya. Jangan hapus baris kosong di kotak.

Begitu suara datang, Claude membuat video sampai jadi tanpa bertanya lagi.

**Pintu B — sudah punya VO.** Kirim MP3/WAV (lampirkan atau tulis path, mis. `@/Users/kamu/Downloads/narasi.mp3`); naskah boleh ikut, boleh tidak (whisper membaca kata-katanya). Durasi dan jeda diukur; video mengikuti suara, suara **tidak** dipercepat/dipotong. Gaya sutradara (bagian "Semua gaya") langsung jalan sampai final tanpa tanya-jawab.

**TIPIKAL, NEKAT, dan BONGKAR** tidak butuh suara: cukup topik/premis/benda. Naskah VO diberikan di akhir kalau mau pakai narator.

**Gaya klasik — preview dulu:** PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK, INFRASTRUKTUR, RANCANG, PUSAKA, LIDI, RINTIS, TARKAM. Claude menyebut rencana dalam satu kalimat, membuat gambar uji, lalu **preview 540×960**; biasanya perlu 1–2 putaran perbaikan (PRECISION dan INNERWORKS biasanya satu putaran lebih banyak). Setelah setuju: final 1080×1920 60 fps, suara dinormalkan ke −14 LUFS, sinkron dicek. Bilang "musik aja" untuk video ±10–15 detik tanpa narasi.

## Revisi

Minta perubahan dengan bahasa biasa, satu-satu atau sekaligus ("perlambat bagian terowongan", "tokohnya ganti bapak berkacamata", "tambahkan judul di awal"). Tempat mengikuti naskah; tiap gaya punya daftar tempatnya sendiri (KOTAK bisa membangun tempat apa pun); tempat yang belum ada diganti yang paling mirip dan Claude memberi tahu.

Claude menyimpan versi sebelumnya, mengubah hanya yang diminta, mengecek gambar, lalu merender ulang. Bilang **"balikin yang tadi"** untuk kembali. Revisi gambar tidak pernah mengubah suara; kata terucap hanya berubah dengan rekaman baru; ejaan teks layar bisa dibetulkan kapan saja.

## Vertikal atau landscape

Default semua gaya **vertikal 9:16**. Tulis **"versi landscape 16:9"** (atau "untuk YouTube"/"horizontal") untuk 1920×1080 60 fps yang disutradarai ulang untuk frame lebar — bukan potongan vertikal atau bingkai hitam. Kecuali **PALUNG** (vertikal saja). Dua-duanya boleh diminta; vertikal selesai dulu. Format 1:1 dan 4:5 belum tersedia.

## Waktu, kualitas, dan tips

Sebelum render final Claude merender 1 detik lalu menyebut perkiraannya. Kualitas standar otomatis (1080×1920 60 fps, anti-aliasing; di HP praktis sama dengan maksimal, ±2× lebih cepat). Mode hemat otomatis di laptop ringan/RAM 8 GB atau perkiraan >±20 menit (bayangan halus + blur kedalaman mati; ukuran/fps tetap). Kualitas maksimal kalau diminta (±2× lebih lama). Tabel waktu lengkap: `detail/setup-dan-produksi.md`.

Tips: sebut satu momen kuat ("lensa memanjang keluar", "kubah kaca terbuka"); kirim VO final bukan draf; mulai dari video pendek 15–40 detik (CINÉSTORY 3D mulai ±25 detik); minta cek fakta untuk sejarah/sains, desain masa depan selalu disebut konsep; pakai hanya musik/logo/gambar milik sendiri atau berlisensi.

Tidak cocok untuk skill ini: explainer 2D/infografik/grafik data (pakai **Kreatorlab Motion Graphics**), mengedit video asli (pakai **Kreatorlab Video Editor**), video teks saja, slideshow foto, talking-head. Claude akan bilang kalau ide kurang cocok.

## Semua gaya

Gambar di `references/quality-bar/` adalah acuan kualitas, bukan jaminan hasil persis. Semua gaya vertikal 9:16, landscape 16:9 kalau diminta (kecuali PALUNG). Gaya sutradara baru diuji di Mac Apple Silicon. Contoh prompt, arahan, revisi, dan batas tiap gaya: `detail/gaya-lengkap.md`.

| Gaya | Hasilnya seperti | Cara kerjanya |
|---|---|---|
| **CINÉSTORY 3D** (#09) | film pendek 3D sinematik dari VO, di lokasi yang dibangun untuk ceritanya | sutradara otomatis |
| **CHARACTER FLOW** (#10) | tokoh 3D ekspresif memerankan VO | sutradara otomatis |
| **PANELVERSE** (#11) | komik pop retro yang hidup: panel, halftone, tulisan komik, efek suara | sutradara per naskah |
| **STORYBOOK** (#12) | buku cerita anak dari kertas: sampul, balik halaman, boneka kertas | sutradara naskah |
| **CHRONICLE** (#13) | dokumenter sejarah 3D: siluet, peta relief, tanggal, sumber | sutradara naskah |
| **BEDAH** (#14) | "gimana dibikinnya dan kenapa": lokasi realistis, tanah terpotong, label | sutradara naskah |
| **CERDIK** (#15) | trik cerdik "diketawain dulu, terbukti benar": kepala bulat di dunia 3D warna-warni | sutradara naskah |
| **NEGERI** (#16) | serial harian "bikin negara dari nol": follower jadi warga, komen jadi bangunan | sutradara serial |
| **TIPIKAL** (#17) | komedi "tipe-tipe orang …": kartu tipe, reaksi lucu | sutradara otomatis, tanpa narator |
| **NEKAT** (#18) | tantangan bersambung: hewan makin banyak, penghitung, level, PART | sutradara serial, tanpa narator |
| **BONGKAR** (#19) | benda membongkar diri jadi part berlabel (exploded view), lalu menyatu lagi | sutradara otomatis, tanpa narator |
| **KOTAK** (#20) | cerita "Di kota ini…" dengan tokoh kotak ala game | sutradara otomatis |
| **PALUNG** (#21) | misteri laut dalam: kapal selam, pembanding skala, makhluk laut, bola bumi | sutradara otomatis |
| **SKALA** (#22) | perbandingan ukuran: "seberapa besar…", angka ikut naik | gaya ringan, mesin bersama |
| **ULIK** (#23) | ngulik benda sehari-hari dalam satu tarikan kamera, benda dibelah | gaya ringan, mesin bersama |
| **INFRASTRUKTUR** (#24) | bangunan besar dijelaskan di tempatnya: tanah dipotong, lapisan diukur | kit di mesin bersama |
| **RANCANG** (#25) | bangun sesuatu, gagal per ronde: MASALAH, KENAPA?, SOLUSI | kit di mesin bersama |
| **PUSAKA** (#26) | satu tempat bersejarah dibaca seperti gambar kerja: TAMPAK, POTONGAN, DENAH | kit di mesin bersama |
| **LIDI** (#27) | cerita pendek orang lidi digambar, berakting di dunia 3D bergaris tinta | kit di mesin bersama |
| **RINTIS** (#28) | usaha kecil dibangun selangkah demi selangkah lalu dihitung: modal, omzet, balik modal | kit di mesin bersama |
| **TARKAM** (#29) | parodi siaran bola: klub besar vs sebelas benda tak bisa main | kit di mesin bersama |
| **PIXELSTORY** | kisah karakter pixel-art sinematik, 2.5D | mesin khusus |
| **VOXELVERSE** | dunia miniatur 3D dari balok voxel | mesin khusus |
| **PAPERWORLD** | cerita miniatur dari kertas | mesin khusus |
| **WORLDFORGE** | menjelajahi dunia 3D | mesin khusus |
| **TIMEFORGE** | satu benda berevolusi dari masa ke masa | mesin khusus |
| **BUILDFORGE** | bangunan dirakit tahap demi tahap | mesin khusus |
| **PRECISION** | iklan produk 3D premium | mesin inti, biasanya +1 putaran preview |
| **INNERWORKS** | membedah cara kerja benda | mesin inti, biasanya +1 putaran preview |

PIXELSTORY, VOXELVERSE, PAPERWORLD, WORLDFORGE, TIMEFORGE, BUILDFORGE punya mesin gaya sendiri; PRECISION dan INNERWORKS di atas mesin inti. Animasi konstruksi adalah ilustrasi, bukan panduan teknik; desain masa depan adalah konsep.

## Preset Kreator dan brand kit

**Preset Kreator (v2.2.0)** menyimpan gaya konten user: gaya 3D, cara menulis naskah, pembuka/penutup, suara, dan 1–3 ciri khas yang selalu muncul. Setelah video yang disuka jadi, ketik **simpan preset**; file `preset-<nama>.md` tersimpan di folder kerja dan video berikutnya langsung memakainya tanpa cek gambar. Preset yang sama dipakai di Motion Graphics dan Video Editor. Detail: `PRESET_KREATOR.md`.

Satu file `kreatorlab-brand.json` (nama channel, handle, ajakan, warna, logo) dipakai di ketiga skill Kreatorlab; isinya di `PRESET_KREATOR.md` bagian Identitas. Taruh di folder kerja atau lampirkan, lalu tulis "pakai brand kit aku". Tanpa brand kit, video tanpa branding.

## Lisensi dan bahan

Syarat di `LICENSE.md`: video buatan user milik user; skill tidak boleh dijual/dibagikan ulang. Lisensi pihak ketiga di `CREDITS.md` — perhatikan terutama Remotion untuk perusahaan >3 karyawan. Paket ini tidak berisi musik, VO, model 3D, foto, atau logo pihak ketiga; semuanya dibuat kode. VO/musik/logo/gambar dari user harus milik sendiri atau berlisensi (cek syarat komersial ElevenLabs); suara sementara macOS untuk video komersial pakai rekaman/berlisensi. Jangan minta tiruan merek/produk/karakter/game berhak cipta.

## Detail Files

- `detail/gaya-lengkap.md` — contoh prompt, arahan, revisi, dan batas lengkap 21 gaya sutradara (#09–#29) + 8 gaya klasik. Buka dengan `muse.read` saat user menyebut gaya tertentu atau bertanya soal lokasi/tokoh/aksi/batas sebuah gaya.
- `detail/setup-dan-produksi.md` — kebutuhan komputer, pemasangan otomatis Node/ffmpeg/whisper, cara pasang skill (A/B/C), proyek pertama, kualitas & kecepatan render, tabel waktu, lisensi lengkap. Buka dengan `muse.read` saat user bertanya soal instalasi, spesifikasi, atau estimasi waktu/kualitas.
- `detail/troubleshooting.md` — tabel lengkap masalah umum dan solusi (instalasi, Studio, mode HP, timing VO, render, dan per gaya). Buka dengan `muse.read` saat ada error atau hasil tidak sesuai harapan.
