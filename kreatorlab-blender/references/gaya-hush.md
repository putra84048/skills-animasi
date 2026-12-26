# Gaya HUSH

Cerita pendek tokoh balok di kota cerah yang ramai. Narator bercerita cepat sebagai "aku"; tiap beberapa kalimat musik
mengambil alih selama tiga ketukan dan sebuah teriakan pendek jatuh di tiap ketukan.

## Angka gaya

| Hal | Nilai |
|---|---|
| Bingkai | 1080×1920, 30 fps, 3 sub-frame per frame (dirata-rata jadi blur gerak) |
| Durasi | 35–45 detik |
| Naskah | 95–110 kata, bahasa Inggris atau Indonesia |
| Tempo narator | ±3,8 kata per detik saat bicara (`kata_per_detik`) |
| Jeda musik | 3 ketukan (±1,9 dtk); jeda penutup 6 ketukan |
| Teriakan di jeda | satu teriakan utuh ("hu-ss", ±0,5 dtk) di tiap ketukan utama; pilihan `"pola_teriak": "tiga"` di cerita.json = rangkaian tiga teriakan rapat |
| Ketukan bawaan | denyut 0,3197 dtk, ketukan utama tiap 2 denyut, denyut pertama di 0,155 dtk |
| Teks | satu kata di tengah layar, putih bertepi hitam, membesar sekejap saat muncul |
| Musik bawaan | `mesin.musik.phonk` (lonceng + bass tebal), penuh di jeda, menunduk saat narator bicara |

## Sasaran tampilan (terukur)

`python3 ukur.py` sesudah `--stills` mencetak angka still ber-grading. Sasaran, dari pengukuran video pembanding gaya ini:

| Ukuran | Sasaran |
|---|---|
| Terang rata-rata | 0,45–0,58 |
| Hitam (5% tergelap) | ≤ 0,13 |
| Putih (5% terterang) | ≥ 0,95, dengan 2–9% piksel putih penuh |
| Jenuh | 0,39–0,45 |
| Tajam | ≥ 78 pada video (still tanpa blur gerak terbaca lebih tinggi) |

Kalau meleset: terlalu rata-terang → turunkan `ambien`, gelapkan aspal/trotoar/langit, jangan angkat pajanan; putih kurang → tambah benda
putih atau lampu, bukan kurva. Jangan satu suasana sepanjang film: pakai minimal dua dari `siang`, `sore`, `senja`, `malam`, `ruang`.
Tiap adegan luar punya tulisan yang terbaca (papan, plang, plat) dan marka jalan.

## Kerangka naskah

1. **Buka** – "In this town, everyone's [X], except me." → jeda.
2. **Daftar** – tiga warga, tiap orang satu kalimat pendek dengan pola yang sama. Lalu kota yang kosong karena semua
   sibuk dengan X. Lalu tokoh utama sendirian berlatih, dengan angka ("Five hundred ... before school.") → jeda.
3. **Teman** – "My friend said, bro, [godaan]. I said," → jeda (jawabannya adalah jeda itu).
4. **Balik keadaan** – kesempatan datang, sesuatu gagal, tokoh utama maju ("So I plugged in, and dropped it.") → jeda.
5. **Tutup** – tiga warga yang sama bereaksi satu per satu, lalu "Now in this town, everyone's [Y], except me.
   I'm working." → jeda panjang.

Aturan tulis: kalimat pendek, satu gambar per kalimat, tidak ada kata jeda di narasi, angka ditulis dengan huruf
("Five hundred") supaya teksnya benar.

## Tata gambar

| Bagian | Gambar |
|---|---|
| "In this town," | drone dari jauh di atas kota, turun cepat ke alun-alun (±0,7 dtk) |
| "everyone's ..." | tiga orang berjajar melakukan X, wajah serius; lalu masuk lebih dekat |
| "except me." | close-up tokoh utama, alis marah, lensa panjang, dorong pelan |
| Jeda | sudut rendah dari samping-depan, tokoh utama beraksi, mulut "o" tiap ketukan; potong ke sudut kedua di ketukan ketiga |
| Daftar warga | close-up setinggi dada, kedua tangan ke depan memegang bendanya, latar ruang berwarna polos |
| Kota kosong | lebar, kamera maju pelan, awan dan burung tetap bergerak |
| Balik keadaan | malam atau sore; lampu, sorot, laser, kerumunan |
| Reaksi warga | close-up dari arah panggung: kaget lalu tertawa lalu melompat |
| Tutup | lebar dari belakang kerumunan, close-up tokoh utama, lalu jeda penutup dan kamera mundur |

Setiap shot bergerak: kamera `p0 → p1`, `roll` kecil, `hentak` di awal shot. Potongan jatuh di awal kata.

## Tokoh

Proporsi balok: badan lebar dua satuan, lengan dan kaki menempel rata, kepala hampir kubus. Bedakan tiap tokoh dengan
tiga hal sekaligus: warna baju, gaya rambut atau topi, dan satu ciri (kacamata, kumis, celemek, tas, headphone).
Tokoh utama punya satu benda tetap yang selalu terlihat. Figuran dari `T.acak`.

## Suara

- Narasi: rekaman pembeli atau suara pilihan pembeli. Satu berkas untuk seluruh naskah.
- Teriakan jeda: satu rekaman pendek kata jeda dengan suara yang sama, `suara/teriak.wav`. Kalau tidak ada, dipakai
  hentakan tepuk + nada.
- Musik: bawaan dari kode; lagu milik pembeli di `musik/latar.mp3`; atau bunyi dari pustaka platform yang ditempel
  saat mengunggah ke versi TANPA-MUSIK (mulai dari awal lagu).

## Jebakan yang sudah pernah terjadi

- Tangan di samping kepala saat memegang benda: pakai `lengan=(52, -20)`, `siku=38` supaya tangan bertemu di depan dada.
- Meja menutupi tokoh dari sudut rendah: taruh kamera sedikit di atas permukaan meja dan ke samping.
- Wajah putih gosong di malam hari: turunkan watt lampu panggung, bukan eksposur.
- Sorot panggung menutup close-up kerumunan: matikan sorot di shot itu (`pesta(t, 1, sorot=False)`).
- Kamera mundur menabrak bohlam atau bendera hias: jaga jalur di bawah tinggi tali.
- Figuran berubah wajah di tengah film: dekor tambahan memakai `random.Random` sendiri.
- Ruang terbuka ke arah -Y: kamera dari belakang tokoh akan melihat kekosongan; pakai sudut dari atas.
- Kamera di sisi rumah (di antara trotoar dan pagar) masuk ke tajuk pohon: still jadi hijau polos. Taruh kamera di sisi jalan, atau lebih rendah dari tajuk.
- `L.bukit(o)` menaruh bukit ±55 m di +Y dari `o`; lokasi lain di arah itu bisa tertelan. Geser asal bukit ke belakang lokasi terjauh.
- Benda yang memutar (sepeda mengelilingi lapangan) dari atas: hitung lebar bingkai tegak, yang muat hanya ±4,5 m ke kiri-kanan pada jarak 10 m.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠