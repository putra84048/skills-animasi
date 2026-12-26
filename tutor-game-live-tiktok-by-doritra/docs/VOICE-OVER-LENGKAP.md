# Voice Over Lengkap: VoxCPM2, Supertonic-3, Tutur, ArboTTS

Dokumen ini pelengkap `VOICE-OVER.md`. Semua angka di sini hasil
benchmark nyata di produksi, bukan brosur. Paket ini sengaja tidak
berisi file audio voice jadi: cast suara adalah identitas game
kamu, agent kamu mendesain dan menggenerate-nya sendiri dengan
metode di bawah, pemilik memvalidasi dengan telinganya.

## Peta folder voice/

- `voice/DESAIN-VOXCPM.md` — contoh deskripsi desain persona/logat
  VoxCPM2 sebagai pola, kalimat uji yang sama untuk semua kandidat:
  "Bang, aku baru pulang kerja, capek banget, pengen cepat sampai
  rumah dan tidur." Target rasa: 10 logat × cowok/cewek, tiap
  sampel lolos telinga pemilik satu-satu sebelum diklaim.
- `voice/VOICE-HUNT-SUMMARY.md` — tabel kandidat, F0 terukur,
  lisensi, rekomendasi cast.
- `voice/RISET-TTS-ALTERNATIF.md` — riset kloning dan kenapa
  desain satu-satu menang.

## VoxCPM2 (desain suara dari deskripsi)

VoxCPM2 (OpenBMB, Apache-2.0) membuat suara dari deskripsi teks:
persona, usia, logat, tempo, nada. Cara pakai yang terbukti:

- Deskripsi desain ditempel **dalam kurung di depan text_input**;
  `control_instruction` dikosongkan — kalau deskripsi ditaruh di
  sana, ia ikut dibacakan (terverifikasi transkrip balik).
- cfg 2.0, do_normalize true, tanpa audio referensi (bukan kloning
  orang nyata — jangan kloning orang nyata tanpa izin).
- Satu persona = satu orang utuh (kapten kapal tua, gadis muda
  lembut, bapak-bapak warung), bukan daftar sifat. Kalau gender
  meleset, **ganti personanya total**, jangan ulang deskripsi sama
  dengan kata "lebih maskulin" — itu yang akhirnya berhasil untuk
  5 logat terakhir.
- Komentar penonton dibaca **verbatim** bahasa Indonesia; logat
  hanya di nada/karakter, kata tidak ditambah kata daerah.
- Verifikasi tiap sampel: transkrip balik (faster-whisper bahasa
  id) untuk memastikan tidak ada deskripsi ikut terbaca dan kata
  utuh, ukur F0 sebagai saringan awal, lalu telinga pemilik.
  Pitch tidak membuktikan gender terdengar.
- Kirim 5–10 sampel dulu. Generate massal 50 tanpa validasi pernah
  menghasilkan batch kacau yang harus dirombak total.

### Batas keras VoxCPM2

- Bobot model ~4,96 GB (2B parameter). Di VPS RAM tersedia
  1,2 GiB tanpa swap/GPU: proses kena OOM-kill setelah ~25 detik
  di batas aman 900 MiB, **gagal load**, waktu generate N/A.
  Jangan klaim "lambat" — itu tidak layak jalan, titik.
- Endpoint publik demo (Hugging Face Space): ~39 detik per
  generate pendek, bisa gagal/macet. Hanya untuk prototype dan
  mendesain/merekam suara di muka, **bukan produksi live**.
- Produksi live dengan VoxCPM2 = server GPU sendiri yang nyala
  selama live (komentar digenerate saat itu juga). Hitung ekonomi
  per jam live dulu dan minta persetujuan pemilik sebelum sewa.
- Peran terbaik VoxCPM2 di VPS kecil: **desain + rekam di muka**
  semua dialog tetap (teguran, pengumuman, NPC), lalu live memakai
  file rekaman + mesin CPU ringan untuk komentar.

## Supertonic-3 (hakim/pengawas CPU)

- TTS lokal ONNX CPU, preset M1/M2 (cowok), F1 (cewek), bobot
  OpenRAIL-M (komersial boleh), kode MIT.
- M2 ~91–102 Hz, diksi Indonesia paling bersih di semua tes —
  cast hakim/satpam yang terbukti di produksi. F1 ~198 Hz.
- RTF bisa >1 di CPU kecil (generate lebih lama dari durasi
  audio): benchmark di server tujuan, kunci satu preset per
  karakter, jangan ganti diam-diam di tengah live.

## Tutur (rotasi pelamar CPU/browser)

- Piper ONNX, 4 pembicara Indonesia asli (SID 3 cowok ~120–130 Hz,
  SID 0/1/2 cewek ~193–235 Hz), model ~20 MB, sangat cepat
  (RTF 0.022), bisa jalan di browser.
- Lisensi model CC BY 4.0 — **atribusi wajib** di kredit game.
- Hanya 4 suara, bukan 10 logat. Cast-nya mudah dikenali: kalau
  pemilik sudah memakainya di game lain, game baru wajib cast beda
  total — cepat saja tidak cukup, penonton langsung kenal.

## ArboTTS Omar/Nina (cast komentar CPU)

Contoh kandidat CPU ringan yang lolos telinga untuk cast
cowok+cewek komentar live. Angka benchmark staging nyata:

| Voice | Generate pendek | Generate panjang | RAM puncak |
|---|---|---|---|
| Omar INT8 | 1,87 dtk | 2,19 dtk | 336 MiB |
| Nina INT8 | 1,39 dtk | 2,65 dtk | 273 MiB |
| Omar FP32 | 0,89 dtk | — | 285 MiB |
| Nina FP32 | 0,84 dtk | — | 261 MiB |

Load model ~2,4–3,1 detik sekali di awal. Itu cukup untuk
pre-render antrean: generate 2 komentar terdepan selagi pembicara
sekarang tampil. FP32 bila RAM lega, INT8 bila sempit. Omar juga
terbukti cocok jadi suara security + masinis versi rekaman tetap,
tapi identitas rekaman baru tetap kandidat sampai telinga pemilik
bilang cocok.

Pelajaran metodenya, bukan mereknya: kandidat lokal CPU apa pun
wajib (1) benchmark RAM + waktu generate pendek/panjang cowok
cewek di server tujuan, (2) 5–10 sampel ke telinga pemilik,
(3) gender karakter = gender voice, (4) cast beda dari game
pemilik sebelumnya, (5) jangan klaim logat dari pitch-shift.

## Benchmark sebelum build (gerbang wajib)

Sebelum bangun jauh, di server tujuan ukur dan laporkan angka
mentah: RAM puncak, waktu load, generate komentar pendek dan
panjang untuk cowok dan cewek, kesehatan service lain selama
generate. Pisahkan **gagal load** dari **generate lambat**.
Batasi memori proses uji supaya kegagalan model tidak menjatuhkan
service lain. Tidak ada angka = tidak ada klaim real-time.

## Fonetik Indonesia

Model membaca ejaan asing secara Inggris. Tulis ulang fonetik di
**input TTS saja**, teks tampilan tetap asli:
"Commuter Line" → "Komuter Lain". Cek nama tempat, singkatan,
angka, kata serapan dengan satu sampel sebelum rekam massal.
Kata Indonesia asli (stasiun, peron, gerbong) jangan diubah
sembarang.

## Dialog tetap: rekam duluan, metode masinis/security

- Semua dialog tetap direkam jadi file sebelum live: contoh
  produksi 94 teguran security di 23 kategori + 22 bentakan
  penutup, 26 pengumuman masinis. Sintesis dadakan saat live
  berisiko take meleset kalem/cewek/ganti orang.
- Masinis: persona pria dewasa serius, chime dua nada sebelum
  bicara, efek mic PA (bandpass ~320 Hz–3,4 kHz, presence boost,
  kompresi, soft-clip, echo ruang kecil). Pengumuman "sesaat lagi
  tiba" diputar **jauh sebelum** kereta berhenti, bukan setelah
  pintu terbuka.
- Security: pria senior nada berat galak alami — pitch-shift bikin
  robot, jangan. Teguran menyebut pelanggaran spesifik, **tidak
  pernah mengulang komentar penonton**, ditutup bentakan setelah
  tamparan. File di-preload selagi tokoh berjalan, diputar sampai
  event `ended`, slot suara dikunci selama urutan tegur→tampar→
  bentak, tidak ada timer perkiraan yang memotong.
- Loudness konsisten antar file (target -16 LUFS), BGM ducking
  di bawah suara.

## Pipeline live

Lihat `contoh-kode/voice_pipeline_reference.py` + tesnya:
antrean FIFO, pre-render 2 terdepan, timeout keras per generate
(45 detik untuk endpoint lambat, jauh lebih pendek untuk CPU
lokal), gagal/gender meleset = lewati komentar dan antrean lanjut
dengan status tampil, tepat satu event terminal per ID, tidak ada
fallback browser/Google TTS diam-diam, tidak ada template vonis
saat model lambat. Suara pembicara selesai sebelum hakim/security
mulai; gift prioritas boleh menyela di bawah 2 detik dan yang
terinterupsi kembali ke depan antrean untuk diulang utuh.
