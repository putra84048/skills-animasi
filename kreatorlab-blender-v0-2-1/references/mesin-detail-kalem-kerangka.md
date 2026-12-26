# Mesin KALEM (Blender) — kerangka dan tokoh: detail fungsi

Modul KALEM di dalam Blender: `kalem` (KL) dan `boneka` (B), plus `dasar` (D) dari HUSH. Tokoh KALEM dibuat dengan `boneka.Boneka`, bukan `tokoh.py`; tinggi ±1,74 m (`boneka.SKALA` 1,3); kamera dekat menjauh, tidak memperbesar.

## kalem.py · kerangka film (impor sebagai `KL`)

Kerangka film gaya KALEM (jalan di dalam Blender). film.py proyek hanya berisi set, tokoh, dan shot; semua yang sama di tiap
film ada di sini: argumen, waktu dari suara, jadwal shot, tokoh hidup (mulut, kedip, napas), pose, tangan memegang benda,
kamera, cahaya kunci/tepi per shot, tampilan KALEM, still, frame dengan antrean bersama, dan motion blur untuk kamera cepat.

  blender -b --factory-startup -P film.py -- --adegan dapur --stills [--kecil] [--shot 3,5] [--hd --res 1440] [--ke DIR]
  blender -b --factory-startup -P film.py -- --adegan dapur --frames 0 9999 --hd --res 1440 [--ke DIR]
  blender -b --factory-startup -P film.py -- --daftar            tulis out/shots.json (daftar shot + adegan) lalu keluar
  blender -b --factory-startup -P film.py -- --adegan dapur --periksa   tubuh yang menembus meja/konter; baris akhir LULUS / CEK

Kerangka film.py:

    from mesin import kalem as KL, dasar as D, boneka as B, kampung as K, benda as BD, lembut as G
    KL.siapkan(__file__)
    kata, mulai = KL.kata, KL.mulai
    KL.jadwal({"1_lebar_dapur": (0.0, "dapur"), "2_dekat_ibu": (mulai("02_ibu") - 0.06, "dapur"), ...},
              grade={"dapur": "siang", "teras": "biru"})
    if KL.ADEGAN == "dapur":
        K.dapur((0, 0, 0), KL.c, KL.ct); ...                       # set + cahaya adegan
        ibu = KL.Tok(B.Boneka("ibu", ..., coll=KL.ct), "ibu")      # "ibu" = penutur di naskah.json (mulutnya ikut suara)
        def a1(t, lt, k): ...                                      # taruh dan pose semua untuk detik t
        KL.shot("1_lebar_dapur", lambda: KL.kam((0, -2.7, 1.5), (0.3, 0.1, 1.06), lens=28), a1)
    KL.jalankan()

Aturan shot: fungsi atur(t, lt, k) tidak boleh bergantung pada frame sebelumnya (frame dirender paralel dari mana saja).
t = detik film, lt = detik sejak shot mulai, k = 0..1 sepanjang shot.

Status modul sesudah `siapkan`: `KL.ADEGAN`, `KL.HD`, `KL.KECIL`, `KL.FPS`, `KL.T_AKHIR`, `KL.LM` (linimasa), `KL.sc` (scene), `KL.c` (koleksi set),
`KL.ct` (koleksi tokoh), `KL.cam`, `KL.kunci`, `KL.tepi`, `KL.JADWAL`, `KL.TOK`.

- `ease(k)`
- `kata(berkas, w, ke=1)`  
  detik mulai kata w (kemunculan ke-n) di baris `berkas` (nama berkas suara tanpa ekstensi, mis. "02_ibu").
- `mulai(berkas)`
- `selesai(berkas)`
- `siapkan(berkas_film)`  
  baca suara/linimasa.json di folder film.py, siapkan render, koleksi 'set' dan 'tokoh', kamera, dan lampu kunci/tepi.
- `jadwal(tabel, grade)`  
  tabel = {nama_shot: (detik_mulai, adegan)} untuk SEMUA adegan (supaya akhir tiap shot benar di proses mana pun). grade = {adegan: suasana grade} ('siang' terang hangat, 'biru' malam). Shot berakhir saat shot berikutnya mulai.
- `hadap(yaw, putar=0.0)`  
  arah pandang tokoh (yaw derajat: 0 = menghadap -Y, 90 = +X, -90 = -X, 180 = +Y), diputar `putar` derajat. Untuk dekat(): putar > 0 = kamera bergeser ke sisi kiri tokoh, putar < 0 = ke sisi kanan.
- `yaw_ke(dari, ke)`  
  yaw supaya tokoh di `dari` (x, y) menghadap titik `ke` (x, y).
- `sembunyi(ob, v=True)`
- `class Tok`  
  tokoh + ekspresi hidup. pen = id penutur di naskah.json: mulutnya bergerak mengikuti kuat suara baris-barisnya sendiri (narator yang hanya bersuara di luar gambar: pen=None). ex = nama ekspresi (B.EXPR) atau dict; mulut = paksa bentuk mulut.
  - `Tok(b, pen=None, fase=None)`
- `pose(tk, dasar, t, napas=1.0, **tambah)`  
  pose dasar (nama di B.POSE: diri santai sodor pegang tunjuk pinggang silang pikir kaget lambai duduk lesu, atau dict) + napas pelan di badan dan kepala. tambah: kepala=(angguk, miring, toleh), badan=(condong, putar). Tangan = kepalan balok: tunjuk terbaca dari lengan.
- `berdiri(tk, dasar, t, **kw)`
- `duduk(tk, alas, dasar, t, **kw)`  
  duduk dengan pinggul setinggi `alas` (m): kursi 0,48, bale 0,58. dasar = tambahan pose lengan dsb.
- `jalan_pose(t, kuat=22, langkah=1.7, lengan=14, **tambah)`  
  pose melangkah (dipanggil tiap frame dengan t berjalan). langkah = langkah per detik.
- `tangan(tk, sisi)`  
  titik pergelangan tangan sisi 'L'/'R' (dunia).
- `kotak_dunia(obs)`
- `pusat_tangan(tk, sisi)`  
  (pusat, sudut bawah, sudut atas) genggaman tangan sisi 'L'/'R' (mesh tangan, bukan titik pergelangan).
- `jepit(tk, atur, lebar, lo=-60.0, hi=35.0)`  
  benda dipegang DUA tangan (piring, rak, buku): cari sudut buka lengan s (atur(s) memasang pose) sampai jarak pusat kedua genggaman = lebar benda + sedikit. Kembalikan titik tengah kedua genggaman: taruh bendanya di situ.
- `pegang_dua(tk, benda, atur, lebar=0.30)`  
  jepit() lalu taruh benda (empty) di tengah kedua genggaman. atur(s) = pose tokoh dengan buka lengan s.
- `di_atas_tangan(ob, tk, sisi, dz=-0.012)`  
  benda ditopang satu tangan: duduk di atas genggaman, sedikit terbenam supaya tampak menempel.
- `lengan_ke_mulut(tk, sisi="R", maju=0.24, turun=0.31)`  
  genggaman ke depan mulut (cangkir/makanan di atasnya menyentuh bibir). Pose lengan biasa tidak bisa mengayun lengan yang terangkat ke dalam (buka hanya memuntir), jadi angkat bahu, ayun Z bahu, dan tekuk siku dicari sekali lalu disimpan. Panggil SESUDAH pose/duduk, lalu di_atas_tangan(benda, tk, sisi). maju/turun: geser titik tuju dari wajah (m).
- `shot(nama, kamera, atur)`  
  nama harus ada di jadwal(). kamera = fungsi tanpa argumen yang mengembalikan kam(...) / dekat(...) (dihitung dari susunan di awal shot). atur(t, lt, k) menaruh dan memose semua untuk detik t.
- `kam(p0, t0, lens=28, p1=None, t1=None, lens1=None, f=4.0, fokus=None, hentak=0.0, dekat=False)`  
  kamera dari p0 melihat t0, bergerak pelan ke p1/t1 sepanjang shot. fokus = titik tajam (bawaan t0). hentak 0,1-0,25 = lensa memendek sebentar di awal (kaget, bentakan).
- `dekat(tk, arah, jarak=2.3, lens=57, dz=-0.08, f=7.0, dorong=0.05, naik=0.0, geser=0.0, hentak=0.0)`  
  close-up: dari jauh dengan lensa panjang (wajah utuh tajam, latar kabur). arah = vektor datar wajah -> kamera (pakai hadap(yaw_tokoh, putar)); dz menurunkan titik bidik (bahu masuk); naik mengangkat kamera (melihat puncak kepala); geser ke samping; dorong = maju pelan sepanjang shot.
- `lampu_dekat(kunci=38, tepi=0, warna_kunci=None, warna_tepi=None)`  
  kuat lampu kunci (samping) dan tepi (belakang) yang ikut kamera di tiap shot adegan ini (watt). Bidikan lebar memakai kunci x2,2 dan tepi x1,6 dari arah yang sama tapi lebih jauh. Siang dalam rumah: (50, 70); malam luar: (34, 90).
- `blur(*nama)`  
  shot yang kameranya bergeser cepat (lebih dari ~15 px per frame): tiap frame dirender SUB kali dalam rana 180 derajat lalu dirata-rata (motion blur sungguhan; motion blur bawaan EEVEE memberi tepi berbayang). ±5x lebih lama per frame.
- `terapkan(s, t)`
- `jalankan()`  
  dipanggil di akhir film.py: bahan KALEM, anti-kedip, garis, DOF, lalu still / frame / QA sesuai argumen.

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

## Detail Files

- `mesin.md` — ringkasan semua modul HUSH dan KALEM. Buka dengan `muse.read` untuk pegangan tiap sesi.
- `mesin-detail-kalem-set.md` — detail `kampung`, `benda`, `lembut`, `teks_kalem`. Buka bila perlu argumen persis set/benda/tampilan KALEM.
