# Kreatorlab Blender

Dari satu ide jadi film cerita 3D pendek, dirender Blender di komputermu sendiri.

Dua gaya:

- **HUSH**: tokoh balok di kota cerah yang ramai, cerita berpola "In this town, everyone's ..., except me", narator
  cepat, teks satu kata, dan jeda musik dengan teriakan di tiap ketukan. Sekitar 40 detik.
- **KALEM**: serial keluarga yang hangat di rumah dan kampung. Tokohnya mainan tanpa garis tepi, gambarnya sinematik
  dengan latar kabur. Narator "gue" bercerita, tiap tokoh bicara dengan suaranya sendiri, dan caption diberi warna serta
  nama penutur. Film dibuka kartu judul dan ditutup kartu BERSAMBUNG. 35–60 detik per bagian.

Hasilnya MP4 tegak 1080×1920, 30 fps, lengkap dengan suara. Ikut dibuat juga versi tanpa musik untuk ditempeli bunyi
dari pustaka platform saat mengunggah.

## Cara pakai

1. Pasang skill ini di Claude Code. Pasang juga Blender (4.2 ke atas) dan ffmpeg; Claude mengecek dan memberi tahu
   perintahnya.
2. Bilang idenya:
   - `bikin cerita HUSH: semua orang di kota main layangan, kecuali aku yang belajar sulap`
   - `bikin film KALEM: sandal Bapak hilang terus tiap Jumat`
3. Setujui naskah, lalu kirim rekamanmu atau pilih suara (KALEM: satu suara per tokoh).
4. Dengarkan contoh suaranya, lihat lembar gambar tiap adegan, balas `gas`.
5. Tunggu render, lalu terima dua berkas video.
   - HUSH: 30–45 menit untuk 40 detik.
   - KALEM: ±1,5–2 jam untuk 45 detik. Pratinjau kasarnya siap dalam beberapa menit.

## Yang perlu kamu tahu

- Semua dirender di komputermu. Tidak ada biaya render.
- Tokoh, cerita, dan musik dibuat baru untukmu. Musik bawaan dibuat dari kode; lagumu sendiri bisa ditaruh di
  `musik/latar.mp3`.
- Suara narasi: rekamanmu sendiri atau suara yang kamu pilih. Skill ini tidak meniru suara orang lain.

Panduan lengkap: [PANDUAN.md](PANDUAN.md). Lisensi: [LICENSE.md](LICENSE.md). Pihak ketiga: [CREDITS.md](CREDITS.md).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠