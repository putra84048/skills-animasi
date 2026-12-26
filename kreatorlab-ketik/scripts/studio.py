#!/usr/bin/env python3
"""Siapkan naskah KETIK untuk Kreatorlab Studio (member.kreatorlab.id/studio).

Di chat Claude tidak ada Chrome untuk merender, jadi naskahnya yang diserahkan: Studio menggambar video dan suaranya
di browser pembeli dengan mesin yang sama. Skrip ini memeriksa naskah (bentuk, panjang baris, kata yang dirujuk
selingan ada di barisnya, huruf yang ada di font), menandainya "gaya": "ketik", lalu menulis <nama>-ketik.json.

  python3 scripts/studio.py naskah/<nama>.json            → /mnt/user-data/outputs/<nama>-ketik.json (di chat)
                                                          → out/studio/<nama>-ketik.json (di komputer)
  python3 scripts/studio.py naskah/<nama>.json --keluar <folder>

Keluar 0 dan baris "STUDIO SIAP" bila boleh diserahkan; 1 dengan daftar GALAT bila belum.
"""
import json
import os
import sys
import unicodedata

KOLOM = 42
TAMBAHAN = set("—…→×ƒλ✓–‘’“”·•")  # huruf di luar Latin yang ada di font (✓ digambar khusus)
JENIS_CHIP = {"awas", "galat", "ok"}
JENIS_KELUARAN = {"redup", "ok", "amber", "coral", "teal", "krem"}  # warna di TEMA engine.js


def huruf_aman(c: str) -> bool:
    if c in TAMBAHAN or (" " <= c <= "~"):
        return True
    nama = unicodedata.name(c, "")
    return nama.startswith("LATIN ") and unicodedata.category(c).startswith("L")


def periksa(n: dict) -> tuple[list[str], list[str]]:
    galat: list[str] = []
    saran: list[str] = []
    if not isinstance(n, dict):
        return ["naskah harus berupa objek JSON { ... }"], saran
    gaya = str(n.get("gaya", "ketik")).strip().lower()
    if gaya != "ketik":
        galat.append(f'"gaya" bernilai "{n.get("gaya")}"; naskah ini harus "ketik"')
    if "lagu" in n:
        galat.append('naskah dari lagu ("lagu") belum bisa lewat Studio: lagu dirender di komputer (Claude Code)')
    for k in ("judul", "proyek"):
        if not isinstance(n.get(k), str) or not n[k].strip():
            galat.append(f'"{k}" wajib diisi (lihat naskah/pulang.json)')
    baris = n.get("baris")
    if not isinstance(baris, list) or not baris:
        galat.append('"baris" harus daftar baris kode yang tidak kosong')
        return galat, saran
    if "cps" in n and not (isinstance(n["cps"], (int, float)) and 6 <= n["cps"] <= 20):
        galat.append('"cps" harus angka 6 sampai 20 (11 = biasa)')

    jumlah_kode = 0
    for i, b in enumerate(baris, 1):
        if not isinstance(b, dict) or not isinstance(b.get("kode"), str):
            galat.append(f'baris {i}: harus {{ "kode": "..." }}')
            continue
        kode = b["kode"]
        if kode.strip():
            jumlah_kode += 1
        if "lirik" in b or "kata" in b:
            galat.append(f'baris {i}: "lirik"/"kata" hanya untuk lagu; hapus dari naskah Studio')
        if len(kode) > KOLOM:
            galat.append(f"baris {i}: {len(kode)} huruf (paling banyak {KOLOM}): {kode!r}")
        aneh = sorted({c for c in kode if not huruf_aman(c)})
        if aneh:
            galat.append(f"baris {i}: huruf tidak ada di font: {' '.join(aneh)}")

        def ada(kata, kunci):
            if not isinstance(kata, str) or not kata:
                galat.append(f'baris {i}: "{kunci}" harus teks')
            elif kata not in kode:
                galat.append(f'baris {i}: "{kunci}" = {kata!r} tidak ada di kodenya')

        if "popup" in b:
            p = b["popup"]
            if not isinstance(p, dict):
                galat.append(f'baris {i}: "popup" harus objek {{ "setelah": ..., "pilihan": [...] }}')
            else:
                ada(p.get("setelah"), "popup.setelah")
                pil = p.get("pilihan")
                if not (isinstance(pil, list) and pil and all(isinstance(x, list) and len(x) == 2 for x in pil)):
                    galat.append(f'baris {i}: "popup.pilihan" harus daftar [["nama", "keterangan"], ...]')
        if "saran" in b:
            ada(b["saran"], "saran")
        for k in ("garis", "pilih"):
            if k in b:
                ada(b[k], k)
        if "ganti" in b:
            g = b["ganti"]
            if not isinstance(g, dict) or not isinstance(g.get("dari"), str):
                galat.append(f'baris {i}: "ganti" harus {{ "dari": "kataLama", "jadi": "kataBaru" }}')
            else:
                ada(g.get("jadi"), "ganti.jadi")
        if "balon" in b:
            bl = b["balon"]
            if not isinstance(bl, dict) or not isinstance(bl.get("teks"), str):
                galat.append(f'baris {i}: "balon" harus {{ "pada": "kata", "teks": "..." }}')
            else:
                ada(bl.get("pada"), "balon.pada")
                if len(bl["teks"]) > 40:
                    saran.append(f"baris {i}: teks balon {len(bl['teks'])} huruf, sebaiknya paling banyak 36")
        if "chip" in b:
            c = b["chip"]
            if not isinstance(c, dict) or not isinstance(c.get("teks"), str):
                galat.append(f'baris {i}: "chip" harus {{ "teks": "...", "jenis": "awas|galat|ok" }}')
            elif c.get("jenis", "awas") not in JENIS_CHIP:
                galat.append(f'baris {i}: "chip.jenis" harus awas, galat, atau ok')
        if b.get("kamera") not in (None, "lebar"):
            galat.append(f'baris {i}: "kamera" hanya boleh "lebar"')

    # terminal penutup: { "awalan": "~/folder → ", "ketik": "perintah", "keluaran": [{ "teks": ..., "jenis": ... }] }
    T = n.get("terminal")
    if T is not None:
        bentuk = '"terminal" harus { "awalan": "~/x → ", "ketik": "bun run x.ts", "keluaran": [{ "teks": "...", "jenis": "redup" }] }'
        if not (isinstance(T, dict) and isinstance(T.get("awalan"), str) and isinstance(T.get("ketik"), str)
                and isinstance(T.get("keluaran"), list)):
            galat.append(bentuk)
        else:
            teks_semua = [("perintah", T["awalan"] + T["ketik"])]
            if len(T["awalan"] + T["ketik"]) > KOLOM:
                saran.append(f"perintah terminal {len(T['awalan'] + T['ketik'])} huruf, sebaiknya paling banyak {KOLOM}")
            for j, o in enumerate(T["keluaran"], 1):
                if not isinstance(o, dict) or not isinstance(o.get("teks"), str):
                    galat.append(f"terminal keluaran {j}: " + bentuk)
                    continue
                if o.get("jenis") not in JENIS_KELUARAN:
                    galat.append(f'terminal keluaran {j}: "jenis" harus salah satu dari {", ".join(sorted(JENIS_KELUARAN))} (biasanya redup, lalu ok)')
                teks_semua.append((f"keluaran {j}", o["teks"]))
            for nama, teks in teks_semua:
                aneh = sorted({c for c in teks if not huruf_aman(c)})
                if aneh:
                    galat.append(f"terminal {nama}: huruf tidak ada di font: {' '.join(aneh)}")
    if not 12 <= jumlah_kode <= 20:
        saran.append(f"{jumlah_kode} baris kode berisi; yang biasa 12 sampai 20 untuk 45-60 detik")
    if not any(isinstance(b, dict) and b.get("kamera") == "lebar" for b in baris):
        saran.append('tidak ada "kamera": "lebar"; tandai 2 baris di akhir bagian cerita')
    return galat, saran


def main() -> int:
    arg = sys.argv[1:]
    if not arg or arg[0] in ("-h", "--help"):
        print(__doc__)
        return 1
    sumber = arg[0]
    keluar = None
    if "--keluar" in arg:
        keluar = arg[arg.index("--keluar") + 1]
    elif os.path.isdir("/mnt/user-data/outputs"):
        keluar = "/mnt/user-data/outputs"
    else:
        keluar = os.path.join("out", "studio")

    try:
        with open(sumber, encoding="utf-8") as f:
            n = json.load(f)
    except json.JSONDecodeError as e:
        print(f"GALAT: {sumber} bukan JSON yang utuh (baris {e.lineno}, kolom {e.colno}): {e.msg}")
        return 1
    except OSError as e:
        print(f"GALAT: {e}")
        return 1

    galat, saran = periksa(n)
    for s in saran:
        print("SARAN:", s)
    if galat:
        for g in galat:
            print("GALAT:", g)
        print(f"{len(galat)} galat: betulkan naskahnya lalu jalankan lagi.")
        return 1

    jadi = {"gaya": "ketik", **{k: v for k, v in n.items() if k != "gaya"}}
    nama = os.path.splitext(os.path.basename(sumber))[0]
    if nama.endswith("-ketik"):
        nama = nama[: -len("-ketik")]
    os.makedirs(keluar, exist_ok=True)
    tujuan = os.path.join(keluar, f"{nama}-ketik.json")
    with open(tujuan, "w", encoding="utf-8") as f:
        json.dump(jadi, f, ensure_ascii=False, indent=1)
        f.write("\n")
    kode = sum(1 for b in n["baris"] if b["kode"].strip())
    huruf = sum(len(b["kode"]) for b in n["baris"])
    print(f"STUDIO SIAP: {tujuan}  ({kode} baris kode, {huruf} huruf, cps {n.get('cps', 11)})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
