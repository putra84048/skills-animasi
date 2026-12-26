# Explainer — gaya kedua: buku sketsa vintage (detail)

Detail dari `explainer.md`. Buka hanya bila gaya yang dipilih adalah sketsa vintage/ukiran sepia.

## Gaya kedua: "buku sketsa vintage" (ukiran sepia di atas kertas tua)

Dipakai untuk explainer sejarah (mesin uap, 64 dtk, 9:16, tanpa audio).

- Semua gambar di-generate dalam satu batch dengan awalan prompt yang sama: "Vintage 19th-century
  copperplate engraving illustration, fine sepia ink cross-hatching, etching style … isolated on a plain
  white background, no text, no border". Potret tokoh sejarah: "engraved portrait … bust inside an oval" —
  sebutkan era/profesinya, bukan namanya, lalu beri label nama di layar dan kredit "ilustrasi gaya
  ukiran".
- Latar dihapus (remove background) lalu cutout dipasang dengan `mix-blend-mode:multiply` di atas
  tekstur kertas (juga hasil generate, 9:16) agar tinta seolah "meresap" ke kertas; bayangan hanya untuk
  objek besar.
- Tipografi: serif display tebal (Playfair Display 900) + Garamond italic untuk kalimat penghubung +
  small-caps berspasi (Cinzel) untuk label tahun/nama; anotasi tulisan tangan berwarna karat; highlighter
  emas transparan.
- Tahun besar sebagai "ghost" outline di bagian atas, label "Tempat · Tahun" di bawahnya — ini linimasa
  tanpa garis linimasa.
- Batas generator (maksimal 4 job bersamaan): kirim remove-background secara bertahap, 3–4 sekaligus.


