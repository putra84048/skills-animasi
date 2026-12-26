# Panduan — Kreatorlab Motion 3D

Skill untuk membuat **video animasi 3D sinematik** dari ide, atau dari naskah + voice-over (VO). Kamu tidak perlu bisa coding: Claude memilih gaya, menyiapkan proyek, mengecek gambarnya sendiri, lalu merender **1080×1920, 60 fps** (vertikal 9:16). Minta landscape, hasilnya **1920×1080, 60 fps**.

Isi: cara membuat video · revisi · vertikal/landscape · preset & brand kit · lisensi. Detail instalasi, semua gaya, dan troubleshooting ada di file rujukan di akhir dokumen ini — buka dengan `muse.read` saat perlu.

## Cara membuat video

Ketik `/kreatorlab-motion-3d` lalu permintaanmu dengan bahasa sehari-hari. Nama gaya tidak wajib; Claude memilih yang paling cocok. Ada dua pintu, dan Claude memilihnya sendiri dari pesan pertamamu.

### Pintu A — baru punya ide

```
/kreatorlab-motion-3d Bikin video tentang kenapa kucing suka tidur di kardus.
```

1. **Naskah.** Claude langsung memberi draf naskah (±60 detik, ±30 detik untuk komedi/tantangan) + menu angka: lebih pendek, lebih lucu, lebih serius, ganti kalimat pembuka, ekspresi suara, hapus aba-aba ekspresi, ✅ lanjut. Balas angkanya saja atau tulis maumu. Belum ada ide? Ketik **kasih ide**: dapat 5 ide, pilih nomornya. Punya naskah sendiri? Tempel saja (minta "cek" kalau mau diperbaiki). Fakta dicek kalau bisa; ketik **sumber** untuk melihatnya. `[kecil]` = aba-aba ekspresi ElevenLabs, tidak ikut dibaca; baris `[HURUF BESAR]` = arahan gambar, biarkan saja.
2. **Cek gambar.** Sebelum suara direkam, Claude menyiapkan proyek dan membuat beberapa gambar adegan pembuka. Mau ganti tokoh, tempat, warna, atau suasana? Bilang sekarang — masih murah karena suaranya belum ada.
3. **Suara:**
   - **Rekam sendiri:** HP ±20 cm dari mulut, ruangan sepi, seluruh naskah sekali rekam, kirim filenya di chat.
   - **ElevenLabs dibuatkan Claude:** sambungkan sekali via Customize → Connectors → ElevenLabs → Connect (login saja, tanpa kunci API; di Codex/Antigravity Claude meminta kunci API dan menyimpannya hanya di komputermu). Claude memilih suara narator dan tiap tokoh, menyebut perkiraan kredit, dan membuat suaranya setelah kamu setuju. Belum mau disambungkan? Claude memberi teks siap tempel (model **Eleven v4** atau v3, unduh MP3, kirim ke chat) — satu kali ambil untuk seluruh naskah, bukan per adegan, supaya intonasinya menyambung.
   - **Sudah punya file:** satu file utuh, atau potongan per tokoh bernomor (`01-narator.mp3`, `02-pak-darto.mp3`, …) yang disambung otomatis. Pilihan ketiga tergantung gaya: suara sementara dari komputer (di Mac, untuk draf — suara rekaman tetap lebih bagus) atau "tanpa narator dulu" (teks + musik + efek suara; suaramu bisa menyusul).

   Kata-kata di rekaman harus sama dengan naskah. Untuk naskah multi-tokoh yang suaranya mau dibuat sendiri di ElevenLabs, ketik **tempel** — detailnya di `detail-alur-video.md`.
4. **Video.** Begitu suaranya datang, Claude membuat videonya sampai jadi tanpa bertanya lagi.

### Pintu B — sudah punya voice-over

```
/kreatorlab-motion-3d Buatkan video CINÉSTORY 3D dari VO ini: /Users/kamu/Downloads/vo.mp3 (naskahnya: /Users/kamu/Downloads/naskah.txt)
```

Kirim file **MP3 atau WAV** (lampirkan atau tulis lokasinya, misalnya `@/Users/kamu/Downloads/narasi.mp3`). Naskahnya boleh ikut, boleh tidak — whisper membaca kata-katanya. Claude mengukur durasi dan jeda suaramu; video disusun mengikuti suaramu, dan suaramu **tidak** dipercepat atau dipotong. Gaya dengan sutradara sendiri langsung jalan sampai video final tanpa tanya-jawab.

**TIPIKAL, NEKAT, dan BONGKAR** tidak butuh suara sama sekali: cukup topik, premis, atau nama bendanya. Naskah VO-nya diberikan di akhir kalau kamu mau pakai narator.

### Gaya klasik: preview dulu

PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK, INFRASTRUKTUR, RANCANG, PUSAKA, LIDI, RINTIS, dan TARKAM: kirim VO-nya saja sudah cukup. Claude mendengarkan VO-mu, menyebut dalam satu kalimat apa yang akan ditampilkan (tanpa bertanya topik lagi), membuat gambar uji, lalu **preview 540×960** (lebih cepat dibuat). Setiap ide baru adalah film orisinal, jadi preview pertama biasanya perlu 1–2 putaran perbaikan sebelum final; PRECISION dan INNERWORKS biasanya satu putaran lebih banyak. Setelah kamu setuju, Claude merender final 1080×1920 60 fps, menyelaraskan suara ke **−14 LUFS** (standar media sosial), mengecek sinkronisasinya, lalu memberi tahu lokasi file MP4-nya.

Mau tanpa narasi sama sekali? Bilang "musik aja": Claude membuat video ±10–15 detik dengan musik dan efek suara.

### Di mana video dibuat

- **Claude Code di komputer** — paling cepat. Alat (Node.js, ffmpeg, whisper.cpp) dipasang otomatis di proyek pertama; proyek dibuat di `~/Kreatorlab/<nama-video>`, hasilnya di subfolder `out/` (mis. `~/Kreatorlab/kipas-angin/out/final.mp4`). Claude selalu menyebut lokasi lengkapnya.
- **Chat di HP/browser (mode Studio)** — semua gaya: Claude menulis film, mengecek gambar, dan membuat suara di chat, lalu memberi file `…-studio.zip`. Buka **member.kreatorlab.id/studio → Buka file film**, pilih file itu, tekan **Render** (*Ringan* untuk cek cepat, *HD* untuk hasil akhir). Yang merender HP/laptopmu sendiri, selesai dalam hitungan menit, gambar dan suaranya sama dengan render komputer. Mau tetap dirender di chat? Bilang *"render di chat saja"*.
- **Chat tanpa Studio (mode HP)** — video dirender di komputer Claude (tanpa GPU, 1–2 CPU), jadi jauh lebih lama: adegan ringan belasan menit untuk video 40 detik, adegan 3D penuh (mis. NEKAT) bisa beberapa jam. Claude mengukurnya sendiri setelah bagian pertama. Kalau ia berhenti di tengah, balas **lanjut**; bagian yang sudah jadi tetap tersimpan. Begitu selesai, videonya muncul di chat: ketuk untuk memutar, lalu simpan ke galeri.

Aturan mode HP: satu video satu chat (chat baru mulai dari nol, pemasangan diulang); video >1 menit dibuat **30 fps** di chat supaya separuh waktu render — bilang saja kalau mau tetap 60 fps (waktunya 2×); kalau perkiraan >±1 jam, Claude menawarkan bagian pendek dulu (30–45 detik pertama, atau PART ±45 detik untuk gaya berseri seperti NEKAT) dan kamu yang memilih (diam = video utuh dikerjakan). Akun Free bisa kehabisan kuota di video panjang; video pendek atau per PART lebih aman.

Langkah pasang skill (cara A/B/C), syarat komputer, pemasangan alat otomatis, proyek pertama, serta waktu dan kualitas render ada di `detail-instalasi-render.md`.

## Revisi

Minta perubahan dengan bahasa biasa, satu-satu atau sekaligus — misalnya: "Bagian terowongan terlalu cepat, perlambat." · "Ending-nya tahan lebih lama sebelum fade." · "Kameranya lebih dekat waktu dia kaget." · "Tokohnya ganti jadi bapak berkacamata." · "Warnanya lebih hangat, jadikan malam hari." · "Adegan ketiga pindahin ke pasar." · "Tambahin gerobak bakso di depan rumah." · "Tulisan BOROS lebih besar." · "Tambahkan judul di awal: 'KOTA DI DASAR LAUT'." · "Pakai brand kit aku." · "Buatkan juga versi landscape-nya." · "Bikin part 2."

**Tempat mengikuti naskahmu.** Kalau naskah pindah dari rumah ke sekolah lalu ke pasar, videonya ikut pindah. Tiap gaya punya daftar tempatnya sendiri (lihat tabel gaya di bawah; detailnya di `detail-gaya.md`); KOTAK bisa membangun tempat apa pun yang kamu sebut. Kalau tempat yang kamu minta belum ada di gaya itu, Claude memakai yang paling mirip dan memberi tahu kamu.

Claude menyimpan versi sebelumnya dulu, mengubah hanya yang kamu minta, mengecek gambarnya, lalu merender ulang. Kurang cocok? Bilang **"balikin yang tadi"** (atau "yang versi pertama") dan video kembali ke versi itu. Revisi gambar tidak pernah mengubah suaramu; kata-kata yang diucapkan hanya bisa berubah dengan rekaman baru, sedangkan ejaan nama atau angka di teks layar bisa dibetulkan kapan saja.

## Vertikal atau landscape

Semua video dibuat **vertikal 9:16** (TikTok, Reels, Shorts) kecuali kamu meminta lain. Untuk layar lebar, tulis **"versi landscape 16:9"** (atau "untuk YouTube", "horizontal") — berlaku di semua gaya kecuali PALUNG (untuk sekarang vertikal saja). Hasilnya 1920×1080, 60 fps, dan disutradarai ulang untuk frame lebar: kamera, tata letak, dan teksnya disusun lagi, bukan video vertikal yang dipotong atau diberi bingkai hitam. Mau dua-duanya? Bilang "buat versi vertikal dan landscape"; yang vertikal selesai dulu. Sudah punya yang vertikal? Cukup "buatkan juga versi landscape-nya". Format persegi 1:1 dan 4:5 belum tersedia.

## Hasil, waktu, dan tips

Perkiraan waktu render (Mac Apple Silicon) dan mode kualitas render — standar/hemat/maksimal, dengan render final yang bisa dilanjutkan dari bagian yang sudah selesai — ada di `detail-instalasi-render.md`.

Tips:
- Sebut satu momen kuat, misalnya "lensa memanjang keluar", "kubah kaca terbuka", atau "fondasi dicor".
- Kirim voice-over final, bukan draf, supaya timing tidak perlu diulang.
- Mulai dari video pendek (15–40 detik; CINÉSTORY 3D mulai ±25 detik).
- Untuk topik sejarah atau sains, minta Claude memeriksa faktanya. Desain masa depan selalu disebut sebagai konsep.
- Pakai hanya musik, logo, atau gambar milikmu sendiri atau yang berlisensi.

**Yang tidak cocok untuk skill ini:** video penjelasan 2D/infografik dan grafik data (pakai **Kreatorlab Motion Graphics**), mengedit video aslimu (pakai **Kreatorlab Video Editor**), video teks saja, slideshow foto, atau talking-head. Claude akan bilang kalau idemu kurang cocok.

## Semua gaya (ringkas)

Gambar contoh di folder `references/quality-bar/` adalah acuan kualitas untuk Claude, bukan jaminan hasil yang sama persis. Semua gaya vertikal 9:16, landscape 16:9 kalau diminta (kecuali PALUNG). Gaya dengan sutradara sendiri baru diuji di Mac Apple Silicon. Contoh prompt, arahan/revisi khas, dan batas tiap gaya ada di `detail-gaya.md`.

| Gaya | Hasilnya seperti | Cara kerjanya |
|---|---|---|
| **CINÉSTORY 3D** (#09) | film pendek 3D sinematik dari voice-over, di lokasi yang dibangun untuk ceritanya | sutradara otomatis |
| **CHARACTER FLOW** (#10) | tokoh 3D ekspresif memerankan voice-over | sutradara otomatis |
| **PANELVERSE** (#11) | komik pop retro yang hidup: panel, halftone, tulisan komik, efek suara | sutradara per naskah |
| **STORYBOOK** (#12) | buku cerita anak dari kertas: sampul, balik halaman, boneka kertas, tulisan tercetak | sutradara naskah |
| **CHRONICLE** (#13) | dokumenter sejarah 3D: tokoh siluet, peta relief, tanggal, sumber | sutradara naskah |
| **BEDAH** (#14) | "gimana dibikinnya dan kenapa": lokasi bangunan realistis, tanah terpotong, tukang, label | sutradara naskah |
| **CERDIK** (#15) | cerita trik cerdik "diketawain dulu, terbukti benar": tokoh kepala bulat di dunia 3D kaya warna | sutradara naskah |
| **NEGERI** (#16) | serial harian "bikin negara dari nol": follower jadi warga, komen teratas jadi bangunan | sutradara serial |
| **TIPIKAL** (#17) | komedi "tipe-tipe orang …": tokoh kartun 3D, kartu tipe, reaksi lucu | sutradara otomatis, tanpa narator |
| **NEKAT** (#18) | tantangan bersambung: hewan yang makin banyak, penghitung, level, PART | sutradara serial, tanpa narator |
| **BONGKAR** (#19) | benda membongkar dirinya jadi part berlabel (exploded view), lalu menyatu lagi | sutradara otomatis, tanpa narator |
| **KOTAK** (#20) | cerita "Di kota ini…" dengan tokoh kotak ala game | sutradara otomatis |
| **PALUNG** (#21) | misteri laut dalam: kapal selam turun, pembanding skala, makhluk laut, bola bumi, gunung es | sutradara otomatis |
| **SKALA** (#22) | perbandingan ukuran: "seberapa besar…", "kalau ditumpuk setinggi apa?", angka ikut naik | gaya ringan di mesin bersama |
| **ULIK** (#23) | ngulik benda sehari-hari: "kok bisa…", "A vs B", bendanya dibelah dalam satu tarikan kamera | gaya ringan di mesin bersama |
| **INFRASTRUKTUR** (#24) | bangunan besar dijelaskan di tempatnya: jalan tol, rel, jembatan, menara; tanahnya dipotong, lapisannya diukur | kit di mesin bersama |
| **RANCANG** (#25) | sesuatu yang ingin kamu bangun, dirancang satu masalah demi satu masalah: MASALAH, KENAPA?, SOLUSI; bangunannya dibuka dari depan | kit di mesin bersama |
| **PUSAKA** (#26) | satu tempat bersejarah dan kejadian yang menimpanya: dibaca seperti gambar kerja, tanahnya dibelah, rel tahun, garis ukur | kit di mesin bersama |
| **LIDI** (#27) | cerita pendek dengan tokoh orang lidi yang digambar, berakting di dunia 3D bergaris tinta; kamera terus berjalan | kit di mesin bersama |
| **RINTIS** (#28) | usaha kecil yang dibangun selangkah demi selangkah lalu dihitung: modal, pendapatan sehari, omzet, biaya, balik modal | kit di mesin bersama |
| **TARKAM** (#29) | parodi siaran bola: klub besar melawan sebelas benda yang tidak bisa main, kejadian per menit, kartu statistik | kit di mesin bersama |
| **PIXELSTORY** | kisah karakter pixel-art sinematik, 2.5D | mesin khusus |
| **VOXELVERSE** | dunia miniatur 3D dari balok voxel | mesin khusus |
| **PAPERWORLD** | cerita miniatur dari kertas | mesin khusus |
| **WORLDFORGE** | menjelajahi dunia 3D | mesin khusus |
| **TIMEFORGE** | satu benda berevolusi dari masa ke masa | mesin khusus |
| **BUILDFORGE** | bangunan dirakit tahap demi tahap | mesin khusus |
| **PRECISION** | iklan produk 3D premium | mesin inti, biasanya +1 putaran preview |
| **INNERWORKS** | membedah cara kerja benda | mesin inti, biasanya +1 putaran preview |

## Preset Kreator dan brand kit

**Preset Kreator (v2.2.0)** menyimpan gaya kontenmu: gaya 3D yang kamu pilih, cara menulis naskah, pembuka dan penutup, suara, dan 1–3 ciri khas yang selalu muncul (misalnya tokoh yang sama di setiap video). Setelah video yang kamu suka jadi, ketik **simpan preset**. File `preset-<nama>.md` tersimpan di folder kerjamu, dan video berikutnya langsung memakai gaya itu tanpa cek gambar. Preset yang sama dipakai juga di Motion Graphics dan Video Editor. Selengkapnya di **PRESET_KREATOR.md**.

Satu file `kreatorlab-brand.json` berisi nama channel, handle, ajakan, warna, dan logo, dipakai di ketiga skill Kreatorlab. Isinya ada di **PRESET_KREATOR.md** bagian Identitas. Di Motion 3D: taruh file itu di folder kerja atau lampirkan di chat, lalu tulis "pakai brand kit aku". Tanpa brand kit, video tampil tanpa branding.

## Lisensi dan bahan

- Syarat pemakaian skill ini ada di **LICENSE.md** (video buatanmu milikmu; skill-nya tidak boleh dijual atau dibagikan ulang). Lisensi pustaka, font, data, dan alat pihak ketiga ada di **CREDITS.md** — perhatikan terutama ketentuan Remotion untuk perusahaan dengan lebih dari 3 karyawan.
- Paket ini tidak berisi musik, voice-over, model 3D, foto, atau logo pihak ketiga. Tokoh, tempat, benda, musik, dan efek suara dibuat oleh kode.
- Voice-over (misalnya ElevenLabs), musik, logo, dan gambar yang kamu berikan harus milikmu atau berlisensi. Cek syarat komersial paket ElevenLabs-mu. Suara sementara dari macOS disediakan Apple untuk komputermu; untuk video komersial, pakai suara rekaman atau berlisensi.
- Jangan meminta tiruan merek, produk, karakter, atau game yang dilindungi hak cipta.

Kalau ada masalah (instalasi, Studio/mode HP, sinkron suara, batas per gaya), buka `detail-troubleshooting.md`.

## Detail Files

- `detail-instalasi-render.md` — syarat komputer/akun, pemasangan alat otomatis, pasang skill cara A/B/C, mode Studio & HP lengkap, proyek pertama, tabel waktu render, dan kualitas & kecepatan render. Buka dengan `muse.read` saat memasang atau menanyakan waktu/kualitas render.
- `detail-alur-video.md` — kotak **tempel** ElevenLabs multi-tokoh (naskah dipisah per tokoh, satu kotak salin per tokoh). Buka dengan `muse.read` saat suara multi-tokoh dibuat sendiri.
- `detail-gaya.md` — detail semua gaya #09–#29 dan delapan gaya klasik: contoh prompt, arahan/revisi khas, format naskah khusus, dan batas fitur tiap gaya. Buka dengan `muse.read` saat memilih/menanyakan gaya tertentu.
- `detail-troubleshooting.md` — tabel lengkap "Kalau ada masalah" (instalasi, Studio/HP, Node/ffmpeg/whisper, sinkron suara, disk/font, dan masalah per gaya). Buka dengan `muse.read` saat ada error atau hasil tidak sesuai.
