# Latar, glow & gaya render — lengkap (§5, §6, §7–§7e)

Detail dari `references/techniques.md`. Buka file ini hanya saat mengerjakan bagian terkait; aturan ringkasnya ada di dokumen utama.


## 5. Light leak sebagai transisi

Bukan garis cahaya yang menyapu (kesannya murahan), melainkan bola cahaya lembut yang merembes dari
tepi, bergantian kiri/kanan:

- div bulat sekitar 2400px, radial-gradient dengan inti terang → transparan, `blur(64px)`,
  `mix-blend-mode:screen`, **di lapisan PALING ATAS** (di atas vignette; ia cahaya di depan lensa, bukan
  bagian dari dunia)
- masuk `sine.in` 40% durasi → keluar `sine.out` 60%; drift diagonal pelan
- warnanya disesuaikan dengan aksen brand


## 6. Memakai glow dengan benar

Pelajaran yang mahal: **glow di semua judul = teks kusam dan norak**.

- Judul: putih penuh + `text-shadow: 0 4px 28px rgba(0,0,0,.5)` saja (drop shadow untuk keterbacaan,
  bukan glow).
- Glow disimpan untuk OBJEK produk: tile/kartu (rim border terang + inner glow yang naik dari bawah),
  mockup, ornamen, bar spektrum — objek yang memang ada dalam konsep.
- Elemen realistis (baris app store, tombol) sama sekali TANPA glow — semakin realistis elemennya,
  semakin salah glow-nya.
- Bloom WebGL: `threshold ≥ 0.5`. Threshold rendah membuat latar ikut mekar dan seluruh frame memutih
  (pernah terjadi).


## 7. Latar Three.js

Lapisan dari belakang ke depan, semuanya terikat ke `state`:

- **Nebula**: plane dengan shader fbm-noise, `NormalBlending` (JANGAN additive — menumpuk lewat bloom →
  putih), gradasi vertikal: `exp(-((y-0.02)*3.4)^2)` menyalakan horizon, bagian atas diredupkan ~70%. Ini
  penangkal "latar flat".
- **Debu**: 1000–1500 `Points`, ukuran ∝ 1/z, berkelip lewat sinus per-seed.
- **Grid lantai**: shader dengan antialiasing `fwidth`, memudar JAUH sebelum horizon (garis-garis yang
  bertemu di horizon menumpuk menjadi pita terang yang memotong teks); opacity per adegan 0.2–0.6, jangan
  lebih.
- **Ornamen 3D** (bintang ✦, bentuk brand): `Shape` + kurva cekung → `ExtrudeGeometry` + bevel,
  `MeshStandardMaterial` + DirectionalLight — material Basic tampak flat, dan flat = PPT. Goyangkan sumbu
  Y dengan sinus ±0.55 rad, JANGAN diputar penuh (benda pipih dilihat dari samping = sebatang garis).
  Satu ornamen "hero" melintas cepat saat transisi.
- **Tunnel/rush**: partikel PENDEK (len 0.8–2.5), warna gelap-sedang, ≤300 buah, opacity ≤0.6 — versi
  garis panjang putih terlalu ramai dan membuat teks tidak kontras.
- **Bloom**: `UnrealBloomPass(strength .75–.95, radius .7, threshold .52)`, + denyut kecil mengikuti
  beat.
- **Kamera WebGL**: dolly `camZ` per adegan + goyangan handheld sinus lambat + guncangan beat lewat sinus
  frekuensi tinggi.

Gradien tambahan yang murah: div `mix-blend-mode:screen` berisi radial-gradient aksen di bagian
bawah-tengah, DI DALAM rig `#world`.


## 7b. Latar terang & pergantian latar antar adegan

Latar WebGL gelap di §7 hanyalah satu bahasa. Salah satu opener yang diterima mengganti latarnya
mengikuti segmen: dasar gelap untuk masalah → terang untuk solusi → kembali gelap untuk penekanan →
blok warna untuk CTA. Itu CONTOH, bukan templat: latar terang bisa berupa gradien lembut dua warna
palet, warna pastel flat dengan blob, blok warna solid, kertas bertekstur, atau foto bergradasi. Resep
versi terang (kertas dan gradien memakai CSS yang sama, cukup ganti `background`):

```css
.paper{position:absolute;inset:0;opacity:0;visibility:hidden;
  background:linear-gradient(180deg,#F7FAFF 0%,#EEF4FF 55%,#E6EEFF 100%)}
.paper .b{position:absolute;border-radius:50%;pointer-events:none}          /* blob warna lembut, mengikuti palet */
.paper .b1{left:-260px;top:-380px;width:1100px;height:1100px;background:radial-gradient(circle,color-mix(in srgb,var(--accent-lit) 38%,#fff) 0%,transparent 68%)}
.paper .b2{left:1180px;top:520px;width:1000px;height:1000px;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 22%,#fff) 0%,transparent 66%)}
.line.ink{color:#0B1B33;text-shadow:none}                                    /* teks untuk latar terang */
```
```js
/* ganti latar DI BALIK cut/wipe: frame sedang tertutup, lompatannya tak terlihat */
tl.set('#paper',{autoAlpha:1},atCut); tl.to('#gl',{opacity:0,duration:.25},atCut);
tl.to('.vignette',{opacity:.35,duration:.4},atCut); tl.to('.bgfx',{opacity:0,duration:.25},atCut);
tl.to('.paper .b',{x:60,y:-40,duration:3,ease:'sine.inOut',yoyo:true,repeat:1,stagger:.4},atCut); // blob hidup
/* di t=0 (loop): kembalikan semuanya */
tl.set('#paper',{autoAlpha:0},0); tl.set(['#gl','.vignette','.bgfx'],{opacity:1},0);
```
Kapan berganti: kapan saja diperlukan, direncanakan di style brief — suasana atau topik segmen berubah
(masalah → solusi, klaim → produk, isi → CTA), brand yang warna-warni menuntut ritme warna (bidang warna
palet bergantian), atau aksi di layar mengubahnya (toggle dinyalakan, benda menutup lensa, ikon membesar
memenuhi frame). Bumper pendek atau opener bersuasana tunggal boleh memakai satu warna latar, tetapi
latarnya tetap BERGERAK (§7c) — latar diam ditolak. Yang tidak sah: latar yang tidak pernah dipikirkan
(otomatis gelap karena starternya gelap) dan pergantian tanpa pemicu. Bila berganti: di titik
cut/ketukan, di balik wipe/benda (camThrough/wipe/leak), atau sebagai akibat aksi di layar — tidak pernah
cross-fade tanpa alasan; teks berganti varian (`.ink`) dan area gelap (`.pocket`) dimatikan di adegan
terang; vignette diringankan (0,3–0,4), bloom WebGL dimatikan. Contoh gradien terang:
`background:linear-gradient(160deg,color-mix(in srgb,var(--accent-lit) 30%,#fff),#fff 55%,color-mix(in srgb,var(--accent) 14%,#fff))`.


## 7c. Menu gerak latar — "gerak setiap detik" tidak berarti benda melintas

Kegagalan yang lazim: opener untuk produk berbeda sama-sama memakai batang/potongan cahaya yang melesat
menyamping, karena aturan "harus ada gerak di dunia (objek melintas) setiap detik" ditafsirkan secara
sempit — model memilih cara termurah lalu mencari pembenarannya dari produk. Gerak latar dipilih di style
brief dari menu ini, dan harus berbeda dari proyek sebelumnya:

| # | Bahasa gerak latar | Nuansa | Catatan |
|---|---|---|---|
| 1 | Latar bertekstur + kamera bernapas + satu gerak halus (tint/cahaya/grain bergeser pelan) | tenang, mahal | pilihan paling tenang yang masih sah; latar yang benar-benar diam ditolak |
| 2 | Gradien besar yang berpindah/berputar pelan (2–3 warna palet) | lembut, modern | `background-position`/sudut di-tween 8–15 dtk |
| 3 | Blob warna melayang (2–4 lingkaran blur) | ramah, ringan | mengikuti palet; drift ±60 px, 4–6 dtk |
| 4 | Grain/tekstur kertas yang hidup (offset mask per frame dari t) | organik, kesan cetak | jangan noise acak — offset dari `t` |
| 5 | Sapuan cahaya SEKALI per segmen (light sweep) | premium | bukan sapuan terus-menerus |
| 6 | Bentuk geometris besar (lingkaran/garis/logo negatif) berputar 20–40 dtk per putaran, 2 lapis parallax | brand, kuat | bentuk dari logo/tema |
| 7 | Partikel NAIK perlahan (debu, gelembung, percikan) | hangat, hidup | bukan horizontal; opacity ≤ .35 di area teks |
| 8 | Grid/pola yang bernapas (skala/opacity 1.0↔1.04, 6–10 dtk) | teknis, presisi | tanpa scroll |
| 9 | Teks hantu raksasa bergeser lambat di belakang | editorial | kontras rendah ≥ .12, satu gaya |
| 10 | Foto/ilustrasi bertema dengan Ken Burns + parallax 2 lapis | naratif | perlu gradasi gelap di sisi teks |
| 11 | Aliran horizontal (streak/lane/range/hujan partikel) | kecepatan, data | HANYA bila temanya kecepatan/aliran; sudah dipakai dua proyek berturut → hindari kecuali dengan cara yang benar-benar baru |
| 12 | Bidang warna palet bergantian (sapuan/snap 0,15–0,3 dtk, dipicu benda, aksi UI, atau ketukan) | pop, energik | untuk brand warna-warni; setiap bidang diisi bentuk flat/objek yang bergerak |

Aturannya: satu bahasa per opener (boleh dua bila latar berganti antar segmen), ditulis di style brief
pada baris "gerak latar", terpisah dari "tanda tangan gerak" (yang menggerakkan OBJEK/teks, bukan latar).
Menu ini juga berlaku untuk latar WebGL §7: nebula yang drift pelan + kamera bernapas adalah #1, debu yang
naik adalah #7; "tunnel/rush" adalah #11. Latar tidak pernah diam di adegan mana pun; pergantian warna
latar (§7b) boleh ditambahkan di atas bahasa gerak apa pun.


## 7d. Menu permukaan latar — gradien, cahaya, tekstur (jangan flat)

"Gelap ≤ 25 % / terang ≥ 80 % di bawah teks" adalah aturan AREA TEKS, bukan perintah untuk membuat
seluruh latar flat satu warna. Opener yang diterima memakai latar yang kaya: gelap dengan glow radial di
horizon, terang dengan gradien lembut dan blob warna palet. Menunya (semua dari token palet; nilai bebas
diubah):

```css
/* a. glow horizon (gelap) */ background:radial-gradient(70% 42% at 50% 108%,color-mix(in srgb,var(--accent) 34%,transparent),color-mix(in srgb,var(--accent) 12%,transparent) 48%,transparent 70%),linear-gradient(180deg,#05060a,var(--base) 60%,#0b1020);
/* b. duotone diagonal   */ background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 55%,#000) 0%,var(--base) 45%,color-mix(in srgb,var(--accent-lit) 30%,#000) 100%);
/* c. mesh terang (blob) */ background:#F7FAFF; + 3–4 <i> radial-gradient(circle,color-mix(in srgb,var(--accent-lit) 38%,#fff),transparent 66%) berukuran 800–1200 px, drift ±60 px
/* d. spotlight + tint   */ background:radial-gradient(55% 60% at 50% 40%,color-mix(in srgb,var(--accent) 18%,var(--base)),var(--base) 75%);
/* e. langit berlapis    */ background:linear-gradient(180deg,#cfe0f5 0%,#f5efe3 100%); + pita warna tipis 2–3 lapis dengan opacity .2–.4
/* f. tekstur + tint     */ kertas/grain (feTurbulence) di atas a/b/c dengan mix-blend-mode:multiply/overlay, opacity .1–.3
```
Aturan: setiap latar memiliki ≥ 2 lapis (dasar + cahaya/tekstur/blob). Warna latar dari palet tema, bukan
hitam/putih murni.


## 7e. Menu gaya render objek — satu keluarga untuk satu video

Objek (ikon, benda, maskot, perangkat) bisa dirender dengan berbagai bahasa material. Pilih satu
keluarga per video, atau dua bila pergantiannya dijadikan momen (bentuk flat berputar dan ternyata benda
3D). Mencampurnya tanpa alasan terasa seperti kumpulan aset stok.

| Gaya render | Ciri | Caranya di web | Cocok untuk |
|---|---|---|---|
| Flat solid | isian warna rata, tanpa bayangan, bentuk geometris | SVG/CSS | app konsumen, edukasi, infografik |
| Flat + titik warna | lingkaran palet berbagai ukuran tersebar, bergerak elastis di sekitar objek | SVG + GSAP | brand ceria, logo reveal |
| Soft 3D / clay | pastel matte, sudut membulat tebal, bayangan lembut | Three.js `MeshStandardMaterial` roughness .7–.9, atau gambar hasil generator | fintech ramah, edukasi, produktivitas |
| Glossy 3D | plastik mengilap, rim light, pantulan lingkungan | `MeshPhysicalMaterial` clearcoat 1 + envMap | tech, keamanan, gaming |
| Kaca / bola bercahaya | transparan, pembiasan, inti bercahaya | `MeshPhysicalMaterial` transmission 1 + bloom kecil | AI, portal, pemandu mata |
| Isometrik | sudut 30°, tanpa perspektif, blok tertata | transform isometri CSS atau kamera ortografik | properti, SaaS, peta proses |
| Logam/marmer realistis | PBR, depth of field, gelap sinematik | Three.js PBR + HDRI + DOF, atau render/generator diimpor sebagai lapisan | penghargaan, mewah, event |
| Garis neon dalam gelap | outline tipis bercahaya, lengkungan/bingkai berlapis | SVG stroke + glow tipis, atau garis Three.js | tech, musik, portal |
| Ilustrasi karakter flat | tokoh vektor, warna hangat, tekstur tipis | SVG/PNG berlapis | komunitas, layanan, explainer |

- Objek realistis (logam, marmer, perangkat) paling efisien dibuat sebagai gambar/video dari generator atau
  render 3D, lalu dianimasikan sebagai lapisan (parallax, masuk/keluar, DOF palsu) — jangan memaksakan
  Three.js bila hasilnya jauh di bawah.
- Gaya render dicatat di style brief dan berbeda dari proyek sebelumnya.

