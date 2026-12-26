# Troubleshooting — Kreatorlab Motion 3D v2.4.6

Tabel lengkap masalah umum dari PANDUAN.md asli (2026-12-16). Buka file ini dengan `muse.read` saat ada error, render gagal/terhenti, hasil salah format, atau masalah per gaya.

## 12. Kalau ada masalah

| Masalah | Penyebab umum | Solusi |
|---|---|---|
| `/kreatorlab-motion-3d` tidak muncul | Skill belum terpasang atau di folder yang salah | Pastikan ada `~/.claude/skills/kreatorlab-motion-3d/SKILL.md` (bagian 3, cara B), lalu buka ulang Claude Code |
| Ada dua skill video 3D | Versi lama masih terpasang | Hapus atau nonaktifkan versi lama |
| Upload skill ditolak: "Zip contains too many files (maximum 200)" | File ZIP diekstrak lalu di-ZIP ulang dengan tambahan file | Upload file ZIP aslinya (di bawah 200 file). Isi gaya dikemas di file `PACKED_SOURCE*.txt` dan dibuka otomatis saat proyek dibuat |
| Claude bilang tidak bisa merender di chat | Skill versi lama, atau eksekusi kode / akses jaringan belum menyala | Pasang v2.4.3 atau lebih baru, lalu nyalakan keduanya di **Settings → Capabilities** (bagian 3, cara C) |
| Di chat, Claude menyuruh pindah ke Claude Code atau memberi file proyek untuk dirender sendiri di komputer | Claude belum membaca aturan mode HP | Balas: *"pakai mode HP, render videonya di chat ini sampai jadi"*. Pastikan skill yang terpasang v2.4.3 atau lebih baru. (File `…-studio.zip` untuk Studio memang begitu: itu mode Studio, bukan masalah) |
| Studio menolak file film (mis. "Modul … belum tersedia di Studio", "File … tidak ditemukan") | Ada bagian film yang tidak bisa dijalankan Studio | Salin pesan galatnya ke chat yang sama. Claude membetulkan filmnya dan memberi file baru |
| Menu Studio tidak ada atau terkunci | Studio bagian dari akses All Access | Balas di chat: *"render di chat saja"* (mode HP) |
| Studio bilang perangkatmu tidak bisa merender | Browser lama atau tanpa WebCodecs | Pakai Chrome atau Safari terbaru, atau balas di chat: *"render di chat saja"* |
| Di chat, Claude bilang browser render tidak bisa diunduh (`remotion.media` diblokir) | Skill versi lama (sebelum v2.4.3) dengan akses jaringan *Package managers only* | Pasang v2.4.3 atau lebih baru: browsernya diambil lewat npm. Atau **Settings → Capabilities** → akses jaringan → **All domains**, lalu balas **lanjut** di chat yang sama |
| Di chat, Claude bilang mesinnya terlalu lemah (1 CPU) atau VO-nya terlalu panjang, lalu menyuruh pakai Claude Code | Skill versi lama (sebelum v2.4.3) | Pasang v2.4.3 atau lebih baru, lalu balas: *"tetap render di chat ini sampai jadi"*. Video di atas 1 menit dibuat 30 fps supaya lebih cepat |
| Di chat, Claude berhenti sebelum video jadi | Tiap langkah di chat dibatasi beberapa menit | Balas **lanjut**. Bagian yang sudah dirender tetap tersimpan selama masih di chat yang sama |
| "Node.js belum terpasang" atau versinya lama | Node belum ada atau di bawah 22.18 | Bilang ke AI-nya: *"pasang alatnya"*. Ia memasangnya sendiri (tanpa admin), lalu lanjut |
| "ffmpeg tidak ditemukan" | ffmpeg belum ada | Sama: AI-nya memasang ffmpeg sendiri |
| Claude minta teks naskah | whisper.cpp belum terpasang | Bilang *"pasang whisper"* (dipasang otomatis), atau kirim teks naskah yang sama persis dengan VO |
| Teks/aksi sedikit lebih cepat/lambat dari suara | Timing tanpa whisper (rata-rata ±0,3 detik) | Pasang whisper lalu minta Claude membuat ulang |
| Teks/aksi tidak pas dengan suara | Naskah berbeda dari yang diucapkan di VO | Kirim naskah yang sama persis dengan VO, lalu minta dibuat ulang |
| Nama/angka di subtitle salah | Kata salah dengar dari VO | Minta Claude memperbaiki ejaan kata itu (waktunya tidak diubah) |
| Suara tidak pas dengan gambar | VO diganti setelah timing disusun | Kirim VO final; Claude menghitung ulang timing |
| Suara terlalu pelan atau keras | — | Final dinormalkan ke −14 LUFS. Minta Claude menyesuaikan kalau perlu |
| Saat render muncul peringatan versi `zod` ("version mismatch") | Versi `zod` sengaja dikunci di proyek | Aman, abaikan: video tetap dirender normal |
| Persiapan pertama sangat lama | Mengunduh paket (±370 MB) dan browser render (±170 MB); diulang tiap proyek baru | Tunggu sampai selesai; pastikan internet stabil |
| Render sangat lambat atau pesan "switched to software rendering" | GPU tidak bisa dipakai untuk 3D | Normal, video tetap jadi tapi jauh lebih lama. Di chat (mode HP) memang begitu; Claude menyebut perkiraannya setelah bagian pertama: balas **lanjut** kalau Claude berhenti. Di komputer, Mac chip Apple atau PC dengan GPU jauh lebih cepat |
| Render final terhenti di tengah | Sesi/komputer terputus | Minta Claude menjalankan render final lagi; bagian yang sudah selesai dipakai ulang |
| Render berhenti atau "disk penuh" | Ruang disk kurang; cache proyek membesar | Kosongkan ruang, minta Claude menghapus cache proyek (`node_modules/.cache`, aman), lalu lanjutkan |
| Gambar tes hitam atau polos, atau titik hitam di beberapa frame | Efek visual yang salah | Minta Claude mengecek dan memperbaikinya |
| Teks gagal dimuat atau render macet di awal | File font proyek hilang | Minta Claude memastikan font dari starter ikut tersalin, lalu ulangi |
| Claude bilang "pemeriksaan gagal" sebelum render final | Ada yang tembus, berkedip, atau meloncat | Wajar: Claude memperbaikinya dulu lalu memeriksa lagi. Kalau kamu sudah lihat dan mau dibiarkan, bilang saja |
| Ada bagian yang tembus / berkedip yang lolos | Benda itu belum ikut dicek, atau terjadi di gerakan sangat cepat | Sebut detiknya; Claude memperbaiki dan memeriksa ulang seluruh video |
| Videonya keluar vertikal padahal mau landscape | Format tidak disebut | Tulis "versi landscape 16:9"; tanpa itu hasilnya selalu 9:16 |
| Versi landscape ada bagian kosong / tepi set kelihatan | Frame lebar memperlihatkan lebih banyak sisi | Sebut detiknya; Claude mengatur ulang kamera atau menambah isi set |
| Teks tertutup tombol TikTok | — | Sebut detiknya; Claude memindahkan atau memendekkannya |
| Nama channel/logo tidak muncul | Tidak ada `kreatorlab-brand.json` | Taruh Preset Kreator atau brand kit di folder kerja (PRESET_KREATOR.md) |
| Claude menolak menambah gaya lain ke proyek | Gaya dengan sutradara sendiri punya proyek sendiri | Buat video gaya lain di folder baru |
| Hasil kurang "premium" | Ide terlalu umum | Beri detail: benda/tokoh spesifik, satu momen kuat, suasana warna |
| Mau kembali ke versi sebelum revisi | — | Bilang "balikin yang tadi" |
| CINÉSTORY: mau lokasi rumah / sekolah / kantor / toko | Sudah ada lokasi jadi | Claude memakai lokasi siap pakai `rumah`, `sekolah`, `kantor`, `minimarket`, atau `perpustakaan` — lebih cepat dan konsisten |
| CHARACTER FLOW: minta lokasi/aksi yang tidak ada | Di luar fitur versi ini | Claude menawarkan lokasi terdekat dari 6 lokasi yang ada |
| PANELVERSE: tulisan di layar terlalu banyak / mau subtitle penuh | PANELVERSE memakai tulisan komik singkat | Sebut kata yang mau ditonjolkan; subtitle penuh tidak termasuk gaya ini |
| PANELVERSE: minta adegan berkelahi, menari, keramaian, atau tokoh terkenal | Di luar fitur versi ini | Claude menawarkan versi komik yang mendekati (mis. benturan jadi efek "BRAK!" dan panel pecah) |
| PANELVERSE: video terasa mirip sebelumnya | — | Minta "ganti gaya panel dan tempatnya" |
| STORYBOOK: halaman tidak menampilkan yang ada di teks | Kata kuncinya belum tertulis di baris `[HALAMAN]` | Tulis tempat, waktu, benda, dan "Nama + kata kerja" di baris `[HALAMAN]`, atau sebut halamannya ke Claude |
| STORYBOOK: tokoh tidak muncul | Tokoh belum dideklarasikan atau tidak disebut di halaman itu | Tambahkan `TOKOH: Nama = deskripsi` dan sebut namanya di halaman itu |
| CHRONICLE: kota tidak muncul di peta | Nama tempat belum dikenal | Claude menambahkan koordinat yang dicek, atau tulis kota besar terdekat |
| CHRONICLE: minta adegan perang pedang / kuda / kapal berlayar | Di luar fitur versi ini | Claude menawarkan versi terdekat: kemah malam, desa terbakar, rute kapal di peta, angka korban |
| BEDAH: topiknya bukan atap atau pondasi, pengerjaannya lama | Bendanya dibuat dulu | Wajar (40–90 menit). Persingkat naskah (8–10 kalimat) atau pilih topik yang dekat |
| CERDIK / TIPIKAL: tempatnya baru, pengerjaannya lama | Tempat baru dibuatkan dulu | Biarkan selesai, atau minta ceritanya dipindah ke tempat yang sudah ada |
| CERDIK: tokoh tertutup barang atau kamera terlalu dekat | Kamera otomatis kadang kompromi | Minta "adegan ke-N dari samping / lebih jauh" |
| TIPIKAL: ide tipenya sedikit berubah | Benda panjang/lentur atau hewan belum bisa; Claude memakai versi terdekat dan memberitahumu | Minta versi lain dengan benda biasa, atau ganti tipe itu |
| NEGERI: hari berikutnya mulai dari nol | Hari sebelumnya belum final, atau folder proyeknya beda | Pakai folder proyek yang sama; dari komputer lain kirim file `series/<nama>/world.json`-nya |
| NEGERI: bangunan yang diminta belum ada | Belum termasuk 19 bangunan bawaan | Claude merancang bangunan baru (±15–30 menit) atau memakai yang paling dekat |
| NEKAT: part 2 tidak melanjutkan angka part 1 | Part 1 di folder lain atau belum disimpan | Buat di folder yang sama; dari komputer lain kirim `series/<nama>/state.json` dan `tokoh-*.json` |
| NEKAT: hewan raksasa dari akhir part 1 tidak muncul di part 2 | Hewan raksasa hanya ada di akhir cliffhanger | Part 2 dibuka dengan kerumunan yang tersisa; minta akhir lain kalau mau |
| BONGKAR: ada part yang tidak ikut lepas | Part itu terkunci di dalam part lain | Minta Claude memberi ruang atau arah lepas untuk part itu |
| BONGKAR: part tidak lepas tepat saat namanya disebut | Nama part di VO beda dari naskah, atau whisper belum terpasang | Baca nama part persis seperti di naskah, atau minta sebutanmu ditambahkan sebagai nama lain part itu |

Masih gagal? Salin pesan error dari Claude dan kirimkan ke penjual.
