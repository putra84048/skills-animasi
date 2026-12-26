# Foto dalam opener — sumber aset, persiapan, animasi

Detail foto dari `opener-konsep.md`. Buka file ini dengan `muse.read` bila opener memakai foto orang, tempat, atau produk nyata (cocok untuk konsep 3, 4, 6, 9, 13). Sumber foto ditentukan bersama user sebelum membangun.

Opener tidak harus berupa ikon atau ilustrasi: foto orang, tempat, dan produk nyata membuat brand terasa
dekat (cocok untuk konsep 3, 4, 6, 9, 13). Skill tidak boleh mengarang foto yang sah, jadi
sumbernya ditentukan BERSAMA user sebelum membangun.

**1. Tanyakan sumber foto lebih dulu** (satu pertanyaan, sebelum style brief final)
- **Foto dari user** (prioritas): foto brand, duta, pengguna, tempat usaha, atau produk. Pastikan user
  berhak memakainya dan orang di dalam foto bersedia tampil.
- **Generate lewat MCP Higgsfield** bila user tidak punya foto dan menyetujuinya.
- **Stok berlisensi** yang disediakan atau disetujui user.
- Tanpa foto: pilih konsep lain atau gaya render ilustrasi (`techniques.md` §7e) — jangan diam-diam
  mengganti foto dengan ilustrasi yang tidak disepakati.

**2. Daftar shot** — tulis di style brief sebelum meminta atau men-generate foto: setiap babak butuh foto
apa (orang muncul dari bawah, bersorak, menunjuk ke samping, memegang ponsel, tangan memegang produk,
lokasi pemakaian, merchandise), orientasinya, dan ruang kosong untuk teks. User yang memberikan foto
sendiri juga terbantu oleh daftar ini.

**3. Generate via MCP (bila disetujui)**
- `generate_image` dengan satu blok gaya untuk semua shot: foto studio, pencahayaan yang sama, latar
  polos yang kontras dengan pakaian dan rambut, framing (full body / setengah badan), pose, ekspresi.
  Latar polos memudahkan pemotongan.
- Konsistensi orang: satu persona per peran; pakai gambar referensi/karakter yang sama untuk semua pose
  agar wajah dan pakaiannya tidak berubah antar babak.
- Wajah fiktif — jangan meniru orang nyata, selebriti, atau karyawan brand tanpa izin. Busana boleh
  berwarna brand; logo dan teks brand ditambahkan lewat kode (stiker/lapisan), bukan di-generate, karena
  teks buatan generator sering rusak.
- Generate satu batch per gaya, lalu perlihatkan hasilnya ke user sebelum dianimasikan.
- `remove_background` → PNG transparan. Bila subjek ikut terhapus atau tepi rambutnya rusak, generate
  ulang dengan latar yang lebih kontras — jangan dipaksakan.
- Foto lokasi/tempat pemakaian: foto dokumenter setinggi mata, tanpa teks dan merek; penanda brand
  ditempel lewat kode.

**4. Persiapan foto** (dari user maupun hasil generate)
- Resolusi ≥ 1,5–2× ukuran tampil terbesar — zoom dan push kamera membutuhkan cadangan piksel.
- Pangkas margin transparan (bbox alpha) agar ukuran CSS = isinya; periksa halo putih di tepi potongan
  pada perbesaran 200 %.
- Seragamkan nuansa warna antar foto dengan satu grade tipis yang sama (misalnya `filter: saturate()
  contrast()` atau tint palet `soft-light` beropacity rendah) agar foto dari sumber berbeda terasa
  sebagai satu kampanye.
- Bayangan kontak lembut untuk orang yang "berdiri" di atas latar; tanpa bayangan untuk orang yang
  terpotong tepi bawah.

**5. Menganimasikan foto agar tidak diam**
- Orang muncul dari bawah dengan overshoot (`back.out`) dan rotasi kecil −4° → 0°, lalu drift halus
  (scale 1 → 1,02) selama ditahan.
- Parallax 2–3 lapis: bentuk flat di belakang, orang di tengah, stiker/pil di depan; kamera bergeser dan
  setiap lapis bergerak dengan kecepatan berbeda.
- Wadah yang memotong foto: foto di-mask dengan blob/bingkai membulat yang mekar. Orang boleh keluar dari
  bingkai (kepala/tangan melewati tepi) memakai dua salinan: satu di-mask wadah, satu potongan bagian atas
  tanpa mask.
- Menembus huruf/bentuk brand: bentuk utuh di belakang orang dan salinan bentuk di depan yang di-mask
  sebagian, sehingga orang tampak berpose menembus bentuk.
- Montase di ketukan: posisi dan skala orang tetap, fotonya berganti setiap 0,3–0,8 dtk.
- Ken Burns saja tetap ditolak (SKILL.md larangan struktural); foto latar penuh memakai parallax atau
  kamera yang benar-benar bergerak.

**6. Video sebagai pelengkap** — sumbernya ditanyakan dengan cara yang sama (file user, generate lewat
MCP dengan cek biaya, atau stok). Contoh dalam opener: rekaman layar produk di dalam mockup perangkat
pada promo SaaS, B-roll orang memakai produk di dalam wadah bentuk, satu klip penekanan di sela adegan
animasi. Klip dipasang sebagai layer footage yang terikat timeline (`techniques.md` §9b), bukan video
yang berjalan sendiri.
