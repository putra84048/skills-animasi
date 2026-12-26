# Gaya 11 — Roblox

Path `assets/...`, `scripts/...`, dan `references/...` di berkas ini relatif terhadap folder skill `skills/sulap-motion/`.

Gaya Roblox menampilkan video cerita bergaya gim sandbox: tokoh balok berkepala silinder dengan wajah sederhana
hidup di satu kota gim yang siang dan cerah. Rumah bata, papan kayu, dan plester beratap pelana berdiri jauh lebih
besar dari tokoh, di tepi jalan aspal biru keabuan bergaris putih putus-putus, trotoar ubin terang, tiang listrik, dan
pohon rimbun; di kejauhan ada alun-alun dan bukit hijau. Cerita dipotong cepat dari satu lokasi ke lokasi lain (±2 dtk
per bidikan) dengan satu kata caption putih di tengah layar, wajah yang berganti ekspresi, dan cincin putih tebal yang
memancar dari setiap suara. Angka HUD besar dan angka merah yang memercik dipakai bila ceritanya tentang angka.

**Cocok untuk**: cerita warga satu kota ("Di kota ini..."), kebiasaan sehari-hari, kejadian lucu atau berantai, konten
anak muda; juga uang, kuota, skor, waktu, atau apa pun yang bertambah dan berkurang.

**Starter dan setelan**
- Contoh lengkap: `assets/contoh/roblox.html` (sumber potret katalog; 16:9, dan 9:16 lewat `?r=916`): cerita 14 dtk, 8 bidikan, tiga lokasi dalam satu kota. Salin sebagai titik awal, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- `starter-explainer-3d.html`, render langsung ke kanvas (`antialias:true`) dengan ACES exposure 1, tanpa grain atau vinyet:
  `renderFrame` diganti `renderer.render(scene,cam)` (tanpa `rtFull` dan `POST`).
- Cahaya siang cerah: hemisfer langit #eaf3ff / tanah #6f6a5e .75, matahari #fff6ea 1.35 dari arah (−8,16,14) dengan bayangan
  PCFSoft 2048 (bias −.0004, normalBias .02 × maks(1, s/18)), langit gradasi layar #2b8ce6 → #a6d6f4, kabut #b2d9f2.
  Kamera bayangan dan kabut diatur per bidikan lewat `cahaya(pusat, s, [dekat, jauh])`, berpusat di subjek bidikan: dekat
  s 14–16 dengan kabut 160–800; jalan atau rumah s 20–22, kabut 180–900; bukit s 16, kabut 300–1500; udara s 250, kabut 500–1600.
- Resolusi 16:9 1920×1080; versi 9:16 lewat `?r=916`.
- Huruf: Arimo 700 (pengganti Arial Bold) untuk angka HUD; Poppins 800 untuk caption (huruf geometris sangat tebal seperti video
  viral), dimuat dengan `document.fonts.load('800 100px Poppins')` supaya ikut ditunggu sebelum potret.
- Skala dunia: tabel **Skala dunia** di bawah (konstanta `SK` di contoh).
- Palet wajib: kulit #efc595 (warga lain #e0ad78/#d9a066/#c99063/#b47a4c/#a8714a), kemeja kotak-kotak #4a8ad8/#1d4f9e (tokoh kedua
  belang #d33a30 di atas #f2f0ea), batik #6b3a1e/#e8cf9a atau #24406e/#e3d6b0, koko #f0ebde berlis #c9a64a, rompi #e8742a berpita
  #e9e6a6, celana #121b37, sepatu #26262c, rambut #7a3b21 atau #1b1410/#2b1d14, uban #dcdad4; rumput #55a83a, bukit #4c9a34,
  aspal #5d6679 bergaris putih #f2f2ec putus-putus 6/12, trotoar #cfd1d4 (ubin 4), bata merah #b9583c bernat #cfc7b8 (bata 1 × .31),
  bata pasir #cfae86, papan kayu #6e4733 (.5), plester putih berwarna per rumah, atap sirap abu #4f5768 atau merah #ab4630, bingkai
  putih #f3f1ec, kaca gradasi #a9d4f2 → #4f8fc6; pagar rendah balok batu cokelat keemasan #b58e57/#a8834f/#c09a62/#9b784a di atas
  nat #5f4b35.
- HUD:
  - angka besar putih 112 px (9:16) / 96 px (16:9), dengan garis hitam 4 px dari delapan `text-shadow` ditambah bayangan;
  - angka merah #e8232b 62/54 px bergaris hitam 3 px;
  - caption putih Poppins 800 100 px (9:16) / 80 px (16:9) bergaris #141414 6 px (enam belas `text-shadow`) + bayangan jatuh
    `0 10px 14px` di 66,5 % / 72 % tinggi layar; kata yang lebih lebar dari 780 px (16:9: 1500 px) diperkecil.
- **9:16**: tiap bidikan menulis kamera 9:16 sendiri (`k9`). Lebar pandang 9:16 hanya ±17° ke kiri-kanan, jadi bidikan darat
  memakai fov 50–58 (16:9: 34–40) dari jarak yang sama atau 1–2 lebih dekat dengan subjek di tengah, dan bidikan udara fov 60
  (16:9: 42) dari sedikit lebih tinggi. Angka besar di y 298 (15,5 %), caption di y 1277 (66,5 %), angka merah ±150 px dari
  sumbernya lalu naik 150 px, dan cincin teriakan paling besar 390 px (16:9: 470) sehingga tetap di x 150–930 bila sumbernya di
  tengah (x 540). Benda di tepi (gerobak, papan) boleh terpotong; sumber angka merah tetap di dalam bingkai.

**Skala dunia** (tabel `SK` di contoh). Tokoh 5,3 dari telapak sampai ubun-ubun (rambut menambah .1–.3), lebar 4 dengan lengan,
bahu 3,8, pinggul 2. Kolom "contoh" dipakai apa adanya; "juga lolos" = nilai lain yang tetap masuk akal.

| Benda | Contoh (satuan) | × tokoh | Catatan |
|---|---|---|---|
| Pintu | 4 × 8 | 1,5 | juga lolos 4,4 × 8,6 (1,6×) |
| Dinding satu lantai | 9,5 | 1,8 | pintu tetap punya ambang di bawah emper; juga lolos 12,5 (2,3×) di atas lantai +1 |
| Jendela | 4 × 3,6, ambang 3 | 0,7 | juga lolos 4 × 4,8 |
| Atap pelana | naik ≤ 7,5, emper 1,1 | – | bubungan rumah 1 lantai ±17 (3,2×), 2 lantai ±26 (4,9×) |
| Meja, meja lapak | 2,6 | 0,5 | setinggi pinggang |
| Etalase gerobak | 3,65 | 0,7 | setinggi dada |
| Bale-bale, bangku | 2,3 / 2 | 0,4 | kaki tokoh yang duduk menjuntai |
| Pos ronda | tiang 9,2, bubungan ±12 | 1,7 / 2,3 | atap jauh di atas kepala; juga lolos tiang 8,6 |
| Kentongan | panjang 1,8, bentang 3,5–5,3 | dada–kepala | digantung tali dari balok depan |
| Podium | 3,4 | 0,64 | |
| Tiang listrik | 24, jarak 34 | 4,5 | kabel melengkung 2,2 |
| Pohon | 16–20, beringin ±28 | 3–5 | |
| Jalan, trotoar | 22, 7 (tinggi .35) | 4,2 / 1,3 | |
| Gedung panjang 2 lantai | 70 × 18 × 19 + atap | – | |
| Bendungan | 62 × 42 | 12 × 8 | |
| Alun-alun, bukit | 100 × 110, kubah r 160 × t 58 | – | |

**Resep teknis**
- `kotak(w,h,d,r=.06,lembut=true)` = ekstrusi bersudut membulat r; `lembut=false` membiarkan normal bersegi sehingga
  tepinya tampak tajam (balok batu).
- `MW(map, uk)` = bahan bertekstur yang UV-nya dihitung ulang di shader (`onBeforeCompile`): proyeksi kotak dari posisi lokal ×
  skala model × skala instance, `uk` satuan dunia per ulangan. Dipakai untuk semua yang diskalakan atau ber-instance (dinding,
  atap, pohon, kain baju), sehingga bata, papan, sirap, daun, dan motif kain tidak meregang.
- Tokoh = hierarki `Group`. Badan `kotak(2,2,1)`; lengan dan kaki `kotak(.98,…)` dengan sendi di bahu (y 3.82) dan
  pinggul (y 2). Lengan terbagi dua: atas kain .85, bawah 1.2 yang berengsel di siku (`lengan[i].siku`, .66 di bawah
  bahu): kulit untuk lengan pendek, atau kain .8 + tangan kulit .42 untuk lengan panjang; `lengan[i].tangan` 1,1 di bawah siku
  memegang benda. Kaki terbagi dua: celana 1.7, sepatu .32.
  `tokoh({baju, celana, sepatu, kulit, rambut:[gaya, warna, biji], peci, kumis, topi, celemek})`.
- Kepala `LatheGeometry` silinder r .64 × t 1.22 dengan sudut membulat r .16. Wajah berupa
  `CylinderGeometry(.648,…, t 1, open, θ -.85…+.85)` dengan kanvas transparan 512×448 bergaya acuan: mata elips hitam besar
  berjarak lebar (x .305/.695), alis tebal dekat mata, mulut kecil bergaris hitam berisi merah. Ekspresi lewat `eks(tokoh, nama)` →
  `texWajah(nama, kumis)` (semua disiapkan sekali di awal): `senyum` (lengkung, bawaan), `netral` (garis datar), `bicara` (mulut
  terbuka merah; `bicara(tk,t)` menggantinya dengan wajah dasar ±7,5 kali per detik dengan pola acak tetap per tokoh), `napas`
  (mata terpejam ◡, mulut o kecil), `melongo` (mata membesar, alis naik, mulut lonjong tinggi), `teriak` (mata > <, bukaan hitam
  selebar jarak mata dengan deretan gigi atas rata, lidah merah muda, gigi bawah, dan garis tegang di pipi), `kaget` (alis naik,
  mulut O), `tegang` (alis menukik, gigi terkatup); `kumis` = warna kumis.
- Rambut = mesh parametrik berjumbai (`geoRambut(gaya, biji)`): kulit tipis mengikuti kepala, dibagi K gumpal berujung lancip yang
  panjangnya acak, ketebalan `m0 + hR` plus kibasan ke ujung, menyapu ke satu arah, dan `u(θ)` = tinggi ujung rambut per arah (θ 0 =
  depan). Tujuh gaya: `acak` (16 gumpal, 5 pucuk mencuat), `klimis` (jambul depan), `pendek`, `panjang` (sampai bahu), `uban`
  (bergelombang), `hijab`, `peci`. Warna verteks .8–1.1 per gumpal, material dua sisi roughness .88.
  Aksesori kepala (peci, topi koki) = anak kepala `L` dengan engsel di tepi bawah belakangnya (`aks`), jadi gerak terlonjak cukup
  memutar engsel dan aksesori tidak pernah lepas dari kepala.
- Baju bertekstur `gambarKain` (256 px = 1 satuan, lewat `MW`): `kotak` (kotak-kotak .5 dengan garis terang), `garis` (belang .25),
  `batik` (kawung .5), `koko` (serat halus), `rompi` (pita pantul), atau `polos`. Muka badan ditutup bidang 1,96 × 1,96 bertekstur
  `texBajuDepan`: kerah kemeja + kancing + saku, kerah koko berlis dan berkancing, atau garis leher kulit untuk kaus. Leher
  berupa silinder kulit pendek.
- Rumah `rumah({x,z,ry,w,d,lantai,dn,warna,atap,px,daun})` dibangun dari `balok(bahan, M, …)`: tiap balok = matriks + warna,
  digabung per bahan menjadi satu `InstancedMesh` oleh `selesaikanBagian()` (puluhan rumah = belasan draw call). Dinding bertekstur
  (`bata`, `tan`, `papan`, `plester`, semuanya `MW`), plint .55, segitiga pelana (prisma), atap sirap dua bidang dengan emper 1,1 dan
  bubungan; pintu 4 × 8 berkusen putih dengan undakan, jendela 4 × 3,6 empat kaca berkusen putih dengan ambang dan daun jendela gelap
  opsional, tiap ±8 sepanjang muka dan dilewati di dekat pintu. Kaca dan daun pintu memakai UV biasa (satu gambar per balok) dan,
  bersama kusen, tidak membuat bayangan. Semua `InstancedMesh` (rumah, pohon, garis jalan, balok batu) memakai
  `frustumCulled=false`: di r128 batasnya dihitung dari geometri dasar di titik asal, sehingga tanpa itu seluruh deret hilang
  begitu titik asal keluar layar. Tiap rumah juga mencatat volumenya (`Box3`) di `RUANG` untuk cek kamera.
- Dinding `dindingBatu(x0,x1,y0,baris,z,tebal)`: `InstancedMesh` balok `kotak(1.92,.47,.2,.035,false)` bersudut tajam (bevel kecil bersegi), rapat:
  celah .08 dan menonjol hanya .07 dari nat dangkal #5f4b35, sehingga lebar nat ≈ 0,22 tinggi bata dan terang nat ≈ 0,45 batu
  (diukur sama dengan acuan). Kedalaman ±.012 dan miring ±.01 rad per balok (`hash`); tekstur bintik gelap halus.
- Noda tekstur memakai `noda()`: bercak gelap tipis, dengan bercak terang maksimal alfa .01. Taburan titik terang
  membuat gambar tampak bersalju.
- Angka: nilai = awal − n×langkah, dengan n = jumlah kejadian yang sudah lewat (fungsi dari `t`). Angka melayang
  diproyeksikan dari titik di atas sumbernya (kepala atau benda), ±150–170 px ke samping, naik ±110–150 px dalam 1,1 dtk, lalu memudar.

**Gerak khas**
- Duduk `duduk(tk, alas)`: telapak di y alas − 1,5, kaki lurus ke depan mendatar (−90°), lengan atas x −.5, siku −.4. Bangkit
  dari duduk: tokoh turun ke lantai sambil kaki kembali ke 0 dalam .24 dtk dan maju ±2,4 dari bangku.
- Menyapu `menyapu(tk,t,s,kuat)`: badan condong .1 dan berayun .14·sin(5,5t), kepala menunduk .2, lengan kanan x −.8, lengan kiri
  x −1.05 z .3 siku −.6; sapu (gagang 2,4 + lidi 1,3) dipegang `lengan[0].tangan` dan diarahkan (`arahkan()`) ke titik tanah 3,4
  di depan tokoh yang bergeser −.4 ± 1,1 ke samping.
- Menarik napas `tarikNapas(tk,b)`: wajah `napas`, dada membesar (1+.03b, 1+.04b, 1+.08b), kepala mendongak .18b, bahu terbuka
  ±(.06+.14b), selama ±1,1 dtk sebelum teriakan.
- Berteriak: wajah `teriak`, dua lengan terangkat ke samping (z ±2,55, x −.35 berayun .2·sin(11t)), kepala mendongak .16,
  badan memantul .06, kamera bergetar (`GOY.k` .9 → .2 dalam 1,5 dtk); aksesori terlonjak tiap cincin dengan memutar engselnya
  (`aks.rotation.x` = −.5·sin selama .3 dtk).
- Bicara: `bicara()` ditambah cincin bicara kecil di sisi mulut; pendengar bernapas (`napas`) dan sesekali mengangguk.
- Menatap ponsel: lengan kiri tokoh (kanan layar) terangkat ke depan wajah (`x` −1.62±.05, `z` −.42), lengan kanan
  turun hampir lurus (`z` −.13), kepala menunduk .24.
- Angka HUD berkurang tiap kejadian (contoh: tiap roti terjual, ±.55 dtk) dan satu angka merah memercik dari sumbernya; warga lain
  berjalan (`langkah`) atau bernapas (`napas`).
- Gestur: menunjuk = lengan mendatar ke arah benda (`x` ≈ −1.5, bukan ke atas) dengan siku lurus, badan dan kepala menoleh;
  lengan lurus di atas bahu terbaca "angkat tangan", jadi benda tinggi atau jauh ditunjuk dengan benda di tangan (tongkat).
  Menyentuh dagu: lengan atas `x` ≈ −1, `z` ≈ .55 ke arah badan, siku ≈ −1.7.

**Pembuka**: setiap video bergaya Roblox dibuka langsung dengan kalimat "Di kota ini..." di VO dan caption pertama,
tanpa judul atau intro sebelumnya; itu ciri konten Roblox yang viral. Contohnya juga dibuka dengan kalimat itu di caption.

**Video cerita**
- **Potongan**: video dipotong per bidikan seperti acuan (rata-rata 2,1 dtk, rentang 1–4 dtk; contoh 8 bidikan 1,3–2,2 dtk).
  Tabel `BIDIKAN` berisi tiap potongan: `t` mulai, `lokasi`, `puncak` = detik puncak gerak (teriak, terlonjak, berdiri), `c` =
  cahaya [pusat, s, kabut], `k`/`k9` = kamera 16:9/9:16 [posisi awal, posisi akhir, bidik awal, bidik akhir, fov], dan `f(t,u)` isi
  adegan. Di dalam bidikan kamera bergerak dengan laju tetap (dorong masuk atau geser .5–2 satuan), lalu dipotong langsung. Tiap
  frame `render(t)` menyembunyikan semua tokoh, lalu bidikan aktif menaruh (`taruh`) tokoh yang ia perlukan, sehingga satu tokoh
  bisa muncul di beberapa lokasi.
- **Cek tiap potongan**: `DETIK_CEK` = awal (+.05), tengah, dan `puncak` tiap bidikan; potret semuanya di 16:9 dan 9:16
  (`snap.mjs … --nilai "DETIK_CEK"` mencetak daftarnya). `cekSemuaKamera()` memeriksa kamera di semua frame tanpa menggambar dan
  mengembalikan bidikan yang kameranya di dalam atau ≤ .6 dari volume `RUANG` (harus kosong); kamera close-up dipindah ke luar
  dinding atau dibidik dari sisi lain.
- **Beberapa lokasi dalam satu dunia**: semua lokasi dibangun sekali di satu kota (contoh: jalan + pos ronda di barat, alun-alun di
  timur, bukit di barat laut), sehingga bidikan udara memperlihatkan semuanya dan latar bidikan dekat berisi rumah dan jalan yang
  sama. Ukuran bidikan berselang-seling: dekat (wajah, kamera 7–9 dari tokoh) → sedang (seluruh tubuh atau dua tokoh, 12–15) → lebar
  atau udara (180–260 dari atas, tokoh hanya titik di antara rumah).
- Caption satu kata di tengah layar (y ±66 %), Poppins 800 100 px (16:9: 80 px) putih bergaris #141414 6 px (enam belas
  `text-shadow`) + bayangan jatuh, membesar 1,12 → 1 saat kata berganti; kata yang lebih lebar dari 780 px (9:16, x 150–930) atau
  1500 px (16:9) diperkecil sebanding (`offsetWidth`) saat kata berganti. Kata berganti mengikuti VO (lihat "Waktu per kata" di
  `references/suara-elevenlabs.md`). Angka HUD hanya bila ceritanya memang tentang angka.
- Wajah ikut cerita lewat `eks` (netral, bicara, napas, teriak, melongo, kaget, tegang).
- Suara (teriakan, obrolan, bunyi, pukulan) = cincin putih tebal yang memancar dari sumbernya, tebal garisnya tetap dalam piksel
  layar di jarak berapa pun: shader bidang `d = length(uv−.5)·2·S`, `p = fwidth(d)`, `w = px·p`, inti
  `1−smoothstep(w/2−p/2, w/2+p, |d−R|)` + pendar `exp(−e²/(w²·1,6))·.35`, alfa `(1−x)^1.2`.
  `cincin(p, t0, {r | rpx, lama, px, datar, lin, dua, geser})`:
  - teriakan: bidang menghadap kamera di mulut, tebal 18 px, jari-jari sampai `rpx` 470 (9:16: 390) dalam 1,1 dtk dengan
    `1−(1−x)³`, beruntun tiap ±.4 dtk, dua cincin berselang .12 dtk;
  - bicara: cincin kecil r .16 → .55, tebal 7 px, .6 dtk, satu tiap .3 dtk, bergeser 1,1 ke samping mulut;
  - rebah di tanah (`datar`): bidang mendatar .45 di atas tanah, tebal 14 px, tumbuh dengan laju tetap (`lin`) ±117 satuan/dtk
    sampai r ±590 dalam 5 dtk; rumah menutupinya sehingga terbaca rebah. Di bidikan lokasi lain cincin yang sama dipasang setinggi
    tanah lokasi itu dengan jam yang sama, sehingga tibanya (t0 + jarak/laju) jatuh tepat saat tokoh bereaksi.

**Jebakan**
- Titik terang di tekstur (atap, aspal, beton) terbaca sebagai salju. Pakai bercak gelap saja.

**Jangan** memakai logo, nama, UI, ikon gim, angka dolar, atau kalimat acuan; beri tokoh aksi dan tempat sesuai topik.
