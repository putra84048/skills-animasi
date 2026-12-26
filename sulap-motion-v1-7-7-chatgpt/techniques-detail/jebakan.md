# Jebakan — versi lengkap

Tabel jebakan (gejala → penyebab → solusi), versi lengkap §9 `techniques.md`. Buka dengan `muse.read` saat frame putih, teks berkedip/kusam, scrub tidak sinkron, atau bug render lain muncul.

---

## 10. Jebakan


| Gejala | Penyebab | Solusi |
|---|---|---|
| Seluruh frame memutih | bloom threshold rendah + lapisan additive | threshold ≥.5; latar NormalBlending |
| Elemen muncul sebelum animasinya | selector CSS lebih spesifik daripada state awal `opacity:0` | jangan tulis opacity di selector yang spesifik; biarkan GSAP memberi nilai akhir |
| Editan JS "tidak berpengaruh" | browser meng-cache module (heuristic) | server `Cache-Control: no-store` |
| Ornamen 3D berubah jadi garis putih | benda pipih diputar penuh di sumbu Y | goyangan sinus, bukan rotasi penuh |
| Ekor blur terpotong kotak | filter region bawaan 110% | x/y -70%, width/height 240% |
| Teks terlihat "gelap/kusam" | tumpukan glow menyedot kontras | hapus glow di judul, putih penuh |
| Pita terang memotong teks di horizon | garis grid menumpuk di titik temunya | pudarkan grid sebelum horizon |
| Scrub menghasilkan gambar yang berbeda-beda | ada random/akumulasi di render | lihat daftar larangan determinisme |
| Teks patah/lebarnya salah saat di-split | split dilakukan sebelum font termuat | tunggu `document.fonts.ready` |
| Huruf/pill "berkedip" sesaat sebelum animasi masuknya | `tl.set(el,{autoAlpha:1})` lalu `fromTo(...immediateRender:false)` dimulai beberapa frame kemudian — di sela itu elemen tampil penuh | state awal `.ch`, `.hl-t`, tanda baca = `opacity:0` DI CSS, bukan hanya pembungkusnya |
| Kartu kontrol/teks bergetar lebarnya saat angka berjalan | digit proporsional (1 lebih sempit daripada 8) | `font-variant-numeric:tabular-nums` + `min-width` pada elemen angka |
| Screenshot scrub tertinggal satu langkah / tidak sinkron | GSAP menulis gaya secara lazy di tick berikutnya dan kanvas menunggu rAF (yang diperlambat di tab tersembunyi) | sediakan `OPENER.seek(t)` = `tl.pause(); tl.time(t); gsap.ticker.tick(); render(t)` dan gunakan itu dari puppeteer/konsol |
