# SFX dan Lagu

## Peta SFX ke momen
Tiap momen penting punya suara, dan petanya tertulis (file → momen
→ durasi → sumber/lisensi). Lihat `sfx/PETA-SFX.md` untuk 78 SFX
di paket ini. Kelompok momen baku:
- Stempel/kartu hasil (hantaman kertas, versi terima vs tolak).
- Terbang/diusir (whoosh, boing, slide whistle, mendarat).
- Gift (koin kecil/besar, fanfare, sparkle, boom gift terbesar).
- Antrean/komentar (pop masuk, ding sorot, typewriter subtitle).
- Dunia (gerbang berderit, kentongan, ayam, burung, hujan, langkah).
- Ketegangan (drumroll, heartbeat, riser, record scratch).
- Acara (pagar roboh, kembang api, pohon tumbuh, patung fanfare).
SFX yang sama untuk semua momen terasa murah; variasi 2 versi per
momen penting (empuk vs galak) membuat dunia terasa hidup.

## Aturan pemutaran
- SFX di bawah suara bicara; BGM ducking otomatis saat ada dialog,
  naik lagi sesudahnya. Tanpa UI musik di panggung.
- BGM loop crossfade mulus, genre ringan yang tidak melawan tema
  (contoh terbukti: 8bit bossa CC0). Cek lisensi BGM untuk live
  monetisasi sebelum pakai; lagu populer tanpa lisensi = risiko mute.
- Suara tempat asli dari user (bel stasiun, kentongan asli, ambience
  pasar) dipakai **apa adanya**, volume jelas, ducking di bawah
  pengumuman, fade saat berangkat. Versi sintetis yang tidak mirip
  akan ditolak; jangan tawarkan sintetis lagi setelah ditolak.
- No-click: SFX saat AudioContext suspended didrop, bukan ditumpuk.
  Bel/suara penting dijaga watchdog pemutaran ulang selama fase-nya,
  dan ketukan apa pun meng-unlock audio. Buktikan elemen audio
  benar-benar jalan (paused=false, currentTime maju), bukan hanya
  file terpasang di kode; bunyi di telinga pemilik tetap CEK.
- Loudness dinormalisasi konsisten (mis. -16 LUFS), true peak aman.
- Fetch SFX dengan timeout dan preload momen yang akan datang
  (teguran+bentakan di-preload selagi tokoh berjalan).

## Lisensi aset di paket ini
78 SFX di folder `sfx/` berasal dari Kenney (CC0), OpenGameArt CC0,
dan sintesis prosedural — bebas dipakai termasuk monetisasi, tanpa
atribusi wajib. Sepuluh file dari paket SFX berbayar yang ada di
paket tutor versi lama **sengaja dicabut** dari paket final ini
karena lisensinya tidak mengizinkan redistribusi. Aturan umum:
aset berbayar/berlisensi tidak ikut dibagikan; pemilik meneruskan
salinannya sendiri ke agent/servernya bila memang punya lisensi.
Selalu catat sumber+lisensi tiap aset di peta SFX.
