# Kredit dan lisensi pihak ketiga — Kreatorlab Motion 3D

Skill ini memakai pustaka, font, data, dan alat milik pihak lain. Semuanya boleh dipakai untuk membuat video, dengan
ketentuan di bawah. Syarat pemakaian skill ini sendiri ada di `LICENSE.md`.

## Pustaka (dipasang Claude di tiap proyek lewat `npm ci`, versinya dikunci)

| Komponen | Versi | Lisensi | Catatan |
|---|---|---|---|
| **Remotion** (`remotion`, `@remotion/cli`, `@remotion/three`, `@remotion/bundler`, `@remotion/renderer`, `@remotion/google-fonts`) | 4.0.539 | Remotion License (bukan open-source murni) | Saat ini gratis untuk perorangan, organisasi nirlaba, dan perusahaan dengan maksimal 3 karyawan. **Perusahaan yang lebih besar wajib membeli Remotion Company License.** Cek ketentuan terbaru di <https://remotion.dev/license> sebelum memakai video untuk usaha |
| three.js | 0.186.1 | MIT | Mesin 3D |
| React, React DOM | 19.2.3 | MIT | |
| @react-three/fiber | 9.8.2 | MIT | |
| three-mesh-bvh | 0.9.16 | MIT | Pemeriksaan tabrakan/tembus |
| TypeScript | 5.9.3 | Apache-2.0 | |
| zod (dikunci lewat `overrides`) | 4.6.7 | MIT | Dipakai Remotion |

## Font (disertakan, boleh dipakai di video)

Semua font berlisensi **SIL Open Font License 1.1**. File lisensinya ikut tersalin ke proyek bersama fontnya.

| Font | Dipakai di | File lisensi di skill |
|---|---|---|
| Manrope | semua proyek dari starter | `starter/public/fonts/OFL-manrope.txt` |
| Anton, Instrument Serif, Silkscreen, Space Grotesk | PIXELSTORY | `kits/pixelstory/public/fonts/licenses/OFL-anton.txt`, `OFL-instrumentserif.txt`, `OFL-silkscreen.txt`, `OFL-spacegrotesk.txt` |
| Bangers, Luckiest Guy, Comic Neue | PANELVERSE | `kits/panelverse/public/fonts/OFL-pv-bangers.txt`, `OFL-pv-luckiest-guy.txt`, `OFL-pv-comic-neue.txt` |
| Newsreader, Kalam | STORYBOOK | `kits/storybook/project/public/fonts/OFL-newsreader.txt`, `OFL-kalam.txt` |
| Barlow Condensed, Plus Jakarta Sans, Anton, Instrument Serif | CHRONICLE | `kits/chronicle/project/public/fonts/OFL-barlow-condensed.txt`, `OFL-plus-jakarta-sans.txt`, `OFL-anton.txt`, `OFL-instrument-serif.txt` |
| DM Serif Display, Plus Jakarta Sans Bold | BEDAH (Plus Jakarta Sans Bold juga di CERDIK, NEKAT, BONGKAR) | `kits/bedah/project/OFL-dm-serif-display.txt`, `OFL-plus-jakarta-sans.txt` |
| DM Serif Display | CINÉSTORY 3D | `kits/cinestory/project/public/fonts/OFL-dm-serif-display.txt` |
| Fredoka, Plus Jakarta Sans | NEGERI | `kits/negeri/project/public/negeri/OFL-fredoka.txt`, `OFL-plus-jakarta-sans.txt` |
| Lilita One | NEKAT | `kits/nekat/project/public/nekat/OFL-LilitaOne.txt` |
| Oswald | KOTAK (`"gaya": "sinema"`) | `kits/kotak/project/public/fonts/OFL-oswald.txt` |
| Baloo 2, Barlow Condensed | TIPIKAL (Baloo 2 juga di KOTAK dan PALUNG) | `kits/tipikal/project/public/tipikal/OFL-baloo2.txt`, `OFL-barlow-condensed.txt` |

## Data

| Data | Lisensi | Dipakai di |
|---|---|---|
| Natural Earth — garis pantai dan daratan (disederhanakan) | Domain publik, atribusi tidak wajib | Peta relief CHRONICLE (`src/data/map-nusantara.json`) dan bola bumi PALUNG (110 m) |
| Tekstur foto, langit HDRI, dan properti dari Poly Haven | CC0 (domain publik) | Tampilan PRO CERDIK; **tidak** ada di paket, diunduh sekali saat setup (±180 MB) ke `~/.kreatorlab/assets` |

## Alat (dipasang atau diunduh otomatis bila belum ada)

| Alat | Lisensi | Catatan |
|---|---|---|
| Chrome Headless Shell | Lisensi Chromium/Google | Diunduh Remotion saat render pertama (±170 MB per proyek) |
| Node.js | MIT | Dipakai yang sudah ada, atau dipasang ke `~/.kreatorlab` |
| ffmpeg + ffprobe | LGPL/GPL (tergantung build) | Dipakai yang sudah ada, atau dipasang ke `~/.kreatorlab` |
| micromamba + paket conda-forge | BSD-3-Clause (micromamba); lisensi masing-masing paket | Pemasang otomatis, hanya bila ada alat yang belum terpasang |
| whisper.cpp | MIT | Membaca kata di VO; model ±550 MB diunduh sekali |
| Suara macOS (`say`, Damayanti) | Bagian dari macOS, milik Apple | Suara sementara untuk draf, hanya bila kamu memilihnya; untuk video komersial pakai suara rekaman atau berlisensi |

## Gambar acuan kualitas

Gambar di `references/quality-bar/` adalah cuplikan render asli milik pembuat Kreatorlab Motion 3D. Gambar itu hanya
acuan kualitas untuk Claude dan **tidak** untuk dipakai ulang di videomu.

## Yang tidak ada di paket

Paket ini tidak berisi musik, voice-over, model 3D, foto, atau logo pihak ketiga. Semua geometri, tekstur, tokoh,
musik, dan efek suara di dalam skill dibuat secara prosedural oleh kode.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠