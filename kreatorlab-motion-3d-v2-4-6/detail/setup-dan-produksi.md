# Setup, instalasi, kualitas & waktu — Kreatorlab Motion 3D v2.4.6

Detail teknis dari PANDUAN.md asli (2026-12-16): kebutuhan komputer, pemasangan otomatis, cara pasang skill, proyek pertama, tabel waktu, dan kualitas render. Buka file ini dengan `muse.read` saat user bertanya soal instalasi, spesifikasi, atau estimasi waktu/kualitas.

## 1. Yang dibutuhkan

Video bisa dibuat di dua tempat, dengan gaya dan hasil yang sama:
- **Langsung di chat Claude, dari HP atau browser.** Tidak perlu laptop dan tidak perlu Claude Code. Cukup akun Claude
  dengan **eksekusi kode** dan **akses jaringan** menyala (*Package managers only* pun cukup). Untuk semua gaya,
  filmnya dirender di **Studio** (member.kreatorlab.id/studio) oleh HP atau laptopmu sendiri, dalam hitungan menit (mode
  Studio). Kalau Studio tidak bisa dipakai, film dirender di chat dan lebih lama (mode HP). Caranya: bagian 3, cara C.
- **Claude Code di komputermu.** Paling cepat. Tabel di bawah ini untuk cara ini.

| Yang dibutuhkan (di komputer) | Keterangan |
|---|---|
| **Akun Claude dengan akses Claude Code** | Paket berbayar (Pro, Max, Team, atau Enterprise) atau akun API Anthropic. Satu video bisa memakan puluhan menit kerja Claude; di paket Pro batas pemakaian bisa tercapai di tengah jalan, jadi **Max lebih lega** untuk video panjang |
| **Claude Code** | Tab *Code* di aplikasi desktop Claude, atau Claude Code di terminal. Codex (aplikasi ChatGPT), Gemini/Antigravity, dan Cursor juga bisa menjalankannya |
| **Komputer** | Paling disarankan Mac dengan chip Apple (M1 ke atas), atau PC dengan kartu grafis (GPU). Tanpa GPU tetap jalan, tapi render 3D jauh lebih lambat. Sebelum mulai, Claude mengecek komputermu dan merender tes kecil. MacBook Air atau RAM 8 GB tetap bisa: Claude otomatis memakai **mode hemat** (lihat "Kualitas & kecepatan render") |
| **Node.js 22.18 atau lebih baru** | Dipasang otomatis kalau belum ada (bagian 2). Diuji dengan versi 24 LTS |
| **ffmpeg + ffprobe** | Dipasang otomatis kalau belum ada. Untuk membaca voice-over dan mengolah audio video final |
| **whisper.cpp** (pembaca kata di VO) | Dipasang otomatis saat kamu pertama kali mengirim VO (model ±550 MB). Membuat teks dan adegan pas dengan kata-katamu, jadi cukup kirim VO |
| **Ruang disk** | Minimal 5 GB kosong. Setiap proyek memakai sekitar 1,2 GB |
| **Internet** | Untuk mengunduh paket (±370 MB) dan browser render (±170 MB) di proyek pertama |

Bagian teknis yang dipasang Claude di tiap proyek (versinya dikunci, kamu tidak perlu mengurusnya): Remotion 4.0.539,
three.js 0.186.1, React 19.2.3, @react-three/fiber 9.8.2, TypeScript 5.9.3, dan Chrome Headless Shell untuk merender.

## 2. Node.js, ffmpeg, dan whisper.cpp: dipasang otomatis

Kamu **tidak perlu memasang apa pun sendiri.** Di proyek pertama, AI-nya mengecek komputermu. Kalau ada yang belum ada,
ia memasangnya sendiri setelah minta izin sekali:

- tanpa hak admin dan tanpa password, tanpa Homebrew atau winget;
- semuanya masuk ke satu folder `.kreatorlab` di folder pengguna, jadi program lain di komputermu tidak terganggu;
- sekali saja, sekitar 1–3 menit (±150–600 MB), plus model whisper ±550 MB saat kamu pertama kali mengirim VO;
- jalan di Mac (chip Apple atau Intel), Windows 10/11, dan Linux.

Kalau aplikasinya minta izin akses internet atau izin menulis di luar folder kerja untuk perintah itu, setujui saja.
Sudah punya Node.js 22.18+ dan ffmpeg? Tidak ada yang dipasang ulang. Mau hapus lagi nanti? Hapus folder `.kreatorlab`
di folder penggunamu (di Mac/Linux juga baris bertanda `# Kreatorlab tools` di `~/.zshenv`).

## 3. Pasang skill

ZIP-nya berisi satu folder: **`kreatorlab-motion-3d`** (dengan file `SKILL.md` di dalamnya).

**Cara A — upload di aplikasi Claude**
1. Buka Claude (aplikasi desktop atau claude.ai) → **Customize** → **Skills** → tombol **+** → **Create skill** →
   **Upload a skill**.
2. Pilih file ZIP skill ini (tidak perlu diekstrak).
3. Pastikan skill **kreatorlab-motion-3d** aktif.
4. Buka Claude Code dengan akun Claude yang sama (tab **Code** di aplikasi desktop, atau terminal), lalu ketik
   `/kreatorlab-motion-3d`. Tanpa laptop? Langsung pakai di chat Claude: cara C di bawah.

Skill dari akun Claude ikut termuat di Claude Code versi **2.1.273 atau lebih baru**, selama Claude Code login dengan akun
yang sama (bukan API key). Kalau `/kreatorlab-motion-3d` tidak muncul, perbarui Claude Code atau pakai cara B.

**Cara B — salin folder (Claude Code)**
1. Ekstrak (unzip) file ZIP-nya.
2. Salin folder **`kreatorlab-motion-3d`** ke folder skill pribadi Claude Code:
   - **macOS:** `~/.claude/skills/`. Di Finder tekan **⌘⇧G**, ketik `~/.claude/skills`, lalu tempel foldernya. Kalau
     folder `skills` belum ada, buat dulu.
   - **Windows:** `C:\Users\<nama-kamu>\.claude\skills\`
3. Hasil akhirnya harus berupa `~/.claude/skills/kreatorlab-motion-3d/SKILL.md`.
4. Tutup lalu buka lagi Claude Code, kemudian ketik `/kreatorlab-motion-3d`.

**Punya versi lama skill ini** (nama lamanya ada di CHANGELOG.md)? Hapus atau nonaktifkan dulu yang lama, supaya Claude
tidak bingung memilih. Alat yang sudah terpasang, proyek lama, dan brand kit lamamu tetap terpakai.

**Cara C — dari HP, tanpa laptop (mode HP, v2.4.0)**
1. Upload ZIP skill di Claude seperti cara A (bisa dari browser HP di claude.ai).
2. Di **Settings → Capabilities**, nyalakan **eksekusi kode** dan **akses jaringan**. *Package managers only* sudah cukup;
   *All domains* lebih lengkap (model pewaktu kata juga bisa diunduh).
3. Kalau mau suara ElevenLabs: **Customize → Connectors**, cari **ElevenLabs**, Connect, login.
4. Buka chat baru, ketik `/kreatorlab-motion-3d`, lalu tulis ide atau kirim VO-mu seperti biasa.

**Mode Studio (v2.4.3).** Untuk semua 29 gaya, Claude menulis film, mengecek gambarnya, dan membuat suaranya di chat
seperti biasa, tapi tidak merendernya di sana. Hasilnya satu file `…-studio.zip`.
1. Simpan file itu.
2. Buka **member.kreatorlab.id/studio → Buka file film**, lalu pilih filenya.
3. Tekan **Render**: *Ringan* untuk cek cepat, *HD* untuk hasil akhir.

Yang merender HP atau laptopmu sendiri, jadi selesai dalam hitungan menit, dan videonya bisa langsung disimpan. Gambar
dan suaranya sama dengan hasil render di komputer. CERDIK tampilan PRO mengunduh foto tekstur sekitar 150 MB saat render;
pakai Wi-Fi. Di aplikasi Gemini dan AI lain yang tidak jalan di komputermu sendiri, hasilnya juga langsung file Studio. Di komputermu sendiri videonya langsung jadi MP4; kalau komputernya tanpa kartu grafis, AI-nya
menawarkan pilihan sebelum render: dirender di sana (lebih lama) atau lewat file Studio. Studio ada di member area dengan akses All Access. Mau tetap
dirender di chat? Bilang *"render di chat saja"*. Revisi tetap di chat yang sama: Claude mengubah filmnya lalu memberi
file baru.

**Mode HP (gaya lainnya).** Videonya dibuat di komputer milik Claude, bukan di HP-mu. Gaya, naskah, dan hasilnya sama
dengan Claude Code; bedanya cuma waktu: komputer itu tidak punya kartu grafis dan hanya 1–2 CPU, jadi render **jauh lebih lama daripada di
komputer**. Berapa lama tergantung gaya dan mesin chat-nya: adegan ringan bisa belasan menit untuk video 40 detik,
adegan 3D penuh (misalnya NEKAT) bisa beberapa jam. Claude mengukurnya sendiri setelah bagian pertama, lalu menyebut
perkiraannya. Claude bekerja beberapa menit sekali jalan. Kalau ia berhenti di tengah, balas **lanjut**; bagian yang
sudah jadi tetap tersimpan. Begitu selesai, videonya muncul di chat: ketuk untuk memutar, lalu simpan ke galeri.

Tiga hal yang perlu diingat:
- **Satu video, satu chat.** Revisi ditulis di chat yang sama. Chat baru mulai dari nol (pemasangan diulang).
- **Video lebih dari 1 menit dibuat 30 fps di chat** (separuh jumlah gambar, jadi separuh waktu render; gerakan dan
  suaranya sama). Mau tetap 60 fps? Bilang saja (waktunya 2×).
- **Kalau perkiraannya panjang** (lebih dari ±1 jam), Claude menawarkan bagian pendek dulu: 30–45 detik pertama, atau
  untuk gaya berseri seperti NEKAT, PART ±45 detik yang jadi satu per satu. Kamu yang memilih; kalau diam, Claude tetap
  mengerjakan video utuhnya.
- **Akun Free** bisa kehabisan kuota pemakaian di tengah video panjang. Video pendek atau per PART lebih aman.
  Kalau punya laptop dan paket berbayar, Claude Code di laptop lebih cepat. Ini pilihan, bukan syarat.

**Perkiraan waktu (Mac Apple Silicon)**

| Tahap | Waktu |
|---|---|
| Persiapan proyek pertama | 2–15 menit (tergantung internet) |
| Gaya dengan sutradara sendiri, dari VO sampai final | ±10–45 menit kerja Claude (CHARACTER FLOW ±5–15 menit untuk VO 30–40 detik; CINÉSTORY ±20–45 menit untuk VO ±1 menit; lebih lama kalau tempat atau benda baru harus dibuat dulu) |
| Gaya klasik: membangun adegan baru | puluhan menit sampai sekitar 1 jam, termasuk perbaikan |
| Render preview 30 detik | ±20 detik |
| Render final 30 detik | ±1–3 menit di Mac kelas Pro; ±5–10 menit di MacBook Air (kualitas standar) |
| Render final 110 detik | ±4–10 menit di Mac kelas Pro; lebih lama di laptop ringan |

### Kualitas & kecepatan render

Sebelum render final, Claude merender 1 detik dulu lalu memberi tahu perkiraan waktunya ("Render sekitar 8 menit").
- **Kualitas standar** (otomatis): 1080×1920, 60 fps, tepi gambar dihaluskan. Di layar HP hasilnya praktis sama
  dengan kualitas maksimal, tapi sekitar 2× lebih cepat.
- **Mode hemat** (otomatis di laptop ringan, misalnya RAM 8 GB, atau kalau perkiraan lebih dari ±20 menit): efek
  bayangan halus dan blur kedalaman dimatikan supaya cepat selesai. Ukuran dan fps tetap sama.
- **Kualitas maksimal**: bilang "pakai kualitas maksimal". Gambarnya digambar lebih besar lalu diperkecil, sedikit
  lebih halus di tepi kalau di-zoom, tapi sekitar 2× lebih lama. Paling cocok untuk Mac kelas Pro/Max.

Komputer yang lebih lemah akan lebih lambat. Render final yang terhenti bisa dilanjutkan; bagian yang sudah selesai
dipakai ulang.

## 11. Lisensi dan bahan

- Syarat pemakaian skill ini ada di **LICENSE.md** (video buatanmu milikmu; skill-nya tidak boleh dijual atau dibagikan
  ulang). Lisensi pustaka, font, data, dan alat pihak ketiga ada di **CREDITS.md** — perhatikan terutama ketentuan
  Remotion untuk perusahaan dengan lebih dari 3 karyawan.
- Paket ini tidak berisi musik, voice-over, model 3D, foto, atau logo pihak ketiga. Tokoh, tempat, benda, musik, dan efek
  suara dibuat oleh kode.
- Voice-over (misalnya ElevenLabs), musik, logo, dan gambar yang kamu berikan harus milikmu atau berlisensi. Cek syarat
  komersial paket ElevenLabs-mu. Suara sementara dari macOS disediakan Apple untuk komputermu; untuk video komersial,
  pakai suara rekaman atau berlisensi.
- Jangan meminta tiruan merek, produk, karakter, atau game yang dilindungi hak cipta.
