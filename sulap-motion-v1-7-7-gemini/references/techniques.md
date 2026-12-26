# Teknik — resep efek yang sudah diuji

Semua resep ditulis umum; angkanya titik awal yang terbukti nyaman, bukan aturan mati. Font, warna,
dan konten selalu mengikuti brand user. Dokumen ini menyimpan aturan yang dipakai di setiap video;
kode lengkap, tabel menu, dan angka rinci ada di file detail (lihat ## Detail Files).

Prinsip lintas-resep, ditetapkan sekali di style brief dan berbeda dari proyek sebelumnya: bentuk
penekanan kata, bahasa gerak latar, gaya render objek, dan gaya tanda baca. Menyalin kulit proyek
sebelumnya (pill + bintang yang sama, streak horizontal yang sama, keluarga render yang sama) adalah
kegagalan, bukan konsistensi.

## Tipografi hidup

Opener yang kaku selalu kapital, bobot 800, font lebar, selalu di tengah, stagger sama, tanpa
penekanan. Opener yang hidup: sentence case bobot 500–600, satu kata kunci ditekan per kalimat,
ukuran dan arah masuk berganti tiap adegan, sebagian kalimat dekat objeknya, adegan gelap–terang
berselang.

Aturan keras:
1. Kapital + 800 + font lebar hanya untuk satu adegan penekanan, bukan semuanya.
2. Sorotan kata **opsional**, dipilih di style brief — bukan bawaan. Bentuknya dari menu
   (`tanpa`, `pill`, `under`, `marker`, `box`, `color`, `strike`), satu bentuk per video, tidak
   harus di setiap kalimat; ornamen (bintang/titik/petir) hanya bila bentuk brand menuntutnya.
   Pill biru mengembang + sparkle adalah tanda tangan satu proyek, bukan aturan. Tanpa sorotan,
   penekanan datang dari urutan kata, ukuran/bobot, redup→penuh, jeda, atau objek di samping kata.
   Yang ditolak: kalimat datar tanpa penekanan apa pun.
3. Dua adegan berurutan tidak boleh sama dalam ukuran (sm/md/lg/xl), arah masuk (`inUp`/`inLeft`),
   dan posisi (tengah / dekat objek / kiri-atas).
4. Kalimat panjang dipecah dua baris dengan bobot berbeda (500 lalu 600), atau baris kedua muncul
   menyusul sebagai `.txt2`.
5. Judul, klaim, frasa pendek **default tanpa titik** (terutama ≤4 kata/satu baris). Tanda baca
   hanya bila mengubah makna/irama: `?` pertanyaan sungguhan, titik untuk dua kalimat pendek
   disengaja, `!` sangat jarang. Bila dipakai, ia elemen terpisah yang muncul terakhir — jangan
   menambah titik hanya karena resep menyediakan `popDot`.
6. Teks yang melekat pada objek diletakkan di sisinya, bukan dipaksakan ke tengah di atas objek.

Urutan kalimat bersorotan: pintu teks → `mark()` 0,4–0,6 dtk kemudian → `popDot` tanda baca 0,25 dtk
setelahnya, hanya bila kalimatnya memang bertanda baca. Hanya `.txt` yang dipecah per huruf;
sorotan dan tanda baca punya tween sendiri. CSS/JS lengkap (`inUp/inLeft/outUp/outLeft/mark/popDot`,
kelas `.line/.hl` semua varian): `techniques-detail/tipografi-lengkap.md`.

## Kontras: latar mengalah pada teks

- Area teks: luminance latar ≤25% (gelap, teks putih) atau ≥80% (terang, teks ink). Latar ramai →
  `.pocket` radial gelap 55%→transparan di bawah teks, menyala bersama teks.
- Elemen latar: warna sisi gelap palet (bukan putih), opacity ≤.35 di area teks, ≤40 elemen terang
  terlihat, ukuran kecil. Bloom threshold ≥.55, hanya untuk objek.
- Uji: potret frame judul penuh → grayscale; bagian latar seterang huruf = terlalu ramai. Tanpa
  teks, latar harus terasa tenang, bukan "menarik".
- Selang-seling gelap–terang antar adegan memberi kontras lebih kuat daripada efek di dalam adegan.

## Motion blur berarah

`filter: blur()` CSS mengabur ke segala arah ("tidak fokus"); blur ala AE searah gerak via
`feGaussianBlur stdDeviation="x y"`. Tween 30→0 saat masuk, 0→50 saat keluar, sumbu mengikuti arah;
perlebar kotak filter (-70% / 240%) agar ekor tidak terpotong; pasang saat tween mulai, lepas
(`filter:'none'`) saat selesai — filter SVG permanen mahal karena dirasterisasi ulang tiap frame.
Kode: `techniques-detail/tipografi-lengkap.md` §2.

## Kamera: ukuran shot & push-through

"Zoom in-out" = pergantian ukuran shot, bukan napas kamera. Napas ±4–5% per adegan hanyalah lapisan
dasar yang selalu aktif (drift `sine.inOut`, arah bergantian, tanpa lompatan).

Kosakata shot, dihitung dari ukuran elemen (bukan angka tetap): **wide** (seluruh komposisi),
**medium close-up** (elemen utama + sedikit konteks, ⅓–½ frame), **close-up** (satu elemen/detail
mendominasi frame). Titik fokus = elemen yang sedang bercerita; kamera menyambut, bukan mengejar.
Pola lazim: dekat ke A → wide → dekat ke B, ukuran divariasi. Dua tempo: perpindahan shot (ringkas,
ease in-out) dan push pelan saat menahan (lambat, `sine`) — penutup logo/CTA tetap diberi push
pelan, jangan dibekukan. Di titik cut kamera boleh langsung lahir dalam close-up. Hindari
bolak-balik lebih cepat daripada kecepatan membaca; teks muncul setelah kamera tiba.

Lapisan: elemen dunia ikut ter-zoom; label/caption/HUD di luar rig agar tidak membesar/terpotong.
Satu sistem skala per pembungkus — bila memakai `shot()`, jangan sekaligus men-tween `scale`
`#world` dari napas/push-through; tumpuk napas di dalam `applyCam`. Dunia/latar lebih lebar dari
frame (overscan). Periksa di puncak tiap shot: teks tidak terpotong, tepi dunia tidak tersingkap,
aset raster tajam untuk skala close-up. Rig `CAM/shot/cutTo/frameOn/applyCam`: 
`techniques-detail/kamera-dan-transisi.md` §3b.

Push-through adalah transisi, jatah ±1 kali per video, hanya bila ada alasan (menyelam ke layar
mockup, masuk lubang logo): dorong masuk `power2.in` ke teks yang pergi → cut → tarik mundur
`power3.out` dari teks baru berskala berlebih; `transformOrigin` diarahkan ke posisi teks. Lompatan
scale di cut tak terlihat karena frame kosong/tertutup leak. Zoom demo UI (§8) bukan efek kejutan
dan tidak dihitung dalam jatah ini.

Pan 3D menyusuri kalimat: khusus 1 (maksimal 2) segmen — kalimat lebih lebar dari frame, kamera
menyusurinya (`xPercent` + `rotateY` berayun), kata menunggu redup ±20% lalu menyala saat dilewati,
`camX` WebGL bergeser searah untuk paralaks. Kode: `techniques-detail/kamera-dan-transisi.md` §4.

## Transisi antar adegan

Ditolak: whip translasi (celah hitam, "pindah halaman"), spin/yaw/roll mengagetkan, balok/persegi
warna datar menyapu penuh frame, garis tipis menyapu, satu jenis diulang di setiap cut.

Urutan prioritas: (1) kamera bernapas selalu aktif; (2) koreografi beririsan — elemen lama keluar
cepat (`power2.in`, blur berarah) sementara elemen baru masuk, irisan waktunya yang membuat
perpindahan hidup; (3) object wipe hanya bila objeknya bermakna dan bervolume (kartu kaca, logo
ekstrusi, tile) menyapu dekat lensa dan menutup frame tepat di cut — waspadai tween lama pada
properti ornamen yang sama; (4) zoom beralasan seperti push-through di atas.

Dalam satu video minimal dua jenis transisi, minimal satu berkedalaman (3D/perspektif), wipe
maksimal dua kali. Menu 9 transisi (push-through 3D, kartu `rotateY`, objek bervolume, sapuan
cahaya 40–60% — bukan 100%, mask reveal bentuk brand, whip berblur, rack focus, koreografi tanpa
cut, ganti latar di balik #1–#5) dan transisi tanpa-cut yang dibawa objek: menu lengkap di
`kamera-dan-transisi.md` §4b dan `opener-konsep.md` → "Menu transisi yang dibawa benda". Bidang
warna palet yang menjadi latar babak berikutnya (logo tetap, warnanya berbalik di garis bidang)
boleh, maksimal dua kali — itu bukan balok dekoratif.

Exit yang digerakkan elemen tetap bagus: elemen lama terbang melintasi lensa (scale ±2.2 + blur +
stagger), kamera hanya menyusul halus.

Light leak sebagai transisi: bola cahaya lembut merembes dari tepi, bergantian kiri/kanan — div
±2400px radial, `blur(64px)`, `mix-blend-mode:screen`, lapisan paling atas (di atas vignette),
masuk `sine.in` 40% → keluar `sine.out` 60%, warna aksen brand. Bukan garis cahaya menyapu.

## Glow

Glow di semua judul = teks kusam dan norak. Judul: putih penuh + drop shadow
`0 4px 28px rgba(0,0,0,.5)` saja. Glow disimpan untuk objek produk (tile/kartu rim + inner glow
dari bawah, mockup, ornamen, bar spektrum). Elemen realistis (baris app store, tombol) tanpa glow
sama sekali. Bloom WebGL threshold ≥0.5 (≥.55 untuk objek di area teks; pass Three.js memakai .52,
lihat Latar) — di bawah itu seluruh frame memutih.

## Latar: gerak selalu, permukaan kaya, boleh terang

Latar diam ditolak di adegan mana pun; latar yang tidak pernah dipikirkan (otomatis gelap karena
starter) juga ditolak. Satu bahasa gerak latar per opener (dua bila latar berganti antar segmen),
ditulis di style brief terpisah dari "tanda tangan gerak" (objek/teks). Menu 12 bahasa — tekstur +
kamera bernapas, gradien berpindah, blob melayang, grain hidup dari `t`, light sweep sekali per
segmen, bentuk geometris besar berputar lambat, partikel naik, grid bernapas, teks hantu, foto Ken
Burns, aliran horizontal (hanya tema kecepatan/aliran; hindari bila dua proyek terakhir memakainya),
bidang warna bergantian — tabel lengkap: `techniques-detail/latar-dan-render.md` §7c. "Gerak setiap
detik" tidak berarti benda melintas; kegagalan lazimnya semua opener memakai streak horizontal yang
sama.

Permukaan: aturan ≤25%/≥80% berlaku untuk area teks, bukan perintah latar flat. Setiap latar ≥2
lapis (dasar + cahaya/tekstur/blob), warna dari palet, bukan hitam/putih murni. Menu permukaan
(glow horizon, duotone diagonal, mesh terang, spotlight+tint, langit berlapis, tekstur+tint) dengan
CSS: `latar-dan-render.md` §7d.

Latar boleh berganti antar segmen (mis. gelap masalah → terang solusi → gelap penekanan → blok
warna CTA — contoh, bukan templat). Pemicu sah: suasana/topik segmen berubah, ritme warna brand
warna-warni, atau aksi layar (toggle, benda menutup lensa, ikon membesar). Berganti di titik
cut/ketukan, di balik wipe/push-through/leak, atau akibat aksi layar — tidak pernah cross-fade
tanpa alasan. Di adegan terang: teks varian `.ink`, `.pocket` mati, vignette 0,3–0,4, bloom WebGL
mati. Resep terang (`.paper` + blob, swap di balik cut): `latar-dan-render.md` §7b.

Latar Three.js gelap (dari belakang): nebula fbm `NormalBlending` (jangan additive — menumpuk
lewat bloom jadi putih) dengan horizon menyala; debu 1000–1500 `Points`; grid `fwidth` memudar
jauh sebelum horizon, opacity .2–.6; ornamen `ExtrudeGeometry` + `MeshStandardMaterial`,
digoyang sinus ±0.55 rad (jangan diputar penuh — pipih dari samping jadi garis); tunnel partikel
pendek gelap ≤300, opacity ≤.6; bloom `strength .75–.95, radius .7, threshold .52`; kamera dolly +
handheld lambat + guncangan beat. Rincian shader/angka: `latar-dan-render.md` §7.

## Gaya render objek

Satu keluarga per video (dua bila pergantiannya jadi momen, mis. flat berputar ternyata 3D):
flat solid, flat + titik warna, soft 3D/clay, glossy 3D, kaca/bola bercahaya, isometrik,
logam/marmer realistis, garis neon, ilustrasi karakter flat — ciri, cara web, dan kecocokan:
`latar-dan-render.md` §7e. Objek realistis paling efisien sebagai gambar/video generator atau
render 3D yang dianimasikan sebagai lapisan; jangan memaksakan Three.js bila hasilnya jauh di
bawah.

## Tile ikon, mockup UI & kamera mengikuti klik

Tile ikon adalah satu cara menyajikan fitur, bukan bawaan (menu lengkap di `opener-konsep.md`,
jumlah mengikuti fitur): rounded-square ±210px, rim aksen terang 2px, inner glow dari bawah, ikon
stroke putih 3.5–4.5 + `drop-shadow`, label 1–2 kata, masuk `back.out(1.9)` stagger 0.15.

Mockup UI: bezel radius besar + layar `overflow:hidden`; isi memakai font & warna produk asli
(dinilai sebagai "aplikasinya"); elemen hidup (spektrum, angka, sparkline) dari sumber data yang
sama dengan latar 3D; masuk sebagai objek (naik dari bawah, `rotateY` ±10–24° dengan parent
`perspective`), bukan kolom layout. Animasi UI app/SaaS: `opener-konsep.md` "Animasi UI untuk app
& SaaS".

Klik penting bagi cerita wajib terbaca — UI memenuhi frame dengan kursor bergerak saja terasa
seperti rekaman layar mati: (1) dekati sebelum klik (0,3–0,5 dtk sebelum kursor tiba, scale
1,4–2,2, `power2.inOut` 0,6–0,9 dtk, target sedikit di atas tengah); (2) kursor berhenti ±0,2 dtk,
tombol tertekan (scale .92→1), sorot tipis, kamera hampir diam; (3) ikuti hasilnya mundur/pan
0,7–1 dtk tanpa lompatan; (4) pilih 1–3 klik penting per babak — dasbor tenang boleh tanpa zoom,
hindari zoom bolak-balik dengan tempo <1,5 dtk. Kursor di dalam pembungkus UI agar ikut membesar. Kode
`camTo/camWide`: `techniques-detail/ui-video-angka.md` §8.

## Ketikan & angka hidup

Ketikan hanya untuk teks yang memang diketik di dunia konsep (pesan, perintah, pencarian inti
produk) — bukan kotak input di setiap opener. Tween slice atas `t` (bukan `setInterval`); counter
`base + (t - tStart)`; sparkline/spektrum = jumlah sinus beda frekuensi atas `t`. Semua deterministik
dari `t` — lihat juga jebakan scrub.

## Video sebagai layer footage

Klip lebih kuat dari gambar bila geraknya bukti (rekaman layar produk, orang memakai produk,
proses berjalan, suasana tempat) dan sebagai satu momen penekanan 3–8 dtk — bukan pengganti motion
design; teks/angka/transisi tetap dianimasikan di atasnya. Sumber ditanyakan ke user (prioritas):
file user, generate MCP Higgsfield bila disetujui (cek biaya dulu; paling konsisten gambar gaya
proyek → image-to-video), atau stok berlisensi. Konteks faktual: klip generate wajib label
"ilustrasi/rekonstruksi", wajah orang nyata tidak di-generate. Format MP4 H.264 `yuv420p`
`+faststart` / WebM VP9, tanpa suara, 720p–1080p, terpotong ke bagian dipakai; hasil akhir
`index.html` + `assets/`.

Animasikan pembungkusnya, bukan `<video>`: di dalam perangkat, wadah (kartu/lingkaran/huruf
raksasa via `clip-path`), layar terbelah, atau penuh dengan grade/vignette di lapisan atas. Isi
video mengikuti jam timeline (sinkron, koreksi bila selisih >0,2 dtk; scrub/jeda di-seek tepat);
jangan `autoplay`/`loop`/`play()` sendiri. Sembunyikan pembungkus di luar rentang klip. Maksimal
2–3 klip bersamaan; ekspor lebih lambat (decoder); selisih ±1 frame realtime wajar, ekspor presisi.
Helper `clip()`, perintah ffmpeg, pola pemakaian: `techniques-detail/ui-video-angka.md` §9b. Periksa
dengan `snap.mjs` di detik klip, jangan hanya di browser.

## Jebakan

Tabel gejala→penyebab→solusi (frame memutih dari bloom rendah, elemen muncul sebelum animasi,
cache module JS, ornamen jadi garis, ekor blur terpotong, teks kusam, pita terang di horizon, scrub
tak deterministik, split sebelum font termuat, huruf/pill berkedip, angka bergetar lebarnya,
screenshot scrub tertinggal): `techniques-detail/jebakan.md`. Tiga yang paling sering menggigit:
state awal `.ch`/`.hl-t` harus `opacity:0` di CSS (bukan hanya pembungkus); angka berjalan pakai
`font-variant-numeric:tabular-nums` + `min-width`; sediakan `OPENER.seek(t)` untuk screenshot.

## Detail Files

- `techniques-detail/tipografi-lengkap.md` — §1 CSS/JS/markup lengkap + menu penekanan 7 varian, §1b kontras rinci, §2 motion blur. Buka dengan `muse.read` saat menulis tipografi dari nol.
- `techniques-detail/kamera-dan-transisi.md` — §3 push-through, §3b rig kamera/ukuran shot, §4 pan 3D, §4b prioritas + menu 9 transisi. Buka dengan `muse.read` saat mengerjakan kamera/transisi.
- `techniques-detail/latar-dan-render.md` — §5 light leak, §6 glow, §7 Three.js, §7b latar terang, §7c menu 12 gerak latar, §7d menu permukaan, §7e menu 9 gaya render. Buka dengan `muse.read` saat merancang latar/objek.
- `techniques-detail/ui-video-angka.md` — §8 tile/mockup + `camTo/camWide`, §9 ketikan/angka, §9b video layer (`clip()`, ffmpeg, sinkron). Buka dengan `muse.read` saat ada UI, angka hidup, atau footage.
- `techniques-detail/jebakan.md` — §10 tabel jebakan lengkap. Buka dengan `muse.read` saat hasil tidak sesuai dugaan/scrub aneh.
