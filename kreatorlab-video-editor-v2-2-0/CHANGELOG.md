# Changelog

## 2.2.0 — Kreatorlab Video Editor

- **Preset Kreator: gaya kontenmu tersimpan, video berikutnya sekali jadi.** Ketik **simpan preset** setelah video yang kamu
  suka. Claude menyimpan gaya edit dan setelan yang benar-benar dipakai (efek suara, subtitle, warna asli, dan
  lainnya), identitas brand, pembuka-penutup, dan ciri khasmu dalam satu file. Kirim preset itu bersama video
  berikutnya: tanpa pertanyaan gaya, tanpa pratinjau, langsung jadi.
- Satu preset dipakai juga oleh Kreatorlab Motion Graphics dan Motion 3D, dan bisa diperbarui jadi versi baru. Brand
  kit lama tetap bisa dipakai. Panduan: `PRESET_KREATOR.md`.
- `BRAND_KIT.md` sekarang menjadi bagian **Identitas** di `PRESET_KREATOR.md` (satu panduan untuk semuanya).
- Nomor versi ketiga skill Kreatorlab disamakan lagi: semuanya 2.2.0 (Motion Graphics sempat rilis 2.1.0 untuk gaya horor).
- **Perbaikan di laptop baru:** cek awal sekarang juga memasang SciPy (dipakai untuk efek suara). Sebelumnya render
  penuh pertama bisa berhenti dengan pesan `No module named 'scipy'`.

## 2.0.0 — Kreatorlab Video Editor

- **Nama baru.** Skill ini dulu bernama VOYNANN AI Video Editor (versi terakhir 4.3.0). Sekarang namanya Kreatorlab
  Video Editor, dipanggil dengan `/kreatorlab-video-editor`.
- **Satu nomor versi untuk tiga produk.** Video Editor, Motion Graphics, dan Motion 3D sekarang sama-sama 2.0.0 dan
  memakai pola yang sama, jadi yang sudah paham satu langsung paham yang lain.
- **Alur yang jelas:** kirim video → cek cepat → video jadi → revisi. Cek cepat = pratinjau ±10 detik (pembuka, atau
  bagian paling khas gayanya) sebelum render penuh, lalu "Lanjut?". Dilewati kalau kamu bilang "langsung render" atau
  videonya 20 detik atau kurang. Detik yang sudah dipratinjau tidak dirender dua kali.
- **Revisi dengan riwayat.** Sebelum tiap perubahan, Claude menyimpan cadangan rencana edit. Bilang "balikin yang
  tadi" untuk kembali ke versi sebelumnya, atau sebut versi mana.
- **Brand kit satu untuk semua.** `kreatorlab-brand.json` yang sama dipakai di ketiga skill (lihat `BRAND_KIT.md`).
  Brand kit lama dari editor ini dan dari versi sebelumnya tetap bisa dipakai.
- **Dokumen dirapikan:** README singkat, `PANDUAN.md` (panduan lengkap + solusi kendala), `CREDITS.md` (pihak
  ketiga), `LICENSE.md`. Catatan versi lama yang panjang diringkas di bawah.
- **Di laptop:** alat dan model yang sudah terpasang dari versi lama (`~/.voynann`) dipakai ulang, tidak diunduh lagi.
- Mesin edit, 20 gaya, hasil render, dan pengecekan otomatis tidak berubah.

## Riwayat sebelumnya (nomor versi lama, ringkas)

- **4.3.0** — jalan mulus di laptop (Claude Code, Codex, Gemini/Antigravity): alat yang kurang dipasang otomatis tanpa admin.
- **4.2.0** — 4 gaya zoom: MARKER, GRAPHITE, INTERFACE, PRESS (kamera menyelam ke teks).
- **4.1.0** — gaya TYPESET; perbaikan cutout yang hilang sesaat.
- **4.0.0** — 5 gaya Reels: CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST; deteksi wajah YuNet; konversi HDR iPhone.
- **3.10.x** — gaya NOTED (note pack); permintaan "warna asli" benar-benar mematikan grading.
- **3.9.0** — gaya LUMEN dan POSTER + Premium Pack (objek 3D mengkilap, pill kaca, bidang warna poster).
- **3.7–3.8** — Depth Pack (teks di belakang badan, kata mengorbit kepala, doodle) dan gaya DEPTH.
- **3.5–3.6** — tiap video dirancang dari konsepnya sendiri; scene kit untuk naskah apa pun.
- **3.2–3.4** — gaya MOGRAPH MIX (+ tampilan flat) dan STORYTELLER.
- **3.0.0** — dirapikan jadi empat gaya inti: IMPACT, SYSTEM, EDITORIAL, CREATOR POP.
- **2.x** — mesin gerak kelas motion designer profesional: motion blur asli, easing, transisi per gaya.
- **1.0** — rilis pertama: 8 gaya, subtitle sinkron per kata, zoom ikut wajah, musik/SFX prosedural, 60 FPS.
