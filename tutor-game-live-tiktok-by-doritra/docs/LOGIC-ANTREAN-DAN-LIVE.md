# Logic Antrean dan Anti-Macet Live

Live game mati karena antrean, bukan visual. Semua aturan di sini
dari macet nyata di live. Logika referensi teruji:
`contoh-kode/queue_logic_reference.py` + `tests/test_queue_logic.py`.

## Alur data
Konektor TikTok (server) → klasifikasi lane → antrean kerja
(judge/TTS, paralel terbatas) → event terminal → broadcast
WebSocket → panggung (antrean presentasi FIFO) → spotlight/suara.
Panggung juga mengirim heartbeat; server memantau kesehatan.

## Antrean presentasi
- FIFO ketat: satu pembicara selesai (audio event `ended`) sebelum
  berikutnya. Timer perkiraan durasi tidak boleh memotong suara.
- Pengecualian tunggal: gift prioritas menyela <2 detik; yang
  terinterupsi kembali ke depan dan diulang utuh; kredit prioritas
  maks 1 per pengirim, sekali pakai.
- Spotlight hasil minimal ~2,5 detik walau antrean ramai.
- Kapasitas visual dibatasi (mis. 12 kartu/antrean tampil +N), tapi
  vonis final yang datang saat penuh **tidak boleh hilang**: simpan
  slot finalnya, tampil tepat sekali saat slot kosong, counter naik
  sekali, tidak dobel saat snapshot/reconnect.
- Expiry: item yang vonisnya tak datang melewati batas (mis. 45
  detik) dilepas tercatat, antrean lanjut. Expiry tidak boleh
  dimatikan khusus mode pipeline.
- Watchdog outcome: animasi gerbang/terbang/duduk punya batas waktu;
  bergantung rAF saja berbahaya (FPS rendah/rAF berhenti = kunci mati).

## No-click audio (penyebab macet paling licik)
Link source LIVE Studio tidak bisa diklik dan tidak ada menu
Interact di sebagian setup. Browser embedded menolak autoplay audio
sebelum gesture. Maka:
- Audio ditolak/gagal/macet → vonis dan antrean lanjut sebagai teks
  setelah timeout pendek. Jangan menunggu klik, jangan menunggu
  frame kamera yang tak muncul, jangan menunggu audio hakim tanpa batas.
- SFX yang dijadwalkan saat AudioContext suspended didrop, bukan
  ditumpuk lalu burst bersamaan saat audio terbuka. BGM retry sendiri.
- Race audio telat vs fallback teks: yang menang satu, yang lain
  dibatalkan; callback selesai yang throw tidak boleh mengunci antrean.
- Buktikan dengan tes no-click: autoplay diblokir, N pekerjaan audio
  habis antreannya, panggung melepas ke pemohon berikutnya.

## Judge/TTS worker
- Paralel terbatas (mis. 4 worker), orang yang sama sekuensial.
- Timeout keras per panggilan + batas wall total; yang belum mulai
  melewati batas = skip tercatat. Satu retry untuk output
  kosong/invalid, model sama, keputusan+punchline dipertahankan.
- TTS: timeout pendek (belasan detik, bukan 120), tanpa retry
  timeout, circuit breaker (2 timeout → text-only semenit).
  Pre-render 2 komentar terdepan antrean. Generate suara tamu hanya
  setelah tahu diterima/dibutuhkan, bukan untuk semua komentar.
- Tepat satu event terminal per ID. Exception saat deliver wajib
  tetap mengirim terminal (error), bukan kartu pending menggantung.
- Sanitasi nama (@, kurung, emoji, 200 karakter) sebelum validator:
  nama aneh tidak boleh membuat vonis mustahil sah.
- Satu user tidak boleh mengisi seluruh antrean; cap per user.
  Like/join tidak dibroadcast satu-satu; handler event konektor
  dibatasi dan berurutan. Antrean gift dibatasi, bukan prioritas absolut.

## WebSocket dan broadcast
- Heartbeat dua arah; koneksi half-open terdeteksi dan reconnect
  dengan backoff. Setelah reconnect, snapshot direkonsiliasi:
  pekerjaan pending/ready tidak ditolak dedupe, terminal lama tidak
  diputar ulang, counter tidak dobel, presentasi ready yang sedang
  jalan tidak dibunuh snapshot.
- Broadcast: antrean kirim bounded per klien + timeout kirim;
  klien lambat diputus. Broadcast serial tanpa timeout membuat satu
  klien LIVE Studio lambat membekukan ingest, stats, dan deliver.
  Urutan event per ID dijaga (pending sebelum final).
- Restart backend saat pending: pemulihan ≤25 detik, tanpa dobel,
  diuji dengan pengamat PC, bukan hanya unit test.

## Health, supervisor, konektor
- `/health` jujur: heartbeat tiap task inti + panjang antrean;
  basi → 503. Health publik ditutup (403 dari luar), header keamanan.
- Task inti disupervisi: satu worker raise tidak membatalkan semua
  diam-diam; restart tercatat, health mencerminkannya.
- Konektor fail-closed: `ALLOW_LIVE_CONNECT=1` hanya bersama epoch
  akhir jendela eksplisit; kosong/kedaluwarsa/NaN/inf = menolak.
  Pemutus otomatis mematikan konektor + restart service saat habis.
  Di luar live terawasi konektor mati, bukan polling selamanya.
- Sesi direset antar live secara sadar; counter tidak bocor.
- File audio hasil generate dibersihkan by-age, bukan by-count yang
  menghapus audio yang belum diputar; preview dan production tidak
  berbagi folder audio yang saling menghapus.
- Dependensi lengkap dan ter-pin (requirements/lockfile); install
  bersih harus jalan, bukan bergantung environment diam-diam.
  Timezone server disamakan dengan user. Log mencatat vonis/antrean/
  audio, bukan hanya polling offline.

## Idle dan kejujuran live
Antrean kosong = idle murni, dunia tetap hidup (warga beraktivitas,
acara terjadwal), tanpa penonton/komentar karangan, tanpa simulator
menyamar live saat konektor putus, tanpa fallback template vonis.
