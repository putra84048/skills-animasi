# Mesin KALEM (Blender) — set, benda, tampilan: detail fungsi

Modul KALEM di dalam Blender: `kampung` (K), `benda` (BD), `lembut` (G), `teks_kalem`. Peta letak set besar: `set-kalem.md`.

## kampung.py · set rumah dan kampung (impor sebagai `K`)

Satuan meter, `o` = titik asal set, `c` = koleksi set, `ct` = koleksi tokoh (figuran). Tiap set besar mengatur letak isinya sendiri;
ubah warna dengan membuat bahan bernama sama lebih dulu (`B.cat("dinding_dapur", "#a3bfae")` sebelum `K.dapur`).

- `arah(ob, vec)`  
  putar lampu/benda supaya sumbu -Z menunjuk ke vec.
- `dinding_sekolah(a, b, h, c, tebal=0.16, dado=1.0, atas="#eee1c4", bawah="#4c9a7c", lubang=())`  
  dinding dari a ke b (titik lantai), krem di atas, lis hijau di bawah, dengan lubang jendela/pintu. lubang = [(jarak dari a, lebar, z bawah, z atas), ...].
- `jendela_nako(o, yaw, w, h, c, kusen="#3f7f63")`  
  jendela kaca nako (bilah kaca miring) dengan kusen hijau. o = tengah bawah. Bilah tidak menahan matahari.
- `papan_tulisan(o, teks, w, h, c, dasar="#f3ead6", bingkai="#c8392b", warna_teks="#c8392b", yaw=0, tinggi_teks=None, tebal_bingkai=0.05)`  
  papan nama tempat (KANTIN, POS SATPAM): papan + bingkai + tulisan. Menghadap -Y (yaw untuk dinding samping).
- `papan_menu(o, c, baris=("MENU", "Nasi uduk 5.000", "Gorengan 1.000", "Es teh 3.000", "Mi goreng 7.000"), w=0.9, h=1.1)`
- `jam_dinding(o, c, r=0.22, yaw=0)`
- `rak_dinding(o, c, w=1.2, isi=("#c8392b", "#d9a440", "#3f8f5a", "#c8392b", "#e7d9b5", "#3f6fa8"), seed=0)`
- `etalase(o, c, w=1.3, d=0.5, h=0.45, seed=1)`  
  etalase kaca berisi gorengan, di atas meja konter. o = tengah bawah.
- `konter(o, c, panjang=3.2, tinggi=0.95, dalam=0.7, depan="#2f8c86", atas="#eadbbd", yaw=0)`  
  meja konter warung/kantin: muka depan panel toska bergaris, alas atas krem. Muka depan menghadap -Y (sebelum yaw).
- `meja_panjang(o, c, panjang=2.4, yaw=0, kayu="#c99a63", kaki="#3f7f63")`
- `piring(o, c, isi="#f3e7c9")`
- `gelas(o, c, isi="#b86a2c")`
- `buku(c, warna="#c8473a", w=0.16, h=0.21, tebal=0.03)`  
  buku tulis: sampul berwarna + halaman putih menyembul di tiga sisi. Berdiri di bidang XZ (menghadap -Y).
- `figuran(nama, rng, coll, cewek=None)`  
  siswa acak berseragam (latar).
- `renceng(a, b, c, n=7, seed=3, warna=("#e23b3b", "#f2b632", "#2f7fd1", "#3aa65a", "#e86aa6", "#f08a2c"))`  
  tali dengan untaian jajanan sachet bergantung (warung).
- `kipas_dinding(o, c, yaw=0)`
- `poster(o, c, judul="JAGA KEBERSIHAN", warna="#3f7fbf", w=0.6, h=0.8, yaw=0)`
- `krat(o, c, warna="#d6402f", tumpuk=2, yaw=0)`
- `kursi_plastik(o, c, warna="#2f74c0", yaw=0)`
- `kantin(o, c, ct=None, seed=7, figur=True)`  
  kantin sekolah. Konter di kanan (muka menghadap -X), meja makan di kiri, jendela nako di dinding kiri. Lebar 8 (x), dalam 7 (y), tinggi 3,1. Kembalikan dict(konter_x, figuran, meja): konter_x = x muka depan konter, figuran = daftar Boneka (kosong kalau figur=False), meja = titik tengah dua meja makan. Peta: references/set-kalem.md.
- `tabung_gas(o, c)`
- `kompor(o, c, wajan=True)`  
  kompor gas dua tungku (hitam) + wajan. o = tengah bawah di atas meja.
- `rak_piring(o, c, seed=4)`
- `tudung_saji(o, c, warna="#d64a63")`
- `lampu_gantung(o, c, watt=60, warna="#ffc98a", kap="#3f6e5c")`
- `kalender(o, c, yaw=0, warna="#c8392b")`
- `dapur(o, c, ct=None, seed=12)`  
  dapur rumah. Meja dapur + kompor + bak cuci di dinding belakang (jendela di atasnya), meja makan bertaplak kotak-kotak di tengah, kulkas di kanan. Lebar 5, dalam 4,6, tinggi 2,8. Kembalikan dict(kompor, meja) (titik lantai). Peta: references/set-kalem.md.
- `rumah_gang(o, c, yaw=0, warna="#efe6d2", pintu="#6f8f6a", atap="#b5523a", seed=0, lebar=4.2, nyala=False)`  
  muka rumah petak di sisi gang (menghadap -Y sebelum yaw): teras bertiang putih, atap genteng menjorok, pintu + jendela berteralis, pagar tembok rendah. o = tengah bawah garis pagar.
- `tiang_listrik(o, c, h=6.5)`
- `pohon_bulat(o, c, h=3.2, r=1.3, seed=0, warna=("#4f8a3c", "#5e9a45", "#447a35"))`
- `genangan(o, c, rx, ry, seed=0)`  
  genangan air: datar mengilap sedikit di atas jalan.
- `gang(o, c, ct=None, panjang=26.0, lebar=2.6, seed=21, basah=True, nyala=False)`  
  gang sempit beton di sepanjang sumbu +Y dari o; deret rumah di kedua sisi, got di tepi, tiang dan kabel, pohon di belakang. Kembalikan dict(tengah) = titik tengah gang. Peta: references/set-kalem.md.
- `payung(c, warna="#3d5f9a", r=0.55)`  
  payung lipat terbuka: kanopi segi delapan + gagang. Pivot di genggaman, gagang ke +Z.
- `motor(o, c, yaw=0, warna="#c8392b")`  
  motor bebek sederhana (parkir).
- `pos_ronda(o, c, yaw=0)`  
  pos ronda kayu: bale-bale, empat tiang, atap seng miring, dinding setengah bambu, kentongan, bohlam.
- `lampu_jalan_kampung(o, c, watt=120)`
- `jendela_nyala(o, c, w=1.0, h=0.8, yaw=0, warna="#ffcf85", kuat=2.2)`
- `ronda(o, c, ct=None, seed=31, basah=True)`  
  pojok gang malam: pos ronda di tepi jalan, rumah dengan jendela menyala di belakang, pohon mangga, lampu jalan. Kembalikan dict(pos) = tengah pos ronda. Peta: references/set-kalem.md.

## benda.py · benda kecil yang dipegang (impor sebagai `BD`)

- `piring(nama)`  
  piring kosong (Ø 25 cm).
- `piring_ceplok(nama)`  
  piring + telur ceplok.
- `piring_tempe(nama)`  
  piring + tiga potong tempe goreng.
- `piring_nasi(nama)`  
  piring + nasi + kerupuk.
- `dadar(nama, r=0.085, induk=None, loc=(0, 0, 0))`  
  telur dadar bulat (bisa diletakkan di piring atau wajan lewat induk).
- `piring_dadar(nama)`
- `rak_telur(nama)`  
  rak telur kertas 3x4 (lebar 30 cm) + 2 telur 'lebih' di atasnya. Kembalikan (empty, telur di lubang, telur lebih). Atur isinya dengan isi_rak().
- `isi_rak(lubang, lebih, n, n_lebih=0)`  
  n telur di lubang (yang kosong lebih dulu: kanan depan), n_lebih telur ditumpuk di atas (0-2).
- `telur(nama, loc=(0, 0, 0), induk=None, r=0.026)`  
  satu telur cokelat (berdiri).
- `cangkir(nama, warna="#efede4", bibir="#3f7a5a")`  
  cangkir enamel: badan berbintik, bibir berwarna, gagang ke +X. Berlubang, jadi dari atas tampak kosong.
- `isi_cangkir(nama, induk, warna="#7a3d1a", tinggi=0.07)`  
  permukaan minuman di dalam cangkir (teh/kopi). Sembunyikan untuk cangkir kosong.
- `wajan(nama)`  
  wajan besi: mangkuk dangkal berlubang + gagang kayu ke arah +X. Asal di dasar tengah.
- `mangkuk(nama, warna="#f4f2ec", isi=None, r=0.075)`  
  mangkuk berlubang (Ø 15 cm); isi = warna permukaan kuah/bubur, atau None untuk kosong.
- `buku(nama, warna="#c8473a", w=0.16, h=0.21, tebal=0.03)`  
  buku tertutup (rebah). Asal di dasar tengah.
- `ponsel(nama, warna="#1d1f24", layar="#9cc7e8", nyala=1.5)`  
  ponsel (rebah, layar ke atas, sedikit bercahaya).

## lembut.py · tampilan KALEM, kabut, hujan, anti-kedip, grade (impor sebagai `G`)

- `kabut(o, ukuran, rapat=0.012, warna="#fff1dc")`  
  kabut tipis dalam ruang: berkas matahari dari jendela jadi tampak.
- `hujan(o, ukuran, jumlah=1500, panjang=(0.12, 0.26), miring=(7, -4), kuat=0.25, tebal=0.0022, seed=3, alfa=0.16, hindari=())`  
  garis hujan tipis samar dalam kotak (o = tengah bawah). Satu mesh, tanpa bayangan, tidak digaris tinta (koleksi dekal). hindari = [((x, y), r), ...]: tidak ada garis dalam radius r dari titik itu (ruang di depan kamera close-up).
- `ukur(a)`  
  angka tampilan dengan cara ukur.py (a = float 0..1 HxWx3). Kembalikan dict.
- `kualitas_hd(sc, gi="gi")`  
  setelan EEVEE untuk hasil HD (Blender 5.x): ray tracing + GI layar resolusi penuh, bayangan lebih halus, filter piksel lebih tajam. Dipakai bersama render 1440x2560 yang diperkecil ke 1080x1920 saat dirakit.
- `garis_kalem(tebal=1.5, warna=(0.075, 0.048, 0.034), jahitan=(0.6, (0.13, 0.095, 0.08)), awalan=None)`  
  garis hanya di tokoh (set tanpa garis, bentuk dari bayangan seperti acuan), lebih tipis dan cokelat, bukan hitam. Satu koleksi 'garis_<nama>' per tokoh: close-up menggaris tokoh yang difokus saja, karena garis Freestyle digambar sesudah render dan tidak ikut kabur oleh DOF (tokoh di latar yang kabur tidak boleh bergaris tajam).
- `pilih_garis(nama=None)`  
  koleksi yang digaris: satu tokoh (close-up) atau semua tokoh.
- `bahan_kalem(awalan=None, kotor=0.14, sss=0.25)`  
  kulit sedikit tembus cahaya (subsurface: batas terang-gelap hangat, tidak seperti plastik) dan baju sedikit kusam bernoda (belang lebar, bukan butir). Bentuk dan warna dasar tokoh tidak berubah.
- `dof_kalem(sc, maks=160.0)`  
  kabur latar/depan yang lebar (lensa terbuka); ukuran bokeh maksimum dinaikkan untuk render 1440.
- `detail_set(koleksi_tokoh="tokoh", kuat=1.0, skala=55.0)`  
  detail mikro untuk bahan SET (tokoh tidak disentuh): tonjolan halus + bintik warna tipis (±5%), supaya bidang besar (dinding, lantai, taplak, kayu, aspal) tidak licin seperti plastik saat ditonton HD. Skala dalam ruang objek (per meter): 55 = butir ±2 cm, cukup besar supaya tidak berkelip di bidikan lebar.
- `grade_sinema(a, keluar=(1080, 1920), gaya="emas", suasana="siang", cocok=0.6, tetap=None, **ubah)`
- `cari_impit(koleksi_tokoh="tokoh", tol=0.0006, min_luas=2e-5, kecuali=None)`  
  pasangan sisi SEARAH dari dua objek set berbeda yang sebidang (<tol) dan saling tumpang. Sisi searah berarti dua-duanya menghadap kamera di tempat yang sama, jadi gantian menang di depth buffer tiap frame = berkedip. (Sisi berlawanan, mis. dasar piring di atas meja, tertutup badan objeknya sendiri.) Hasil: {(a, b): dict(luas, normal, luas_a, luas_b)}.
- `rapikan_impit(geser=0.0015, koleksi_tokoh="tokoh", cetak=True, putaran=6)`  
  geser objek yang LEBIH KECIL dari tiap pasangan sebidang sejauh `geser` searah normal sisinya (ke arah yang terlihat), supaya satu sisi selalu di depan. 1,5 mm tidak tampak di layar, tapi cukup untuk depth buffer di jarak 0,03-600 m.

## teks_kalem.py · caption, judul, tanda kanal, kartu BERSAMBUNG (dipakai rakit_kalem)

Warna penutur: putih, kuning, hijau, emas, ungu, pink, oranye, biru, tosca.

- `caption(im, teks, umur=1.0, warna="putih", penutur=None, y=0.715)`  
  caption 1-3 kata, huruf besar, di ~71% tinggi layar. penutur = nama tokoh (pil di atas, warna sama).
- `judul(im, baris1, baris2, umur=1.0, y=0.335)`  
  kartu judul shot pertama: dua baris rata tengah, baris 1 putih, baris 2 kuning.
- `merek(im, logo, alfa=0.9)`  
  tanda kanal kecil di kiri atas: bagian 1 putih, bagian 2 emas (milik pembeli; jangan pakai logo kanal lain).
- `latar_bersambung(im)`  
  gambar terakhir digelapkan, dikaburkan, dan ditarik ke biru tua keabuan (acuan kartu penutup).
- `bersambung(im, bagian="", umur=1.0, logo=None, masuk=0.45)`  
  kartu penutup: latar = gambar terakhir digelapkan (memudar masuk selama `masuk` detik), BERSAMBUNG... kuning besar, 'Bagian 2: <judul>' putih kecil di bawahnya, tanda kanal kecil di bawah.

## Detail Files

- `mesin.md` — ringkasan semua modul HUSH dan KALEM. Buka dengan `muse.read` untuk pegangan tiap sesi.
- `mesin-detail-kalem-kerangka.md` — detail `kalem` dan `boneka`. Buka bila perlu argumen persis kerangka film/tokoh KALEM.
- `set-kalem.md` — peta letak isi set besar KALEM.
