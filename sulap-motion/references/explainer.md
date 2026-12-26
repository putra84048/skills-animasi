# Explainer — bercerita lewat gambar, bukan berjualan

Explainer menuntun satu argumen; opener menjual satu perasaan. Hukum anti-PPT tetap berlaku, dua kelonggaran: satu adegan boleh kalimat + satu angka/anotasi, dan mockup/peta/grafik boleh "padat" (dibaca sebagai gambar). Banyak kalimat ≠ banyak shot; kamera sering bergerak ≠ lebih menarik. Resep kolase pilihan, bukan pola wajib.

Untuk kartun edukasi flat berkarakter (gaya 4, **kartun panggung**: satu panggung per adegan, rig sendi, tanpa caption), pelajari [kartun-panggung.md](kartun-panggung.md).

Gaya yang paling sering diminta — kartun + VO: sains/edukasi ±75 dtk 9:16; kertas krem bertekstur; ilustrasi flat generate (GPT Image 2) → hapus latar → cutout; Bricolage Grotesque + Caveat; pill warna + coretan spidol; VO terikat timeline. Contoh, bukan bawaan (lihat Langkah nol).

## Langkah nol: pastikan gaya, rasio, durasi, dan audio

User sering cuma berkata "buatkan explainer tentang X". Sebelum menulis apa pun, ajukan SATU pertanyaan (mekanisme tanya-jawab agen bila tersedia; bila tidak, tulis daftarnya lalu tunggu jawaban) berisi empat hal. Lewati bagian yang sudah disebut user. Bila ada video referensi, gaya diambil dari sana — ritmenya, atau seluruh gayanya bila user meminta gayanya ditiru (SKILL.md Hukum #3).

**Gaya** — sertakan satu baris rekomendasi per topik (sejarah → 2/23/15/37; legenda → 34; alam/peta → 16/21; antariksa → 13/14; gerak → 3; sains berkarakter → 4/18; sekolah → 27/29; mesin → 26; Nusantara → 36; anak → 24/18/35; sisanya di [explainer-gaya.md](explainer-gaya.md)).

Gaya 1–4: 1 kartun kolase (kertas krem, cutout flat; aset generate → latar dihapus); 2 sketsa vintage (sepia, ukiran/etsa; ilustrasi ukiran hasil generate); 3 aksi kontinu (dunia mengalir, satu subjek; 100% SVG); 4 kartun panggung (satu panggung per adegan, tokoh bersendi, tanpa caption; dunia vektor, kepala hasil generate). Tabel lengkap 1–90: [explainer-gaya.md](explainer-gaya.md); resep/starter/setelan gaya 5–90: [gaya-dunia.md](gaya-dunia.md) dan [gaya/](gaya/) — baca resep gaya yang dipilih sebelum menulis kode.

**Tiga hal lain di pertanyaan yang sama:**

| Hal | Pilihan | Bila user bilang "terserah" |
|---|---|---|
| Rasio | 16:9 (YouTube/layar) · 9:16 (Reels/TikTok/Shorts) · 1:1 | 16:9 |
| Durasi | 30 dtk · 60 dtk · 90 dtk | 60 dtk |
| Audio | VO + efek suara ElevenLabs (dibuat sebelum animasi) · efek suara saja · VO direkam user nanti (bangun dulu, retime belakangan) · tanpa audio | plugin ElevenLabs tersambung → VO + efek suara; tidak tersambung → tanpa audio, naskah VO tetap ditulis |

Yang TIDAK perlu ditanyakan: caption (bawaannya tidak ada) dan player (bawaannya tidak ada, autoplay + loop).

**Batas durasi:** ikuti durasi di brief dan VO; bawaannya tetap ringkas. Jumlah adegan ditentukan oleh perubahan konteks — beberapa kalimat bisa berbagi satu dunia dengan aktivitas yang berkembang. Materi yang berlebihan dipangkas, bukan videonya yang diperpanjang. Permintaan "10 menit" → konfirmasi dulu, lalu pecah per bab ≤ 90 dtk dalam file terpisah.

## Penyerahan: audio dulu bila ElevenLabs tersambung, naskah di pesan bila tidak

**Plugin ElevenLabs tersambung (jalur utama):** naskah disetujui → VO per adegan + SFX di-generate → durasi diukur → animasi mengikuti durasi → `AUDIO_PLAN` diisi → MP4 bersuara (detail: [suara-elevenlabs.md](suara-elevenlabs.md)); pesan penutup tetap ringkasan naskah VO. Semua starter punya "MODUL SUARA" — cukup isi `window.AUDIO_PLAN` (`vo`/`sfx`/`music`); putar/scrub/loop/autoplay ditangani, `scripts/render_mp4.py` membaca rencana sama. Durasi adegan ikut klip (ukur ffprobe/`vo-pauses.html`); satu file VO panjang boleh lewat `<audio id="vo">` + retime.

**Tanpa ElevenLabs / user merekam sendiri:** bangun tanpa audio dengan timing baca → serahkan `index.html` + naskah VO DI DALAM pesan penutup → minta user merekam/generate lalu mengirimkan audionya → retime video ke audio tersebut. Naskah yang sama disimpan sebagai `vo-script.md`. Jangan hanya menulis "naskahnya ada di file": user membaca pesan, bukan folder. Contoh penutup: "Naskah VO (satu paragraf = satu adegan, angka ditulis dalam huruf): 1. … 2. … Silakan rekam/generate dengan suara pilihanmu — bicara biasa, jeda ±1 detik antar paragraf, wav/mp3 bebas — lalu kirim ke sini; nanti videonya saya sinkronkan."

## Selalu mulai dari starter yang tepat

Explainer SELALU berangkat dari starter sesuai gayanya (folder `assets/`): `starter-explainer-kartun.html`, `starter-explainer-sketsa.html`, atau `starter-explainer.html` untuk aksi kontinu — rig sama, PERMUKAAN berbeda (tekstur latar, aset, font, warna). Gaya 5–37 dari contoh gayanya di `assets/contoh/`; gaya 38–90 dari starter + contoh terdekat (lihat [gaya-dunia.md](gaya-dunia.md)) dari `starter-explainer-3d.html`, `-piksel.html`, `-panggung.html`, `-kanvas.html`, atau `-data.html` (dunia dibangun kode, kamera mengikuti `SHOTS`/`render(t)`).

| Mode | Dunia | Gerak utama | Gaya yang memakainya |
|---|---|---|---|
| ALIRAN | strip parallax mengalir berdasarkan profil kecepatan; subjek diam di frame, objek dunia melintas | dunianya yang bergerak | aksi kontinu (vektor) |
| KOLASE | kertas/foto diam berisi cutout & foto, boleh lebih besar dari frame | kamera: `into` → `settle` → `look` → `home` lalu DIAM; aset `fly` dan tetap bergoyang | kartun kolase, sketsa vintage |

Keduanya boleh dicampur dalam satu video (misalnya kolase untuk bagian sejarah, lalu whip ke peta simulasi). Starter kolase sudah memuat koreografi wajib: mulai dari close-up aset A → `look` ke aset B → `home` (zoom out selesai) → baru `say` kalimat + `draw` anotasi + label → `unsay` → `into`/`settle` push-through ke adegan 2 yang letaknya di luar frame (bukan section yang di-fade). Yang dilarang: menulis dari nol atau dari starter opener — hampir pasti berakhir menjadi "section yang di-fade".

## Default yang sering salah dikira

- **Rasio: bawaannya 16:9 (1920×1080) atau menyesuaikan layar user.** 9:16 HANYA bila user memintanya (Reels/TikTok/Shorts). Jangan menganggap explainer = vertikal.
- **Tanpa player.** Autoplay + loop; panel scrub hanya lewat `?debug=1`.
- **Tanpa subtitle/caption.** Bawaannya tidak ada teks pendamping VO di bagian bawah layar; caption hanya bila diminta user. Informasi dibawa oleh angka besar, label yang hidup di dalam dunia (papan nama, tanda stasiun), dan gambar.
- **Pelajari prinsip referensinya, jangan menyalin perangkat tata letaknya** (kecuali Hukum #3): panel tiga kolom, subtitle bawah, odometer — ambil prinsipnya (angka di dalam dunia, subjek terus bergerak). Yang tidak boleh diambil: palet, font, layout persis, maskot, kalimat.
- **Panggung diskalakan mengikuti jendela dengan `position:absolute; left:50%; top:50%; transform:translate(-50%,-50%) scale(s)`**, bukan grid `place-items:center` — sel grid ikut setinggi panggung mentah, sehingga panggung terdorong ke bawah dan terpotong.

## Kerangka yang dipelajari dari referensi (bukan ditiru)

Tulang yang boleh dipakai ulang dari explainer kolase yang bagus:

1. **Hook** = satu gambar + satu klaim yang memancing rasa penasaran (viral, angka janggal, pertanyaan).
2. **Pertanyaan yang tertulis** di layar ("Kenapa bisa?", "Kenapa tahun ini?").
3. **Konteks visual**: peta/foto/ilustrasi dunia + label + satu lingkaran merah di titik penting.
4. **Angka besar** yang menghitung naik, lalu dibandingkan (batang sebelum/sesudah).
5. **Linimasa** berisi 2–3 tanggal, satu kalimat untuk tiap tanggal.
6. **Grafik** yang menggambar dirinya sendiri (garis harga, area di bawahnya).
7. **Dampak ke penonton** ("terasa di dompet sehari-hari").
8. **Penutup** memantul ke hook + sumber kecil.

## Satu adegan = 3–5 elemen yang menumpuk (bukan satu gambar)

Kegagalan yang umum: setiap adegan hanya berisi SATU cutout + satu kalimat. Meskipun kameranya sudah bergerak, penonton tetap tidak tahu "seperti apa" hal yang sedang diceritakan. Pola yang benar (±20 beat per 30 dtk):

1. **Bertambah per frasa.** Setiap frasa VO MENAMBAHKAN satu elemen; elemen lama tetap. Adegan berakhir 3–5 elemen (maks. 5): subjek + bukti (dokumen/kliping/layar) + skala (angka/grid) + label/stempel tanggal + coretan. Contoh "pesan musuh tak terbaca" = kapal → kapal selam → radio penyadap → telegram sandi berganti + stempel RAHASIA → kalimat.
2. **Bukti, bukan pajangan.** Pilih elemen yang menjawab "bentuknya seperti apa?": dokumen ketik dengan stempel (nama perkara · BERSALAH), kliping koran dengan frasa yang disorot, kartu sumber (badge media + judul), layar/mockup, blok tanggal. Dokumen dibangun dengan HTML (kertas putih + border tipis + mono + stempel miring merah) — tidak perlu di-generate.
3. **Pengulangan untuk menunjukkan skala.** Satu gambar diperbanyak menjadi grid (foto anak sekolah menjadi puluhan; satu rotor mesin menjadi 12 rotor) dengan stagger `back.out` — lebih terasa daripada angka saja. Angkanya tetap ada, tapi bukan satu-satunya.
4. **Foto → dokumen.** Foto di-zoom out lalu ternyata berada di sampul majalah / koran; blok tahun muncul di sebelahnya. Satu aset, dua makna.
5. **Elemen yang bergerak sendiri** (deterministik dari `tl.time()`): huruf sandi berganti lalu terurai menjadi teks yang terbaca, jarum jam berlari ke tengah malam, angka menghitung naik, palu hakim mengetuk.
6. **Kamera tetap satu per adegan**: elemen menumpuk di area yang sama; kamera melakukan `look` sedikit (±200 px, z 1–1,15) untuk menyambut elemen baru. Elemen baru = look kecil, bukan cut.
7. **Batas teks tidak berubah**: satu kalimat besar + satu label per adegan. Dokumen/stempel/blok tanggal/catatan tangan dihitung sebagai OBJEK (dibaca sebagai gambar), bukan lapisan teks — syaratnya isinya ≤ 3 baris pendek.
8. **Aset tambahan yang cepat**: properti fotoreal "studio product photo, isolated on pure white" (Higgsfield `gpt_image_2_5`, tanpa wajah orang nyata) ditumpuk `mix-blend-mode:multiply` — latar putih lenyap tanpa hapus latar; jangan beri `drop-shadow` (bayangan jadi persegi). Foto arsip berlatar rumit tetap lewat `image_background_remover` (perlu `prompt`), lalu pangkas margin transparan (bbox alpha).
9. Bila `remove_background` malah menghapus subjeknya (kapal hilang, tersisa haluan kapal lain), jangan dipaksakan — generate properti pengganti.

## Entitas yang disebut WAJIB ditampilkan (aturan penting)

Kegagalan yang umum: nama perusahaan disebut tanpa foto perusahaannya, nama penemu disebut tanpa wajahnya, "17 pabrik" tanpa pabriknya, produk disebut tanpa kemasannya — penonton tidak bisa menghubungkan kata dengan gambar. Prosedurnya:

1. Dari naskah, buat **daftar entitas**: orang, perusahaan, gedung/kota, produk/varian, peristiwa. Setiap entitas = satu gambar di adegannya.
2. Urutan sumber: bebas lisensi (Commons/NASA) → resmi (`og:image`, kredit) → kiriman user → generate fotoreal berlabel "ilustrasi" hanya tempat/objek generik, **tidak pernah** wajah orang nyata.
3. Foto orang dari komposit/meme (misalnya tangkapan layar viral) boleh dipotong dan dihapus latarnya menjadi cutout — hasilnya malah cocok dengan gaya kolase. Cantumkan sumbernya.
4. Bila semuanya gagal, tanyakan ke user sebelum memakai siluet/placeholder.

## Keterbacaan di ponsel (aturan keras)

Keterangan 22 px hampir tak terbaca di ponsel (layar ±6 inci, safe-scale 0,78 memperkecil lagi). MINIMUM pada panggung 1080 px (sebelum safe-scale):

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

## Resep kamera kolase (ringkas)

Prinsip umum ukuran shot: `techniques.md` §3b. Resep ini hanya kolase berteks; animasi karakter/proses kamera boleh diam/ikut/menyusuri. Jangan paksa ke setiap segmen. Detail rig: [explainer-kamera-kolase.md](explainer-kamera-kolase.md).

- **Pola per adegan**: lahir di close-up aset pertama (z ≈ 1,4, mengendap ke 1,32) → meluncur ke aset kedua bersamaan dengan masuknya aset itu → zoom out ke HOME → judul/teks muncul → **diam** di HOME hingga transisi. Tidak ada dorongan lagi setelah zoom out; catatan/rute cukup dianimasikan elemennya.
- **Transisi = push-through** (bukan lompatan): 0,9 dtk sebelum cut, elemen lama sudah pergi dan kamera mendorong (`power2.in`) ke titik aset pertama adegan berikutnya; tepat di cut, adegan baru lahir pada framing itu dan kamera mengendap (`power3.out`). Aset pertama sudah harus masuk ≤ 0,1 dtk setelah cut agar close-up tidak kosong.
- **Urutan wajib: zoom out TUNTAS dulu, baru teks muncul** (≥ 0,1 dtk setelah `home()` selesai) — teks yang lahir bersamaan/lebih dulu dengan zoom out "terasa terpotong". Zoom out dibuat singkat (1,0–1,2 dtk); bila tidak cukup, buang satu kalimat (kalimat pembuka yang sudah disampaikan VO adalah kandidat pertama).
- Latar/kertas jauh lebih lebar dari frame (`inset:-1400px`) dan vignette DI LUAR rig; jangan menumpuk tween scale lain pada rig.

## Dua gaya khusus (ringkas; resep penuh di detail)

**Buku sketsa vintage (gaya 2):** explainer sejarah (contoh: mesin uap, 64 dtk, 9:16, tanpa audio). Gambar di-generate satu batch dengan awalan prompt copperplate sepia sama, latar dihapus, cutout `multiply` di atas kertas hasil generate; Playfair 900 + Garamond italic + Cinzel, anotasi karat, highlighter emas; tahun "ghost" outline + label "Tempat · Tahun". Resep: [explainer-sketsa-vintage.md](explainer-sketsa-vintage.md).

**Aksi kontinu (gaya 3):** penawar explainer yang "terasa slide PPT"; bisa 100% SVG prosedural tanpa generate. Prinsip: (1) satu pahlawan 0–akhir tak keluar frame, yang berganti DUNIA-nya; (2) selalu bergerak (parallax looping, speed lines, partikel, subjek bergoyang); (3) angka properti panggung di dalam dunia, dilintasi subjek/odometer; (4) sudut berganti, subjek tetap tengah — pergantian sudut = pergantian adegan; (5) palet = tempo (0,3 dtk + blur gerak); (6) banding dalam dunia sama, bukan split panel; (7) teks hanya angka besar + label dunia. **Sudut WAJIB berganti**: tak boleh tiga adegan berurutan sudut sama; fakta baru idealnya "instrumen" sendiri (kabin, peta rute, profil, balapan peta, interior, depan). Termurah: simulasi peta rute. Resep SVG + katalog sudut: [explainer-aksi-kontinu.md](explainer-aksi-kontinu.md).

## Format media sosial (IG Reels / TikTok / Shorts)

- **Zona aman**: pada 1080×1920 teks/angka/HUD/subjek utama di x 70–930, y 150–1500 (UI aplikasi menutup ±420 px bawah + kanan x>930 y880–1520; latar tetap penuh). Gaya 1–3: bungkus `.safe{transform:scale(.78); transform-origin:50% 45%}`, tak ada teks < y1500. Gaya 4–32 susun langsung di zona itu; angka per gaya di resep/contoh (`?r=916`).
- **Tanpa kontrol**: tidak ada overlay Play maupun slider. R = putar ulang, spasi = jeda. `?clean=1` tetap tersedia untuk render.
- **Audio harus terdengar sejak awal.** Browser memblokir autoplay audio tanpa interaksi (termasuk di `file://`); user menganggap "suaranya tidak keluar" sebagai bug. Coba `vo.play()`; berhasil → putar dari 0 bersuara. Ditolak: **JANGAN mulai tanpa suara** — tahan di frame awal dengan petunjuk "ketuk / tekan tombol apa saja", interaksi pertama memulai video + audio dari 0. Jangan buat file peluncur (`.cmd`/`.bat`/shell) untuk memaksa autoplay; trik mute-lalu-unmute juga gagal (unmute tanpa interaksi tetap diblokir). Hasil cukup `index.html` (+ `assets/`).

## Fakta

Explainer berita wajib bersumber: cari lebih dulu (EIA/lembaga resmi, media besar, Wikipedia Current Events untuk tanggal), simpan daftar sumbernya di README dan tampilkan ringkasannya di kartu penutup. Angka yang belum terverifikasi tidak tampilkan — tulis klaim kualitatifnya saja.

Sumber gambar: generate kartun satu batch lalu hapus latar; foto asli Wikimedia Commons (cek lisensi PD/CC BY/CC BY-SA, thumb 1920 px, kredit di layar; NASA/DVIDS domain publik; jangan screenshot berita/TV); lokasi tak persis → sejenis + label "ilustrasi". Lengkap (API Commons, video pelengkap): [explainer-resep-teknis.md](explainer-resep-teknis.md).

## Jebakan yang sudah pernah terjadi

| Gejala | Penyebab | Solusi |
|---|---|---|
| Kalimat meluber keluar frame 9:16 | satu frasa panjang dijadikan satu `.wd` nowrap | pecah per kata |
| Mockup ponsel menutupi baris ke-3 judul | posisi ponsel dihitung untuk judul 2 baris | ukur tinggi judul sebenarnya, ponsel mulai ≥ 60 px di bawahnya |
| Cutout tetap berwarna meski diberi grayscale | `blurTween` menimpa `filter` pada pembungkus | pasang filter warna di `<img>` |
| Titik merah nyasar sebelum coretan digambar | linecap bulat dengan dash length 0 | `opacity:0` sampai `draw` dimulai |
| Latar kanvas WebGL sebenarnya tidak dibutuhkan | explainer 2D | lewati Three.js; cukup rig `#world` + tint + grain |
| Scrub/snapshot kamera tidak bergerak | `tl.pause(t)` menahan callback (`suppressEvents`) | `seek` memakai `tl.pause(t,false)` lalu `applyCam()` |
| Gambar pahlawan berganti tiap adegan (aksi kontinu) | siluet/warna/posisi berubah | jaga siluet, warna, dan posisinya di frame; jangan hentikan latar demi teks, perlambat sampai 40% |

Resep per elemen dan prosedur retime VO: [explainer-resep-teknis.md](explainer-resep-teknis.md).

## Detail Files

- `explainer-gaya.md` — tabel lengkap gaya 1–90 (nuansa, cocok untuk, aset). Buka dengan `muse.read` saat memilih gaya atau mengecek aset sebuah gaya.
- `explainer-resep-teknis.md` — resep teknis per elemen, sumber gambar (termasuk API Wikimedia Commons), dan prosedur retime VO. Buka dengan `muse.read` saat menulis kode adegan, mencari gambar, atau menyinkronkan VO yang datang belakangan.
- `explainer-kamera-kolase.md` — rig `#world`, rumus transform kamera, HOME, panorama, dan angka push-through. Buka dengan `muse.read` saat membangun kamera kolase.
- `explainer-sketsa-vintage.md` — resep penuh gaya buku sketsa vintage (prompt copperplate, tipografi, batas generator). Buka dengan `muse.read` hanya bila gaya 2 dipilih.
- `explainer-aksi-kontinu.md` — resep teknis aksi kontinu (hero SVG, strip parallax, odometer, whip sudut) dan katalog sudut pandang. Buka dengan `muse.read` bila gaya 3 dipilih.
- `gaya-dunia.md` — resep, starter, dan setelan gaya 5–90. Buka dengan `muse.read` setelah gaya 5–90 dipilih, sebelum menulis kode.
- `gaya/` — satu berkas resep per gaya 13–90. Buka dengan `muse.read` hanya berkas gaya yang dipilih.
- `kartun-panggung.md` — resep gaya 4 kartun panggung. Buka dengan `muse.read` bila gaya 4 dipilih.
- `suara-elevenlabs.md` — alur VO + efek suara ElevenLabs dan `AUDIO_PLAN`. Buka dengan `muse.read` bila plugin ElevenLabs tersambung.
- `techniques.md` — prinsip ukuran shot (§3b) dan layer footage (§9b) yang dirujuk dokumen ini. Buka dengan `muse.read` untuk prinsip kamera umum atau video pelengkap.
