"""Suara dialog gaya KALEM: satu rekaman per baris naskah (narator dan tiap tokoh), disusun jadi satu linimasa.

  python3 -m mesin.dialog            ->  suara/linimasa.json + suara/vo.wav
  python3 -m mesin.dialog --cek      ->  juga tabel waktu tiap kata (cari kata yang meleset, betulkan lewat "koreksi")

Masukan (di folder proyek):
  naskah.json                 baris dialog, penutur, jeda (lihat references/gaya-kalem.md)
  suara/baris/<berkas>.mp3    satu berkas per baris (.wav / .m4a juga boleh); nama = "berkas" di naskah.json

Waktu kata dari whisper-cli (disimpan di suara/waktu/<berkas>.json bersama sidik rekamannya: rekaman diganti = diukur ulang
sendiri; hapus berkas itu untuk memaksa ukur ulang). Tanpa whisper,
waktu kata diperkirakan dari suku kata di bagian yang bersuara: mulut dan potongan masih pas, caption bisa meleset sedikit.

linimasa.json: fps, akhir_suara, baris[{berkas, penutur, teks, mulai, selesai, kata[(a, b, kata)], frame0, kuat[per frame]}],
caption[{mulai, selesai, teks, warna, penutur}]. Kata caption memakai ejaan naskah, bukan ejaan whisper."""
import json, os, re, sys, glob, shutil, subprocess, difflib, wave
import numpy as np

SR = 44100
PRJ = os.getcwd()
S = os.path.join(PRJ, "suara")


def naskah():
    p = os.path.join(PRJ, "naskah.json")
    if not os.path.exists(p): sys.exit("naskah.json tidak ada di folder ini. Jalankan dari folder proyek.")
    return json.load(open(p, encoding="utf-8"))


def bersih(s): return "".join(ch for ch in s.lower() if ch.isalnum())


def suku(w): return len(re.findall(r"[aiueo]+", w.lower())) + 0.4


def baca(p):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(b, np.float32).copy()


def sidik(p):
    """sidik isi berkas suara: waktu kata yang tersimpan hanya dipakai untuk rekaman yang sama persis."""
    import hashlib
    return hashlib.sha1(open(p, "rb").read()).hexdigest()[:16]


def _whisper_exe():
    exe = shutil.which("whisper-cli") or shutil.which("whisper-cpp")
    model = os.environ.get("WHISPER_MODEL") or next(iter(sorted(glob.glob(os.path.expanduser("~/.cache/whisper.cpp/ggml-*.bin")), reverse=True)), None)
    return (exe, model) if exe and model else (None, None)


def waktu_whisper(berkas, asal, bahasa):
    """[(dari, sampai, teks)] dari whisper (dicache di suara/waktu/<berkas>.json); None kalau whisper tidak ada."""
    js = os.path.join(S, "waktu", berkas + ".json"); sid = sidik(asal)
    if os.path.exists(js):                       # cache hanya berlaku untuk rekaman yang sama persis (sidik isi berkas)
        try: lama = json.load(open(js, encoding="utf-8")).get("sidik", "")
        except (ValueError, OSError): lama = "rusak"
        if lama and lama != sid:
            if not _whisper_exe()[0]:
                print(f"PERINGATAN {berkas}: waktu tersimpan milik rekaman lain dan whisper tidak ada: dipakai perkiraan"); return None
            print(f"  {berkas}: rekaman berubah sejak diukur, diukur ulang"); os.remove(js)
    if not os.path.exists(js):
        exe, model = _whisper_exe()
        if not exe: return None
        os.makedirs(os.path.join(S, "waktu"), exist_ok=True); os.makedirs(os.path.join(S, "wav"), exist_ok=True)
        w16 = os.path.join(S, "wav", berkas + ".wav")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", asal, "-ar", "16000", "-ac", "1", w16], check=True)
        subprocess.run([exe, "-m", model, "-l", bahasa, "-ml", "1", "-sow", "-oj", "-of", js[:-5], "-np", w16], capture_output=True)
        if not os.path.exists(js): return None
        d = json.load(open(js, encoding="utf-8")); d = dict(sidik=sid, transcription=d.get("transcription", []))
        json.dump(d, open(js, "w", encoding="utf-8"), ensure_ascii=False)
    d = json.load(open(js, encoding="utf-8"))["transcription"]
    return [(s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000, s["text"].strip()) for s in d if bersih(s["text"])]


def rata_frasa(ws, tok):
    """whisper (-ml 1) memberi kata pertama sesudah jeda durasi sangat pendek. Batas frasa (antar tanda baca) dari whisper sudah
    tepat, jadi waktu kata di dalam frasa dibagi ulang menurut jumlah suku kata."""
    out = list(ws); i0 = 0
    for i, w in enumerate(tok):
        if w[-1] in ".,!?" or i == len(tok) - 1:
            s0, s1 = ws[i0][0], ws[i][1]
            bobot = [suku(x) for x in tok[i0:i + 1]]; tot = sum(bobot); c = s0
            for k, b in zip(range(i0, i + 1), bobot):
                d = (s1 - s0) * b / tot; out[k] = (c, c + d); c += d
            i0 = i + 1
    return out


def bersuara(x):
    """(awal, akhir) bagian yang bersuara (detik), dari energi per 10 ms."""
    hop = SR // 100; n = len(x) // hop
    if n == 0: return 0.0, len(x) / SR
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1) + 1e-12)
    on = np.where(rms > max(1e-4, np.percentile(rms, 95) * 0.08))[0]
    if len(on) == 0: return 0.0, len(x) / SR
    return on[0] / 100, (on[-1] + 1) / 100


def perkiraan(x, tok):
    """tanpa whisper: kata dibagi menurut suku kata di bagian bersuara; jeda kecil sesudah tanda baca."""
    a, b = bersuara(x)
    bobot = [suku(w) + (0.9 if w[-1] in ".,!?" else 0.0) for w in tok]; tot = sum(bobot); c = a; out = []
    for w, bb in zip(tok, bobot):
        d = (b - a) * bb / tot; isi = d - (0.9 * (b - a) / tot if w[-1] in ".,!?" else 0.0)
        out.append((c, c + max(0.06, isi))); c += d
    return out


def cocokkan(ws, tok):
    """waktu tiap kata naskah dari kata whisper. Jumlah sama: urut satu-satu. Beda: dicocokkan per ejaan, yang tidak ketemu
    diisi di antara tetangganya. Kembalikan (waktu, keterangan)."""
    if len(ws) == len(tok): return rata_frasa([(a, b) for a, b, _ in ws], tok), "whisper"
    t = [None] * len(tok)
    sm = difflib.SequenceMatcher(None, [bersih(w) for w in tok], [bersih(x[2]) for x in ws], autojunk=False)
    for i0, j0, n in sm.get_matching_blocks():
        for k in range(n): t[i0 + k] = (ws[j0 + k][0], ws[j0 + k][1])
    kenal = [i for i in range(len(tok)) if t[i]]
    if len(kenal) < max(1, len(tok) * 0.5): return None, f"whisper tidak cocok ({len(ws)} kata terdengar, {len(tok)} di naskah)"
    i = 0
    while i < len(tok):
        if t[i]: i += 1; continue
        j = i
        while j < len(tok) and not t[j]: j += 1
        a = t[i - 1][1] if i > 0 else max(0.0, (t[j][0] if j < len(tok) else ws[-1][1]) - 0.3 * (j - i))
        b = t[j][0] if j < len(tok) else max(a + 0.25 * (j - i), ws[-1][1])
        bobot = [suku(w) for w in tok[i:j]]; tot = sum(bobot); c = a
        for k, bb in zip(range(i, j), bobot): d = (b - a) * bb / tot; t[k] = (c, c + d); c += d
        i = j
    return rata_frasa(t, tok), f"whisper sebagian ({len(kenal)}/{len(tok)} kata cocok, sisanya diisi)"


def berkas_suara(berkas):
    for e in ("mp3", "wav", "m4a", "aac", "ogg", "flac"):
        p = os.path.join(S, "baris", berkas + "." + e)
        if os.path.exists(p): return p
    return None


def main():
    N = naskah(); fps = N.get("fps", 30); bahasa = N.get("bahasa", "id")
    PEN = N.get("penutur", {}); KOREKSI = N.get("koreksi", {})
    hilang = [b["berkas"] for b in N["baris"] if not berkas_suara(b["berkas"])]
    if hilang: sys.exit("rekaman belum ada di suara/baris/: " + ", ".join(hilang))
    if not _whisper_exe()[0] and not all(os.path.exists(os.path.join(S, "waktu", b["berkas"] + ".json")) for b in N["baris"]):
        print("PERINGATAN: whisper-cli tidak ada: waktu kata hanya perkiraan dari suku kata (pasang whisper-cli untuk caption tepat)")
    garis, kap, potong, beda, t = [], [], [], [], N.get("mulai", 0.30)
    for b in N["baris"]:
        berkas, pen, teks, jeda = b["berkas"], b["penutur"], b["teks"], b.get("jeda", 0.25)
        if pen not in PEN: sys.exit(f"penutur '{pen}' (baris {berkas}) belum ada di 'penutur' naskah.json")
        x = baca(berkas_suara(berkas))
        grup = [g.split() for g in teks.split("|") if g.strip()]; tok = [w for g in grup for w in g]
        ws = waktu_whisper(berkas, berkas_suara(berkas), bahasa); cara = "perkiraan"
        wt = None
        if ws:
            wt, cara = cocokkan(ws, tok)
            mirip = difflib.SequenceMatcher(None, bersih(" ".join(tok)), bersih(" ".join(w for _, _, w in ws)), autojunk=False).ratio()
            if mirip < 0.5: beda.append(f"{berkas} (kemiripan {mirip:.0%}, terdengar: {' '.join(w.strip(chr(34) + chr(39)) for _, _, w in ws)[:50]})")
        if wt is None: wt = perkiraan(x, tok); cara = cara if ws else "perkiraan (tanpa whisper)"
        u0, u1 = (ws[0][0], ws[-1][1]) if ws and cara.startswith("whisper") else (wt[0][0], wt[-1][1])
        for k, ab in KOREKSI.get(berkas, {}).items(): wt[int(k)] = tuple(ab)
        a0 = max(0.0, min(u0, wt[0][0]) - 0.05); a1 = min(len(x) / SR, max(u1, wt[-1][1]) + 0.15)      # potong: jangan pernah memotong kata
        seg = x[int(a0 * SR):int(a1 * SR)].copy()
        n = int(0.012 * SR); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
        potong.append((t, seg))
        kata = [(round(t + a - a0, 3), round(t + bb - a0, 3), w) for (a, bb), w in zip(wt, tok)]
        nf = int(np.ceil(len(seg) / SR * fps)); hop = SR // fps
        rms = np.array([np.sqrt(np.mean(seg[k * hop:(k + 1) * hop] ** 2) + 1e-12) for k in range(nf)])
        rms = rms / max(1e-6, np.percentile(rms, 92))             # kuat suara per frame (mulut bergerak), dinormalkan per baris
        garis.append(dict(berkas=berkas, penutur=pen, teks=" ".join(tok), mulai=round(t, 3), selesai=round(t + len(seg) / SR, 3), kata=kata,
                          frame0=int(round(t * fps)), kuat=[round(float(v), 3) for v in rms], cara=cara))
        p = PEN[pen]; i = 0
        for g in grup:
            gk = kata[i:i + len(g)]; i += len(g)
            kap.append(dict(mulai=gk[0][0], selesai=gk[-1][1], teks=" ".join(w for _, _, w in gk).upper(),
                            warna=p.get("warna", "putih"), penutur=p.get("label")))
        t += len(seg) / SR + jeda
    # caption menyambung: tetap tampil sampai caption berikutnya muncul (kalau dekat), kalau tidak +0,3 dtk
    for i, c in enumerate(kap):
        nx = kap[i + 1]["mulai"] if i + 1 < len(kap) else c["selesai"] + 0.4
        c["selesai"] = round(nx if nx - c["selesai"] < 0.45 else c["selesai"] + 0.3, 3)
    akhir = t - (N["baris"][-1].get("jeda", 0.25) if N["baris"] else 0)
    vo = np.zeros(int((akhir + 4.0) * SR), np.float32)
    for t0, seg in potong: i0 = int(t0 * SR); vo[i0:i0 + len(seg)] += seg[:len(vo) - i0]
    with wave.open(os.path.join(S, "vo.wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(vo, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump(dict(fps=fps, akhir_suara=round(akhir, 3), baris=garis, caption=kap), open(os.path.join(S, "linimasa.json"), "w", encoding="utf-8"),
              ensure_ascii=False, indent=1)
    for g in garis: print(f'{g["berkas"]:12s} {g["mulai"]:6.2f}-{g["selesai"]:6.2f}  [{g["cara"]}]  {g["teks"][:56]}')
    print(f"akhir suara {akhir:.2f} dtk | film {akhir + 0.40:.2f} dtk + kartu | {len(kap)} caption")
    for x in beda: print("PERINGATAN rekaman tidak cocok dengan teks naskah (rekaman lama atau salah berkas?):", x)
    dipakai = {b["berkas"] for b in N["baris"]}
    sisa = sorted(os.path.basename(p) for p in glob.glob(os.path.join(S, "baris", "*")) if os.path.splitext(os.path.basename(p))[0] not in dipakai)
    if sisa: print(f"catatan: {len(sisa)} berkas di suara/baris tidak dipakai naskah (mis. suara contoh): " + ", ".join(sisa[:6]) + (" ..." if len(sisa) > 6 else ""))
    if "--cek" in sys.argv:
        for g in garis:
            print(g["berkas"])
            for k, (a, bb, w) in enumerate(g["kata"]):
                tanda = "  <- pendek?" if bb - a < 0.09 else ("  <- panjang?" if bb - a > 1.1 else "")
                print(f"   {k:2d} {a - g['mulai'] + 0.05:6.2f}-{bb - g['mulai'] + 0.05:6.2f}  {w}{tanda}")
        print("detik di tabel = detik di dalam berkas suara aslinya (kira-kira). Betulkan dengan naskah.json \"koreksi\": "
              "{\"<berkas>\": {\"<nomor kata>\": [dari, sampai]}}")


# ------------------------------------------------------------------ rujukan waktu (dipakai musik dan film)
def waktu(L, ref):
    """detik film dari rujukan teks:
      angka                 detik itu
      "akhir"               akhir film (akhir suara + 0,40; kartu BERSAMBUNG mulai di sini)
      "02_ibu"              mulai baris 02_ibu
      "02_ibu@telur"        mulai kata "telur" di baris itu;  "02_ibu@telur#2" = kemunculan kedua
      ...+0.2 / ...-0.35    geser (detik), mis. "05_nabel@jadi-0.35" """
    if isinstance(ref, (int, float)): return float(ref)
    m = re.match(r"^(.*?)([+-]\d+(?:\.\d+)?)?$", ref.strip()); dasar, geser = m.group(1), float(m.group(2) or 0)
    if dasar == "akhir": return L["akhir_suara"] + 0.40 + geser
    B = {g["berkas"]: g for g in L["baris"]}
    if "@" not in dasar:
        if dasar not in B: raise KeyError(f"baris '{dasar}' tidak ada (yang ada: {', '.join(B)})")
        return B[dasar]["mulai"] + geser
    br, w = dasar.split("@", 1); ke = 1
    if "#" in w: w, ke = w.split("#"); ke = int(ke)
    if br not in B: raise KeyError(f"baris '{br}' tidak ada")
    c = [a for a, b, x in B[br]["kata"] if bersih(x) == bersih(w)]
    if len(c) < ke: raise KeyError(f"kata '{w}' (ke-{ke}) tidak ada di baris {br}: {[x for _, _, x in B[br]['kata']]}")
    return c[ke - 1] + geser


if __name__ == "__main__":
    main()
