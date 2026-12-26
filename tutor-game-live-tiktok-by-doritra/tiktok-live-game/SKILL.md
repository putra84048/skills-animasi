---
name: tiktok-live-game
description: Bikin game live TikTok interaktif dari nol sampai live — penonton komentar jadi karakter, hakim AI atau voice over, gift mengubah dunia, acara, jenjang. Gunakan saat user meminta game live TikTok, live interaktif, NPC live, hakim AI live, atau tutor membuatnya.
---

# Game Live TikTok — dari nol sampai live (by Doritra, FINAL)

Pengalaman nyata membangun Kebon Duren (hakim AI) dan KRL Live
(voice over penumpang). Ikuti urutan ini. Jangan lompat ke kode
sebelum konsep dan preview disetujui user. Dokumen pendamping ada
di paket tutor: docs/MODEL-DAN-KARAKTER.md,
docs/LOGIC-ANTREAN-DAN-LIVE.md, docs/HAKIM-DAN-KOMENTAR.md,
docs/GIFT-DAN-VIEWER-WISHES.md, docs/VOICE-OVER.md,
docs/SFX-DAN-LAGU.md, docs/UJI-DAN-LIVE.md,
docs/KEAMANAN-DAN-LISENSI.md.

## 1. Konsep: jadi sesuatu di suatu tempat
Tren yang bekerja: penonton mau jadi sesuatu di suatu tempat dan
namanya disebut. Format: [jadi X] di [tempat Y], dinilai/disorot
[karakter], naik jenjang, gift mengubah nasib terlihat.
Contoh terbukti: jadi warga kebun durian dinilai satpam; jadi
penumpang gerbong KRL disorot kamera, komentarnya dibacakan.
Aturan: tema relatable kehidupan Indonesia, tanpa crypto, tanpa
meniru/mengkloning orang nyata, tanpa menghina penonton.
Presentasikan ide dulu, user memilih, baru bangun.

## 2. Mekanik kecanduan (wajib)
- Identitas persisten: nama, avatar, jenjang, rekor antar live.
- Tangga jenjang terlihat + syarat naik berikutnya. Jenjang tidak
  pernah membeli vonis/hasil.
- Hasil tidak pasti; nama disebut (share/follow/gift/naik jenjang);
  acara berikutnya diumumkan; papan peringkat dan top giver.

## 3. Pilih otak game
A. Hakim AI (LLM): nilai IDE penonton, bukan orangnya. Tiga lane:
   A vonis penuh hanya untuk ide/peran/niat, B sapaan respon cepat
   in-character tanpa kartu/counter, C meta/chat penonton jawaban
   singkat atau abaikan sopan. Distribusi lunak ~40/35/25 bukan
   kuota. Punchline dari komentar. Mood hanya bumbu penyampaian.
   Bahasa sopan (live pernah kena pembatasan Harassment 10 menit).
   Orang sama jangan dihukum berulang untuk ide sama; pemain lama
   mempertahankan status. Tanpa fallback template saat model lambat,
   tanpa nama model/provider di layar. API key user lewat secure
   entry/vault, jangan pernah minta key ditempel di chat.
B. Tanpa LLM: komentar dibacakan voice over verbatim, kamera depan
   pembicara, klasifikasi isi untuk memilih karakter/suara.
   Lebih murah dan stabil.

## 4. Visual: preview dulu, prototype adalah basis produksi
- Stack: halaman web Link source TikTok LIVE Studio 1080×1920.
  3D block Three.js, karakter/tempat dari BoxGeometry + tekstur
  canvas, tanpa file model eksternal. Bukan Roblox Studio/Unity
  kecuali user eksplisit meminta.
- Gaya target CUBETOWN/Roblox: karakter rounded chunky, wajah besar
  ekspresif, warna saturated, cahaya lembut, UI bold bersih.
- Karakter beda-beda nyata: tipe badan (kurus/gemuk/berotot/mungil/
  jangkung/anak/lansia), arketipe wajah tidak berulang dalam satu
  ruangan (bentuk kepala, jarak/ukuran mata, alis, hidung, mulut,
  rahang, warna kulit, ekspresi dasar bertahan saat netral),
  outfit dari katalog besar (kaos meme/politik/band, streetwear,
  batik, seragam profesi yang langsung dikenali). Variasi kecil
  tidak terasa beda; bedanya harus terlihat dari jauh.
- Tempat autentik dari foto asli user (gerbong, warung, pos ronda):
  detail penanda tempat diambil dari foto, bukan karangan/generate.
  Pakai foto/video/screenshot/audio asli user sebagai referensi,
  jangan substitusi generate.
- Dunia tidak pernah diam: karakter bekerja/bergerak (napas, goyang,
  kedip, gestur), antrean terlihat bernama (cap +N), kamera
  close-up depan pembicara bergantian shot lebar terjadwal.
  Kamera terkunci satu titik = penonton bosan.
- Spotlight hasil minimal ~2,5 detik, tidak dilompati antrean.
  Banner gift terbaca, tidak menutup nama tempat/wajah. Counter
  kecil ringkas di safe area TikTok. Tanpa placeholder ?/Q.
  Tanpa daftar gift, label AI, atau feed komentar di panggung.
- DILARANG membangun ulang visual prototype yang disetujui jadi
  versi datar. Sambungkan backend/voice/konektor/gift ke panggung
  prototype; buktikan screenshot berdampingan prototype vs staging.

## 5. Logic anti-macet (wajib, ini pembunuh live nomor satu)
- Presentasi FIFO ketat; suara pembicara selesai sebelum
  hakim/gift/NPC menyela. Pengecualian gift prioritas (Rose):
  menyela <2 detik, yang terinterupsi kembali ke depan antrean,
  kredit prioritas maks 1 dan sekali pakai.
- No-click: Link LIVE Studio tidak bisa diklik. Audio ditolak/
  gagal/macet → lanjut teks dan antrean, jangan menunggu klik.
  SFX saat AudioContext suspended didrop, bukan ditumpuk lalu
  meledak bersamaan saat audio terbuka.
- Expiry + watchdog tiap tahap (vonis tak datang, animasi outcome,
  audio macet, event acara): batas waktu lalu lepas antrean.
  Vonis final yang datang saat kapasitas penuh tidak boleh hilang:
  simpan slotnya, tampil tepat sekali saat slot kosong.
- WebSocket heartbeat + reconnect backoff; dedupe ID benar setelah
  reconnect (pending tidak ditolak snapshot, counter tidak dobel).
- Broadcast bounded: antrean kirim per klien + timeout, klien
  lambat diputus, tidak membekukan ingest/stats/deliver.
- Tepat satu event terminal per ID (hasil ATAU error, tidak dua).
  Exception saat deliver wajib menghasilkan event terminal.
- TTS/judge timeout keras + circuit breaker; gagal → lewati/text
  only, antrean lanjut. Pre-render 2 komentar terdepan.
- Health jujur (heartbeat + antrean, 503 bila basi). Task inti
  disupervisi, mati tidak diam-diam.
- Konektor fail-closed: hanya jendela waktu eksplisit persetujuan
  user, mati otomatis sesudahnya. Tanpa penonton karangan saat
  antrean kosong; idle murni. Tanpa simulator menyamar live.
- Sanitasi nama penonton (@, kurung, emoji, panjang) sebelum
  validator/model. Batasi satu user mengisi seluruh antrean.

## 6. Gift dan acara
- Maks 4–6 gift. Tiap gift output visual + suara + dampak BEDA
  total. Gift yang akhirnya sama-sama diomelin/dihukum itu sia-sia,
  buang. Hukuman hanya untuk pelanggaran aturan, maks 1x per
  pengirim per sesi, kartun/avatar saja.
- Gift tidak membeli vonis. Gift tak dikenal: banner terima kasih
  saja, tanpa nearest-tier memaksa.
- Menu gift lewat Viewer Wishes (nama gift TikTok, label efek
  custom) dan LIVE Goal (maks 3, efek di judul) yang diset user
  di LIVE Studio, bukan di panggung. Verifikasi batas menu dari
  UI live user, jangan mengarang cap dari catatan lama.
- Acara bergiliran ~5 menit bila pemain cukup; kamera masuk dunia.
  Share/follow disebut nama, antre, tidak memotong vonis.

## 7. Voice
- Benchmark dulu di server tujuan: RAM puncak, load, generate
  pendek/panjang; pisahkan gagal load vs lambat. GPU sewaan yang
  harus nyala selama live itu boros; utamakan model CPU ringan
  yang enak bahasa Indonesia. Model berbobot ~5 GB tidak jalan
  di VPS RAM ~1,2 GiB (OOM).
- Sampel 5–10 dulu untuk telinga user; jangan massal sebelum cocok.
  Agent tidak bisa mendengar; pitch tidak membuktikan gender.
  Gender karakter = gender voice, selalu.
- Satu suara terkunci per karakter, tidak berganti diam-diam, dan
  cast game baru harus beda total dari game user sebelumnya.
  Persona swap total lebih efektif daripada mengulang deskripsi.
  Kloning suara sering memfemininkan referensi laki-laki; desain
  satu-satu dengan validasi telinga lebih terbukti. Jangan kloning
  orang nyata tanpa izin. Pitch-shift bukan logat dan terdengar robot.
- Dialog tetap (teguran/pengumuman/NPC) direkam duluan jadi file;
  identitas suara contoh belum tentu sama dengan rekaman massal —
  sampel rekaman baru wajib persetujuan telinga lagi.
- Komentar dibaca verbatim; kata asing ditulis fonetik di input TTS
  (Commuter Line → Komuter Lain), teks tampilan tetap asli.
- Suara tamu selesai sebelum hakim; teguran+bentakan diputar sampai
  event ended, tidak kepotong timer; BGM ducking, SFX di bawah suara.

## 8. SFX dan lagu
- Tiap momen penting punya SFX; peta SFX ke animasi/momen tertulis.
- BGM loop crossfade + ducking saat bicara, tanpa UI musik.
  Suara tempat asli dari user (mis. bel stasiun) dipakai apa adanya,
  jangan ganti sintetis yang tidak mirip.
- Lisensi: hanya aset CC0/sintesis sendiri/berlisensi jelas yang
  boleh dibagikan ulang. Paket berbayar tidak diredistribusi;
  user meneruskan salinannya sendiri bila perlu. Atribusi bila
  lisensi mewajibkan (mis. CC BY).

## 9. Paket lengkap, bukan prompt doang
Handoff berisi spesifikasi, blueprint modul/data/setting, script
logika referensi teruji, peta aset/SFX, acceptance tests, satu
prompt copy-paste berisi link download. Delta port, jangan timpa
kode yang sudah divergen. File maks 20 MB, pecah bila lebih.
Satu prompt final sekali kirim, urutan kirim dinyatakan jelas.

## 10. Uji dan live
- Acceptance tests dengan bukti screenshot/video render staging;
  fixture dilabel fixture. Tes unit ≠ bukti LIVE Studio PC.
- Tandai CEK semua yang belum terbukti live nyata (gift nyata,
  share/follow, audio PC, soak). Jangan klaim siap live penuh
  sebelum soak 30–60 menit terawasi lulus.
- Live pendek dulu; pantau distribusi, antrean, counter, banner.
  Jangan ubah judge/voice di tengah live. Jangan preview test loop
  berulang membakar rate limit; nilai dari live.
- LIVE Studio portrait, Link suara menyala Always keep active,
  FPS 30; reload/ganti URL setelah deploy. AI disclosure toggle
  TikTok. Setelah live, konektor dimatikan lagi.

## 11. Keamanan
Secret hanya lewat secure entry/vault; tidak di chat, file biasa,
repo, zip, atau log. Scan paket sebelum dibagikan. Jangan sertakan
data pribadi user, token, .env, bobot model berlisensi, atau aset
berbayar dalam paket berbagi.
