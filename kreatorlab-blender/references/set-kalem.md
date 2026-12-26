# Peta set KALEM (`mesin/kampung.py`)

Empat set siap pakai untuk gaya KALEM. Semua angka dalam meter, set dipasang di `o = (0, 0, 0)`.
Kalau set dipasang di titik lain, tambahkan `o` ke semua angka.

Set siap pakai hanyalah contoh tempat. Kalau naskah terjadi di tempat lain (pasar, sekolah, sawah, masjid), bangun
tempat itu dari `kampung.py`, `lokasi.py`, dan `dasar.py`. Jangan memindahkan cerita ke set yang sudah ada.

## Aturan umum

- **Arah:** yaw 0 = tokoh menghadap -Y. Yaw 90 = menghadap +X, yaw -90 = menghadap -X, yaw 180 = menghadap +Y.
  Kamera biasanya di sisi set yang terbuka.
- **Tinggi:** daun meja 0,77, konter 0,82, dudukan bangku/kursi 0,44–0,48, bale pos ronda 0,58.
  Isi `duduk(tok, tinggi, ...)` dengan tinggi dudukan itu.
- **Lebar bingkai:** lebar yang tertangkap kamera tegak = 20 × jarak / lensa; tinggi = 36 × jarak / lensa.
  Contoh: lensa 28 dari 2,7 m menangkap lebar ±1,9 m dan tinggi ±3,5 m.
  Dua tokoh yang berjarak 5 m butuh kamera 6 m di belakang dengan lensa 25. Di dalam ruangan itu tidak muat.
  Taruh tokoh yang harus terlihat bersama dalam 2–2,5 m, atau berjajar menjauhi kamera, atau potong di antara mereka.
- **Menyembunyikan benda set:** benda diberi nama awalan tetap (tabel di bawah). Contoh:
  `for o in bpy.data.objects: if o.name.startswith("gorengan"): ...`. Lalu `KL.sembunyi(o)` di shot itu.
  Supaya terbaca "hilang", sembunyikan satu deret utuh yang dekat kamera, bukan beberapa yang tersebar.
- **Menghalangi kamera:** dari dekat, kamera berada di depan wajah tokoh. Kalau tokoh menghadap konter, etalase, atau
  dinding, kamera masuk ke benda itu. Untuk shot dekat, putar tokoh ke sisi terbuka (yaw 0 = ke -Y), atau sembunyikan
  benda penghalangnya di shot itu saja.

## kantin: `K.kantin(o, c, ct, seed=7, figur=True)`

Kantin sekolah pagi. Kembalikan `dict(konter_x, figuran, meja)`:
- `konter_x` = 2,4: x muka depan konter (pembeli berdiri ±0,4 m di depannya);
- `figuran` = daftar 8 Boneka (anak duduk dan antre); `figur=False` → daftar kosong;
- `meja` = titik tengah dua meja panjang `[(-2.2, -0.6, 0), (-2.2, 1.7, 0)]`.

| Bagian | Letak |
|---|---|
| Ruang | x -4..4, y -5..3,5, tinggi 3,1. Sisi terbuka = -Y (kamera di sana) |
| Dinding belakang (+Y, y 3,4) | papan menu, poster, mading, jam, kipas; pintu ke koridor terang di x -3..-1,6 |
| Jendela nako | dinding kiri (x = -4), y -3,4..2,1, tinggi 1,0–2,3. Cahaya matahari masuk dari -X: `K.arah(sun, (0.8, -0.3, -0.55))` |
| Konter | x 2,5..3,2, y -1,4..2,6, daun di z 0,82. Muka konter menghadap -X |
| Penjual | berdiri di belakang konter: x ±3,6, yaw -90 (menghadap -X) |
| Pembeli | di depan konter: x ±2,0, yaw 90 |
| Etalase gorengan | di atas konter: x 2,58..3,02, y -0,55..0,75, z 0,95..1,40 |
| Meja makan | dua meja panjang, x -2,58..-1,83, y -1,9..0,7 dan 0,4..3,0, daun 0,77; bangku di kedua sisinya (x -2,82 dan -1,58) |
| Kursi plastik | dekat dinding belakang: x -0,9..1,7, y 2,2..3,4 |

Nama benda yang bisa disembunyikan atau dipakai: `gorengan` (84 buah di etalase), `et_` (bagian etalase), `termos`,
`gelas`, `piring`, `makanan`, `baki_merah`, `botol` dan `krat` (di depan konter, y -1,9), `toples` (rak di dinding kanan),
`sachet` (renceng), `kursi_`, `tong`.

## dapur: `K.dapur(o, c, ct, seed=12)`

Dapur rumah pagi (adegan pertama film contoh). Kembalikan `dict(kompor, meja)`:
- `kompor` = (-1,3, 1,4, 0);
- `meja` = tengah meja makan (-0,2, -0,2, 0).

| Bagian | Letak |
|---|---|
| Ruang | x -2,5..2,5, y -4,8..2,3, tinggi 2,8. Sisi terbuka = -Y |
| Dinding belakang (+Y, y 2,3) | meja dapur sepanjang dinding (x -2,1..1,5, daun 0,87), kompor + wajan (x -1,6..-1,0), bak cuci (x 0..0,6), rak piring, rice cooker |
| Jendela | di atas bak cuci: x -0,33..0,92, z 1,1..2,2; di luarnya bidang terang. Matahari dari belakang jendela: `K.arah(sun, (-0.25, -1.0, -0.55))` |
| Meja makan | x -0,95..0,55, y -0,65..0,25, daun 0,77, taplak kotak-kotak, tudung saji, teko; 3 kursi (dudukan 0,48) |
| Kulkas | kanan: x 1,7..2,4, y 0,27..0,93, tinggi 1,65 |
| Lampu gantung | (-0,2, -0,2, 2,0) |
| Kalender | dinding kiri (x -2,5) |

Contoh di film: Ibu (0,93, -0,08), Nabel duduk (-0,2, 0,49), Bapak duduk (-1,33, -0,2) yaw 90.
Lebar pembuka: kamera (0,05, -2,7, 1,52) melihat (0,32, 0,1, 1,06), lensa 28.

Nama benda: `wajan`, `panci`, `kompor`, `teko`, `gelas`, `tudung`, `kulkas`, `rice_cooker`, `toples_d`, `bumbu`,
`piring_rak`, `sutil`, `gorden`, `kursi_`, `meja_makan`, `taplak_jatuh`.

## gang: `K.gang(o, c, ct, panjang=26, lebar=2,6, seed=21, basah=True, nyala=False)`

Gang sempit beton memanjang ke +Y. Kembalikan `dict(tengah)` = (0, panjang/2, 0).

| Bagian | Letak |
|---|---|
| Jalan gang | x -1,3..1,3, y 0..26; got di kedua tepi (x ±1,65) |
| Rumah | deret di kedua sisi: pagar di x ±1,9, teras dan pintu di x ±2..3,4, tiap ±4,2 m sepanjang y |
| Tiang listrik | 4 tiang di tepi gang (x ±1,6) antara y 3 dan 22,6, tinggi 6,5, kabel melintang |
| Motor | x 0,85, y 6,6..8,4 |
| Ember | x -1, y 4,4 |
| Pohon | di belakang rumah (x ±7..9) |

Kamera: di dalam gang menghadap +Y (dari y -2, setinggi 1,4), atau dari ujung jauh menghadap -Y.
`nyala=True` menyalakan jendela rumah (malam). `basah=True` = genangan memantulkan cahaya.

Nama benda: `motor` (bagian: `bodi`, `jok`, `ban`, `setang`, `tameng`, `lampu_motor`), `ember`, `pot`, `daun_pot`,
`genangan`, `pagar`, `pintu`, `jendela_r`, `tiang_listrik`.

## ronda: `K.ronda(o, c, ct, seed=31, basah=True)`

Pojok gang malam dengan pos ronda (adegan kedua film contoh). Kembalikan `dict(pos)` = (3,6, 1,0, 0): tengah pos ronda.

| Bagian | Letak |
|---|---|
| Jalan | aspal basah x -2,5..2,5 sepanjang Y; bahu jalan x 2,5..4,5 |
| Pos ronda | x 2,4..4,8, y 0,2..1,8. Terbuka ke -Y; dinding bambu setengah di belakang (y 1,76) dan samping; bale di z 0,58; atap seng z 2,3..2,6 |
| Di bale | papan catur (3,65, 0,85), gelas kopi, termos (4,1, 1,4), tumpukan sarung (2,85, 1,3); kentongan di tiang (4,45, 0,25) |
| Lampu | bohlam pos (3,6, 1,0, 1,95); lampu jalan (-1,2, 4,5, 3,7) |
| Pohon mangga | batang di (2,6, 4,0), tajuk di atas pos |
| Rumah | di belakang dan seberang, jendela menyala |

Bulan: `K.arah(bulan, (-0.35, -0.7, -0.5))`. Contoh di film: Kakek duduk di bale (3,2, 0,7), Nabel berdiri di (1,95, -0,55).
Lebar pembuka: kamera (0,2, -4,6, 1,42) melihat (2,9, 0,6, 1,0), lensa 25.

Nama benda: `bale`, `papan_catur`, `gelas_kopi`, `termos_pos`, `sarung_tumpuk`, `kentongan`, `papan_pos`, `tiang_pos`,
`atap_seng`, `genangan`, `pot`.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠