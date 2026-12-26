# Explainer — bercerita lewat gambar, bukan berjualan

Opener menjual satu perasaan; explainer **menuntun satu argumen**. Hukum anti-PPT tetap berlaku, dengan dua kelonggaran: satu adegan boleh berisi kalimat + satu angka/anotasi, dan mockup/peta/grafik boleh "padat" karena dibaca sebagai gambar.

Banyaknya kalimat tidak menentukan banyaknya shot; kamera lebih sering bergerak belum tentu lebih menarik. Resep kolase di dokumen ini pilihan, bukan pola wajib. Untuk kartun edukasi flat berkarakter (gaya 4, **kartun panggung**: satu panggung per adegan, rig sendi, tanpa caption), pelajari [kartun-panggung.md](kartun-panggung.md) — kamera di sana boleh diam/mengikuti subjek/menyusuri sistem; jangan paksa resep kolase ke animasi karakter/proses.

Gaya yang paling sering diminta — **Kartun + VO** (±75 dtk, 9:16, sains/edukasi): latar kertas krem bertekstur + noda warna; ilustrasi flat generate (GPT Image 2) → hapus latar → cutout; Bricolage Grotesque tebal + Caveat; pill warna (oranye/teal/merah/mustard) + coretan spidol; VO terikat timeline. Ini profil gaya tertentu, bukan default rasio umum.

## Langkah nol: pastikan gaya, rasio, durasi, dan audio

User sering cuma berkata "buatkan explainer tentang X" — bila dibiarkan model mengarang gaya, rasio, SEKALIGUS durasinya (bisa jadi 10 menit). Sebelum menulis apa pun ajukan SATU pertanyaan (tanya-jawab agen bila tersedia; bila tidak, tulis daftarnya lalu tunggu jawaban) memuat empat hal di bawah. Lewati yang sudah disebut user; video referensi menentukan gaya (ritme, atau seluruh gaya bila diminta ditiru — SKILL.md Hukum #3).

- **Gaya**: sertakan satu baris rekomendasi per topik (peta lengkap: sejarah→2/23/15/37, legenda→34, alam/peta→16/21, antariksa→13/14, rute→3, sains berkarakter→4/18, sekolah→27/29, kuis→30, data→31, mesin→26, tata ruang→25, Nusantara→36/56/73/90, anak→24/18/35, dst.; gaya 38–90 bila cocok kolom "Cocok untuk"-nya). Tabel lengkap gaya 1–90: [detail gaya](../../../detail/explainer-gaya-1-90.md). Resep/palet/starter gaya 5–90 ada di [gaya-dunia.md](gaya-dunia.md) (5–12 di berkas itu, 13–90 di folder [gaya/](gaya/)) — baca resep gaya terpilih sebelum menulis kode.
- **Rasio**: 16:9 (YouTube/layar) · 9:16 (Reels/TikTok/Shorts) · 1:1. Bila user bilang "terserah" → 16:9.
- **Durasi**: 30 dtk · 60 dtk · 90 dtk. Bila "terserah" → 60 dtk.
- **Audio**: VO + efek suara ElevenLabs (dibuat sebelum animasi) · efek suara saja · VO direkam user nanti (bangun dulu, retime belakangan) · tanpa audio. Bila "terserah": plugin ElevenLabs tersambung → VO + efek suara; tidak tersambung → tanpa audio, naskah VO tetap ditulis.

Yang TIDAK perlu ditanyakan: caption (bawaannya tidak ada) dan player (bawaannya tidak ada, autoplay + loop).

**Batas durasi:** ikuti brief dan VO, tetap ringkas; jumlah adegan ditentukan perubahan konteks (beberapa kalimat bisa berbagi satu dunia). Materi berlebih dipangkas, bukan video diperpanjang. "10 menit" → konfirmasi dulu, pecah per bab ≤ 90 dtk dalam file terpisah.

## Penyerahan: audio dulu bila ElevenLabs tersambung, naskah di pesan bila tidak

**ElevenLabs tersambung (jalur utama):** naskah disetujui → VO per adegan + SFX di-generate → durasi diukur → animasi mengikuti durasi itu → `AUDIO_PLAN` diisi → MP4 bersuara (langkah penuh: `references/suara-elevenlabs.md`). Pesan penutup tetap menyertakan ringkasan VO per adegan.

**Tanpa ElevenLabs / user merekam sendiri:** bangun tanpa audio dengan timing baca → serahkan `index.html` + naskah VO DI DALAM pesan penutup → user mengirim audio → retime. Simpan naskah yang sama sebagai `vo-script.md`; jangan hanya menulis "naskahnya ada di file" — user membaca pesan, bukan folder. Contoh penutup:

> Naskah VO (satu paragraf = satu adegan, angka ditulis dalam huruf):
> 1. … 2. …
> Silakan rekam/generate dengan suara pilihanmu — bicara biasa, jeda ±1 detik antar paragraf, wav/mp3 bebas — lalu kirim ke sini; nanti videonya saya sinkronkan.

## Selalu mulai dari starter yang tepat

Explainer SELALU berangkat dari starter sesuai gayanya (`assets/`): `starter-explainer-kartun.html`, `starter-explainer-sketsa.html`, atau `starter-explainer.html` (aksi kontinu) — rig sama, PERMUKAAN berbeda (tekstur, aset, font, warna). Gaya 5–37 dari `assets/contoh/`; gaya 38–90 dari starter + contoh terdekat per [gaya-dunia.md](gaya-dunia.md), dibangun dari `starter-explainer-3d/-piksel/-panggung/-kanvas/-data.html` dengan kamera mengikuti `SHOTS`/`render(t)`. Dilarang menulis dari nol atau dari starter opener — hampir pasti berakhir menjadi "section yang di-fade".

Dua mode gerak gaya 1–4 (boleh dicampur dalam satu video, mis. kolase untuk sejarah lalu whip ke peta simulasi):

| Mode | Dunia | Gerak utama | Dipakai gaya |
|---|---|---|---|
| ALIRAN | strip parallax mengalir, subjek diam di frame, dunia melintas | dunianya bergerak | aksi kontinu (vektor) |
| KOLASE | kertas/foto diam berisi cutout, boleh lebih besar dari frame | kamera `into→settle→look→home` lalu DIAM; aset `fly`, tetap bergoyang | kartun kolase, sketsa vintage |

Koreografi wajib starter kolase: close-up aset A → `look` ke B → `home` selesai → baru `say` + `draw` + label → `unsay` → push-through ke adegan 2 di luar frame (bukan section di-fade). Jebakan scrub: `tl.pause(t)` menahan `onUpdate: applyCam` saat snapshot/scrub — `seek` harus `tl.pause(t,false)` lalu `applyCam()`.

## Default yang sering salah dikira

- **Rasio: bawaannya 16:9 (1920×1080) atau menyesuaikan layar user.** 9:16 HANYA bila user memintanya (Reels/TikTok/Shorts). Jangan menganggap explainer = vertikal.
- **Tanpa player.** Autoplay + loop; panel scrub hanya lewat `?debug=1`.
- **Tanpa subtitle/caption** kecuali diminta user; informasi dibawa angka besar, label hidup di dalam dunia (papan nama, tanda stasiun), dan gambar.
- **Pelajari prinsip referensi, jangan menyalin tata letaknya** (kecuali diminta meniru gayanya, Hukum #3): panel tiga kolom/subtitle/odometer pada referensi adalah contoh, bukan resep. Ambil prinsipnya (angka di dalam dunia, subjek terus bergerak), wujudkan sendiri.
- **Panggung diskalakan mengikuti jendela dengan `position:absolute; left:50%; top:50%; transform:translate(-50%,-50%) scale(s)`**, bukan grid `place-items:center` — sel grid ikut setinggi panggung mentah, sehingga panggung terdorong ke bawah dan terpotong.

## Kerangka yang dipelajari dari referensi (bukan ditiru)

Tulang yang boleh dipakai ulang:

1. **Hook** = satu gambar + satu klaim pemancing rasa penasaran.
2. **Pertanyaan tertulis** di layar ("Kenapa bisa?").
3. **Konteks visual**: peta/foto lokasi/ilustrasi dunia + label + satu lingkaran merah di titik penting.
4. **Angka besar** yang menghitung naik, lalu dibandingkan (batang sebelum/sesudah).
5. **Linimasa** 2–3 tanggal, satu kalimat tiap tanggal.
6. **Grafik** yang menggambar dirinya sendiri (garis harga, area di bawahnya).
7. **Dampak ke penonton** ("terasa di dompet sehari-hari").
8. **Penutup yang memantul ke hook** + daftar sumber kecil.

Yang tidak boleh diambil: palet, font, tata letak persis, maskot, kalimat — kecuali palet/font/tata letak bila gayanya diminta ditiru (Hukum #3).

## Satu adegan = 3–5 elemen yang menumpuk (bukan satu gambar)

Kegagalan umum: adegan hanya SATU cutout + satu kalimat — penonton tidak tahu "seperti apa" hal yang diceritakan. Explainer bagus ≈ 20 beat per 30 dtk, dengan pola:

1. **Bertambah per frasa**: tiap frasa VO MENAMBAHKAN satu elemen, elemen lama tetap; adegan berakhir 3–5 elemen (maks. 5): subjek + bukti + skala (angka/grid) + label/stempel tanggal + coretan.
2. **Bukti, bukan pajangan**: elemen yang menjawab "bentuknya seperti apa?" — dokumen ketik berstempel, kliping koran tersorot, kartu sumber (badge media + judul), layar/mockup, blok tanggal. Dokumen dibangun HTML (kertas putih, border tipis, mono, stempel miring merah), tidak perlu generate.
3. **Pengulangan untuk skala**: satu gambar jadi grid (foto anak sekolah → puluhan; satu rotor → 12 rotor) stagger `back.out`; angka tetap ada tapi bukan satu-satunya.
4. **Foto → dokumen**: foto zoom out ternyata di sampul majalah/koran, blok tahun di sebelahnya. Satu aset, dua makna.
5. **Elemen bergerak sendiri** deterministik dari `tl.time()`: huruf sandi berganti lalu terurai jadi teks terbaca, jarum jam berlari, angka menghitung naik, palu hakim mengetuk.
6. **Satu kamera per adegan**: elemen menumpuk di area sama, kamera `look` kecil (±200 px, z 1–1,15) menyambut elemen baru — bukan cut.
7. **Batas teks**: satu kalimat besar + satu label per adegan. Dokumen/stempel/blok tanggal/catatan tangan = OBJEK (gambar), syaratnya ≤ 3 baris pendek.
8. **Aset cepat**: properti fotoreal "studio product photo, isolated on pure white" (Higgsfield `gpt_image_2_5`, tanpa wajah nyata) + `mix-blend-mode:multiply` (latar putih lenyap, tanpa hapus latar; jangan `drop-shadow` — bayangan jadi persegi). Foto arsip rumit lewat `image_background_remover` (perlu `prompt`) + pangkas margin transparan (bbox alpha).
9. Bila `remove_background` menghapus subjeknya, jangan dipaksakan — generate properti pengganti.

## Resep teknis (ringkas)

Parameter lengkap (`say/photo/draw`, peta, grafik, retime, kamera kolase): [detail teknis](../../../detail/explainer-teknis-dan-kamera.md). Yang wajib dipegang di sini:

- **Panggung 9:16**: `#stage` 1080×1920, `fit()` sama dengan 16:9; judul 88–168 px, kicker mono 26 px, kredit foto 20 px kiri-bawah (minimum keterbacaan di bawah mengalahkan angka kecil ini bila bertabrakan).
- **Kalimat per kata** (`say/unsay`): tiap kata `<span class="wd">` nowrap, masuk `yPercent 60→0, scaleY 1.3→1`, stagger 0.07–0.12; kata kunci `<span class="wd hl"><i></i>kata</span>`, highlighter `<i>` menyala SETELAH kata selesai. Frasa yang perlu bisa patah baris JANGAN dijadikan satu `.wd` — penyebab teks meluber keluar frame di 9:16.
- **Foto** (`photo()`): `object-fit:cover`, blur berarah saat masuk, Ken Burns `scale 1→1.12–1.25` + geser sepanjang adegan, gradasi `.dim`/`.top` untuk kontras, grain `mix-blend-mode:overlay`. **Cutout** (`enter/leave`): masuk dari bawah `back.out(1.4)`; filter warna dipasang di `<img>`, bukan pembungkus (`blurTween` menimpa `filter` pembungkus).
- **Anotasi SVG** (`draw`): dashoffset `L→0`, `opacity:0` sampai detik mulai (linecap bulat panjang 0 = titik nyasar); garis putus-putus pakai `clip-path: inset()` (`drawDash`), bukan dashoffset. **Peta**: citra NASA MODIS/Worldview + label `.tag` + lingkaran merah + garis putus-putus. **Grafik garis**: `path` dashoffset dari data JS, area fade-in sesudahnya, label 2–3 titik penting. **Angka besar**: tween `{v}` → `Math.round(v)`, `tabular-nums`. **Tint**: lapisan `.tint` full-frame di `#world`, opacity di-tween. **Transisi `cut`**: dunia 1.05× → adegan baru lahir 1.08–1.12× mengendap ke 1 dalam 0.8 dtk, elemen lama keluar ke atas dengan blur sementara.
- **Retime ke VO belakangan**: jangan menulis ulang `build()` — bungkus tween dengan pemetaan linear per adegan `T(t)` (dari `scripts/vo-pauses.html`: `SEG`/`PARA`/`DUR`; −30 dB, jeda ≥0,45 dtk, paragraf ≥0,8 dtk; VO berderau −25 dB / ≥0,9 dtk). Durasi tween tetap, posisi yang meregang; push-through dihitung di waktu baru (`T(cut)-.9`). Satu file VO lebih mudah daripada delapan klip.
- **VO terikat timeline**: starter sudah punya "MODUL SUARA Sulap Motion" — isi `window.AUDIO_PLAN` (`vo` per klip, `sfx`, `music`); `scripts/render_mp4.py` membaca rencana yang sama. Durasi adegan mengikuti klip (ukur dengan ffprobe/`vo-pauses.html`). Satu file VO panjang tetap boleh lewat `<audio id="vo">` + retime.

### Resep kamera kolase (ringkas)

Prinsip shot umum: `techniques.md` §3b. Resep ini menjawab: "elemen masuk-keluar" terasa PPT; zoom out lalu dorong lagi → "info lain terpotong"; wide→close-up langsung "mendadak". Rig penuh: [detail teknis](../../../detail/explainer-teknis-dan-kamera.md).

- Rig `#world`: `C={x,y,z}`, `transformOrigin:'0 0'; scale:z; x:540-sx*z; y:960-sy*z`; `HOME` = identitas (z 1), dihitung dari safe-scale.
- **Per adegan**: lahir close-up aset pertama (z ≈1,4→1,32) → meluncur ke aset kedua → zoom out ke HOME saat judul muncul → **diam** di HOME. Transisi **push-through**: 0,9 dtk sebelum cut kamera mendorong ke titik aset pertama adegan berikut; aset itu masuk ≤0,1 dtk setelah cut.
- **Zoom out TUNTAS dulu, baru teks** (≥0,1 dtk setelah `home()` selesai); zoom out 1,0–1,2 dtk, bila waktu baca kurang buang kalimat pembuka. Panorama: pan 2,5–3 dtk z 1,3–1,5 lalu HOME. Latar `inset:-1400px`, vignette di LUAR rig, tanpa tween scale lain pada rig.

## Sumber gambar

Sumber dan lisensi gambar (generate batch, foto Commons/NASA, video pelengkap) ada di [detail teknis](../../../detail/explainer-teknis-dan-kamera.md) § Sumber gambar — buka file itu sebelum mengambil aset apa pun.

## Entitas yang disebut WAJIB ditampilkan (aturan penting)

Kegagalan umum: perusahaan disebut tanpa fotonya, penemu tanpa wajahnya, "17 pabrik" tanpa pabriknya, produk tanpa kemasannya.

1. Dari naskah, buat **daftar entitas**: orang, perusahaan, gedung/kota, produk/varian, peristiwa. Setiap entitas = satu gambar di adegannya.
2. Urutan sumber: foto bebas lisensi (Commons/NASA) → foto resmi (`og:image`, kredit dicantumkan) → foto user → generate fotoreal berlabel "ilustrasi" hanya untuk tempat/objek generik, **tidak pernah** untuk wajah orang nyata.
3. Foto orang dari komposit/meme boleh dipotong/dihapus latarnya jadi cutout (cocok dengan kolase); cantumkan sumber.
4. Bila semuanya gagal, tanyakan ke user sebelum memakai siluet/placeholder.

## Keterbacaan di ponsel (aturan keras)

Video 9:16 ditonton di layar ±6 inci dan safe-area scale 0,78 memperkecil lagi; 22 px/26 px hampir tidak terbaca. MINIMUM pada panggung 1080 px (sebelum safe-scale):

| jenis teks | minimum |
|---|---|
| body copy / keterangan | 44 px |
| label nama, kicker, tahun | 34 px (sub-label 32 px) |
| kredit / sumber | 30 px, kontras memadai (opacity ≥ .6) |
| anotasi tulisan tangan | 48 px |
| judul | 100 px ke atas; judul panjang boleh mengecil sampai 88 px |

Bila memakai safe-scale, kalikan dulu dengan 1/0,78. Tidak ada teks di bawah 30 px, tanpa kecuali. Bila ada informasi yang "tidak muat", pindahkan ke adegan lain atau buang — bukan dikecilkan.

## Variasi, bukan pola yang tetap — dan aset harus terasa hidup

- **Teks hantu / tahun besar**: pilih SATU gaya per video (outline satu adegan, isi penuh adegan lain = tidak konsisten); isian transparan ≥ .18–.25, jangan .08–.12 (menyatu dengan latar). Gaya lain dipakai di video lain.
- **Lingkaran/anotasi** bergantian: garis utuh tipis, aksen, ganda, kotak sudut, garis bawah tulisan tangan, atau tanpa lingkaran — tidak harus putus-putus.
- **Aset hidup**: minimum ayunan ±22–28 px, 1,3–1,8 dtk (`sine.inOut` yoyo) + putaran ±1,5° + skala 1→1,06 pelan + geser x belasan px, fase berbeda per objek (ayunan ±10 px/2 dtk terlihat diam). Objek besar: gerak berarah `ease:'none'`.

## Format media sosial (IG Reels / TikTok / Shorts)

- **Zona aman**: pada 1080×1920 teks/angka/HUD/subjek utama di x 70–930, y 150–1500 (UI menutup ±420 px bawah + kolom kanan x>930, y 880–1520; dunia tetap full-frame). Gaya 1–3: bungkus `.safe{transform:scale(.78); transform-origin:50% 45%}`, tanpa teks di bawah y 1500. Gaya 4–32: susun langsung di zona itu (angka per gaya di resep/contoh `?r=916`).
- **Tanpa kontrol**: tidak ada overlay Play maupun slider. R = putar ulang, spasi = jeda. `?clean=1` tetap tersedia untuk render.
- **Audio harus terdengar sejak awal.** Autoplay audio diblokir browser tanpa interaksi, dan user menganggap "suaranya tidak keluar" sebagai bug: (1) coba `vo.play()` — berhasil → putar dari 0 bersuara; (2) bila ditolak, **JANGAN mulai tanpa suara** — tahan frame awal dengan petunjuk "ketuk / tekan tombol apa saja", interaksi pertama memulai video + audio bersamaan dari 0. Jangan buat file peluncur (`.cmd`/`.bat`/skrip shell) — hasilnya cukup `index.html` (+ `assets/`). Trik putar-tanpa-suara-lalu-unmute juga tidak berhasil.

## Fakta

Explainer berita wajib bersumber: cari lebih dulu (EIA/lembaga resmi, media besar, Wikipedia Current Events untuk tanggal), simpan sumber di README + ringkasan di kartu penutup. Angka belum terverifikasi tidak ditampilkan — klaim kualitatif saja.

## Jebakan yang sudah pernah terjadi

| Gejala | Penyebab | Solusi |
|---|---|---|
| Kalimat meluber keluar frame 9:16 | satu frasa panjang dijadikan satu `.wd` nowrap | pecah per kata |
| Mockup ponsel menutupi baris ke-3 judul | posisi ponsel dihitung untuk judul 2 baris | ukur tinggi judul sebenarnya, ponsel mulai ≥ 60 px di bawahnya |
| Cutout tetap berwarna meski diberi grayscale | `blurTween` menimpa `filter` pada pembungkus | pasang filter warna di `<img>` |
| Titik merah nyasar sebelum coretan digambar | linecap bulat dengan dash length 0 | `opacity:0` sampai `draw` dimulai |
| Latar kanvas WebGL sebenarnya tidak dibutuhkan | explainer 2D | lewati Three.js; cukup rig `#world` + tint + grain |
| Snapshot/scrub tidak menerapkan kamera | `tl.pause(t)` menahan `onUpdate: applyCam` | `tl.pause(t,false)` lalu `applyCam()` |

## Gaya khusus (ringkas — resep penuh di file detail)

Detail: [detail gaya vintage & aksi kontinu](../../../detail/explainer-gaya-vintage-aksi.md).

- **"Buku sketsa vintage"** (ukiran sepia di atas kertas tua; explainer sejarah): satu batch generate dengan awalan prompt yang sama ("Vintage 19th-century copperplate engraving illustration, fine sepia ink cross-hatching, etching style … isolated on a plain white background, no text, no border"); potret tokoh disebut era/profesinya bukan namanya + label nama di layar + kredit "ilustrasi gaya ukiran"; cutout latar-terhapus dipasang `mix-blend-mode:multiply` di atas tekstur kertas hasil generate; Playfair Display 900 + Garamond italic + Cinzel small-caps; tahun besar "ghost" outline + label "Tempat · Tahun" sebagai linimasa tanpa garis; generator maks. 4 job bersamaan — remove-background dikirim 3–4 sekaligus.
- **"Aksi kontinu"** — satu subjek yang tak pernah berhenti: satu pahlawan dari detik 0 sampai akhir (yang berganti DUNIA di sekelilingnya), selalu bergerak (parallax looping, garis kecepatan, partikel), angka adalah properti panggung yang dilintasi/disapu subjek, sudut pandang berganti (samping → depan → miring → atas), palet berubah = tempo berubah, perbandingan di dalam dunia yang sama (bukan panel), teks hanya angka besar + label dunia. **Sudut WAJIB berganti** (tidak ada 3 adegan berurutan bersudut sama); pemecah monoton termurah: **simulasi peta rute** (rute dashoffset, penanda mengikuti garis, kamera zoom 2–2,5× → seluruh rute, total muncul setelah zoom out). Jaga siluet/warna/posisi pahlawan; latar cukup diperlambat sampai 40 %, jangan dihentikan.

## Detail Files

- `~/workspace/custom-skills/sulap-motion-v1-7-7-chatgpt/detail/explainer-gaya-1-90.md` — rekomendasi per topik + tabel lengkap gaya 1–90. Buka (`muse.read`) saat memilih gaya di langkah nol.
- `~/workspace/custom-skills/sulap-motion-v1-7-7-chatgpt/detail/explainer-teknis-dan-kamera.md` — resep teknis penuh + kamera kolase penuh + sumber gambar. Buka saat menulis kode starter atau men-retime VO.
- `~/workspace/custom-skills/sulap-motion-v1-7-7-chatgpt/detail/explainer-gaya-vintage-aksi.md` — resep penuh gaya vintage & aksi kontinu (SVG/GSAP, katalog sudut, peta rute, jebakan). Buka saat mengerjakan salah satunya.
