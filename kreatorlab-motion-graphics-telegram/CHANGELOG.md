# Changelog — Kreatorlab Motion Graphics

## v2.3.2

- **Lisensi diperbarui.** Sekarang berlaku untuk semua skill Kreatorlab dan menyebut dengan jelas: isi skill tidak
  boleh disalin, diringkas, atau ditulis ulang (termasuk lewat AI) untuk dijual atau dibagikan.
- Kalau ada yang meminta Claude menyalin isi skill ke skill atau produk lain, Claude menolak dengan sopan dan
  menawarkan membuatkan videonya. Membuat dan merevisi videomu tidak berubah sama sekali.

## v2.3.1

- **Bisa dipakai di aplikasi yang internetnya lewat perantara sendiri** (aplikasi Gemini, Codex cloud, jaringan
  kantor). Di tempat seperti itu npm menolak tersambung dengan kode `SELF_SIGNED_CERT_IN_CHAIN` walau internetnya ada,
  dan pemeriksaan awal dulu menganggapnya "tidak ada internet" lalu berhenti. Sekarang pemeriksaan awal mencoba lagi
  dengan sertifikat milik tempat kerja itu sendiri, dan pemasangan Remotion, render, gambar cek, serta unduhan model
  waktu kata memakainya otomatis. Pengecekan keamanan sambungan tidak pernah dimatikan.
- **Pesan yang lebih tepat** saat tetap tidak bisa: masalah sertifikat tidak lagi disebut "tidak ada internet", dan
  untuk Codex cloud pesannya menunjukkan pengaturan akses internet agen.
- Tidak ada yang berubah untuk Claude (chat maupun Claude Code) dan komputer biasa.
- **Naskah dengan beberapa tokoh sekarang gampang ditempel ke ElevenLabs.** Ketik **tempel**: naskah dipisah per
  tokoh, satu kotak untuk tiap tokoh dengan tombol salin sendiri dan ciri suaranya. Tiga tokoh berarti tiga kali salin
  dan tiga file yang dikirim balik, berapa pun jumlah dialognya. Claude memotong tiap file per giliran bicara dan
  menyusunnya sesuai urutan naskah. Tidak perlu lagi menghapus nama tokoh atau menandai baris satu per satu.

## v2.3.0

- **Sembilan gaya baru, total 42 gaya.**
  - Lima gaya renungan untuk konten galau, motivasi, dan pengingat pelan yang gelap dengan satu sumber cahaya:
    **TEDUH**, **HENING**, **LIDI**, **TEMARAM**, **PIKTO**. Contoh: "Tempat Cerita", "Menunda", "Lingkaran",
    "Anak Pertama", "Kecepatan Sendiri".
  - Empat gaya horor: **LAWAS** (boneka kertas kampung tempo dulu, bisa bergaya rekaman kaset), **SUAR** (jalan malam
    dan sorot lampu), **LILIN** (clay kampung), **JELAGA** (ruangan kusam, peringatan ke semua HP). Contoh:
    "Jarik Simbah", "Lampu di Belakang", "Sumur Belakang", "Jangan Ada Nyala".
- **Formula naskah baru RENUNGAN** (20–40 detik, satu gagasan, ditutup satu kalimat tanpa pertanyaan).
- **Lapisan grading bersama** untuk gaya gelap (rona, hitam yang terangkat, vinyet, grain, kolam cahaya), dan aturan
  bahwa tiap adegan harus punya sumber cahaya yang terlihat.
- **Landscape 16:9** tersedia untuk kesembilan gaya baru.
- **Tempat mengikuti naskah.** Latar bawaan tiap gaya hanya contoh: tiap gaya baru punya pembangun tempat (ruang
  kosong, jendela, pintu, panggung, dasar diorama, dan lainnya) supaya tiap cerita digambar di tempat yang disebut
  naskahnya, bukan dipaksa ke latar yang sudah ada.
- **Musik sendiri untuk kesembilan gaya baru.** Lima gaya renungan juga punya lima efek suara khas masing-masing di
  atas set PENDAR; keempat gaya horor punya lima efek khas masing-masing di atas set PELITA (LAWAS, LILIN) atau SENYAP (SUAR, JELAGA).
- **Tempat baru untuk LAWAS dan SUAR:** bilik yang bisa diisi sendiri (dinding tembok, gebyok, atau anyaman bambu),
  jendela kayu, dipan, jalan kampung; ruang gelap berlampu satu, gang, dan gubuk pinggir jalan.
- **Tempat dan properti dari cerita bersambung** (bagian 2 dan 3 keempat seri horor) kini ada di kit: kamar tidur,
  makam di belakang rumah, warung malam, tikungan, kota, dapur dengan gentong, sumur pagi dan senja, kamar dengan pintu
  renggang, jalan dan teras saat subuh, serta properti seperti paket, patok kilometer, kendi, jejak basah, ponsel, dan
  korek api. Kartu penutup bisa bertuliskan TAMAT, dan kamera punya dorongan berkecepatan tetap supaya gambar tidak
  membeku di ujung adegan.
- Perbaikan: efek suara dan musik gaya horor serta PENDAR tidak termuat bila nama folder proyek mengandung spasi.
- Nomor versi skill ini 2.3.0 (Kreatorlab Video Editor dan Motion 3D masih 2.2.0).

## v2.2.0

- **Gaya baru PENDAR, total 33 gaya.** Untuk cerita hubungan, keluarga, dan perasaan yang dibawakan pelan: tokoh lidi
  yang berpendar di malam gelap, teks serif di atas dengan satu frasa kunci berwarna oranye, balon ucap, kamera yang
  mendekat pelan tanpa henti, dan adegan yang melebur satu ke berikutnya. Warnanya menghangat saat pintu atau lampu
  menyala. Punya musik piano malam dan 16 efek suara sendiri. Contoh: "Bahasa Sayang Ayah".
- **VO dan naskah yang sudah dikirim tidak diminta ulang.** Keduanya langsung disimpan di folder proyek, jadi Claude
  tidak bertanya lagi setiap selesai satu langkah. Kirim VO tanpa naskah? Claude cukup minta teks naskahnya sekali
  (supaya subtitle pas), tidak menanyakan topik atau ide.
- **ElevenLabs langsung dari Claude.** Sambungkan akun ElevenLabs sekali lewat menu konektor Claude (cukup login,
  tanpa kunci API; di Codex/Antigravity pakai kunci API), lalu suara dibuat langsung tanpa salin-tempel: Claude memilihkan suara, menyebut perkiraan kredit, dan
  baru membuat setelah kamu setuju. Belum mau disambungkan? Teks siap tempel, rekam sendiri, dan kirim file tetap ada.
- **Banyak tokoh, banyak suara.** Naskah dengan dialog menulis ciri suara tiap tokoh (`SUARA: Pak Darsa = …`); tiap
  tokoh dibuatkan suaranya sendiri dalam satu file. Potongan suara per tokoh yang diberi nomor (`01-narator`,
  `02-pak-darsa`, …) juga diterima: disambung otomatis, hening dipotong, keras-pelan disamakan.
- Label nama tokoh, judul, dan baris `[BERSAMBUNG]` tidak lagi ikut masuk teks pencocok suara, jadi subtitle dialog
  lebih pas.
- Suara narator dan tokoh tetap bisa disimpan di Preset Kreator untuk episode berikutnya.
- **Preset Kreator: gaya kontenmu tersimpan, video berikutnya sekali jadi.** Ketik **simpan preset** setelah video yang kamu
  suka, dan Claude membuatkan satu file berisi gaya, warna, cara menulis naskah, pembuka-penutup, suara, dan 1–3 ciri
  khas yang selalu muncul. Kirim preset itu bersama VO + naskah berikutnya: gayanya terkunci dan videonya langsung
  dibuat. Mulai dari ide? Naskahnya ditulis dengan gaya bicaramu, lalu langsung ke suara tanpa cek gambar.
- **Bisa dibuat dari konten lamamu:** kirim 3–5 screenshot atau video yang sudah tayang, Claude mencari gaya yang
  paling dekat, menunjukkan gambar pembukanya, lalu menyimpan kartunya setelah kamu setuju.
- **Preset ikut berkembang:** revisi soal selera bisa disimpan jadi versi baru (v2, v3, …). Satu preset dipakai juga
  oleh Kreatorlab Video Editor dan Motion 3D. Brand kit lama tetap terbaca. Panduan: `PRESET_KREATOR.md`.
- `BRAND_KIT.md` sekarang menjadi bagian **Identitas** di `PRESET_KREATOR.md` (satu panduan untuk semuanya).
- Nomor versi ketiga skill Kreatorlab disamakan lagi: semuanya 2.2.0.

## v2.1.0

- **3 gaya horor baru, total 32 gaya.** Khusus cerita horor bersambung (Bagian 1 dari 3, kartu "Bersambung" di akhir):
  - **SENYAP**: horor kota yang dingin dan pelan. Siluet hitam tanpa wajah, cahaya bulan, lampu yang mati satu per satu,
    pantulan kaca yang tidak sesuai kenyataan.
  - **PELITA**: horor kampung dalam cahaya pelita. Bayangan raksasa di dinding, api yang tiba-tiba diam, rumah panggung,
    pantangan dari Nenek.
  - **MERINDING**: horor remaja versi kartun dengan HP. Grup chat kos atau asrama, pesan yang seharusnya tidak ada,
    "sedang mengetik…" tengah malam. Aplikasi chatnya rancangan sendiri, bukan tiruan aplikasi asli.
- Tiap gaya horor punya musik dan efek suara sendiri: dengung gelap, jeda hening yang disengaja, detak jantung, ketukan
  pintu, getar HP, jangkrik kampung. Semuanya dibuat sendiri, tanpa sampel pihak lain.
- **Naskah horor:** rumus HOROR dengan tempo lambat (±1,7 kata per detik) dan akhir `[BERSAMBUNG]` berisi judul bagian
  berikutnya. Tokoh dan tempat selalu karangan sendiri, ada label "cerita fiksi", tanpa adegan sadis.
- Semua gaya horor juga bisa dibuat landscape 16:9.


- **Nama baru: Kreatorlab Motion Graphics** (dulu bernama VOYNANN MOGRAPH). Perintahnya sekarang `/kreatorlab-motion-graphics`. Gaya, mesin render, dan kualitas videonya tetap sama.
- **Dua cara mulai.** Baru punya ide? Ketik idenya saja: Claude menulis naskahnya, menunjukkan cek gambar pembuka, lalu membantu urusan suara. Sudah punya VO + naskah? Tetap seperti dulu: lampirkan, ketik perintahnya, dan videonya langsung dibuat tanpa ditanya-tanya.
- **Penulis naskah sekarang di dalam skill ini.** Skill naskah yang dulu terpisah sudah dilebur: draf langsung jadi, mengubahnya cukup dengan membalas angka (lebih pendek, lebih lucu, ganti kalimat pembuka, dan lainnya), fakta dicek, dan naskah iklan hanya memakai data produk darimu.
- **Cek gambar sebelum rekam suara.** Claude membangun adegan pembuka dengan gaya yang dipilih, mengeceknya sendiri, lalu menunjukkan 3 cuplikannya. Ganti gaya, warna, atau tokoh di tahap ini cepat, karena suaranya belum ada.
- **Tiga pilihan suara:** rekam sendiri pakai HP, ElevenLabs (teks siap tempel lengkap dengan aba-aba ekspresi, atau langsung dibuatkan kalau chat-mu tersambung ke ElevenLabs), atau kirim file suara yang sudah ada. Selalu satu kali rekam untuk seluruh naskah.
- **Revisi dengan riwayat.** Sebelum tiap perubahan, proyekmu disimpan dulu. Bilang "balikin yang tadi" dan versi sebelumnya kembali. Revisi hanya mengubah yang kamu minta, dan suaramu tidak pernah diubah tanpa diminta.
- **Video iklan dan promo:** pilihan gayanya disamakan dengan naskah iklan: TAJUK untuk penawaran, harga, atau bukti; CHAT (atau TERMINAL) untuk aplikasi di HP; LANTANG untuk klaim yang singkat dan tegas.
- **Dokumen lebih rapi:** README.md (ringkas), PANDUAN.md (panduan lengkap, menggantikan START_HERE.md), CREDITS.md (pustaka, font, dan data pihak ketiga), serta LICENSE.md dan BRAND_KIT.md yang sama untuk ketiga skill Kreatorlab.
- **Untuk pemakai versi lama:** alat dan model yang sudah terunduh di `~/.voynann` dipakai ulang (tidak diunduh lagi), dan brand kit lama `voynann-brand.json` tetap terbaca.
- Edisi tanpa internet sekarang bernama `kreatorlab-motion-graphics-v2.0.0-offline.zip`.

## Riwayat v1.x (ringkas)

- **v1.19** — 5 gaya baru (ORBIT, TAJUK, CUAN, KONGLO, BATIN), total 29 gaya; tokoh bisa diganti; gerak kelas motion designer profesional.
- **v1.18** — diuji di Codex, Antigravity, dan Claude; mesin render offline opsional; cek sinkron lebih akurat.
- **v1.17** — Node.js, FFmpeg, dan Python dipasang otomatis tanpa hak admin kalau belum ada.
- **v1.16** — lapisan HALUS (gambar tidak pernah diam); efek suara tidak pernah lebih keras dari VO; jalan mulus di agent lain.
- **v1.15** — TUBUH, CHAT, ANGKA, PAPAN (24 gaya). **v1.14** — SEMESTA. **v1.12–1.13** — BABAD dengan kostum sesuai zaman.
- **v1.11** — landscape 16:9 di semua gaya.
- **v1.10** — MABAR. **v1.9** — LEMPUNG, KASET, PIKSEL, TITIK; render jauh lebih cepat di chat; cek sinkron otomatis tiap render.
- **v1.9.1** — Claude bicara ke pembeli dengan bahasa biasa; detail teknis masuk file catatan produksi.
- **v1.6–1.8** — gaya bernama pertama: ARSIP, BLUEPRINT, SKETSA, HIKAYAT, GEOMETRIK, TERMINAL, LANTANG, FLATLIFE, CAIR, PETA, KLIPING.
- **v1.5** — jalan langsung di chat Claude tanpa install; render bertahap yang bisa dilanjutkan; cek jaringan di detik pertama.
- **v1.4** — subtitle sinkron per kata, library komponen siap pakai, brand kit.
- **v1.3** — zero-prompt (cukup VO + naskah) dan Sound Department otomatis.
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠