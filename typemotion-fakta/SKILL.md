---
name: typemotion-fakta
description: TypeMotion gaya Kartun Cerita Aneh 3D. Video vertikal "Kartun Cerita Aneh 3D" di Remotion + React Three Fiber - cerita pendek berbasis FAKTA NYATA yang relate untuk semua orang di negara mana pun, tentang ORANG yang melakukan hal aneh atau cerdik (pemilik gedung, petugas, insinyur, pilot, koki, ilmuwan, kasir) melawan masalah atau pihak lawan, lalu alasannya terbongkar ("kenapa hampir semua lift ada cerminnya?"); tokoh kartun 2D gaya stickman kepala bulat lentur berkostum peran UNIVERSAL (bos berjas, insinyur berhelm, petugas berseragam, pilot bertopi, koki bertopi tinggi, ilmuwan berjas lab, maling belang bertopeng) berakting di dalam set 3D universal bercahaya nyata yang dibangun khusus (lobi kantor, ruang direktur, dalam lift, trotoar kota, potongan poros lift, minimarket, pabrik, ruang tunggu bandara, laboratorium, dapur apartemen, jalan raya kota) - dengan cahaya seimbang berbeda tiap lokasi (siang netral, interior hangat terkendali, neon sejuk, malam biru + jendela kuning), close-up makro benda kunci, potongan mekanisme saat rahasia dibuka, teks 1-2 kata putih bergaris hitam dengan kata kunci kuning. Pakai saat diminta "video kartun cerita aneh", "kartun 3D cerita cerdik", "kenapa hampir semua X ...", "fakta unik dalam bentuk cerita", "psychology trick story", "why do elevators have mirrors style video", "kenapa orang ini selalu...", "akal-akalan cerdik", "kenapa jendela pesawat ada lubangnya", "cartoon story short", "3D cartoon explainer about a clever person", "weird story animation", atau konten fakta sehari-hari/akal cerdik dengan twist alasan. Cocok untuk akal-akalan cerdik, fakta benda dan kebiasaan sehari-hari, psikologi sehari-hari, kisah petugas/pekerja/pencuri, cerita dengan twist "ternyata alasannya...".
---

# Kartun Cerita Aneh 3D

## 1. Yang dihasilkan

- Video 1080x1920, 30 fps, MP4, 55-80 dtk, dibuat Remotion + React Three Fiber dari kode saja (tanpa Blender,
  tanpa gambar latar pra-render, tanpa aset internet).
- Gambar: set 3D universal yang dibangun kode (dinding, kaca, marmer, baja, papan nama, mesin, kendaraan kartu)
  di bawah cahaya nyata dengan bayangan, plus tokoh kartun 2D lentur (badan kacang, lutut/siku menekuk, kepala
  menoleh, alis tebal, ekspresi besar) yang berdiri di set sebagai kartu yang selalu menghadap kamera.
- Contoh `stories/lift-cermin.tsx` "Kenapa hampir semua lift ada cerminnya?" (±50,6 dtk, 25 shot, 6 lokasi, hook = orang ngaca + pertanyaan judul:
  lobi, ruang pemilik gedung, potongan poros lift, lobi bercermin, dalam lift, kota malam + infografis jam).
  Video contoh di paket diberi narasi + musik sebagai demo; skill sendiri tidak membuat suara.
  Uji `stories/uji-jendela.tsx` "Penumpang yang mengira jendela pesawatnya bolong" (19,4 dtk, set bandara + infografis tiga lapis kaca).
  Cerita ketiga `stories/keripik-angin.tsx` "Kenapa bungkus keripik isinya angin?" (komposisi `Keripik`, ±59 dtk,
  36 shot: pabrik, minimarket, jalan kota + truk, dapur apartemen siang/malam, infografis molekul/segel/muatan) — contoh paling
  lengkap untuk cerita "benda sehari-hari + mekanisme" dan untuk kendaraan bergerak.
  Still `Sampul` 1080x1350 untuk feed.
- **Suara dan musik dibuat TERPISAH.** Skill ini hanya gambar dan animasi. Teks layar dibuat per kata dari
  file timing per kata (`stories/lift-cermin-kata.json`: `{ total, words: [{ w, s, e, line }] }`) dari alat
  VO apa pun, atau dari daftar kalimat + detik mulai + durasi (`kataDariKalimat`) bila hanya tahu durasi
  kalimat. Shot mengikuti awal kalimat (`M(i)`), jadi mengganti VO = mengganti file timing saja. Tanpa VO pun cerita harus terbaca dari gambar + teks.

## 2. Pasang

1. Salin folder `template/` skill ini ke folder project baru, lalu `npm ci` (Node 20+, ffmpeg di PATH).
2. Cek kit: `node node_modules/@remotion/cli/remotion-cli.js still src/styles/fakta/entry.tsx LihatSet out/fakta/set.png --props="{\"set\":\"lobi\"}" --gl=angle`
3. Cek contoh: `node scripts/render.mjs Contoh out/fakta/contoh.mp4 --entry=src/styles/fakta/entry.tsx --concurrency=4`
   Jalankan `node` langsung, bukan `npx` (bisa diblokir PowerShell). Kartu grafis kuat boleh `--concurrency=8-12`.

## 3. Membuat cerita baru

1. **Tulis naskah dulu dan minta persetujuan** (jangan render sebelum disetujui):
   - Pola: **tokoh + tindakan aneh/cerdik + masalah/pihak lawan + twist alasan**, bukan daftar fakta benda.
     Judul "Kenapa hampir semua [benda/kebiasaan]...?", "[Orang] yang [melakukan hal aneh]".
   - **Fakta harus nyata dan relate untuk mayoritas orang** (universal, bukan hanya satu negara). Kostum dan set juga
     universal: tanpa kerudung/hijab, peci, sarung, blangkon, caping, mahkota daerah; tanpa pasar/kampung/keraton. Cek dua
     sumber; buang nama tempat, tahun, dan angka yang tidak konsisten antar sumber. Nama tokoh fiktif.
   - **Hook = tindakan aneh di frame 0**: tokoh SUDAH melakukan hal aneh/nekat saat video mulai (mis. petugas berlari
     menggotong cermin raksasa menerobos kerumunan). Kalimat 1 padat (10-14 kata) menyebut tindakan itu, kalimat 2
     membalik ("anehnya..."), pertanyaan judul boleh di kalimat 2-3. Dalam 4 dtk pertama 3-4 sudut kamera dengan
     gerak besar yang dieasing (crane, sudut rendah, sapuan samping), bukan potongan diam.
   - **Tempo**: target 2,5-2,8 kata/dtk, durasi 50-60 dtk; kalimat pendek, kata kerja kuat. Gambar berganti tiap
     frasa (±1,2-2,5 dtk), kamera selalu bergerak (dorong/geser/crane). Tiap shot punya aksi kecil di latar
     (orang lewat, mengepel, kertas jatuh, uap kopi) dan benda kunci ditunjukkan makro saat disebut.
   - Minimal 2 tokoh berkonflik + figuran; 4-6 lokasi, cahaya beda tiap lokasi dan seimbang
     (siang netral, interior hangat terkendali, malam biru). Senja paling banyak 1 shot.
   - Rehook tiap 3-4 dtk (gambar baru tiap kalimat), rehook tengah "Nah, ini bagian cerdiknya".
   - Satu close-up makro benda kunci + satu potongan mekanisme saat rahasia dibuka.
   - Kalimat akhir menggantung dan menyambung ke kalimat pertama (loop). 55-80 dtk, 15-22 kalimat.
   - Tulis tabel: kalimat → lokasi, cahaya, tokoh + aksi, kamera (contoh susunannya: `SHOTS` di `stories/lift-cermin.tsx`).
2. Salin `stories/lift-cermin.tsx` jadi `stories/<nama>.tsx`. Ganti file timing kata dan `SHOTS`.
3. **Pemeran** (gaya stickman `kit/tokoh/Polos.tsx`, kostum UNIVERSAL): pakai `PERAN` di `kit/pose.ts` —
   kantor `pegawai`, `pegawaiJas`, `pegawaiWanita`, `pegawaiWanita2`, `bos`, `bosWanita`, `petugasKeamanan`,
   `petugasGedung`, `petugasKebersihan`; pabrik `insinyur`, `pekerjaPabrik`, `montir`; toko/jalan `kurir`, `kasir`,
   `pembeli`, `pembeli2`, `ibu`, `pensiunan`, `petugasParkir`, `polisi` (biru tua netral); lab/kampus/RS/dapur `ilmuwan`,
   `ilmuwanWanita`, `dokter`, `koki`, `mahasiswa`, `mahasiswi`, `pelajar`; bandara `pilot`, `pramugari`, `petugasBandara`,
   `penumpang`; lawan `pencuri`, `pencuri2` — atau buat dengan
   `orang({ baju, kulit, rambut, kumis, kacamata, kostum: { topi: "pet", topiWarna: "#1E2A4A", jas: "#F6F6F2", ... } })`.
   Kostum (`Look`): jas (putih = jas lab/dokter), dasi, seragam, rompi, belang, jenggot, celemek, topi `pet`/`helm`/`koki`,
   hat beanie/police, mask (topeng berlubang mata, mata tetap berakting), glasses. Kulit beragam (`KULIT`), kepala tidak kuning.
   **Tanpa atribut yang terlalu lokal**: kerudung/hijab, peci, sarung, blangkon, caping, mahkota daerah sudah dihapus dari kit
   dan jangan ditambahkan lagi.
4. **Set + cahaya** (`kit/set/index.ts`, semua universal dan dibangun baru untuk gaya ini): `SET.lobi`, `lobiCermin`,
   `ruangBos`, `dalamLift`, `kota`, `porosLift`, `minimarket` (cahaya `MINIMARKET`), `pabrik` (`PABRIK`, ban berjalan
   `KONVEYOR`), `bandara` (`BANDARA`: kaca tirai + pesawat, papan jadwal, konter, kursi tunggu), `lab` (`LAB`: lemari asam,
   meja epoksi, mikroskop, freezer), `apartemen` / `apartemenMalam` (`APARTEMEN` / `APARTEMEN_MALAM`: dapur terbuka
   modern, pulau, meja makan, kaca kota), `jalanKota` (`SIANG`, malam `{ ...MALAM, pointAt: JALAN_KOTA.marks.lampu,
   lit: LAMPU_JALAN }`: jalan raya 3 lajur, trotoar, halte, lampu lalu lintas, gedung kaca).
   Cahaya lain: `LOBI`, `KANTOR`, `LIFT`, `SIANG`, `MALAM`, `LAMPU`, `SIANG_DALAM`, `SENJA` (+ preset lama).
   Kota malam: `ubah={{ pointAt: KOTA.marks.lampu, lit: JENDELA_KOTA }}`.
   **Set dibuat baru untuk cerita baru**: jangan menambah set yang terlalu lokal (kampung/pasar/gang/bengkel/
   keraton). Lokasi yang belum ada = tulis set baru dari nol
   (salin pola `apartemen.ts` / `jalanKota.ts`, ±150-300 baris), cek still `LihatSet` dulu.
   Lihat set + sudut: komposisi `LihatSet` (props `set`, `cahaya`, `pos`, `look`, `at`, `fov`); kostum: `LihatTokoh` (props `nama`).
5. **Shot = satu fungsi waktu** (`kit/adegan.tsx`):
   ```tsx
   const S3 = adegan(({ t, t2 }) => {
     const cam = kam(t, [0, [1.7, 1.45, 5.8], [0.2, 1.05, 1.3], 42], [3, [1.45, 1.42, 5.2], [0.2, 1.08, 1.3], 41]);
     const raji = tokoh(PERAN.petugasParkir, [0.55, 0, 1.4], t2, [
       [0, pose(GAYA.pegangDepan, WAJAH.serius)],
       [0.25, pose(GAYA.pegangDepan, { crouch: 10 }), "halus"],   // antisipasi
       [0.5, pose(GAYA.kaget, WAJAH.smug)],                       // aksi + overshoot (default "pantul")
     ], { seed: 1 });
     return { set: SET.jalanKota, cahaya: "SIANG", cam, orang: [raji], atas: <Tanda x={...} y={...} at={10} /> };
   });
   ```
   `t` = detik mulus (kamera, benda), `t2` = detik on twos (tokoh). Pose: `pose(GAYA.x, WAJAH.y, { holds, look, ... })`;
   jalan `jalan(t2)`; gemetar `gemetar(p, t)`; tanda di atas kepala `raji.kepala(cam)`.
   Benda 2D di dunia 3D: `kartu: [{ at, size, paint, key }]` (selalu menghadap kamera), atau `hadap: 0` untuk benda
   yang menempel rata di dinding/panel (angka lantai, jarum jam, stiker). Makro di layar: `<Flat>` di `atas`.
   Cermin: `SET.lobiCermin` + `pantul(tokoh)` + `<KacaCermin cam>` (lihat lift-cermin.tsx) memberi orang dan pantulannya.
   Mekanisme bergerak (kabin, katrol) = kartu `hadap: 0` yang posisinya/`roll`-nya berubah tiap frame.
   **Kendaraan bergerak**: kartu lukisan yang digeser tiap frame (`drawTrukDepan(t)` di `kit/benda.tsx`: truk datang ke
   kamera, cocok layar tegak; `drawTruk(t)` tampak samping butuh kamera jauh ±8 m). Guncangan = `at[1]` naik-turun + `roll`.
   **Tokoh memakai alat** (pompa, tuas): lukis alat sebagai kartu sedikit di depan tokoh (z +0,15) dan hitung tangan dari
   tinggi gagang (kanvas tokoh 349 px/m: `y = 620 - tinggi_m * 349`), lihat `jokoPompa` di keripik-angin.tsx.
   **Infografis/makro**: shot dengan set yang sama tapi `tajam: 0.3`, `fokus` jauh, `<Redup a={0.6} />` lalu `<Flat>`
   + `<Pita>` (kit/teks.tsx). Pola siap salin: `infoPabrik` / `infoJalan` di keripik-angin.tsx.
   Benda snack siap pakai: `drawBungkus({ gembung, tembus, isi, remuk, gas, buka, remas })`, `keripik()`, `remah()`
   (benda.tsx); di set: `bungkus`, `barisBungkus`, `kardus`, `paletKardus`, `tabungGas`, `konveyor`, `gunungKeripik`
   (rakit.ts); di tangan: `holds: "keripik" | "keripikKempis" | "keripikBuka"`.
6. **Framing default = medium-wide** (kepala tokoh besar, layar sempit): badan utuh kepala sampai kaki + set kaya
   terlihat, tokoh ±25-45% tinggi layar. Satu orang 3,5-4,5 m, dua orang/kerumunan 4,5-6 m serong, `fov` 44-50.
   Close-up wajah (1,5-2 m) paling banyak 2-3 kali per video, hanya untuk reaksi kunci. Kamera selalu bergerak (2 kunci per shot).
7. Rangkai `SHOTS` (`{ id, mulai, C, punch }`) di `<Film>`; `punch: false` untuk makro/mekanisme.
   Daftarkan di `entry.tsx` (`Contoh`, `Sampul`, `Uji`, `Keripik`) sebagai komposisi baru; jangan timpa yang lama.
8. Render 6-8 still, periksa (bagian 4), perbaiki, baru render video.

## 4. Aturan yang paling sering dilanggar (periksa tiap still)

- Terlalu banyak wajah besar: mayoritas shot harus medium-wide (badan utuh + lingkungan). Hitung close-up: maks 2-3.
- Tokoh terpotong kepala/kaki karena kamera terlalu dekat atau punch-in: mundurkan kamera, jangan kecilkan tokoh.
- Hitung anggota badan: dua tangan, dua kaki, satu kepala; tidak ada lengan dobel/tembus. Benda dipegang lewat `holds`.
- Kaki menapak (y = 0 lantai); duduk pakai `sit` + dudukan nyata, tidak tenggelam.
- Ekspresi sesuai momen (kaget = wide + scream, smug = smug + smirk, bingung + "?" kuning). Tidak ada wajah sedih.
- Tiap kalimat gambar baru; kata kunci disebut = benda itu terlihat (makro).
- Teks 1-2 kata, putih bergaris hitam tanpa kotak, kata aktif kuning, y 300-1450, tidak menutupi wajah/benda makro
  (benda makro di y 350-1050).
- Lampu malam tidak boleh menempel tembok (silau putih): titik cahaya ≥1 m dari dinding, `spill: 0` di bohlam dekat tembok.
- **Batas terang**: kaca ke luar tidak putih (langit/gedung berwarna), lantai/dinding tidak pucat, bloom hanya lampu;
  piksel luma > 245 di luar caption < 2% per still lokasi (cara ukur: STYLE.md "Batas terang").
- Cahaya seimbang: siang netral, interior hangat terkendali, malam biru. Senja maksimal 1 shot; wajah dan
  tembok tidak boleh "terbakar" oranye/putih. Jangan ruang putih-abu bercahaya rata tanpa bayangan.
- Nama orang, toko, merek fiktif. Semua acak dari `acak(n)`/seed, tidak ada `Math.random()`.
- Cek versi kecil: `ffmpeg -i f.png -vf scale=360:-1 kecil.png`, ekspresi dan kata tetap terbaca.
- Benda di tangan menutupi wajah: `holds` tergambar ±100 px di atas tangan, jadi tangan pemegang di y ≥ 320 bila wajah harus terlihat.
- Benda besar di lorong/latar dekat kamera (keranjang promo, poster, kipas) menutupi tokoh: cek tiap still, pindahkan bendanya di set.
- Tangan tokoh setinggi dagu tanpa benda yang jelas terbaca "mengupil/berpikir": pastikan alat yang dipegang terlihat (warna kontras).
- Set modern (toko, pabrik, rumah sakit): tekstur `metal` bawaan berkarat; pakai `paint: { metal: paintBaja }` (rakit.ts).

## 4b. Suara (opsional, di luar kit)

Rekam narasi per kalimat di alat text-to-speech pilihanmu, lalu ambil waktu tiap kata (fitur timestamp/alignment
alat itu atau speech-to-text per kata) dan simpan sebagai `stories/<nama>-kata.json` dengan bentuk
`{ total, words: [{ w, s, e, line }] }`. Catatan jujur: Bahasa Indonesia berkata panjang, jadi narasi agak cepat
menghasilkan ±2,4-2,5 kata/dtk (bukan 2,8): untuk 55-60 dtk tulis ±145 kata. Banyak suara AI berhenti lama di koma;
buang koma yang tidak perlu untuk mempercepat. Musik dan SFX dicampur di editor atau ffmpeg setelah render gambar.

## 5. Perintah render

```
node node_modules/@remotion/cli/remotion-cli.js bundle src/styles/fakta/entry.tsx --out-dir=out/fakta/bundle
node node_modules/@remotion/cli/remotion-cli.js still out/fakta/bundle Contoh out/fakta/f300.png --frame=300 --gl=angle
node node_modules/@remotion/cli/remotion-cli.js still out/fakta/bundle Sampul out/fakta/sampul.png --gl=angle
node scripts/render.mjs Contoh out/fakta/contoh.mp4 --entry=src/styles/fakta/entry.tsx --concurrency=8
node scripts/render.mjs Uji out/fakta/uji.mp4 --entry=src/styles/fakta/entry.tsx --concurrency=8
```
`render.mjs` sudah memakai `--gl=angle`. Concurrency: 8 untuk kartu grafis kuat (RTX kelas 4060/5060, 32 GB; 12 bisa kehilangan konteks WebGL di set padat seperti lobi),
2-4 untuk laptop. Kalau ada frame putih/kosong, turunkan concurrency.

## 6. Rujukan

Palet, aturan tokoh, kostum, set, cahaya, kamera, teks, larangan, dan peta file: `references/STYLE.md`.
