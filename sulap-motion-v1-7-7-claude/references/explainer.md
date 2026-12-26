# Explainer — bercerita lewat gambar, bukan berjualan

Untuk kartun edukasi flat dengan karakter (gaya 4, **kartun panggung**: satu panggung per adegan, rig sendi, tanpa caption), pelajari [kartun-panggung.md](kartun-panggung.md). Banyaknya kalimat tidak menentukan banyaknya shot; kamera yang lebih sering bergerak juga belum tentu lebih menarik. Resep kolase di bawah adalah pilihan, bukan pola wajib untuk setiap explainer.

Gaya explainer yang paling sering diminta adalah **Kartun + VO**: sains/edukasi, sekitar 75 dtk, 9:16; latar kertas krem bertekstur + noda warna; ilustrasi flat hasil generate (GPT Image 2) lalu latarnya dihapus → cutout; teks Bricolage Grotesque tebal + Caveat (tulisan tangan); aksen pill warna (oranye/teal/merah/mustard) dan coretan spidol; audio VO terikat ke timeline.

Opener menjual satu perasaan; explainer **menuntun satu argumen**. Hukum anti-PPT tetap berlaku, dengan dua kelonggaran: satu adegan boleh berisi kalimat + satu angka/anotasi, dan mockup/peta/grafik boleh "padat" karena dibaca sebagai gambar.

## Langkah nol: pastikan gaya, rasio, durasi, dan audio

User sering cuma berkata "buatkan explainer tentang X". Kalau dibiarkan, model akan mengarang gaya, rasio, sekaligus durasinya — bisa-bisa jadi 10 menit. Sebelum menulis apa pun, ajukan SATU pertanyaan (gunakan mekanisme tanya-jawab agen bila tersedia; bila tidak, tulis daftarnya lalu tunggu jawaban) yang memuat empat hal. Lewati bagian yang sudah disebut user; bila ada video referensi, gaya diambil dari sana (ritmenya, atau seluruh gayanya bila user meminta gayanya ditiru — lihat SKILL.md Hukum #3).

**Gaya**: sertakan satu baris rekomendasi per topik (sejarah → 2, 23, 15, atau 37; legenda → 34; alam/pulau/peta → 16 atau 21; antariksa/benda dekat → 13 atau 14; gerak/rute → 3; sains berkarakter → 4 atau 18; ringan → 1; sekolah/rumus → 27 atau 29; kuis → 30; data/peringkat → 31; angka naik-turun → 11 atau 5; kota siang→malam → 7; mesin/alat → 26; rumah/toko/tata ruang → 25; air/tanah → 12; produk premium → 17; misteri → 6 atau 28; kota/nostalgia gim → 8, 22, atau 32; gaya hidup → 10; kebiasaan → 9; anak → 24, 18, atau 35; benda sehari-hari berangka besar → 33; Nusantara → 36; alam tenang → 19; listrik/malam → 20; gaya resep 38–90 dipilih bila topik cocok dengan kolom Cocok untuk-nya). Tabel lengkap gaya 1–90 (nuansa, cocok untuk, aset) ada di Detail Files; resep, starter, dan setelan gaya 5–12 ada di [gaya-dunia.md](gaya-dunia.md), gaya 13–90 masing-masing di [gaya/](gaya/). Baca resep gaya yang dipilih sebelum menulis kode.

Tiga hal lain di pertanyaan yang sama:

| Hal | Pilihan | Bila user bilang "terserah" |
|---|---|---|
| Rasio | 16:9 (YouTube/layar) · 9:16 (Reels/TikTok/Shorts) · 1:1 | 16:9 |
| Durasi | 30 dtk · 60 dtk · 90 dtk | 60 dtk |
| Audio | VO + efek suara ElevenLabs (dibuat sebelum animasi) · efek suara saja · VO direkam user nanti (bangun dulu, retime belakangan) · tanpa audio | plugin ElevenLabs tersambung → VO + efek suara; tidak tersambung → tanpa audio, naskah VO tetap ditulis |

Yang TIDAK perlu ditanyakan: caption (bawaannya tidak ada) dan player (bawaannya tidak ada, autoplay + loop).

**Batas durasi:** ikuti durasi di brief dan VO; bawaannya tetap ringkas. Jumlah adegan ditentukan oleh perubahan konteks. Beberapa kalimat bisa berbagi satu dunia dengan aktivitas yang berkembang. Materi yang berlebihan dipangkas, bukan videonya yang diperpanjang. Permintaan "10 menit" → konfirmasi dulu, lalu pecah per bab ≤ 90 dtk dalam file terpisah.

## Penyerahan: audio dulu bila ElevenLabs tersambung, naskah di pesan bila tidak

**Plugin ElevenLabs tersambung (jalur utama):** naskah disetujui → VO per adegan + efek suara di-generate → durasinya diukur → animasi dibangun mengikuti durasi tersebut → `AUDIO_PLAN` diisi → ekspor MP4 bersuara. Seluruh langkahnya ada di `references/suara-elevenlabs.md`. Pesan penutup tetap menyertakan ringkasan naskah VO agar user tahu apa yang diucapkan di setiap adegan.

**Tanpa ElevenLabs / user merekam sendiri:** bangun tanpa audio dengan timing baca → serahkan `index.html` + naskah VO DI DALAM pesan penutup → minta user merekam/generate lalu mengirimkan audionya → retime video ke audio tersebut. Contoh penutup:

> Naskah VO (satu paragraf = satu adegan, angka ditulis dalam huruf):
> 1. …
> 2. …
> Silakan rekam atau generate dengan suara pilihanmu — bicara biasa saja, beri jeda sekitar 1 detik antar paragraf, format wav/mp3 bebas — lalu kirim ke sini; nanti videonya saya sinkronkan dengan suara itu.

Naskah yang sama disimpan sebagai `vo-script.md`. Jangan hanya menulis "naskahnya ada di file": user membaca pesan, bukan folder.

## Selalu mulai dari starter yang tepat

Explainer SELALU berangkat dari starter sesuai gayanya (folder `assets/`): `starter-explainer-kartun.html`, `starter-explainer-sketsa.html`, atau `starter-explainer.html` untuk aksi kontinu. Ketiganya memakai rig yang sama; yang berbeda hanya PERMUKAANNYA (tekstur latar, jenis aset, font, warna). Gaya 5–37 berangkat dari contoh gayanya di `assets/contoh/` dan gaya resep 38–90 dari starter + contoh terdekat (lihat [gaya-dunia.md](gaya-dunia.md)), yang dibangun dari `starter-explainer-3d.html`, `-piksel.html`, `-panggung.html`, `-kanvas.html`, atau `-data.html`: dunianya dibangun kode dan kameranya mengikuti kunci `SHOTS` atau `render(t)`, bukan dua mode di bawah.

| Mode | Dunia | Gerak utama | Gaya yang memakainya |
|---|---|---|---|
| ALIRAN | strip parallax yang mengalir berdasarkan profil kecepatan, subjek diam di frame, objek dunia melintas | dunianya yang bergerak | aksi kontinu (vektor) |
| KOLASE | kertas/foto yang diam berisi cutout & foto, boleh lebih besar dari frame | kamera: `into` → `settle` → `look` → `home` lalu DIAM; aset `fly` dan tetap bergoyang | kartun kolase, sketsa vintage |

Keduanya boleh dicampur dalam satu video. Starter kolase sudah memuat contoh koreografi wajib: mulai dari close-up aset A → `look` ke aset B → `home` (zoom out selesai) → baru `say` kalimat + `draw` anotasi + label → `unsay` → `into`/`settle` push-through ke adegan 2 yang letaknya di luar frame (bukan section yang di-fade). Yang dilarang: menulis dari nol atau dari starter opener — hampir pasti berakhir menjadi "section yang di-fade". Jebakan scrub-nya (`tl.pause(t)` menahan callback sehingga `applyCam` tidak jalan; pakai `tl.pause(t,false)` lalu `applyCam()`) ada di Detail Files.

## Default yang sering salah dikira

- **Rasio: bawaannya 16:9 (1920×1080) atau menyesuaikan layar user.** 9:16 HANYA bila user memintanya (Reels/TikTok/Shorts). Jangan menganggap explainer = vertikal.
- **Tanpa player.** Autoplay + loop; panel scrub hanya lewat `?debug=1`.
- **Tanpa subtitle/caption.** Bawaannya tidak ada teks pendamping VO di bagian bawah layar; caption hanya bila diminta user. Informasi dibawa oleh angka besar, label yang hidup di dalam dunia (papan nama, tanda stasiun), dan gambar.
- **Pelajari prinsip referensinya, jangan menyalin perangkat tata letaknya** (kecuali user meminta gayanya ditiru, Hukum #3). Panel tiga kolom, subtitle di bawah, bentuk odometer — kalau referensi memakainya, itu contoh, bukan resep. Ambil prinsipnya (angka berada di dalam dunia, subjek terus bergerak) lalu wujudkan dengan caramu sendiri.
- **Panggung diskalakan mengikuti jendela dengan `position:absolute; left:50%; top:50%; transform:translate(-50%,-50%) scale(s)`**, bukan grid `place-items:center` — sel grid ikut setinggi panggung mentah, sehingga panggung terdorong ke bawah dan terpotong.

## Kerangka yang dipelajari dari referensi (bukan ditiru)

Explainer kolase yang bagus memiliki tulang yang sama, dan tulang inilah yang boleh dipakai ulang: (1) **Hook** = satu gambar + satu klaim yang memancing rasa penasaran; (2) **pertanyaan yang tertulis** di layar ("Kenapa bisa?", "Kenapa tahun ini?"); (3) **konteks visual** (peta/foto lokasi/ilustrasi dunia + label + satu lingkaran merah di titik penting); (4) **angka besar** yang menghitung naik lalu dibandingkan (batang sebelum/sesudah); (5) **linimasa** 2–3 tanggal, satu kalimat tiap tanggal; (6) **grafik** yang menggambar dirinya sendiri; (7) **dampak ke penonton** ("terasa di dompet sehari-hari"); (8) **penutup yang memantul ke hook** + daftar sumber kecil. Yang tidak boleh diambil: palet, font, tata letak persis, maskot, kalimat. Ganti semuanya, kecuali palet, font, dan tata letak bila user meminta gayanya ditiru (SKILL.md Hukum #3).

## Satu adegan = 3–5 elemen yang menumpuk (bukan satu gambar)

Kegagalan yang umum: setiap adegan hanya berisi SATU cutout + satu kalimat. Meskipun kameranya sudah bergerak, penonton tetap tidak tahu "seperti apa" hal yang sedang diceritakan. Pola yang bekerja (sekitar 20 beat per 30 dtk):

1. **Bertambah per frasa.** Setiap frasa VO MENAMBAHKAN satu elemen; elemen lama tetap. Adegan berakhir dengan 3–5 elemen (paling banyak 5): subjek + bukti (dokumen, kliping, layar) + skala (angka atau grid pengulangan) + label/stempel tanggal + coretan. Contoh "pesan musuh tak terbaca" = kapal → kapal selam melintas → radio penyadap → lembaran telegram berisi sandi yang terus berganti + stempel RAHASIA → kalimat.
2. **Bukti, bukan pajangan.** Pilih elemen yang menjawab "bentuknya seperti apa?": dokumen ketik dengan stempel, kliping koran dengan frasa disorot, kartu sumber, layar/mockup, blok tanggal. Dokumen dibangun dengan HTML (kertas putih + border tipis + mono + stempel miring merah) — tidak perlu di-generate.
3. **Pengulangan untuk skala.** Satu gambar diperbanyak menjadi grid (foto anak sekolah menjadi puluhan; satu rotor mesin menjadi 12 rotor) dengan stagger `back.out` — lebih terasa daripada angka saja; angkanya tetap ada, bukan satu-satunya.
4. **Foto → dokumen.** Foto di-zoom out lalu ternyata berada di sampul majalah/koran; blok tahun muncul di sebelahnya. Satu aset, dua makna.
5. **Elemen yang bergerak sendiri** (deterministik dari `tl.time()`): huruf sandi berganti lalu terurai, jarum jam berlari, angka menghitung naik, palu hakim mengetuk.
6. **Kamera tetap satu per adegan**: elemen menumpuk di area yang sama; kamera melakukan `look` sedikit (±200 px, z 1–1,15) untuk menyambut elemen baru. Elemen baru = look kecil, bukan cut.
7. **Batas teks tidak berubah**: satu kalimat besar + satu label per adegan. Dokumen/stempel/blok tanggal/catatan tangan dihitung sebagai OBJEK (dibaca sebagai gambar), bukan lapisan teks — syaratnya isinya ≤ 3 baris pendek.
8. **Aset tambahan yang cepat**: properti fotoreal "studio product photo, isolated on pure white" (Higgsfield `gpt_image_2_5`, tanpa wajah orang nyata) ditumpuk dengan `mix-blend-mode:multiply` — latar putihnya lenyap tanpa menghapus latar. Jangan beri `drop-shadow` pada elemen multiply; bayangan sudah ada di fotonya. Foto arsip berlatar rumit tetap melalui `image_background_remover` (memerlukan `prompt`), lalu pangkas margin transparan (bbox alpha) agar ukuran CSS = isinya. Bila `remove_background` malah menghapus subjeknya, jangan dipaksakan — generate properti pengganti.

Resep teknis per elemen (panggung 9:16, `say/unsay`, foto, cutout, anotasi SVG, peta, grafik, angka besar, tint, `cut`, retime ke VO belakangan, VO terikat timeline) dan sumber gambar ada di Detail Files.

## Entitas yang disebut WAJIB ditampilkan (aturan penting)

Kegagalan yang umum: nama perusahaan disebut tanpa foto perusahaannya, nama penemu disebut tanpa wajahnya, "17 pabrik" tanpa pabriknya — penonton tidak bisa menghubungkan kata dengan gambar. Prosedurnya:

1. Dari naskah, buat **daftar entitas**: orang, perusahaan, gedung/kota, produk/varian, peristiwa. Setiap entitas = satu gambar di adegannya.
2. Urutan sumber: foto bebas lisensi (Commons/NASA) → foto resmi dari situs produk/artikel (`og:image` halaman, kredit dicantumkan) → foto kiriman user → generate fotoreal berlabel "ilustrasi" hanya untuk tempat/objek generik (pabrik, lini produksi), **tidak pernah** untuk wajah orang nyata.
3. Foto orang dari komposit/meme (misalnya tangkapan layar viral) boleh dipotong dan dihapus latarnya menjadi cutout — hasilnya cocok dengan gaya kolase. Cantumkan sumbernya.
4. Bila semuanya gagal, tanyakan ke user sebelum memakai siluet/placeholder.

## Keterbacaan di ponsel (aturan keras)

Keterangan ilustrasi 22 px dan sub-label nama 26 px hampir tidak terbaca, apalagi di ponsel. Video 9:16 ditonton di layar sekitar 6 inci, dan safe-area scale 0,78 memperkecil semuanya lagi. Ukuran MINIMUM pada panggung 1080 px (sebelum safe-scale):

| jenis teks | minimum |
|---|---|
| body copy / keterangan | 44 px |
| label nama, kicker, tahun | 34 px (sub-label 32 px) |
| kredit / sumber | 30 px, kontras memadai (opacity ≥ .6) |
| anotasi tulisan tangan | 48 px |
| judul | 100 px ke atas; judul panjang boleh mengecil sampai 88 px |

Bila memakai safe-scale, kalikan dulu dengan 1/0,78. Tidak ada teks di bawah 30 px, tanpa kecuali. Bila ada informasi yang "tidak muat", pindahkan ke adegan lain atau buang — bukan dikecilkan.

## Variasi, bukan pola yang tetap

- **Teks hantu / angka tahun berukuran besar**: pilih SATU gaya untuk satu video (outline di satu adegan dan isi penuh di adegan lain terasa tidak konsisten) — dan pastikan terlihat: isian transparan ≥ .18–.25, jangan .08–.12 karena akan menyatu dengan latar. Gaya lain (outline, blur, terpotong tepi) dipakai di video lain, bukan dicampur dalam satu video.
- **Lingkaran / anotasi** tidak harus putus-putus. Bergantianlah: garis utuh tipis, garis warna aksen, garis ganda, kotak sudut, garis bawah tulisan tangan, atau tanpa lingkaran sama sekali.

## Aset harus terasa hidup

Ayunan cutout ±10 px selama 2 dtk terlihat diam. Minimumnya: ayunan ±22–28 px dengan durasi 1,3–1,8 dtk (`sine.inOut`, yoyo), ditambah putaran kecil ±1,5° dan pertumbuhan skala 1→1,06 secara pelan sepanjang adegan, serta geser x beberapa belas px. Beri fase/durasi berbeda untuk tiap objek agar tidak serempak. Untuk objek besar (kapal, kota) tambahkan gerak berarah (berlayar, kamera mendorong) dengan `ease:'none'`.

## Resep kamera kolase: close-up → meluncur → zoom out

Prinsip umum ukuran shot untuk semua jenis video ada di `techniques.md` §3b. Bagian ini adalah satu resep untuk kolase yang berteks. Untuk animasi karakter/proses, kamera boleh diam, mengikuti subjek, atau menyusuri sistem setelah penyingkapan awal. Jangan memaksakan resep ini ke setiap segmen; jadikan kebutuhan narasi sebagai alasannya.

Ringkasannya: rig `#world` = kamera dengan state `C={x,y,z}` dan helper `look(at,x,y,z,dur,ease)`; `HOME` = posisi identitas (pusat frame, z 1) dihitung dari safe-scale. Per adegan: lahir di close-up aset pertama (z ≈ 1,4, mengendap ke 1,32) → meluncur ke aset kedua bersamaan dengan masuknya aset itu → zoom out ke HOME saat judul muncul → **diam** di HOME hingga transisi. Transisi = push-through (0,9 dtk sebelum cut kamera mendorong ke titik aset pertama adegan berikutnya; adegan baru lahir pada framing itu dan mengendap; aset pertama sudah masuk ≤ 0,1 dtk setelah cut). **Urutan wajib: zoom out TUNTAS dulu, baru teks muncul** (≥ 0,1 dtk setelah `home()` selesai; zoom out singkat 1,0–1,2 dtk, bila tidak cukup buang satu kalimat). Panorama (kota, kapal): pan menyusur 2,5–3 dtk pada z 1,3–1,5, baru ke HOME. Latar/kertas jauh lebih lebar dari frame (`inset:-1400px`), vignette DI LUAR rig, jangan menumpuk tween scale lain pada rig. Rumus rig dan detail lengkapnya ada di Detail Files.

## Format media sosial (IG Reels / TikTok / Shorts)

- **Zona aman** (semua gaya): pada 1080×1920, teks, angka, HUD, dan subjek utama berada di x 70–930 dan y 150–1500. UI aplikasi menutup ±420 px bawah dan kolom tombol kanan (x > 930, y 880–1520); latar dan dunia tetap mengisi penuh frame. Gaya 1–3 mencapainya dengan membungkus adegan dalam `.safe{transform:scale(.78); transform-origin:50% 45%}`, lalu tidak menaruh teks di bawah y 1500. Gaya 4–32 menyusun tata letaknya langsung di zona itu; angka 9:16 tiap gaya ada di resepnya dan di contohnya (`?r=916`).
- **Tanpa kontrol**: tidak ada overlay Play maupun slider. R = putar ulang, spasi = jeda. `?clean=1` tetap tersedia untuk render.
- **Audio harus terdengar sejak awal.** Browser memblokir autoplay audio tanpa interaksi (termasuk di `file://`), dan user menganggap "suaranya tidak keluar" sebagai bug. Dua lapis penanganan:
  1. Di halaman: coba `vo.play()`; bila berhasil → putar dari 0 dengan suara.
  2. Bila ditolak: **JANGAN mulai tanpa suara** — tahan di frame awal dengan petunjuk kecil "ketuk / tekan tombol apa saja", lalu interaksi pertama memulai video + audio bersamaan dari 0. (Memutar visual lebih dulu lalu mengulang saat diketuk terasa seolah suaranya hilang.)
  Jangan membuat file peluncur (`.cmd`, `.bat`, skrip shell) untuk memaksa autoplay — hasilnya cukup `index.html` (+ `assets/`). Trik putar-tanpa-suara-lalu-unmute juga tidak berhasil: unmute tanpa interaksi tetap diblokir.

## Fakta

Explainer berita wajib bersumber: cari lebih dulu (EIA/lembaga resmi, media besar, Wikipedia Current Events untuk tanggal), simpan daftar sumbernya di README dan tampilkan ringkasannya di kartu penutup. Angka yang belum terverifikasi tidak ditampilkan — tulis klaim kualitatifnya saja.

## Gaya khusus: sketsa vintage dan aksi kontinu

Gaya 2 **buku sketsa vintage** (ukiran sepia di kertas tua, untuk explainer sejarah) dan gaya 3 **aksi kontinu** (satu subjek tak pernah berhenti, angka hidup di dalam dunia, sudut pandang wajib berganti) punya resep lengkap — prinsip, koreografi, jebakan SVG, dan katalog sudut — di Detail Files. Intinya: gaya 2 = batch generate ukiran dengan awalan prompt yang sama, latar dihapus lalu `multiply` di kertas, tipografi Playfair/Garamond/Cinzel; gaya 3 = pahlawan hadir dari detik 0 sampai akhir, dunia yang berganti, tidak ada tiga adegan berurutan dengan sudut yang sama.

## Detail Files

- `~/workspace/custom-skills/sulap-motion-v1-7-7-claude/detail/explainer-gaya-tabel.md` — tabel lengkap gaya 1–90 (nuansa, cocok untuk, aset) dan rekomendasi per topik. Buka dengan `muse.read` saat memilih gaya di Langkah nol atau butuh kolom Aset gaya 1–4.
- `~/workspace/custom-skills/sulap-motion-v1-7-7-claude/detail/explainer-resep-teknis.md` — resep teknis per elemen, sumber gambar, retime VO belakangan, resep kamera kolase lengkap (rumus rig), dan tabel jebakan. Buka dengan `muse.read` saat menulis kode adegan, retime VO, atau kena jebakan scrub/filter/dash.
- `~/workspace/custom-skills/sulap-motion-v1-7-7-claude/detail/explainer-gaya-khusus.md` — resep lengkap gaya 2 (buku sketsa vintage) dan gaya 3 (aksi kontinu: prinsip, resep teknis SVG, katalog sudut pandang, simulasi peta rute). Buka dengan `muse.read` hanya bila gaya yang dipilih adalah gaya 2 atau 3.
