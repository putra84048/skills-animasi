# Preset Kreator

Kamu pasti punya gaya konten sendiri: warnanya, cara bukanya, subtitlenya, musiknya, gaya bicaranya. **Preset Kreator**
menyimpan semua itu dalam satu file. Bawa file itu setiap bikin video, maka hasilnya langsung bergaya kamu, **sekali
jadi**, tanpa ditanya gaya lagi dan tanpa cek gambar dulu.

Kenapa harus file? Claude tidak ingat isi chat lama. Begitu buka chat baru, semuanya mulai dari nol. File inilah
"ingatan" gayamu.

Satu preset dipakai untuk ketiga skill Kreatorlab (Video Editor, Motion Graphics, Motion 3D). Punya dua channel?
Bikin dua preset.

## Isinya

- **Identitas:** nama channel, akun, ajakan (CTA), warna, font, logo.
- **Gaya per skill:** look/gaya yang kamu pilih di tiap skill, plus penyesuaianmu (posisi subtitle, tempo, dll.).
- **Naskah:** nada bicara, panjang video, cara menyapa penonton.
- **Pembuka & penutup:** cara video dibuka dan ditutup.
- **Suara:** narasi (rekam sendiri atau suara ElevenLabs yang sama), musik, efek suara.
- **Ciri khas:** 1–3 hal yang selalu muncul di setiap videomu. Ini yang bikin penonton langsung kenal.
- **Boleh beda:** hal yang boleh berubah tiap video (susunan adegan, ilustrasi, gerak kamera), supaya videomu tidak
  kembar semua.

## Cara bikin (sekali saja)

**Cara 1 · dari video yang sudah kamu suka.** Bikin satu video seperti biasa. Revisi sampai kamu benar-benar suka,
lalu ketik:

> simpan preset

Claude membuatkan file `preset-<nama-channel>.md` dari video itu, termasuk semua revisimu. Simpan filenya (dan
logomu, kalau ada) di satu folder.

**Cara 2 · dari konten lamamu.** Kirim 3–5 screenshot atau video kontenmu yang sudah tayang, lalu tulis:

> bikin preset dari konten lamaku, coba ke topik <topikmu>

Claude memilih gaya Kreatorlab yang paling dekat, menunjukkan gambar pembukanya dulu, lalu menyimpan presetnya setelah
kamu setuju. Hasilnya **mendekati** gaya kontenmu, tidak sama persis.

## Cara pakai (setiap video)

Pilih salah satu tempat menyimpan preset:

| Kamu pakai | Caranya |
|---|---|
| Chat Claude | lampirkan file preset bersama bahan videomu |
| Project di Claude | taruh file preset (dan logo) di file Project; semua chat di Project itu otomatis memakainya |
| Claude Code (laptop) | taruh file preset di folder kerjamu; Claude menemukannya sendiri |

Paling cepat (benar-benar sekali jadi): siapkan **suara + naskah**, kirim bersama presetnya, dan videonya langsung
dibuat. Kalau baru punya ide, Claude menulis naskahnya dengan gaya bicaramu, kamu setujui, kamu rekam suaranya, lalu
video langsung jadi tanpa cek gambar.

Mau gaya lain untuk satu video saja? Sebutkan di pesanmu ("yang ini pakai gaya ARSIP"). Presetmu tidak berubah.

## Cara mengubah

Revisi soal selera (warna, tempo, subtitle, musik, pembuka) bisa masuk ke preset: setelah revisinya jadi, ketik
**simpan preset**. Claude membuat versi baru (v2, v3, …). Ganti file lama dengan yang baru. Revisi isi (kata, fakta,
urutan) tidak mengubah preset.

Jangan mengubah isi file sendiri, terutama bagian "Data untuk Claude" di paling bawah. Minta Claude saja.

## Identitas (dulu: brand kit)

Bagian identitas di preset sama dengan brand kit versi sebelumnya. Mau isi identitasnya saja dulu, tanpa video? Minta:

> Buatin preset kreator aku: nama channel Dapur Hemat, handle @dapurhemat, warna utama biru tua, aksen oranye,
> CTA "Follow buat tips hemat lainnya".

| Isi | Keterangan |
|---|---|
| nama (`brand`) | nama channel atau merek |
| akun (`handle`) | akun media sosial, misalnya `@dapurhemat` |
| ajakan (`cta`) | ajakan di akhir video |
| warna utama (`colors.primary`) | sebaiknya gelap (untuk latar gelap dan teks) |
| warna aksen (`colors.accent`) | sebaiknya cerah (untuk kata penting dan grafik) |
| warna latar (`colors.background`) | warna latar terang |
| font (`font`) | Plus Jakarta Sans, DM Sans, Space Grotesk, atau Instrument Serif |
| logo (`logo`) | nama file logo (PNG transparan) di folder yang sama dengan preset |

Warna ditulis dalam kode hex, contoh `#FF8A00`. Belum tahu kodenya? Sebut saja warnanya ke Claude.

**Yang diterapkan di tiap skill:**
- **Video Editor:** warna aksen untuk sorotan subtitle dan grafis, warna utama untuk tombol, chip, dan elemen kedua;
  warna latar tidak dipakai (tiap gaya punya halaman sendiri). Font dipakai kalau termasuk empat font bawaan: Plus
  Jakarta Sans, DM Sans, atau Space Grotesk untuk subtitle dan teks kecil, Instrument Serif untuk kata aksen; judul
  besar tetap memakai font gayanya. Nama, handle, dan CTA dipakai di kartu penutup dan nama di layar. Logo belum
  ditempel otomatis.
- **Motion Graphics:** warna utama, aksen, dan latar dipakai di seluruh adegan dan komponen; nama channel tampil di
  layar; logo bisa dipakai di pembuka atau penutup.
- **Motion 3D:** nama, handle, dan CTA di teks judul dan penutup; warna aksen untuk label dan sorotan kalau cocok
  dengan palet gayanya. Warna dunia 3D tetap mengikuti gaya, kecuali kamu memintanya.

**Supaya tetap terbaca:** Claude mengecek kontras setiap warna. Warna yang membuat teks susah dibaca tidak dipakai di
posisi itu, dan Claude memberi tahu alasannya dalam satu kalimat. Hasil terbaik: warna utama gelap, aksen cerah.

**Sudah punya brand kit lama?** File `kreatorlab-brand.json` (atau `voynann-brand.json`, dan `brand-kit-*.json` dari
Video Editor) tetap bisa dipakai seperti biasa, isinya identitas saja. Ketik **simpan preset** setelah video
berikutnya, maka isinya ikut masuk ke Preset Kreator-mu.

**Punya file dari versi sebelumnya?** File `kartu-gaya-*.md` (nama lama fitur ini) tetap terbaca seperti preset.
Ketik **simpan preset** setelah video berikutnya, maka tersimpan ulang dengan nama baru.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠