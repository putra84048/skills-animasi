# Mesin HUSH (Blender) — detail fungsi

Modul HUSH yang jalan di dalam Blender: `dasar` (D), `tokoh` (T), `lokasi` (L), `kendaraan` (KD), `film`. Satuan meter, tokoh menghadap -Y, warna `"#rrggbb"`, sudut derajat.


## dasar.py · scene, bahan, bentuk, cahaya, kamera (impor sebagai `D`)

- `lin(c)`  
  '#rrggbb' atau (r,g,b) sRGB 0..1 -> RGBA linear
- `reset(fps=60, res=(1080, 1920), sampel=12)`
- `koleksi(nama, induk=None)`
- `langit(ufuk, puncak, kuat=1.0, putih=0.55)`
- `bahan(nama, warna, kasar=0.62, kilap=0.35, pola=None, pola_warna="#ffffff", pola_skala=18.0, emisi=0.0)`  
  Bahan lembut. pola: None | 'bintik' | 'garis' | 'kotak' | 'bintang' (bintik jarang besar).
- `nyala(nama, warna, kuat=3.0)`  
  bahan menyala (lampu, neon, layar). kuat bisa diubah lewat set_nyala().
- `sinar(nama, warna, kuat=3.0, alfa=0.3)`  
  berkas cahaya tembus pandang (sorot panggung): menyala, makin pudar menjauhi sumber (sumber = sisi atas benda).
- `set_nyala(m, kuat)`
- `datar(nama, warna)`  
  warna rata tanpa cahaya (bagian wajah).
- `jendela(nama="jendela")`  
  kaca jendela: gelap di siang hari, menyala hangat di malam hari (lihat set_malam).
- `set_malam(k)`  
  k 0 = siang, 1 = malam: jendela dan lampu jalan menyala.
- `kotak(nama, ukuran, loc=(0, 0, 0), coll=None, mat=None, bulat=0.0, seg=3, pivot="tengah", lancip=None, rot=None, induk=None)`  
  Kotak (x,y,z) bertepi membulat. pivot 'tengah' | 'bawah' | 'atas'. lancip=(fx,fy) memperkecil sisi atas. mat (juga di silinder/bola) = Material dari B.cat(...) atau nama material yang sudah dibuat.
- `silinder(nama, r, h, loc=(0, 0, 0), coll=None, mat=None, seg=20, pivot="bawah", r2=None, sumbu="z", induk=None, rot=None)`
- `bola(nama, r, loc=(0, 0, 0), coll=None, mat=None, skala=(1, 1, 1), kasar=False, induk=None)`  
  kasar=True -> bola low-poly bersegi (pohon, semak, awan).
- `cakram(nama, rx, rz, loc=(0, 0, 0), coll=None, mat=None, induk=None, seg=24)`  
  elips datar di bidang XZ (menghadap -Y): mata, pipi, stiker.
- `busur(nama, r, tebal, a0, a1, loc=(0, 0, 0), coll=None, mat=None, induk=None, n=14, pipih=1.0)`  
  pita melengkung datar di bidang XZ dari sudut a0 ke a1 (derajat; 270 = bawah): senyum, mata terpejam, alis.
- `kerucut(nama, r, h, loc=(0, 0, 0), coll=None, mat=None, seg=6, induk=None, rot=None)`
- `teks(nama, isi, tinggi=0.3, loc=(0, 0, 0), coll=None, mat=None, tebal=0.02, rot=(90, 0, 0), induk=None, rata="CENTER")`  
  tulisan 3D (papan, neon, angka melayang). Menghadap -Y secara bawaan.
- `kawat(nama, titik, r=0.012, coll=None, mat=None)`
- `lengkung(a, b, kendur, n=16)`
- `kosong(nama, loc=(0, 0, 0), induk=None, coll=None)`
- `tanpa_bayangan(*obs)`
- `matahari(rot=(55, 0, 30), kuat=3.2, warna="#fff1d8", sudut=7.0)`
- `lampu(nama, loc, warna="#ffd9a0", watt=120.0, r=0.12, coll=None, bayangan=True, jenis="POINT", rot=None, kerucut_=70)`
- `kamera()`
- `bidik(cam, pos, target, roll=0.0, lens=None, fokus=None, f=None)`

## tokoh.py · tokoh balok (impor sebagai `T`)

- `campur(a, b, k)`
- **class `Tokoh`** Proporsi gaya ini: satuan u = 0,28 m. Badan 2u x 2u x 1u, lengan dan kaki 1u x 2u x 1u menempel rata, kepala hampir kubus (0,44 x 0,42 x 0,40) LEBIH SEMPIT dari badan. Tinggi ±1,52 m + rambut.
- `Tokoh.__init__(self, nama, kulit="#f9d2a8", baju="#ff5a4f", celana="#2c3a66", rambut="#8a4a1e", gaya_rambut="duri",`
- `Tokoh.wajah(self, nama, mulut=None)`
- `Tokoh.hidup(self, t, bicara=False, kedip=True)`  
  kedip otomatis + mulut bergerak kalau bicara. Panggil setelah wajah().
- `Tokoh.taruh(self, x, y, yaw=0.0, z=0.0)`
- `Tokoh.pose(self, p)`  
  p = nama pose atau dict; sudut derajat. lengan=(angkat ke depan, buka ke samping).
- `Tokoh.jalan(self, t, laju=1.0, dasar=None)`  
  ayunan jalan di atas pose dasar; laju 1 = langkah santai.
- `Tokoh.lompat(self, t, tempo=2.2, tinggi=0.22, fase=0.0, dasar=None)`  
  lompat-lompat riang (kerumunan pesta).
- `Tokoh.pegang(self, ob, sisi="R", loc=(0, 0, 0), rot=(0, 0, 0))`  
  benda ditaruh DI DALAM genggaman (titik tengah tangan), jadi selalu tampak terpegang.
- `Tokoh.titik(self, apa="kepala")`
- `acak(nama, rng, coll=None, pesta=False, ringan=True, skala=None)`  
  figuran acak dari palet (untuk kerumunan).
- Ekspresi (`tk.wajah(nama)`): netral, senyum, senang, tawa, kaget, sedih, marah, sinis, pejam, bicara
- Pose bernama (`T.POSE[nama]`): diri, santai, hore, hore1, lambai, tunjuk, sodor, pegang, pikir, silang, melayang, pinggang, takut, lesu, duduk
- Kunci pose: `lenganL/R=(angkat ke depan, buka ke samping)`, `sikuL/R`, `kakiL/R`, `lututL/R`, `badan=(condong, putar)`, `kepala=(angguk, toleh, miring)`, `z` (naik, dalam tinggi tokoh), `gepeng`. `buka` negatif (tangan menutup ke tengah) hanya berlaku kalau `angkat` ≥ 30.
- Gaya rambut: duri, gumpal, klimis, bob, kuncir, tipis, topi, kupluk. Busana: kaos, hoodie, jaket, kemeja. Pola kain: bintik, bintang, garis, kotak, kisi, bunga. `celana_pola`: rajut, jeans, kisi.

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

## film.py · daftar shot, kamera, suasana

- `ease(k)`
- `lerp(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))`
- `pegas(k, pantul=1.6)`  
  0 -> 1 dengan sedikit lewat (untuk benda yang muncul 'pop').
- `CAM(p0, t0, lens=28, p1=None, t1=None, lens1=None, roll=0.0, roll1=None, fokus=None, f=2.0, goyang=0.004, busur=(0, 0, 0), hentak=0.0, laju=1.0)`  
  Kamera 3D: bergerak p0 -> p1 sambil membidik t0 -> t1. busur = lengkungan jalur (orbit / derek), roll -> roll1 miring,
- **class `Film`** 
- `Film.__init__(self, nama, dur, fps=60, sub=2, akar=None)`  
  fps = fps video akhir; sub = sub-frame per frame (dirata-rata saat rakit -> blur gerak yang halus).
- `Film.shot(self, t0, cam, suasana="siang", atur=None, nama="")`
- `Film.siap(self)`
- `Film.suasana(self, nama)`
- `Film.terapkan(self, t)`
- `Film.frak(self, t)`  
  kemajuan shot yang sedang jalan (0..1) dengan lengkung yang sama dengan kamera, supaya benda dan kamera bergerak bersama.
- `Film.jalankan(self)`
- `ikut(p, tg, dy, **kw)`  
  kamera yang bergerak sejauh dy searah sumbu Y bersama bendanya (pakai dengan F.frak(t) untuk posisi benda).
- `muat(here)`  
  baca hasil `python3 -m mesin.suara susun`: (W, KATA, kt). kt("kata", ke=1) = detik mulai kata narator itu (dikurangi 0,04),
- Suasana bernama: `siang`, `sore`, `senja`, `malam`, `ruang` (dalam ruang terang), `dalam` (ruang gelap). Bisa juga dict sendiri.
- `F.selalu = fn(t, shot)`: dipanggil tiap frame sesudah `atur` shot, untuk gerak latar (awan, burung).

## Detail Files

- `mesin.md` — ringkasan HUSH/KALEM tiap sesi. Buka dengan `muse.read`.
- `mesin-detail-hush-python.md` — detail `rakit`, `musik`, `suara` (HUSH/python3).
