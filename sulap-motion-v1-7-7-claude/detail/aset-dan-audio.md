# Aset editing/SFX user, kebutuhan minimum, dan jalur tanpa ffmpeg — Sulap Motion

## Aset editing dan SFX milik user

User bisa menambahkan paket aset miliknya: di laptop "Pakai juga aset editing dan SFX dari folder ini: <path>", di chat
atau HP "Pakai juga aset dan SFX yang saya lampirkan." (berkasnya di folder unggahan, mis. `/mnt/user-data/uploads`).
- Baca daftar isinya saja: nama subfolder dulu (`find "<path>" -maxdepth 2 -type d`), lalu nama berkas di subfolder
  yang relevan. Paketnya bisa ribuan berkas, jadi pilih dari nama, lalu periksa kandidatnya saja dengan `ffprobe`
  (berkas 0 byte, rusak, atau kembar dilewati).
- **SFX paket didahulukan** daripada efek ElevenLabs, juga bila prompt Katalog menulis "efek suara ElevenLabs" (hemat
  kuota, jalan juga tanpa ElevenLabs): cocokkan dengan
  rencana efek (`references/suara-elevenlabs.md` §5: whoosh untuk pindah adegan, pop/klik untuk teks, ding untuk angka,
  thud untuk mendarat). ElevenLabs hanya untuk momen yang tidak ada padanannya di paket. Salin yang dipakai saja ke
  `assets/audio/sfx-<nama>.<ext>`, periksa puncak dan potong ke bunyinya seperti efek lain, lalu tulis di `AUDIO_PLAN`.
  Level tetap: efek di bawah VO.
- **Aset visual** (overlay, light leak, partikel, stiker, latar) hanya bila cocok dengan resep gaya: palet, huruf, dan
  ciri gaya tetap utama, jadi gaya gambar tangan, piksel, atau kertas biasanya tanpa overlay sinematik. Salin ke
  `assets/img/` (PNG, JPG, WebP, SVG) atau `assets/klip/` (WebM VP9, alfa ikut; MP4 H.264). Klip dipasang dengan pola
  FOOTAGE `clip()` dari starter yang dipakai (starter data: salin dari `assets/starter-explainer.html`), sehingga ikut jam timeline dan `render_mp4.py`; overlay berlatar
  hitam (light leak, debu) diberi `mix-blend-mode:screen`. MOV/ProRes dikonversi dulu, alfanya tetap:
  `ffmpeg -y -i in.mov -an -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 32 assets/klip/nama.webm`; tanpa ffmpeg, lewati.
  GIF tidak dipakai (tidak ikut timeline).
- Laporkan satu baris aset yang dipakai, mis. "Dari paketmu: whoosh-03, pop-soft-12, light-leak-05".

## Kebutuhan minimum — browser saja

File hasil (`index.html`) cukup dibuka di browser modern yang terhubung internet untuk CDN
(GSAP, font). Python dan Node **tidak wajib**; keduanya hanya untuk alat bantu kerja:
`scripts/serve.py` (server tanpa cache, hanya diperlukan bila memakai module lokal) dan
Node 22+ (potret verifikasi `scripts/snap.mjs` dan `scripts/export-frames.mjs`, memakai Chrome yang
terpasang, tanpa `npm install`).
**Jalur MP4 yang disarankan Sulap Motion:** `scripts/render_mp4.py` — hanya butuh Python 3 +
Google Chrome + ffmpeg, tanpa Node, dan langsung memadukan audio dari `AUDIO_PLAN`.
`export-frames.mjs` masih bisa dipakai sebagai cadangan (tanpa audio).
Bila user tidak memiliki Python maupun Node: (1) tetap buat satu file, dibuka dengan klik dua
kali; (2) cek tampilan lewat `?debug=1` (panel scrub) dan screenshot manual di detik-detik
penting; (3) MP4 didapat dari rekam layar (OBS / rekam tab browser) — sampaikan bahwa rekam
layar berpotensi drop frame, sedangkan render frame-by-frame memerlukan Node. Hasil akhir
tidak boleh sampai membutuhkan `npm install` hanya untuk DITONTON.

**ffmpeg pun tidak wajib.** Cek lebih dulu (`ffmpeg -version`); bila belum terpasang:

| Keperluan | Ada ffmpeg | Tanpa ffmpeg |
|---|---|---|
| Sinkronisasi VO (batas kalimat/paragraf) | `silencedetect` | `scripts/vo-pauses.html` — buka di browser, pilih file audio, salin `SEG`/`PARA`; hasilnya identik (Web Audio, tanpa instalasi) |
| Durasi/format audio | `ffprobe` | nilai `DUR` dari vo-pauses.html; browser sanggup memutar wav/mp3/m4a/ogg langsung |
| Ekspor MP4 | `scripts/render_mp4.py` (frame + audio) | MP4 tidak bisa dibuat — tawarkan instalasi satu perintah (`winget install Gyan.FFmpeg` / `brew install ffmpeg`) atau rekam layar |
| Membedah video referensi (ambil frame) | `fps=` + `tile=` | minta user mengirim screenshot di detik penting, atau buka videonya di browser lalu potret pada detik tertentu |

Tanpa ffmpeg, proses explainer tetap berjalan utuh hingga sinkronisasi VO; hanya tahap MP4
yang memerlukan instalasi.
