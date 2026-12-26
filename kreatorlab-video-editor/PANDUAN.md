# Panduan Kreatorlab Video Editor · v2.4.0

Panduan lengkap untuk pembeli. Versi singkatnya ada di [README.md](README.md).

## Isi

1. Apa yang dikerjakan skill ini
2. Pasang
3. Alur kerja: kirim video → cek cepat → video jadi → revisi
4. 36 gaya edit
5. Contoh kalimat
6. Pengaturan lain
7. Preset Kreator dan brand kit
8. Hasil yang bisa diharapkan
9. Batasan yang jujur
10. Kalau ada kendala
11. Lisensi dan pihak ketiga

## 1. Apa yang dikerjakan skill ini

Kamu upload footage (misalnya video ngomong ke kamera), Claude mengeditnya seperti editor konten profesional, lalu
mengirim **MP4 60 FPS** yang siap upload. Semua diproses di dalam Claude: kamu cukup chat.

Yang dikerjakan:

- **Potong** jeda, "eh / emm / anu", dan kalimat yang kamu ulang, tanpa memotong kata.
- **Subtitle animasi** yang sinkron per kata, sesuai ucapan asli, aman dari area tombol TikTok/Reels.
- **Zoom dan push-in** yang mengikuti wajah, dengan ritme yang bikin orang tetap nonton.
- **Motion graphic dan transisi** kelas motion designer profesional: motion blur asli, easing halus, teks yang muncul dari mask,
  judul "slam", transisi zoom-through, whip, flash, light leak.
- **Visual dari isi ceritamu.** Claude mencari "gambar" dari tiap kalimat (angka, harga, waktu, perbandingan,
  proses, orang, rahasia, pertumbuhan) lalu merakit scene-nya: orang dengan berbagai pose, kerumunan, 48 benda
  (rumah, toko, uang, jam, grafik, gembok, truk, piala…), label harga yang berayun, gelembung chat, search bar yang
  mengetik, angka yang menghitung, grafik batang, langkah bernomor, dan videomu sendiri di dalam bingkai HP.
- **Efek Reels premium (Depth Pack):** teks raksasa di belakang badanmu, kata-kata yang mengorbit kepala, doodle
  tangan di sekitar kepala, dinding feed dari frame videomu sendiri, camera shake di kata kunci, dan cutout
  (background diganti, badanmu "keluar" dengan outline putih). Background remove diproses lokal, tanpa API berbayar.
- **Premium Pack:** judul gradient yang menyala, koin/centang/bintang 3D mengkilap, pill kaca dengan badge centang,
  badge ikon yang melingkari kepala, kartu foto miring di samping kepala, checklist di atas frame yang di-blur, dan
  latar warna ala poster yang terbuka dari kepalamu.
- **Catatan di sekitar kepala (Note Pack):** label yang mengetik sendiri, selotip kertas yang ditempel pas kamu
  menyebut sesuatu, coretan spidol untuk "dulu… tapi sekarang", kartu catatan bergaris untuk daftar, kata kunci
  raksasa yang distabilo, dan klip/foto milikmu yang ditempel jadi kartu.
- **Musik dan sound effect**, termasuk SFX khas Reels (desir angin, swish, "bloop", swell, whoosh, pop, klik,
  ka-ching kasir, mesin ketik…). Semuanya dibuat dari kode, jadi aman lisensi.
- **Warna asli kalau diminta.** Bilang "jangan ubah warna" atau "warna asli" (misalnya untuk video testimoni):
  grading, grain, vignette, dan efek cahaya dimatikan; subtitle, grafis, dan gerak tetap jalan.

Yang bikin beda:

- **Bukan template.** Tiap video dirancang dari konsep naskahnya sendiri. Dua video dengan gaya yang sama terasa satu
  keluarga, tapi komposisinya beda.
- **Anti-slop.** Skill ini menolak kebiasaan edit "kelihatan AI": teks dobel, teks yang menutupi mata/mulut, kata
  yang tidak kamu ucapkan, emoji di mana-mana, efek tanpa alasan, sound effect di setiap kata, dan grafis yang lewat
  terlalu cepat untuk dibaca. Rencana edit dicek otomatis sebelum dirender.
- **Ritme editor asli.** Tidak ada momen diam terlalu lama, dan hook sudah bergerak di 1,5 detik pertama.
- **36 gaya yang benar-benar beda**, masing-masing dengan font, subtitle, grafis, transisi, dan penutup sendiri.

## 2. Pasang

**Di claude.ai (chat):**

1. Buka pengaturan **Skills**, lalu unggah `kreatorlab-video-editor-v2.4.0.zip`.
2. Pastikan **code execution** (pembuatan file) aktif, dan akses jaringannya mengizinkan npm, PyPI, dan GitHub.
3. Buka chat baru, upload video, lalu tulis permintaanmu.

Di chat baru, model subtitle (±860 MB) dan mesin render diunduh lagi, jadi beberapa menit pertama dipakai untuk itu.

**Di laptop (Claude Code, Codex di aplikasi ChatGPT, Gemini/Antigravity):**

Python, FFmpeg, dan Node.js yang belum ada dipasang otomatis ke folder `.kreatorlab` di folder penggunamu, tanpa hak
admin dan tanpa password, sekitar 1–3 menit. Claude minta izin sekali sebelum memasang. Kalau AI-nya minta izin
jaringan atau akses file, setujui sekali: itu untuk mengunduh alat dan model. Pernah memakai versi lama skill ini?
Alat dan model yang sudah ada dipakai ulang.

## 3. Alur kerja

| Langkah | Yang terjadi | Yang kamu lakukan |
|---|---|---|
| 1. Kirim video | Upload footage (bisa ditambah brand kit, foto/klip tambahan, atau lagu). | Sebut gayanya, atau jawab pertanyaan gaya. |
| 2. Cek cepat | Claude menyiapkan edit lengkapnya, lalu mengirim pratinjau ±10 detik (pembuka, atau bagian paling khas gayanya). | Balas "lanjut", atau sebut yang mau diubah. |
| 3. Video jadi | Claude merender video penuh, mengeceknya, dan mengirim MP4 dengan ringkasan singkat. | Tonton. |
| 4. Revisi | Claude mengubah hanya yang kamu minta dan merender ulang bagian itu. | Sebut detik dan maunya. |

- **Pertanyaan gaya** hanya muncul kalau kamu belum menyebut gaya. Balas nomornya, atau "terserah" biar Claude
  memilihkan yang paling cocok.
- **Cek cepat dilewati** kalau kamu bilang "langsung render" / "langsung aja", atau videonya 20 detik atau kurang.
  Detik yang sudah dipratinjau tidak dirender dua kali, jadi cek cepat tidak bikin lebih lama.
- **Render butuh waktu:** sekitar 3 frame per detik, jadi video 30 detik ≈ 9–10 menit. Claude melanjutkannya sendiri
  sampai selesai.
- **Revisi:** waktu yang kamu sebut adalah waktu di video hasil edit ("detik 5 zoom-nya kurangi"). Sebelum tiap
  revisi, Claude menyimpan cadangan. Hasil revisi kurang pas? Bilang **"balikin yang tadi"**, atau "balikin ke versi
  sebelum musiknya diganti". Revisi tidak pernah mengubah suara atau footage aslimu.
- **Beberapa gaya sekaligus** ("bikin versi IMPACT dan EDITORIAL"): satu MP4 per gaya, isi omongan sama, hanya
  tampilannya yang beda.

## 4. 36 gaya edit

| # | Gaya | Font | Cocok untuk |
|---|---|---|---|
| 1 | **IMPACT** — energik & tegas: judul "slam", subtitle kartu putih + sorotan lime, teks raksasa di belakang kamu | Anton + Montserrat | iklan, promo, hook jualan, bisnis |
| 2 | **SYSTEM** — nuansa tech/AI: subtitle terminal, prompt & chat yang mengetik sendiri | Geist + Geist Mono | tutorial tools, AI, coding, aplikasi |
| 3 | **EDITORIAL** — sinematik & premium: letterbox, grading film, judul serif ala sampul majalah | Playfair Display + Poppins | edukasi tenang, dokumenter, profil |
| 4 | **CREATOR POP** — subtitle outline tebal, stiker die-cut, split-face, cutout badan dengan outline putih | TikTok Sans | personal brand, tips cepat, lifestyle |
| 5 | **MOGRAPH MIX** — wajah + scene motion graphic bergantian, HP 3D, transisi orb & bars. Dua tampilan: **aurora** (cahaya + kaca + gradient) atau **flat** (kertas, warna solid, tanpa gradasi) | Bricolage Grotesque + Manrope | jualan/UMKM, explainer produk, demo aplikasi, kelas online |
| 6 | **STORYTELLER** — mood & warna berubah ikut emosi (kaget, bisik, serius, gelap), search bar & ikon 3D di atas kepala, kata 3D di belakang badan, kaca pembesar, transisi cahaya & iris | Unbounded + Plus Jakarta Sans | "bayangin kalau…", what-if, opini, fakta unik, cerita dramatis |
| 7 | **DEPTH** — ala Reels premium buatan motion designer: teks raksasa di belakang badan, kata-kata mengorbit kepala, doodle tangan, dinding feed, grading terang & bersih | Inter Tight + Instrument Serif | personal brand, kreator, tips & opini, konten "aesthetic" |
| 8 | **LUMEN** — sinematik & bercahaya: grading hangat-gelap, judul gradient yang menyala, huruf tebal + tulisan tangan, koin & centang 3D, pill kaca | Outfit + Ms Madi | bisnis/UMKM, uang, produktivitas, personal brand premium |
| 9 | **POSTER** — tiap momen penting jadi poster: latar bidang warna yang terbuka dari kepala, judul tebal dua warna di belakang badan, badge ikon, kartu miring, checklist | Archivo | edukasi, tips, review, "kayak thumbnail" |
| 10 | **NOTED** — simpel & jelas, kayak catatan di sekitar kepala: label yang mengetik sendiri, selotip kertas, coretan spidol, kartu catatan, kata kunci distabilo | Geist + Geist Mono + Inter Tight | edukasi, penjelasan, daftar & perbandingan, "simpel tapi informatif" |
| 11 | **CLEAN** — simpel & elegan ala Reels edukasi: subtitle dua lapis, wajahmu mengecil jadi lingkaran di halaman putih, ikon garis; warna video asli | Montserrat + Instrument Serif | explainer, edukasi, "bayangin kalau…", tips |
| 12 | **SPOTLIGHT** — halaman gelap dengan satu angka/kata kunci yang menyala lembut, ikon yang muncul satu-satu, momen blur dengan kotak kata; warna video asli | Montserrat + Instrument Serif | angka, waktu, uang, produktivitas |
| 13 | **BOLD** — tegas & padat: kata kunci kapital kuning, momen blur-zoom dengan kotak merah, halaman kuning untuk kalimat penegas; warna video asli | Montserrat | hook kuat, opini, kreator, bisnis |
| 14 | **CALM** — tenang & hangat: serif miring krem, halaman gelap hangat dengan wajahmu di lingkaran, hitam-putih sesaat, kamera paling pelan; warna video asli | Instrument Serif + Montserrat | refleksi, cerita personal, motivasi pelan |
| 15 | **PODCAST** — klip podcast: potongan antar dua jarak kamera, kartu kutipan gelap dengan satu kata kuning, ikon ide di atas kepala; warna video asli | Montserrat + Instrument Serif | podcast, wawancara, ngobrol, opini |
| 16 | **TYPESET** — editan tipografi: kata kecil + satu kata kunci serif italic besar, halaman lilac dengan wajahmu di kartu, daftar bernomor ala spesimen font; warna video asli | Geist + Playfair Display Italic + Inter Tight | kreator & edukator yang mau tampilan "desain" |
| 17 | **MARKER** — lugas & gelap: subtitle putih tebal dengan stabilo kuning, halaman hitam, kata serif raksasa melintas, kamera menyelam ke huruf; warna video asli | Inter Tight + Playfair Display Italic | opini, hook kuat, "kenapa X?", mitos vs fakta |
| 18 | **GRAPHITE** — angka & bukti: halaman grafit + oranye, angka yang menghitung, bar yang terisi, chip ikon, kamera menyelam ke angka; warna video asli | Archivo + Manrope | hitung-hitungan, waktu & uang, budget |
| 19 | **INTERFACE** — cerita lewat layar aplikasi generik: notifikasi, chat per kalimat, pencarian yang mengetik sendiri; warna video asli | Geist + Inter Tight | aplikasi & tools, what-if teknologi, tutorial ringan |
| 20 | **PRESS** — editorial hangat: gambarmu ternyata foto di halaman koran, kamera ke headline dan kutipan; warna video asli | Playfair Display + Instrument Serif + Plus Jakarta Sans | refleksi, cerita personal, esai, opini tenang |
| 21 | **RENUNG** — klip podcast sinematik: warna teal-hangat yang kalem, satu kata besar huruf kecil di dada, adegan sinematik gambar (siluet di bawah lampu jalan, di dermaga, di kerumunan, di jalan panjang, di bawah bintang) | Inter Tight | motivasi kalem, pelajaran hidup dari podcast, "jangan menyerah" |
| 22 | **TINTA** — editorial tinta: kata putih tebal + frasa kunci serif miring merah tua, halaman kertas krem (kutipan, lingkaran merah, kata dicoret lalu ditulis ulang), kartu nama hitam-putih | Inter Tight + Playfair Display Italic | opini, "ternyata…", bisnis & uang, meluruskan mitos |
| 23 | **PIJAR** — neon malam: video gelap kebiruan, 1-3 kata berpendar, kata kunci jadi lampu neon yang berkedip lalu menyala, halaman gelap dengan ikon neon | Inter Tight + Playfair Display Italic | obrolan malam, galau, ambisi, pernyataan dramatis |
| 24 | **KUPAS** — highlight podcast: kata serif tebal Title Case bertingkat (kata kunci kuning), punchline di label merah, halaman kertas tua dengan ikon & kata melingkar, kartu nama tokoh | Fraunces + Inter Tight | klip podcast dengan klaim kuat, cerita sukses & bisnis, tokoh |
| 25 | **KENANG** — kenangan hangat: warna amber dengan grain film, satu kata besar dengan ekor serif miring, adegan sinematik amber (tiang listrik senja, dermaga, jalan) | Inter Tight + Instrument Serif | masa lalu, keluarga, jatuh-bangkit, "dulu aku…" |
| 26 | **SAYUP** — lembut & dreamy: warna pastel pudar dengan kabut pink, satu baris serif miring kecil di atas satu baris tebal, frame lebar utuh, halaman dua baris yang lembut | Instrument Serif + Inter Tight | healing, self-love, nasihat lembut, momen podcast yang pelan |
| 27 | **MISI** — kamu jadi hero game RPG 16-bit: subtitle mengetik di kotak dialog, jendela LV/HP/XP yang terisi tiap kata kunci, daftar quest yang dicentang, LEVEL UP!, halaman pixel (menu pilihan, statistik, peta dunia yang terbangun sendiri), musik chiptune | Press Start 2P + Pixelify Sans | tips & kebiasaan, naik level, belajar skill, "cara…", gaming & teknologi |
| 28 | **BERKAS** — berkas kasus di meja bawah lampu: subtitle diketik di sobekan kertas, kata kunci disensor lalu dibuka merah, map arsip, stempel, papan gabus dengan polaroid-mu + benang merah, laporan yang dilingkari | Courier Prime + Anton | kisah nyata tokoh, jatuh-bangkit, "fakta di balik…", misteri, studi kasus |
| 29 | **SURAU** — senja di serambi masjid Nusantara: zamrud, gading & kuningan, kisi bintang, lengkung mihrab di kalimat penting, lentera bertuliskan frasa, busur matahari ke bulan sabit, halaman naskah iluminasi; bedug, rebana & oud | Cormorant Garamond + Cinzel | nasihat & pengingat, Ramadan & Lebaran, potongan kajian, refleksi keluarga |
| 30 | **GULIR** — feed hitam-putih: kata diketik font mono dengan kursor blok, kata kunci jadi blok putih, angka odometer, gulungan slot, pertanyaan jadi dialog dengan kursor yang ragu | JetBrains Mono | "yapping", hot take, self-improvement, menantang penonton, angka |
| 31 | **BIDIK** — video rumahan handycam 90-an: REC & timecode, garis tracking kaset, gambar krayon anak, kaset berlabel, rekaman dipercepat, TV kayu lama yang dimatikan | VT323 + Kalam | kenangan masa kecil, nostalgia, cerita keluarga, mimpi yang memudar |
| 32 | **TEMPEL** — zine guntingan: videomu ditempel di kertas kraft, subtitle sobekan kertas, huruf surat kaleng, cap stempel, kertas disobek, stiker, kliping koran; gerak stop motion | DM Serif Display + Abril Fatface | rant & hot take, gosip & media sosial, opini tajam yang lucu |
| 33 | **LIPUTAN** — dokumenter pendek: letterbox, subtitle dokumenter, judul bab, tag lokasi, rute di peta malam dengan hujan, bar perbandingan, linimasa, kalender yang habis | Barlow Condensed + Bebas Neue | "bayangin…" tentang orang biasa, quarter-life crisis, tekanan uang |
| 34 | **MANIS** — pastel lembut: pendar pink & lilac, checklist hati, gelembung bicara, jam pasir, busa sabun yang membawa kata, HP dengan pengingatmu sebagai notifikasi | Fredoka + Patrick Hand | motivasi lembut, self-care, kebiasaan kecil, lifestyle |
| 35 | **UBIN** — papan bento: videomu jadi ubin besar di papan krem, ide datang sebagai ubin yang terbalik turun (angka yang menghitung, dua kata yang menyatu, bar, ladang yang tumbuh) | Bricolage Grotesque + Unbounded | bisnis & karier, founder, angka penting, disiplin & tanggung jawab |
| 36 | **GORES** — satu garis kapur yang tak pernah diangkat: piktogram di samping badan yang berubah bentuk (hati jadi api, tetes air, panah naik), ide salah dicoret, bukti dicentang | Inter Tight + Instrument Serif | isi hati, rasa takut, motivasi yang padam, monolog malam |

Cukup sebut nama atau nomornya. Gaya 11–20 tidak mengubah warna videomu, zoom-nya pelan dan halus, dan tidak ada
yang berkedip.

**Gaya 21–26 dibuat khusus untuk klip podcast** (satu kamera, biasanya video landscape 16:9). Videonya otomatis dipotong
penuh ke wajah pembicara (bukan kotak kecil di tengah dengan latar blur), dan tiap gaya punya grading warnanya sendiri.
Selingannya digambar, bukan stok video: adegan sinematik dengan siluet, halaman tinta/neon/kertas tua, frame lebar utuh,
hitam-putih, dan kartu nama untuk tokoh yang disebut. Semua tulisan di layar diambil dari kata-kata pembicara sendiri.
Mau warna video asli? Bilang "jangan ubah warnanya": grading dan lapisan warnanya dilepas.

**Gaya 27–28 adalah gaya bertema**: seluruh videomu jadi satu dunia. **MISI**: kamu jadi hero game RPG 16-bit;
kata kunci yang kamu sebut mengisi bar XP, langkah-langkah jadi daftar quest yang dicentang, puncak ceritanya LEVEL UP!,
dan halaman pixel (menu pilihan, statistik, peta dunia) masuk dengan transisi kotak-kotak pixel. **BERKAS**: ceritamu
jadi berkas kasus; subtitle diketik mesin tik, kata kunci disensor hitam dan baru terbuka saat kamu ucapkan, stempel
dihentak di titik balik, papan gabus memajang videomu sebagai polaroid yang masih bicara dengan kartu dan benang merah,
dan map arsip terbuka ke laporan yang dilingkari. Musik dan efek suaranya dibuat khusus untuk masing-masing (chiptune
untuk MISI; mesin tik, stempel, pin, dan kertas untuk BERKAS). Nama tokoh nyata hanya ditulis kalau jelas terdengar
atau kamu konfirmasi; nama yang salah dengar dipotong dan diganti peran (misalnya MENTOR).

**Gaya 29–36 juga gaya bertema**, tiap gaya dengan subtitle, lapisan, grafis, halaman penuh, transisi, musik, dan
efek suaranya sendiri: lengkung mihrab dan bedug untuk SURAU, kursor dan klik untuk GULIR, kaset dan krayon untuk BIDIK,
gunting dan sobekan kertas untuk TEMPEL, peta dan proyektor untuk LIPUTAN, gelembung dan boop untuk MANIS, klik ubin
dan marimba untuk UBIN, goresan kapur dan detak jantung untuk GORES. SURAU tidak pernah menggambar tulisan Arab atau
ayat; ornamennya hanya geometri dan cahaya.

**Efek kamera untuk semua gaya.** Di satu-dua kalimat kunci, Claude bisa memakai *dolly zoom* (efek vertigo: kamu tetap
di tempat, ruangan di belakangmu menjauh) atau *kepala keluar bingkai* (videomu mengecil jadi kartu dan kepalamu
menembus tepi atasnya, dengan satu kata besar di belakang kepala). Minta saja: "pas aku bilang 'bukti', kasih efek
vertigo" atau "pas bagian penutup, bikin kepalaku keluar dari frame".

## 5. Contoh kalimat

**Mulai edit**
- "Edit video ini pakai gaya IMPACT buat iklan Reels."
- "Potong jedanya, kasih subtitle, zoom di bagian penting." (Claude menanyakan gayanya dulu)
- "Gaya terserah, yang penting rapi." (Claude memilihkan gaya yang paling cocok)
- "Bikin versi EDITORIAL dan versi CREATOR POP dari video yang sama."
- "Potong jeda + subtitle aja, nggak usah grafis."
- "Langsung render aja, nggak usah pratinjau."
- "Ini potongan podcast, bikin kayak klip motivasi sinematik." (RENUNG)

**Gaya dan efek**
- "Pakai MOGRAPH MIX, selingi sama animasi biar nggak muka terus." / "MOGRAPH MIX versi flat aja, jangan pakai gradasi."
- "Ini script storytelling 'bayangin kalau…', pakai STORYTELLER, mood-nya ikutin tanda [kaget] [bisik] di script."
- "Pakai gaya DEPTH." / "Bikin edit ala Reels premium: teks di belakang badan, elemen di sekitar kepala."
- "Taruh tulisan besar di belakang kepalaku pas hook." / "Pas bagian penutup, ganti background-nya biar aku keluar."
- "Pakai gaya LUMEN, bikin glowing kayak iklan course." / "Pakai POSTER, background-nya biru aja."
- "Pakai NOTED, yang simpel aja tapi ada penjelasan di atas kepala."
- "Pas aku bilang 'lagi dan lagi', bikin kata-katanya muter di kepalaku." / "Kasih coretan tangan pas aku bilang 'ternyata'."
- "Bikin kayak klip podcast." / "Pakai GRAPHITE, angkanya dihitung."
- "Ini nasihat buat orang tua, pakai SURAU." / "Pakai GULIR, yang hitam-putih kayak feed."
- "Ini cerita masa kecilku, pakai BIDIK." / "Aku lagi nyinyir, pakai TEMPEL."
- "Ceritanya 'bayangin anak muda pulang kerja', pakai LIPUTAN." / "Pakai MANIS, yang pink lembut."
- "Ini soal bisnis dan karyawan, pakai UBIN." / "Pakai GORES, gambarin api di hatinya."
- "Pas aku bilang 'bukti', kasih efek vertigo." / "Pas penutup, bikin kepalaku keluar dari frame."

**Bahan tambahan**
- "Ini ada 3 foto produk, masukin sebagai b-roll pas aku nyebut produknya."
- "Pas aku nyebut 'horor, sejarah, cara kerja', tempel klip-klip ini di sekitar kepalaku." (kirim klipnya)
- "Pakai lagu ini sebagai musiknya." (lagu milikmu atau yang kamu punya lisensinya)
- "Tulis nama aku 'Rina — Founder' di awal."
- "Ini video testimoni, jangan ubah warna dan kontrasnya."

**Preset Kreator dan brand kit**
- "Simpan preset." (setelah video yang kamu suka jadi)
- "Ini preset kreator aku, edit video ini." (kirim `preset-<nama>.md`)
- "Simpan brand kit aku: warna oranye #E2572B dan hijau tua, nama toko Kopi Senja, CTA 'pesan lewat link di bio'."
- "Ini brand kit aku, edit video ini pakai itu." (kirim `kreatorlab-brand.json`)

**Revisi**
- "Di detik 5 animasinya kecepetan, perlambat ya."
- "Transisinya jangan banyak-banyak." / "Zoom-nya jangan kaget-kaget."
- "Yang 'eh' di detik 12 jangan dipotong, itu bagian lucunya."
- "Bikin yang beda dari video kemarin, lebih kreatif." / "Simpel aja, jangan aneh-aneh."
- "Balikin yang tadi." / "Yang sebelumnya lebih bagus."

## 6. Pengaturan lain

Sebut saja di chat: rasio 9:16 / 16:9 / 1:1 / 4:5 · target durasi · intensitas edit (rendah/sedang/tinggi) · musik
on/off atau lagu sendiri · sound effect halus/sedang/energik · jumlah grafis sedikit/sedang/banyak · transisi
otomatis/tanpa transisi · potong "eh" on/off · warna asli · brand kit · warna brand kamu. Semua gaya selalu dirender
**60 FPS**.

## 7. Preset Kreator dan brand kit

**Preset Kreator (baru di v2.2.0).** Setelah video yang kamu suka jadi, ketik **simpan preset**. Claude menyimpan gaya edit,
setelanmu (efek suara, subtitle, warna asli, dan lainnya), identitas brand, pembuka-penutup, dan ciri khasmu dalam
satu file `preset-<nama>.md`. Kirim file itu bersama video berikutnya: gayanya langsung dipakai, tanpa pertanyaan
gaya dan tanpa pratinjau. Preset yang sama dipakai juga di Motion Graphics dan Motion 3D. Selengkapnya di
[PRESET_KREATOR.md](PRESET_KREATOR.md).

**Brand kit.** Simpan warna, font, nama brand, handle, dan kalimat CTA-mu sekali dalam satu file, `kreatorlab-brand.json`. File yang
sama dipakai di ketiga skill Kreatorlab. Isinya dan cara membuatnya ada di [PRESET_KREATOR.md](PRESET_KREATOR.md) bagian Identitas.

Di Video Editor:
- Upload `kreatorlab-brand.json` bersama videomu, lalu tulis "pakai brand kit aku".
- Warna aksen dipakai untuk sorotan subtitle dan grafis, warna utama untuk tombol, chip, dan elemen kedua. Warna latar
  tidak dipakai karena tiap gaya punya halaman dan latarnya sendiri. Warna yang bikin teks susah dibaca tidak dipakai
  di posisi itu, dan Claude memberi tahu alasannya.
- Font dipakai kalau termasuk empat font bawaan: Plus Jakarta Sans, DM Sans, atau Space Grotesk untuk subtitle dan
  teks kecil, Instrument Serif untuk kata aksen. Judul besar tetap memakai font gayanya, kecuali kamu minta.
- Nama, handle, dan CTA dipakai di kartu penutup dan nama di layar, kalau videonya punya tempat untuk itu.
- Logo belum ditempel otomatis.
- Bisa juga menyimpan kebiasaanmu, misalnya gaya favorit, "selalu warna asli", atau ejaan nama brand di subtitle.
  Minta saja ke Claude, nanti ditambahkan ke file yang sama.
- Brand kit lama dari versi sebelumnya tetap bisa dipakai.

## 8. Hasil yang bisa diharapkan

- Jeda, "eh/emm", dan kalimat ulang dipotong natural; audio dan video tetap sinkron.
- Subtitle sesuai ucapan asli, sinkron per kata, aman dari area tombol TikTok/Reels.
- Suara aslimu tetap dipakai: dibersihkan dan diratakan, bukan diganti AI.
- Grafis yang menjelaskan isi omongan, tidak menutupi wajah, dan tidak mengarang fakta.
- Loudness −14 LUFS dan MP4 H.264, siap upload.
- Setiap hasil dicek otomatis: 60 FPS, durasi, sinkron suara, sinkron subtitle, loudness, frame hitam, anti-slop, ritme.

## 9. Batasan yang jujur

- Butuh rekaman dengan suara orang yang jelas. Musik keras di belakang suara menurunkan akurasi subtitle.
- Footage 30 FPS: gerakan wajah/kamera tetap 30 FPS (frame diulang), sedangkan subtitle, grafis, zoom, dan transisi
  dihitung penuh di 60 FPS. Tidak ada interpolasi frame AI.
- Render 60 FPS dengan motion blur butuh waktu (video 30 detik ≈ 9–10 menit). Video lebih panjang butuh waktu
  sebanding.
- Background remove butuh ±1 detik proses per frame, jadi dipakai di momen pilihan saja (hook, payoff). Hasil terbaik
  dengan background polos dan pencahayaan rata.
- Bukan untuk mengganti suara, membuat avatar, menghapus objek, tracking 3D, atau color grading sinematik penuh.
- Bukan untuk membuat video dari nol. Punya ide atau voice-over tanpa footage? Pakai **Kreatorlab Motion Graphics**
  (explainer 2D) atau **Kreatorlab Motion 3D** (video 3D sinematik).

## 10. Kalau ada kendala

| Yang terjadi | Solusinya |
|---|---|
| Model subtitle tidak bisa diunduh | Tempelkan teks naskahmu di chat; Claude menyelaraskannya dengan suara. |
| Background remove diblokir | Video tetap jadi. Teks yang direncanakan di belakang badan tampil di depan. |
| Render "belum selesai" | Normal untuk video panjang. Claude melanjutkannya sendiri. |
| Nama brand salah eja di subtitle | Sebut ejaan yang benar. Claude memperbaiki tampilannya tanpa mengubah ucapanmu. |
| File terlalu besar untuk diupload | Potong dulu, atau export ulang di 1080p H.264. |
| MP4 hasil terlalu besar untuk diunduh | Minta "kecilkan ukuran filenya". |
| Video iPhone terlihat sedikit lebih gelap/hangat daripada di HP | HP menampilkan HDR; semua video Reels/TikTok memakai SDR. Claude mengonversinya, tapi kilau HDR tidak bisa ikut. |
| Warna videomu berubah padahal tidak mau | Bilang "warna asli" atau "jangan ubah warna". |
| Subtitle menutupi mulut atau grafis kena wajah | Sebut detiknya; Claude memindahkannya. |
| Wajah tidak terdeteksi (misalnya rekaman layar) | Video tetap diedit dengan bingkai tengah. |
| Font brand tidak terpakai | Hanya font bawaan skill yang bisa dipakai. Claude memberi tahu dan memakai font gayanya. |
| Lingkungan tanpa browser | Claude memakai mesin cadangan: potong, zoom, subtitle, dan suara tetap ada, tanpa motion graphic. Claude memberi tahu. |
| Di laptop: AI-nya minta izin jaringan/akses file | Setujui sekali; itu untuk mengunduh alat dan model. |
| Di laptop: pemasangan alat gagal | Claude menyebut alasannya. Biasanya internet, VPN, atau proxy; coba lagi setelah koneksinya beres. |

## 11. Lisensi dan pihak ketiga

- Aturan pemakaian skill dan video buatanmu: [LICENSE.md](LICENSE.md).
- Font, model, pustaka, dan alat pihak ketiga: [CREDITS.md](CREDITS.md). Penting: Remotion gratis untuk perorangan
  dan organisasi sampai 3 orang; perusahaan yang lebih besar memerlukan lisensi Remotion sendiri.
- Footage, foto, dan lagu yang kamu kirim tetap milikmu dan tanggung jawabmu.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠