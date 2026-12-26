# Tipografi hidup — lengkap (§1, §1b, §2)

Detail dari `references/techniques.md`. Buka file ini hanya saat mengerjakan bagian terkait; aturan ringkasnya ada di dokumen utama.


## 1. Tipografi hidup — resep yang berhasil vs yang gagal

Ada dua pola yang sering muncul. Opener A terasa kaku: semua judulnya HURUF KAPITAL, satu font lebar
berbobot 800, selalu di tengah, masuk dengan stagger huruf yang sama, tanpa penekanan apa pun, tanpa
variasi ukuran. Opener B terasa hidup: kalimat sentence case berbobot 500, SATU kata kunci per kalimat
di dalam pill yang mengembang dari kiri + sparkle, tanda baca muncul terpisah setelahnya, ukuran dan
arah masuk berganti di setiap adegan, sebagian kalimat ditaruh dekat objeknya (tidak selalu di tengah),
dan adegan gelap berselang-seling dengan adegan terang. Resep B:

> **Catatan soal bentuk.** Di opener B, sorotannya berupa pill biru yang mengembang dari kiri dengan
> bintang kecil (sparkle) di sudutnya. Itu TANDA TANGAN proyek tersebut, bukan aturan. Satu-satunya
> aturan adalah: kalimat harus punya penekanan. Sorotan kata hanyalah SATU cara dan sifatnya OPSIONAL —
> banyak opener bagus tanpa sorotan sama sekali (kata demi kata redup → penuh, ukuran, jeda, ikon/UI di
> samping kata). Bila dipakai, BENTUKNYA dipilih di style brief dan konsisten dalam satu video, tidak
> harus di setiap kalimat; ORNAMEN (bintang, titik, garis petir) opsional dan diturunkan dari bentuk
> brand. Dua proyek berbeda dengan pill + bintang yang sama = menyalin kulit.

**Menu penekanan** (pilih satu per video; `tanpa` juga pilihan yang sah):

| Varian | Nuansa | Cocok untuk |
|---|---|---|
| `tanpa` — tidak ada bidang/garis; kata demi kata redup → penuh, ukuran, jeda, atau ikon/UI di samping kata | tenang, produknya yang berbicara | SaaS, AI, brand minimalis, pengumuman fitur |
| `pill` — blok warna mengembang dari kiri | tegas, produk digital | app, SaaS, tech |
| `under` — garis bawah tebal tergambar dari kiri | editorial, tenang | finansial, produktivitas, jurnalistik |
| `marker` — coretan stabilo miring, agak transparan | hangat, manusiawi | edukasi, komunitas, kuliner |
| `box` — kotak garis tipis tergambar mengelilingi | teknis, presisi | developer tools, hardware |
| `color` — hanya warna katanya yang berubah, tanpa bidang | mewah, minimalis | fashion, properti, otomotif |
| `strike` — dicoret lalu kata penggantinya muncul | ironis, sebelum/sesudah | promo "bukan X, tapi Y" |

**CSS**
```css
.line{font-size:112px;font-weight:500;letter-spacing:-.015em;color:#fff;white-space:nowrap;
  text-shadow:0 4px 28px rgba(0,0,0,.5);line-height:1.1;opacity:0}
.line.sm{font-size:74px}.line.md{font-size:92px}.line.lg{font-size:128px}
.line.xl{font-size:150px;font-weight:600;letter-spacing:-.02em}
.line.ink{color:var(--ink-dark);text-shadow:none}          /* varian untuk adegan berlatar terang */
.wd{display:inline-block;white-space:nowrap}
.ch{display:inline-block;will-change:transform,opacity,filter;opacity:0}
.txt2{display:inline-block;opacity:0}                        /* tanda baca OPSIONAL: hanya bila kalimatnya memang bertanda baca */
/* kata yang disorot: .hl + satu varian bentuk; <i> adalah bidang/garis yang digambar */
.hl{position:relative;display:inline-block}
.hl i{position:absolute;transform:scaleX(0);transform-origin:0 50%}
.hl-t{position:relative;opacity:0}
.hl.pill{padding:.02em .24em .04em;border-radius:.26em}
.hl.pill i{inset:0;border-radius:inherit;background:linear-gradient(95deg,color-mix(in srgb,var(--accent) 70%,#000),var(--accent) 60%,var(--accent-lit))}
.hl.pill .hl-t{color:#fff}
.hl.under i{left:0;right:0;bottom:-.04em;height:.14em;border-radius:.07em;background:var(--accent)}
.hl.marker i{left:-.1em;right:-.1em;top:.5em;bottom:-.02em;background:var(--accent);opacity:.55;transform:scaleX(0) rotate(-1.5deg)}
.hl.box i{inset:-.06em -.14em;border:.04em solid var(--accent);border-radius:.12em;background:none}
.hl.color .hl-t{color:var(--accent)}      /* tanpa <i> */
/* ornamen OPSIONAL — hanya bila bentuk brand menuntutnya; ganti path dengan bentuk brand */
.hl-orn{position:absolute;width:.46em;height:.46em;right:-.22em;top:-.24em;fill:var(--accent-lit);opacity:0}
```

**Markup** — hanya `.txt` yang dipecah per huruf; sorotan dan tanda baca punya tween sendiri (contoh
varian `under`, tanpa ornamen):
```html
<h1 class="line md"><span class="txt">Capek ngetik</span>&nbsp;<span class="hl under" id="hl-a"><i></i><span class="hl-t">caption</span></span>&nbsp;<span class="txt">satu-satu</span><span class="txt2">?</span></h1>
```

**JS** — empat pintu masuk/keluar + sorotan + tanda baca:
```js
const inUp  =(ch,el,at,{dur=.8,st=.024}={})=>{tl.fromTo(ch,{opacity:0,yPercent:60,scaleY:1.45},{opacity:1,yPercent:0,scaleY:1,duration:dur,ease:'power4.out',stagger:st,immediateRender:false},at);blurTween(tl,el,at,30,0,dur,VERT);};
const inLeft=(ch,el,at,{dur=.75,st=.02}={})=>{tl.fromTo(ch,{opacity:0,xPercent:-45},{opacity:1,xPercent:0,duration:dur,ease:'power4.out',stagger:st,immediateRender:false},at);blurTween(tl,el,at,50,0,dur,{ease:'power4.out'});};
const outUp =(ch,el,at,{dur=.4,st=.01}={})=>{tl.to(ch,{opacity:0,yPercent:-70,duration:dur,ease:'power2.in',stagger:st},at);blurTween(tl,el,at,0,45,dur+.1,{ease:'power2.in',...VERT});};
const outLeft=(ch,el,at,{dur=.4,st=.01}={})=>{tl.to(ch,{opacity:0,xPercent:-60,duration:dur,ease:'power2.in',stagger:st},at);blurTween(tl,el,at,0,55,dur+.1,{ease:'power2.in'});};
/* mark(): menggambar bidang/garis sorotan apa pun bentuknya, lalu memunculkan katanya; ornamen hanya bila ada */
const mark=(hl,at)=>{const i=$('i',hl);if(i)tl.fromTo(i,{scaleX:0},{scaleX:1,duration:.5,ease:'power3.out',immediateRender:false},at);
  tl.fromTo($('.hl-t',hl),{opacity:0,yPercent:60},{opacity:1,yPercent:0,duration:.7,ease:'power4.out',immediateRender:false},at);
  const orn=$('.hl-orn',hl);if(orn)tl.fromTo(orn,{opacity:0,scale:.2,rotate:-40},{opacity:1,scale:1,rotate:0,duration:.5,ease:'back.out(2)',immediateRender:false},at+.22);};
const popDot=(el,at)=>tl.fromTo(el,{opacity:0,yPercent:60},{opacity:1,yPercent:0,duration:.5,ease:'power4.out',immediateRender:false},at);
```
Urutan satu kalimat bersorotan: `inUp(ch)` → 0,4–0,6 dtk kemudian `mark(hl)` → `popDot(txt2)` 0,25 dtk
setelahnya — HANYA bila kalimatnya memang bertanda baca. Tanpa sorotan: cukup pintu teks (misalnya per
kata atau redup → penuh); hapus span `.hl`, dan hapus `.txt2` bila kalimatnya tidak bertanda baca
(bawaan untuk judul dan klaim).

**Aturan keras tipografi (dari kegagalan A):**
1. Sentence case, bobot 500–600. HURUF KAPITAL + bobot 800 + font lebar hanya untuk SATU adegan
   penekanan, bukan semuanya.
2. Sorotan kata bersifat OPSIONAL — ditetapkan di style brief, bukan bawaan. Bila dipakai: bentuknya dari
   menu di atas, satu bentuk per video, tidak harus di setiap kalimat, berbeda dari proyek sebelumnya;
   ornamen bukan bawaan. Bila tidak dipakai: penekanan datang dari urutan kata, ukuran/bobot, redup →
   penuh, jeda, atau objek di samping kata. Yang tetap ditolak adalah kalimat datar tanpa penekanan apa
   pun.
3. Dua adegan berurutan tidak boleh sama dalam hal: ukuran (sm/md/lg/xl), arah masuk (inUp/inLeft),
   posisi (tengah / dekat objek / kiri-atas).
4. Kalimat panjang dipecah menjadi dua baris dengan bobot berbeda (500 lalu 600), atau baris keduanya
   dijadikan `.txt2` yang muncul menyusul.
5. Judul, klaim, dan frasa pendek SECARA DEFAULT TANPA TITIK (terutama yang ≤ 4 kata atau satu baris).
   Tanda baca dipakai hanya bila mengubah makna atau irama: `?` untuk pertanyaan sungguhan, titik untuk
   gaya dua kalimat pendek berurutan yang disengaja, `!` sangat jarang. Gayanya ditetapkan sekali di
   style brief dan konsisten. Bila dipakai, tanda baca adalah elemen terpisah yang muncul terakhir
   (`.txt2` + `popDot`) — namun jangan menambah titik hanya karena resepnya menyediakan `popDot`.
6. Teks yang melekat pada objek (mockup, kartu) diletakkan di sisinya (`.pos` + left/top), bukan
   dipaksakan ke tengah di atas objek.


## 1b. Kontras: latar harus mengalah pada teks

Contoh kegagalan: 96 batang cahaya putih dengan bloom aditif yang lebih terang daripada judulnya →
huruf putih kehilangan tepinya dan latar terasa ramai tanpa kontras. Aturan yang bisa diukur:
- **Area teks**: di bagian teks, luminance latar ≤ 25 % (gelap) untuk teks putih, atau ≥ 80 % (terang)
  untuk teks ink. Bila latarnya ramai, taruh `.pocket` (radial-gradient gelap 55 % → transparan) di
  bawah teks dan nyalakan bersama teksnya.
- **Setiap elemen latar (partikel, bentuk, tekstur, garis)**: warnanya diambil dari sisi GELAP palet
  (bukan putih), opacity ≤ .35 di dalam area teks, jumlah elemen terang yang terlihat ≤ 40, ukurannya
  kecil. Bloom threshold tinggi (≥ .55) dan hanya untuk objek — bukan lapisan latar.
- **Uji cepat**: potret frame saat judul tampil penuh, ubah menjadi grayscale; bila ada bagian latar
  yang seterang huruf, latarnya terlalu ramai. Bila semua teks disembunyikan, latar harus terasa
  TENANG, bukan "menarik".
- **Irama gelap–terang**: selang-seling adegan gelap dan terang (misalnya kartu "kertas" terang
  dengan teks ink) — kontras antar adegan lebih kuat daripada efek apa pun di dalam adegan.


## 2. Motion blur berarah — `feGaussianBlur` SVG

`filter: blur()` milik CSS mengaburkan ke segala arah → terlihat "tidak fokus". Motion blur ala AE
mengaburkan SEARAH gerakan. `feGaussianBlur` menerima `stdDeviation="x y"` secara terpisah:

```js
// buat <filter> sekali per tween, perlebar kotaknya (bawaannya memotong ekor)
f.setAttribute('x','-70%'); f.setAttribute('y','-70%');
f.setAttribute('width','240%'); f.setAttribute('height','240%');
// tween nilai 30→0 saat masuk, 0→50 saat keluar; sumbunya mengikuti arah gerak
blur.setAttribute('stdDeviation', `${v} ${v*0.08}`);   // gerak horizontal
```

Pasang filter ketika tween dimulai dan LEPAS ketika selesai (`filter:'none'`) — elemen yang terus
memakai filter SVG dirasterisasi ulang di setiap frame, dan itu mahal.

