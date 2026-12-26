# STYLE: Kartun Cerita Aneh 3D (`fakta`)

## Ciri gaya
- Dunia 3D universal yang dibangun kode: lobi kantor, bandara, lab, apartemen, minimarket, pabrik, jalan kota;
  kayu, marmer, kaca, baja, papan nama bertulisan, barang modern. Cahaya nyata (matahari/lampu) dengan bayangan, kabut jauh,
  kedalaman ruang (latar sedikit kabur), grade warna hangat dan jenuh.
- Tokoh 2D kartun kepala bulat besar, badan kacang, tangan-kaki mi (siku/lutut menekuk), garis tinta tebal
  cokelat-ungu tua, tanpa hidung, alis tebal yang berakting. Berdiri di set sebagai kartu yang selalu menghadap
  kamera, diterangi cahaya set, punya bayangan kontak.
- Kostum UNIVERSAL langsung terbaca perannya dari jauh (maling belang + topeng, petugas keamanan berseragam, pilot
  topi pet + jas, koki topi tinggi, ilmuwan jas lab, montir topi pet merah). Tanpa atribut yang terlalu lokal:
  tidak ada kerudung/hijab, peci, sarung, blangkon, caping, mahkota daerah.
- Cerita fakta nyata yang universal: orang + akal/keanehan + masalah/lawan + twist alasan. Lokasi berpindah
  4-6 kali, cahaya seimbang beda tiap lokasi (siang netral, interior hangat terkendali, neon sejuk, malam biru).
- Close-up makro benda kunci dan potongan mekanisme (benda 2D besar di atas latar 3D yang dikaburkan + redup).
- Teks 1-2 kata besar, putih, garis hitam tebal, tanpa kotak, di tengah agak bawah (y ~1170), kata aktif kuning.

## Palet dan tipografi
| Peran | Warna | Catatan |
|---|---|---|
| Tinta (garis tokoh, teks) | `#14110F` / `#1E1412` | `INK` |
| Kata kunci / tanda ? | `#FFD21F` | `KUNING` |
| Merah aksen (✗, stempel) | `#FF3B2F` | `MERAH` |
| Kulit | `#F2D6BE` `#E6C3A3` `#D3AA88` `#BC8F6C` `#9C7052` `#7B5540` | `KULIT[0..5]`, beragam |
| Baju | biru `#2E9BD6`, oranye `#EF8B2C`, hijau `#6BAA75`, ungu `#7D5BA6`, pink `#E8679A`, teal `#2FA39A` | `BAJU` |
| Tembok | krem `#F0D28E`, mint `#8CC7B0`, salem `#E89A7C`, biru muda `#9EC4E2` | per set |
| Senja (maks. 1 shot) | langit `#2E4C9E`→`#F08A5A`, matahari `#FFC490`, gain 1,12 | `CAHAYA.SENJA` |
| Kantor siang | jendela `#FFF6EA`, isi `#FFF4E6`, langit `#C8D8F0` | `CAHAYA.KANTOR` |
| Lift / neon | `#F4F6FF` | `CAHAYA.LIFT` |
| Malam | langit `#060A2E`→`#1A2A7A`, lampu `#FFC792`, jendela `#FFC27E` | `CAHAYA.MALAM` |

Huruf: Plus Jakarta Sans 800 (`font` di `kit/gaya.ts`) untuk semua teks layar. Papan nama di set: Arial Black.

## Tokoh
- Kanvas 512x640, lantai y 620, tinggi 1,62 m (anak: `height` 1,2). Pose = `PolosPose` (tangan, kaki, condong,
  lengkung tulang punggung, jongkok, squash, toleh, tampak belakang, angkat kaki, duduk).
- Gerak: on twos (`t2`), antisipasi kecil → aksi → lewat sedikit (`"pantul"`), napas/kedip/boil otomatis
  (`hidup`, sudah di `tokoh()`). Jalan: `jalan(t2, langkah)` + geser `at` per waktu.
- Wajah per momen: `WAJAH.kaget` (wide + scream), `kagum` (wide + o), `smug`, `yakin`, `bingung` (+ "?" kuning),
  `gugup` (keringat), `tegas`, `senang`, `tertawa`. Tidak ada wajah sedih/murung.
- Benda di tangan `holds`: phone, karcis, sandal, kunciInggris, peluit, kaleng, uang, mug, key(s), bat, suitcase,
  belanjaan, pel, paket, kopi, keripik (gembung), keripikKempis (diremas), keripikBuka (sobek).
- Topeng (`mask`): pita hitam dengan lubang mata putih; pupil, kelopak, dan alis tetap berakting.
- Cermin: salinan tokoh di balik bidang cermin (`pantul`), wajah/punggung ditukar, + kaca kebiruan berkilau (`KacaCermin`).
- Kerumunan 10-15 orang: tiap orang kostum, benda, dan cara kesal berbeda (ketuk kaki, lihat jam, menguap, menengadah).

## Set dan cahaya
Semua set universal dan dibangun baru untuk gaya ini. Set yang terlalu lokal (warung, jalan kampung, kampung, kebun,
pasar, gang, bengkel, keraton) sengaja tidak ada di kit dan jangan ditambahkan. **Cerita baru yang butuh lokasi baru = set baru dari nol.**

| Set | Isi | Cahaya yang cocok |
|---|---|---|
| `lobi`, `lobiCermin` | lobi kantor kaya: lantai marmer catur, panel walnut + hijau tua + lis emas, plafon kayu, lampu gantung, jam besar, direktori, lukisan, sofa, resepsionis, tanaman; `lobiCermin` + cermin dengan ruang pantulan | LOBI |
| `ruangBos` | ruang direktur: jendela kota lebar, meja kayu, rak buku, lampu meja | KANTOR (+ isi hangat, `lit: { lampu: 1 }`) |
| `dalamLift` | dalam lift: panel baja, cermin, tombol, pegangan | LIFT |
| `kota` | trotoar depan menara kaca "ARUNA TOWER", menara lain, jalan, lampu jalan, pohon | SIANG, MALAM + `JENDELA_KOTA` |
| `porosLift` | potongan bangunan 4 lantai: poros, kabin, kabel, katrol, mesin, bandul | SIANG |
| `minimarket` | swalayan kecil: etalase kaca ke jalan, 2 gondola penuh bungkus snack, kulkas minuman berpintu kaca, dinding snack, kasir merah, pita merah-kuning, lampu tabung | MINIMARKET |
| `pabrik` | pabrik snack: jendela tinggi, rangka atap baja, lampu gantung industri, lantai epoksi bergaris kuning, ban berjalan, mesin pengemas + nosel gas, tabung N2, penggoreng + gunung keripik, palet kardus, meja mandor | PABRIK |
| `bandara` | ruang tunggu keberangkatan: kaca tirai 5 m ke apron + pesawat, plafon bilah kayu, granit abu + garis arah teal/koral, papan jadwal gantung, konter check-in, kursi tunggu, pilar, koper | BANDARA |
| `lab` | laboratorium modern: dinding putih + mint, jendela kampus, lemari asam, papan kaca molekul, rak gelas warna, meja pulau epoksi + mikroskop + monitor, freezer -80, kursi koral | LAB |
| `apartemen`, `apartemenMalam` | dapur terbuka apartemen lantai tinggi: kaca kota dari lantai sampai plafon (malam: jendela kota menyala), deret dapur biru petrol + marmer, bak cuci (x 2.3), kompor tanam + tudung baja, kulkas baja, pulau putih + kursi bar + 2 lampu gantung, meja makan kayu + lampu, sofa abu, rak terbuka | APARTEMEN / APARTEMEN_MALAM |
| `jalanKota` | jalan raya kota modern lurus ke cakrawala: 3 lajur + garis putus, zebra cross, median bertanaman, trotoar lebar (x -1.1..-4.7), halte kaca, lampu jalan, lampu lalu lintas, deret gedung kaca, menara jauh | SIANG, MALAM + `LAMPU_JALAN` |

Set baru: salin set yang paling mirip (`kit/set/minimarket.ts`, `lab.ts`, `apartemen.ts` ruangan; `kota.ts`,
`jalanKota.ts` luar ruang kota; `kota.ts` juga potongan bangunan), ganti ROOM, bukaan dan isi `build`. Barang pengisi
universal dari `kit/set/rakit.ts` (tumpukan, keranjang, peti, ember, pot, ban, lampuGantung, bungkus, kardus, palet,
tabung gas, konveyor) dan `kit/mesin/rich/parts.ts` (shellWalls, floor, opening, skyCard, groundPlane, roadStrip,
leafyTree, horizonRing...). Hindari bagian yang terasa kampung (houseFront genteng, utilityPole kabel kusut, sack).
Papan nama: lukis atlas `atlas(kol, baris, [papanTulisan("NAMA", {...}), posterIklan(...)])` sebagai
`paint.decal1` + `decalSize`, lalu `k.papan("decal1", [kol, baris], [kol, baris], pusat, [lebar, tinggi], yaw)`.
Rotasi miring + yaw: `eul(yaw, x, z)`. Daftarkan di `kit/set/index.ts` (SET + CAHAYA) dan `LIHAT` (stories/lihat-set.tsx).

## Pemeran (`PERAN` di kit/pose.ts, semua universal)
kantor: `pegawai`, `pegawaiJas`, `pegawaiWanita`, `pegawaiWanita2`, `bos`, `bosWanita`, `petugasKeamanan`,
`petugasGedung`, `petugasKebersihan` · pabrik/teknik: `insinyur`, `pekerjaPabrik`, `montir` · toko/jalan: `kurir`,
`kasir`, `pembeli`, `pembeli2`, `ibu`, `pensiunan`, `petugasParkir`, `polisi` (biru tua netral) · lab/kampus/RS/dapur:
`ilmuwan`, `ilmuwanWanita`, `dokter`, `koki`, `mahasiswa`, `mahasiswi`, `pelajar` · bandara: `pilot`, `pramugari`,
`petugasBandara`, `penumpang` · lawan: `pencuri`, `pencuri2`. Kostum (`Look`): jas (putih = jas lab/dokter), dasi,
seragam, rompi, belang, celemek, jenggot, topi `pet`/`helm`/`koki`, hat beanie/police, mask, glasses. Tidak ada
opsi kerudung/peci/sarung/blangkon/caping/mahkota lagi; jangan menambahkannya kembali.

## Batas terang (wajib dicek tiap lokasi)
- Kaca/jendela ke luar tidak boleh putih terbakar: gedung, langit biru, pesawat di balik kaca harus terbaca berwarna.
  Dalam ruangan pakai `skyCard` 0,5-0,75 dengan `gain` 1,3-1,5 (skyCard x gain <= ~1,2), `sky` (matahari masuk) 2,4-3,4.
- Lantai/dinding tidak pucat: `fill` <= 1,2, `hemi` <= 2, `skyFill` <= 1,4, `toe` 0,007-0,008 (kontras),
  `sat` 1,22-1,28, `vignette` 0,14-0,2, `bloomThreshold` >= 2,4 (bloom hanya untuk lampu). Lantai terang pakai warna
  dasar menengah (granit/terrazzo #A8-#D0), bukan putih.
- Tokoh tetap terbaca: jaga `figAmbient` 1,2-1,3 di preset siang dalam, 0,75-0,85 di lampu malam/lift.
- Ukur: still `LihatSet` tiap lokasi (sudut yang melihat jendela), persentase piksel luma > 245 di luar caption < 2%.
  Angka: `ffmpeg -i still.png -vf "format=gray,lut=y='if(gt(val\,245)\,255\,0)',signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=-" -f null -`
  lalu YAVG / 255 x 100 = persen piksel terbakar. Bandingkan still sebelum/sesudah berdampingan bila mengubah preset.
- Preset yang sudah mengikuti batas ini: KANTOR, LOBI, MINIMARKET, PABRIK, BANDARA, LAB, APARTEMEN, APARTEMEN_MALAM, LIFT, SIANG.
  Preset baru diturunkan dari KANTOR (dalam ruang siang) atau SIANG/MALAM (luar), jangan dari DAY_WINDOWS mentah.

## Kamera dan potongan
- Kamera selalu bergerak: tiap shot 2 kunci (dorong masuk, geser, mengitari), goyang tangan halus otomatis.
- Punch-in 1,15x bergantian pada kata (otomatis di `Film`), `punch: false` untuk makro/mekanisme/hook cepat.
- Hook: frame 0 = tindakan aneh sedang terjadi; 3-4 sudut dalam 4 dtk lewat gerak kamera besar yang dieasing
  (crane turun, sudut lantai, sapuan samping, dorong ke benda kunci). Sesudahnya gambar baru tiap frasa (±1,2-2,5 dtk).
- Tempo narasi 2,5-2,8 kata/dtk; tiap shot ada aksi kecil di latar (orang lewat, mengepel, uap, kertas jatuh).
- Framing default medium-wide: badan utuh + set terlihat, tokoh ±25-45% tinggi layar (satu orang 3,5-4,5 m,
  dua orang/kerumunan 4,5-6 m serong). Close-up wajah 1,5-2 m hanya 2-3 kali per video untuk reaksi kunci.
  Kerumunan dan cermin dibingkai sebagai adegan, bukan wajah besar. Punch-in tidak boleh memotong kepala.

## Tekstur
Semua dari kode: plester bernoda, kayu berserat, tegel, genteng, aspal (kit/mesin/rich/textures.ts), garis tinta
antarbagian (LINE.seam/ridge/hero), tepi aus, noda kontak di lantai, kabut jarak jauh, bloom halus, vignette.

## Larangan
- Jangan ruangan putih-abu bercahaya rata; jangan satu lokasi dari awal sampai akhir.
- Jangan senja di banyak shot; jangan wajah/tembok terbakar oranye atau putih (cek still).
- Jangan teks panjang di kotak/pil; jangan subtitle kalimat penuh.
- Jangan kepala kuning, jangan tokoh tanpa kostum peran kalau perannya penting.
- Jangan atribut terlalu lokal (kerudung/hijab, peci, sarung, blangkon, caping, mahkota daerah) dan jangan set
  kampung/pasar/keraton: kostum universal, set dibuat baru untuk cerita baru.
- Jangan anggota badan dobel/tembus, jangan kaki melayang/tenggelam.
- Jangan nama/merek asli, jangan logo kreator lain, jangan `Math.random()`.
- Jangan Blender/plate pra-render: semua set dari kode.

## Cocok / kurang cocok (jujur)
- Cocok: fakta nyata tentang kebiasaan/benda sehari-hari yang diceritakan lewat orang ("kenapa lift ada cermin"),
  akal-akalan cerdik, psikologi sehari-hari, fakta benda modern (pesawat, lab, dapur); cerita dengan twist "ternyata alasannya...".
- Kurang cocok: fakta sains abstrak tanpa tokoh (pakai gaya kosmik/infografis), produk/iklan dengan foto,
  adegan aksi cepat yang butuh tokoh berinteraksi fisik rumit (berpelukan, bergulat) karena tokoh adalah kartu
  datar; kendaraan bergerak hanya sebagai kartu lukisan (`drawTrukDepan`/`drawTruk`), bukan model 3D; ruangan yang tidak ada di kit perlu set baru (±150-300 baris).

## Peta file
- `kit/gaya.ts` palet + font · `kit/pose.ts` POSE/WAJAH/GAYA/jalan/orang/PERAN · `kit/tokoh/Polos.tsx` rig + kostum
- `kit/adegan.tsx` adegan/tokoh/kam · `kit/gerak.ts` waktu, kunci, kamera, titik layar · `kit/Panggung.tsx` set + tokoh + kartu
- `kit/film.tsx` rangkai shot + punch-in · `kit/teks.tsx` Caption, Judul, Tanda, Stempel, Label
- `kit/benda.tsx` Flat (makro 2D) + lukisan benda · `kit/set/*` set, cahaya, rakit · `kit/mesin/*` mesin 3D (jangan diubah kecuali perlu)
- `kit/teks.tsx` juga `Pita` (label infografis) + `Redup` (latar redup untuk makro) · `kit/set/minimarket.ts`, `pabrik.ts`, `bandara.ts`, `lab.ts`, `apartemen.ts`, `jalanKota.ts`
- `stories/keripik-angin.tsx` + `keripik-angin-kata.json` komposisi `Keripik` ·
- `stories/lift-cermin.tsx` + `lift-cermin-kata.json` Contoh · `stories/uji-jendela.tsx` Uji (bandara, ±19 dtk) · `stories/sampul.tsx` Sampul · `stories/lihat-set.tsx`, `lihat-tokoh.tsx` alat periksa
