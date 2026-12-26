# Explainer — resep kamera kolase (detail)

Detail dari `explainer.md`. Buka saat membangun rig `#world`, koreografi close-up → look → home, atau transisi push-through kolase berteks.

## Resep kamera kolase: close-up → meluncur → zoom out

Prinsip umum ukuran shot untuk semua jenis video ada di `techniques.md` §3b. Bagian ini adalah satu resep
untuk kolase yang berteks. Untuk animasi karakter/proses, kamera boleh diam, mengikuti subjek, atau
menyusuri sistem setelah penyingkapan awal. Jangan memaksakan resep ini ke setiap segmen; jadikan
kebutuhan narasi sebagai alasannya.

Resep ini menjawab tiga kegagalan yang umum: (a) animasi yang hanya "elemen masuk, elemen keluar" terasa
PPT; (b) setelah kamera zoom out lalu mendorong lagi ke catatan, "info lain terpotong"; dan perpindahan
langsung dari wide ke close-up "terasa mendadak karena latar tiba-tiba zoom in".

Pola per adegan, transisi push-through, dan urutan wajib zoom-out-tuntas-baru-teks ada di `explainer.md` §Resep kamera kolase. Detail khusus berkas ini:

- Rig `#world` = kamera: state `C={x,y,z}` (titik fokus dalam koordinat adegan + zoom), diterapkan setiap
  frame: `transformOrigin:'0 0'; scale:z; x:540-sx*z; y:960-sy*z` dengan (sx,sy) titik fokus setelah
  safe-scale. Helper `look(at,x,y,z,dur,ease)`; `HOME` = posisi identitas (pusat frame, z 1) — hitung dari
  safe-scale, bukan sembarang (540,960).
- Panorama (kota, kapal): pan menyusur 2,5–3 dtk pada z 1,3–1,5, baru ke HOME. Objek yang masuk dari
  samping "disambut" oleh kamera yang ikut bergerak.
- Wajib: latar/kertas jauh lebih lebar dari frame (`inset:-1400px`) dan vignette DI LUAR rig; jangan
  menumpuk tween scale lain pada rig (kamera bernapas digantikan oleh koreografi ini).

