# Kreatorlab Motion 3D v2.4.5

Skill Claude untuk bikin **video animasi 3D sinematik** dari ide atau dari voice-over-mu. Kamu cukup cerita; Claude
yang menulis naskah, memilih gaya, membangun dunianya, lalu merender video **vertikal 9:16 (1080×1920, 60 fps)**.
Mau buat YouTube? Bilang "versi landscape 16:9". Ada 29 gaya, dari film cerita 3D, komik pop, buku cerita kertas,
dokumenter sejarah siluet, tempat bersejarah yang dibelah, perbandingan ukuran, sampai benda yang membongkar dirinya sendiri.

Dulu bernama VOYNANN Motion.

## Pasang

1. Pilih tempatnya: **langsung di chat Claude** (HP atau browser, **mode HP**: tanpa laptop, hasilnya sama, rendernya
   jauh lebih lama, dari belasan menit sampai beberapa jam tergantung gaya, dan Claude menyebut perkiraannya setelah
   bagian pertama; nyalakan eksekusi kode dan akses jaringan, *Package managers only* pun cukup), atau
   **Claude Code** di komputermu (tab *Code* di aplikasi desktop Claude, atau terminal; paling cepat). Caranya ada di
   PANDUAN.md bagian 3.
2. Upload file ZIP skill ini di Claude → **Customize → Skills → + → Upload a skill**, atau salin folder
   `kreatorlab-motion-3d` ke `~/.claude/skills/`.
3. Ketik `/kreatorlab-motion-3d` di chat Claude atau di Claude Code. Alat yang dibutuhkan dipasang otomatis kalau belum ada.

## Cara pakai: dua cara mulai

**Punya ide saja?** Tulis idenya. Claude langsung kasih draf naskah + menu angka untuk mengubahnya → kamu lihat beberapa
gambar adegan pembukanya dulu → rekam suaranya (sendiri, ElevenLabs, atau suara sementara) → video jadi.

**Sudah punya voice-over (MP3/WAV)?** Kirim saja bersama permintaanmu. Video langsung dibuat sampai jadi, tanpa
tanya-jawab.

Setelah video jadi, minta perubahan dengan bahasa biasa. Nggak cocok? Bilang **"balikin yang tadi"**.

**Gayamu, konsisten terus.** Suka hasilnya? Ketik **simpan preset**: kamu dapat **Preset Kreator**. Taruh preset itu di
folder kerjamu, dan video berikutnya langsung jadi dengan gaya, tokoh, pembuka-penutup, dan ciri khas yang sama,
tanpa cek gambar lagi.

## Contoh kalimat

```
/kreatorlab-motion-3d Bikin video tentang kenapa kucing suka tidur di kardus.
/kreatorlab-motion-3d Kasih ide konten sejarah dong.
/kreatorlab-motion-3d Buatkan video CINÉSTORY 3D dari VO ini: /Users/kamu/Downloads/vo.mp3
/kreatorlab-motion-3d Buatkan video TIPIKAL tentang tipe-tipe orang di kondangan.
/kreatorlab-motion-3d Buatkan video BONGKAR setrika, isinya ada berapa part?
/kreatorlab-motion-3d Buatkan video SKALA: seberapa besar paus biru dibanding bus?
/kreatorlab-motion-3d Buatkan video ULIK: rice cooker kok tahu nasinya sudah matang?
/kreatorlab-motion-3d Buatkan video INFRASTRUKTUR: bendungan kok bentuknya melengkung?
/kreatorlab-motion-3d Buatkan video RANCANG: kalau kamu mau bikin kolam ikan di atap rumah.
/kreatorlab-motion-3d Buatkan video PUSAKA: Benteng Rotterdam di Makassar, kenapa denahnya seperti penyu?
/kreatorlab-motion-3d Buatkan video LIDI: tukang parkir yang selalu muncul pas kita mau pergi.
/kreatorlab-motion-3d Buatkan video RINTIS: usaha fotokopi dekat kampus, balik modalnya berapa bulan?
/kreatorlab-motion-3d Buatkan video TARKAM: MU vs 11 galon air.
```

## Persyaratan singkat

- Paket Claude berbayar dengan akses Claude Code (Max lebih lega untuk video panjang).
- Paling enak di **Mac chip Apple (M1 ke atas)** atau PC dengan kartu grafis. Tanpa GPU tetap jalan, tapi jauh lebih lambat.
- Internet dan ±5 GB ruang kosong untuk proyek pertama (±1,2 GB per proyek).

## Baca juga

- **PANDUAN.md** — panduan lengkap: pemasangan, semua gaya, contoh kalimat, revisi, dan "Kalau ada masalah".
- **PRESET_KREATOR.md** — simpan preset kontenmu (termasuk nama channel, warna, dan logo) supaya setiap video konsisten
  dan sekali jadi.
- **LICENSE.md** dan **CREDITS.md** — lisensi pemakaian dan pihak ketiga. **CHANGELOG.md** — apa yang baru.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠