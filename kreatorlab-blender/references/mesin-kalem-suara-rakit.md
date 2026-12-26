# mesin-kalem-suara-rakit

Detail KALEM: `teks_kalem.py`, `dialog.py`, `musik_kalem.py`, `rakit_kalem.py`, `kerja_kalem.py` (`lihat.py`/`render.py`). Buka untuk caption, dialog per baris, musik suasana, rakit, dan render paralel KALEM.

## teks_kalem.py · caption, judul, tanda kanal, kartu BERSAMBUNG (dipakai rakit_kalem)

Warna penutur: putih, kuning, hijau, emas, ungu, pink, oranye, biru, tosca.

- `caption(im, teks, umur=1.0, warna="putih", penutur=None, y=0.715)`  
  caption 1-3 kata, huruf besar, di ~71% tinggi layar. penutur = nama tokoh (pil di atas, warna sama).
- `judul(im, baris1, baris2, umur=1.0, y=0.335)`  
  kartu judul shot pertama: dua baris rata tengah, baris 1 putih, baris 2 kuning.
- `merek(im, logo, alfa=0.9)`  
  tanda kanal kecil di kiri atas: bagian 1 putih, bagian 2 emas (milik pembeli; jangan pakai logo kanal lain).
- `latar_bersambung(im)`  
  gambar terakhir digelapkan, dikaburkan, dan ditarik ke biru tua keabuan (acuan kartu penutup).
- `bersambung(im, bagian="", umur=1.0, logo=None, masuk=0.45)`  
  kartu penutup: latar = gambar terakhir digelapkan (memudar masuk selama `masuk` detik), BERSAMBUNG... kuning besar, 'Bagian 2: <judul>' putih kecil di bawahnya, tanda kanal kecil di bawah.

## dialog.py · suara per baris → linimasa (python3 -m mesin.dialog)

Suara dialog gaya KALEM: satu rekaman per baris naskah (narator dan tiap tokoh), disusun jadi satu linimasa.

  python3 -m mesin.dialog            ->  suara/linimasa.json + suara/vo.wav
  python3 -m mesin.dialog --cek      ->  juga tabel waktu tiap kata (cari kata yang meleset, betulkan lewat "koreksi")

Masukan (di folder proyek):
  naskah.json                 baris dialog, penutur, jeda (lihat references/gaya-kalem.md)
  suara/baris/<berkas>.mp3    satu berkas per baris (.wav / .m4a juga boleh); nama = "berkas" di naskah.json

Waktu kata dari whisper-cli (disimpan di suara/waktu/<berkas>.json bersama sidik rekamannya: rekaman diganti = diukur ulang
sendiri; hapus berkas itu untuk memaksa ukur ulang). Tanpa whisper,
waktu kata diperkirakan dari suku kata di bagian yang bersuara: mulut dan potongan masih pas, caption bisa meleset sedikit.

linimasa.json: fps, akhir_suara, baris[{berkas, penutur, teks, mulai, selesai, kata[(a, b, kata)], frame0, kuat[per frame]}],
caption[{mulai, selesai, teks, warna, penutur}]. Kata caption memakai ejaan naskah, bukan ejaan whisper.

- `waktu(L, ref)`  
  detik film dari rujukan teks: angka detik itu "akhir" akhir film (akhir suara + 0,40; kartu BERSAMBUNG mulai di sini) "02_ibu" mulai baris 02_ibu "02_ibu@telur" mulai kata "telur" di baris itu; "02_ibu@telur#2" = kemunculan kedua ...+0.2 / ...-0.35 geser (detik), mis. "05_nabel@jadi-0.35"

## musik_kalem.py · musik + campuran (python3 -m mesin.musik_kalem)

Musik gaya KALEM + campuran suara. Semua bunyi dibuat dengan kode (tidak ada lagu pihak lain).

  python3 -m mesin.musik_kalem      ->  suara/musik.wav, suara/campur.wav (suara + musik), suara/tanpa_musik.wav

Diatur di naskah.json "musik" (rujukan waktu seperti di mesin.dialog.waktu: "05_nabel@jadi-0.35", "09_nabel", 0, ...):

  "musik": {
    "bagian": [ {"dari": 0, "suasana": "jenaka"},
                {"dari": "05_nabel@jadi-0.35", "suasana": "malam"},
                {"dari": "09_nabel-0.10", "suasana": "tegang"}, ... ],      tiap bagian berlaku sampai bagian berikutnya
    "aksen":  [ {"bunyi": "sengat", "di": "02_ibu"}, {"bunyi": "boing", "di": "04_bapak@nyasar"}, ... ]
  }

Suasana:  jenaka  pizzicato oom-pah + marimba (F mayor), untuk keseharian yang lucu ("kuat": 0.9 untuk lebih pelan)
          malam   dengung, jangkrik, petik pelan berayun; santai, bukan seram
          tegang  mengendap: balok kayu + detak; kalau ada aksen "ungkap" di dalamnya: desir naik, hantaman, lalu tremolo
          hangat  pad lembut + glockenspiel (rukun, lega, baikan); siang hari: "jangkrik": false
          sedih   pad minor pelan + glockenspiel jarang (kehilangan, menyesal)
          sepi    hanya dengung pelan (jeda, canggung)
Aksen:    sengat (Ibu curiga, bentakan) · ting (gelas kosong, ketahuan) · boing (alasan konyol) · kilau (benda ajaib
          muncul) · desir (pindah tempat/waktu; aksen di titik potong) · ungkap (desir 1,3 dtk + hantaman TEPAT di kata)
          · hantam · wahwah (nasib sial di kalimat terakhir)
Kartu BERSAMBUNG selalu dapat dun-dun-DUN. Musik tidak pernah sunyi; di bawah suara diredam ±6 dB.
Musik sendiri yang berlisensi: taruh di musik/latar.mp3 (dipakai sebagai ganti musik kode, dipotong dan dipudarkan).

## rakit_kalem.py · grade, teks, MP4 (python3 -m mesin.rakit_kalem)

Rakit film gaya KALEM: frame render -> grade sinema KALEM (diperkecil ke 1080x1920, satu pencocokan terang per shot, jadi tidak
berkedip) -> judul, caption berwarna per penutur, tanda kanal -> kartu BERSAMBUNG -> MP4 dengan musik + MP4 tanpa musik.

  python3 -m mesin.rakit_kalem                 semua (butuh out/frames lengkap, suara/campur.wav dan tanpa_musik.wav)
  python3 -m mesin.rakit_kalem --teks-saja     pasang ulang teks dan suara di atas out/master.mp4 (tanpa frame, tanpa Blender)
  python3 -m mesin.rakit_kalem --pratinjau     dari out/pratinjau (render.py --pratinjau): hasil/<nama>-PRATINJAU.mp4
  python3 -m mesin.rakit_kalem lembar          lembar still ber-grade: out/stills/lembar_0.jpg (25% shot) dan lembar_1.jpg (80%)

Hasil: hasil/<nama>.mp4 dan hasil/<nama>-TANPA-MUSIK.mp4, plus out/master.mp4 (sudah ber-grade, tanpa teks dan suara).

## kerja_kalem.py · still dan render paralel (lihat.py, render.py)

Menjalankan Blender untuk film gaya KALEM (dipanggil oleh lihat.py dan render.py di folder proyek).

python3 lihat.py [--hd] [--shot 3,5] [--adegan dapur]     still tiap shot (2 per shot) + lembar ber-grade di out/stills/
                                                          (--shot: hanya shot bernomor itu; shot lain di lembar = still lama)
python3 render.py [--proses 4] [--res 1440] [--dari 12.5 --sampai 14] [--tanpa-rakit]
                                                          semua frame (beberapa Blender sekaligus, antrean bersama), lalu musik dan rakit
python3 render.py --pratinjau                             seluruh film 540x960 tanpa motion blur, diperbesar ke 1080x1920 (±7 menit untuk 45 dtk):
                                                          hasil/<nama>-PRATINJAU.mp4 untuk cek waktu, gerak, dan suara sebelum render HD
