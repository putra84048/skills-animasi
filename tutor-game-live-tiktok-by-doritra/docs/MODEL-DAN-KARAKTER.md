# Model, Karakter, dan Ruang Autentik

## Stack visual
Halaman web Link source LIVE Studio 1080×1920 portrait. 3D block
Three.js: semua dari BoxGeometry, CylinderGeometry, TorusGeometry,
PlaneGeometry + tekstur canvas (sablon kaos, papan nama, peta rute,
stiker larangan). Tanpa file model eksternal, jadi Muse bisa
membangun dan merevisi semuanya dari kode.

Target rasa: **CUBETOWN/Roblox** — karakter rounded chunky, kepala
dan wajah besar, ekspresi terbaca dari jauh, warna saturated, cahaya
lembut (hemisphere + directional dengan bayangan lunak), UI bold.
Bukan 3D detail realistis: sumber bug menempel/tembus/kaki tak sinkron.

## Karakter: beda harus terlihat dari jauh
Keluhan nyata yang harus dihindari: "semua karakter sama, badan,
wajah, mata, mulut, ekspresi sama, pakaian polos." Variasi parameter
kecil tidak terasa. Pakai arketipe ekstrem yang tidak berulang dalam
satu ruangan:

- **12 tipe badan:** kurus, gemuk, buncit, berotot, mungil, jangkung,
  anak, lansia bungkuk, ibu, atlet, tegap, standar. Lebar bahu,
  perut, lengan, kaki, ukuran kepala beda nyata.
- **18 arketipe wajah:** bulat ceria, panjang serius, kotak tegas,
  tirus sayu, melotot, sipit, pipi tembem, jidat lebar, hidung
  besar, bibir tebal, alis galak, mata ngantuk, dagu lancip, senyum
  gigi, cemberut, mungil boneka, mata dekat, mata jauh. Bentuk
  kepala, jarak/ukuran mata, alis, hidung, mulut, rahang/dagu, warna
  kulit, dan ekspresi dasar beda jauh dan **bertahan saat netral**,
  bukan semua kembali ke senyum yang sama.
- Detail wajah: mata (sipit/sayu/melotot/almond/titik/softlens),
  alis (tebal/tipis/melengkung/nyambung), hidung, mulut (senyum/
  datar/kucing/bibir lipstik/tonggos/behel/ompong), kumis/jenggot,
  freckles, tahi lalat, kantung mata, keriput, anting, kacamata
  beberapa gaya, puluhan gaya rambut terpisah gender.
- **Outfit katalog besar (100+):** kaos meme ("JANGAN TANYA KAPAN
  NIKAH", "ANAK KOS BULAN TUA"), kaos kampanye/politik lucu, kaos
  band metal, streetwear, batik, flanel, hoodie, varsity, tie-dye,
  dan seragam yang langsung dikenali: TNI, polisi, satpam, ASN,
  dokter+stetoskop, perawat, koki, barista, kasir, damkar, petani
  caping, ojol, kurir, santri, pramuka, pilot, kondektur, jersey,
  wisudawan, pengantin, badut, cosplayer. Sablon teks digambar di
  tekstur canvas, pastikan tidak terbalik (cek screenshot close-up).
- Gender karakter mengikuti gender voice yang akan membacakannya.
- Animasi hidup: napas (skala torso), goyang ruangan, kedip, gestur
  tangan, kepala menoleh, mulut bergerak saat bicara. Pivot lengan
  di bahu supaya bisa lambai/gampar. Gerak halus, bukan kaku.
- Ruangan awal sengaja memamerkan variasi (seragam/meme/band/
  streetwear di kursi-kursi pertama) supaya penonton langsung
  melihat dunianya beragam.

Contoh kode: `contoh-kode/karakter-cubetown.js`.

## Ruang autentik dari foto asli
Tempat yang dikenali penonton Indonesia adalah separuh daya tarik.
Minta foto/video asli dari user (gerbong KRL, warung, pos ronda,
terminal), lalu ambil penanda autentiknya persis:

Contoh gerbong KRL dari foto asli: bangku memanjang berhadapan motif
hijau/merah/biru, lantai cokelat polos, pegangan gantung segitiga
dan ring, tiang stainless, rak bagasi, duct AC dan neon plafon,
pintu geser stainless, partisi frosted, stiker larangan dan iklan,
peta rute, LCD tujuan, security rompi kuning. Jendela: latar
bergerak saat jalan, berhenti + pintu terbuka + bel saat di stasiun,
pengumuman "sesaat lagi tiba" jauh sebelum berhenti.

Aturan referensi:
- Pakai foto/video/screenshot/audio **asli user**. Jangan substitusi
  gambar generate untuk referensi visual atau suara tempat.
- Suara tempat asli (bel stasiun dll) dipakai apa adanya; versi
  sintetis yang tidak mirip akan ditolak telinga user.
- Kamera pembicara dari **depan** karakter, wajah terlihat, kartu
  komentar tidak menutupi wajah. Shot lebar terjadwal tiap beberapa
  vonis/komentar supaya dunia terasa hidup.
- Ruang spesial (ruang masinis, dapur, pos jaga) harus benar-benar
  dirender dan dibuktikan screenshot frame-nya. Mengklaim ruang
  spesial selesai tanpa frame adalah kesalahan yang sudah terjadi;
  statusnya CEK sampai frame terlihat.

## UI panggung
- Safe area TikTok: counter kecil ringkas (pill) di area aman,
  tidak ketimpa UI TikTok, tidak menutup nama tempat.
- Kartu komentar/vonis: foto profil, nama, isi, hasil + stempel.
  Stempel di kartu, bukan stempel raksasa melayang.
- Tanpa daftar gift, label AI/SIMULASI, feed komentar, placeholder
  `?`/`Q`, atau jargon operator di panggung.
- Banner gift: nama pemberi + efek, terbaca, beberapa detik,
  antrean banner dibatasi (cap) supaya tidak menumpuk.
- Antrean terlihat bernama di dunia 3D (cap 12 + "+N"), bukan angka
  mentah proyeksi server.

## Larangan visual
- Jangan bangun ulang prototype yang disetujui jadi 2D datar/kosong
  saat produksi. Prototype adalah basis; screenshot berdampingan
  prototype vs staging wajib sebelum klaim setara.
- Jangan karakter seragam, pakaian polos semua, ruangan kosong,
  kamera terkunci, warga bengong, teleport tanpa jalan masuk.
