# Voice Over: Benchmark, Gender, Telinga

Voice adalah separuh game. Kesalahan voice yang sudah dibayar:
suara berganti sendiri, cowok terdengar cewek, cast sama persis
dengan game sebelumnya, sampel massal tanpa validasi jadi kacau,
pitch-shift terdengar robot, model berat OOM di VPS kecil.

## Urutan wajib
1. **Benchmark dulu di server tujuan**, sebelum build jauh:
   RAM puncak, waktu load, waktu generate komentar pendek dan
   panjang, cowok dan cewek, kesehatan service lain selama generate.
   Pisahkan "gagal load" dari "generate lambat" — jangan sebut
   keduanya lambat. Contoh nyata: bobot model 4,96 GB di VPS RAM
   tersedia 1,2 GiB tanpa swap = OOM-kill sebelum load, waktu
   generate N/A. Itu bukan kandidat, titik.
2. **CPU ringan vs GPU:** komentar datang saat live, voice digenerate
   saat itu juga, jadi GPU sewaan harus nyala selama live — boros
   untuk live harian. Utamakan model CPU ringan yang enak bahasa
   Indonesia (generate <3 detik, RAM <400 MB terbukti cukup untuk
   pre-render antrean). GPU hanya bila ekonomi live-nya masuk akal
   dan pemilik menyetujui biaya per jamnya di depan.
3. **Sampel 5–10 dulu** untuk telinga pemilik, kalimat uji yang sama
   untuk semua kandidat. Jangan massal-generate 20–50 suara tanpa
   validasi; hasilnya mabuk dan harus dirombak. Validasi, recheck,
   tes — baru kirim. Sampel dikirim sebagai audio di chat, bukan zip.
4. **Gender match mutlak:** karakter cowok = voice cowok, cewek =
   cewek. Agent tidak bisa mendengar timbre; pitch/F0 terukur tidak
   membuktikan gender terdengar. Gerbang pitch boleh menyaring
   kandidat, telinga pemilik yang memutuskan. Persona swap total
   (ganti orangnya: kapten kapal tua, gadis muda lembut, bapak-bapak)
   lebih efektif daripada mengulang deskripsi sifat yang sama.
5. **Cast beda total per game.** Voice yang cepat tapi sama persis
   dengan game pemilik sebelumnya harus diganti, penonton langsung
   mengenalinya.
6. **Kunci satu suara per karakter**, tidak berganti diam-diam di
   tengah live. Log sintesis per vonis/komentar untuk audit.

## Pilihan mesin yang pernah diuji
- **Supertonic-3:** TTS lokal CPU, preset M/F, OpenRAIL-M boleh
  komersial. Diksi Indonesia bersih, cocok suara hakim/pengawas.
  RTF bisa >1 di CPU kecil; benchmark di server tujuan.
- **Tutur (Piper ONNX):** 4 pembicara Indonesia, ~20 MB, CC BY 4.0
  (atribusi wajib). Sangat ringan dan cepat, tapi hanya 4 suara —
  bukan 10 logat, dan cast-nya mudah dikenali bila dipakai di
  game lain pemilik yang sama.
- **VoxCPM2:** desain suara dari deskripsi teks, Indonesia bagus,
  Apache-2.0, tapi model 2B berbobot ~5 GB: butuh GPU/RAM besar
  untuk real-time. Cocok untuk **mendesain dan merekam** suara
  karakter di muka, bukan generate live di VPS kecil. Endpoint
  publik demo lambat (~39 detik/generate) dan bisa gagal — hanya
  untuk prototype, bukan produksi.
- **ArboTTS (CPU):** contoh kandidat ringan yang lolos telinga
  untuk cast cowok+cewek KRL (generate <3 detik, RAM <340 MB).
  Pelajarannya bukan mereknya, tapi metodenya: kandidat lokal CPU
  dibenchmark dan didengar dulu sebelum dipasang.
- Kloning suara (beberapa mesin diuji) cenderung memfemininkan
  referensi laki-laki; desain satu-satu lebih terbukti. Jangan
  kloning orang nyata tanpa izin. Browser/Google TTS terdengar
  kaku/robotik untuk karakter; jangan jadikan fallback diam-diam.

## Logat dan variasi karakter
10 logat × cowok/cewek adalah target rasa, bukan klaim gratis.
Pitch-shift bukan logat dan terdengar robot. Variasi yang jujur:
persona berbeda, tempo, gaya bicara, pilihan kata sapaan khas
daerah di dialog NPC. Klaim logat hanya bila sampelnya lolos
telinga pemilik satu-satu. Komentar penonton tetap dibaca verbatim;
logat hanya di nada, kata tidak diubah.

## Dialog tetap direkam duluan
Teguran security, pengumuman masinis/stasiun, dialog NPC: rekam
semua variasi jadi file sebelum live (contoh: 94 teguran + 22
bentakan, 26 pengumuman). Sintesis dadakan saat live berisiko
take meleset kalem/cewek/ganti orang. Catatan: klip contoh yang
disetujui belum tentu identitasnya sama dengan rekaman massal dari
mesin lain — rekaman baru adalah kandidat staging sampai telinga
pemilik bilang cocok, baru diaktifkan sebagai suara karakter.

## Fonetik Indonesia
Model TTS membaca ejaan asing secara Inggris. Tulis ulang fonetik
di **input TTS saja**, teks tampilan tetap asli:
"Commuter Line" → "Komuter Lain". Cek juga nama tempat, singkatan,
angka, dan kata serapan lain dengan satu sampel sebelum rekam massal.
Kata Indonesia asli (stasiun, peron, gerbong) jangan diubah sembarang.

## Pemutaran
- Suara tamu/komentar selesai sebelum hakim/security mulai.
- Teguran + bentakan diputar sampai event `ended`, preload file
  selagi tokoh berjalan, slot suara dikunci selama urutan.
- Timeout generate keras (mis. 45 detik untuk endpoint lambat,
  jauh lebih pendek untuk CPU lokal), gagal/gender meleset =
  lewati komentar, antrean lanjut, status tampil. Pre-render
  2 komentar terdepan supaya panggung tidak menunggu.
- Loudness konsisten antar file (mis. -16 LUFS), BGM ducking.
