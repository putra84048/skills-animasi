# Pihak ketiga — Kreatorlab Video Editor

Skill ini memakai karya pihak lain di bawah ini. Terima kasih untuk para pembuatnya. Aturan pemakaian skill dan video
buatanmu ada di [LICENSE.md](LICENSE.md).

## Font (ikut di dalam skill, `assets/fonts/`)

Semua font di bawah memakai **SIL Open Font License 1.1**: boleh dipakai di video komersial dan dibundel di produk.
Teks lisensinya ada di sebelah file font (`OFL-*.txt`).

| Font | File lisensi |
|---|---|
| Anton | `OFL-anton.txt` |
| Archivo | `OFL-archivo.txt` |
| Bricolage Grotesque | `OFL-bricolage-grotesque.txt` |
| DM Sans | `OFL-dm-sans.txt` |
| Geist, Geist Mono | `OFL-geist.txt` |
| Instrument Serif | `OFL-instrument-serif.txt` |
| Inter Tight | `OFL-inter-tight.txt` |
| Manrope | `OFL-manrope.txt` |
| Montserrat | `OFL-montserrat.txt` |
| Ms Madi | `OFL-ms-madi.txt` |
| Outfit | `OFL-outfit.txt` |
| Playfair Display | `OFL-playfair-display.txt` |
| Plus Jakarta Sans | `OFL-plus-jakarta-sans.txt` |
| Poppins | `OFL-poppins.txt` |
| Space Grotesk | `OFL-space-grotesk.txt` |
| TikTok Sans | `OFL-tiktok-sans.txt` |
| Unbounded | `OFL-unbounded.txt` |

## Ikon (ikut di dalam skill)

- **Lucide** — ikon garis untuk gaya Reels (`assets/remotion/src/styles/line-icons.js`). Lisensi ISC; sebagian dari
  Feather (MIT). Teks lisensi: `assets/fonts/LICENSE-lucide-icons.txt`.

## Mesin render dan pustaka (dipasang saat dipakai, tidak ikut di dalam skill)

| Nama | Dipakai untuk | Lisensi |
|---|---|---|
| **Remotion** 4.0.538 (`remotion`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/fonts`) | merender motion graphic, subtitle, dan transisi | Remotion License: gratis untuk perorangan, organisasi nirlaba, dan perusahaan sampai 3 orang; perusahaan lebih besar wajib membeli lisensi Remotion sendiri (remotion.dev/license) |
| React, React DOM 18.3.1 | komponen visual | MIT |
| Chrome Headless Shell (diunduh oleh Remotion) atau Chromium dari Playwright | browser untuk merender frame | lisensi Chromium (BSD dan lainnya); Playwright Apache-2.0 |
| numpy, scipy | olah audio dan gambar | BSD-3-Clause |
| Pillow | olah gambar | MIT-CMU (HPND) |
| OpenCV (`opencv-python-headless`) | deteksi wajah, olah frame | Apache-2.0 |
| sherpa-onnx | menjalankan model speech-to-text | Apache-2.0 |
| onnxruntime | menjalankan model wajah dan background remove | MIT |

## Model (diunduh sekali saat pertama dipakai, dijalankan lokal)

| Model | Dipakai untuk | Lisensi |
|---|---|---|
| Whisper large-v3-turbo (OpenAI, versi sherpa-onnx) | subtitle dari suara | MIT |
| Omnilingual-ASR CTC 300M (Meta, versi sherpa-onnx) | menyelaraskan teks naskah dengan suara | Apache-2.0 |
| YuNet (`face_detection_yunet_2023mar.onnx`, OpenCV Zoo) | melacak wajah | MIT |
| Haar cascade OpenCV | cadangan pelacak wajah | lisensi OpenCV (BSD) |
| silueta dari proyek rembg (berbasis U²-Net) | background remove, teks di belakang badan | rembg MIT; U²-Net Apache-2.0 |

## Alat

| Nama | Dipakai untuk | Lisensi |
|---|---|---|
| FFmpeg dan ffprobe (dengan libx264, libass) | potong, konversi, mixing audio, encode MP4 | LGPL/GPL, tergantung build |
| micromamba + paket conda-forge (Python, FFmpeg, Node.js) | memasang alat yang belum ada di laptop | micromamba BSD-3-Clause; tiap paket dengan lisensinya sendiri |
| Node.js dan npm | menjalankan Remotion | MIT / Artistic-2.0 |

## Suara dan tekstur

- Musik latar dan semua sound effect dibuat dari kode oleh skill ini (`scripts/sound.py`), tanpa sampel pihak ketiga.
- Tekstur grain film (`assets/fx/grain.jpg`) adalah bagian dari skill ini.
- Lagu, foto, klip, dan logo yang kamu kirim tetap milikmu. Pastikan kamu punya hak memakainya.
