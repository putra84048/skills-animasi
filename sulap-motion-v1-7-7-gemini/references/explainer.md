# Explainer — bercerita lewat gambar, bukan berjualan

Explainer menuntun satu argumen; opener menjual satu perasaan. Hukum anti-PPT tetap berlaku, dengan dua kelonggaran: satu adegan boleh berisi kalimat + satu angka/anotasi, dan mockup/peta/grafik boleh "padat" karena dibaca sebagai gambar.

Banyak kalimat ≠ banyak shot; kamera sering bergerak ≠ lebih menarik. Resep kolase di bawah pilihan, bukan pola wajib.

Untuk kartun edukasi flat dengan karakter (gaya 4, **kartun panggung**: satu panggung per adegan, rig sendi, tanpa caption), pelajari [kartun-panggung.md](kartun-panggung.md).

Gaya yang paling sering diminta — **Kartun + VO**: cocok untuk sains/edukasi, sekitar 75 dtk, 9:16; latar kertas krem bertekstur + noda warna; gambar ilustrasi flat hasil generate (GPT Image 2) lalu latarnya dihapus → cutout; teks Bricolage Grotesque tebal + Caveat (tulisan tangan); aksen pill warna (oranye/teal/merah/mustard), coretan spidol; audio VO terikat ke timeline.

## Langkah nol: pastikan gaya, rasio, durasi, dan audio

User sering cuma berkata "buatkan explainer tentang X" — kalau dibiarkan, model mengarang gaya, rasio, dan durasinya (bisa 10 menit). Sebelum menulis, ajukan SATU pertanyaan (mekanisme tanya-jawab agen bila ada; bila tidak, tulis daftarnya lalu tunggu) memuat empat hal di bawah. Lewati yang sudah disebut user; video referensi menentukan gaya/ritme (SKILL.md Hukum #3).

- **Gaya:** sertakan satu baris rekomendasi per topik (sejarah → 2, 23, 15, 37; legenda → 34; alam/pulau/peta → 16/21; sains berkarakter → 4/18; ringan → 1; sekolah → 27/29; mesin → 26; anak → 24/18/35; Nusantara → 36; resep 38–90 per kolom Cocok untuk-nya). Tabel lengkap gaya 1–90 dan rekomendasi per topik ada di Detail Files.
- **Rasio:** 16:9 (YouTube/layar) · 9:16 (Reels/TikTok/Shorts) · 1:1. Bila user bilang "terserah": 16:9.
- **Durasi:** 30 dtk · 60 dtk · 90 dtk. Bila "terserah": 60 dtk.
- **Audio:** VO + efek suara ElevenLabs (dibuat sebelum animasi) · efek suara saja · VO direkam user nanti (bangun dulu, retime belakangan) · tanpa audio. Bila "terserah": plugin ElevenLabs tersambung → VO + efek suara; tidak tersambung → tanpa audio, naskah VO tetap ditulis.

Yang TIDAK perlu ditanyakan: caption (bawaannya tidak ada) dan player (bawaannya tidak ada, autoplay + loop).

Gaya 5–90 punya resep, palet, dan starter sendiri: resep gaya 5–12 ada di [gaya-dunia.md](gaya-dunia.md), 13–37 di [gaya-13-37.md](gaya-13-37.md), 38–56 di [gaya-38-56.md](gaya-38-56.md), 57–73 di [gaya-57-73.md](gaya-57-73.md), dan 74–90 di [gaya-74-90.md](gaya-74-90.md). Baca resep gaya yang dipilih sebelum menulis kode.

**Batas durasi:** ikuti durasi di brief dan VO; bawaannya tetap ringkas. Jumlah adegan ditentukan oleh perubahan konteks. Beberapa kalimat bisa berbagi satu dunia dengan aktivitas yang berkembang. Materi yang berlebihan dipangkas, bukan videonya yang diperpanjang. Permintaan "10 menit" → konfirmasi dulu, lalu pecah per bab ≤ 90 dtk dalam file terpisah.

## Penyerahan: audio dulu bila ElevenLabs tersambung, naskah di pesan bila tidak

**Sulap Motion — plugin ElevenLabs tersambung (jalur utama):** naskah disetujui → VO per adegan + efek suara di-generate → durasinya diukur → animasi dibangun mengikuti durasi tersebut → `AUDIO_PLAN` diisi → ekspor MP4 bersuara. Seluruh langkahnya ada di `references/suara-elevenlabs.md`. Pesan penutup tetap menyertakan ringkasan naskah VO agar user tahu apa yang diucapkan di setiap adegan.

**Tanpa ElevenLabs / user merekam sendiri:** urutan bakunya: bangun tanpa audio dengan timing baca → serahkan `index.html` + naskah VO DI DALAM pesan penutup → minta user merekam/generate lalu mengirimkan audionya → retime video ke audio tersebut. Contoh teks penutup verbatim ada di Detail Files. Naskah yang sama disimpan sebagai `vo-script.md`. Jangan hanya menulis "naskahnya ada di file": user membaca pesan, bukan folder.

## Selalu mulai dari starter yang tepat

Explainer SELALU berangkat dari starter sesuai gayanya (`assets/`): `starter-explainer-kartun.html`, `starter-explainer-sketsa.html`, atau `starter-explainer.html` (aksi kontinu) — rig sama, PERMUKAAN beda (tekstur, aset, font, warna). Gaya 5–37 dari `assets/contoh/`; gaya resep 38–90 dari starter + contoh terdekat ([gaya-dunia.md](gaya-dunia.md)) yang dibangun dari `starter-explainer-3d.html`, `-piksel.html`, `-panggung.html`, `-kanvas.html`, atau `-data.html` — dunia dibangun kode, kamera mengikuti `SHOTS`/`render(t)`.

Dua mode gerak:

| Mode | Dunia | Gerak utama | Gaya yang memakainya |
|---|---|---|---|
| ALIRAN | strip parallax yang mengalir berdasarkan profil kecepatan, subjek diam di frame, objek dunia melintas | dunianya yang bergerak | aksi kontinu (vektor) |
| KOLASE | kertas/foto yang diam berisi cutout & foto, boleh lebih besar dari frame | kamera: `into` → `settle` → `look` → `home` lalu DIAM; aset `fly` dan tetap bergoyang | kartun kolase, sketsa vintage |

Keduanya boleh dicampur (kolase sejarah → whip ke peta). Koreografi wajib starter kolase: close-up A → `look` B → `home` → baru `say` + `draw` + label → `unsay` → `into`/`settle` push-through ke adegan 2 di luar frame (bukan section yang di-fade).

Jebakan scrub: `tl.pause(t)` milik GSAP menahan callback (`suppressEvents`), sehingga `onUpdate: applyCam` tidak berjalan saat snapshot/scrub meski berjalan normal saat diputar. `seek` harus memakai `tl.pause(t,false)` lalu `applyCam()`. Yang dilarang: menulis dari nol atau dari starter opener — hampir pasti berakhir menjadi "section yang di-fade".

## Default yang sering salah dikira

- **Rasio: bawaannya 16:9 (1920×1080) atau menyesuaikan layar user.** 9:16 HANYA bila user memintanya (Reels/TikTok/Shorts). Jangan menganggap explainer = vertikal.
- **Tanpa player.** Autoplay + loop; panel scrub hanya lewat `?debug=1`.
- **Tanpa subtitle/caption.** Bawaannya tidak ada teks pendamping VO di bagian bawah layar; caption hanya bila diminta user. Informasi dibawa oleh angka besar, label yang hidup di dalam dunia (papan nama, tanda stasiun), dan gambar.
- **Pelajari prinsip referensinya, jangan menyalin perangkat tata letaknya** (kecuali user meminta gayanya ditiru, Hukum #3). Panel tiga kolom, subtitle di bawah, bentuk odometer — kalau referensi memakainya, itu contoh, bukan resep. Ambil prinsipnya (angka berada di dalam dunia, subjek terus bergerak) lalu wujudkan dengan caramu sendiri.
- **Panggung diskalakan mengikuti jendela dengan `position:absolute; left:50%; top:50%; transform:translate(-50%,-50%) scale(s)`**, bukan grid `place-items:center` — sel grid ikut setinggi panggung mentah, sehingga panggung terdorong ke bawah dan terpotong.

## Kerangka yang dipelajari dari referensi (bukan ditiru)

Tulang explainer kolase yang boleh dipakai ulang:

1. **Hook** = satu gambar + satu klaim memancing rasa penasaran.
2. **Pertanyaan tertulis** di layar ("Kenapa bisa?").
3. **Konteks visual**: peta/foto/ilustrasi dunia + label + satu lingkaran merah di titik penting.
4. **Angka besar** yang menghitung naik, lalu dibandingkan (batang sebelum/sesudah).
5. **Linimasa** 2–3 tanggal, satu kalimat tiap tanggal.
6. **Grafik** yang menggambar dirinya sendiri (garis harga, area di bawahnya).
7. **Dampak ke penonton** ("terasa di dompet sehari-hari").
8. **Penutup** memantul ke hook + sumber kecil.

Jangan ambil palet/font/layout persis/maskot/kalimat — kecuali Hukum #3.

## Satu adegan = 3–5 elemen yang menumpuk (bukan satu gambar)

Gagal umum: satu adegan = SATU cutout + satu kalimat. Yang bagus (~20 beat/30 dtk):

1. **Bertambah per frasa.** Setiap frasa VO MENAMBAHKAN satu elemen; elemen lama tetap di tempatnya. Adegan berakhir dengan 3–5 elemen (paling banyak 5) yang bersama-sama menjelaskan: subjek (foto/cutout) + bukti (dokumen, kliping, layar) + skala (angka atau grid pengulangan) + label/stempel tanggal + coretan. Contoh "pesan musuh tak terbaca" = kapal → kapal selam melintas → radio penyadap → lembaran telegram berisi sandi yang terus berganti + stempel RAHASIA → kalimat.
2. **Bukti, bukan pajangan.** Pilih elemen yang menjawab "bentuknya seperti apa?": dokumen ketik dengan stempel (nama perkara · BERSALAH), kliping koran dengan frasa yang disorot, kartu sumber (badge media + judul), layar/mockup, blok tanggal. Dokumen dibangun dengan HTML (kertas putih + border tipis + mono + stempel miring merah) — tidak perlu di-generate.
3. **Pengulangan untuk menunjukkan skala.** Satu gambar diperbanyak menjadi grid (foto anak sekolah menjadi puluhan; satu rotor mesin menjadi 12 rotor) dengan stagger `back.out` — lebih terasa daripada angka saja. Angkanya tetap ada, tapi bukan satu-satunya.
4. **Foto → dokumen.** Foto di-zoom out lalu ternyata berada di sampul majalah / koran; blok tahun muncul di sebelahnya. Satu aset, dua makna.
5. **Elemen yang bergerak sendiri** (deterministik dari `tl.time()`): huruf sandi berganti lalu terurai menjadi teks yang terbaca, jarum jam berlari ke tengah malam, angka menghitung naik, palu hakim mengetuk.
6. **Kamera tetap satu per adegan**: elemen menumpuk di area yang sama; kamera melakukan `look` sedikit (±200 px, z 1–1,15) untuk menyambut elemen baru. Elemen baru = look kecil, bukan cut.
7. **Batas teks tidak berubah**: satu kalimat besar + satu label per adegan. Dokumen/stempel/blok tanggal/catatan tangan dihitung sebagai OBJEK (dibaca sebagai gambar), bukan lapisan teks — syaratnya isinya ≤ 3 baris pendek.
8. **Aset cepat**: properti fotoreal "studio product photo, isolated on pure white" (Higgsfield `gpt_image_2_5`, tanpa wajah nyata) + `mix-blend-mode:multiply` — latar putih lenyap tanpa hapus latar; tanpa `drop-shadow` (jadi persegi). Foto arsip rumit: `image_background_remover` (perlu `prompt`), pangkas bbox alpha.
9. Bila `remove_background` malah menghapus subjeknya (kapal hilang, tersisa haluan kapal lain), jangan dipaksakan — generate properti pengganti.

## Resep teknis — inti yang wajib benar

Detail lengkap (panggung 9:16, `say`/`photo`/`enter`/`draw`, peta, grafik, angka, tint, `cut`, retime, VO terikat timeline) ada di Detail Files. Inti yang sering salah dan harus benar sejak awal:

- **Kalimat per kata** (`say/unsay`): setiap kata `<span class="wd">` (nowrap) masuk dengan `yPercent 60→0, scaleY 1.3→1`, stagger 0.07–0.12, blur vertikal; kata kunci memakai `<span class="wd hl"><i></i>kata</span>` — `<i>` adalah highlighter yang `scaleX 0→1` dari kiri SETELAH kata-katanya selesai (`hlAt`). Frasa yang perlu bisa patah baris JANGAN dijadikan satu `.wd` (inilah penyebab teks meluber keluar frame di 9:16).
- **Cutout ilustrasi** (`enter/leave`): masuk dari bawah dengan overshoot `back.out(1.4)`, drop-shadow pada elemen pembungkus. Filter warna (grayscale) dipasang di `<img>`, bukan di pembungkus — `blurTween` menulis `filter` ke pembungkus dan menghapus filter lain.
- **Anotasi SVG** (`draw`): `strokeDasharray = L`, `strokeDashoffset L→0`. Set `opacity:0` sampai detik mulainya — linecap bulat dengan panjang 0 tampak seperti titik nyasar.
- **VO terikat timeline**: starter sudah memuat "MODUL SUARA Sulap Motion" — isi `window.AUDIO_PLAN` (`vo`, `sfx`, `music`); play/scrub/loop/autoplay ditangani, `scripts/render_mp4.py` membaca rencana yang sama. Durasi adegan mengikuti klip (ukur ffprobe/`vo-pauses.html`); satu file VO panjang boleh lewat `<audio id="vo">` + retime (detail retime di Detail Files).

## Sumber gambar

Generate kartun dalam satu batch (satu gaya prompt, lalu `remove_background`); foto asli dari Wikimedia Commons/NASA/DVIDS berlisensi bebas dengan kredit di layar — jangan screenshot berita/TV; foto sejenis diberi label "ilustrasi". Detail API, lisensi, dan video pelengkap ada di Detail Files.

## Entitas yang disebut WAJIB ditampilkan (aturan penting)

Kegagalan umum: nama disebut tanpa fotonya ("17 pabrik" tanpa pabrik) — penonton tak bisa menghubungkan kata dengan gambar. Prosedurnya:

1. Dari naskah, buat **daftar entitas**: orang, perusahaan, gedung/kota, produk/varian, peristiwa. Setiap entitas = satu gambar di adegannya.
2. Urutan sumber: foto bebas lisensi (Commons/NASA) → foto resmi dari situs produk/artikel (`og:image` halaman, kredit dicantumkan) → foto kiriman user → generate fotoreal berlabel "ilustrasi" hanya untuk tempat/objek generik (pabrik, lini produksi), **tidak pernah** untuk wajah orang nyata.
3. Foto orang dari komposit/meme (misalnya tangkapan layar viral) boleh dipotong dan dihapus latarnya menjadi cutout — hasilnya malah cocok dengan gaya kolase. Cantumkan sumbernya.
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

Dua kebiasaan yang membuat video terasa "itu-itu lagi":

- **Teks hantu / angka tahun berukuran besar**: pilih SATU gaya untuk satu video (outline di satu adegan dan isi penuh di adegan lain terasa tidak konsisten) — dan pastikan terlihat: isian transparan ≥ .18–.25, jangan .08–.12 karena akan menyatu dengan latar. Gaya lain (outline, blur, terpotong tepi) dipakai di video lain, bukan dicampur dalam satu video.
- **Lingkaran / anotasi** tidak harus putus-putus. Bergantianlah: garis utuh tipis, garis warna aksen, garis ganda, kotak sudut, garis bawah tulisan tangan, atau tanpa lingkaran sama sekali.

## Aset harus terasa hidup

Ayunan cutout ±10 px selama 2 dtk terlihat diam. Minimumnya: ayunan ±22–28 px dengan durasi 1,3–1,8 dtk (`sine.inOut`, yoyo), ditambah putaran kecil ±1,5° dan pertumbuhan skala 1→1,06 secara pelan sepanjang adegan, serta geser x beberapa belas px. Beri fase/durasi berbeda untuk tiap objek agar tidak serempak. Untuk objek besar (kapal, kota) tambahkan gerak berarah (berlayar, kamera mendorong) dengan `ease:'none'`.

## Resep kamera kolase: close-up → meluncur → zoom out

Prinsip umum ukuran shot ada di `techniques.md` §3b. Ini satu resep untuk kolase berteks; untuk animasi karakter/proses kamera boleh diam/mengikuti/menyusuri. Jangan paksa ke setiap segmen — kebutuhan narasi alasannya.

Menjawab tiga gagal umum: (a) masuk-keluar terasa PPT; (b) zoom out lalu dorong ke catatan → info terpotong; (c) wide → close-up mendadak.

- **Pola per adegan**: lahir di close-up aset pertama (z ≈ 1,4, mengendap ke 1,32) → meluncur ke aset kedua bersamaan dengan masuknya aset itu → zoom out ke HOME saat judul muncul → **diam** di HOME hingga transisi. Tidak ada dorongan lagi setelah zoom out; catatan/rute cukup dianimasikan elemennya. Rig `#world` (`C={x,y,z}`, helper `look()`, `HOME` dari safe-scale) dirinci di Detail Files.
- **Transisi = push-through** (bukan lompatan): 0,9 dtk sebelum cut, elemen lama sudah pergi dan kamera mendorong (`power2.in`) ke titik aset pertama adegan berikutnya; tepat di cut, adegan baru lahir pada framing itu dan kamera mengendap (`power3.out`). Latar yang berkesinambungan membuat potongan tidak terasa. Aset pertama sudah harus masuk ≤ 0,1 dtk setelah cut agar close-up tidak kosong.
- **Urutan wajib: zoom out TUNTAS dulu, baru teks muncul.** Alasannya: teks yang lahir bersamaan (atau lebih dulu) dengan zoom out "terasa terpotong". Judul, body, label tahun, catatan tangan — semuanya dijadwalkan ≥ 0,1 dtk setelah `home()` selesai. Zoom out dibuat singkat (1,0–1,2 dtk) agar masih ada waktu membaca; bila tidak cukup, buang satu kalimat (kalimat pembuka yang sudah disampaikan VO adalah kandidat pertama).
- Panorama (kota, kapal): pan menyusur 2,5–3 dtk pada z 1,3–1,5, baru ke HOME. Objek yang masuk dari samping "disambut" oleh kamera yang ikut bergerak.
- Wajib: latar/kertas jauh lebih lebar dari frame (`inset:-1400px`) dan vignette DI LUAR rig; jangan menumpuk tween scale lain pada rig (kamera bernapas digantikan oleh koreografi ini).

## Format media sosial (IG Reels / TikTok / Shorts)

- **Zona aman**: pada 1080×1920 teks/angka/HUD/subjek utama di x 70–930, y 150–1500 (UI menutup ±420 px bawah + kanan x > 930, y 880–1520; latar tetap penuh). Gaya 1–3: bungkus `.safe{transform:scale(.78); transform-origin:50% 45%}`, tak ada teks di bawah y 1500. Gaya 4–32 susun langsung di zona itu; angka 9:16 per gaya di resep/contohnya (`?r=916`).
- **Tanpa kontrol**: tidak ada overlay Play maupun slider. R = putar ulang, spasi = jeda. `?clean=1` tetap tersedia untuk render.
- **Audio sejak awal.** Browser blokir autoplay tanpa interaksi (termasuk `file://`) — user anggap bug. Dua lapis:
  1. Di halaman: coba `vo.play()`; bila berhasil → putar dari 0 dengan suara.
  2. Bila ditolak: **JANGAN mulai tanpa suara** — tahan di frame awal ("ketuk / tekan tombol apa saja"); interaksi pertama memulai video + audio bersamaan dari 0. Jangan buat peluncur `.cmd`/`.bat`/shell; hasil cukup `index.html` (+ `assets/`); unmute tanpa interaksi tetap diblokir.

## Fakta

Berita wajib bersumber (EIA/resmi/media besar/Wikipedia Current Events untuk tanggal): daftar di README + kartu penutup. Angka tak terverifikasi tak ditampilkan — klaim kualitatif saja.

## Jebakan yang sudah pernah terjadi

| Gejala | Penyebab | Solusi |
|---|---|---|
| Kalimat meluber keluar frame 9:16 | satu frasa panjang dijadikan satu `.wd` nowrap | pecah per kata |
| Mockup ponsel menutupi baris ke-3 judul | posisi ponsel dihitung untuk judul 2 baris | ukur tinggi judul sebenarnya, ponsel mulai ≥ 60 px di bawahnya |
| Cutout tetap berwarna meski diberi grayscale | `blurTween` menimpa `filter` pada pembungkus | pasang filter warna di `<img>` |
| Titik merah nyasar sebelum coretan digambar | linecap bulat dengan dash length 0 | `opacity:0` sampai `draw` dimulai |
| Latar kanvas WebGL sebenarnya tidak dibutuhkan | explainer 2D | lewati Three.js; cukup rig `#world` + tint + grain |

## Gaya kedua dan ketiga — pointer

**Buku sketsa vintage** dan **aksi kontinu** dirinci penuh di Detail Files (resep vintage; tujuh prinsip aksi kontinu; katalog sudut wajib berganti; simulasi peta rute; jebakan SVG/hero). Aksi kontinu ringkas: satu pahlawan detik 0–akhir, dunia berganti di sekelilingnya, selalu bergerak, angka properti panggung yang dilintasi subjek, sudut berganti (maksimum dua adegan berurutan sudut sama), teks hanya angka besar + label dunia.

## Detail Files

- [explainer-detail/gaya-1-90-dan-rekomendasi.md](explainer-detail/gaya-1-90-dan-rekomendasi.md) — rekomendasi gaya per topik dan tabel lengkap gaya 1–90 (nama, nuansa, cocok untuk, aset). Buka dengan `muse.read` saat menjawab Langkah nol atau memilih gaya apa pun.
- [explainer-detail/resep-teknis-dan-sumber.md](explainer-detail/resep-teknis-dan-sumber.md) — resep teknis lengkap (`photo`, peta, grafik garis, angka besar, tint, `cut`, retime ke VO belakangan) dan sumber gambar/video pelengkap. Buka dengan `muse.read` saat mengimplementasikan efek-efek itu atau saat retiming VO.
- [explainer-detail/gaya-vintage-dan-aksi-kontinu.md](explainer-detail/gaya-vintage-dan-aksi-kontinu.md) — gaya kedua buku sketsa vintage dan gaya ketiga aksi kontinu secara penuh, termasuk katalog sudut dan jebakan teknis SVG. Buka dengan `muse.read` bila gaya yang dipilih adalah sketsa vintage atau aksi kontinu (gaya 3), atau bila hasil terasa seperti slide PPT yang diam.
- [explainer-detail/penyerahan-audio-contoh.md](explainer-detail/penyerahan-audio-contoh.md) — contoh teks penutup verbatim untuk jalur tanpa ElevenLabs / VO direkam user. Buka dengan `muse.read` saat menyerahkan `index.html` + naskah VO di pesan penutup.
