# Panduan Kreatorlab Motion Graphics v2.3.2

Video motion graphic penjelasan 2D/2.5D, 1080×1920 (atau landscape 1920×1080 kalau diminta), 60 FPS, lengkap dengan
musik, efek suara, dan subtitle per kata. Kamu bisa mulai dari ide saja, atau dari VO + naskah yang sudah jadi.

Mau mengedit video rekamanmu sendiri? Itu tugas **Kreatorlab Video Editor**. Mau gaya 3D sinematik? Pakai
**Kreatorlab Motion 3D**. Skill ini khusus video penjelasan 2D/2.5D.

## Daftar isi

1. Dua cara mulai
2. Memasang skill
3. Revisi dan "balikin yang tadi"
4. Pengaturan bawaan dan landscape
5. 42 gaya
6. Preset Kreator, brand kit, tokoh, musik, dan efek suara
7. Contoh kalimat
8. Kalau ada masalah
9. Batasan, lisensi, dan kredit

## 1. Dua cara mulai

Claude memilih caranya sendiri dari pesan pertamamu. Kamu tidak perlu menyebut cara A atau B.

### A. Baru punya ide

Ketik `/kreatorlab-motion-graphics` lalu idenya, misalnya `/kreatorlab-motion-graphics kenapa langit warnanya biru?`.
Belum ada ide? Ketik `kasih ide`. Mau naskahmu sendiri dicek? Tempel naskahnya dan tulis `cek naskahku`.

1. **Naskah.** Claude langsung menulis draf (±60 detik, atau ±30 detik untuk iklan) dan menyebut gaya yang cocok.
   Di bawahnya ada menu angka: balas `1` untuk lebih pendek, `2` lebih lucu, `4` ganti kalimat pembuka, dan
   seterusnya, atau tulis maumu dengan bahasa biasa. Balas `7` (atau "oke") kalau sudah pas.
   - Tulisan dalam kurung siku kecil seperti `[curious]` adalah aba-aba ekspresi untuk ElevenLabs, tidak ikut dibaca.
   - Fakta dicek dulu. Ketik `sumber` kalau mau lihat sumbernya.
   - Naskah iklan: Claude bertanya dulu nama produk, harga, keunggulan, dan tempat belinya, supaya tidak mengarang.
2. **Cek gambar.** Claude menyiapkan alatnya, membangun adegan pembuka dengan gaya yang dipilih, mengeceknya sendiri,
   lalu menunjukkan 3 cuplikan gambarnya dan bertanya "Udah sreg? Balas **gas**, atau bilang aja yang mau diganti.". Mau ganti gaya, warna,
   tokoh, atau ukuran tulisan? Bilang saja. Di tahap ini perubahan cepat, karena suaranya belum ada.
3. **Suara.** Claude memberi tiga pilihan dan satu saran:
   - **ElevenLabs, dibuatkan langsung oleh Claude.** Sambungkan akun ElevenLabs-mu sekali (lihat di bawah). Sesudah
     itu Claude memilihkan suara untuk narator dan tiap tokoh, menyebut perkiraan kreditnya, lalu membuat suaranya
     setelah kamu setuju. Mau ganti suara? Sebut saja namanya. Belum mau disambungkan? Claude memberi teks siap
     tempel: pilih model **Eleven v4** (atau v3), unduh MP3-nya, kirim ke chat.
   - **Rekam sendiri.** Pakai HP, jarak ±20 cm dari mulut, ruangan sepi. Tulisan dalam kurung siku dan nama tokoh
     tidak usah dibaca.
   - **Sudah punya file suara, atau pakai situs suara lain** (situs text-to-speech apa saja, atau pengisi suara)?
     Kirim filenya (MP3/WAV): satu file utuh, atau potongan per tokoh yang diberi nomor (`01-narator.mp3`,
     `02-pak-darsa.mp3`, …). Potongannya disambung otomatis. Bilang "pakai situs lain", dan Claude memberi teks
     bersih tanpa aba-aba (situs lain biasanya ikut membaca tulisan dalam kurung siku), dipisah per nomor kalau ada
     beberapa tokoh.

   Rekam sekali jalan untuk seluruh naskah (bukan per adegan) dan pakai kata-kata yang sama persis dengan naskah,
   supaya intonasinya menyambung dan subtitle-nya pas.
4. **Video.** Begitu file suara masuk, Claude langsung membuat videonya dengan naskah dan gaya yang sudah kamu setujui.
   Tidak ada pertanyaan lagi.

**Menyambungkan ElevenLabs (sekali saja, cukup login).** Di aplikasi Claude buka **Customize → Connectors**, cari
**ElevenLabs**, klik **Connect**, lalu login ke akun ElevenLabs-mu. Tidak perlu kunci API. Kalau Claude belum bisa
memakainya, mulai chat baru. Kredit yang terpakai berasal dari akun ElevenLabs-mu, dan perkiraannya selalu disebut dulu
sebelum suara dibuat. Memakai Codex atau Antigravity (tanpa menu konektor)? Claude akan meminta kunci API ElevenLabs
sebagai gantinya (elevenlabs.io → Developers → API Keys; cukup izin Text to Speech dan Voices) dan menyimpannya hanya di
komputermu. Bilang "lepas ElevenLabs" untuk menghapusnya.

**Dari HP (tanpa laptop).** Bisa, lewat chat Claude (aplikasi Claude di HP atau claude.ai di browser HP). Siapkan
sekali saja, paling mudah dari claude.ai di browser: pasang skill-nya, nyalakan code execution dan akses jaringan
(lihat bagian 2), lalu kalau mau pakai ElevenLabs, sambungkan konektornya. Supaya suara ElevenLabs bisa langsung
masuk ke video, pilih akses jaringan **All domains**, atau tambahkan `elevenlabsusercontent.com` di daftar domain
yang diizinkan. Kalau belum diizinkan, Claude memintamu mengetuk unduh di pemutar suaranya lalu mengirim filenya
balik ke chat. Tidak memakai ElevenLabs? Rekam saja dengan aplikasi perekam di HP, lalu kirim filenya. Untuk dialog,
boleh direkam per tokoh dengan nama bernomor (`01-narator`, `02-pak-darsa`, …). Prosesnya berjalan di server Claude,
jadi HP tidak berat. Selama render, kamu mungkin diminta membalas **lanjut** 1–2 kali.

**Lebih dari satu tokoh.** Kalau naskah punya dialog (misalnya `PAK DARSA: …`), tiap tokoh bisa punya suara
sendiri. Naskah dari Claude sudah menulis ciri suara tiap tokoh (baris `SUARA:`), dan label nama tokoh muncul di layar
saat tokoh itu bicara. Mau satu suara saja untuk semuanya? Juga bisa.

**Bikin suara dialog sendiri di ElevenLabs.** Jangan salin naskahnya langsung (nama tokohnya ikut terbaca). Ketik
**tempel**: Claude memisahkan naskah per tokoh, satu kotak untuk tiap tokoh, tiap kotak punya tombol salin sendiri
dan ciri suaranya. Jadi naskah dengan tiga tokoh cukup tiga kali salin: buka Text to Speech di ElevenLabs, pilih model
Eleven v4 (atau v3), pilih suara tokohnya, tempel, Generate, unduh. Ulangi untuk tokoh berikutnya, lalu kirim semua
filenya ke chat (satu file per tokoh, namanya bebas). Claude yang memotong tiap file per giliran bicara dan
menyusunnya sesuai urutan naskah. Baris kosong di dalam kotak jangan dihapus, itu jeda antargiliran.

### B. Sudah punya VO + naskah

Lampirkan file suara (`.mp3`, `.wav`, `.m4a`, atau `.aac`) dan naskah (`.txt`, `.md`, atau tempel teksnya), lalu
ketik `/kreatorlab-motion-graphics` saja. Claude memilih gaya, menyusun adegan, membuat musik dan efek suara,
merender, mengecek hasilnya, lalu mengirim MP4. Tanpa pertanyaan. Tag ElevenLabs seperti `[curious]` atau
`[whispers]` dihapus dari subtitle tanpa mengubah file naskah aslimu.

## 2. Memasang skill

| | **Chat Claude** (disarankan) | **Claude Code / Codex / Antigravity** |
|---|---|---|
| Perlu install | Tidak ada | Tidak ada: Node.js, FFmpeg, dan Python dipasang otomatis kalau belum ada |
| Syarat | Code execution **dan** akses jaringan (network egress) aktif | Internet biasa |
| Cocok untuk | Video pendek 15–60 detik | Video panjang, render lebih cepat |
| Video 40–60 detik | ±15–25 menit sampai jadi | Lebih cepat, tergantung komputer |

### Di chat Claude (tanpa install)

1. Buka **Settings → Capabilities**, aktifkan **Code execution and file creation** (di tampilan terbaru namanya
   **Create and edit files**). Di halaman yang sama, nyalakan **Allow network egress**. Tanpa akses jaringan, alat
   render (Remotion) tidak bisa diunduh dan videonya tidak bisa dibuat.
2. Buka **Customize → Skills → + → Create skill → Upload a skill**, lalu pilih file
   `kreatorlab-motion-graphics-v2.3.2.zip` langsung (tidak perlu diekstrak).
3. Pastikan `kreatorlab-motion-graphics` dalam keadaan aktif, lalu buka **chat baru**.

Catatan di chat:
- Satu balasan Claude punya batas langkah. Untuk video 40–60 detik biasanya Claude berhenti sekali dan menulis
  "Video sudah N% jadi… balas **lanjut**". Itu normal: balas `lanjut`, progresnya tidak hilang.
- Kerjakan semuanya di **chat yang sama**: naskah, cek gambar, suara, video, dan revisi. Chat baru mulai dari kosong
  (alatnya disiapkan lagi sekitar 1–2 menit, dan proyek dari chat lain tidak ikut).
- Akun Team/Enterprise: code execution dan network egress diatur owner organisasi di **Organization settings →
  Capabilities**. Minta owner mengizinkan network egress, minimal **package managers only** (npm, PyPI, dan GitHub
  sudah termasuk).
- Di awal, Claude mengecek akses jaringan dalam beberapa detik. Kalau tertutup, Claude langsung berhenti dan memberi
  tahu cara membukanya, jadi waktu dan kuota tidak habis untuk pekerjaan yang pasti gagal.

### Di laptop/PC: Claude Code, Codex, atau Antigravity

1. Pasang skill seperti di atas, lalu buka Claude Code (tab **Code** di aplikasi desktop Claude, atau terminal) dengan
   akun Claude yang sama. Ketik `/skills` untuk memastikan `kreatorlab-motion-graphics` ada. Sinkronisasi skill dari
   akun Claude butuh Claude Code v2.1.273 atau lebih baru dan login dengan akun Claude (bukan API key).
2. **Alternatif:** ekstrak ZIP lalu taruh seluruh folder `kreatorlab-motion-graphics` di `~/.claude/skills/`
   (macOS/Linux) atau `C:\Users\<nama>\.claude\skills\` (Windows). Antigravity: taruh folder skill di
   `.agents/skills` proyekmu. Codex: pasang skill-nya di Codex, lalu minta videonya.
3. Tidak perlu memasang apa pun sendiri. Kalau Node.js, FFmpeg, atau Python belum ada, AI-nya memasangnya setelah
   minta izin sekali: tanpa hak admin, ke folder `.kreatorlab` di folder penggunamu, sekitar 1–3 menit. Kalau
   aplikasinya minta izin internet untuk perintah itu, setujui saja.
4. Buka folder kerja mana pun (skill membuat subfolder proyek baru tanpa menimpa file lain), lalu mulai dengan cara A
   atau B. Hasilnya ada di `out/final/` di folder proyek.

Chat **Work** di aplikasi ChatGPT tidak bisa merender video (internet dan browser diblokir tanpa bisa diizinkan).
Pakai Codex, Antigravity, atau Claude.

### Edisi tanpa internet

Untuk tempat yang sama sekali tidak bisa memakai internet (misalnya network egress tidak bisa dinyalakan di akunmu),
ada edisi terpisah `kreatorlab-motion-graphics-v2.2.0-offline.zip` yang sudah berisi mesin render. Upload file itu
sebagai skill (menggantikan yang biasa), lalu buka chat baru. Subtitle per kata di edisi ini memakai timing perkiraan,
jadi cek sambil didengar. Kalau file edisi ini belum ada di unduhanmu, minta ke penjual.

### Pemakai versi lama

Alat dan model yang sudah terunduh dari versi lama dipakai ulang, tidak diunduh lagi, dan file brand kit lama tetap
terbaca. Setelah memasang versi ini, skill versi lama boleh dihapus.

## 3. Revisi dan "balikin yang tadi"

Setelah video jadi, tulis saja maumu dengan bahasa biasa, di chat yang sama:

- "detik 12 terlalu cepat", "detik 20 kelamaan", "subtitle di detik 30 telat"
- "tulisannya kegedean", "subtitle-nya naikin sedikit"
- "musiknya lebih pelan", "efek suaranya kebanyakan", "musiknya lebih tegang di tengah", "tanpa musik"
- "tokohnya ibu berhijab", "maskotnya kucing", "pakai warna brand aku"
- "ganti gaya jadi PETA", "buatkan juga versi landscape-nya"

Sebelum mengubah apa pun, Claude menyimpan keadaan proyek dulu. Claude hanya mengubah yang kamu minta, mengecek
bagian itu, lalu merender ulang (perubahan kecil hanya merender ulang bagian yang berubah). Versi MP4 lama tidak
pernah ditimpa. Suaramu tidak diubah kecuali kamu sendiri yang memintanya.

Hasil revisi kurang cocok? Bilang **"balikin yang tadi"** atau "yang sebelumnya lebih bagus". Mau kembali lebih jauh,
misalnya "balikin ke sebelum ganti warna"? Bilang saja; Claude melihat daftar simpanannya dan memulihkan versi itu.

Durasi video mengikuti suara. Mau videonya lebih pendek? Claude akan menawarkan naskah yang lebih pendek dengan suara
baru, atau memotong kalimat utuh dari rekamanmu kalau kamu setuju.

## 4. Pengaturan bawaan dan landscape

1080×1920, 9:16, 60 FPS, durasi mengikuti suara, tanpa watermark, netral (tanpa merek) kalau kamu tidak menyebut
merek/channel. **Subtitle sinkron per kata**: tiap kata diselaraskan dengan suara, dan kata yang sedang diucapkan
disorot.

**Landscape 16:9 (1920×1080) bisa di semua 42 gaya.** Tulis di pesanmu, misalnya
`/kreatorlab-motion-graphics versi landscape 16:9 untuk YouTube`, atau setelah video jadi: "buatkan juga versi
landscape-nya". Tata letaknya disusun ulang untuk layar lebar, bukan video vertikal yang dipotong. Tanpa permintaan,
video tetap vertikal. Ukuran 1:1 dan 4:5 belum tersedia.

## 5. 42 gaya

Claude memilih gaya dari isi cerita, jadi kamu tidak wajib memilih. Mau gaya tertentu? Tambahkan misalnya
`pakai gaya ARSIP`. Tiap gaya punya musik dan efek suara orisinal sendiri.

| Gaya | Cocok untuk |
|---|---|
| **MIDNIGHT** | simulasi "kalau besok", uang, aplikasi, privasi (gelap, navy-kuning) |
| **MINIATUR** | kota, lingkungan, kebijakan untuk banyak orang (isometrik 2.5D) |
| **ARSIP** | sejarah, asal-usul, mitos vs fakta, kasus (map berkas, koran, polaroid, stempel, benang merah) |
| **BLUEPRINT** | cara kerja mesin dan teknologi (gambar teknik biru, tampilan urai, panel detail) |
| **SKETSA** | psikologi, kebiasaan, perasaan (buku catatan, doodle bergerak, stabilo) |
| **HIKAYAT** | legenda, cerita rakyat, sejarah Nusantara (teater bayang, wayang, gunungan, daun lontar, gamelan) |
| **GEOMETRIK** | uang, ekonomi, statistik (grid Swiss, blok warna primer, angka raksasa) |
| **TERMINAL** | penipuan online, data pribadi, AI (layar terminal hijau, teks diketik, glitch) |
| **LANTANG** | ide kuat lewat kata: aturan hidup, produktivitas, kutipan, daftar, iklan dengan klaim singkat (kinetic typography) |
| **FLATLIFE** | perilaku sehari-hari yang diperankan tokoh: psikologi konsumen, kebiasaan, eksperimen sosial (karakter flat 2D) |
| **CAIR** | tubuh, kesehatan, biologi, air/energi, apa pun yang mengalir atau mengisi (blob cair, tabung, kartu kaca) |
| **PETA** | geografi, batas wilayah, jalur, tempat dalam sejarah (peta vektor, garis, pin) |
| **KLIPING** | media, hoaks, budaya internet, tren (kolase zine, kertas sobek, stop-motion) |
| **LEMPUNG** | makanan, dapur, sains sehari-hari, keluarga (claymation plastisin) |
| **KASET** | nostalgia, "dulu vs sekarang", sejarah teknologi dan pop culture (rekaman VHS siaran TV 90-an) |
| **PIKSEL** | kebiasaan, pengembangan diri, keuangan atau belajar sebagai game (UI game RPG 16-bit) |
| **TITIK** | statistik tentang manusia, peluang, populasi (ribuan titik, 1 titik = 1 unit) |
| **MABAR** | game dan aplikasi zaman sekarang: gacha, loot box, kebiasaan online (avatar kotak 2D, UI game) |
| **BABAD** | sejarah yang diceritakan dengan lucu: perang, raja, masa VOC (tokoh kepala bulat berkostum zaman dulu) |
| **SEMESTA** | langit dan antariksa: gerhana, fase Bulan, orbit, musim, mitos langit lalu sainsnya (buku sains bergambar) |
| **TUBUH** | apa yang terjadi di dalam tubuh: pedas, cegukan, demam, imun vs kuman (sel dan kuman lucu) |
| **CHAT** | cerita di HP: penipuan, chat salah arah, grup lucu, iklan aplikasi di HP (aplikasi chat orisinal) |
| **ANGKA** | matematika yang diperagakan: bagi nol, kali nol, pecahan (tokoh garis vs angka yang berat) |
| **PAPAN** | matematika sekolah dan "kenapa angka/aturan X?" (kelas, papan tulis kapur, guru, murid SD) |
| **ORBIT** | sains umum yang diceritakan sebagai satu perjalanan: luar angkasa, fisika sehari-hari, ukuran dan kecepatan (satu kamera yang terus mengalir) |
| **TAJUK** | explainer ala jurnalis dengan bukti: trik harga, kebijakan, hasil penelitian, iklan dengan penawaran/harga/bukti (kliping, stabilo, tokoh gravir) |
| **CUAN** | keuangan dengan humor datar: inflasi, utang, nabung, harga naik (maskot kapibara, garis spidol) |
| **KONGLO** | dokumenter bisnis: naik-turunnya perusahaan, sejarah dagang, "kenapa X bangkrut?" (ilustrasi tinta warna senja) |
| **BATIN** | psikologi bergambar: efek psikologi, prokrastinasi, kebiasaan pikiran (tinta yang menggambar sendiri) |
| **SENYAP** | cerita horor bersambung di kota: kos, jaga malam, lorong rumah sakit, kaca dan cermin (siluet hitam tanpa wajah, cahaya bulan, lampu yang mati satu per satu) |
| **PELITA** | cerita horor bersambung di kampung: pantangan dari Nenek, rumah panggung, suara yang memanggil (bayangan hitam di layar cahaya pelita) |
| **MERINDING** | cerita horor bersambung remaja di HP: grup chat kos/asrama, pesan yang seharusnya tidak ada, "sedang mengetik…" tengah malam (kartun) |
| **PENDAR** | cerita hubungan dan keluarga yang hangat: "di luar dia begini, di rumah begitu", cara orang menunjukkan sayang tanpa bilang (tokoh lidi berpendar di malam hari, teks serif dengan kata kunci oranye) |
| **TEDUH** | renungan tentang orang yang selalu menguatkan orang lain: capek, sendirian, tempat cerita (sosok tanpa wajah berwarna lembut, ruangan hijau gelap, lampu hangat) |
| **HENING** | perbandingan dua pilihan hampir tanpa kata: menunda vs mulai, banyak mikir vs bertindak (stickman putih di latar hitam, satu aksen merah, satu lampu hangat) |
| **LIDI** | kebiasaan, lingkaran pertemanan, isi kepala (kartun garis: suasana senja di luar, panggung sorot untuk isi pikiran) |
| **TEMARAM** | hal berat yang disampaikan pelan: "harus kuat", "nggak boleh capek", izin untuk istirahat (siluet bertepi cahaya emas, satu kata besar) |
| **PIKTO** | satu gagasan per layar: membandingkan diri, kecepatan sendiri, naik pelan-pelan (piktogram putih di hitam) |
| **LAWAS** | horor kampung tempo dulu: pantangan pusaka, hajatan, rumah Simbah (boneka kertas berpin, kain batik, lampu teplok; bisa bergaya rekaman kaset) |
| **SUAR** | horor jalan malam: pengendara, tikungan, yang membuntuti (tokoh bersudut, sorot lampu motor, spion) |
| **LILIN** | horor kampung bergaya clay: anak kecil dan pantangan, sumur, dapur (tokoh tanah liat bermata besar, satu lampu hangat) |
| **JELAGA** | teror seisi kota atau serumah yang dibawakan seperti peringatan: siaran ke semua HP, lampu padam (tokoh berkepala hitam di ruangan kusam) |

**Cerita horor bersambung:** minta saja "bikinin cerita horor bersambung tentang …" atau kirim naskahmu. Naskahnya
memakai rumus HOROR (pantangan → tokoh → pesan → suasana turun → tanda-tanda janggal → melanggar → kejutan →
BERSAMBUNG), tempo lambat, dan diakhiri kartu "Bersambung" dengan judul bagian berikutnya. Semua tokoh dan tempat
karangan sendiri, ada label "cerita fiksi", tanpa adegan sadis.

**Video iklan/promo:** TAJUK untuk penawaran, harga, atau bukti; CHAT (atau TERMINAL) untuk aplikasi yang dipakai di
HP; LANTANG untuk beberapa klaim singkat. Semua data produk diambil dari kamu, tidak dikarang.

## 6. Preset Kreator, brand kit, tokoh, musik, dan efek suara

- **Preset Kreator (baru):** simpan preset kontenmu supaya setiap video berikutnya langsung sama, sekali jadi. Setelah
  video yang kamu suka selesai, ketik **simpan preset**. Claude membuatkan file `preset-<nama>.md` berisi gaya,
  warna, naskah, pembuka-penutup, suara, dan ciri khasmu. Kirim file itu bersama VO + naskah berikutnya (atau taruh
  di Project / folder kerjamu): gayanya terkunci, tanpa cek gambar. Preset yang sama juga dipakai Video Editor dan
  Motion 3D. Selengkapnya di `PRESET_KREATOR.md`.
- **Brand kit:** lampirkan `kreatorlab-brand.json` (nama channel, warna, logo) bersama bahanmu, dan videomu memakai
  identitas brand-mu. Isinya ada di `PRESET_KREATOR.md` bagian Identitas.
- **Tokoh bisa diganti** di ORBIT, TAJUK, CUAN, KONGLO, BATIN, SENYAP, PELITA, MERINDING, dan PENDAR: tulis misalnya
  "tokohnya ibu berhijab", "penjaganya bapak berpeci", atau "maskotnya kucing". Nama tokoh, tempat, dan isi chat
  selalu mengikuti naskahmu. Di BABAD, kostum tokoh dirakit sesuai zaman ceritamu.
- **Musik dan efek suara otomatis:** dalam satu proses, Claude berperan sebagai penata suara: memilih suasana musik,
  memasang efek suara yang pas dengan gambar, menjaga musik dan efek selalu di bawah suara narasi, lalu mengukur
  hasil akhirnya. Musiknya dibuat orisinal oleh generator bawaan, jadi aman dipakai dan gampang diubah. Generator ini
  fondasi sintetis sederhana; selera musik tetap perlu dinilai dengan telinga.
- **Lebih halus:** gambar di semua gaya pelan-pelan bergerak supaya tidak terasa diam. Mau versi datar? Bilang
  "tanpa halus".

## 7. Contoh kalimat

```text
/kreatorlab-motion-graphics kenapa harga gorengan naik terus?
/kreatorlab-motion-graphics kasih ide, aku suka topik sejarah
/kreatorlab-motion-graphics bikinin naskah iklan buat kopi susu aku
/kreatorlab-motion-graphics cek naskahku dong (lalu tempel naskahnya)
/kreatorlab-motion-graphics pakai gaya LEMPUNG, naskahnya 30 detik
/kreatorlab-motion-graphics            (dengan VO + naskah terlampir)
/kreatorlab-motion-graphics versi landscape 16:9 untuk YouTube   (dengan VO + naskah terlampir)
```

Selama menulis naskah, kamu juga bisa mengetik `hook lain`, `caption`, `judul`, `versi lain`, atau `ganti gaya`.

## 8. Kalau ada masalah

- **Claude bilang akses internet sandbox tertutup, atau `registry.npmjs.org` diblokir (kode 403):** network egress
  di akun Claude-mu mati. Ini pengaturan akun, bukan kerusakan skill, dan tidak bisa diakali dari dalam chat. Buka
  **Settings → Capabilities**, nyalakan **Allow network egress**, lalu buka **chat baru** dan mulai lagi. Akun
  Team/Enterprise: minta owner organisasi mengizinkannya (minimal *package managers only*). Kalau pengaturan ini
  tidak bisa diubah, pakai Claude Code di laptop atau edisi tanpa internet (bagian 2).
- **Chat tidak membuat file / skill tidak terpakai:** pastikan code execution aktif dan skill dalam keadaan aktif,
  lalu buka chat baru dan ketik `/kreatorlab-motion-graphics`.
- **Claude berhenti dan minta "lanjut":** normal di chat, bukan error. Balas `lanjut`; bagian yang sudah jadi tidak
  hilang.
- **Subtitle per kata tidak tersedia:** video tetap jadi dengan timing perkiraan. Ini bisa terjadi kalau akses ke
  GitHub dibatasi (model penyelaras ±350 MB diunduh dari sana). Cek sambil didengar.
- **Subtitle terasa telat/duluan:** setiap render mengecek sinkron suara dan subtitle secara otomatis. Kalau masih
  terasa meleset, sebutkan detiknya, misalnya "detik 12 subtitlenya telat".
- **Render terasa lama di chat:** wajar untuk video 60 detik ke atas, karena sandbox chat tidak punya GPU. Gaya-gaya
  berat otomatis memakai mode ringan di chat. Claude Code di komputer sendiri biasanya lebih cepat.
- **Ingin detail teknis** (pengaturan render, daftar adegan, ukuran audio): minta "kirim catatan produksinya".
- **Node.js, npm, atau FFmpeg belum terpasang:** AI-nya memasangnya sendiri tanpa admin. Kalau tetap gagal, ia
  menjelaskan alasannya. Mau menghapusnya lagi? Hapus folder `.kreatorlab` di folder penggunamu.
- **Musik/efek suara kurang pas:** minta revisi dengan bahasa biasa. Versi MP4 lama tetap aman.

## 9. Batasan, lisensi, dan kredit

- Tetap butuh suara narasi asli (rekaman sendiri, ElevenLabs, atau file lain) dan, di chat, code execution serta
  network egress yang aktif.
- Satu video bisa memakan puluhan menit kerja Claude. Di paket **Pro**, batas pemakaian bisa tercapai di tengah
  jalan; paket **Max** lebih lega untuk video panjang.
- Paket tidak mencakup akun/kuota Claude, akun ElevenLabs, atau komputer.
- Subtitle per kata diselaraskan otomatis; nama atau angka yang tidak biasa tetap sebaiknya dicek dengan telinga.
- Video dirender dengan Remotion, yang punya ketentuan lisensi sendiri (ringkasannya di `LICENSE.md`).
- Aturan pemakaian skill: `LICENSE.md`. Pustaka, font, dan data pihak ketiga: `CREDITS.md`.

**Sebelum upload hasil video:** putar MP4 dengan suara, lalu cek hook, sinkronisasi subtitle, fakta, volume, dan
bagian akhir.
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠