# Gaya 7 — Lego

Path `assets/...`, `scripts/...`, dan `references/...` di berkas ini relatif terhadap folder skill `skills/sulap-motion/`.

Kota mainan bata yang dipotret seperti foto mainan yang bersih dan terang. Gedung tinggi berwarna primer jenuh (merah
oranye, hijau, putih, krem, biru, kuning, hijau muda) berdinding **mulus** dengan jendela kotak yang rapi; tonjolan hanya
ada di pelat trotoar, rumput, dan atap. Di depannya ada pohon bulat low-poly dan cemara tiga kerucut, mobil mainan kotak
beroda pelek kuning, dan tiang lampu abu ramping berbola krem. Jalannya abu polos bermarka putih, trotoarnya pelat abu muda
bertonjolan, rumput depan hijau terang, dan langitnya biru pekat bergradasi; warna bata jenuh dengan bayangan jelas, tanpa kabut atau pendar putih. Satu tokoh
figur bata (kepala silinder kuning berwajah cetak, helm keras, badan trapesium berompi, tangan capit C) berdiri di
trotoar dan melambai ke kamera. Ceritanya dibawa **cahaya**: siang terang berganti malam lavender lembut, jendela menyala
kuning bergiliran, lampu jalan menyala, dan bokeh bulat muncul di latar. Kamera bergerak dari lebar kota lalu mendorong ke
tokoh dengan blur kedalaman yang kuat. Di atasnya ada label mono kecil di pojok, judul hitam tebal dengan satu kata di
kotak kuning, kotak kutipan putih, dan caption pil gelap yang menyorot kata aktif dengan kotak kuning.

**Cocok untuk**: cerita kota dan kehidupan sehari-hari (lampu jalan, sampah, lalu lintas, petugas kota), perubahan siang
→ malam atau sebelum → sesudah, "kenapa…?" tentang benda di sekitar kita, profesi, dan konten anak atau keluarga.

**Starter dan setelan**
- Contoh lengkap: `assets/contoh/lego.html` (sumber potret katalog; 16:9, dan 9:16 lewat `?r=916`). Salin sebagai titik
  awal, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa. Fungsi `bata()`, `gedung()`,
  `pohon()`, `lampu()`, `mobil()`, `kotak()`, dan tokoh figur bata dipakai ulang.
- `starter-explainer-3d.html` dengan `renderer.toneMapping = THREE.NoToneMapping` (warna tetap jenuh). Dunia dirender
  ke `rtFull` ber-`DepthTexture` (`UnsignedIntType`), lalu satu pass akhir: blur kedalaman 16 sampel spiral dari
  Low-Poly 3D (`POST={pita,dofKuat:.36,dofR:24,vig:.1,malam,g1,g2}`, pita fokus per kunci `SHOTS[i].pita`, ikut
  `jalur()`), dua pendar silau layar (`g1` matahari dari `SHOTS[i].silau=[x,y,kuat]` di uv layar, kuat .1–.15, hanya di
  piksel sejauh ≥ ±45 m (`smoothstep(12,45,z)`) sehingga langit dan gedung latar bersinar tetapi jalan di bidikan dekat
  tetap abu, padam saat malam; `g2` bola lampu utama yang diproyeksikan ke layar), warna malam, dan vinyet tipis. Tanpa butiran dan tanpa bloom. Render terukur ±0,05 dtk/frame
  (16:9 dan 9:16, termasuk tunggu GPU) dengan bayangan 2048, jauh di bawah patokan 0,48.
- Huruf: label **JetBrains Mono 800** 34 px putih di pil #15171c bersudut 10 px; judul **Archivo 900** hitam #111
  (16:9 84 px, 9:16 104 px), kata pertama di kotak putih dan kata kunci di kotak kuning #f7c843 (sudut 10 px), keduanya
  sebaris di 16:9 dan bertumpuk dua baris di 9:16; kotak kutipan putih bergaris tepi 4 px #15171c (sudut 16 px) berisi
  baris mono abu 30 px (`// NAMA · PERAN`) dan kalimat Archivo 800 46–48 px; jam di pil putih kanan atas (mono 36 px +
  ikon matahari/bulan); caption **Archivo 800** (16:9 54 px, 9:16 60 px) di pil rgba(18,20,26,.88) bersudut 18 px: kata
  yang belum diucapkan abu #9ba1ac, yang sudah putih, kata aktif hitam di kotak kuning #f7c843. Tanpa "PREVIEW",
  "ILUSTRASI", atau watermark.
- Palet wajib: gedung #ee4523 #6ccb5c #dde3ea #eed7a0 #2a8ff2 #f4d63c #a6dc6c #d6dce3 (warna tidak berulang berdampingan),
  jendela #47a8ef di dinding putih/krem dan warna dinding −20 % kecerahan di dinding berwarna, atap = dinding +4 %,
  jalan #8e969f + marka #f4f5f6, trotoar #c3c9d1 + tepi #e9ecef, rumput #4fd27a, batang #9a5a2c, daun #4cc163 / #7ad97c,
  cemara #3faf78 / #6cc994, tiang #a3abb3, bola lampu #d6cfbf. Tokoh: kulit #f6cd1f, lengan/kaki #1f86e8, helm #e8431f,
  rompi #f59a1b dengan garis pantul #d4d9df. Langit (kuad layar, sRGB) siang atas (.03,.45,.93) → cakrawala
  (.34,.68,.96), malam (.50,.42,.84) → (.86,.78,.97). Kabut siang #8fc0ec (70–230), malam #b8a8e6 (42–165).
- **9:16** (`SH9`): label (70, 150), jam di `right:150px` sebaris dengan label, judul dua baris (kotak putih di atas
  kotak kuning) mulai y 226, kutipan y 512 (tepi bawah ±646, kalimat kutipan ≤ 22 huruf supaya satu baris), caption
  berjangkar `bottom:440px` (tepi bawah y 1480) dengan `text-wrap:balance`, jadi kalimat pecah dua baris. Kamera:
  - kota lebar: fov 52 dari z 37, tinggi 3,0, bidik y 6,2 (16:9: fov 36, z 38, tinggi 2,6, bidik 8,6); langit tampak di atas
    gedung, tokoh tepat di atas caption, rumput kabur di bawah zona aman;
  - kepala lampu: fov 44 dari jarak ±9, bidik y 9,4 (16:9: fov 30, bidik 9,8), sensor di y ±920–990 dan label tempel di
    atasnya, bola lampu di bawah kotak kutipan dan di atas caption;
  - tokoh: fov 44 → 48 → 50 dari jarak ±14 → 15,3, elevasi 0° lalu menengadah ±12° (16:9: fov 30 → 34, jarak ±12 → 16,6).
    Wajah di y ±1050–1200 saat malam; selama kamera turun (±6,0–6,6 dtk) wajah masih tertutup caption;
  - benda di jalan: kamera tinggi ±11,6 di atas jalan, jarak datar ±14,5 ke lajur dekat, menunduk ±37°, fov 44 (16:9:
    jarak ±15,5, fov 32): jalan mengisi ±¼ tinggi layar tepat di atas caption, sedangkan dari sudut rendah jalan
    selebar 8 stud terbaca sebagai pita tipis.
**Resep teknis**
- Satuan bata: jarak stud `P=.8`, tinggi bata `BH=.96`, pelat `PH=.32`, stud r .24 × t .17 (`LatheGeometry` 16 segi).
  `bata(x,y,z,w,d,hp,warna,{polos})` = pelat/ubin `ExtrudeGeometry` bersudut membulat, satu `InstancedMesh` per ukuran,
  dan SEMUA stud dalam satu `InstancedMesh` (`setColorAt`, matriks statis). `satukan()` membangun semuanya sekali di frame
  pertama, jadi `bata()` dan `gedung()` boleh dipanggil di mana saja di skrip atas, tetapi tidak di `render()`.
  `polos:true` = ubin tanpa stud.
- Bahan plastik `MeshStandardMaterial({roughness:.4, envMapIntensity:.3})` dengan env equirect langit biru (`DataTexture`
  Float → PMREM). Cahaya siang cerah berkontras: hemisfer .55 (#eef4ff / #8d9cae) + matahari 1,3 dari kanan-depan (16,30,24),
  bayangan PCFSoft 2048 radius 4 dengan frustum ±30.
- Tanah: jalan pelat polos (atas y 0) selebar 8 stud dengan marka 3×1 putus-putus; trotoar pelat 2 tingkat (atas y `PH`)
  dengan baris tepi ubin putih dan stud di sisanya; alas rumput bertonjolan di depan kamera (kabur di bidikan lebar).
- `gedung(x0,zf,w,d,h,warna,sisi,id,stud)`: badan = satu kotak mulus (semua gedung satu `InstancedMesh` `BoxGeometry`
  berskala), atap pelat sedikit menjorok (+0,18) dengan stud hanya di baris depan. Jendela 0,98 × 1,1 tiap 1,8 mendatar
  dan 1,95 tegak, di fasad plus sisi yang menghadap tengah jalan, tiga grup material berwarna per instans. Baris depan
  tinggi 8–18 (fasad z −8,8), baris belakang 13–23 (z −19,5) dengan celah 1,6–4,8 supaya langit tampak di antaranya.
- Pohon low-poly (`flatShading`): bulat = batang silinder + empat bola segi (`IcosahedronGeometry(1,1)`) #4cc163 dan satu
  bola atas lebih terang #7ad97c; cemara = tiga kerucut 8 segi menyusut, hijau mint berselang. Mobil (`mobil()`): bodi dan
  kabin `kotak()` membulat tanpa stud, kaca biru tua, roda hitam berpelek kuning #f2c537, lampu depan dan belakang yang
  menyala di malam hari; varian pikap dengan bak terbuka; posisi `x0+v·t` dibungkus (deterministik).
- `lampu(x,z,arah,tNyala)`: alas bulat, tiang abu ramping 8,0, lengan pendek ke arah jalan, **bola lampu** r .42 yang
  menyala (`emissiveIntensity`), **sensor** kubah kecil di atasnya, `Sprite` aditif pendar #ffbf5a skala 5, genangan cahaya
  aditif di jalan, dan pada lampu utama satu `PointLight` hangat #ffc070 yang menerangi tokoh di malam hari. Tiap lampu punya
  detik nyala sendiri; lampu utama berkedip dua kali lalu menyala tetap.
- **Malam** = `MALAM(t)` 0..1 (contoh 5,8 → 7,8 dtk) yang mencampur kuad langit, hemisfer (→ #c9bfff / #9a8cd8, .85),
  matahari jadi bulan (#b9b4ff, .35), kabut, dan pass akhir: tangga lavender `mix((.27,.22,.52),(.88,.82,1),lum)` dicampur
  74 % warna asli bernada ungu `c*(.84,.72,1.04)+(.1,.05,.2)`, sedangkan piksel kuning yang sangat terang (r > .9, g > .7,
  r − b besar) dilindungi, jadi kota lavender lembut tetapi lampu dan jendela tetap kuning dan tokoh tetap berwarna. Jendela
  grup 0 dan 1 menyala kuning bergiliran, grup 2 jadi biru tua. 46 `Sprite` bokeh (cakram bertepi terang, aditif) muncul
  bergiliran di depan fasad.
- **Tokoh figur bata**: kaki balok biru + telapak di grup sendi pinggul `KAKI[0|1]` (poros y 1,44), pinggul pelat,
  badan **trapesium** (`ExtrudeGeometry` 1,62 bawah → 1,18 atas, tinggi 1,34) dengan cetakan rompi di bidang depan (kerah V, dua garis pantul tegak + satu mendatar, papan
  nama), lengan menekuk di siku (bahu bulat, lengan atas, siku grup, lengan bawah, pergelangan kuning) dengan tangan
  **capit C** (`TorusGeometry` busur 4,7 rad), leher, kepala **silinder kuning** bersudut membulat (`LatheGeometry`), helm
  keras merah-oranye (kubah, tepi lebar, punggung tengah, tonjolan). Wajah = kanvas 320×200 pada potongan silinder
  2,1 rad di depan kepala yang digambar ulang tiap frame dari `WAJAH={kedip,buka,senyum,alis,kaget}`: mata titik hitam
  berkilau kecil, alis garis tebal, pipi merah muda, mulut garis senyum yang membuka saat bicara dan membulat saat kaget.
  Tinggi tokoh ±4,6 (lampu ±9,1).

**Gerak khas**
- Kamera `jalur()`: kota lebar yang mendorong pelan (rumput depan kabur) → naik ke kepala lampu (sensor + label tempel
  + cincin denyut) → turun ke tokoh yang melambai saat langit menggelap → mundur pelan sambil menengadah ke lampu yang baru
  menyala. Pita fokus mengikuti subjek, jadi latar kota selalu kabur di bidikan dekat.
- Tokoh hidup: napas, kedip, melambai `sin(9t)` dengan siku ikut menekuk, kaget (mata dan mulut membulat) saat lampu menyala,
  lalu menoleh dan menunjuk. Berjalan atau mendorong: `KAKI[i].rotation.x` berayun ±.5 berlawanan, lengan berlawanan kaki.
- Mobil lewat di dua lajur, jendela menyala bergiliran, bokeh muncul, jam di pojok berlari 12.00 → 18.40, kata kuning judul
  berganti dengan pantulan (PADAM → MENYALA), caption menyorot kata demi kata.

**Jebakan**
- ACES memudarkan merah dan kuning; pakai `NoToneMapping`.
- Dinding dari lapis bata bertekstur membuat kota ramai dan jauh dari acuan; dinding mulus dengan jendela kotak, tonjolan
  hanya di pelat.
- Malam yang hanya meredupkan cahaya jadi abu kusam, dan malam yang seluruhnya diganti tangga lavender memudarkan tokoh.
  Warnai di pass akhir, sisakan sebagian besar warna asli, dan lindungi piksel kuning terang.
- Baris belakang yang terlalu tinggi dan rapat menutup langit di bidikan lebar; acuan selalu memperlihatkan langit.
- Bola lampu putih yang licin pecah putih di siang hari; pakai krem keabuan dan kekasaran .3.
- Bidikan kepala lampu: bidik di atas bola supaya label tempel tidak menabrak judul (16:9) dan bola tidak tertutup caption (9:16).

**Jangan** menulis nama atau logo merek di stud, gedung, kendaraan, maupun teks video. Label pojok berisi topik sendiri,
bukan "PREVIEW" atau durasi. Untuk konten, ganti kota, tokoh, kalimat, dan judul; jangan memakai "KOTA SIANG/KOTA MALAM"
atau kalimat acuan ("Halo kota!").
