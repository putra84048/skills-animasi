# Kredit pihak ketiga — Kreatorlab Motion Graphics v2.2.0

Skill ini memakai karya pihak ketiga berikut. Masing-masing tetap tunduk pada lisensinya sendiri. Aturan pemakaian
skill Kreatorlab sendiri ada di `LICENSE.md`.

## Mesin render dan pustaka

Dipasang dari npm saat proyek dibuat (`npm ci`, versi dikunci oleh `assets/starter/package-lock.json`), atau dari
paket mesin di edisi tanpa internet. Lisensi lengkap tiap paket ada di folder `node_modules` proyek setelah dipasang.

| Pustaka | Versi | Lisensi |
|---|---|---|
| Remotion (`remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`) | 4.0.534 | Remotion License: gratis untuk perorangan, nirlaba, dan perusahaan dengan paling banyak 3 karyawan; perusahaan yang lebih besar butuh Company License. Lihat <https://remotion.dev/license> |
| React, React DOM | 19.1.1 | MIT |
| TypeScript | 5.9.2 | Apache-2.0 |
| `@types/react`, `@types/react-dom` | 19.x | MIT |
| Paket pendukung yang ikut terpasang bersama Remotion | sesuai lockfile | lisensi masing-masing (di `node_modules`) |

## Alat yang dipakai saat membuat video (tidak disertakan di paket)

| Alat | Untuk apa | Lisensi |
|---|---|---|
| Chrome Headless Shell / Chromium | menggambar tiap frame (diunduh Remotion sekali, atau yang sudah ada di sandbox chat) | BSD-3-Clause dan lisensi komponen Chromium |
| FFmpeg dan ffprobe | mengukur, mencampur, dan menyimpan audio/video | LGPL/GPL, tergantung build yang terpasang |
| Node.js | menjalankan semua skrip | MIT |
| Python | penyelaras kata | PSF License |
| micromamba + paket conda-forge | memasang Node.js, FFmpeg, dan Python yang belum ada (`scripts/setup-tools.*`) | micromamba BSD-3-Clause; paket conda-forge dengan lisensi masing-masing |
| onnxruntime | menjalankan model penyelaras kata | MIT |
| NumPy | hitungan audio untuk penyelaras kata | BSD-3-Clause |
| Model Omnilingual ASR CTC 300M (versi ONNX int8 dari rilis proyek sherpa-onnx) | subtitle sinkron per kata; diunduh sekali saat pertama dipakai (±350 MB) | Apache-2.0 |

## Font

Semua font ada di `assets/starter/public/fonts/`. Teks lisensi lengkapnya: `OFL-LICENSES.txt` (semua font SIL OFL,
satu bagian per font) dan `FONT_LICENSE.txt` (DejaVu).

| Font | Dipakai di | Pemegang hak cipta | Lisensi |
|---|---|---|---|
| Plus Jakarta Sans | teks dasar semua video, CHAT | The Plus Jakarta Sans Project Authors | SIL OFL 1.1 |
| DejaVu Sans, DejaVu Sans Mono | cadangan simbol, teks mono | Bitstream, Inc.; perubahan DejaVu | Bitstream Vera Fonts License (DejaVu) |
| Playfair Display | ARSIP, TAJUK, PENDAR | The Playfair Display Project Authors | SIL OFL 1.1 |
| Courier Prime | ARSIP | The Courier Prime Project Authors | SIL OFL 1.1 |
| Space Grotesk | BLUEPRINT | The Space Grotesk Project Authors | SIL OFL 1.1 |
| IBM Plex Mono | BLUEPRINT | IBM Corp. | SIL OFL 1.1 |
| Caveat Brush | SKETSA | Google Inc. | SIL OFL 1.1 |
| Patrick Hand | SKETSA | Patrick Wagesreiter | SIL OFL 1.1 |
| Cinzel | HIKAYAT | The Cinzel Project Authors | SIL OFL 1.1 |
| Cormorant Garamond | HIKAYAT, SENYAP, PELITA | The Cormorant Project Authors | SIL OFL 1.1 |
| Archivo | GEOMETRIK | The Archivo Project Authors | SIL OFL 1.1 |
| Inter | GEOMETRIK, CHAT, ANGKA, MERINDING, PENDAR | The Inter Project Authors | SIL OFL 1.1 |
| VT323 | TERMINAL | The VT323 Project Authors | SIL OFL 1.1 |
| JetBrains Mono | TERMINAL | The JetBrains Mono Project Authors | SIL OFL 1.1 |
| Anybody | LANTANG | The Anybody Project Authors | SIL OFL 1.1 |
| Fredoka | FLATLIFE | The Fredoka Project Authors | SIL OFL 1.1 |
| Nunito | FLATLIFE, MABAR, BABAD, TUBUH, CUAN, BATIN | The Nunito Project Authors | SIL OFL 1.1 |
| Sora | CAIR | The Sora Project Authors | SIL OFL 1.1 |
| DM Serif Display | PETA, KONGLO | Adobe; Google LLC | SIL OFL 1.1 |
| Barlow Condensed | PETA, KONGLO | The Barlow Project Authors | SIL OFL 1.1 |
| Abril Fatface | KLIPING | TypeTogether | SIL OFL 1.1 |
| Bungee | KLIPING | The Bungee Project Authors | SIL OFL 1.1 |
| Kalam | KLIPING, PAPAN, CUAN, BATIN | Indian Type Foundry | SIL OFL 1.1 |
| Baloo 2 | LEMPUNG, MABAR, TUBUH, PAPAN, MERINDING | The Baloo 2 Project Authors | SIL OFL 1.1 |
| Bebas Neue | KASET, KONGLO, MERINDING | Dharma Type | SIL OFL 1.1 |
| Share Tech Mono | KASET | Carrois Type Design | SIL OFL 1.1 |
| Press Start 2P | PIKSEL | The Press Start 2P Project Authors | SIL OFL 1.1 |
| Pixelify Sans | PIKSEL | The Pixelify Sans Project Authors | SIL OFL 1.1 |
| Manrope | TITIK, PELITA | The Manrope Project Authors | SIL OFL 1.1 |
| Martian Mono | TITIK | The Martian Mono Project Authors | SIL OFL 1.1 |
| Lilita One | BABAD, BATIN | Juan Montoreano | SIL OFL 1.1 |
| Outfit | SEMESTA, ORBIT | The Outfit Project Authors | SIL OFL 1.1 |
| Instrument Sans | TAJUK | The Instrument Sans Project Authors | SIL OFL 1.1 |
| IM Fell English | TAJUK, SENYAP | Igino Marini | SIL OFL 1.1 |

## Data

| Data | Dipakai di | Lisensi |
|---|---|---|
| Natural Earth (batas negara 1:50m dan data peta lainnya) | peta Indonesia di komponen kit, peta Nusantara gaya PETA | domain publik (naturalearthdata.com) |

## Buatan sendiri (bukan pihak ketiga)

Semua ilustrasi, tokoh, set, transisi, efek suara bawaan (`assets/starter/public/audio/sfx/`), musik dari generator
bawaan, dan efek suara per gaya dibuat orisinal oleh kode skill ini, tanpa sampel atau gambar pihak ketiga. Aplikasi
chat, bank, dan logo di dalam video selalu generik, bukan tiruan merek asli.

## Layanan pilihan pembeli

ElevenLabs (untuk membuat suara) dipakai dengan akun pembeli sendiri dan tunduk pada ketentuan paket ElevenLabs-mu.
Tidak ada bagian ElevenLabs yang disertakan di paket ini.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠