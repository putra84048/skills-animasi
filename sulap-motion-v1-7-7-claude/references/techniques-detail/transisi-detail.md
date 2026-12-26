# Detail: object wipe dan menu transisi

Pasangan `techniques.md` §4. Urutan prioritas dan larangannya ada di dokumen utama; file ini hanya resep object wipe dan menu lengkapnya.

## Resep object wipe

Ornamen (bintang/bentuk brand) menyapu DEKAT lensa dan menutup frame tepat di titik cut; adegan berganti di baliknya. Posisi z ≈ (camZ - 3), skala dunia ~2× tinggi-frame-pada-jarak-itu, lintasan diagonal `power1.inOut` sekitar 1 detik, puncak skala tepat di cut, arah bergantian setiap kali dipakai. Waspadai tween lama yang masih menulis properti ornamen yang sama — itu mematikan wipe (cek tumpang tindih waktunya).

## Menu transisi

| # | Transisi | Caranya | Nuansa |
|---|---|---|---|
| 1 | Push-through 3D | `camThrough` + lapisan dengan `translateZ` berbeda (perspective 1400px) sehingga lapisan depan lewat lebih cepat | menyelam ke dalam dunia |
| 2 | Kartu/objek berputar masuk (`rotateY` −35° → 0, `perspective`) | objek berikutnya datang dari kedalaman sambil berputar, yang lama pergi dengan arah sebaliknya | premium, terasa nyata |
| 3 | Objek bervolume melintasi lensa | logo ekstrusi/kartu kaca/tile 3D (bukan persegi datar) membesar 1 → 2,5×, blur berarah, frame tertutup sesaat | sinematik |
| 4 | Sapuan cahaya (light leak / bloom through) | cahaya menutupi 40–60 % frame di titik cut, bukan 100 % | lembut |
| 5 | Mask reveal lewat bentuk brand | adegan baru terlihat melalui lubang berbentuk logo/huruf yang membesar (`clip-path`/`mask`) | brand kuat |
| 6 | Whip dengan blur berarah | dunia bergeser 120–200 px + blur 18 px, 0,3 dtk, ke arah yang bergantian | energik |
| 7 | Rack focus / kedalaman | adegan lama diblur & diperkecil ke belakang, adegan baru tajam dari depan | naratif |
| 8 | Koreografi beririsan tanpa cut | elemen lama keluar cepat sementara elemen baru sudah masuk; kamera terus bernapas | mengalir |
| 9 | Ganti latar di balik #1–#5 | pergantian gelap↔terang/blok warna terjadi saat frame tertutup | segmen baru |

Transisi tanpa cut yang dibawa objek (benda dari adegan baru menjadi wipe, keluar dari layar, match cut bentuk + ganti gaya render, tarik mundur menyingkap tujuan, tangan penjemput, menembus simbol, parade yang mendorong, putaran tipis → kartu warna membuka, halaman naik bertumpuk, titik yang tumbuh, wadah mekar/menyusut, hasil yang menjauh menjadi kalimat, zoom ke potongan UI, meredup lalu berganti, hapus-ketik) tercantum di `opener-konsep.md` → "Menu transisi yang dibawa benda".
