# Tutor: Memerintahkan Muse Membuat Game Live TikTok — by Doritra

Dari awal sampai akhir. Kamu cukup Muse + (opsional) API key LLM
milikmu. Semua pelajaran di sini dibayar dari live nyata dua game:
Kebon Duren (hakim AI menilai calon warga kebun) dan KRL Live
(penumpang gerbong disorot kamera, komentar dibacakan voice over).

## Dibuat pakai apa

Halaman web biasa yang dibuka sebagai **Link source** di TikTok LIVE
Studio. Bukan Roblox Studio, bukan Unity.

- Visual 3D block: **Three.js** di browser. Karakter dan tempat
  dibangun dari kotak (BoxGeometry) + tekstur canvas, tanpa file
  model eksternal. Contoh: `contoh-kode/karakter-cubetown.js`.
- Alternatif 2D: canvas 2D, paling stabil, tapi kalah ramai.
- Suara: WebAudio (BGM + SFX) + TTS karakter (lihat `docs/VOICE-OVER.md`).
- Komentar/gift TikTok dibaca server kecil (konektor), dikirim ke
  halaman game lewat WebSocket. Halaman itulah yang tampil di live.

Kenapa web: Muse bisa membangun dan merevisinya langsung, hasilnya
tinggal ditempel sebagai Link source 1080×1920 portrait.

## Yang kamu butuhkan

1. Akun Muse.
2. Akun TikTok yang bisa LIVE + TikTok LIVE Studio di PC.
3. Opsional: API key LLM (hanya kalau game memakai hakim AI).
   Masukkan lewat secure entry yang Muse tampilkan. Jangan tempel
   key di chat, jangan simpan di file biasa, jangan commit ke repo.
4. Server kecil untuk konektor + voice (VPS CPU biasa cukup untuk
   voice ringan; GPU hanya kalau model voice-nya memang berat —
   benchmark dulu, lihat `docs/VOICE-OVER.md`).

## Langkah 1 — Konsep: jadi sesuatu di suatu tempat

Tren yang bekerja: penonton mau **jadi sesuatu di suatu tempat** dan
namanya disebut. Format: [jadi X] di [tempat Y], dinilai/disorot
[karakter], naik jenjang, gift mengubah nasib secara terlihat.

```
Buatkan 5 konsep game live TikTok: penonton jadi [sesuatu] di
[tempat], dinilai/disorot [karakter]. Tema relatable kehidupan
Indonesia, tanpa crypto, tanpa meniru orang nyata, tanpa menghina
penonton. Jangan langsung bangun, aku pilih dulu.
```

Mekanik kecanduan wajib ada sejak konsep: identitas persisten
(nama, avatar, jenjang, rekor antar live), tangga jenjang terlihat,
hasil tidak pasti, nama disebut (share/follow/gift/naik jenjang),
urusan belum selesai (acara berikutnya diumumkan), komunitas
(papan peringkat, top giver, pemain lama menyapa baru).

## Langkah 2 — Preview visual dulu, baru kode produksi

```
Buatkan artifact preview game itu: 3D block gaya CUBETOWN/Roblox
pakai Three.js (karakter rounded chunky dari kotak, wajah besar
ekspresif, warna saturated, cahaya lembut, UI bold). Dunia hidup,
antrean terlihat bernama, kamera close-up depan pembicara dan shot
lebar bergantian. Karakter beda-beda badan, wajah, dan outfit.
Tempatnya mirip aslinya, pakai foto referensi yang kukirim.
```

Nilai preview-nya, minta revisi sampai suka. **Jangan lanjut sebelum
setuju.** Preview yang disetujui adalah basis visual produksi:
agent tidak boleh menggambar ulang jadi versi datar/kosong saat
menyambungkan backend. Minta screenshot berdampingan prototype vs
staging sebagai bukti tidak ada yang hilang.

Detail model: `docs/MODEL-DAN-KARAKTER.md`.

## Langkah 3 — Mekanik dan gift

```
Tambahkan: jenjang penonton, share/follow disebut nama, acara
bergiliran tiap ~5 menit, gift maks 4-6 dan tiap gift output
visualnya beda total, gift tidak membeli hasil/vonis.
```

Gift yang outputnya sama (mis. semua berakhir diomelin satpam)
adalah gift sia-sia — buang. Detail: `docs/GIFT-DAN-VIEWER-WISHES.md`.

## Langkah 4 — Otak game: hakim AI atau voice over

Pilih satu:

- **Hakim AI (LLM):** komentar dinilai, vonis + alasan + punchline.
  Hakim menilai **ide** penonton, bukan orangnya. Tiga lane komentar
  (vonis / sapaan / meta). Tanpa fallback template saat model lambat,
  tanpa nama model di layar. Detail: `docs/HAKIM-DAN-KOMENTAR.md`.
- **Tanpa LLM:** komentar dibacakan voice over karakter, kamera
  menyorot pembicara dari depan, teks komentar dibaca **verbatim**.
  Lebih murah dan stabil; voice-nya yang harus enak.

## Langkah 5 — Voice: benchmark dan telinga dulu

Jangan langsung pasang model voice. Urutannya:

1. Benchmark di server tujuan: RAM puncak, waktu generate komentar
   pendek dan panjang, load model. Pisahkan "gagal load" dari
   "generate lambat". Model 2B berbobot ~5 GB tidak akan jalan di
   VPS RAM 1,2 GiB — itu OOM, bukan lambat.
2. Kirim **5–10 sampel** dulu untuk didengar pemilik. Jangan
   massal-generate sebelum telinga bilang cocok.
3. Gender karakter wajib sama gender voice. Pitch terukur tidak
   membuktikan gender terdengar; telinga pemilik penentunya.
4. Dialog tetap (teguran, pengumuman, NPC) direkam duluan jadi file,
   bukan disintesis dadakan saat live.
5. Kata asing ditulis fonetik di input TTS ("Commuter Line" →
   "Komuter Lain"), teks tampilan tetap asli.

Detail: `docs/VOICE-OVER.md`.

## Langkah 6 — Logic anti-macet (ini yang paling sering membunuh live)

Live game macet bukan karena visual, tapi antrean. Wajib:

- Antrean presentasi **FIFO ketat**: suara pembicara selesai dulu
  sebelum hakim/gift/NPC menyela, kecuali gift prioritas.
- **No-click:** Link source di LIVE Studio tidak bisa diklik, jadi
  audio yang ditolak browser tidak boleh menahan vonis/antrean.
  Gagal audio → lanjut teks, jangan menunggu klik selamanya.
- **Expiry + watchdog** di tiap tahap: vonis tak datang, animasi
  tak selesai, audio macet — semua punya batas waktu lalu lanjut.
- **WebSocket heartbeat + reconnect** dengan dedupe ID yang benar:
  snapshot setelah reconnect tidak boleh menolak pekerjaan pending
  atau mendobelkan counter.
- **Broadcast bounded:** satu klien lambat tidak boleh membekukan
  broadcast ke semua; antrean kirim per klien + timeout.
- **Health jujur:** endpoint health melaporkan heartbeat dan antrean
  asli, bukan selalu "ok" saat otak game mati diam-diam.
- **Konektor fail-closed:** koneksi live hanya dalam jendela waktu
  eksplisit yang disetujui pemilik, mati otomatis sesudahnya.
- Nama penonton aneh (@, kurung, emoji, sangat panjang) disanitasi
  sebelum masuk validator/model — nama seperti itu pernah membuat
  vonis mustahil sah dan membakar puluhan detik per komentar.

Detail + logika referensi teruji: `docs/LOGIC-ANTREAN-DAN-LIVE.md`,
`contoh-kode/queue_logic_reference.py`, `tests/`.

## Langkah 7 — Paket lengkap, bukan prompt doang

Setiap handoff ke agent/server lain berisi: spesifikasi, blueprint
modul dan model data, script logika referensi yang sudah diuji,
setting, peta aset/SFX, acceptance tests. Prompt saja membuat
pengerjaan lama, boros token, dan hasilnya melenceng dari prototype.

## Langkah 8 — Uji, lalu live pendek terawasi

- Acceptance tests satu-satu dengan bukti (screenshot/video dari
  panggung staging yang benar-benar dirender). Screenshot fixture
  dilabel fixture, bukan bukti LIVE Studio PC.
- Yang belum terbukti ditandai **CEK**.
- Live pertama: pendek dan terawasi (30–60 menit soak), pantau
  antrean, distribusi hasil, banner gift nyata, counter, audio PC.
- LIVE Studio: portrait 1080×1920, Link source suara menyala,
  Always keep active, FPS 30. Setelah deploy, reload/ganti URL Link
  (tab lama memegang JS lama).
- Viewer Wishes dan LIVE Goal diset pemilik di LIVE Studio, bukan
  daftar gift di panggung. AI disclosure lewat toggle TikTok.
- Jangan ubah judge/voice di tengah live; catat, perbaiki sesudahnya.

Detail: `docs/UJI-DAN-LIVE.md`, `docs/GIFT-DAN-VIEWER-WISHES.md`.

## Kesalahan yang sudah kami bayar (jangan ulangi)

- Semua komentar masuk antrean vonis, termasuk "halo" → antrean
  meledak, jawaban telat menit-menitan. Pakai tiga lane.
- Audio menunggu klik di Link yang tidak bisa diklik → panggung diam.
- Vonis yang tak datang menahan antrean selamanya (tanpa expiry).
- WebSocket mati diam tanpa heartbeat; reconnect kehilangan pending.
- Satu klien lambat membekukan broadcast semua orang.
- TTS timeout 120 detik × retry menahan worker sampai 240 detik.
- Validator menolak nama ber-@ → vonis mustahil, bakar panggilan model.
- Distribusi vonis berayun terlalu lunak lalu terlalu keras tiap fix.
- Menghina orangnya, bukan idenya → live kena pembatasan
  Harassment and Bullying 10 menit.
- Voice berganti sendiri / gender meleset / cast sama dengan game lain.
- Gift banyak tapi outputnya sama-sama diomelin.
- Visual prototype dibuang, digambar ulang datar oleh agent produksi.
- Mengklaim "lulus" dari tes unit dan screenshot fixture.
- Preview test loop berulang membakar rate limit agent lain.
- Placeholder `?` di panggung, banner menutup nama tempat,
  counter ketimpa UI TikTok (taruh di safe area, kecil dan ringkas).
