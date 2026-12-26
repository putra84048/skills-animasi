# Tahapan kerja rinci — Sulap Motion

Langkah 0–7 lengkap: jenis, style brief, bedah referensi per frame, rundown, starter per gaya, cek visual snap, penyerahan satu index.html file://, ekspor MP4, audio.

0. **Tentukan jenisnya** (tabel "Ruang lingkup" di dokumen utama). Explainer → buka
   `references/explainer.md` dan jalankan "Langkah nol" di sana: SATU pertanyaan yang memuat gaya
   (90 pilihan + rekomendasi), rasio, durasi, audio, plus batas durasi. Jenis lain → lanjutkan;
   tanyakan hanya hal yang benar-benar tidak bisa disimpulkan dari brief (rasio, durasi, pakai
   musik/VO atau tidak), dalam satu pertanyaan.
0b. **Susun style brief** (Hukum #3) dan perlihatkan bersama rundown. Kode tidak disentuh sebelum
   style brief disetujui.
1. **Pelajari referensi & sumber brand.** Video referensi di folder atau lampiran dibedah per frame
   (`fps=` + `tile=`, tabel ffmpeg di `detail/aset-dan-audio.md`); bila videonya tidak bisa dibuka, minta screenshot di detik
   penting. Petakan per shot (durasi, gerakan, jenis transisi, urutan perhatian), ditambah kulitnya
   bila user meminta gayanya ditiru (Hukum #3). Warna, logo (path vektor ASLI, jangan digambar ulang), font, dan klaim
   fitur diambil dari sumber resmi PRODUK yang sedang dikerjakan — bukan dari referensi, bukan
   dari proyek lain, bukan karangan.
2. **Susun rundown dari konsep terpilih** — tabel `detik | adegan | kalimat | visual`. Jumlah dan
   jenis adegan mengikuti konsep (`references/opener-konsep.md`), bukan pola hook → fitur → fitur
   → janji → logo → CTA. Total 25–40 detik. Minta user menyetujui rundown sebelum menulis kode;
   mengubah rundown itu murah, mengubah kode itu mahal.
3. **Siapkan kerangka.** Opener/promo/bumper/typography: salin `assets/starter-opener.html`
   (stage 1920×1080, rig kamera `#world`, scene Three.js ber-state, helper timeline) lalu SEGERA
   ganti token warna, font, dan bahasa latarnya sesuai style brief — starter memang dibuat
   abu-abu. Explainer: salin starter yang sesuai gaya —
   `starter-explainer-kartun/-sketsa.html` (mode kolase: kamera
   into/settle/look/home di atas cutout/foto, say/unsay per kata, draw anotasi, push-through antar
   adegan) atau `starter-explainer.html` (aksi kontinu: dunia mengalir, hero, objek dunia, view
   peta, whip). Gaya 5–37: contoh gayanya di `assets/contoh/`; gaya resep 38–90: starter + contoh terdekat yang disebut resepnya. Keduanya dibangun dari starter yang disebut `references/gaya-dunia.md`
   (`starter-explainer-3d.html`, `-piksel.html`, `-panggung.html`, `-kanvas.html`, atau `-data.html`). Semuanya sudah autoplay + loop tanpa player. Struktur multi-file dan alasan di
   balik setiap keputusan ada di `references/architecture.md`.
4. **Bangun adegan satu demi satu** memakai resep di `references/techniques.md` (split per huruf +
   motion blur berarah, pan 3D per kata, menu transisi, mockup UI). Resep adalah perkakas, bukan
   daftar belanja: gunakan hanya yang dibutuhkan konsep.
5. **Cek secara VISUAL, bukan sekadar "kodenya jalan".** Kamu tidak bisa menonton video; yang bisa
   kamu lihat hanya FRAME. Potret 6–20 detik penting (awal tiap adegan, saat teks muncul, transisi)
   dengan `scripts/snap.mjs` (Node 22+ dan Chrome, tanpa npm; membuka `file://`, tanpa server), gabungkan menjadi lembar
   kontak, lalu nilai seperti sutradara: ada teks terpotong? saling tumpuk? teks muncul sebelum
   kamera berhenti? masih terasa slide? Perbaiki, potret ulang. JANGAN merender semua frame untuk
   mengecek — itu ribuan gambar dan bukan verifikasi; render penuh hanya untuk ekspor MP4
   (langkah 6) bila user memintanya. Tanpa Node: buka `?debug=1`, scrub manual, ambil screenshot.
6. **Serahkan dalam bentuk SATU `index.html` yang bisa diklik dua kali.** Hasil akhir tidak boleh
   bergantung pada server/Node: CSS dan JS ditulis INLINE dalam file (module lokal
   `<script type="module" src="…">` terblokir CORS saat dibuka lewat `file://`, sedangkan module
   inline tidak), library dari CDN, aset (ikon/gambar) relatif di folder yang sama. Server tanpa
   cache (`scripts/serve.py`) hanyalah alat KERJA saat mengedit, bukan syarat menonton. Tanpa
   player di layar (lihat "Pemutar"); sebutkan `?debug=1` untuk scrub. **Ekspor MP4**:
   `python3 scripts/render_mp4.py <folder-proyek>` (`--tegak` untuk 9:16 bila salinannya belum menulis
   `TEGAK=true`) merender setiap frame lewat Chrome headless,
   kemudian ffmpeg menyatukan gambar + audio (`AUDIO_PLAN`) — tanpa frame drop. Jalankan
   `--sampai 8` dulu untuk uji, render penuh setelah user setuju. Ini bukan alat cek visual (itu
   tugas snap/`?debug=1`).

7. **Audio (VO + efek suara)** — bila ElevenLabs tersambung (plugin atau API key): naskah → audio SEBELUM langkah
   3, timeline mengikuti durasi VO, lengkapi `window.AUDIO_PLAN` (`references/suara-elevenlabs.md`).
   Bila tidak tersambung / user merekam sendiri: pesan penutup berisi naskah VO lengkap dan ajakan
   mengirim rekamannya agar disinkronkan (`references/explainer.md` → "Penyerahan").
