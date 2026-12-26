# Gaya dunia — gaya explainer 5–90

Setiap gaya nomor 5–90 di tabel "Langkah nol" `explainer.md` membangun **dunia dengan aturan visualnya sendiri** — dari gim berpiksel, rekaman kamera video tua, dan mainan bata sampai lukisan cat minyak, papan tulis kapur, halaman manga, dan grafik data. Semua hukum di `SKILL.md` tetap berlaku penuh: bukan slide, deterministik, gaya tumbuh dari tema, dan teks yang hidup.

**Cara pakai:** pilih dari indeks (*Cocok untuk*), lalu baca **satu** resepnya di `references/gaya/` (tautan pada nama gaya). Resep itu otoritatif untuk nuansa/palet/huruf/setelan; indeks hanya penunjuk. Jangan muat semua resep sekaligus.

## Aturan bersama

- **Nama gaya hanya nama gaya.** Di dalam video jangan tampilkan logo, UI, font, atau bentuk tokoh khas merek yang namanya dipakai: tonjolan bata boleh, logo dan minifigur tidak; tokoh balok boleh, avatar dan antarmuka gimnya tidak; tekstur piksel buatan sendiri boleh, tekstur dan blok asli gimnya tidak. Nama merek juga tidak ditulis di teks layar maupun naskah, kecuali topiknya memang tentang merek itu dan user memintanya.
- **Gaya bukan adegan** (Hukum #3). Dari video acuan diambil kulit dan bahasa geraknya: bahan, cahaya, tempo, dan efek. Bila resep gaya menulis alur acuannya (Mainan kayu 3D, Denah 3D, Grafik balap) atau user meminta mengikuti video acuannya persis, susunan, tata letak, gerak, tempo, dan pola audio acuan juga diikuti. Topik, kalimat, angka, dan aset tetap milik sendiri.
- **Titik awal tiap gaya adalah contohnya**, `assets/contoh/<nama-gaya>.html`. Contoh yang bisa dijalankan ada untuk gaya 5–37 (satu berkas per gaya, 33 berkas); gaya 38–90 tidak punya contoh, titik awalnya starter di kolom Starter ditambah contoh terdekat yang disebut resepnya (misalnya `8-bit-pixel-art.html`, `quiz-style.html`). Fungsi, shader, dan setelan yang disebut resep ada di contohnya, dan contoh jalan di 16:9 maupun 9:16 (`?r=916`; di salinan proyek tegak cukup `const TEGAK=true`). Salin, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- **Palet, huruf, dan setelan di tiap resep adalah bagian dari gayanya**, jadi dipakai apa adanya. Yang tumbuh dari tema adalah dunia, topik, dan teksnya. Kata **acuan** di resep berarti contoh asli yang menjadi patokan tampilan gaya itu. Acuannya tidak ikut di paket, jadi patokan tampilannya adalah palet, setelan, dan contoh tadi.
- **Gaya 3D** (Lego, Roblox, Low-Poly 3D, 3D Cutaway, PS1 Game, Liminal Horror, dan gaya 13–17, 21, 23–26, 32, 35–37) dibangun dari `assets/starter-explainer-3d.html`: Three.js r128, rig kamera `SHOTS` yang dilewati `jalur()` (Hermite monoton: kecepatan bersambung di tiap kunci dan tidak melampaui nilai kunci, jadi kamera video 40+ dtk tidak patah di tiap kunci; kamera berhenti hanya di kunci `tahan:true` atau di antara dua kunci sama), pasca-proses `POST.mode` (0 bersih, 1 retro, 2 VHS), `getar()`, `lowpoly()`, `kanvasTeks()`, dan label `tempel()`. Font web tekstur kanvas didaftarkan di `FONT` agar termuat sebelum digambar. Tekstur kanvas berwarna dipasang di material putih (`color` material mengalikan warnanya, jadi lebih gelap).
- **Gaya 2D**: 8-Bit Pixel Art dan Pixel Art 16-bit dibangun dari `assets/starter-explainer-piksel.html`; Chalkboard Style, Sketsa pensil, Manga page, Komik pop art, dan Wayang siluet memakai rig starter itu dengan satu kanvas penuh. Stickman dan Quiz Style dari `assets/starter-explainer-panggung.html`. Kartun berkarakter, Cat air, dan Neon gelap dari `assets/starter-explainer-kanvas.html`, sedangkan Grafik balap dari `assets/starter-explainer-data.html`.
- **Kecepatan render**: patokannya ≤ 1 detik per frame di `scripts/render_mp4.py`. Starter 3D bawaan ±0,4–0,6 dtk/frame pada 1920×1080, dan contoh katalog gaya 5–37 0,14–0,48 dtk/frame. Untuk tetap di bawah patokan itu: benda berulang memakai `InstancedMesh`, shadow map paling besar 2048, hanya satu lampu yang membuat bayangan, dan geometri dibuat sekali, bukan per frame.
- **WebGL di lingkungan render.** Sebelum membangun gaya 3D, pastikan Chrome di lingkungan itu bisa menggambar WebGL: render uji 1 detik tidak boleh menghasilkan frame hitam. Kalau gagal, beri tahu user dalam satu kalimat dan tawarkan gaya tanpa WebGL yang paling dekat (misalnya 8-Bit Pixel Art, Pixel Art 16-bit, Stickman, Kartun berkarakter, Chalkboard Style, atau Sketsa pensil).
- **Teks**: ukuran, kontras, dan batas dua lapis teks tetap mengikuti `SKILL.md` dan "Keterbacaan di ponsel" di `explainer.md`. Teks di dalam dunia (papan, layar, HUD) dihitung sebagai objek, bukan lapisan teks, selama tiap papan berisi tiga baris pendek atau kurang.
- **9:16**: teks, angka, HUD, dan subjek utama di zona aman x 70–930, y 150–1500 ("Format media sosial" di `explainer.md`); latar tetap penuh. Kalimat panjang dipecah ke beberapa baris, bukan dikecilkan di bawah ukuran minimum. Kamera 3D tidak cukup diganti W/H (fov Three.js vertikal, jadi lebar pandang menyempit): tiap resep menulis jarak, fov, dan elevasi 9:16-nya.
- **Warna subjek baru**: subjek yang warnanya tidak ada di palet resep (kain, akar, makanan) diberi warna turunan dari warna palet terdekat, dengan kejenuhan dan gelap-terang yang setara.

Kolom Starter disingkat: `3d`/`piksel`/`panggung`/`kanvas`/`data` = `starter-explainer-<itu>.html`; `rig` = rig starter itu satu kanvas penuh. Nama lengkap ada di resepnya.

## Indeks gaya 5–90

| # | Gaya | Cocok untuk | Starter |
|---|---|---|---|
| 5 | [8-Bit Pixel Art](gaya/8-bit-pixel-art.md) | fakta dan angka yang "dikumpulkan", intro kanal gim, konten anak | piksel |
| 6 | [Liminal Horror](gaya/liminal-horror.md) | misteri, ruang kosong, teaser yang menegangkan | 3d |
| 7 | [Lego](gaya/lego.md) | cerita kota dan kehidupan sehari-hari, siang → malam atau sebelum → sesudah | 3d |
| 8 | [PS1 Game](gaya/ps1-game.md) | kehidupan kota, "kenapa…?" sehari-hari, nostalgia gim | 3d |
| 9 | [Stickman](gaya/stickman.md) | kebiasaan sehari-hari sebelum-sesudah, "kenapa…?", cerita motivasi… | panggung |
| 10 | [Low-Poly 3D](gaya/low-poly-3d.md) | gaya hidup, makanan dan minuman, cerita tempat | 3d |
| 11 | [Roblox](gaya/roblox.md) | cerita warga sekota, kebiasaan sehari-hari, uang, kuota, skor, apa pun yang naik-turun | 3d |
| 12 | [3D Cutaway](gaya/3d-cutaway.md) | air dan tanah, pipa, akar, "apa yang ada di bawah halaman rumah" | 3d |
| 13 | [3D sinematik](gaya/3d-sinematik.md) | antariksa, bencana alam, laut, gurun, benda nyata dari dekat, kesan dokumenter | 3d |
| 14 | [Poster retro](gaya/poster-retro.md) | sains dan antariksa, poster wisata, sejarah abad ke-20, iklan bernuansa nostalgia | 3d |
| 15 | [Cat minyak](gaya/cat-minyak.md) | sejarah, legenda, bangunan tua, pemandangan alam dramatis | 3d |
| 16 | [Diorama 3D](gaya/diorama-3d.md) | gunung api dan bencana, pulau, kota pelabuhan, rute | 3d |
| 17 | [3D mengilap](gaya/3d-mengilap.md) | fisika ekstrem, teknologi dan produk, logam mulia, benda istimewa | 3d |
| 18 | [Kartun berkarakter](gaya/kartun-berkarakter.md) | sains hewan dan tubuh, "kenapa…?" sehari-hari, anak dan keluarga | kanvas |
| 19 | [Cat air](gaya/cat-air.md) | geografi dan alam, fenomena langit, perjalanan, konten anak yang lembut | kanvas |
| 20 | [Neon gelap](gaya/neon-gelap.md) | listrik dan energi, bioluminesensi, petir, dunia mikro, intro dan teaser | kanvas |
| 21 | [Kertas pop-up](gaya/kertas-pop-up.md) | geografi dan peta, cerita tempat dan benda, sains anak, proses berurutan | 3d |
| 22 | [Pixel Art 16-bit](gaya/pixel-art-16-bit.md) | fakta sehari-hari yang dibawakan satu tokoh, "level", intro kanal gim… | piksel |
| 23 | [Ukiran tembaga berwarna](gaya/ukiran-tembaga-berwarna.md) | sejarah abad ke-17–19, biografi, penemuan, kota dan istana lama | 3d |
| 24 | [Mainan kayu 3D](gaya/mainan-kayu-3d.md) | anak dan keluarga, berhitung, warna dan bentuk, kebiasaan baik | 3d |
| 25 | [Denah 3D](gaya/denah-3d.md) | agen properti, developer, kontrakan/kos | 3d |
| 26 | [3D explainer](gaya/3d-explainer.md) | cara kerja mesin dan alat, meluruskan mitos teknis, "apa isinya?" | 3d |
| 27 | [Chalkboard Style](gaya/chalkboard-style.md) | "kenapa…?", rumus dan langkah, materi sekolah, edukasi anak | rig piksel |
| 28 | [Sketsa pensil](gaya/sketsa-pensil.md) | cerita orang pertama, misteri ringan, pengalaman sehari-hari, psikologi | rig piksel |
| 29 | [Manga page](gaya/manga-page.md) | proses bertahap, teknologi dan sains sehari-hari, sebelum-sesudah… | rig piksel |
| 30 | [Quiz Style](gaya/quiz-style.md) | kuis pemancing komentar, tebak fakta, uji pengetahuan produk | panggung |
| 31 | [Grafik balap](gaya/grafik-balap.md) | perbandingan dari waktu ke waktu, "siapa menyalip siapa", berita data | data |
| 32 | [Minecraft Style](gaya/minecraft-style.md) | rekonstruksi kejadian ("ilustrasi"), cerita sekolah/kantor, penonton muda | 3d |
| 33 | [Komik pop art](gaya/komik-pop-art.md) | "bagaimana cara kerja…?", proses bertahap | rig piksel |
| 34 | [Wayang siluet](gaya/wayang-siluet.md) | legenda, fenomena langit, sejarah, proses bertahap, anak dan budaya | rig piksel |
| 35 | [Papercraft](gaya/papercraft.md) | "bagaimana… bisa…?", proses sebab-akibat, angka yang tumbuh dari waktu ke waktu | 3d |
| 36 | [Chibi 3D nusantara](gaya/chibi-3d-nusantara.md) | cerita tempat dan kebiasaan sehari-hari, kuliner dan budaya Nusantara… | 3d |
| 37 | [Cerita kartun sejarah](gaya/cerita-kartun-sejarah.md) | kisah nyata sejarah, biografi tokoh yang sudah wafat, "kenapa dulu…?" | 3d |
| 38 | [Doodle tinta](gaya/doodle-tinta.md) | cerita lucu sehari-hari, "tipe-tipe orang saat…", tips singkat… | panggung |
| 39 | [POV doodle](gaya/pov-doodle.md) | kebiasaan dan tantangan "hari ke-30", progres, jurnal | rig piksel |
| 40 | [Kartun 1930-an](gaya/kartun-1930an.md) | sejarah ringan dan "dulu vs sekarang", asal-usul benda, fakta lucu… | kanvas |
| 41 | [Anime sinematik](gaya/anime-sinematik.md) | cerita reflektif dan motivasi, musim dan cuaca, kota kecil | kanvas |
| 42 | [Flat vector edukasi](gaya/flat-vector-edukasi.md) | sains dan skala, ekonomi dan angka besar, kesehatan, perbandingan ukuran | panggung |
| 43 | [Isometrik datar](gaya/isometrik-datar.md) | cara kerja sistem (logistik, rantai pasok, layanan, sekolah) | data |
| 44 | [Whiteboard animation](gaya/whiteboard-animation.md) | explainer bisnis dan proses, presentasi jualan, langkah-langkah… | rig piksel |
| 45 | [Gambar krayon](gaya/gambar-krayon.md) | konten anak dan parenting, kenangan masa kecil, cerita lugu, fakta sederhana | rig piksel |
| 46 | [Buku cerita anak](gaya/buku-cerita-anak.md) | dongeng dan cerita anak, nilai kebaikan, cerita sebelum tidur, sains anak yang lembut | kanvas |
| 47 | [Cukil kayu](gaya/cukil-kayu.md) | kisah perjuangan, buruh dan petani, sejarah pergerakan, cerita rakyat… | 3d |
| 48 | [Risograf](gaya/risograf.md) | tips dan daftar, fakta gaya hidup, musik dan acara, promo produk anak muda | rig piksel |
| 49 | [Ukiyo-e](gaya/ukiyo-e.md) | laut, cuaca, dan musim; cerita perjalanan dan tempat; legenda | kanvas |
| 50 | [Art Deco](gaya/art-deco.md) | produk premium dan perhiasan, sejarah 1920–30-an, gedung dan arsitektur | rig piksel |
| 51 | [Poster Swiss](gaya/poster-swiss.md) | angka dan statistik, definisi dan istilah, langkah berurutan… | data |
| 52 | [Mural grafiti](gaya/mural-grafiti.md) | budaya anak muda, musik dan olahraga jalanan, kota dan kampung | rig piksel |
| 53 | [Lukisan tinta](gaya/lukisan-tinta.md) | filosofi dan kebiasaan baik, sejarah Asia, alam dan musim, kutipan dan renungan | kanvas |
| 54 | [Koran tua](gaya/koran-tua.md) | sejarah abad ke-20, "pada hari ini", peristiwa dan penemuan besar… | rig piksel |
| 55 | [Poster film lukis](gaya/poster-film-lukis.md) | kisah heroik dan petualangan, sejarah yang dramatis, teaser dan pembuka acara | 3d |
| 56 | [Lukisan kaca Cirebon](gaya/lukisan-kaca-cirebon.md) | budaya dan kerajinan Nusantara, cerita rakyat, sejarah kota pesisir… | rig piksel |
| 57 | [Plastisin](gaya/plastisin.md) | cerita lucu sehari-hari, "kenapa…?" ringan, konten anak | 3d |
| 58 | [Rajutan & flanel](gaya/rajutan-flanel.md) | cerita keluarga dan anak, kebiasaan baik, dongeng pendek, kerajinan dan produk rumahan | 3d |
| 59 | [Balon tiup](gaya/balon-tiup.md) | perayaan, promo dan pengumuman, angka pencapaian, intro kanal, konten anak | 3d |
| 60 | [Figur vinyl](gaya/figur-vinyl.md) | perkenalan tim atau persona, "5 tipe…", seri koleksi, peluncuran produk | 3d |
| 61 | [Dunia permen](gaya/dunia-permen.md) | kuliner manis, promo toko kue dan jajanan, konten anak | 3d |
| 62 | [Terarium](gaya/terarium.md) | alam dan ekosistem, siklus air, tanaman dan berkebun, kesehatan mental… | 3d |
| 63 | [Miniatur tilt-shift](gaya/miniatur-tilt-shift.md) | kehidupan kota, transportasi, logistik, "sehari di…", data penduduk dan mobilitas | 3d |
| 64 | [Kamar isometrik 3D](gaya/kamar-isometrik-3d.md) | rutinitas, produktivitas, kerja dari rumah, kamar kos, tips rumah tangga | 3d |
| 65 | [Maket putih](gaya/maket-putih.md) | rencana kota dan kawasan, properti dan pembangunan, proyek publik, tata ruang | 3d |
| 66 | [Cetak biru](gaya/cetak-biru.md) | cara kerja mesin, alat, dan bangunan | 3d |
| 67 | [Peta relief merah](gaya/peta-relief-merah.md) | sejarah wilayah dan perang, penyebaran wabah/bahasa/kerajaan | 3d |
| 68 | [Dunia kristal](gaya/dunia-kristal.md) | proses bertingkat, sumber daya dan energi, batuan dan mineral, fantasi edukatif | 3d |
| 69 | [Mikroskopis 3D](gaya/mikroskopis-3d.md) | tubuh dan kesehatan (imun, darah, virus), biologi sekolah, kuman dan kebersihan | 3d |
| 70 | [HUD hologram](gaya/hud-hologram.md) | data dan statistik, teknologi, AI, keamanan siber, "kenapa angkanya naik?" | kanvas |
| 71 | [Kaca & krom](gaya/kaca-krom.md) | fitur dan manfaat produk digital, fintech dan aplikasi (ilustrasi) | 3d |
| 72 | [Zoom bumi](gaya/zoom-bumi.md) | lokasi peristiwa, cerita kota dan tempat, pembuka perjalanan atau berita | 3d |
| 73 | [Relief candi](gaya/relief-candi.md) | sejarah dan legenda Nusantara, cerita rakyat, kisah berurutan, budaya… | 3d |
| 74 | [VHS 80-an](gaya/vhs-80an.md) | nostalgia, "dulu vs sekarang", sejarah keluarga dan acara, tren 80–90-an | 3d |
| 75 | [Film bisu](gaya/film-bisu.md) | sejarah penemuan, "dulu orang…", kisah lucu sebab-akibat | panggung |
| 76 | [Terminal hijau](gaya/terminal-hijau.md) | internet, data, keamanan siber, "apa yang terjadi saat…", misteri, teaser | kanvas |
| 77 | [Synthwave](gaya/synthwave.md) | teknologi dan masa depan, "dulu kita membayangkan…", intro kanal, musik | kanvas |
| 78 | [Arcade vektor](gaya/arcade-vektor.md) | antariksa dan fisika gerak, angka yang dihitung naik, "level", "level" | kanvas |
| 79 | [Gim genggam 4 warna](gaya/gim-genggam-4-warna.md) | fakta dan angka yang "dikumpulkan", nostalgia masa kecil, "level" | piksel |
| 80 | [Visual novel](gaya/visual-novel.md) | cerita orang pertama, "kenapa…?" sehari-hari, kuis pilihan, tips sekolah dan kerja | kanvas |
| 81 | [Siluet senja](gaya/siluet-senja.md) | refleksi dan cerita pribadi, kebiasaan harian dan waktu | panggung |
| 82 | [Peta perjalanan](gaya/peta-perjalanan.md) | mudik dan perjalanan, ekspedisi dan jalur dagang sejarah, rute pengiriman | kanvas |
| 83 | [Perbandingan ukuran](gaya/perbandingan-ukuran.md) | "seberapa besar…?", hewan terbesar-terkecil, gedung dan gunung, planet dan bintang | 3d |
| 84 | [Timeline sejarah](gaya/timeline-sejarah.md) | sejarah negara dan kota, riwayat penemuan, biografi tokoh yang sudah… | data |
| 85 | [Angka besar kinetik](gaya/angka-besar-kinetik.md) | fakta berangka, statistik dan persen, intro dan opener, iklan satu… | data |
| 86 | [Diagram jaringan](gaya/diagram-jaringan.md) | internet dan pembayaran, penyebaran hoaks atau penyakit | kanvas |
| 87 | [Chat HP](gaya/chat-hp.md) | iklan bergaya chat, salah paham sehari-hari, tips tanya-jawab | panggung |
| 88 | [Tier list](gaya/tier-list.md) | peringkat makanan, wisata, alat, kebiasaan; pemancing komentar; ulasan… | data |
| 89 | [Sebelum–sesudah](gaya/sebelum-sesudah.md) | renovasi, bersih-bersih, kebiasaan yang mengubah keadaan | panggung |
| 90 | [Batik bergerak](gaya/batik-bergerak.md) | budaya dan kerajinan Nusantara, sejarah daerah, cerita rakyat, "level" | rig piksel |

## Detail Files

Buka dengan `muse.read` hanya berkas gaya yang dipilih (nuansa, palet, huruf, setelan, resep teknis, gerak khas, jebakan, larangan). Semua di `references/gaya/`.

Resep gaya 5–12:

- `references/gaya/8-bit-pixel-art.md` — #5 8-Bit Pixel Art: grid 160×90, teks35 bitmap, dialog diketik, tabel `AKSI`. Buka saat memilih gim platform 8-bit tanpa VO.
- `references/gaya/liminal-horror.md` — #6 Liminal Horror: VHS 0,24 resolusi, cahaya dipanggang ke verteks, OSD VT323. Buka untuk misteri ruang kosong/teaser menegangkan.
- `references/gaya/lego.md` — #7 Lego: bata `InstancedMesh`, malam lavender `MALAM(t)`, figur bata berwajah kanvas. Buka untuk cerita kota mainan siang→malam.
- `references/gaya/ps1-game.md` — #8 PS1 Game: blur jauh satu sisi `rtMip`, `getar()` 4 px, kepala bertekstur wajah. Buka untuk kota 32-bit berkabut.
- `references/gaya/stickman.md` — #9 Stickman: kamar sekali gambar + multiply malam, letupan cahaya, `ik()` dua tulang, caption serif emas. Buka untuk sebelum–sesudah satu tokoh.
- `references/gaya/low-poly-3d.md` — #10 Low-Poly 3D: atap `pelana()`, blur kedalaman berpita, `tokoh(o)` lengkap. Buka untuk gaya hidup/makanan/ruang hangat.
- `references/gaya/roblox.md` — #11 Roblox: tabel skala `SK`, `BIDIKAN`/`DETIK_CEK`, cincin suara `cincin()`, pembuka "Di kota ini...". Buka untuk cerita warga sekota potongan cepat.
- `references/gaya/3d-cutaway.md` — #12 3D Cutaway: penampang tanah `ExtrudeGeometry`, lubang biopori, caption satu kata. Buka untuk air/tanah/pipa di bawah halaman.

Resep gaya 13–90 (satu berkas per gaya, tautan di indeks): `3d-sinematik.md` (#13), `poster-retro.md` (#14), `cat-minyak.md` (#15), `diorama-3d.md` (#16), `3d-mengilap.md` (#17), `kartun-berkarakter.md` (#18), `cat-air.md` (#19), `neon-gelap.md` (#20), `kertas-pop-up.md` (#21), `pixel-art-16-bit.md` (#22), `ukiran-tembaga-berwarna.md` (#23), `mainan-kayu-3d.md` (#24), `denah-3d.md` (#25), `3d-explainer.md` (#26), `chalkboard-style.md` (#27), `sketsa-pensil.md` (#28), `manga-page.md` (#29), `quiz-style.md` (#30), `grafik-balap.md` (#31), `minecraft-style.md` (#32), `komik-pop-art.md` (#33), `wayang-siluet.md` (#34), `papercraft.md` (#35), `chibi-3d-nusantara.md` (#36), `cerita-kartun-sejarah.md` (#37), `doodle-tinta.md` (#38), `pov-doodle.md` (#39), `kartun-1930an.md` (#40), `anime-sinematik.md` (#41), `flat-vector-edukasi.md` (#42), `isometrik-datar.md` (#43), `whiteboard-animation.md` (#44), `gambar-krayon.md` (#45), `buku-cerita-anak.md` (#46), `cukil-kayu.md` (#47), `risograf.md` (#48), `ukiyo-e.md` (#49), `art-deco.md` (#50), `poster-swiss.md` (#51), `mural-grafiti.md` (#52), `lukisan-tinta.md` (#53), `koran-tua.md` (#54), `poster-film-lukis.md` (#55), `lukisan-kaca-cirebon.md` (#56), `plastisin.md` (#57), `rajutan-flanel.md` (#58), `balon-tiup.md` (#59), `figur-vinyl.md` (#60), `dunia-permen.md` (#61), `terarium.md` (#62), `miniatur-tilt-shift.md` (#63), `kamar-isometrik-3d.md` (#64), `maket-putih.md` (#65), `cetak-biru.md` (#66), `peta-relief-merah.md` (#67), `dunia-kristal.md` (#68), `mikroskopis-3d.md` (#69), `hud-hologram.md` (#70), `kaca-krom.md` (#71), `zoom-bumi.md` (#72), `relief-candi.md` (#73), `vhs-80an.md` (#74), `film-bisu.md` (#75), `terminal-hijau.md` (#76), `synthwave.md` (#77), `arcade-vektor.md` (#78), `gim-genggam-4-warna.md` (#79), `visual-novel.md` (#80), `siluet-senja.md` (#81), `peta-perjalanan.md` (#82), `perbandingan-ukuran.md` (#83), `timeline-sejarah.md` (#84), `angka-besar-kinetik.md` (#85), `diagram-jaringan.md` (#86), `chat-hp.md` (#87), `tier-list.md` (#88), `sebelum-sesudah.md` (#89), `batik-bergerak.md` (#90). Buka berkas nomor gaya yang dipilih.
