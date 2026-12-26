# Detail: latar Three.js, latar terang, menu gerak/permukaan/gaya render

Pasangan `techniques.md` §6. Aturan memilih dan mengganti latar ada di dokumen utama; file ini hanya nilai spesifik Three.js, kode latar terang, dan tabel menu lengkap.

## Latar Three.js — nilai spesifik

Lapisan dari belakang ke depan, semuanya terikat ke `state`:

- **Nebula**: plane dengan shader fbm-noise, gradasi vertikal `exp(-((y-0.02)*3.4)^2)` menyalakan horizon, bagian atas diredupkan ~70%. Penangkal "latar flat".
- **Debu**: 1000–1500 `Points`, ukuran ∝ 1/z, berkelip lewat sinus per-seed.
- **Ornamen 3D**: `Shape` + kurva cekung → `ExtrudeGeometry` + bevel, `MeshStandardMaterial` + DirectionalLight. Satu ornamen "hero" melintas cepat saat transisi.
- **Kamera WebGL**: dolly `camZ` per adegan + goyangan handheld sinus lambat + guncangan beat lewat sinus frekuensi tinggi.

Gradien tambahan yang murah: div `mix-blend-mode:screen` berisi radial-gradient aksen di bagian bawah-tengah, DI DALAM rig `#world`.

## Latar terang — kode

Kertas dan gradien memakai CSS yang sama, cukup ganti `background`:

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

Contoh gradien terang lain: `background:linear-gradient(160deg,color-mix(in srgb,var(--accent-lit) 30%,#fff),#fff 55%,color-mix(in srgb,var(--accent) 14%,#fff))`.

## Menu gerak latar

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

Menu ini juga berlaku untuk latar WebGL: nebula yang drift pelan + kamera bernapas adalah #1, debu yang naik adalah #7; "tunnel/rush" adalah #11.

## Menu permukaan latar

Semua dari token palet; nilai bebas diubah.

```css
/* a. glow horizon (gelap) */ background:radial-gradient(70% 42% at 50% 108%,color-mix(in srgb,var(--accent) 34%,transparent),color-mix(in srgb,var(--accent) 12%,transparent) 48%,transparent 70%),linear-gradient(180deg,#05060a,var(--base) 60%,#0b1020);
/* b. duotone diagonal   */ background:linear-gradient(160deg,color-mix(in srgb,var(--accent) 55%,#000) 0%,var(--base) 45%,color-mix(in srgb,var(--accent-lit) 30%,#000) 100%);
/* c. mesh terang (blob) */ background:#F7FAFF; + 3–4 <i> radial-gradient(circle,color-mix(in srgb,var(--accent-lit) 38%,#fff),transparent 66%) berukuran 800–1200 px, drift ±60 px
/* d. spotlight + tint   */ background:radial-gradient(55% 60% at 50% 40%,color-mix(in srgb,var(--accent) 18%,var(--base)),var(--base) 75%);
/* e. langit berlapis    */ background:linear-gradient(180deg,#cfe0f5 0%,#f5efe3 100%); + pita warna tipis 2–3 lapis dengan opacity .2–.4
/* f. tekstur + tint     */ kertas/grain (feTurbulence) di atas a/b/c dengan mix-blend-mode:multiply/overlay, opacity .1–.3
```

## Menu gaya render objek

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
