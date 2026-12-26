# Daftar periksa sebelum diserahkan — Sulap Motion

Centang semua item sebelum menyerahkan hasil.

- [ ] Style brief (tema, palet dari brand, font display berkarakter, satu bahasa latar, tanda
      tangan gerak, momen spesial) sudah ditulis dan disetujui SEBELUM kode
- [ ] Tidak tersisa placeholder starter (abu-abu, font sistem, nebula bila arah gayanya lain) dan
      kulit referensi dipakai hanya bila user meminta gayanya ditiru; kalimat, tokoh/logo, dan potongan
      video referensi tidak disalin
- [ ] Berbeda dari opener/promo sebelumnya: minimal tiga dari palet, font, bahasa latar, tanda
      tangan gerak
- [ ] Opener/promo: tiga kandidat konsep ditulis dan satu dipilih; sidik jari struktur tercatat dan
      berbeda dari opener sebelumnya; paling banyak dua komponen kanonik (teks zoom → keluar kiri,
      tiga tile, input diketik, push-through, light leak, logo + CTA di tengah), masing-masing
      memang dibutuhkan konsep (`references/opener-konsep.md`); tidak menyalin contoh konsep
      (pembuka/penutup berbeda dari contohnya, ≤ 1 momen ✦ yang ditransformasi, palet dan bentuk
      dari brand user)
- [ ] App/SaaS: minimal satu babak UI yang hidup — dirakit, dipakai, menghasilkan — dari komponen
      produk user, bukan screenshot diam yang di-zoom (`references/opener-konsep.md` bagian animasi
      UI); bila demonya terasa kaku, klik yang penting diikuti kamera (dekat → klik → mundur/geser),
      tidak di setiap klik (`techniques.md` §8)
- [ ] Teks hidup (Hukum #4): sentence case bobot 500–600, penekanan jelas, tanpa titik otomatis
      (tanda baca hanya bila mengubah makna/irama), ukuran/arah/posisi berganti antar adegan;
      kapital-tebal hanya di satu adegan. Sorotan kata hanya bila dipilih di style brief (bukan
      otomatis di tiap kalimat, bukan pill + bintang warisan proyek lain)
- [ ] Latar mengalah (Hukum #4): di bawah teks luminance ≤ 25 % atau ≥ 80 %, elemen latar redup
      dan berwarna gelap di area teks; uji grayscale — tidak ada latar seterang huruf
- [ ] Transisi dipasang di batas yang membutuhkannya; tidak otomatis semua batas diberi efek dan
      tidak juga semua efek dibuang. Objek penyapu punya makna di dalam adegan; kecepatan,
      amplitudo, dan jedanya sudah dicek.
- [ ] Permukaan latar dari menu §7d: ≥ 2 lapis (dasar + cahaya/tekstur/blob), warna dari palet —
      bukan flat satu warna, bukan hitam/putih murni
- [ ] Gaya render objek satu keluarga (§7e), atau pergantiannya dijadikan momen
- [ ] Opener berfoto: sumber foto disepakati user (foto user / generate MCP / stok berlisensi), wajah
      fiktif bila di-generate, logo/teks brand ditambahkan lewat kode, foto dianimasikan (pop,
      parallax, wadah) — bukan sekadar Ken Burns
- [ ] Bila memakai butiran: butirannya masih tampak di MP4 hasil encode dan
      gradiennya tidak banding
- [ ] Bila memakai video: klip dipasang lewat `clip()` (tanpa `autoplay`/`loop`), dibungkus elemen
      yang dianimasikan, sumbernya disepakati user, folder `assets/` disebut saat penyerahan, dan
      detik yang berisi klip sudah dipotret (`snap.mjs`)
- [ ] Gerak latar diambil dari menu §7c dan BERBEDA dari proyek sebelumnya; tidak ada batang/garis
      melintas menyamping kecuali bertema kecepatan/aliran dan belum dipakai di proyek sebelumnya
- [ ] Latar bergerak di setiap adegan (tidak ada latar diam); pergantian warna latar boleh kapan
      saja asalkan pemicunya terlihat
- [ ] Lolos 8 poin "Larangan struktural" (bukan section yang di-fade, ada benang merah visual,
      ≤ 2 lapis teks, gerak di setiap detik, transisi bervariasi, starter yang tepat, bukan
      miniatur zoom < 1,08, bukan kerangka template)
- [ ] Tidak ada player di layar; autoplay; loop; `?debug=1` untuk scrub
- [ ] Opener: satu gagasan utama tanpa tumpukan badge; explainer: satu peristiwa boleh memuat
      beberapa beat dan objek yang saling berkaitan.
- [ ] Kamera, cut, dan gerak objek dipilih sesuai konteks; tidak harus menggerakkan kamera di tiap
      segmen. Saat kamera bergerak, seluruh dunia ikut bergerak.
- [ ] Tidak ada jeda panjang yang mati: babak tanpa aksi objek yang besar mendapat perubahan ukuran
      shot ke elemen (wide ↔ medium close-up ↔ close-up) atau push pelan; napas kamera saja tidak
      dihitung. Label layar berada di luar rig, tidak terpotong zoom
- [ ] Motion blur berarah pada semua teks yang masuk/keluar
- [ ] Latar tumbuh dari tema (tidak otomatis gelap; terang bisa berupa gradien, warna lembut, blok
      warna, kertas), punya kedalaman (bukan satu warna flat), TIDAK lebih ramai daripada subjek;
      pergantian latar ditetapkan per segmen di style brief dan, bila ada, terjadi di balik
      wipe/cut
- [ ] Glow dipakai pada objek (tile, bar, ikon dekorasi) — judul teks tetap BERSIH (putih penuh +
      drop shadow tipis), kecuali user meminta lain
- [ ] Font display ≠ font mockup UI; mockup memakai font asli produknya (konsep klaim → cara →
      hasil: semua teks memakai font UI produk)
- [ ] Nol pemakaian `Date.now()` / `Math.random()` di jalur render
- [ ] Sudah dipotret di detik-detik penting (snap.mjs / ?debug=1) dan diperiksa dengan mata — bukan
      render penuh; MP4 hanya bila diminta
- [ ] Ada audio? Halaman diam di frame awal bila autoplay diblokir dan mulai bersama audio pada
      interaksi pertama — tidak pernah jalan tanpa suara; tanpa file peluncur (`.cmd`/`.bat`)
- [ ] Explainer kolase: kamera punya koreografi (close-up → meluncur → zoom out), bukan cuma elemen
      in/out — lihat explainer.md "Kamera explainer". Kartun panggung: tidak ada frame dengan zoom
      < 1,08; kamera hanya bergerak di dalam panggung; antar panggung memakai cut atau geser
      96/72 px
- [ ] Kartun panggung: sendi diputar lewat proxy transform manual (tidak ada
      `transformOrigin`/`rotation` GSAP pada sendi, tidak ada tween `x/y` pada grup ber-`translate`);
      setiap panggung ≥10 benda bergerak; nol caption; kepala raster punya varian kedip + ekspresi
- [ ] Build via bridge AE: CAM di-nol-kan sebelum parenting, seluruh layer dunia ber-parent ke CAM,
      layer dibuat dari belakang → depan, keyframe bagian tubuh dalam ruang induk, contact sheet
      tiap panggung + master sudah diperiksa, pesan penutup memuat Ctrl+S + hapus comp uji +
      perintah aerender (`references/ae-bridge-higgsfield.md`)
- [ ] Audio: `vo-script.md` tersimpan (naskah + suara/id/model); VO & efek suara dibuat SEBELUM
      animasi dan timeline mengikuti durasinya; semua file di `assets/audio/`; `AUDIO_PLAN` terisi;
      musik hanya bila diminta atau dipakai resep gaya, berlisensi (`references/suara-elevenlabs.md` §5). Tanpa ElevenLabs: pesan
      penutup berisi naskah VO lengkap + ajakan mengirim audio untuk disinkronkan
- [ ] Revisi satu kalimat: hanya target yang diubah, detik yang berubah dipotret ulang, perubahan
      dilaporkan dalam satu kalimat
- [ ] MP4: render uji `--sampai 8` sebelum render penuh; hasilnya memiliki track audio bila
      `AUDIO_PLAN` terisi
- [ ] Explainer: gaya, rasio, durasi, dan audio sudah ditanyakan dalam SATU pertanyaan (kecuali yang
      sudah disebut user) sebelum menulis kode; durasi mengikuti brief/VO; jumlah adegan mengikuti
      konteks, bukan durasi ÷ 6
- [ ] Rasio default 16:9 / menyesuaikan layar; 9:16 hanya bila diminta. Tanpa subtitle/caption
      kecuali diminta. Tata letak referensi (panel, subtitle) ditiru hanya bila user meminta gayanya ditiru
- [ ] Explainer bertopik aksi/kecepatan: satu subjek hadir dari awal hingga akhir, latar terus
      mengalir, angka hidup di dalam dunia (subjek melintas di depannya) — lihat explainer.md "Gaya
      ketiga: aksi kontinu"
- [ ] Sudut pandang berganti: tidak ada tiga adegan berurutan dengan sudut yang sama; setiap fakta
      mendapat instrumennya (speedometer, peta, profil ketinggian, balapan di peta, interior, tampak
      depan) — lihat explainer.md "Sudut pandang WAJIB berganti"; kamera bernapas
- [ ] Tidak ada teks di bawah 30 px pada panggung 1080 (body ≥ 44, label ≥ 34, kredit ≥ 30) —
      ditonton di HP; teks hantu & anotasi bervariasi, tidak selalu outline / lingkaran putus-putus
- [ ] Explainer: setiap orang/perusahaan/tempat/produk yang DISEBUT muncul fotonya di adegan itu
      (lihat explainer.md → "Entitas yang disebut")
- [ ] `index.html` bisa langsung dibuka lewat `file://` (klik dua kali) tanpa server — CSS/JS
      inline, tidak ada `src` module lokal
- [ ] Angka yang berubah setiap frame (jam, counter) memakai `font-variant-numeric:tabular-nums` +
      `min-width` agar lebar wadahnya tidak berubah-ubah
