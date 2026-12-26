# Panduan — Kreatorlab Motion 3D

Skill untuk Claude yang membuat **video animasi 3D sinematik** dari ide, atau dari naskah + voice-over. Kamu tidak perlu bisa coding. Claude memilih gaya, menyiapkan proyek, mengecek gambarnya sendiri, lalu merender **1080×1920, 60 fps** vertikal 9:16 (atau **1920×1080** kalau minta landscape).

## Yang dibutuhkan

- **Akun Claude berbayar** (Pro, Max, Team, Enterprise) atau akun API Anthropic, dipakai lewat **Claude Code** (tab *Code* di aplikasi desktop atau terminal). Codex, Gemini/Antigravity, dan Cursor juga bisa menjalankannya. Max lebih lega untuk video panjang; di Pro batas pemakaian bisa tercapai di tengah jalan.
- **Komputer:** paling disarankan Mac chip Apple M1 ke atas atau PC dengan GPU. Tanpa GPU tetap jalan tapi jauh lebih lambat. MacBook Air / RAM 8 GB tetap bisa — Claude otomatis memakai mode hemat.
- **Node.js 22.18+, ffmpeg + ffprobe, whisper.cpp:** dipasang otomatis (lihat bawah). ffmpeg untuk membaca voice-over dan mengolah audio video final. Node diuji dengan 24 LTS; whisper membuat teks dan adegan pas dengan kata di VO (model ±550 MB, dipasang saat VO pertama dikirim).
- **Ruang disk** minimal 5 GB kosong (tiap proyek ±1,2 GB) dan **internet** untuk unduhan proyek pertama (±370 MB paket + ±170 MB browser render).

Versi teknis per proyek dikunci (Remotion, three.js, React, dll.) — detailnya di `waktu-render.md`.

## Alat dipasang otomatis

Kamu tidak perlu memasang apa pun sendiri. Di proyek pertama Claude mengecek komputer, lalu — setelah minta izin sekali — memasang yang belum ada: **tanpa hak admin/password, tanpa Homebrew/winget**, semuanya di satu folder `.kreatorlab` di folder pengguna (±1–3 menit, ±150–600 MB, plus model whisper ±550 MB saat VO pertama). Jalan di Mac (Apple/Intel), Windows 10/11, dan Linux. Kalau aplikasi minta izin internet/menulis di luar folder kerja untuk perintah itu, setujui saja. Node 22.18+ dan ffmpeg yang sudah ada tidak dipasang ulang. Cara mencopot ada di `waktu-render.md`.

## Pasang skill

ZIP berisi satu folder **`kreatorlab-motion-3d`** dengan `SKILL.md` di dalamnya.

**Cara A — upload di Claude:** Customize → Skills → **+** → Create skill → Upload a skill → pilih ZIP (tidak perlu diekstrak) → pastikan skill aktif → buka Claude Code dengan akun yang sama → ketik `/kreatorlab-motion-3d`. Skill dari akun Claude termuat di Claude Code **2.1.273+** bila login akun yang sama (bukan API key); kalau perintahnya tidak muncul, perbarui Claude Code atau pakai Cara B.

**Cara B — salin folder:** ekstrak ZIP, salin `kreatorlab-motion-3d` ke `~/.claude/skills/` (macOS; di Finder ⌘⇧G) atau `C:\Users\<nama>\.claude\skills\` (Windows). Hasil akhir: `~/.claude/skills/kreatorlab-motion-3d/SKILL.md`. Tutup-buka lagi Claude Code, ketik `/kreatorlab-motion-3d`.

Kalau ada versi lama skill ini (nama lamanya ada di `CHANGELOG.md`), hapus/nonaktifkan dulu supaya Claude tidak bingung memilih. Alat terpasang, proyek lama, dan brand kit lama tetap terpakai.

## Proyek pertama

Saat video pertama diminta, Claude membuat folder proyek (mis. `~/Kreatorlab/nama-video`; di gaya biasa ia minta izin dulu), memasang paket proyek (±370 MB), mengecek komputer, dan merender tes kecil — pertama kali termasuk mengunduh browser render (±170 MB). Ini makan **2–15 menit** tergantung internet. Proyek yang sama tidak mengunduh ulang; proyek baru mengulang langkah paket, dan tiap gaya dengan sutradara sendiri punya folder proyeknya sendiri.

## Cara membuat video

Ketik `/kreatorlab-motion-3d` lalu permintaan dengan bahasa sehari-hari. Nama gaya tidak wajib — Claude memilih yang paling cocok.

### Pintu A — baru punya ide

Contoh: `/kreatorlab-motion-3d Bikin video tentang kenapa kucing suka tidur di kardus.`

1. **Naskah.** Claude langsung memberi draf (±60 detik, ±30 detik untuk komedi/tantangan) + menu angka: lebih pendek, lebih lucu, lebih serius, ganti kalimat pembuka, ekspresi suara, hapus aba-aba ekspresi, ✅ lanjut. Balas angkanya saja atau tulis maunya. Ketik **kasih ide** untuk 5 ide pilihan. Naskah sendiri boleh ditempel (minta "cek" untuk diperbaiki); fakta dicek kalau bisa, ketik **sumber** untuk melihatnya. `[kecil]` = aba-aba ekspresi ElevenLabs (tidak ikut dibaca); baris `[HURUF BESAR]` = arahan gambar, biarkan saja.
2. **Cek gambar.** Sebelum suara direkam, Claude membuat beberapa gambar adegan pembuka. Minta ganti tokoh/tempat/warna/suasana sekarang — masih murah karena suaranya belum ada.
3. **Suara** — pilihannya:
   - **Rekam sendiri:** HP ±20 cm dari mulut, ruangan sepi, seluruh naskah sekali rekam, kirim filenya di chat.
   - **ElevenLabs dibuatkan Claude:** sambungkan sekali (aplikasi Claude: Customize → Connectors → ElevenLabs → Connect, cukup login tanpa kunci API; di Codex/Antigravity Claude meminta kunci API dan menyimpannya hanya di komputermu). Claude memilih suara narator/tokoh, menyebut perkiraan kredit, membuat suara setelah disetujui. Belum mau menyambungkan? Claude memberi teks siap tempel (model **Eleven v4**/v3, unduh MP3, kirim ke chat). Satu kali ambil untuk seluruh naskah, bukan per adegan, supaya intonasi menyambung.
   - **Sudah punya file:** satu file utuh, atau potongan per tokoh bernomor (`01-narator.mp3`, …) yang disambung otomatis. Kata di rekaman harus sama dengan naskah.
   - **Tergantung gaya:** suara sementara dari komputer (Mac, untuk draf) atau "tanpa narator dulu" (teks + musik + efek suara; suaramu bisa menyusul).
4. **Video.** Begitu suara datang, Claude membuat video sampai jadi tanpa bertanya lagi.

### Pintu B — sudah punya voice-over

Kirim file **MP3/WAV** (lampirkan atau tulis lokasinya, mis. `@/Users/kamu/Downloads/narasi.mp3`); naskah boleh ikut boleh tidak — whisper membaca kata-katanya. Claude mengukur durasi dan jeda; video disusun mengikuti suara, dan suara **tidak** dipercepat/dipotong. Gaya dengan sutradara sendiri langsung jalan sampai final tanpa tanya-jawab.

**TIPIKAL, NEKAT, dan BONGKAR tidak butuh suara sama sekali** — cukup topik/premis/nama benda. Naskah VO diberikan di akhir kalau mau pakai narator.

### Gaya klasik: preview dulu

PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK, INFRASTRUKTUR, RANCANG, PUSAKA, LIDI, RINTIS, TARKAM: kirim VO saja cukup. Claude menyebut dalam satu kalimat apa yang akan ditampilkan (tanpa bertanya topik lagi), membuat gambar uji, lalu **preview 540×960**. Film orisinal baru biasanya perlu 1–2 putaran perbaikan sebelum final (PRECISION dan INNERWORKS biasanya satu putaran lebih banyak). Setelah disetujui: final 1080×1920 60 fps, suara diselaraskan ke **−14 LUFS**, sinkronisasi dicek, lokasi MP4 diberitahu. Bilang "musik aja" untuk video ±10–15 detik musik + efek suara tanpa narasi.

## Revisi

Minta perubahan dengan bahasa biasa, satu-satu atau sekaligus — contoh pola: perlambat bagian, tahan ending, kamera lebih dekat, ganti tokoh/warna/waktu, pindah adegan ke tempat lain, tambah benda, perbesar teks layar, tambah judul, pakai brand kit, buat versi landscape, bikin part 2.

- **Tempat mengikuti naskah.** Naskah pindah rumah→sekolah→pasar, video ikut pindah. Tiap gaya punya daftar tempatnya sendiri; KOTAK bisa membangun tempat apa pun yang disebut. Kalau tempat yang diminta belum ada di gaya itu, Claude memakai yang paling mirip dan memberi tahu.
- Claude menyimpan versi sebelumnya dulu, mengubah hanya yang diminta, mengecek gambar, lalu merender ulang. Bilang **"balikin yang tadi"** (atau "yang versi pertama") untuk kembali ke versi sebelumnya. Revisi gambar tidak pernah mengubah suara; kata yang diucapkan hanya berubah dengan rekaman baru, tapi ejaan nama/angka di teks layar bisa dibetulkan kapan saja.

## Vertikal atau landscape

Default selalu **vertikal 9:16** (TikTok/Reels/Shorts). Tulis **"versi landscape 16:9"** (atau "untuk YouTube"/"horizontal") untuk 1920×1080 60 fps — berlaku di semua gaya **kecuali PALUNG** (vertikal saja untuk sekarang). Landscape disutradarai ulang untuk frame lebar (kamera, tata letak, teks disusun lagi), bukan vertikal yang dipotong/dibingkai hitam. Mau dua-duanya? Bilang "buat versi vertikal dan landscape"; yang vertikal selesai dulu. Versi vertikal yang sudah jadi cukup diminta: "buatkan juga versi landscape-nya". Format persegi 1:1 dan 4:5 belum tersedia.

## Hasil, waktu, dan tips

Hasil di subfolder `out/` proyek, mis. `~/Kreatorlab/kipas-angin/out/final.mp4`; Claude selalu menyebut lokasi lengkapnya.

Waktu (Mac Apple Silicon): gaya sutradara sendiri dari VO sampai final ±10–45 menit (CHARACTER FLOW ±5–15 menit untuk VO 30–40 detik; CINÉSTORY ±20–45 menit untuk VO ±1 menit; lebih lama kalau tempat/benda baru dibuat dulu); gaya klasik membangun adegan baru puluhan menit–±1 jam termasuk perbaikan; render final 30 detik ±1–3 menit (Mac Pro) / ±5–10 menit (MacBook Air standar). Tabel lengkap dan mode kualitas standar/hemat/maksimal ada di `waktu-render.md`.

**Tips:** sebut satu momen kuat ("lensa memanjang keluar", "kubah kaca terbuka"); kirim VO final bukan draf; mulai dari video pendek 15–40 detik (CINÉSTORY 3D mulai ±25 detik); untuk sejarah/sains minta cek fakta, desain masa depan selalu disebut konsep; pakai hanya musik/logo/gambar milik sendiri atau berlisensi.

**Tidak cocok untuk skill ini:** penjelasan 2D/infografik dan grafik data (pakai **Kreatorlab Motion Graphics**), mengedit video aslimu (**Kreatorlab Video Editor**), video teks saja, slideshow foto, talking-head. Claude akan bilang kalau idenya kurang cocok.

## Semua gaya

Gambar contoh di `references/quality-bar/` adalah acuan kualitas untuk Claude, bukan jaminan hasil sama persis. Semua gaya vertikal 9:16; gaya dengan sutradara sendiri baru diuji di Mac Apple Silicon. Contoh prompt, arahan, revisi, dan batas tiap gaya ada di `gaya-detail.md`.

| Gaya | Hasilnya seperti |
|---|---|
| **CINÉSTORY 3D** (#09) | film pendek 3D sinematik dari VO, di lokasi yang dibangun untuk ceritanya |
| **CHARACTER FLOW** (#10) | tokoh 3D ekspresif memerankan VO |
| **PANELVERSE** (#11) | komik pop retro hidup: panel, halftone, tulisan komik, efek suara |
| **STORYBOOK** (#12) | buku cerita anak dari kertas: sampul, balik halaman, boneka kertas |
| **CHRONICLE** (#13) | dokumenter sejarah 3D: siluet, peta relief, tanggal, sumber |
| **BEDAH** (#14) | "gimana dibikinnya dan kenapa": bangunan realistis, tanah terpotong, label |
| **CERDIK** (#15) | trik cerdik "diketawain dulu, terbukti benar": kepala bulat di dunia 3D warna |
| **NEGERI** (#16) | serial harian "bikin negara dari nol": follower jadi warga, komen jadi bangunan |
| **TIPIKAL** (#17) | komedi "tipe-tipe orang…": kartu tipe, reaksi lucu, tanpa narator |
| **NEKAT** (#18) | tantangan bersambung: hewan makin banyak, penghitung, level, PART; tanpa narator |
| **BONGKAR** (#19) | benda membongkar diri jadi part berlabel (exploded view), lalu menyatu; tanpa narator |
| **KOTAK** (#20) | cerita "Di kota ini…" dengan tokoh kotak ala game |
| **PALUNG** (#21) | misteri laut dalam: kapal selam turun, pembanding skala, makhluk laut (vertikal saja) |
| **SKALA** (#22) | perbandingan ukuran jujur, angka ikut naik |
| **ULIK** (#23) | ngulik benda sehari-hari, dibelah dalam satu tarikan kamera |
| **INFRASTRUKTUR** (#24) | bangunan besar dijelaskan di tempatnya, tanah dipotong, lapisan diukur |
| **RANCANG** (#25) | rancang sesuatu satu masalah demi satu masalah: MASALAH, KENAPA?, SOLUSI |
| **PUSAKA** (#26) | satu tempat bersejarah dibaca seperti gambar kerja: TAMPAK/POTONGAN/DENAH |
| **LIDI** (#27) | cerita pendek orang lidi di dunia 3D bergaris tinta, kamera terus berjalan |
| **RINTIS** (#28) | usaha kecil dibangun selangkah demi selangkah lalu dihitung balik modal |
| **TARKAM** (#29) | parodi siaran bola: klub besar vs sebelas benda tak bisa main |
| **PIXELSTORY / VOXELVERSE / PAPERWORLD / WORLDFORGE / TIMEFORGE / BUILDFORGE** | mesin gaya klasik sendiri: pixel 2.5D, voxel, kertas, jelajah dunia, evolusi benda, rakit bangunan |
| **PRECISION / INNERWORKS** | iklan produk 3D premium / bedah cara kerja benda, di mesin inti |

## Preset Kreator dan brand kit

**Preset Kreator** (baru di v2.2.0) menyimpan gaya kontenmu: gaya 3D pilihan, cara menulis naskah, pembuka/penutup, suara, dan 1–3 ciri khas yang selalu muncul (mis. tokoh sama di tiap video). Setelah video yang disuka jadi, ketik **simpan preset**; file `preset-<nama>.md` tersimpan di folder kerja dan video berikutnya langsung memakai gaya itu tanpa cek gambar. Preset yang sama dipakai di Motion Graphics dan Video Editor. Detailnya di `PRESET_KREATOR.md`.

Satu file `kreatorlab-brand.json` (nama channel, handle, ajakan, warna, logo) dipakai di ketiga skill Kreatorlab; isinya ada di `PRESET_KREATOR.md` bagian Identitas. Di Motion 3D: taruh file itu di folder kerja atau lampirkan di chat, lalu tulis "pakai brand kit aku". Tanpa brand kit, video tampil tanpa branding.

## Lisensi dan bahan

Syarat di `LICENSE.md` (video buatan user milik user; skill tidak boleh dijual/dibagikan ulang). Lisensi pustaka/font/data/alat pihak ketiga di `CREDITS.md` — perhatikan terutama ketentuan Remotion untuk perusahaan >3 karyawan. Paket ini tidak berisi musik, VO, model 3D, foto, atau logo pihak ketiga; tokoh, tempat, benda, musik, dan efek suara dibuat oleh kode. VO/musik/logo/gambar yang kamu berikan harus milikmu atau berlisensi (cek syarat komersial ElevenLabs; suara sementara macOS untuk video komersial diganti suara rekaman/berlisensi). Jangan meminta tiruan merek/produk/karakter/game yang dilindungi hak cipta.

## Kalau ada masalah

Perbaikan cepat yang paling sering: `/kreatorlab-motion-3d` tidak muncul → pastikan `~/.claude/skills/kreatorlab-motion-3d/SKILL.md` ada lalu buka ulang Claude Code; dua skill video 3D → hapus versi lama; chat claude.ai biasa tidak bisa merender → pakai Claude Code; "Node.js belum terpasang"/"ffmpeg tidak ditemukan" → bilang *"pasang alatnya"*; Claude minta teks naskah → bilang *"pasang whisper"* atau kirim naskah sama persis dengan VO; hasil vertikal padahal mau landscape → tulis "versi landscape 16:9"; mau versi sebelum revisi → bilang "balikin yang tadi". Tabel troubleshooting lengkap (termasuk per gaya) ada di `troubleshooting.md`. Masih gagal? Salin pesan error dari Claude dan kirimkan ke penjual.

## Detail Files

- `gaya-detail.md` — contoh prompt, arahan, revisi, dan batas lengkap tiap gaya (#09–#29, ULIK, dan delapan gaya klasik). Buka dengan `muse.read` saat user menyebut gaya tertentu atau memilih gaya untuk topik baru.
- `troubleshooting.md` — tabel masalah lengkap: instalasi, render, timing/teks VO, format, dan batas per gaya. Buka dengan `muse.read` saat ada error atau hasil menyimpang.
- `waktu-render.md` — tabel perkiraan waktu lengkap, mode kualitas render (standar/hemat/maksimal), versi teknis terkunci per proyek, dan cara mencopot alat `.kreatorlab`. Buka dengan `muse.read` saat ditanya estimasi waktu atau debugging versi.
- `PRESET_KREATOR.md` — isi Preset Kreator dan identitas brand kit (`kreatorlab-brand.json`). Buka dengan `muse.read` saat user mau menyimpan/mengubah preset atau brand kit.
- `LICENSE.md` / `CREDITS.md` — syarat pemakaian skill dan lisensi pihak ketiga (termasuk Remotion). Buka dengan `muse.read` saat ada pertanyaan lisensi atau bahan pihak ketiga.
