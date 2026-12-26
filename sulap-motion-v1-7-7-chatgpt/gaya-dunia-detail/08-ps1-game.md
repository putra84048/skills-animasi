# Gaya 8 — PS1 Game

Path `assets/...`, `scripts/...`, dan `references/...` di berkas ini relatif terhadap folder skill `skills/sulap-motion/`.

Dunia 3D siang ala gim konsol 32-bit akhir 90-an: kota berkabut tipis, gedung beton tinggi berjendela kaca biru, pohon bulat hijau terang, tokoh rendah-poligon berwajah dan berambut, merpati sederhana. Dunia dirender resolusi penuh: latar depan (tokoh, merpati dekat, paving dekat) **tajam**, lalu buram dan kabut bertambah menurut jarak sampai gedung jauh dan ujung jalan; warnanya sedikit pudar dengan dither halus dan verteks bergetar. Di atasnya judul huruf piksel (baris kecil putih + baris besar merah bergaris tepi hitam) dan subtitle piksel putih. Kamera setinggi mata mendorong pelan ke dalam adegan.

**Cocok untuk**: explainer kehidupan kota, pertanyaan "kenapa…?" sehari-hari, nostalgia gim, opener bergaya gim, edukasi yang ingin terasa santai.

**Starter dan setelan**
- Contoh lengkap: `assets/contoh/ps1-game.html` (sumber potret katalog; 16:9, dan 9:16 lewat `?r=916`). Salin sebagai titik awal, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- `assets/starter-explainer-3d.html`, pasca-prosesnya diganti blur jauh satu sisi (bukan `POST.mode`):
  `POST={jauhMulai:22.5,jauhPenuh:55,blurMaks:20,getar:4,grain:.018,vig:.22}`, sama di 16:9 dan 9:16. Dunia dirender
  resolusi penuh ke `rtFull` (MSAA) ber-`DepthTexture` `UnsignedIntType` (24-bit). Pass salin menulis lapis jauh `rtMip`
  (`HalfFloatType` + mipmap) = warna × m, dengan m = `smoothstep(jauhMulai,jauhPenuh,jarak)`. Pass akhir: m ≤ .01 → piksel
  apa adanya (tajam); selebihnya 16 sampel spiral berjari-jari R = m·blurMaks px (layar 1080) dari `rtMip` pada mip
  `log2(R·.44)−.5`, dijumlah lalu dibagi jumlah m, sehingga benda dekat tidak ikut terseret dan tanpa lingkaran ganda.
  Sesudah itu kontras `pow(c,vec3(1.18))*1.03`, dither 6-bit `floor(c*63.+bayer(floor(gl_FragCoord.xy/3.)))/63.`, butiran,
  vinyet; kabut tetap `Fog('#cfdbe6',16,120)`. Hasil di contoh: tokoh dan merpati sampai ±22 m tajam (R 0), pohon di
  belakang air mancur (±28 m) R ±1,5 px, gedung ±45–50 m R ±16–18 px, langit dan menara jauh R 20 px. Lebar tepi 10–90 %
  terukur di layar 1080: benda 10 m ±4 px, 28 m ±2 px, 48 m ±22 px (acuan: tokoh tajam, gedung jauh ±24 px). Pilih
  `jauhMulai` sedikit di atas jarak tokoh terjauh yang harus tajam. Render ±0,35 dtk/frame (16:9) dan ±0,28 (9:16).
- Semua material `MeshLambertMaterial` (cahaya per verteks) dibungkus `getar(mat)`: verteks diketuk ke grid layar bersel
  `POST.getar` = 4 px di kedua rasio. Bidang lebar (lantai, jalan, sawah) dibagi segmen ±4 m (paving 120 m = 30 segmen),
  karena verteks jauh segitiga raksasa yang diketuk ikut menggeser bagiannya yang dekat kamera: bidang melengkung dan
  menutupi bidang tipis di atasnya. Tanpa peta bayangan, bayangan = cakram gelap transparan di aspal. Tekstur lantai yang
  tampak dekat kamera digambar rapat (paving 256 px = desain 64 px ×4, diulang 30×) supaya nat dan bintiknya tetap tegas
  saat diperbesar.
- Huruf: **VT323** untuk judul dan subtitle. Judul baris 1: 92 px putih #f7f7f2, `-webkit-text-stroke:2.5px` sewarna + garis tepi hitam tipis dari `text-shadow` 8 arah 2 px. Baris 2: 178 px merah #e8261d, stroke 4,5 px sewarna, tepi hitam 3,5 px + bayangan keras `8px 9px 0 #111`. Subtitle: 66 px putih, stroke 1,6 px, tepi hitam 3 px, di ±67 % tinggi layar. (16:9: 82 / 150 / 62 px.)
- **9:16**: judul mulai y 150 dan subtitle y 1290 (berakhir ±1415), keduanya rata tengah di zona aman (`left:70px;
  right:150px`, pusat x 500). VT323 ±0,41 em per huruf, jadi baris merah 178 px memuat ±11 huruf (≤ 800 px) dan baris kecil
  92 px ±21 huruf; judul yang lebih panjang dipecah per frasa ke baris berikutnya, bukan dikecilkan (contoh: `TIDAK TAKUT` /
  `ORANG?`). Subtitle 66 px paling banyak ±30 huruf per baris dan dua baris. Kamera tetap setinggi mata (y 1,55), tetapi fov 52
  (lebar pandang ±31°; 16:9 fov 40 ≈ 66°) dan ±1,4× lebih jauh (contoh: radius 16 → 13,5; 16:9: 11,5 → 9,2), supaya subjek
  utama utuh di antara judul dan subtitle.
- Palet: langit dari cakrawala #cfe0ee naik ke #9fbad3 di ±30° ke atas (bola `BackSide` yang ikut posisi kamera dan
  digambar di bidang jauh, `gl_Position.z=gl_Position.w*.99999`, jadi tetap utuh saat kamera jauh atau `cam.far` kecil:
  `mix(vec3(.86,.9,.93),vec3(.64,.75,.86),smoothstep(0.,.5,vP.y))`), kabut #cfdbe6 (16–120 m), beton #d9d2c2 / #e8e8e4 / #d2b9ad, kaca #9db6cc, pohon #a8cf6a, aspal #6b6c71, bus #efefea + #f08a1c + #d23a26, baju mint #8fd7b5, jeans #3c5b9c, merpati #8a8e96.

**Resep teknis**
- Gedung = kotak dengan material per sisi; sisi jalan memakai fasad kanvas 128×256 (grid jendela kaca + bingkai putih), UV diulang per ±28 m tinggi.
- Pohon = 7 `IcosahedronGeometry(r,2)` bergerombol, warna material hampir putih × tekstur hijau (jangan hijau × hijau: jadi gelap jenuh).
- Tokoh = silinder (badan, lengan, kaki berengsel di pinggul/bahu) + `kepala(o)`; langkah dari `sin(t·f)`. Kepala gim 32-bit:
  bola 10×8 segi (r .14, skala y 1,1) bertekstur wajah kanvas 128×64 `wajah(o)` (`magFilter` Nearest; wajah di u .25 = arah +z,
  belakang kepala u .5–1): alis tebal, putih mata + pupil + kelopak, bayang hidung, mulut + bibir bawah, pipi, garis rambut,
  cambang. Hidung kerucut 4 sisi, telinga bola pipih, rambut = tudung bersegi + jambul (atau topi berlidah) + bagian belakang
  sampai tengkuk; tiap tokoh beda rambut, topi, atau kumis. Fitur wajah gelap dan tebal (mata 4×5 teksel) supaya terbaca walau
  kepala hanya ±25 px (tokoh ±8 % tinggi layar 9:16). Hadapkan wajah ±3/4 ke kamera lewat arah badan atau `kp.rotation.y`
  (tokoh menoleh ke benda yang dilihatnya).
  Lengan tanpa siku: menunjuk = lengan mendatar ke arah benda (`rotation.x` ≈ −1,5, bukan ke atas) dengan badan dan kepala
  ikut menoleh; lengan lurus di atas bahu terbaca "angkat tangan". Untuk benda tinggi atau jauh, beri benda di tangan
  (tongkat, ponsel) yang memperpanjang arah tunjuk; untuk menyentuh wajah, pecah silinder lengan bawah jadi grup `siku` sendiri.
- Merpati = elips abu + kepala gelap + dua sayap `ShapeGeometry` yang mengepak `rotation.z=±.9·sin(15t)`; di aspal sayap dilipat (`scale.x=.32`) dan kepala mematuk. Satu-dua merpati besar terbang dekat kamera di kanan atas.
- Teks di HTML (tajam) di atas dunia WebGL yang tajam di depan dan buram berkabut di kejauhan.

**Gerak khas**: dorong kamera rata pelan; merpati beterbangan naik; penyeberang melintas; air/benda kecil bergerak dari fungsi `t`.

**Jebakan**
- Blur jauh yang mengambil sampel dari warna biasa ikut menyeret benda dekat yang tajam: muncul garis terang/gelap ±5–10 px
  di sekeliling merpati dan tokoh. Ambil sampel dari lapis jauh (warna × m) lalu bagi dengan jumlah m.
- Pixelify Sans terlalu bulat/lebar untuk judul acuan; VT323 + garis sewarna lebih mirip.
- Komentar `//` di tengah baris yang masih berlanjut memutus kode (galat sintaks, halaman tidak siap).
- Merpati terbang dekat kamera menutupi judul; jaga di bawah baris merah.

**Jangan** menulis nama/logo konsol atau layar boot apa pun, dan jangan menyalin kalimat/topik acuan ("stop time") atau adegan jalan+bus+penyeberang persisnya untuk konten: ganti tempat dan topik sendiri.
