# Detail — Resep teknis dan sumber gambar

Buka berkas ini saat mengimplementasikan `photo`, peta, grafik, angka, tint, `cut`, atau retime, atau saat mencari gambar/video pelengkap. Inti `say`, cutout, `draw`, dan VO terikat timeline ada di `../explainer.md` § Resep teknis — inti yang wajib benar; berkas ini tidak mengulanginya.

## Resep teknis

**Panggung 9:16**: `#stage` 1080×1920, `fit()` sama dengan 16:9. Judul 88–168 px, kicker mono 26 px,
kredit foto 20 px di kiri-bawah.

**Foto** (`photo(sel, at, end, {from,to,x,y})`): `object-fit:cover`, masuk dengan blur berarah, lalu Ken
Burns `scale 1→1.12–1.25` + geser sedikit sepanjang adegan (`ease:'none'`). Gradasi gelap di atas/bawah
(`.dim`, `.top`) agar teks kontras. Grain ringan `mix-blend-mode:overlay`.

Garis putus-putus tidak bisa memakai dashoffset (akan "berjalan"); gunakan `clip-path: inset()` yang dibuka dari kiri (`drawDash`).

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
- **Video pelengkap**: klip 3–8 dtk sebagai layer footage (`../techniques.md` §9b) — dari user, stok
  berlisensi, atau hasil generate lewat MCP bila disetujui (beri label "ilustrasi/rekonstruksi" untuk
  topik faktual). Klip tetap dibungkus desain adegan: kartu, bingkai, anotasi, angka.

