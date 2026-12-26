# Panduan Kreatorlab Blender

## Yang dibutuhkan

| Alat | Untuk apa | Catatan |
|---|---|---|
| Claude Code | menjalankan skill | bukan chat claude.ai |
| Blender 4.2 ke atas | merender gambar | gratis dari blender.org; diuji di 5.3 |
| ffmpeg | merakit video dan suara | macOS: `brew install ffmpeg` |
| Python 3 + numpy + Pillow | grading dan teks | `python3 -m pip install numpy pillow` |
| opencv (gaya KALEM) | grade sinema KALEM | `python3 -m pip install opencv-python-headless` |
| whisper-cli (dianjurkan) | menandai waktu tiap kata | tanpa ini teks dan potongan adegan bisa meleset |

Minta Claude: `cek komputerku untuk Kreatorlab Blender`.

## Alur kerja gaya HUSH

1. **Ide.** Satu kalimat cukup: siapa tokoh utamanya, apa yang dilakukan semua orang di kota, dan apa yang ia
   lakukan sendiri.
2. **Naskah.** Claude menulis naskah 95–110 kata dengan pola gaya HUSH dan menunjukkannya dulu.
3. **Suara.** Kirim rekaman narasimu (satu berkas), atau pilih suara dari layanan suara yang tersambung. Kalau bisa,
   rekam juga satu kali kata jedanya (misalnya "huss") untuk teriakan di jeda musik.
4. **Contoh suara.** Claude mengirim campuran narasi + musik. Dengarkan; Claude tidak bisa mendengar.
5. **Lembar gambar.** Still tiap adegan dalam satu lembar. Minta ubah di sini, sebelum render.
6. **Render.** 30–45 menit untuk 40 detik di laptop baru. Komputer boleh dipakai, tapi akan terasa berat.
7. **Hasil.** Dua berkas di folder `hasil/`: video lengkap, dan versi `-TANPA-MUSIK`.

## Gaya KALEM

Serial keluarga: tiap film satu bagian, diakhiri kartu BERSAMBUNG. Narator "gue" bercerita, Ibu, Bapak, Kakek, atau
tetangga bicara dengan suaranya sendiri. Captionnya berwarna dan diberi nama penutur.

1. **Ide.** Satu kalimat cukup: kejadian kecil di rumah yang aneh, siapa yang dicurigai, dan kejutannya. Belum ada ide?
   Claude menawarkan tiga.
2. **Naskah.** 9–14 baris, ditunjukkan sebagai tabel (siapa: kalimat), lengkap dengan daftar tokoh dan rupanya.
3. **Suara.** Satu rekaman per baris. Pakai rekamanmu sendiri, atau pilih satu suara per tokoh dari layanan suara yang
   tersambung. Claude bertanya dulu sebelum memakai kredit.
4. **Contoh suara.** Dengarkan campuran suara + musik; Claude tidak bisa mendengar.
5. **Lembar gambar.** Dua still per shot dalam satu lembar, sudah dengan warna akhir. Minta ubah di sini.
6. **Pratinjau.** Seluruh film versi kasar, lengkap dengan suara dan caption, dalam ±7 menit untuk film 45 detik.
   Gunanya mengecek waktu dan gerak sebelum render panjang.
7. **Render.** ±1,5–2 jam untuk film 45 detik di laptop Apple baru, dan butuh ±13 GB ruang kosong sementara.
   Komputer boleh dipakai, tapi akan terasa berat.
8. **Hasil.** Video lengkap dan versi `-TANPA-MUSIK` di folder `hasil/`. Frame mentah disimpan sampai kamu setuju
   dengan warnanya, lalu boleh dihapus.

Mau lihat dulu? Minta `tunjukkan contoh gaya KALEM`. Claude membuat proyek contoh "Telur Siapa Ini?" dan merender
pratinjaunya dalam ±7 menit.

Bagian berikutnya memakai tokoh dan tempat yang sama: minta `lanjut bagian 3`.
Nama seri dan tanda kanal di pojok kiri atas memakai nama kanalmu sendiri.

## Musik

- **Bawaan:** dibuat dari kode, ikut ketukan film.
- **Lagumu sendiri:** taruh di `musik/latar.mp3` sebelum langkah contoh suara. Pakai lagu yang kamu punya izinnya.
- **Bunyi dari pustaka platform:** unggah versi `-TANPA-MUSIK`, lalu tambahkan bunyinya di aplikasi dari awal lagu.
  Supaya jeda jatuh tepat di ketukan lagu itu, kirim rekaman bersih lagunya ke Claude sebelum film disusun; Claude
  mengukur ketukannya (berkas itu hanya untuk diukur).

## Mengubah hasil

- "Adegan nenek terlalu gelap", "kamera pembuka lebih lama", "ganti warna jaket tokoh utama": Claude mengubah adegan
  itu dan merender ulang bagian itu saja.
- Mengganti naskah atau suara berarti menyusun ulang dan merender ulang seluruh film.
- KALEM: salah ketik caption, judul, nama seri, teks BERSAMBUNG, atau musik diganti tanpa render ulang.

## Yang sudah ada dan yang dibuat per cerita

Skill membawa kit: tokoh balok, rumah, gedung, jalan, toko, ruang dalam, panggung, mobil, sepeda, papan iklan, marka jalan.
Benda khas ceritamu (layangan, perahu, gerobak) dibuat Claude saat itu dari bentuk dasar, lalu dicek di lembar gambar.
Makin khas bendanya, makin lama tahap lembar gambar.

## Mengganti teks atau suara tanpa render ulang

Sesudah sekali render, minta saja "ganti kata jedanya jadi ..." atau "ganti musiknya". Claude memakai salinan video tanpa teks
(`out/master.mp4`) dan selesai dalam beberapa menit. Jangan hapus berkas itu.

## Batas

- Dua gaya (HUSH, KALEM). Tokoh berbentuk balok atau mainan; bukan untuk tokoh realistis.
- Gerak tokoh KALEM berpindah dari pose ke pose (duduk, menunjuk, memegang, berjalan), bukan akting halus.
- Diuji di macOS dengan Blender 5.3. Windows dan Blender 4.2–4.5 didukung di kode tetapi belum diuji langsung.
- Claude tidak bisa mendengar: penilaian suara dan musik ada padamu.
- Jangan minta meniru tokoh, naskah, atau suara kreator lain; skill ini membuat yang baru.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠