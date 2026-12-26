# Uji Penerimaan dan Live

## Prinsip bukti
Tes unit lulus dan screenshot fixture rapi **bukan** bukti live.
Tiga tingkat bukti, jangan dicampur:
1. **Unit/logika** — antrean, dedupe, timeout, gift, sanitasi nama.
2. **Render staging** — screenshot/video panggung yang benar-benar
   dirender dari event fixture lokal. Dilabel fixture.
3. **Live nyata PC** — LIVE Studio, komentar/gift/share asli,
   audio terdengar di PC, soak 30–60 menit.
Yang belum sampai tingkat yang disyaratkan ditandai **CEK**.
Menghilangkan kata CEK demi terdengar beres adalah pelanggaran.

## Acceptance tests baku (sesuaikan nama game)
1. No-click: autoplay diblokir, 20 komentar selesai ditampilkan,
   antrean habis, tidak ada burst SFX saat audio terbuka.
2. Nama aneh (@, kurung, emoji, 200 karakter): vonis/voice tetap
   jalan, tidak membakar panggilan model berulang.
3. Voice/judge gagal atau lambat: timeout, tepat satu event
   terminal per ID, text-only/skip, antrean lanjut.
4. Reconnect + restart backend saat pending: pulih ≤25 detik,
   pending tidak hilang, counter tidak dobel.
5. Gift prioritas saat outcome/pembicara: menyela <2 detik, yang
   terinterupsi diulang utuh, urutan berikutnya benar.
6. Burst gift/like/join: banner cap, kamera kembali, tidak macet.
7. Health: lokal 200 segar, publik 403, health jujur saat task mati.
8. Konektor fail-closed: jendela kosong/kedaluwarsa/NaN/inf ditolak.
9. Tiap gift: screenshot/video efeknya, pengirim terlihat berperan
   (duduk di takhta, kaki di kursi terlihat, frame ruang spesial
   asli), durasi efek sesuai janji menu.
10. Stasiun/acara/terminus end-to-end: urutan pengumuman sebelum
    tiba, bel asli terdengar, pintu, semua turun di terminus,
    arah balik, pemain baru naik.
11. Security/penegak: teguran spesifik tanpa mengulang komentar,
    suara tidak kepotong, tampar hanya pelanggaran maks 1x/sesi.
12. Soak live terawasi 30–60 menit di PC: tidak ada freeze >45
    detik, stempel terbaca, suara terdengar, memori visual terbatas,
    distribusi hasil dicatat per 20.

## Screenshot berdampingan
Sebelum klaim visual setara: prototype yang disetujui vs staging,
sudut dan momen yang sama. Kalah jauh (datar, kosong, karakter
seragam) = belum selesai. Agent produksi tidak boleh menggambar
ulang prototype; tugasnya menyambungkan backend ke panggung itu.

## Live pertama
- Jendela konektor eksplisit disetujui pemilik, pemutus otomatis.
- Link source URL segar (cache-bust), suara menyala, Always keep
  active, portrait 1080×1920, FPS 30, bitrate stabil tanpa warning.
- Viewer Wishes/LIVE Goal diset pemilik sebelum Go Live.
- Pantau dari panggung publik + operator: antrean, counter,
  distribusi, banner gift nyata, audio. Catat menit kejadian.
- Jangan ubah judge/voice/gift di tengah live. Jangan spam retry
  agent yang kena rate limit; kerjakan paket delta sambil menunggu.
- Selesai live: konektor dimatikan dan diverifikasi, rekap CEK dan
  perbaikan ditulis sebelum live berikutnya. Live pendek yang
  jujur lebih berharga daripada live panjang yang macet diam-diam.
