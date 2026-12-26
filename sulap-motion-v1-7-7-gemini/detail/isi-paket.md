# Isi paket — Sulap Motion v1.7.7 (Gemini)

Buka file ini dengan `muse.read` saat perlu tahu file/skrip/starter mana yang dipakai untuk tugas tertentu. Di folder skill ini resep gaya digabung di `references/gaya-13-37.md` … `gaya-74-90.md` dan berkas html/js digabung di `paket/*.txt` (tiap berkas diawali baris `===== FILE: <path> =====`); `python3 pulihkan.py` memecahnya ke tempat aslinya bila `assets/` atau `references/gaya/` belum ada.

| File | Kapan dibaca / dipakai |
|---|---|
| `references/suara-elevenlabs.md` | SETIAP video bersuara: menyambungkan ElevenLabs (plugin atau API key), naskah VO, memilih suara, hemat kuota, efek suara, menyimpan file, AUDIO_PLAN, render bersuara |
| `scripts/render_mp4.py` | EKSPOR MP4 bersuara (Python 3 + Chrome + ffmpeg, tanpa Node): `--sampai N` untuk uji, `--dari` (rentang), `--padu-ulang` (audio saja, tanpa render frame), `--crf`, `--fps`, `--out`, `--tegak`, `--port`; render terputus dilanjutkan dengan perintah yang sama |
| `references/kartun-panggung.md` | KARTUN PANGGUNG: satu panggung per adegan, kamera ≥1,08, cut/geser 96 px, rig sendi + transform manual, kepala raster + ekspresi lokal, nol caption, palet flat |
| `assets/starter-explainer-panggung.html` | EXPLAINER kartun panggung: sistem panggung + kamera per panggung, `J()` sendi, `character()` (kepala vektor atau raster), whoosh 96 px, `TIAP` untuk efek fungsi waktu, `?r=916`, contoh dua panggung |
| `scripts/kepala-ekspresi.py` | kepala hasil generate → varian senang/cemas/kaget + kedip, diproses lokal (deteksi pupil & mulut) |
| `references/ae-bridge-higgsfield.md` | BRIDGE: merakit kartun panggung langsung di AE lewat MCP Higgsfield — batasan bridge, jebakan (null 960,540; parent ke CAM berkeyframe; reorder rusak), arsitektur CAM per panggung, rig native, relay contact sheet, penyerahan |
| `scripts/ae/bridge/aset-svg.py`, `svg2png.cjs`, `rig-tokoh.py` | BRIDGE: aset ilustrasi dari kode → SVG + manifest → PNG 2× (puppeteer); generator ±90 op `ae_batch` untuk satu karakter bersendi |
| `references/anti-ppt.md` | sebelum merancang adegan |
| `references/opener-konsep.md` | OPENER/PROMO sebelum rundown: tiga kandidat konsep, menu 17 konsep (termasuk estafet benda, pamer sistem brand, klaim → cara → hasil, ekosistem UI hidup, dan tur produk berselang klaim, semuanya diturunkan dari layanan/aset/produk brand), panduan layout-warna-ritme, panduan animasi UI untuk app/SaaS, panduan foto dalam opener (dari user / generate via MCP), menu fitur, pembuka, penutup, transisi tanpa cut yang dibawa objek, sidik jari struktur — penangkal kerangka template |
| `references/explainer.md` | bila yang diminta explainer/video penjelasan (90 gaya: kartun kolase, sketsa vintage, aksi kontinu, kartun panggung, dan gaya 5–90; default 16:9, 9:16 hanya bila diminta) |
| `references/gaya-dunia.md` | EXPLAINER gaya 5–90: tabel gaya + starter + setelan, aturan bersama, dan resep gaya 5–12 (8-Bit Pixel Art, Liminal Horror, Lego, PS1 Game, Stickman, Low-Poly 3D, Roblox, 3D Cutaway) |
| `assets/contoh/*.html` | EXPLAINER gaya 5–37: contoh lengkap tiap gaya, sumber potret katalog, 16:9 dan `?r=916`; titik awal gaya itu (fungsi yang disebut resep ada di sini) |
| `references/gaya/*.md` | EXPLAINER gaya 13–90, satu resep per gaya (palet, huruf, setelan starter, gerak khas, jebakan): 3D sinematik, Poster retro, Cat minyak, Diorama 3D, 3D mengilap, Kartun berkarakter, Cat air, Neon gelap, Kertas pop-up, Pixel Art 16-bit, Ukiran tembaga berwarna, Mainan kayu 3D, Denah 3D, 3D explainer, Chalkboard Style, Sketsa pensil, Manga page, Quiz Style, Grafik balap, Minecraft Style, Komik pop art, Wayang siluet, Papercraft, Chibi 3D nusantara, Cerita kartun sejarah, dan gaya resep 38–90 (nama di tabel `gaya-dunia.md`) — baca hanya berkas gaya yang dipilih. Di kemasan Gemini: gabungan `references/gaya-13-37.md` … `gaya-74-90.md`, atau jalankan `pulihkan.py`. |
| `assets/starter-explainer-3d.html` | EXPLAINER gaya 3D (Liminal Horror, Lego, PS1 Game, Low-Poly 3D, Roblox, 3D Cutaway, dan gaya 3D 13–37): Three.js r128, kamera `SHOTS`, `POST.mode` bersih/retro/VHS, `getar()`, `lowpoly()`, `kanvasTeks()`, label `tempel()`, `?r=916` |
| `assets/starter-explainer-piksel.html` | EXPLAINER 8-Bit Pixel Art dan Pixel Art 16-bit: kanvas beresolusi rendah berpalet indeks, sprite, paralaks, huruf bitmap 3×5, HUD, `?r=916`; rig-nya juga dipakai Chalkboard Style, Sketsa pensil, dan Manga page |
| `assets/starter-explainer-kanvas.html` | EXPLAINER Kartun berkarakter, Cat air, Neon gelap: kanvas BENDA + CAHAYA, kamera 2,5D `SHOTS`, `POST.mode` 0 kanvas / 1 cat air / 2 neon, pil + caption kata demi kata |
| `assets/starter-explainer-data.html` | EXPLAINER Grafik balap: satu kanvas 2D, peringkat lunak, bar + bendera/lencana, tahun hantu, garis waktu, stiker, kalimat kata demi kata |
| `references/architecture.md` | saat menyiapkan kerangka / perlu alasan di balik struktur |
| `references/techniques.md` | saat membangun adegan & efek (termasuk ukuran shot §3b, permukaan latar §7d, menu gaya render objek §7e, dan video sebagai layer footage §9b) |
| `references/roadmap.md` | saat mengembangkan skill ini lebih jauh |
| `assets/starter-opener.html` | titik awal OPENER/promo — arsitektur + perkakas (8 pintu teks, transisi opsional); SENGAJA tanpa contoh urutan adegan, kerangka dari `opener-konsep.md` |
| `assets/starter-explainer.html` | EXPLAINER gaya aksi kontinu (vektor): mode aliran (strip + hero + objek dunia) + view peta + whip + contoh mode kolase |
| `assets/starter-explainer-kartun.html` | EXPLAINER kartun kolase: kertas krem + grain + noda, cutout ilustrasi, Bricolage + Caveat, pill warna |
| `assets/starter-explainer-sketsa.html` | EXPLAINER sketsa vintage: kertas sepia (tekstur CSS), cutout ukiran multiply, Playfair + Garamond + Cinzel, karat & emas |
| `scripts/serve.py` | server pengembangan tanpa cache (opsional, butuh Python; hanya bila memakai module lokal) |
| `scripts/snap.mjs` | VERIFIKASI: potret detik penting → lembar kontak; `--tegak`, `--nilai`, `--jpg` (cepat untuk gaya berbutir) (opsional, butuh Node 22+ dan Chrome, tanpa npm) |
| `scripts/vo-pauses.html` | mendeteksi jeda VO di browser (pengganti ffmpeg silencedetect, tanpa instalasi) |
| `scripts/musik_main.py` | musik latar buatan kode, `--gaya anak/gim/properti/data`, bebas dipakai komersial (Python bawaan; jalur tanpa ElevenLabs, `references/suara-elevenlabs.md` §5) |
| `scripts/sfx_gim.py` | efek suara gim 8-bit buatan kode (lompat, koin, tabrak, naik level, …), bebas dipakai komersial (Python bawaan) |
| `scripts/export-frames.mjs` | EKSPOR alternatif tanpa audio: render semua frame → PNG → MP4 (butuh Node 22+, Chrome, ffmpeg) |
| `scripts/chrome-cdp.mjs` | pengendali Chrome bersama untuk `snap.mjs` dan `export-frames.mjs` (tidak dijalankan sendiri) |
| `scripts/elevenlabs_api.py` | VO, efek suara, dan daftar suara ElevenLabs lewat API key (env `ELEVENLABS_API_KEY`), `references/suara-elevenlabs.md` §1 |
| `scripts/lib_lokal.py` + `assets/lib/` | GSAP dan three.js salinan lokal untuk komputer tanpa internet |
