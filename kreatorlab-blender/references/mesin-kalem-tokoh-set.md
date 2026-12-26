# mesin-kalem-tokoh-set

Detail KALEM: `boneka.py` (B), `kampung.py` (K), `benda.py` (BD), `lembut.py` (G). Buka saat membuat tokoh Boneka, set kampung/dapur/kantin/gang, benda pegang, atau tampilan lembut/hujan/kabut/anti-kedip.

## boneka.py · tokoh mainan KALEM (impor sebagai `B`)

- `class Boneka(nama, kulit="#c98d58", rambut="balok", warna_rambut="#24221f", tutup=None, warna_tutup="#2d2d2d", busana="seragam", baju="#f2f1ec",
  celana="#7d8188", sepatu="#1e1e22", sarung=("#5a3a2a", "#c7a25a"), tubuh="biasa", kacamata=None, kumis=None, papan_nama=None, lencana="#22346e",
  rok=None, skala=1.0, coll=None, seed=None, tepi_hijab=None, pita_peci=None, panel_peci=None)`  
  rambut: 'balok' (cowok, atas rata) | 'belah' (balok dengan belahan samping) | 'pendek' (tipis, orang tua) | 'panjang' (cewek tanpa hijab) | None tutup: None | 'hijab' | 'peci' | 'topi' busana: 'seragam' (kemeja putih lengan pendek + celana) | 'kaos' | 'kemeja' (lengan panjang) | 'jaket' | 'singlet' (+ sarung) | 'gamis' (baju panjang sampai mata kaki) | 'daster' tubuh: 'biasa' | 'gendut' | 'kecil' (anak)  
  Nama bagian tokoh berawalan `<nama>_` (mis. `kakek_peci`); nama tokoh harus unik dan tidak boleh menjadi awalan nama benda set.
  - `taruh(x, y, yaw=0.0, z=0.0)`: posisi di lantai (z = tinggi pijakan), yaw derajat (0 = menghadap -Y, 90 = +X, -90 = -X, 180 = +Y).
  - `pose(p)`: p = nama di `POSE` atau dict: `lenganL/lenganR=(angkat, buka)`, `sikuL/sikuR`, `kakiL/kakiR`, `lututL/lututR`, `badan=(condong, putar)`,
    `kepala=(angguk, toleh, miring)`, `z` (lompat). Pakai `KL.pose(tok, ...)` supaya ada napas.
  - `duduk(alas=0.48, p="duduk")`: paha di permukaan setinggi `alas` (kursi 0,48, bale 0,58).
  - `wajah(nama, mulut=None)`: ekspresi (dipanggil otomatis oleh `KL.Tok`; set `tok.ex`).
  - `titik("wajah"|"dada"|"kaki")`: titik dunia untuk kamera.
  - `tangan["L"/"R"]`, `lengan`, `siku`, `kepala`, `root`: empty rig (untuk `KL.pusat_tangan` dan sejenisnya).
- Ekspresi `EXPR`: netral, senyum, senang, tawa, kaget, bingung, sedih, marah, sinis, ngantuk, pejam, bicara, gugup. Atau dict sendiri: `dict(mata="buka"|"setengah"|"lengkung"|"pejam"|"kaget", alis=(miring, naik), mulut="kecil"|"senyum"|"buka"|"o"|"datar"|"murung", keringat=True)`.
- Pose `POSE`: diri, santai, sodor, pegang, pegang1, tunjuk, pinggang, silang, pikir, kaget, lambai, duduk, lesu.
- `cat(nama, warna, kasar=0.62, kilap=0.28, variasi=0.07, skala=4.0, pola=None, pola_warna="#000000", pola_skala=10.0, ao=0.45, pola_warna2=None, tepi=None)`  
  Bahan "dicat tangan": warna dasar dengan sedikit belang lembut + gelap di lekukan (AO), tanpa tekstur gambar. pola: None | 'kotak' (sarung kotak-kotak) | 'tartan' (blok bertumpuk + garis tipis pola_warna; pola_warna2 = warna blok) | 'ubin' (nat lantai) | 'garis' (garis tegak). tepi: kilau tipis di tepi bentuk (acuan: garis terang di dalam garis tinta gelap pada tokoh).
- `bongkah(nama, ukuran, loc=(0, 0, 0), coll=None, mat=None, bulat=0.05, seg=2, pivot="tengah", atas=(1.0, 1.0), bawah=(1.0, 1.0), gembung=0.0, induk=None, rot=None, sudut=38.0, iris=0, kerut=None)`  
  kotak membulat bersegi lembut. atas/bawah = pengali lebar (x, y) sisi atas/bawah (meruncing). gembung = perut/pipi menggembung di tengah tinggi (hanya terasa di tengah bila iris > 0: sisi tegak dipotong mendatar). kerut = (lapis, amp): tonjolan kain mendatar bertumpuk (acuan daster). sudut = batas sudut halus.
- `prisma(nama, titik2d, tebal, loc=(0, 0, 0), coll=None, mat=None, induk=None, rot=None)`  
  bidang poligon (x,z) ditebalkan ke arah +Y (kerah, tetes keringat, kumis).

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
