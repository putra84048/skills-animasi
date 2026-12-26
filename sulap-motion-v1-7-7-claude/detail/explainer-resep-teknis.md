# Resep teknis explainer — detail explainer.md

Buka file ini saat menulis kode adegan (say/photo/cutout/SVG/peta/grafik/angka/tint/cut), saat retime VO yang datang belakangan, atau saat kena jebakan scrub/filter/dash. Kamera kolase ada di bagian Kamera di file ini.

## Resep teknis

**Panggung 9:16**: `#stage` 1080×1920, `fit()` sama dengan 16:9. Judul 88–168 px, kicker mono 26 px,
kredit foto 20 px di kiri-bawah.

**Kalimat per kata** (`say/unsay`): setiap kata `<span class="wd">` (nowrap) masuk dengan
`yPercent 60→0, scaleY 1.3→1`, stagger 0.07–0.12, blur vertikal; kata kunci memakai
`<span class="wd hl"><i></i>kata</span>` — `<i>` adalah highlighter yang `scaleX 0→1` dari kiri SETELAH
kata-katanya selesai (`hlAt`). Frasa yang perlu bisa patah baris JANGAN dijadikan satu `.wd` (inilah
penyebab teks meluber keluar frame di 9:16).

**Foto** (`photo(sel, at, end, {from,to,x,y})`): `object-fit:cover`, masuk dengan blur berarah, lalu Ken
Burns `scale 1→1.12–1.25` + geser sedikit sepanjang adegan (`ease:'none'`). Gradasi gelap di atas/bawah
(`.dim`, `.top`) agar teks kontras. Grain ringan `mix-blend-mode:overlay`.

**Cutout ilustrasi** (`enter/leave`): masuk dari bawah dengan overshoot `back.out(1.4)`, drop-shadow pada
elemen pembungkus. Filter warna (grayscale) dipasang di `<img>`, bukan di pembungkus — `blurTween`
menulis `filter` ke pembungkus dan menghapus filter lain.

**Anotasi SVG** (`draw`): `strokeDasharray = L`, `strokeDashoffset L→0`. Set `opacity:0` sampai detik
mulainya — linecap bulat dengan panjang 0 tampak seperti titik nyasar. Garis putus-putus tidak bisa
memakai dashoffset (akan "berjalan"); gunakan `clip-path: inset()` yang dibuka dari kiri (`drawDash`).

**Peta**: citra satelit domain publik (NASA MODIS/Worldview) sebagai dasar + label `.tag` mono dengan
garis kiri kuning + lingkaran merah + garis putus-putus untuk jalur. Lebih jujur dan lebih cepat
daripada menggambar peta sendiri.

**Grafik garis**: hitung titik dari data di JS, `path` digambar dengan dashoffset, area gradasi fade-in
sesudahnya, titik data muncul dengan stagger, label hanya untuk 2–3 titik penting (awal, puncak,
terakhir).

**Angka besar**: tween objek `{v}` → `textContent = Math.round(v)`; `font-variant-numeric: tabular-nums`.

**Tint per adegan**: lapisan `.tint` full-frame (malam/dingin/gelap) di dalam `#world`, opacity-nya
di-tween — murah dan langsung mengubah suasana.

**Perpindahan antar adegan** (`cut`): dorong dunia 1.05× lalu adegan baru lahir di 1.08–1.12× dan
mengendap ke 1 dalam 0.8 dtk; elemen lama keluar ke atas dengan blur SEMENTARA yang baru masuk. Kamera
tetap bernapas di sela-selanya.

**Retime ke VO yang datang belakangan** (video dirancang lebih dulu tanpa audio). Tanpa ffmpeg: buka
`scripts/vo-pauses.html`, pilih audionya, salin `SEG` (awal setiap potongan ucapan), `PARA` (awal setiap
paragraf = adegan) dan `DUR`; angkanya sama persis dengan `silencedetect` (ambang -30 dB relatif puncak,
jeda >= 0,45 dtk, paragraf >= 0,8 dtk; ubah bila VO-nya berisik). Langkahnya: jangan menulis ulang
build(). Bungkus `tl.to/fromTo/set` dengan pemetaan posisi linear per adegan `T(t)` dari batas adegan
lama (OLD) ke awal paragraf VO (NEW, dari silencedetect jeda ≥0,9 dtk; VO berderau memerlukan ambang
−25 dB). Durasi tween tetap; yang meregang hanya posisinya. Transisi push-through dihitung langsung di
waktu baru (`T(cut)-.9`) agar tetap presisi. Satu file VO lebih mudah daripada delapan klip.

**VO terikat timeline** (bila ada): semua starter Sulap Motion sudah dilengkapi "MODUL SUARA Sulap
Motion" — cukup isi `window.AUDIO_PLAN` (`vo` per klip, `sfx`, `music`); pemutaran, scrub, loop, dan
penahanan autoplay sudah ditangani, dan `scripts/render_mp4.py` membaca rencana yang sama untuk memadukan
audio MP4. Durasi adegan mengikuti durasi klip (ukur dulu dengan ffprobe atau `vo-pauses.html`). Satu file
VO panjang tetap diperbolehkan lewat `<audio id="vo">` + retime.

## Sumber gambar

- **Hasil generate** (kartun): Higgsfield `gpt_image_2` (1k, medium), satu gaya prompt untuk semua aset
  ("flat vector, outline coklat tebal, warna hangat, latar putih polos"), lalu `remove_background` → PNG
  transparan. Generate dalam satu batch agar gayanya seragam.
- **Foto asli**: Wikimedia Commons API
  `action=query&generator=search&gsrnamespace=6&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1920`
  → periksa `LicenseShortName` (Public domain / CC BY / CC BY-SA), unduh thumb 1920 px, tulis kreditnya
  di layar. NASA (MODIS/Worldview) dan DVIDS/DoD berstatus domain publik. Jangan memakai screenshot
  berita/TV.
- Bila foto lokasi yang persis tidak tersedia, pakai foto sejenis dan beri label "ilustrasi" — jangan
  berpura-pura.
- **Video pelengkap**: klip 3–8 dtk sebagai layer footage (`techniques.md` §9b) — dari user, stok
  berlisensi, atau hasil generate lewat MCP bila disetujui (beri label "ilustrasi/rekonstruksi" untuk
  topik faktual). Klip tetap dibungkus desain adegan: kartu, bingkai, anotasi, angka.

## Jebakan yang sudah pernah terjadi

| Gejala | Penyebab | Solusi |
|---|---|---|
| Kalimat meluber keluar frame 9:16 | satu frasa panjang dijadikan satu `.wd` nowrap | pecah per kata |
| Mockup ponsel menutupi baris ke-3 judul | posisi ponsel dihitung untuk judul 2 baris | ukur tinggi judul sebenarnya, ponsel mulai ≥ 60 px di bawahnya |
| Cutout tetap berwarna meski diberi grayscale | `blurTween` menimpa `filter` pada pembungkus | pasang filter warna di `<img>` |
| Titik merah nyasar sebelum coretan digambar | linecap bulat dengan dash length 0 | `opacity:0` sampai `draw` dimulai |
| Latar kanvas WebGL sebenarnya tidak dibutuhkan | explainer 2D | lewati Three.js; cukup rig `#world` + tint + grain |
| Kamera tidak bergerak saat snapshot/scrub, meski normal saat diputar | `tl.pause(t)` milik GSAP menahan callback (`suppressEvents`), sehingga `onUpdate: applyCam` tidak berjalan | `seek` memakai `tl.pause(t,false)` lalu `applyCam()` |

## Resep kamera kolase: close-up → meluncur → zoom out

Prinsip umum ukuran shot untuk semua jenis video ada di `techniques.md` §3b. Bagian ini adalah satu resep
untuk kolase yang berteks. Untuk animasi karakter/proses, kamera boleh diam, mengikuti subjek, atau
menyusuri sistem setelah penyingkapan awal. Jangan memaksakan resep ini ke setiap segmen; jadikan
kebutuhan narasi sebagai alasannya.

Resep ini menjawab tiga kegagalan yang umum: (a) animasi yang hanya "elemen masuk, elemen keluar" terasa
PPT; (b) setelah kamera zoom out lalu mendorong lagi ke catatan, "info lain terpotong"; dan perpindahan
langsung dari wide ke close-up "terasa mendadak karena latar tiba-tiba zoom in".

- Rig `#world` = kamera: state `C={x,y,z}` (titik fokus dalam koordinat adegan + zoom), diterapkan setiap
  frame: `transformOrigin:'0 0'; scale:z; x:540-sx*z; y:960-sy*z` dengan (sx,sy) titik fokus setelah
  safe-scale. Helper `look(at,x,y,z,dur,ease)`; `HOME` = posisi identitas (pusat frame, z 1) — hitung dari
  safe-scale, bukan sembarang (540,960).
- **Pola per adegan**: lahir di close-up aset pertama (z ≈ 1,4, mengendap ke 1,32) → meluncur ke aset
  kedua bersamaan dengan masuknya aset itu → zoom out ke HOME saat judul muncul → **diam** di HOME
  hingga transisi. Tidak ada dorongan lagi setelah zoom out; catatan/rute cukup dianimasikan elemennya.
- **Transisi = push-through** (bukan lompatan): 0,9 dtk sebelum cut, elemen lama sudah pergi dan kamera
  mendorong (`power2.in`) ke titik aset pertama adegan berikutnya; tepat di cut, adegan baru lahir pada
  framing itu dan kamera mengendap (`power3.out`). Latar yang berkesinambungan membuat potongan tidak
  terasa. Aset pertama sudah harus masuk ≤ 0,1 dtk setelah cut agar close-up tidak kosong.
- **Urutan wajib: zoom out TUNTAS dulu, baru teks muncul.** Alasannya: teks yang lahir bersamaan (atau
  lebih dulu) dengan zoom out "terasa terpotong". Judul, body, label tahun, catatan tangan — semuanya
  dijadwalkan ≥ 0,1 dtk setelah `home()` selesai. Zoom out dibuat singkat (1,0–1,2 dtk) agar masih ada
  waktu membaca; bila tidak cukup, buang satu kalimat (kalimat pembuka yang sudah disampaikan VO adalah
  kandidat pertama).
- Panorama (kota, kapal): pan menyusur 2,5–3 dtk pada z 1,3–1,5, baru ke HOME. Objek yang masuk dari
  samping "disambut" oleh kamera yang ikut bergerak.
- Wajib: latar/kertas jauh lebih lebar dari frame (`inset:-1400px`) dan vignette DI LUAR rig; jangan
  menumpuk tween scale lain pada rig (kamera bernapas digantikan oleh koreografi ini).
