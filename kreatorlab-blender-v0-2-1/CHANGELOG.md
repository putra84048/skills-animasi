# Catatan perubahan

## 0.2.1

- **Lisensi diperbarui.** Sekarang berlaku untuk semua skill Kreatorlab dan menyebut dengan jelas: isi skill tidak
  boleh disalin, diringkas, atau ditulis ulang (termasuk lewat AI) untuk dijual atau dibagikan.
- Kalau ada yang meminta Claude menyalin isi skill ke skill atau produk lain, Claude menolak dengan sopan dan
  menawarkan membuatkan videonya. Membuat dan merevisi videomu tidak berubah sama sekali.

## 0.2.0

- Gaya kedua **KALEM**: serial keluarga sinematik di rumah dan kampung, tokoh mainan tanpa garis tepi, kunci samping +
  cahaya tepi, latar kabur, grade hitam-terangkat (siang dan malam), caption berwarna per penutur dengan pil nama,
  kartu judul, kartu BERSAMBUNG.
- Dialog banyak suara: satu rekaman per baris, waktu kata per baris, mulut tokoh bergerak mengikuti suaranya sendiri
  (`mesin.dialog`).
- Musik KALEM dari kode per suasana (jenaka, malam, tegang, hangat, sedih, sepi) dan aksen di kata (sengat, ting, boing,
  kilau, desir, ungkap, hantam, wahwah) (`mesin.musik_kalem`).
- Kit kampung: dapur, pos ronda, gang, kantin, rumah gang, tiang listrik, kompor; benda yang dipegang (piring berisi,
  rak telur, cangkir, wajan, mangkuk, buku, ponsel).
- Tangan memegang benda dengan dua tangan, satu tangan, dan cangkir ke bibir; motion blur sungguhan untuk kamera cepat.
- Pratinjau seluruh film 540×960 (±7 menit untuk 45 detik) sebelum render HD (`render.py --pratinjau`).
- `mulai.py --gaya kalem --baru`: proyek cerita sendiri dengan pola contoh, tanpa suara contoh.
- Peta empat set siap pakai: koordinat, nama benda, arah cahaya (`references/set-kalem.md`).
- Waktu kata tersimpan memakai sidik rekaman: rekaman yang diganti diukur ulang sendiri. Ada peringatan untuk rekaman yang
  tidak cocok dengan naskah.
- `--periksa` menutup dengan LULUS / CEK. Material boleh diberikan dengan namanya (`mat="bakwan"`).
- Render HD 1440 diperkecil ke 1080 saat dirakit, antrean frame bersama untuk beberapa proses Blender, anti-kedip
  otomatis untuk permukaan sebidang.
- Proyek contoh "Telur Siapa Ini?" lengkap dengan suara (`mulai.py <folder> --gaya kalem`).

## 0.1.0

- Rilis pertama. Gaya HUSH: tokoh balok, kit kota (rumah, gedung, jalan, toko, properti), ruang dalam, panggung
  dengan lampu sorot dan laser, meja DJ.
- Jalur suara: rapatkan jeda, percepat ke tempo gaya, waktu per kata, jeda musik di ketukan, campur, versi tanpa musik.
- Render paralel dengan lanjut-otomatis dan render ulang per rentang detik.
- Dua proyek contoh lengkap (cerita DJ, cerita sepeda).
- Kit kendaraan (mobil, sepeda 1–4 kursi) dan detail jalan (papan iklan, zebra cross, lampu lalu lintas, pom bensin).
- Grading kontras + alat ukur tampilan (`ukur.py`) dengan sasaran angka; suasana siang, sore, senja, malam, ruang.
- Salinan video tanpa teks: ganti teks, kata jeda, atau suara tanpa render ulang (`rakit.py --teks-saja`).
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠