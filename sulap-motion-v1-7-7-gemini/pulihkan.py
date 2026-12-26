#!/usr/bin/env python3
"""Pemulih skill Sulap Motion untuk Gemini.

Upload keahlian Gemini hanya menerima berkas .md/.py/.txt/.csv dan paling banyak 100 berkas, jadi sebagian berkas skill
digabung jadi bundel teks biasa yang tetap bisa dibaca: paket/*.txt (html, js, json, LICENSE) dan references/gaya-*.md
(resep gaya). Tiap berkas di bundel diawali satu baris penanda:
  ===== FILE: assets/starter-explainer.html =====
Penanda bisa diberi tanda tambahan:
  [tanpa-akhir-baris]  berkas aslinya tidak diakhiri baris baru (baris terakhir di bundel dibuang)
  [baris-dipotong]     baris panjang (library minified) dipotong per 1000 karakter: "| " = baris baru, "+ " = sambungan
Jalankan sekali di folder skill ini, tanpa internet:  python3 pulihkan.py
Berkas asli muncul lagi di references/gaya/, assets/, dan scripts/. Aman dijalankan ulang (berkas ditimpa)."""
import pathlib, re, sys

akar = pathlib.Path(__file__).resolve().parent
PENANDA = re.compile(r'^===== FILE: (.+?)((?: \[[a-z-]+\])*) =====\n', re.M)
bundel = sorted(akar.glob('paket/*.txt')) + sorted(akar.glob('references/gaya-*.md'))
if not bundel:
    sys.exit('Bundel paket/*.txt tidak ada di samping pulihkan.py; zip skill tidak lengkap.')
n = 0
for b in bundel:
    teks = b.read_bytes().decode('utf-8')
    tanda = list(PENANDA.finditer(teks))
    for i, m in enumerate(tanda):
        isi = teks[m.end():tanda[i + 1].start() if i + 1 < len(tanda) else len(teks)]
        if '[baris-dipotong]' in m.group(2):
            baris = []
            for l in isi.split('\n')[:-1]:
                if l.startswith('+ ') and baris:
                    baris[-1] += l[2:]
                else:
                    baris.append(l[2:])
            isi = '\n'.join(baris)
        elif '[tanpa-akhir-baris]' in m.group(2):
            isi = isi[:-1]
        tujuan = (akar / m.group(1)).resolve()
        if not str(tujuan).startswith(str(akar)):
            continue
        tujuan.parent.mkdir(parents=True, exist_ok=True)
        tujuan.write_bytes(isi.encode('utf-8'))
        n += 1
print(f'beres: {n} berkas dipulihkan di {akar}')
