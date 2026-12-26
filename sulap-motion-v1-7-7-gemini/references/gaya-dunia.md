# Gaya dunia — gaya explainer 5–90

Gaya explainer nomor 5–90 di tabel "Langkah nol" `explainer.md` masing-masing membangun **dunia dengan aturan
visualnya sendiri**, dari gim berpiksel, rekaman kamera video tua, dan mainan bata sampai lukisan cat minyak, papan
tulis kapur, halaman manga, dan grafik data. Semua hukum di `SKILL.md` tetap berlaku penuh: bukan slide,
deterministik, gaya tumbuh dari tema, dan teks yang hidup.

Pilih gaya dari tabel, lalu baca **hanya** berkas detailnya (tautan di kolom Gaya) bersama "Aturan bersama" di sini, sebelum menulis kode. Nuansa, palet, setelan, starter, dan resep teknis tiap gaya ada di berkas detailnya.

## Aturan bersama

- **Nama gaya hanya nama gaya.** Di dalam video, jangan menampilkan logo, UI, font, atau bentuk tokoh khas merek yang namanya dipakai (bata bertonjolan boleh, logo dan minifigurnya tidak; tokoh balok boleh, avatar dan antarmuka gimnya tidak; tekstur piksel buatan sendiri boleh, tekstur dan blok asli gimnya tidak). Nama merek juga tidak ditulis di teks layar maupun naskah, kecuali topik videonya memang tentang merek itu dan user memintanya.
- **Gaya bukan adegan** (Hukum #3). Dari video acuan diambil kulit dan bahasa geraknya: bahan, cahaya, tempo, dan efek. Bila resep gaya menulis alur acuannya (Mainan kayu 3D, Denah 3D, Grafik balap) atau user meminta mengikuti video acuannya persis, susunan, tata letak, gerak, tempo, dan pola audio acuan juga diikuti. Topik, kalimat, angka, dan aset tetap milik sendiri.
- **Titik awal tiap gaya adalah contohnya**, `assets/contoh/<nama-gaya>.html`; gaya resep 38–90 belum punya contoh, jadi titik awalnya starter yang disebut berkas detailnya ditambah contoh terdekat yang disebut resepnya (misalnya `8-bit-pixel-art.html`, `quiz-style.html`). Fungsi, shader, dan setelan yang disebut resep ada di sana, dan contohnya jalan di 16:9 maupun 9:16 (`?r=916`; di salinan proyek tegak cukup `const TEGAK=true`). Salin, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- **Gaya 3D** (Lego, Roblox, Low-Poly 3D, 3D Cutaway, PS1 Game, Liminal Horror, dan gaya 13–17, 21, 23–26, 32, 35–37) dibangun dari `assets/starter-explainer-3d.html`: Three.js r128, rig kamera `SHOTS` yang dilewati `jalur()` (Hermite monoton: kecepatan bersambung di tiap kunci dan tidak melampaui nilai kunci, jadi kamera video 40+ dtk tidak patah di tiap kunci; kamera berhenti hanya di kunci `tahan:true` atau di antara dua kunci sama), pasca-proses `POST.mode` (0 bersih, 1 retro, 2 VHS), `getar()`, `lowpoly()`, `kanvasTeks()`, dan label `tempel()`. Font web yang dipakai tekstur kanvas didaftarkan di `FONT` supaya termuat sebelum tekstur digambar. Tekstur kanvas yang sudah berwarna dipasang di material putih; `color` material yang sama ikut mengalikan warnanya sehingga jauh lebih gelap.
- **Gaya 2D**: 8-Bit Pixel Art dan Pixel Art 16-bit dibangun dari `assets/starter-explainer-piksel.html`; Chalkboard Style, Sketsa pensil, Manga page, Komik pop art, dan Wayang siluet memakai rig starter itu dengan satu kanvas penuh. Stickman dan Quiz Style dari `assets/starter-explainer-panggung.html`. Kartun berkarakter, Cat air, dan Neon gelap dari `assets/starter-explainer-kanvas.html`, sedangkan Grafik balap dari `assets/starter-explainer-data.html`.
- **Kecepatan render**: patokannya ≤ 1 detik per frame di `scripts/render_mp4.py`. Starter 3D bawaan ±0,4–0,6 dtk/frame pada 1920×1080, dan contoh katalog gaya 5–37 0,14–0,48 dtk/frame. Untuk tetap di bawah patokan itu: benda berulang memakai `InstancedMesh`, shadow map paling besar 2048, hanya satu lampu yang membuat bayangan, dan geometri dibuat sekali, bukan per frame.
- **WebGL di lingkungan render.** Sebelum membangun gaya 3D, pastikan Chrome di lingkungan itu bisa menggambar WebGL: render uji 1 detik tidak boleh menghasilkan frame hitam. Kalau gagal, beri tahu user dalam satu kalimat dan tawarkan gaya tanpa WebGL yang paling dekat (misalnya 8-Bit Pixel Art, Pixel Art 16-bit, Stickman, Kartun berkarakter, Chalkboard Style, atau Sketsa pensil).
- **Teks**: ukuran, kontras, dan batas dua lapis teks tetap mengikuti `SKILL.md` dan "Keterbacaan di ponsel" di `explainer.md`. Teks di dalam dunia (papan, layar, HUD) dihitung sebagai objek, bukan lapisan teks, selama tiap papan berisi tiga baris pendek atau kurang.
- **9:16**: teks, angka, HUD, dan subjek utama di zona aman x 70–930, y 150–1500 ("Format media sosial" di `explainer.md`); latar tetap penuh. Kalimat panjang dipecah ke beberapa baris, bukan dikecilkan di bawah ukuran minimum. Kamera 3D tidak cukup diganti W/H (fov Three.js vertikal, jadi lebar pandang menyempit): tiap resep menulis jarak, fov, dan elevasi 9:16-nya.
- **Warna subjek baru**: subjek yang warnanya tidak ada di palet resep (kain, akar, makanan) diberi warna turunan dari warna palet terdekat, dengan kejenuhan dan gelap-terang yang setara.

## Indeks gaya 5–90

| # | Gaya | Cocok untuk |
|---|---|---|
| 5 | [8-Bit Pixel Art](gaya/8-bit-pixel-art.md) | fakta dan angka yang "dikumpulkan", intro kanal gim, konten anak |
| 6 | [Liminal Horror](gaya/liminal-horror.md) | misteri, ruang kosong, teaser yang menegangkan |
| 7 | [Lego](gaya/lego.md) | cerita kota dan kehidupan sehari-hari, siang → malam atau sebelum → sesudah, profesi, konten anak |
| 8 | [PS1 Game](gaya/ps1-game.md) | kehidupan kota, "kenapa…?" sehari-hari, nostalgia gim |
| 9 | [Stickman](gaya/stickman.md) | kebiasaan sehari-hari sebelum-sesudah, "kenapa…?", cerita motivasi, iklan satu tokoh |
| 10 | [Low-Poly 3D](gaya/low-poly-3d.md) | gaya hidup, makanan dan minuman, cerita tempat |
| 11 | [Roblox](gaya/roblox.md) | cerita warga sekota, kebiasaan sehari-hari, uang, kuota, skor, apa pun yang naik-turun |
| 12 | [3D Cutaway](gaya/3d-cutaway.md) | air dan tanah, pipa, akar, "apa yang ada di bawah halaman rumah" |
| 13 | [3D sinematik](gaya/3d-sinematik.md) | antariksa, bencana alam, laut, gurun, benda nyata dari dekat, kesan dokumenter |
| 14 | [Poster retro](gaya/poster-retro.md) | sains dan antariksa, poster wisata, sejarah abad ke-20, iklan bernuansa nostalgia |
| 15 | [Cat minyak](gaya/cat-minyak.md) | sejarah, legenda, bangunan tua, pemandangan alam dramatis |
| 16 | [Diorama 3D](gaya/diorama-3d.md) | gunung api dan bencana, pulau, kota pelabuhan, rute, peristiwa yang menyebar di peta |
| 17 | [3D mengilap](gaya/3d-mengilap.md) | fisika ekstrem, teknologi dan produk, logam mulia, benda istimewa |
| 18 | [Kartun berkarakter](gaya/kartun-berkarakter.md) | sains hewan dan tubuh, "kenapa…?" sehari-hari, anak dan keluarga |
| 19 | [Cat air](gaya/cat-air.md) | geografi dan alam, fenomena langit, perjalanan, konten anak yang lembut |
| 20 | [Neon gelap](gaya/neon-gelap.md) | listrik dan energi, bioluminesensi, petir, dunia mikro, intro dan teaser |
| 21 | [Kertas pop-up](gaya/kertas-pop-up.md) | geografi dan peta, cerita tempat dan benda, sains anak, proses berurutan |
| 22 | [Pixel Art 16-bit](gaya/pixel-art-16-bit.md) | fakta sehari-hari yang dibawakan satu tokoh, "level", intro kanal gim, anak |
| 23 | [Ukiran tembaga berwarna](gaya/ukiran-tembaga-berwarna.md) | sejarah abad ke-17–19, biografi, penemuan, kota dan istana lama |
| 24 | [Mainan kayu 3D](gaya/mainan-kayu-3d.md) | anak dan keluarga, berhitung, warna dan bentuk, kebiasaan baik |
| 25 | [Denah 3D](gaya/denah-3d.md) | agen properti, developer, kontrakan/kos, tata letak toko/kantor/sekolah, renovasi |
| 26 | [3D explainer](gaya/3d-explainer.md) | cara kerja mesin dan alat, meluruskan mitos teknis, "apa isinya?" |
| 27 | [Chalkboard Style](gaya/chalkboard-style.md) | "kenapa…?", rumus dan langkah, materi sekolah, edukasi anak |
| 28 | [Sketsa pensil](gaya/sketsa-pensil.md) | cerita orang pertama, misteri ringan, pengalaman sehari-hari, psikologi |
| 29 | [Manga page](gaya/manga-page.md) | proses bertahap, teknologi dan sains sehari-hari, sebelum-sesudah, remaja |
| 30 | [Quiz Style](gaya/quiz-style.md) | kuis pemancing komentar, tebak fakta, uji pengetahuan produk |
| 31 | [Grafik balap](gaya/grafik-balap.md) | perbandingan dari waktu ke waktu, "siapa menyalip siapa", berita data |
| 32 | [Minecraft Style](gaya/minecraft-style.md) | rekonstruksi kejadian ("ilustrasi"), cerita sekolah/kantor, penonton muda |
| 33 | [Komik pop art](gaya/komik-pop-art.md) | "bagaimana cara kerja…?", proses bertahap, angka dan persen yang dramatis, edukasi remaja |
| 34 | [Wayang siluet](gaya/wayang-siluet.md) | legenda, fenomena langit, sejarah, proses bertahap, anak dan budaya |
| 35 | [Papercraft](gaya/papercraft.md) | "bagaimana… bisa…?", proses sebab-akibat, angka yang tumbuh dari waktu ke waktu, edukasi anak dan sekolah |
| 36 | [Chibi 3D nusantara](gaya/chibi-3d-nusantara.md) | cerita tempat dan kebiasaan sehari-hari, kuliner dan budaya Nusantara, profesi, anak dan sekolah |
| 37 | [Cerita kartun sejarah](gaya/cerita-kartun-sejarah.md) | kisah nyata sejarah, biografi tokoh yang sudah wafat, "kenapa dulu…?", cerita banyak tokoh yang pindah tempat |
| 38 | [Doodle tinta](gaya/doodle-tinta.md) | cerita lucu sehari-hari, "tipe-tipe orang saat…", tips singkat, perbandingan dua tokoh, iklan santai |
| 39 | [POV doodle](gaya/pov-doodle.md) | kebiasaan dan tantangan "hari ke-30", progres, jurnal, pengalaman sehari-hari orang pertama |
| 40 | [Kartun 1930-an](gaya/kartun-1930an.md) | sejarah ringan dan "dulu vs sekarang", asal-usul benda, fakta lucu, iklan nostalgia, intro kanal |
| 41 | [Anime sinematik](gaya/anime-sinematik.md) | cerita reflektif dan motivasi, musim dan cuaca, kota kecil dan perjalanan, sains langit, opener |
| 42 | [Flat vector edukasi](gaya/flat-vector-edukasi.md) | sains dan skala, ekonomi dan angka besar, kesehatan, perbandingan ukuran, "bagaimana jika…?" |
| 43 | [Isometrik datar](gaya/isometrik-datar.md) | cara kerja sistem (logistik, rantai pasok, layanan, sekolah), alur pelanggan, tata kota, data per lokasi |
| 44 | [Whiteboard animation](gaya/whiteboard-animation.md) | explainer bisnis dan proses, presentasi jualan, langkah-langkah, ringkasan buku, edukasi dewasa |
| 45 | [Gambar krayon](gaya/gambar-krayon.md) | konten anak dan parenting, kenangan masa kecil, cerita lugu, fakta sederhana, iklan keluarga |
| 46 | [Buku cerita anak](gaya/buku-cerita-anak.md) | dongeng dan cerita anak, nilai kebaikan, cerita sebelum tidur, sains anak yang lembut, iklan keluarga |
| 47 | [Cukil kayu](gaya/cukil-kayu.md) | kisah perjuangan, buruh dan petani, sejarah pergerakan, cerita rakyat, isu sosial, poster ajakan |
| 48 | [Risograf](gaya/risograf.md) | tips dan daftar, fakta gaya hidup, musik dan acara, promo produk anak muda, desain |
| 49 | [Ukiyo-e](gaya/ukiyo-e.md) | laut, cuaca, dan musim; cerita perjalanan dan tempat; legenda; fakta alam yang tenang namun dramatis |
| 50 | [Art Deco](gaya/art-deco.md) | produk premium dan perhiasan, sejarah 1920–30-an, gedung dan arsitektur, undangan dan acara, angka mewah |
| 51 | [Poster Swiss](gaya/poster-swiss.md) | angka dan statistik, definisi dan istilah, langkah berurutan, pengumuman acara, teknologi dan desain |
| 52 | [Mural grafiti](gaya/mural-grafiti.md) | budaya anak muda, musik dan olahraga jalanan, kota dan kampung, ajakan dan kampanye sosial, promo berani |
| 53 | [Lukisan tinta](gaya/lukisan-tinta.md) | filosofi dan kebiasaan baik, sejarah Asia, alam dan musim, kutipan dan renungan, teh, kopi, kerajinan |
| 54 | [Koran tua](gaya/koran-tua.md) | sejarah abad ke-20, "pada hari ini", peristiwa dan penemuan besar, mitos lawas yang diluruskan |
| 55 | [Poster film lukis](gaya/poster-film-lukis.md) | kisah heroik dan petualangan, sejarah yang dramatis, teaser dan pembuka acara, promo sinematik, legenda |
| 56 | [Lukisan kaca Cirebon](gaya/lukisan-kaca-cirebon.md) | budaya dan kerajinan Nusantara, cerita rakyat, sejarah kota pesisir, batik dan motif, konten anak dan sekolah |
| 57 | [Plastisin](gaya/plastisin.md) | cerita lucu sehari-hari, "kenapa…?" ringan, konten anak, iklan satu tokoh yang ramah |
| 58 | [Rajutan & flanel](gaya/rajutan-flanel.md) | cerita keluarga dan anak, kebiasaan baik, dongeng pendek, kerajinan dan produk rumahan |
| 59 | [Balon tiup](gaya/balon-tiup.md) | perayaan, promo dan pengumuman, angka pencapaian, intro kanal, konten anak |
| 60 | [Figur vinyl](gaya/figur-vinyl.md) | perkenalan tim atau persona, "5 tipe…", seri koleksi, peluncuran produk, profesi |
| 61 | [Dunia permen](gaya/dunia-permen.md) | kuliner manis, promo toko kue dan jajanan, konten anak, hadiah dan angka yang menyenangkan |
| 62 | [Terarium](gaya/terarium.md) | alam dan ekosistem, siklus air, tanaman dan berkebun, kesehatan mental yang tenang |
| 63 | [Miniatur tilt-shift](gaya/miniatur-tilt-shift.md) | kehidupan kota, transportasi, logistik, "sehari di…", data penduduk dan mobilitas |
| 64 | [Kamar isometrik 3D](gaya/kamar-isometrik-3d.md) | rutinitas, produktivitas, kerja dari rumah, kamar kos, tips rumah tangga |
| 65 | [Maket putih](gaya/maket-putih.md) | rencana kota dan kawasan, properti dan pembangunan, proyek publik, tata ruang |
| 66 | [Cetak biru](gaya/cetak-biru.md) | cara kerja mesin, alat, dan bangunan; aliran di dalam pompa, AC, mesin; proses rekayasa langkah demi langkah |
| 67 | [Peta relief merah](gaya/peta-relief-merah.md) | sejarah wilayah dan perang, penyebaran wabah/bahasa/kerajaan, data per provinsi atau negara, bencana yang meluas |
| 68 | [Dunia kristal](gaya/dunia-kristal.md) | proses bertingkat, sumber daya dan energi, batuan dan mineral, fantasi edukatif, rangkuman beberapa poin |
| 69 | [Mikroskopis 3D](gaya/mikroskopis-3d.md) | tubuh dan kesehatan (imun, darah, virus), biologi sekolah, kuman dan kebersihan, bahan aktif produk (ilustrasi) |
| 70 | [HUD hologram](gaya/hud-hologram.md) | data dan statistik, teknologi, AI, keamanan siber, "kenapa angkanya naik?", intro dan teaser |
| 71 | [Kaca & krom](gaya/kaca-krom.md) | fitur dan manfaat produk digital, fintech dan aplikasi (ilustrasi), branding, opener dan intro |
| 72 | [Zoom bumi](gaya/zoom-bumi.md) | lokasi peristiwa, cerita kota dan tempat, pembuka perjalanan atau berita, usaha lokal (ilustrasi) |
| 73 | [Relief candi](gaya/relief-candi.md) | sejarah dan legenda Nusantara, cerita rakyat, kisah berurutan, budaya, asal-usul tradisi |
| 74 | [VHS 80-an](gaya/vhs-80an.md) | nostalgia, "dulu vs sekarang", sejarah keluarga dan acara, tren 80–90-an, iklan kenangan |
| 75 | [Film bisu](gaya/film-bisu.md) | sejarah penemuan, "dulu orang…", kisah lucu sebab-akibat, kebiasaan yang dilebih-lebihkan, teaser |
| 76 | [Terminal hijau](gaya/terminal-hijau.md) | internet, data, keamanan siber, "apa yang terjadi saat…", misteri, teaser |
| 77 | [Synthwave](gaya/synthwave.md) | teknologi dan masa depan, "dulu kita membayangkan…", intro kanal, musik, perjalanan dan kecepatan |
| 78 | [Arcade vektor](gaya/arcade-vektor.md) | antariksa dan fisika gerak, angka yang dihitung naik, "level", intro kanal gim, teaser teknologi |
| 79 | [Gim genggam 4 warna](gaya/gim-genggam-4-warna.md) | fakta dan angka yang "dikumpulkan", nostalgia masa kecil, "level", konten anak, intro kanal gim |
| 80 | [Visual novel](gaya/visual-novel.md) | cerita orang pertama, "kenapa…?" sehari-hari, kuis pilihan, tips sekolah dan kerja, iklan satu tokoh |
| 81 | [Siluet senja](gaya/siluet-senja.md) | refleksi dan cerita pribadi, kebiasaan harian dan waktu ("ke mana perginya 3 jam?"), nostalgia, kesehatan mental |
| 82 | [Peta perjalanan](gaya/peta-perjalanan.md) | mudik dan perjalanan, ekspedisi dan jalur dagang sejarah, rute pengiriman, "seberapa jauh…?", promo wisata |
| 83 | [Perbandingan ukuran](gaya/perbandingan-ukuran.md) | "seberapa besar…?", hewan terbesar-terkecil, gedung dan gunung, planet dan bintang, sel sampai virus, ukuran produk |
| 84 | [Timeline sejarah](gaya/timeline-sejarah.md) | sejarah negara dan kota, riwayat penemuan, biografi tokoh yang sudah wafat, "dulu vs sekarang" lintas dekade |
| 85 | [Angka besar kinetik](gaya/angka-besar-kinetik.md) | fakta berangka, statistik dan persen, intro dan opener, iklan satu angka hasil, rekap tahunan |
| 86 | [Diagram jaringan](gaya/diagram-jaringan.md) | internet dan pembayaran, penyebaran hoaks atau penyakit, rantai pasok, struktur organisasi, hubungan antartokoh |
| 87 | [Chat HP](gaya/chat-hp.md) | iklan bergaya chat, salah paham sehari-hari, tips tanya-jawab, cerita lucu dan drama ringan |
| 88 | [Tier list](gaya/tier-list.md) | peringkat makanan, wisata, alat, kebiasaan; pemancing komentar; ulasan seri |
| 89 | [Sebelum–sesudah](gaya/sebelum-sesudah.md) | renovasi, bersih-bersih, kebiasaan yang mengubah keadaan, hasil jasa yang bisa dibuktikan, kota dulu dan kini |
| 90 | [Batik bergerak](gaya/batik-bergerak.md) | budaya dan kerajinan Nusantara, sejarah daerah, cerita rakyat, intro dan opener bernuansa lokal, promo acara budaya |

Contoh yang bisa dijalankan untuk gaya 5–37 ada di `assets/contoh/`, satu berkas per gaya; gaya resep 38–90
tidak punya contoh, titik awalnya starter dan contoh terdekat yang disebut resepnya. Palet, huruf, dan setelan tiap resep dipakai apa adanya; yang tumbuh dari tema adalah dunia, topik, dan teksnya.
Kata **acuan** = contoh asli patokan tampilan gaya itu; acuannya tidak ikut di paket, jadi patokannya palet, setelan, dan contoh tadi.

## Detail Files

Gaya 5–12: buka dengan `muse.read` hanya berkas gaya yang dipilih, setelah membaca "Aturan bersama" di atas:

- `references/gaya/8-bit-pixel-art.md` — 8-Bit Pixel Art (5): grid 160×90, huruf bitmap 3×5, tabel `AKSI` tanpa VO.
- `references/gaya/liminal-horror.md` — Liminal Horror (6): VHS 0,24 resolusi tanpa garis scan, cahaya dipanggang ke verteks, OSD VT323.
- `references/gaya/lego.md` — Lego (7): kota bata mulus, `bata()`/`gedung()`/`lampu()`, siang→malam lavender, figur bata berwajah kanvas.
- `references/gaya/ps1-game.md` — PS1 Game (8): blur jauh dari lapis `rtMip`, `getar()` 4 px, kepala gim 32-bit.
- `references/gaya/stickman.md` — Stickman (9): malam sebagai multiply, letupan emas, `ik()` dua tulang, caption serif emas.
- `references/gaya/low-poly-3d.md` — Low-Poly 3D (10): blur berpita fokus, atap pelana `pelana()`, manusia `tokoh(o)`.
- `references/gaya/roblox.md` — Roblox (11): skala dunia `SK`, `BIDIKAN` ±2 dtk, `eks()`, cincin `cincin()`, pembuka "Di kota ini...".
- `references/gaya/3d-cutaway.md` — 3D Cutaway (12): penampang tanah terpotong, lapisan miring se-elevasi kamera, caption di `JANGKAR`.

Gaya 13–90: satu berkas per gaya di `references/gaya/` (tautan di kolom Gaya pada tabel). Buka indeks rentangnya dengan `muse.read` untuk memetakan pilihan sebelum membuka berkas gaya; tiap indeks berisi satu paragraf per gaya beserta starter-nya:

- `references/gaya-13-37.md` — indeks gaya 13–37: 3d-sinematik, poster-retro, cat-minyak, diorama-3d, 3d-mengilap, kartun-berkarakter, cat-air, neon-gelap, kertas-pop-up, pixel-art-16-bit, ukiran-tembaga-berwarna, mainan-kayu-3d, denah-3d, 3d-explainer, chalkboard-style, sketsa-pensil, manga-page, quiz-style, grafik-balap, minecraft-style, komik-pop-art, wayang-siluet, papercraft, chibi-3d-nusantara, cerita-kartun-sejarah.
- `references/gaya-38-56.md` — indeks gaya 38–56: doodle-tinta, pov-doodle, kartun-1930an, anime-sinematik, flat-vector-edukasi, isometrik-datar, whiteboard-animation, gambar-krayon, buku-cerita-anak, cukil-kayu, risograf, ukiyo-e, art-deco, poster-swiss, mural-grafiti, lukisan-tinta, koran-tua, poster-film-lukis, lukisan-kaca-cirebon.
- `references/gaya-57-73.md` — indeks gaya 57–73: plastisin, rajutan-flanel, balon-tiup, figur-vinyl, dunia-permen, terarium, miniatur-tilt-shift, kamar-isometrik-3d, maket-putih, cetak-biru, peta-relief-merah, dunia-kristal, mikroskopis-3d, hud-hologram, kaca-krom, zoom-bumi, relief-candi.
- `references/gaya-74-90.md` — indeks gaya 74–90: vhs-80an, film-bisu, terminal-hijau, synthwave, arcade-vektor, gim-genggam-4-warna, visual-novel, siluet-senja, peta-perjalanan, perbandingan-ukuran, timeline-sejarah, angka-besar-kinetik, diagram-jaringan, chat-hp, tier-list, sebelum-sesudah, batik-bergerak.
