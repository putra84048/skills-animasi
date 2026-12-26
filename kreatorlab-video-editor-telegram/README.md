# Kreatorlab Video Editor v2.4.0

Edit video kamu cukup lewat chat. Upload footage, sebut gayanya, dan Claude mengerjakannya seperti editor konten
profesional: jeda dan "eh/emm" dipotong, subtitle sinkron per kata, zoom ikut wajah, motion graphic, musik dan sound
effect. Hasilnya MP4 **60 FPS** yang siap upload ke Reels, TikTok, dan Shorts.

Ada 36 gaya edit, dari IMPACT (energik, buat iklan) sampai CALM (tenang, buat refleksi), termasuk 6 gaya khusus klip
podcast (RENUNG, TINTA, PIJAR, KUPAS, KENANG, SAYUP) dan 10 gaya bertema yang mengubah seluruh video jadi satu dunia:
MISI (game RPG), BERKAS (berkas kasus), SURAU (serambi masjid saat senja), GULIR (feed hitam-putih), BIDIK (handycam
90-an), TEMPEL (zine guntingan), LIPUTAN (dokumenter), MANIS (pastel), UBIN (papan bento), dan GORES (satu garis kapur).
Ada juga efek kamera untuk semua gaya: dolly zoom dan kepala yang keluar dari bingkai. Daftar lengkapnya ada di
[PANDUAN.md](PANDUAN.md).

Dulu bernama VOYNANN AI Video Editor.

## Pasang

1. Di Claude, buka pengaturan **Skills**, lalu unggah `kreatorlab-video-editor-v2.4.0.zip`.
2. Pastikan **code execution** (pembuatan file) aktif.
3. Buka chat baru, upload video, lalu tulis permintaanmu.

Pakai di laptop (Claude Code, Codex, Gemini/Antigravity)? Alat yang belum ada dipasang otomatis setelah Claude minta
izin sekali. Kamu tidak perlu mengetik perintah apa pun.

## Alurnya

1. **Kirim video** (dan sebut gayanya kalau sudah tahu). Belum tahu? Claude menanyakannya sekali.
2. **Cek cepat.** Claude mengirim pratinjau ±10 detik dulu. Cocok? Balas "lanjut".
3. **Video jadi.** Claude merender video penuh dan mengirim MP4-nya.
4. **Revisi.** Sebut detik dan maunya. Kurang suka hasil revisinya? Bilang "balikin yang tadi".

Mau langsung jadi tanpa pratinjau? Bilang "langsung render". Video 20 detik atau kurang langsung dirender.

**Gayamu, konsisten terus.** Suka hasilnya? Ketik **simpan preset**: kamu dapat **Preset Kreator**. Kirim preset itu bersama
video berikutnya, dan videonya langsung diedit dengan gaya dan setelan yang sama, tanpa ditanya gaya dan tanpa
pratinjau. Lihat [PRESET_KREATOR.md](PRESET_KREATOR.md).

## Contoh kalimat

- "Edit video ini pakai gaya IMPACT buat iklan Reels."
- "Potong jedanya, kasih subtitle, zoom di bagian penting."
- "Pakai MOGRAPH MIX, selingi sama animasi biar nggak muka terus."
- "Ini potongan podcast, edit pakai gaya RENUNG."
- "Gaya terserah, yang penting rapi."
- "Ini video testimoni, jangan ubah warna dan kontrasnya."
- "Ini brand kit aku, edit video ini pakai itu." (kirim `kreatorlab-brand.json`)
- "Di detik 5 animasinya kecepetan, perlambat ya."
- "Balikin yang tadi, yang sebelumnya lebih bagus."

## Yang dibutuhkan

- Paket Claude yang bisa memakai Skills dan code execution.
- Internet untuk unduhan pertama (model subtitle ±860 MB dan mesin render). Kalau diblokir, kirim teks naskahnya.
- Video dengan suara orang yang jelas. Paling nyaman dipakai di laptop/desktop.

## Baca juga

- [PANDUAN.md](PANDUAN.md): 36 gaya, semua contoh kalimat, pengaturan, batasan, dan solusi kalau ada kendala.
- [PRESET_KREATOR.md](PRESET_KREATOR.md): simpan preset kontenmu (termasuk brand kit) supaya setiap video konsisten dan sekali jadi.
- [LICENSE.md](LICENSE.md) dan [CREDITS.md](CREDITS.md): lisensi dan pihak ketiga.
- [CHANGELOG.md](CHANGELOG.md): yang baru di versi ini.

Bukan footage, tapi ide atau voice-over yang mau dijadikan video animasi? Itu tugas **Kreatorlab Motion Graphics**
(explainer 2D) atau **Kreatorlab Motion 3D** (video 3D sinematik).
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠