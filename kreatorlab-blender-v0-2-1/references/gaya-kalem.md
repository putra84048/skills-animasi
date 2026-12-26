# Gaya KALEM

Serial keluarga yang hangat dan lucu di rumah dan kampung Indonesia. Tokohnya mainan balok yang lembut. Seorang anak jadi
narator ("gue") dan bercerita datar, sementara Ibu, Bapak, Kakek, dan tetangga bicara dengan suara masing-masing.
Gambarnya sinematik dan kalem:
- tanpa garis tepi, bentuk terbaca dari bayangan;
- cahaya kunci dari samping dan cahaya tepi dari belakang;
- latar kabur karena lensa terbuka;
- hitam terangkat dan putih tidak pernah meletup.

Tiap film adalah satu bagian. Film diakhiri kartu BERSAMBUNG yang menyebut bagian berikutnya.

Contoh lengkap: `mulai.py <folder> --gaya kalem` menyalin "Telur Siapa Ini?". Isinya 2 adegan, 18 shot, 43 detik, plus 4 suara.
Baca `naskah.json` dan `film.py` contoh itu sebelum menulis film baru.
Untuk cerita pembeli pakai `mulai.py <folder> --gaya kalem --baru`: `naskah.json` dan `film.py` contoh ikut sebagai pola,
tapi suara contoh tidak, jadi `suara/baris/` kosong. Peta set siap pakai (koordinat, nama benda, arah cahaya): `references/set-kalem.md`.
Tokoh, nama, dan nama seri contoh (DUNIA NABEL) milik contoh. Jangan dipakai di film pembeli.

## Angka gaya

| Hal | Nilai |
|---|---|
| Bingkai | 1080×1920, 30 fps. Dirender 1440×2560 lalu diperkecil saat dirakit (lebih halus) |
| Durasi | 35–60 detik per bagian (contoh: 43 dtk + kartu 2,6 dtk). Film pendek juga jalan (diuji 16 dtk, 5 baris) |
| Naskah | 9–14 baris, 90–140 kata, bahasa Indonesia sehari-hari (gue, nggak, dateng) |
| Adegan | 2–3 tempat (pagi dan malam membuat grade berganti) |
| Shot | 14–20, panjang 1,5–3,5 dtk. Potong tepat di kata |
| Caption | 1–3 kata, huruf besar, di 71% tinggi layar. Narator putih tanpa label; tokoh berwarna + pil nama |
| Judul | dua baris di shot pertama (putih + kuning), mis. TELUR / SIAPA INI? |
| Tanda kanal | nama seri pembeli, kecil di kiri atas (dua kata: putih + emas) |
| Penutup | kartu BERSAMBUNG di atas gambar terakhir yang digelapkan, "Bagian N: <judul>", dun-dun-DUN |
| Musik | dibuat dengan kode per suasana + aksen di kata tertentu (`mesin.musik_kalem`). Musik ±10 dB di bawah suara, dan turun 6 dB lagi selama ada yang bicara. `musik_kalem` mencetak keduanya, mis. `musik di bawah suara -29 dB, suara -19 dB` |
| Suara | -14 LUFS di hasil akhir |

## Sasaran tampilan (terukur)

`python3 lihat.py --hd` mencetak angka still ber-grade per suasana. Angka di bawah diukur dari film contoh yang sudah disetujui.
Lembar cepat (`lihat.py` tanpa `--hd`) juga mencetak `ukur`, tapi angkanya hanya kira-kira (sampel dan detail set lebih sedikit).
Bandingkan dengan tabel ini hanya sesudah `--hd`.

| Ukuran | siang (`"siang"`) | malam (`"biru"`) |
|---|---|---|
| Terang rata-rata | 0,46–0,55 | 0,36–0,51 |
| Hitam (5% tergelap) | 0,22–0,37 | 0,18–0,26 |
| Putih (5% terterang) | 0,64–0,81 | 0,60–0,83 |
| Putih penuh | 0% | 0% |
| Jenuh | 0,26–0,34 | 0,25–0,30 |

Kalau angkanya meleset:
- Terlalu gelap: naikkan `KL.sc.view_settings.exposure` per adegan, atau cahaya matahari/bulan. Jangan menaikkan lampu isi depan, karena wajah jadi rata.
- Terlalu jenuh: pakai cat dinding yang lebih pupus (hijau sage, krem, biru keabuan), bukan merah atau kuning penuh.
- Wajah putih meletup di malam hari: turunkan `lampu_dekat(kunci=...)`.

## naskah.json

```json
{
 "gaya": "kalem",
 "judul": ["GORENGAN", "RAIB"],            // dua baris judul di shot pertama: putih, lalu kuning
 "seri": ["KANTIN", "BU SRI"],             // nama seri pembeli, dua kata di kiri atas (putih + emas)
 "bagian_berikut": "Bagian 2: Bakwan Kedua",  // teks kecil di kartu BERSAMBUNG
 "nama_berkas": "gorengan-raib",           // hasil/<nama_berkas>.mp4
 "bahasa": "id",                           // bahasa untuk whisper
 "fps": 30,
 "mulai": 0.30,                            // detik hening sebelum baris pertama
 "kartu": 2.6,                             // lama kartu BERSAMBUNG di akhir (detik)
 "penutur": {
  "rizal": {"label": null, "warna": "putih"},     // narator: tanpa pil nama
  "sri": {"label": "BU SRI", "warna": "pink"}     // tokoh: pil nama + warna caption
 },
 "baris": [
  {"berkas": "01_rizal", "penutur": "rizal", "teks": "Gorengan di kantin | ilang tiga.", "jeda": 0.25}
 ],
 "koreksi": {"01_rizal": {"3": [1.20, 1.48]}},   // opsional: waktu kata ke-3 (dari 0) di dalam berkas aslinya
 "musik": {"bagian": [{"dari": 0, "suasana": "jenaka"}], "aksen": [{"bunyi": "sengat", "di": "02_sri"}]}
}
```

- `berkas` = nama rekaman di `suara/baris/` tanpa ekstensi. `penutur` = kunci di `"penutur"`.
- `jeda` = hening sesudah baris itu (detik). Baris terakhir: 0.
- `teks` harus sama dengan yang diucapkan. `"|"` = batas caption.
- Warna caption: `putih`, `kuning`, `hijau`, `emas`, `ungu`, `pink`, `oranye`, `biru`, `tosca`. Narator selalu `putih` dengan `"label": null`.
- Waktu di `musik.bagian.dari` dan `musik.aksen.di`: angka detik, `"02_sri"` (awal baris), `"02_sri@angin"` (kata),
  `"02_sri@kata#2"` (kemunculan kedua), ditambah geser `"+0.2"` / `"-0.05"`.
- Komentar `//` di atas hanya penjelasan. JSON sungguhan tidak boleh berisi komentar.

## Pola cerita

1. **Kait** (narator, shot lebar + judul): satu keanehan kecil di rumah. "Telur di rumah nambah dua. Ibu makin pusing."
2. **Keluarga bereaksi**, satu shot dekat per kalimat:
   - Ibu curiga atau tegas;
   - Bapak salah tingkah dan memberi alasan konyol;
   - narator menutup dengan satu kalimat datar yang lucu ("Kita nggak punya ayam.").
3. **Pindah tempat/waktu** (narator): "Jadi malemnya, gue balik ke pos ronda." Tokoh sampingan (kakek, tetangga, penjual) membuka sebagian rahasia.
4. **Naik**: pengungkapan kedua yang bisa dilihat (telur di dalam peci; Ibu muncul dari balik Bapak). Pasang aksen musik `ungkap` tepat di katanya.
5. **Selesai bersama**: semua berkumpul (warung dadar), lalu narator menutup dengan ironi tentang dirinya ("Gue? Tetep alergi telur.").
   Kartu BERSAMBUNG menyebut bagian berikutnya.

Aturan naskah:
- Kalimat tokoh paling banyak 8 kata. Narator membawa alur.
- Tiap tokoh bicara 1–2 kali. Nama tokoh dan nama seri asli milik pembeli.
- Seri boleh bersambung: bagian berikutnya memakai tokoh dan tempat yang sama. Naskahnya baru, tetapi `film.py` disalin dan diubah.
- `"|"` di teks naskah = batas caption. Pilih tangan supaya nama dan frasa tidak terpotong: "Ini telur siapa? | Nggak ada | yang beli!".
- Jangan meniru tokoh, keluarga, nama, atau naskah serial kreator lain. Pola keluarga boleh; salinan tidak.

## Suara

- Satu berkas per baris di `suara/baris/<berkas>.mp3`. Nama berkas = `"berkas"` di naskah (urut: `01_nabel`, `02_ibu`, ...).
- Rekaman pembeli sendiri, atau suara dari layanan suara yang tersambung (ElevenLabs dan sejenisnya).
  - Satu suara berbeda per tokoh, dipilih bersama pembeli.
  - Narator: santai, muda, sedikit datar.
  - Tanyakan dulu sebelum memakai kredit, dan jangan membuat ulang otomatis kalau hasilnya gagal.
  - Jangan meniru suara orang sungguhan atau kreator lain. Jangan memakai desain suara anak.
- Waktu kata disimpan di `suara/waktu/<berkas>.json` bersama sidik rekamannya. Rekaman yang diganti diukur ulang sendiri.
  `dialog` memperingatkan kalau isi rekaman tidak cocok dengan teks naskah (mis. rekaman contoh yang tertinggal). Ia juga
  menyebut berkas di `suara/baris/` yang tidak dipakai naskah. Berkas itu tidak mengganggu, boleh dibiarkan.
- `python3 -m mesin.dialog --cek` menulis `suara/linimasa.json`:
  - waktu tiap kata, dari whisper, di dalam tiap berkas;
  - kuat suara per frame (untuk gerak mulut);
  - caption.
  Kata yang meleset dibetulkan lewat `"koreksi"`: `{"01_nabel": {"5": [2.33, 2.55]}}` (nomor kata, detik di dalam berkas asli).
- `python3 -m mesin.musik_kalem` menulis `suara/campur.wav`. Kirim ke pembeli sebagai mp3 sebelum render panjang. Claude tidak bisa mendengar.

## Musik (`naskah.json` → `"musik"`)

| Suasana | Untuk |
|---|---|
| `jenaka` | keseharian lucu (pizzicato + marimba); `"kuat": 0.9` lebih pelan |
| `malam` | malam santai: dengung, jangkrik, petik pelan |
| `tegang` | mengendap-endap; dengan aksen `ungkap` di dalamnya: desir, hantaman, tremolo |
| `hangat` | rukun, lega, baikan; siang: `"jangkrik": false` |
| `sedih` | kehilangan, menyesal (pad minor pelan) |
| `sepi` | hanya dengung (canggung, hening) |

Aksen, dipasang di satu kata (`"di": "03_nabel@kosong"`):
- `sengat`: curiga, bentakan
- `ting`: gelas kosong, ketahuan
- `boing`: alasan konyol
- `kilau`: benda ajaib muncul
- `desir`: pindah tempat; pasang di kata potongnya
- `ungkap`: pengungkapan besar
- `hantam`
- `wahwah`: nasib sial di kalimat terakhir

Musik pembeli sendiri yang berlisensi: `musik/latar.mp3`. Jangan pernah mengambil lagu dari video orang lain.

## Bahasa shot

- **Arah:** yaw 0 = tokoh menghadap -Y; 90 = +X; -90 = -X; 180 = +Y. `yaw_ke(dari, ke)` menghitungnya.
  `hadap(yaw, putar)` = arah dari wajah ke kamera.
  - `putar` > 0 menggeser kamera ke sisi kiri tokoh (pipi kirinya lebih terlihat).
  - `putar` < 0 menggeser kamera ke sisi kanan tokoh.
- **Lebar bingkai:** lebar tertangkap = 20 × jarak / lensa, tinggi = 36 × jarak / lensa (meter).
  - Lensa 28 dari 2,7 m menangkap lebar ±1,9 m.
  - Tokoh yang harus terlihat bersama ditaruh dalam 2–2,5 m, atau berjajar menjauhi kamera.
  - Tokoh yang berjauhan (penjual di konter, pembeli di meja) dipotong per tokoh, bukan dipaksa masuk satu bingkai.
- **Dekat tanpa penghalang:** kamera `dekat` berada di depan wajah. Kalau tokoh menghadap konter, etalase, atau dinding,
  kamera masuk ke dalamnya dan bingkai tertutup benda kabur. Putar tokoh ke sisi terbuka set untuk shot itu, atau
  sembunyikan penghalangnya (`KL.sembunyi`) di shot itu saja.
- **Lebar pembuka tiap adegan:** lensa 25–30, kamera setinggi dada (1,4–1,5 m). Kamera bergerak pelan (`p1`) dan fokus di wajah tokoh utama adegan itu.
- **Dekat:** `KL.dekat(tok, KL.hadap(yaw_tokoh, ±8..40))`, lensa 55–58 dari ±2,3–2,6 m, `dorong` 0,05–0,10.
  - Wajah utuh tajam, latar kabur.
  - Geser sudut 30–45° dari garis antara dua tokoh, kalau tidak kepala tokoh lain menutupi setengah bingkai.
- **Hentak:** `hentak=0.25` untuk bentakan atau kaget.
- **Sisipan benda:** lensa 44–50, dari atas serong (rak telur, gelas kosong). Tokoh di belakang kabur.
- **Dua tokoh terhalang tiang atau benda:** dari balik bahu salah satunya, bukan dari depan.
- **Barisan 3 tokoh atau lebih:** jangan dipaksa masuk satu bingkai tegak (tokoh jadi kecil). Kamera menggeser menyusuri mereka (`p0` → `p1` bersama `t0` → `t1`). Kalau geserannya lebih dari ±15 px per frame, panggil `KL.blur("<shot>")`.
- **Potong:**
  - shot yang dibuka kalimat tokoh: `mulai("<berkas>") - 0.06`;
  - ketukan narator: `kata("<berkas>", "<kata>") - 0.10`.
- **Mulut:** hanya tokoh dengan `pen` (id penutur) yang bergerak mengikuti suara. Narator yang bersuara dari luar gambar: `pen=None`. Mengunyah: `tok.mulut = "o"/"kecil"` bergantian.
- **Fungsi shot:**
  - Tiap fungsi shot memanggil `dasar_<adegan>(t)` dulu (semua tokoh dan benda di tempat dasarnya), lalu mengubah yang perlu.
  - Tokoh yang belum muncul diparkir jauh: `taruh(0, 40, 0)`.
  - Fungsi shot tidak boleh bergantung pada frame sebelumnya.
- **Benda di tangan:**
  - Dua tangan: `KL.jepit` / `KL.pegang_dua` (piring, rak, buku).
  - Satu tangan: `KL.di_atas_tangan`.
  - Cangkir ke bibir: `KL.lengan_ke_mulut` lalu `di_atas_tangan`.
  - Tokoh mainan tidak bisa menaruh jari di bibir. Pakai gestur lain (memeluk piring, tangan di dahi).
  - Tangan tokoh = kepalan balok (bagian dari gaya). Pose `tunjuk` terbaca dari arah lengan, bukan jari. Bingkai lengannya, atau beri benda di tangan (sutil, koran, lap).
  - Benda kecil berwarna mirip saling tertukar di layar (lap merah ≈ gelas merah). Beri warna yang jelas berbeda dari sekitarnya.
- **Benda hilang atau berkurang:** sembunyikan satu deret utuh yang dekat kamera (nama benda set ada di `set-kalem.md`). Beberapa yang tersebar tidak terbaca sebagai hilang.
- **Papan atau benda yang menabrak aksi di satu shot:** sembunyikan di shot itu saja (`KL.sembunyi`).

## Cahaya per adegan

- **Siang dalam rumah:**
  - `exposure` -0,35, matahari 9,5 (HD) dari jendela;
  - lampu isi depan lemah keunguan `#dcd6f5` 32 W;
  - `KL.lampu_dekat(50, 70, "#ffd6a8", "#ffe2b8")`, `G.kabut` tipis hangat.
  - Dinding diberi warna dengan membuat bahan bernama sama lebih dulu (lihat contoh: dinding sage, ubin mint).
- **Malam luar:**
  - `exposure` 1,1, bulan 1,25 dengan sudut 1,5° (sudut lebar = pendar di kaki);
  - kabut biru `#7f95c8` yang kotaknya memuat SEMUA posisi kamera;
  - lampu tiang hangat, `KL.lampu_dekat(34, 90, "#ffc58a")`.
- **Ruang dengan pola lantai atau dinding yang bergaris:** cek kedip (`--cari-impit`) sebelum render penuh.

## Yang dicek di lembar still

- Tangan benar-benar memegang benda. Tidak ada bagian tubuh menembus meja: `blender -b --factory-startup -P film.py -- --adegan <a> --periksa`.
  - Baris akhirnya `PERIKSA <adegan>: N bagian badan ..., M tangan menyentuh. LULUS` atau `CEK`.
  - Tangan yang bertumpu di meja wajar. Badan (perut, paha, kaki) yang tembus harus digeser.
- Tokoh yang bicara terlihat dan wajahnya tidak terpotong. Tidak ada tiang atau benda depan yang membelah dua tokoh.
- Area caption (71% tinggi) tidak menutupi wajah. Di shot pertama, area judul (33%) tidak menutupi wajah.
- Malam: wajah tidak meletup, latar tidak hitam pekat.
- Satu shot dekat per kalimat tokoh. Sisipan benda ada di kata bendanya.
- Bandingkan angka `ukur` dengan sasaran di atas.

Lembar `--kecil` untuk susunan. Lembar `--hd` (1440) yang dikirim ke pembeli.

`lihat.py --shot 3,5` hanya merender ulang shot bernomor 3 dan 5 (nomor = angka di depan nama shot). Shot lain di lembar masih
memakai still lama, dan `lihat.py` mencetak berapa shot yang dibuat ulang.

Sesudah lembar disetujui, `python3 render.py --pratinjau` merender seluruh film kecil (540×960, tanpa motion blur), lalu
memperbesarnya ke `hasil/<nama>-PRATINJAU.mp4` 1080×1920 lengkap dengan suara, musik, caption, dan kartu. Gunanya mengecek waktu
dan gerak sebelum render HD yang lama. Film contoh 43 detik butuh ±7 menit di Mac 8 inti. Bisa jauh lebih lama kalau komputer
sedang merender hal lain.

## Pelajaran yang sudah dibayar

- **Lengan:** `lenganX=(angkat, buka)` tidak bisa mengayun lengan yang terangkat ke dalam; `buka` hanya memuntirnya. Untuk tangan ke mulut pakai `lengan_ke_mulut`, bukan pose.
- **Kamera cepat:** tanpa motion blur kamera cepat tampak patah-patah. Motion blur bawaan EEVEE memberi tepi berbayang, jadi `KL.blur` merata-rata 16 sub-frame (±5× lebih lama per frame). 5 sub-frame tampak bertingkat.
- **Kedip:** permukaan sebidang dari dua benda set berebut tampil (z-fighting). `G.rapikan_impit()` (otomatis di `KL.jalankan`) menggeser yang kecil 1,5 mm. Benda baru yang ditempel ke dinding: beri jarak sendiri.
- **Kabut:** kotak kabut harus memuat semua kamera.
- **Simpan frame:** jangan hapus frame sebelum pembeli menyetujui grade. Mengubah grade dari frame butuh menit; render ulang butuh jam.
- **Disk:** ±9,5 MB per frame 1440. Film 45 detik butuh ±13 GB.
- **Tunggu proses:** `pgrep -f "film.py"` di dalam loop tunggu ikut mencocokkan shell loop itu sendiri. Pakai `pgrep -f "[B]lender -b"`.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠