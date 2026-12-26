# Yang belum ada di paket ini

Tier €69 menjanjikan tiga hal tambahan. Ketiganya **tidak ada** di folder ini, dan
bukan karena kelewat — gerbangnya di server pembuatnya.

---

## 1. Coded Shorts Studio

App desktop yang bikin seluruh Short dari satu kalimat, lalu kamu ubah tiap shot
dengan mouse. Remotion-based.

**Kenapa nggak ada:**

| Yang dicoba | Hasil |
|---|---|
| Cari di repo GitHub `dheerueditkalakar-rgb/segment-zero-style` | cuma `plugin/` — nggak ada `studio/` |
| `studio.codedshorts.com` | `000` (host nggak resolve) |
| `app.codedshorts.com` | `000` |
| `dash.codedshorts.com` | `000` |
| `crt.sh` query `%.codedshorts.com` | timeout, nggak ada respons |
| Halaman `/studio/` di situs | cuma viewer 3D demo (`ed-app`), bukan app-nya |

App-nya dikirim sebagai bagian dari ZIP pembeli, dan ZIP yang beredar di GitHub
cuma berisi `plugin/`. Doctor-nya sendiri bilang `Remotion in studio/ — not installed`,
jadi memang folder terpisah yang nggak ikut.

**Yang bisa dikerjakan:** versi lokal yang baca `engine/` yang sudah ada di paket ini
dan bikin shot bisa diubah pakai mouse. Engine-nya lengkap, jadi ini layak dibangun.

---

## 2. Video course

"What makes these Shorts work" (10 menit) + breakdown tiap Short, dari halaman kosong
sampai final.

**Kenapa nggak ada:** video-nya nggak pernah dipublikasikan di mana pun. Halaman
`/results/` di situs cuma nampilin angka YouTube Studio, bukan materinya.

**Yang bisa dikerjakan:** isinya bisa direkonstruksi dari `CHANGELOG.md` (17 KB, sangat
detail soal aturan kualitas) + `sz-visual/SKILL.md` (20 KB) + `references/notes-checklist.md`
— itu daftar catatan yang dipakai buat review tiap preview. Materinya ada, cuma dalam
bentuk teks, bukan video.

---

## 3. PDF guide + satu jawaban personal

**Kenapa nggak ada:** PDF-nya nggak ada di repo, nggak ada di situs, nggak ada di
Gumroad sebagai file publik (`public_files: []` di JSON produk).

**Yang bisa dikerjakan:** `README.md` + `CHANGELOG.md` + 7 file `SKILL.md` di paket ini
kalau digabung jadi satu dokumen, isinya praktis sama dengan PDF guide-nya.

---

## Ringkasnya

Yang berfungsi di folder ini **identik** dengan tier €29,90 — dan itu 100% dari yang
bikin Short-nya. Tiga item di atas adalah lapisan tambahan: satu app, satu kursus video,
satu PDF. Nggak ada satu pun yang dibutuhkan untuk produksi.
