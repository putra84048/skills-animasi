# mesin-hush-dasar-tokoh

Detail HUSH: `dasar.py` (D) dan `tokoh.py` (T). Buka saat memakai bentuk/bahan/cahaya/kamera dasar atau tokoh balok HUSH.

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
- `Tokoh.__init__(self, nama, kulit="#f9d2a8", baju="#ff5a4f", celana="#2c3a66", rambut="#8a4a1e", gaya_rambut="duri", busana="kaos", pola=None, pola_warna="#ffffff", sepatu="#f4f4f0", aksen="#ffffff", bintik=False, topi_pesta=None, topi="#2c4fd6", skala=1.0, ringan=False, coll=None, celana_pola="rajut", logo=None, strip=None, kacamata=None, kumis=False, hidung=None, mata_skala=1.0)`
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
