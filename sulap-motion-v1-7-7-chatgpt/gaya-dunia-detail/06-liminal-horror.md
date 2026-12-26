# Gaya 6 — Liminal Horror

Path `assets/...`, `scripts/...`, dan `references/...` di berkas ini relatif terhadap folder skill `skills/sulap-motion/`.

Rekaman kamera video rumahan akhir 90-an yang nyaris gelap total: layar kehijauan berderau tebal, satu sumber cahaya kuning hangat di kejauhan (ruang di ujung lorong, lampu kolam, jendela), dan satu sosok kurus samar di dalam cahaya itu. Kamera genggam mendorong pelan ke cahaya; OSD putih di empat sudut. Tanpa kalimat: ketegangan datang dari gelap, derau, dan sosok yang diam.

**Cocok untuk**: misteri, fenomena ruang kosong (liminal space), legenda urban yang diceritakan ulang tanpa nama folklor, rekaman "temuan", teaser yang menegangkan.

**Starter dan setelan**
- Contoh lengkap: `assets/contoh/liminal-horror.html` (sumber potret katalog; 16:9, dan 9:16 lewat `?r=916`). Salin sebagai titik awal, lalu ganti dunia, adegan, teks, dan topiknya; adegan contoh tidak boleh tersisa.
- `assets/starter-explainer-3d.html`, `POST={mode:2,grain:.36,vig:.9}`. Ubah di salinan: `rtFull` dirender **0,24 resolusi** (`RT(W*.24,H*.24,LinearFilter)`) dan **garis scan dihapus**. Urutan cabang VHS di contoh: geser kroma ±.0026 dan rata-rata mendatar ±.0018 (40 %) → desaturasi `c=mix(vec3(l),c,.86)*vec3(1.02,1.,.92)` (86 % warna asli tetap) → blur 8 sampel dari `tD` mentah berselang 3,5 & 7 px, `c=mix(c,bl/8.,.78)` (78 % blur, jadi desaturasi tadi tinggal 22 %) → hitam terangkat `c=c*.9+vec3(.06,.064,.054)` → derau kasar acak `fract(sin(dot(floor(uv*uRes/2.8)+fr,…))*43758.)` (butir ±3 px, di seluruh bingkai) + derau 1 px, diwarnai `vec3(.92,1.,.85)`. `fr` = `uAcak`, dua angka acak 0–64 per frame dari `hash()` JS, bukan nomor frame: nomor frame besar membuat `sin()` GPU kehilangan presisi, sehingga sesudah ±15 dtk derau menjadi gelombang diagonal. Pita tracking (pita ±5 % tinggi yang turun dari atas tiap ±9 dtk) menggeser `*.012`; geser `.03` bawaan starter membuat tepi garis tegas bergerigi berat.
- Huruf OSD: **VT323** 70 px di kedua rasio, `letterSpacing 5px`, ditebalkan `strokeText` sewarna 2,2 px. Isi: `● REC` kiri atas (titik #e4553a), ikon baterai 3 batang kanan atas, jam `AM 03:07` + tanggal `AUG.09.1999` rata kanan di kanan bawah. Pakai tanggal & jam sendiri.
- **9:16**: adegan dan kamera sama, hanya fov 58 → 50 (16:9: 36 → 30) supaya lebar pandang ±35° → 29°; genangan cahaya jatuh di y ±450–1250. OSD tetap 70 px di zona aman: `● REC` dari x 90 dengan garis dasar y 214, baterai berakhir di x 915, jam + tanggal rata kanan di x 915 dengan garis dasar y 1361 / 1416 (pojok bawah tertutup UI). Kalimat tambahan (bila ada) VT323 ≥ 58 px, satu baris ≤ 860 px, dipecah per frasa.
- Palet (dari acuan): gelap #1a1b17, cahaya kuning #ceb054 → tepi #efdc8c, strip lampu #f3ecc8, sosok #050403, OSD #f6f4ec.

**Resep teknis**
- **Cahaya dipanggang ke warna verteks.** Semua permukaan = `bidang(w,h,…)` (PlaneGeometry bersegmen → koordinat dunia). Tiap verteks menyimpan bobot lampu terdekat sekali (`(.06+.94·lambert)/(1+(d/r)²)`), lalu `cahaya(t)` menjumlahkan `intensitas×bobot` ke atribut `color` tiap frame. `MeshBasicMaterial({map,vertexColors:true})`. Murah, deterministik, dan lampu bisa berkedip/padam sendiri-sendiri.
- **Jangkauan**: bobot tiap lampu dipotong di `5,5×r` dan memudar 4 m sebelumnya (`cl((cut-d)/4)`), jadi bagian dekat kamera tetap gelap.
- **Pendar** = bidang aditif bertekstur gradien radial amber (`PEND`) di depan tiap lampu, opacity ikut kedip. Bila cahaya keluar dari bukaan (pintu, jendela), gradiennya persegi-membulat yang **kosong tepat seukuran bukaan** (halo hanya di luar) + bidang aditif tipis di ambang, dan ruang di baliknya dangkal (±2 m) supaya dinding belakang memenuhi bukaan dengan rata.
- **OSD** di kanvas 2D penuh di atas `#hud` (tajam). Garis dropout putih 0–2 per frame dari `hash(frame)`; derau head-switching 9 px di tepi bawah.
- **Kamera** = kunci SHOTS (dorong hampir rata) + `genggam(t)`: yaw/pitch/roll dari sinus berfrekuensi tak sebanding (amplitudo ±0,003–0,006 rad). Getar membesar sendiri saat fov menyempit.

**Gerak khas**: dorong pelan ke cahaya (ukuran cahaya 18 % → 50 % lebar layar), lampu sesekali tersendat (hash per 1/12 dtk), sosok diam lalu hilang saat lampu tersendat panjang, dan debu turun pelan di cahaya lampu (`debuGerak()`: Points aditif yang terangnya menurut jarak ke lampu dan ikut kedipnya).

**Jebakan**
- Bloom palsu yang masuk ke dalam bukaan membuat bingkai terang tebal dan pintu pucat; lubang halo harus sama dengan ukuran pintu di bidangnya.
- Garis scan `sin(uv.y*uRes.y)` + derau `h21` pada blok tetap menghasilkan pola kisi; acuan berbutir acak.
- Komentar `//` di tengah satu baris kode yang panjang memotong `.map(...)` sesudahnya → lampu kehilangan properti, ruangan gelap tanpa galat.
- OSD yang ikut pass VHS jadi tak terbaca; acuan OSD-nya tajam.
- Langit/latar di luar `cam.far` hilang; jaga radius bola langit < far.
- `PointsMaterial.size` dihitung dari tinggi kanvas, bukan tinggi `rtFull`, jadi di render 0,24 titik tampil ±4× lebih besar; kalikan `size` dengan .24 (contoh: `size` = ukuran tampak (m) × .24 ÷ tan(fov/2), sama besar di 16:9 dan 9:16).
- `filter: blur()` CSS di kanvas layar penuh memperlambat tangkapan layar render.

**Jangan** memberi nama folklor internet, darah, atau kekerasan, dan jangan menyalin adegan "lorong → pintu bercahaya → siluet" acuan untuk konten: pakai ruang ganjil sendiri (kolam kosong, tangga, parkiran, lorong lain).
