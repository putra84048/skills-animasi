# Jenis video & arah gaya — Sulap Motion v1.7.7 (Gemini)

Buka file ini dengan `muse.read` saat menentukan jenis video dari brief, atau saat memilih arah gaya untuk style brief. File utama memuat ringkasannya.

## Jenis video

Nama starter mengikuti kategorinya: `starter-opener.html` untuk opener, promo, bumper, intro, dan kinetic typography; `starter-explainer-*.html` untuk explainer, dengan akhiran yang menandai mode/gaya (`-kartun`, `-sketsa` = kolase; tanpa akhiran = aksi kontinu; `-panggung` = kartun panggung; `-3d`, `-piksel`, `-kanvas`, `-data` = gaya 5–90 lewat `references/gaya-dunia.md`). Kartun panggung termasuk mode explainer (gaya 4), bukan kategori tersendiri: tujuannya tetap menjelaskan dengan VO, yang beda hanya cara pembuatannya. Skill ini melayani motion graphic web secara UMUM; explainer hanyalah satu jenis — dokumennya terpisah karena strukturnya berbeda, bukan karena ia yang paling utama.

| Jenis | Durasi umum | Karakteristik | Panduan |
|---|---|---|---|
| Opener / promo produk | 25–40 dtk | satu konsep dari menu (kerangkanya tumbuh dari produk, bukan urutan baku), satu momen spesial, ditutup dengan brand | `references/opener-konsep.md` + tahapan kerja + `references/techniques.md` |
| Bumper / ident / logo sting | 3–8 dtk | logo build-on, satu gerak tanda tangan, rampung sebelum penonton sadar | `techniques.md` (logo build-on, light leak) |
| Intro / outro kanal | 5–12 dtk | nama kanal + gerak tanda tangan yang sama di setiap episode | tahapan kerja di SKILL utama |
| Kinetic typography / lirik | 15–60 dtk | teks menjadi subjek; dipecah per kata/huruf; ritmenya mengikuti audio | `techniques.md` (split + blur berarah, pan 3D per kata) |
| Title / lower third / bumper segmen | 2–6 dtk | elemen kecil di atas footage, keluar-masuk dengan rapi, latar transparan | `techniques.md` |
| Explainer / video penjelasan | 30–90 dtk | fakta bersumber, entitas ditampilkan, sudut pandang bergantian, 90 gaya | `references/explainer.md` (+ `references/gaya-dunia.md` untuk gaya 5–90) + starter sesuai gaya |

Catatan durasi default brief: bila user bilang "terserah", promo = 20 detik dan explainer = 60 detik (dari tabel lima bahan brief di SKILL utama). Angka tabel ini adalah kisaran umum per jenis.

## Arah gaya (pilih satu; boleh memadukan dua secara sengaja)

| Arah | Latar | Tipografi | Gerak khas | Cocok untuk |
|---|---|---|---|---|
| Sinematik gelap | gradasi hampir hitam, partikel/nebula WebGL, bloom hanya di objek | grotesk tebal yang bersih | push-through, cahaya di depan lensa | alat kreatif, gaming, teknologi |
| Editorial terang | putih/krem, ruang kosong lapang, garis tipis | serif display + grotesk kecil | geser halus, garis yang tergambar, kamera tenang | produktivitas, finansial, SaaS |
| Kertas & cetak | tekstur kertas, potongan kolase, stempel, selotip | tulisan tangan + serif | benda terbang lalu mendarat, sudut miring | edukasi, komunitas, kuliner |
| Retro / analog | warna pudar, grain, garis scan, bingkai VHS | geometris era 70–90-an | glitch terkendali, zoom kasar, freeze | nostalgia, musik, hiburan |
| Brutalis mono | hitam-putih, grid tegas, kotak bergaris | monospace + kondensasi | cut keras, blok bergeser, kursor berkedip | developer tools, teknis |
| Pastel ceria | pastel bertumpuk, bentuk bulat besar | rounded sans tebal | pantulan elastis, bentuk mekar | anak, kesehatan, lifestyle |
| Mewah gelap | hitam + emas/perunggu, bayangan lembut, kilau | serif tinggi berspasi lebar | gerak lambat, sinar menyapu, kedalaman | fashion, otomotif, properti |

Dua opener berurutan yang memakai baris tabel yang sama = alarm; ambil baris lain atau gabungkan dua baris dengan cara yang belum pernah dipakai. Latar WebGL (nebula, debu, grid, bloom) hanya satu dari tujuh bahasa latar ini; nonaktifkan bila arah gayanya berbeda.
