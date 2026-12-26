# mesin-hush-lokasi-kendaraan

Detail HUSH: `lokasi.py` (L) dan `kendaraan.py` (KD). Buka saat membangun set jalan/rumah/toko/ruang atau mobil/sepeda HUSH.

## lokasi.py · kit lokasi, properti, detail jalan (impor sebagai `L`)

- `P(o, x=0, y=0, z=0): return (o[0] + x, o[1] + y, (o[2] if len(o) > 2 else 0) + z)`
- `tanah(o, ukuran=(80, 80), warna="#58c456", c=None)`
- `jalan(o, panjang=60, lebar=5.0, arah="y", c=None, trotoar=1.6)`  
  jalan aspal + garis putus + trotoar di kedua sisi.
- `rumah(o, w=5.0, d=4.5, h=3.0, warna="#fff3df", atap="#ff7a59", pintu="#3d8bff", yaw=0, c=None, lantai2=False)`  
  rumah balok dengan atap limas, pintu, jendela (menyala saat malam). Muka rumah menghadap -Y sebelum diputar.
- `toko(o, w=9.0, d=5.0, h=3.4, warna="#ff8fc2", nama="PESTA", neon="#ff5ad1", c=None)`  
  bangunan toko / balai beretalase lebar dengan papan nama neon.
- `pohon(o, h=3.2, warna="#3fae4a", c=None, seed=0)`
- `semak(o, r=0.5, warna="#2f9e44", c=None)`
- `palem(o, h=4.6, c=None, seed=0)`
- `lampu_jalan(o, h=3.4, c=None, watt=260, warna="#ffd9a0")`  
  tiang lampu; mengembalikan (bahan bohlam, lampu) supaya bisa dinyalakan saat malam.
- `tali_lampu(a, b, n=9, kendur=0.6, c=None, warna=("#ffd23f", "#ff6fb1", "#5ad1ff", "#ffffff"), kuat=3.2, r=0.10)`  
  tali lampu hias dari a ke b; bohlam warna-warni yang berpendar.
- `bendera(a, b, n=10, kendur=0.4, c=None, warna=("#ff5a4f", "#ffd23f", "#3d8bff", "#4cc66d", "#ff6fb1"))`
- `bukit(o, n=7, jarak=55, c=None, seed=3, warna=("#49b85a", "#3da552", "#5cc96a"))`  
  deretan bukit kerucut di kejauhan (latar).
- `awan(o, n=6, tinggi=22, jarak=45, c=None, seed=5)`
- `bintang(o, n=140, c=None, seed=9)`
- `pagar(o, panjang=6.0, arah="x", c=None, warna="#ffffff")`
- `meja_pesta(o, c=None)`  
  meja bertaplak + kue tingkat + gelas. Mengembalikan tinggi permukaan meja.
- `balon(o, n=3, c=None, seed=1, tinggi=2.3)`
- `kotak_surat(o, c=None, warna="#3d8bff")`
- `tong_sampah(o, c=None, warna="#2fb86a")`
- `bangku(o, c=None, arah="x")`
- `hidran(o, c=None)`
- `pot(o, c=None, bunga="#ff6fb1", r=0.2)`
- `bunga_rumput(o, luas=(4, 4), n=10, c=None, seed=0)`  
  rumpun rumput dan bunga kecil ditabur di petak (luas) berpusat di o: halaman tidak lagi rata polos.
- `gedung(o, w=7.0, d=6.0, h=11.0, warna="#ffd9a8", c=None, seed=0, orang=True)`  
  gedung bertingkat di latar: kisi jendela, beberapa siluet orang di dalamnya, tangki dan kotak AC di atap. Muka menghadap -Y.
- `rambu(o, c=None, warna="#2c6bff", teks="P")`
- `burung(c=None, warna="#3a3f4a")`  
  burung sederhana: badan + dua sayap yang bisa dikepakkan (sayap['L'/'R'].rotation_euler.y).
- `ruang(o, w=9.0, d=7.0, h=3.3, dinding="#f6ecd6", bawah="#2c4fd6", lantai="#eef0f3", c=None, lampu=95, panel=True)`  
  ruang dalam yang terbuka ke arah -Y (sisi kamera): lantai berubin, tiga dinding berlis warna, plafon berpetak dengan panel lampu.
- `loker(o, n=6, c=None, warna="#2c4fd6", h=1.9)`  
  deret loker menghadap -Y, mulai dari o ke arah +X.
- `jam_dinding(o, c=None, r=0.3)`
- `spanduk(o, teks="GO TEAM", w=3.4, h=0.7, warna="#2c4fd6", c=None, warna_teks="#ffc42e")`
- `papan_tulis(o, c=None, w=3.2, h=1.3, teks="12 x 12 = ?")`
- `meja_kursi(o, c=None, warna="#c98a55")`  
  meja + kursi murid menghadap -Y (murid duduk di sisi +Y).
- `jendela_dalam(o, c=None, w=2.0, h=1.4)`  
  jendela di dinding belakang ruang (menghadap -Y) dengan pemandangan langit, bukit, awan.
- `kulkas(o, c=None, warna="#bfe8dc")`
- `lemari_dapur(o, w=3.0, c=None, warna="#ffe3b0", daun="#ff9d2e")`  
  lemari bawah + meja dapur + lemari gantung, menempel dinding belakang (menghadap -Y), berpusat di o.
- `pigura(o, c=None, warna="#ff9d2e", w=0.6, h=0.75)`
- `tanaman(o, c=None, h=1.1)`
- `neon(a, b, warna="#ff4fd8", c=None, r=0.03, kuat=4.0)`  
  garis neon lurus dari a ke b.
- `pengeras(o, c=None, h=1.5, w=0.8, warna="#1d1b2a", neon_="#ff4fd8")`  
  pengeras suara menghadap -Y; mengembalikan konus-konusnya (skala bisa didenyutkan mengikuti ketukan).
- `meja_dj(o, c=None, t=0.78, warna="#1d1b2a")`  
  meja DJ menghadap -Y (DJ berdiri di sisi +Y): dua piringan yang bisa diputar, mixer dengan tombol menyala, batang EQ di muka meja.
- `panggung(o, c=None, w=10.0, d=4.5, h=0.8)`  
  panggung menghadap -Y: lantai gelap berneon, dinding LED dengan batang EQ, rangka lampu dengan sorot dan laser.
- `sofa(o, c=None, warna="#ff8a3c", w=2.4)`
- `rak_roti(o, c=None, w=2.6, n=3)`  
  rak dinding berisi roti (menghadap -Y).
- `rak_piringan(o, c=None, w=1.8, n=3, seed=0)`  
  rak piringan hitam / buku tipis warna-warni (menghadap -Y).
- `drum(o, c=None)`  
  set drum sederhana yang ditinggal di panggung.
- `papan_iklan(o, teks="CAR WASH", warna="#2c6bff", teks2=None, z=3.3, c=None)`  
  papan iklan di tiang, muka ke -Y. teks2 = baris kecil kuning di bawahnya (tempat lelucon).
- `zebra(o, n=7, c=None)`  
  zebra cross melintang jalan yang membujur sumbu Y, berpusat di o.
- `panah_jalan(o, maju=True, c=None)`  
  panah marka di lajur (maju=True menunjuk +Y).
- `lampu_lalin(o, c=None, merah=True)`  
  lampu lalu lintas, lampu menghadap -Y.
- `meter_parkir(o, c=None, warna="#3d8bff")`
- `pom_bensin(o, c=None, nama="GAS", status="EMPTY", sisi=-1)`  
  pom bensin kecil: kanopi merah di empat tiang, dua pompa, papan nama tinggi di tepi jalan. sisi=-1: jalan ada di arah -X dari pom.

## kendaraan.py · mobil dan sepeda (impor sebagai `KD`)

- `mobil(warna="#ff4b3e", c=None, plat=None)`  
  mobil mungil beratap terbuka, satu kursi, muka ke -Y. Mengembalikan induknya (kosong). Pengemudi duduk di (0, +0.3): pakai setir().
- `setir(g, mob, t, wajah="marah", toleh=0.0, pose=None, getar=0.0)`  
  dudukkan tokoh g di mobil `mob` (ikut posisi dan arah mobil), kedua tangan di setir. pose = kunci pose pengganti (mis. satu lengan keluar).
- `sepeda(warna="#ff5a9d", kursi=1, c=None)`  
  sepeda muka ke -Y; kursi ke-i di y = 0.18 + i*0.8 (kursi > 1 = sepeda panjang). Mengembalikan dict(e, roda, engkol, bel, kursi).
- `tinggi_sadel(g, sp)`  
  nilai kunci pose `z` supaya tokoh g duduk tepat di sadel sepeda sp (untuk pose buatan sendiri, mis. berhenti dengan satu kaki turun).
- `kayuh(g, sp, i, t, putaran=0.0, wajah="marah", mulut=None, santai=False, toleh=0.0)`  
  dudukkan tokoh g di kursi ke-i sepeda sp dan kayuh. putaran = jumlah putaran pedal sejauh ini (mis. ketukan musik x laju).
- `gelinding(sp, jarak)`  
  putar roda sesuai jarak tempuh (meter).
