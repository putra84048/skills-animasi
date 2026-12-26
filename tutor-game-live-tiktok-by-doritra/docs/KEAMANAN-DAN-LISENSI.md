# Keamanan dan Lisensi

## Secret dan API key
- API key LLM/TTS, token konektor, password: hanya lewat secure
  entry/vault yang disediakan Muse. Jangan pernah minta user
  menempel secret di chat. Jangan simpan di file biasa, repo, zip
  berbagi, log, atau prompt handoff.
- Paket berbagi di-scan sebelum dikirim: tidak ada .env, token,
  cookie sesi, data pribadi, alamat server pribadi, bobot model
  berlisensi, atau aset berbayar.
- Health/operator endpoint tidak publik; auth operator kuat
  (hash password lambat, cookie Secure/HttpOnly/SameSite, rate
  limit login, cek Origin). Header keamanan di reverse proxy.
- Konektor live fail-closed dengan jendela waktu eksplisit.
- Jangan kloning suara/wajah orang nyata tanpa izin. Jangan pakai
  nama/logo brand seolah resmi; seragam profesi sebagai kostum
  kartun generik, bukan mengatasnamakan institusi.

## Lisensi aset
- Catat sumber + lisensi tiap aset (SFX, BGM, font, tekstur, model
  voice) di peta aset. CC0 bebas; CC BY wajib atribusi; OpenRAIL/
  Apache ikuti syaratnya; paket berbayar **tidak diredistribusi**
  dalam zip berbagi — pemilik lisensi meneruskan salinannya sendiri.
- Musik populer tanpa lisensi berisiko mute/strike saat monetisasi.
  Pakai BGM CC0/berlisensi jelas.
- Referensi visual kompetitor hanya untuk belajar pola; jangan
  sertakan screenshot/video kompetitor dalam paket berbagi dan
  jangan tiru aset/nama/karakternya.
- Foto/suara asli milik pemilik game boleh dipakai di gamenya;
  jangan masukkan data pribadi pemilik ke paket untuk orang lain.

## Moderasi dan platform
- Hakim menolak ide, bukan menghina orang. Tanpa kata kasar,
  ejekan fisik/identitas, atau hukuman berulang ke orang sama.
  Live bisa kena pembatasan Harassment and Bullying.
- Saring komentar sebelum tampil/dibacakan. AI disclosure lewat
  toggle TikTok. Gift tidak membeli hasil. Tampar/hukuman hanya
  kartun avatar, bukan kekerasan realistis.
