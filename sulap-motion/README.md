# Sulap Motion — skill pembuat video motion graphic untuk ChatGPT

Bikin video motion graphic cukup dengan mengobrol. Sampaikan idemu ke ChatGPT, lalu skill ini
menangani semuanya: konsep, animasi, voiceover, efek suara, hingga file MP4 yang siap diunggah.

**Versi 1.7.7** · dikembangkan dari [Bang Motion](https://github.com/bangtutorial/bang-motion)
v1.19.0 buatan Bang Tutorial (lisensi MIT). Selengkapnya di `CREDITS.md`.

## Apa saja yang bisa dibuat

| Jenis video | Durasi umum |
|---|---|
| Iklan & video promo produk | 15–40 detik |
| Intro kanal, opener, bumper | 3–12 detik |
| Kinetic typography | 10–60 detik |
| Demo aplikasi / SaaS | 20–60 detik |
| Explainer dalam 90 gaya, dari kartun dan sketsa sampai dunia 3D, pixel art, lukisan cat, papan tulis, manga, kuis, dan grafik data | 30–90 detik |

Tersedia rasio 16:9 (YouTube), 9:16 (Reels, TikTok, Shorts), dan 1:1 (feed).

Skill yang sama tersedia untuk Claude, ChatGPT, dan Gemini; unduh zip sesuai AI yang kamu pakai di menu **Download**
member area https://kelas.sulapmotion.com. Hasil tiap AI bisa sedikit berbeda, karena modelnya ikut menentukan.

## Persiapan

| Jalur | Tempat | Akun | File MP4 |
|---|---|---|---|
| **Laptop** (disarankan) | aplikasi ChatGPT di laptop → **Codex** | akun ChatGPT; Plus disarankan supaya kuotanya cukup | dirender di laptopmu, langsung masuk folder |
| **HP** | aplikasi ChatGPT, mode **Work** | paket yang sudah mendapat mode Work (per Des 2026 mulai dari Plus) | dirender di komputer jarak jauh ChatGPT, dilampirkan di chat |
| **Chat biasa** (HP atau laptop) | chat ChatGPT biasa, zip dilampirkan | paket gratis/Go pun bisa | dirender di sandbox ChatGPT, dilampirkan di chat; **hanya gaya 2D dan tanpa suara** (sandbox tanpa internet dan tanpa WebGL), kecuali kamu mengunggah MP3 sendiri |

Yang perlu disiapkan:
1. **ElevenLabs** untuk voiceover dan efek suara (opsional). Di ChatGPT suaranya lewat API key: buka elevenlabs.io →
   **Developers** → **API Keys** → buat key baru, lalu centang hanya **Text to Speech**, **Sound Effects**, dan
   **Voices** (baca). Paket gratisnya memberi 10.000 kredit setiap bulan, khusus pemakaian non-komersial.
   Key ikut tersimpan di riwayat chat, jadi pakai satu key per proyek lalu hapus di ElevenLabs sesudah selesai.
   Tanpa ElevenLabs, animasinya tetap jadi, hanya tanpa suara.
2. Jalur laptop: **Google Chrome**, **Python 3**, dan **ffmpeg** untuk ekspor MP4. Kalau belum ada, Codex akan
   menawarkan bantuan memasangnya.

## Instalasi

File zip ini diunduh dari menu **Download** di member area https://kelas.sulapmotion.com (bagian ChatGPT).
Jangan diekstrak, biarkan tetap zip.

**Laptop (Codex):**
1. Buka aplikasi ChatGPT di laptop, masuk ke **Codex**, lalu pilih folder kerja bernama **Sulap Motion**.
2. Lampirkan zip ini, lalu kirim:

   ```
   Pasang skill dari zip ini ke folder skill Codex di ~/.agents/skills/sulap-motion, lalu kabari kalau sudah siap.
   ```

3. Izinkan perintah yang diminta Codex. Render MP4 menjalankan Chrome dan ffmpeg, dan suara ElevenLabs butuh akses
   internet. Sesudah skill terpasang, mulai percakapan baru.

**HP (mode Work):**
1. Di ChatGPT, buka **Settings** → **Data controls** → **Work network access**, lalu izinkan akses internet
   (dibutuhkan untuk suara ElevenLabs).
2. Pilih mode **Work**, lampirkan zip ini di setiap chat video baru, lalu kirim prompt di bagian "Prompt untuk HP".

**Chat biasa:** lampirkan zip ini di chat baru, lalu kirim prompt di bagian "Prompt untuk HP" tanpa baris API key.
Hasilnya MP4 720p tanpa suara, dan hanya gaya 2D yang bisa dirender (ChatGPT tidak punya WebGL untuk gaya 3D). Zip yang diunggah lewat **Plugins** → **Upload plugin archive** memang dikenali sebagai
skill, tetapi skripnya tidak ikut ke sandbox chat, jadi tetap lampirkan zip-nya.

## Prompt untuk HP

Satu prompt berisi semuanya. Tempel prompt dari Katalog Style di tempatnya, lalu kirim bersama zip:

```
Pakai skill Sulap Motion dari zip ini: ekstrak, baca SKILL.md di dalamnya, lalu ikuti alurnya sampai MP4 jadi.
Pakai GSAP dan three.js salinan lokal dari zip (scripts/lib_lokal.py), jangan dari internet.
Render MP4 hemat 720p (render_mp4.py --hemat --cicil; ulangi perintah yang sama sampai selesai), lalu lampirkan MP4-nya di chat ini.
[tempel prompt dari Katalog Style di sini]
API key ElevenLabs: [tempel key]. Jangan tampilkan atau simpan key ini di berkas maupun jawaban.
```

Di laptop cukup prompt dari Katalog Style, ditambah baris API key di akhirnya bila memakai suara ElevenLabs.
Revisi dikirim di chat yang sama, tanpa melampirkan zip dan key lagi.

## Cara menggunakan

Buka chat baru untuk setiap video, lalu sampaikan lima hal ini:

1. **Jenis video**: promo, intro, explainer, …
2. **Topik atau produk** + materi bila ada (logo, foto, link)
3. **Target penonton**
4. **Durasi**
5. **Rasio**: 16:9, 9:16, atau 1:1

Cara termudah: buka **Katalog Style** di member area https://kelas.sulapmotion.com, isi brief-nya,
tekan **Salin prompt**, lalu tempel prompt itu di chat. Bisa dari HP maupun laptop.

Punya paket aset editing dan SFX? Tambahkan satu kalimat di bawah prompt tadi. ChatGPT membaca daftar isinya,
memilih SFX dan aset yang cocok dengan gayanya, dan memakai yang perlu saja. SFX dari paket didahulukan, jadi
kuota ElevenLabs lebih hemat.
- Laptop (Codex): `Pakai juga aset editing dan SFX dari folder ini: <path folder aset>`
- HP (mode Work) (lampirkan beberapa file aset atau SFX lebih dulu): `Pakai juga aset dan SFX yang saya lampirkan.`

Mau meniru gaya animasi sebuah video? Simpan videonya di satu folder (Laptop (Codex)) atau lampirkan di chat (HP (mode Work)),
lalu kirim prompt ini. ChatGPT merangkum gaya yang ditangkapnya, menanyakan yang belum jelas, lalu menyusun rundown.

Laptop (Codex):
```
Buatkan video tentang [topik video kamu] dengan skill Sulap Motion, dengan gaya yang sama seperti video referensi di folder ini: <path folder referensi>
Pelajari videonya secara mendetail sampai paham gaya animasinya dan semua teknik yang dipakai: gaya visual, warna, bentuk tokoh, caption, transisi, gerak kamera, ritme, suara, dan SFX. Jangan copy persis, cukup ambil gayanya. Cerita, kalimat, dan tokohnya buat sendiri.
```

HP (mode Work):
```
Buatkan video tentang [topik video kamu] dengan skill Sulap Motion, dengan gaya yang sama seperti video referensi yang saya lampirkan.
Pelajari videonya secara mendetail sampai paham gaya animasinya dan semua teknik yang dipakai: gaya visual, warna, bentuk tokoh, caption, transisi, gerak kamera, ritme, suara, dan SFX. Jangan copy persis, cukup ambil gayanya. Cerita, kalimat, dan tokohnya buat sendiri.
```

Contoh perintah:

```
buatkan video promo 20 detik untuk kedai kopi "Senja", sasarannya mahasiswa,
rasio 9:16 untuk Reels. tambahkan voiceover dan efek suara ElevenLabs. logo saya lampirkan.
```

```
buatkan explainer 60 detik tentang kenapa langit berwarna biru, gaya kartun, untuk anak SD,
rasio 16:9, voiceover suara perempuan yang hangat.
```

Prosesnya:
1. ChatGPT memberikan **3 pilihan konsep**, kamu tinggal pilih satu.
2. ChatGPT menyusun **naskah per adegan**, kamu tinggal menyetujui.
3. **Voiceover & efek suara** dibuat di ElevenLabs (bila tersambung). Adegan pertama diuji lebih dulu
   agar kuota hemat.
4. Animasi dibangun mengikuti audio. Di laptop, hasilnya bisa langsung kamu buka (`index.html`) di browser. Di HP,
   ChatGPT mengirim potret beberapa detik penting di chat.
5. **Revisi cukup satu kalimat**, contohnya "logonya lebih besar" atau "adegan 3 kelamaan".
6. **Ekspor MP4**: ketik `render jadi mp4`. Di laptop, file MP4 langsung masuk folder proyekmu. Di HP, MP4 720p
   dilampirkan di chat, tinggal kamu unduh.

## Isi folder

```
SKILL.md                     aturan & tahapan kerja (dibaca oleh ChatGPT)
references/
  suara-elevenlabs.md        voiceover + efek suara ElevenLabs, AUDIO_PLAN, render bersuara
  opener-konsep.md           17 konsep opener/promo
  explainer.md               90 gaya explainer
  gaya-dunia.md              tabel gaya 5–90 dan resep gaya 5–12: 8-Bit Pixel Art, Liminal Horror,
                             Lego, PS1 Game, Stickman, Low-Poly 3D, Roblox, 3D Cutaway
  gaya/                      resep gaya 13–90, satu berkas per gaya (38–90 = gaya resep tanpa contoh)
  techniques.md              tipografi, kamera, transisi, latar
  anti-ppt.md                agar hasilnya terasa video, bukan slide
  kartun-panggung.md         explainer kartun dengan karakter
  architecture.md, roadmap.md, ae-bridge-higgsfield.md
assets/                      9 starter (sudah dilengkapi modul suara)
  contoh/                    contoh lengkap gaya 5–37 (sumber gambar katalog), 16:9 dan 9:16
  lib/                       GSAP dan three.js salinan lokal (dipakai lewat scripts/lib_lokal.py)
scripts/
  render_mp4.py              ekspor MP4 bersuara (Python + Chrome + ffmpeg), 16:9 atau --tegak, --hemat (720p)
  elevenlabs_api.py          voiceover dan efek suara ElevenLabs lewat API key
  lib_lokal.py               memakai library animasi lokal, tanpa internet
  snap.mjs                   potret detik penting untuk dicek (Node 22+ + Chrome, tanpa npm)
  vo-pauses.html             mendeteksi jeda voiceover langsung di browser
  musik_main.py              musik latar buatan kode (anak, gim, properti, data), bebas dipakai komersial
  sfx_gim.py                 efek suara gim 8-bit buatan kode, bebas dipakai komersial
  export-frames.mjs, chrome-cdp.mjs, serve.py, kepala-ekspresi.py, ae/
```


## Lisensi

MIT. Lihat `LICENSE` dan `CREDITS.md`. Semua video yang kamu hasilkan sepenuhnya milikmu. Tetap
perhatikan ketentuan tiap layanan yang dipakai, misalnya aturan ElevenLabs untuk penggunaan suara
secara komersial.
