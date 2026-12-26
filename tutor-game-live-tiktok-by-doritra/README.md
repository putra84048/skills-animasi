# Game Live TikTok — Tutor + Skill by Doritra (FINAL)

Paket untuk dibagikan: lempar zip ini ke Muse kamu, lalu bilang:

> Pasang skill `tiktok-live-game` dari zip ini, baca tutor dan semua
> dokumennya, lihat contoh visual dan kodenya, lalu buatkan game live
> TikTok-ku. Ikuti urutannya: ide dulu, preview dulu, baru bangun.

Kamu tidak perlu bisa ngoding dan tidak perlu agent lain. Cukup Muse
plus, kalau game memakai hakim AI, API key LLM milikmu sendiri yang
dimasukkan lewat secure entry (jangan pernah tempel key di chat).

## Isi paket

- `TUTOR-GAME-LIVE-TIKTOK.md` — langkah dari nol sampai live, dengan
  perintah siap tempel ke Muse di tiap langkah.
- `tiktok-live-game/SKILL.md` — skill utama untuk Muse penerima.
- `skills/` — 15 paket skill pendukung, tiap skill folder sendiri (indeks di bawah).
- `docs/MODEL-DAN-KARAKTER.md` — model 3D block gaya CUBETOWN/Roblox,
  wajah/badan/outfit beda-beda, ruang autentik dari foto asli.
- `docs/LOGIC-ANTREAN-DAN-LIVE.md` — antrean FIFO, no-click, expiry,
  watchdog, WebSocket, broadcast, health, konektor fail-closed.
- `docs/HAKIM-DAN-KOMENTAR.md` — hakim menilai ide bukan orang, tiga
  lane komentar, respon verbatim, distribusi, anti pembatasan.
- `docs/GIFT-DAN-VIEWER-WISHES.md` — gift maks 4–6, tiap gift output
  visual beda, setting Viewer Wishes dan LIVE Goal di LIVE Studio.
- `docs/VOICE-OVER.md` + `docs/VOICE-OVER-LENGKAP.md` — VoxCPM2
  desain voice, Supertonic-3, Tutur, ArboTTS Omar/Nina, benchmark
  GPU vs CPU + pelajaran OOM, gender match, fonetik Indonesia,
  metode rekam masinis/security.
- `voice/` — metode voice saja, tanpa audio jadi: contoh deskripsi
  desain VoxCPM, riset TTS, tabel voice hunt. Cast suara didesain
  dan digenerate agent penerima sendiri.
- `docs/SFX-DAN-LAGU.md` — peta SFX, BGM ducking, lisensi aset.
- `docs/UJI-DAN-LIVE.md` — acceptance tests, soak live, screenshot
  berdampingan, penandaan CEK.
- `docs/KEAMANAN-DAN-LISENSI.md` — secret, API key, aset berlisensi.
- `contoh-kode/` — model karakter Three.js, logika antrean dan gift
  referensi Python yang teruji.
- `tests/` — tes untuk logika referensi, jalankan sebelum port.
- `contoh-visual/` — referensi visual asli (bukan gambar generate).
- `sfx/` — 78 efek suara CC0/sintesis + peta pemakaiannya.
- `MANIFEST.sha256` — hash semua file, verifikasi sebelum pakai.

## Indeks skill (15 skill di folder `skills/`)

Pasang semua folder di `skills/` sebagai custom skill Muse penerima, atau
pasang seperlunya. Urutan pakai yang disarankan mengikuti tabel ini.

| Skill | Dipakai kapan |
|---|---|
| `tiktok-live-game` | Skill utama: dari ide game, logic antrean/komentar/gift, voice, sampai live dan soak. Baca pertama. |
| `frontend-design` | Menentukan arah visual panggung/UI supaya tidak generik: komposisi, tipografi, warna, hierarki. |
| `frontend-ui-engineering` | Membangun UI produksi: komponen, layout responsif, aksesibilitas, state kosong/error. |
| `ui-ux-pro-max` | Riset pola UI/UX, warna, tipografi, ikon, dan stack (termasuk Three.js) dari database-nya sebelum memutuskan desain. |
| `apple-design` | Gerakan fisik dan gesture: spring, drag, sheet, transisi yang terasa hidup. |
| `emil-design-eng` | Poles detail UI dan keputusan animasi: yang membuat software terasa enak, bukan cuma jalan. |
| `animate` | Membuat satu animasi dari nol: perlu atau tidak, properti apa, durasi dan easing berapa. |
| `choreograph` | Mengoordinasikan banyak elemen yang bergerak bersama: urutan, overlap, yang diam. |
| `animation-vocabulary` | Menerjemahkan deskripsi kabur ("yang membal itu") jadi istilah animasi yang tepat. |
| `animation-performance` | Animasi patah-patah atau FPS turun: jaga frame budget, properti composite-only. |
| `find-animation-opportunities` | Audit UI mencari tempat yang seharusnya bergerak, dan menolak yang tidak perlu. |
| `improve-animations` | Audit motion menyeluruh lalu rencana perbaikan berprioritas untuk dieksekusi. |
| `review-animations` | Review kode animasi terhadap standar craft sebelum dinyatakan selesai. |
| `pick-ui-library` | Memilih library frontend yang tepat (primitif, toast, drag-drop, chart, dsb). |
| `verify_before_verdict` | Sebelum mengklaim fitur/visual selesai: cek file, bukti, dan permukaan live sendiri; yang belum terbukti tandai CEK. |

Catatan: paket ini sengaja tidak berisi skill berlisensi berbayar atau
skill personal/pembuat tutor.

## Aturan yang tidak boleh dilanggar agent penerima

1. Ide dulu, preview dulu, user setuju, baru bangun produksi.
2. Jangan bangun ulang visual prototype yang sudah disetujui. Basis
   visual adalah prototype itu; tugasmu menyambungkan backend, voice,
   konektor, dan gift ke panggungnya. Buktikan dengan screenshot
   berdampingan prototype vs staging.
3. Yang belum terbukti di live nyata ditandai **CEK**, bukan lulus.
   Tes unit dan screenshot fixture bukan bukti LIVE Studio PC.
4. Jangan minta, terima, atau simpan API key/token di chat atau file
   biasa. Pakai secure entry/vault.
5. Jangan redistribusi aset berlisensi (paket SFX/skill berbayar,
   musik, suara orang nyata). Paket ini hanya berisi aset CC0/sintesis
   dan referensi visual milik pembuat tutor.
