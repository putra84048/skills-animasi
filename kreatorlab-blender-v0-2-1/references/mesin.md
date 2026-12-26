# Mesin: daftar fungsi

Dua gaya mesin di `mesin/` dalam proyek. **HUSH** dulu, lalu **KALEM**. Satuan meter. Tokoh menghadap -Y (kamera biasanya di sisi -Y). Warna `"#rrggbb"`. Sudut dalam derajat.

- Di dalam Blender: HUSH `dasar`, `tokoh`, `lokasi`, `kendaraan`, `film`; KALEM `kalem`, `boneka`, `kampung`, `benda`, `lembut`, plus `dasar`.
- Di python3 biasa: HUSH `rakit`, `musik`, `suara`; KALEM `dialog`, `musik_kalem`, `rakit_kalem`, `kerja_kalem` (lewat `lihat.py`/`render.py` di folder proyek).

Dokumen ini pegangan ringkas tiap sesi. Tanda tangan lengkap semua fungsi ada di file detail (lihat ## Detail Files) — buka dengan `muse.read` bila perlu argumen persis.

## HUSH — Blender

### dasar.py (`D`) — scene, bahan, bentuk, cahaya, kamera
Fungsi inti: `lin`, `reset(fps=60, res=(1080,1920), sampel=12)`, `koleksi`, `langit`, `bahan` (lembut; pola None|`bintik|garis|kotak|bintang`), `nyala`/`set_nyala` (bahan menyala), `sinar` (berkas tembus pandang, memudar menjauhi sumber di sisi atas), `datar` (warna rata tanpa cahaya, untuk wajah), `jendela` + `set_malam(k)` (k 0=siang, 1=malam; jendela dan lampu jalan menyala), `kotak`/`silinder`/`bola`/`cakram`/`busur`/`kerucut` (bentuk; `cakram`/`busur` datar di bidang XZ menghadap -Y untuk mata/pipi/senyum), `teks` (3D, menghadap -Y), `kawat`, `lengkung`, `kosong`, `tanpa_bayangan`, `matahari`, `lampu`, `kamera`, `bidik(cam,pos,target,...)`. Argumen `mat` pada bentuk = Material dari `B.cat(...)` atau nama material yang sudah dibuat.

### tokoh.py (`T`) — tokoh balok
Satuan u = 0,28 m. Badan 2u×2u×1u, lengan/kaki 1u×2u×1u menempel rata, kepala hampir kubus (0,44×0,42×0,40) **lebih sempit dari badan**; tinggi ±1,52 m + rambut. `Tokoh(nama,kulit,baju,celana,rambut,gaya_rambut="duri",...)`, lalu `wajah(nama,mulut=None)`, `hidup(t,bicara,kedip)` (panggil setelah `wajah()`), `taruh(x,y,yaw,z)`, `pose(p)`, `jalan(t,laju)`, `lompat(t,...)`, `pegang(ob,sisi,loc,rot)` (benda di **dalam** genggaman), `titik(apa)`, dan `acak(...)` untuk figuran kerumunan. Ekspresi: netral, senyum, senang, tawa, kaget, sedih, marah, sinis, pejam, bicara. Pose bernama (`T.POSE`): diri, santai, hore, hore1, lambai, tunjuk, sodor, pegang, pikir, silang, melayang, pinggang, takut, lesu, duduk. Kunci pose dict: `lenganL/R=(angkat ke depan,buka ke samping)`, `sikuL/R`, `kakiL/R`, `lututL/R`, `badan=(condong,putar)`, `kepala=(angguk,toleh,miring)`, `z`, `gepeng`; `buka` negatif hanya berlaku bila `angkat` ≥ 30. Rambut: duri, gumpal, klimis, bob, kuncir, tipis, topi, kupluk. Busana: kaos, hoodie, jaket, kemeja. Pola kain: bintik, bintang, garis, kotak, kisi, bunga.

### lokasi.py (`L`) — kit lokasi dan properti jalan
`P(o,x,y,z)` tambah koordinat. Bangunan: `tanah`, `jalan` (aspal+garis putus+trotoar), `rumah` (atap limas, muka -Y), `toko` (etalase+neon), `gedung` (bertingkat, siluet orang), `ruang` (dalam, terbuka ke -Y). Alam/luar: `pohon`, `semak`, `palem`, `bukit`, `awan`, `bintang`, `pagar`, `lampu_jalan` (kembalikan bohlam+lampu untuk malam), `tali_lampu`, `bendera`, `burung` (sayap `['L'/'R'].rotation_euler.y`). Properti: `meja_pesta` (kembalikan tinggi meja), `balon`, `kotak_surat`, `tong_sampah`, `bangku`, `hidran`, `pot`, `bunga_rumput`, `rambu`, `zebra`, `panah_jalan`, `lampu_lalin`, `meter_parkir`, `pom_bensin`. Interior/panggung: `loker`, `jam_dinding`, `spanduk`, `papan_tulis`, `meja_kursi`, `jendela_dalam`, `kulkas`, `lemari_dapur`, `pigura`, `tanaman`, `neon`, `pengeras` (kembalikan konus), `meja_dj`, `panggung` (LED+EQ+sorot+laser), `sofa`, `rak_roti`, `rak_piringan`, `drum`, `papan_iklan` (`teks2`=baris kecil kuning).

### kendaraan.py (`KD`) — mobil dan sepeda
`mobil(warna,c,plat)` muka -Y, kembalikan induk; pengemudi duduk di (0, +0.3). `setir(g,mob,t,wajah,toleh,pose,getar)` dudukkan tokoh di mobil, tangan di setir. `sepeda(warna,kursi,c)` muka -Y, kursi ke-i di y=0,18+i×0,8, kembalikan `dict(e,roda,engkol,bel,kursi)`. `tinggi_sadel(g,sp)` kunci pose `z` agar duduk tepat. `kayuh(g,sp,i,t,putaran,...)` duduk+kayuh di kursi ke-i. `gelinding(sp,jarak)` putar roda per meter.

### film.py — daftar shot, kamera, suasana (HUSH)
`ease`, `lerp`, `pegas(k,pantul)` (0→1 sedikit lewat, untuk muncul 'pop'), `CAM(p0,t0,lens,p1,t1,lens1,roll,fokus,f,goyang,busur,hentak,laju)`, `ikut(p,tg,dy)` (kamera ikut benda searah Y). `Film(nama,dur,fps=60,sub=2,akar)`: `fps`=fps akhir, `sub`=sub-frame dirata-rata saat rakit jadi blur gerak halus. Metode: `shot(t0,cam,suasana,atur,nama)`, `siap`, `suasana(nama)`, `terapkan(t)`, `frak(t)` (0..1 sepanjang shot, lengkung sama dengan kamera — pakai agar benda dan kamera bergerak bersama), `jalankan`. Suasana: `siang`, `sore`, `senja`, `malam`, `ruang`, `dalam`, atau dict sendiri. `F.selalu = fn(t,shot)` tiap frame sesudah `atur` untuk gerak latar. `muat(here)` baca hasil `python3 -m mesin.suara susun` → (W,KATA,kt); `kt("kata",ke=1)` = detik mulai kata narator (dikurangi 0,04).

## HUSH — python3

- **rakit.py**: `grade(a,...)` (kontras tegas, pendar tipis, jenuh, sorot hangat, bayangan sejuk), `teks_kata(im,teks,umur,...)` satu kata tengah layar membesar cepat, `rakit(frames_dir,keluar,fps=60,sub=2,kata,audio,ukuran=(1080,1920),...)` (tiap `sub` berkas dirata-rata = blur gerak), `teks_ulang(master,keluar,...)` pasang ulang teks+suara di atas master tanpa render ulang.
- **musik.py**: musik kode semua (tidak ada lagu pihak lain dibundel). `musik(durasi,bpm=140,...)` nada D minor ±140 BPM; `phonk(durasi,bpm=156,drop)` = **musik bawaan HUSH**; `berkas_latar()` lagu pemakai di `musik/` (latar.mp3/.wav/.m4a); `bawaan(...)` = lagu pemakai diulang bila ada, else `phonk()`.
- **suara.py**: `cerita`, `baca`, `tulis`, `ff` (ffmpeg), `durasi` (ffprobe), `siap()` (rapatkan jeda napas, percepat ke tempo gaya kata/detik, tandai waktu tiap kata), `susun()` (potong per bagian, jeda musik tepat di denyut; teriakan di tiap ketukan utama = 2 denyut), `campur(tanpa_musik=False)`.

## KALEM — gambaran

Tokoh KALEM dibuat dengan `boneka.Boneka`, **bukan** `tokoh.py`. Tinggi ±1,74 m (`boneka.SKALA` 1,3); kamera dekat menjauh, tidak memperbesar. Peta set besar: `references/set-kalem.md`.

## KALEM — kalem.py (`KL`) kerangka film

`film.py` proyek hanya berisi set, tokoh, dan shot; semua yang sama ada di `kalem.py`: argumen, waktu dari suara, jadwal shot, tokoh hidup (mulut, kedip, napas), pose, tangan memegang benda, kamera, cahaya kunci/tepi per shot, tampilan KALEM, still, frame antrean bersama, motion blur kamera cepat.

CLI (di dalam Blender):

```
blender -b --factory-startup -P film.py -- --adegan dapur --stills [--kecil] [--shot 3,5] [--hd --res 1440] [--ke DIR]
blender -b --factory-startup -P film.py -- --adegan dapur --frames 0 9999 --hd --res 1440 [--ke DIR]
blender -b --factory-startup -P film.py -- --daftar            # tulis out/shots.json lalu keluar
blender -b --factory-startup -P film.py -- --adegan dapur --periksa   # tubuh menembus meja/konter; akhir LULUS/CEK
```

Kerangka `film.py`:

```
from mesin import kalem as KL, dasar as D, boneka as B, kampung as K, benda as BD, lembut as G
KL.siapkan(__file__)
kata, mulai = KL.kata, KL.mulai
KL.jadwal({"1_lebar_dapur": (0.0, "dapur"), "2_dekat_ibu": (mulai("02_ibu") - 0.06, "dapur"), ...},
          grade={"dapur": "siang", "teras": "biru"})
if KL.ADEGAN == "dapur":
    K.dapur((0, 0, 0), KL.c, KL.ct)
    ibu = KL.Tok(B.Boneka("ibu", ..., coll=KL.ct), "ibu")   # "ibu" = penutur di naskah.json
    def a1(t, lt, k): ...                                    # taruh dan pose semua untuk detik t
    KL.shot("1_lebar_dapur", lambda: KL.kam((0,-2.7,1.5),(0.3,0.1,1.06),lens=28), a1)
KL.jalankan()
```

Aturan keras: fungsi `atur(t,lt,k)` **tidak boleh bergantung pada frame sebelumnya** (frame dirender paralel dari mana saja). t = detik film, lt = detik sejak shot mulai, k = 0..1 sepanjang shot.

Sesudah `siapkan`: `KL.ADEGAN, HD, KECIL, FPS, T_AKHIR, LM, sc, c` (koleksi set), `ct` (koleksi tokoh), `cam, kunci, tepi, JADWAL, TOK`. Fungsi kunci: `siapkan(berkas_film)`, `jadwal(tabel,grade)` (tabel = semua shot semua adegan agar akhir shot benar di proses mana pun; grade per adegan `siang`/`biru`; shot berakhir saat shot berikut mulai), `kata(berkas,w,ke)`/`mulai(berkas)`/`selesai(berkas)`, `hadap(yaw,putar)` (0=-Y, 90=+X, -90=-X, 180=+Y; untuk `dekat()` putar>0 = kamera ke sisi kiri tokoh), `yaw_ke(dari,ke)`, `sembunyi(ob)`, `Tok(b,pen,fase)` (pen=id penutur naskah.json, mulut ikut suara barisnya; narator luar gambar pen=None), `pose(tk,dasar,t,napas,...)` (+napas), `berdiri`, `duduk(tk,alas,...)` (kursi 0,48, bale 0,58), `jalan_pose(t,...)`, `tangan/pusat_tangan(tk,sisi)`, `jepit(tk,atur,lebar)` cari sudut buka lengan untuk benda dua tangan, `pegang_dua`, `di_atas_tangan(ob,tk,sisi,dz=-0,012)`, `lengan_ke_mulut(tk,sisi,...)` (pose biasa tak bisa mengayun lengan terangkat ke dalam; panggil sesudah pose/duduk), `shot(nama,kamera,atur)` (nama wajib ada di `jadwal()`), `kam(p0,t0,lens,p1,t1,lens1,f,fokus,hentak,dekat)`, `dekat(tk,arah,jarak=2,3,lens=57,...)` close-up lensa panjang (wajah utuh tajam, latar kabur), `lampu_dekat(kunci,tepi,...)` (siang dalam rumah (50,70); malam luar (34,90); bidikan lebar pakai kunci×2,2 tepi×1,6), `blur(*nama)` motion blur sungguhan untuk kamera geser cepat >~15px/frame (±5× lebih lama/frame; jangan pakai blur bawaan EEVEE yang memberi tepi berbayang), `terapkan(s,t)`, `jalankan()` (bahan KALEM, anti-kedip, garis, DOF, lalu still/frame/QA sesuai argumen).

## KALEM — boneka.py (`B`) tokoh mainan

`Boneka(nama,kulit,rambut="balok",warna_rambut,tutup,warna_tutup,busana="seragam",baju,celana,sepatu,sarung,tubuh="biasa",kacamata,kumis,papan_nama,lencana,rok,skala,coll,seed,tepi_hijab,pita_peci,panel_peci)`. Rambut: `balok|belah|pendek|panjang|None`. Tutup: `None|hijab|peci|topi`. Busana: `seragam|kaos|kemeja|jaket|singlet(+sarung)|gamis|daster`. Tubuh: `biasa|gendut|kecil`. Nama bagian berawalan `<nama>_` (mis. `kakek_peci`); nama tokoh unik dan tidak boleh jadi awalan nama benda set. Metode: `taruh(x,y,yaw,z)`, `pose(p)` (pakai `KL.pose` agar ada napas), `duduk(alas=0,48,p="duduk")`, `wajah(nama,mulut)` (otomatis via `KL.Tok`), `titik("wajah"|"dada"|"kaki")`; rig `tangan["L"/"R"], lengan, siku, kepala, root`. Ekspresi `EXPR`: netral, senyum, senang, tawa, kaget, bingung, sedih, marah, sinis, ngantuk, pejam, bicara, gugup — atau dict sendiri (mata/alis/mulut/keringat). `POSE`: diri, santai, sodor, pegang, pegang1, tunjuk, pinggang, silang, pikir, kaget, lambai, duduk, lesu. Bahan/bentuk: `cat(nama,warna,...)` bahan "dicat tangan" (belang lembut + AO lekukan; pola `kotak|tartan|ubin|garis`), `bongkah(...)` kotak membulat bersegi lembut (atas/bawah meruncing, `gembung`, `kerut` kain bertumpuk), `prisma(...)` poligon (x,z) ditebalkan ke +Y.

## KALEM — kampung.py (`K`) set rumah/kampung

Satuan meter; `o`=asal set, `c`=koleksi set, `ct`=koleksi tokoh. Tiap set besar mengatur letaknya sendiri; ubah warna dengan membuat bahan bernama sama lebih dulu (mis. `B.cat("dinding_dapur","#a3bfae")` sebelum `K.dapur`). Set besar: `kantin` (kembalikan `dict(konter_x,figuran,meja)`), `dapur` (kembalikan `dict(kompor,meja)`), `gang` (kembalikan `dict(tengah)`), `ronda` (kembalikan `dict(pos)`), `rumah_gang`. Detail: `arah`, `dinding_sekolah`, `jendela_nako` (bilah tidak menahan matahari), `papan_tulisan`, `papan_menu`, `jam_dinding`, `rak_dinding`, `etalase`, `konter`, `meja_panjang`, `piring`, `gelas`, `buku`, `figuran`, `renceng`, `kipas_dinding`, `poster`, `krat`, `kursi_plastik`, `tabung_gas`, `kompor`, `rak_piring`, `tudung_saji`, `lampu_gantung`, `kalender`, `tiang_listrik`, `pohon_bulat`, `genangan`, `payung` (pivot di genggaman), `motor`, `pos_ronda`, `lampu_jalan_kampung`, `jendela_nyala`. Peta set: `references/set-kalem.md`.

## KALEM — benda.py (`BD`), lembut.py (`G`), teks_kalem.py

- **benda**: piring Ø25cm — `piring`, `piring_ceplok`, `piring_tempe`, `piring_nasi`, `piring_dadar`; `dadar(r,induk,loc)`, `telur` (Ø berdiri), `rak_telur` (3×4, kembalikan empty+lubang+lebih; atur dengan `isi_rak(lubang,lebih,n,n_lebih)`), `cangkir` enamel berlubang + `isi_cangkir` (sembunyikan untuk kosong), `wajan` (asal dasar tengah, gagang +X), `mangkuk` berlubang Ø15cm, `buku` tertutup rebah, `ponsel` rebah layar ke atas.
- **lembut (`G`)**: `kabut` (berkas matahari dari jendela tampak), `hujan(o,ukuran,jumlah=1500,...)` satu mesh tanpa bayangan, `hindari=[((x,y),r)]` kosongkan ruang depan kamera close-up, `ukur(a)` angka tampilan, `kualitas_hd(sc)` setelan EEVEE HD Blender 5.x (render 1440×2560 diperkecil ke 1080×1920 saat rakit), `garis_kalem` — garis **hanya di tokoh**, cokelat tipis; close-up hanya garis tokoh fokus (garis Freestyle tidak ikut kabur DOF), `pilih_garis`, `bahan_kalem` (kulit subsurface hangat, baju kusam), `dof_kalem`, `detail_set` (mikro bahan set saja, tokoh tak disentuh; skala 55 ≈ butir ±2cm), `grade_sinema`, `cari_impit`/`rapikan_impit` (pasangan sisi sebidang = berkedip di depth buffer; geser objek lebih kecil 1,5mm searah normal).
- **teks_kalem** (dipakai rakit_kalem): `caption(im,teks,umur,warna,penutur,y=0,715)` 1–3 kata besar; warna penutur: putih, kuning, hijau, emas, ungu, pink, oranye, biru, tosca. `judul` kartu shot pertama. `merek(im,logo,alfa)` tanda kanal kiri atas (milik pembeli; jangan pakai logo kanal lain). `latar_bersambung(im)` gambar terakhir digelapkan/dikaburkan/ditarik biru tua. `bersambung(im,bagian,umur,logo,masuk)` kartu penutup BERSAMBUNG...

## KALEM — python3

- **dialog.py** (`python3 -m mesin.dialog [--cek]`): satu rekaman per baris → `suara/linimasa.json` + `suara/vo.wav`. Masukan: `naskah.json` (baris, penutur, jeda — lihat `references/gaya-kalem.md`) dan `suara/baris/<berkas>.mp3|.wav|.m4a`. Waktu kata dari whisper-cli (cache `suara/waktu/<berkas>.json` + sidik rekaman; ganti rekaman = ukur ulang sendiri); tanpa whisper diperkirakan dari suku kata (mulut/potongan tetap pas, caption bisa meleset). `linimasa.json`: fps, akhir_suara, baris[{berkas,penutur,teks,mulai,selesai,kata[(a,b,kata)],frame0,kuat}], caption[{mulai,selesai,teks,warna,penutur}] (ejaan naskah). `waktu(L,ref)`: angka detik, `"akhir"` (akhir suara+0,40; BERSAMBUNG mulai di sini), `"02_ibu"`, `"02_ibu@telur"`, `"02_ibu@telur#2"`, geser `+0.2`/`-0.35`.
- **musik_kalem.py** (`python3 -m mesin.musik_kalem`): semua bunyi dibuat kode → `suara/musik.wav`, `campur.wav`, `tanpa_musik.wav`. Diatur di `naskah.json` `"musik": {"bagian":[{"dari":...,"suasana":...}], "aksen":[{"bunyi":...,"di":...}]}` (rujukan waktu seperti `waktu()`). Suasana: `jenaka` (pizzicato oom-pah+marimba F mayor), `malam` (dengung+jangkrik, santai bukan seram), `tegang` (balok kayu+detak; aksen `ungkap` di dalamnya = desir naik+hantaman+tremolo), `hangat` (pad+glockenspiel; siang hari `"jangkrik": false`), `sedih` (pad minor pelan), `sepi` (hanya dengung). Aksen: sengat, ting, boing, kilau, desir, ungkap (hantaman **tepat** di kata), hantam, wahwah. Kartu BERSAMBUNG selalu dun-dun-DUN. Musik tidak pernah sunyi; di bawah suara diredam ±6 dB. Lagu sendiri berlisensi: taruh `musik/latar.mp3`.
- **rakit_kalem.py** (`python3 -m mesin.rakit_kalem`): frame → grade sinema (1080×1920, satu pencocokan terang per shot, tidak berkedip) → judul/caption per penutur/tanda kanal → BERSAMBUNG → MP4+musik dan tanpa musik. Mode: default (butuh `out/frames` lengkap + `campur.wav`/`tanpa_musik.wav`), `--teks-saja` (di atas `out/master.mp4` tanpa Blender), `--pratinjau` (dari `out/pratinjau` → `hasil/<nama>-PRATINJAU.mp4`), `lembar` (still ber-grade `lembar_0.jpg` 25% shot, `lembar_1.jpg` 80%). Hasil: `hasil/<nama>.mp4`, `hasil/<nama>-TANPA-MUSIK.mp4`, `out/master.mp4` (ber-grade, tanpa teks/suara).
- **kerja_kalem.py** via proyek: `python3 lihat.py [--hd] [--shot 3,5] [--adegan dapur]` still 2/shot + lembar di `out/stills/`; `python3 render.py [--proses 4] [--res 1440] [--dari --sampai] [--tanpa-rakit]` semua frame antrean bersama lalu musik+rakit; `python3 render.py --pratinjau` seluruh film 540×960 tanpa motion blur diperbesar ke 1080×1920 (±7 menit untuk 45 dtk) untuk cek waktu/gerak/suara sebelum HD.

## Detail Files

- `mesin-detail-hush-blender.md` — tanda tangan lengkap `dasar`, `tokoh`, `lokasi`, `kendaraan`, `film` (HUSH/Blender). Buka dengan `muse.read` bila perlu argumen persis fungsi HUSH di Blender.
- `mesin-detail-hush-python.md` — tanda tangan lengkap `rakit`, `musik`, `suara` (HUSH/python3). Buka bila perlu argumen persis rakit/musik/suara HUSH.
- `mesin-detail-kalem-kerangka.md` — tanda tangan lengkap `kalem`, `boneka` (KALEM/Blender). Buka bila perlu argumen persis kerangka film/tokoh KALEM.
- `mesin-detail-kalem-set.md` — tanda tangan lengkap `kampung`, `benda`, `lembut`, `teks_kalem` (KALEM/Blender). Buka bila perlu argumen persis set/benda/tampilan KALEM.
- `mesin-detail-kalem-python.md` — detail lengkap `dialog`, `musik_kalem`, `rakit_kalem`, `kerja_kalem` (KALEM/python3). Buka bila perlu skema JSON/CLI persis alur suara KALEM.
- `set-kalem.md` — peta letak isi set besar KALEM (`kantin`, `dapur`, `gang`, `ronda`). Buka saat menata set KALEM.
- `gaya-hush.md`, `gaya-kalem.md` — aturan gaya dan naskah masing-masing gaya. Buka saat menulis naskah/shot gaya terkait.
