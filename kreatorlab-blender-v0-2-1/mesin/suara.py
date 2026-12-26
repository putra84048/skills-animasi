"""Jalur suara Kreatorlab Blender (python3 biasa + numpy + ffmpeg; whisper-cli dianjurkan). Dijalankan dari folder proyek:

  python3 -m mesin.suara siap      suara/vo_asli.(mp3|wav|m4a) -> suara/cepat.wav + suara/kata_mentah.json
  python3 -m mesin.suara susun     cerita.json + kata -> suara/vo.wav, suara/kata_rapi.json, suara/waktu.json
  python3 -m mesin.suara campur    narator + musik latar + teriakan jeda + desir -> suara/mix.wav   (--tanpa-musik -> mix_tanpa_musik.wav)

cerita.json: {"judul", "bahasa": "en" (atau "id"), "kata_per_detik": 3.8, "teriak": "HUSS!", "denyut": 0.3197, "geser": 0.155,
              "bagian": [{"teks": "In this town, ...", "jeda": 3}, ...]}     jeda = panjang jeda musik sesudah bagian itu (ketukan; 0 = tanpa jeda)
"""
import os, sys, json, re, glob, wave, shutil, subprocess, difflib
import numpy as np

SR = 44100
P = os.getcwd(); S = os.path.join(P, "suara")


def cerita():
    c = json.load(open(os.path.join(P, "cerita.json"), encoding="utf-8"))
    c.setdefault("kata_per_detik", 3.8); c.setdefault("teriak", "HUSS!"); c.setdefault("denyut", 0.3197); c.setdefault("geser", 0.155)
    return c


def baca(p):
    w = wave.open(p); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return x.reshape(-1, w.getnchannels()).mean(1) if w.getnchannels() > 1 else x


def tulis(p, x):
    w = wave.open(p, "w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
def durasi(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())


def _whisper(wav16):
    """kata bertanda waktu dari whisper-cli; None kalau tidak terpasang."""
    exe = shutil.which("whisper-cli") or shutil.which("whisper-cpp")
    model = os.environ.get("WHISPER_MODEL") or next(iter(sorted(glob.glob(os.path.expanduser("~/.cache/whisper.cpp/ggml-*.bin")), reverse=True)), None)
    if not exe or not model: return None
    subprocess.run([exe, "-m", model, "-l", os.environ.get("BAHASA") or cerita().get("bahasa", "en"), "-ml", "1", "-sow", "-oj", "-of", os.path.join(S, "kata"), wav16], capture_output=True)
    try: d = json.load(open(os.path.join(S, "kata.json"), encoding="utf-8"))["transcription"]
    except Exception: return None
    w = [[s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000, s["text"].strip()] for s in d if norm(s["text"])]
    i = 0                                   # whisper menumpuk awal kata di awal kalimat: sebar ulang kata yang mulainya hampir sama
    while i < len(w):
        j = i
        while j + 1 < len(w) and w[j + 1][0] - w[i][0] < 0.06: j += 1
        if j > i:
            akhir = w[j + 1][0] if j + 1 < len(w) else w[j][1]; akhir = min(akhir, w[i][0] + 0.32 * (j - i + 1) + 0.3)
            pj = [len(x[2]) + 2 for x in w[i:j + 1]]; tot = sum(pj); mulai = w[i][0]; dur = (akhir - mulai) * (j - i + 1) / (j - i + 2); acc = 0
            for k in range(i, j + 1): w[k][0] = mulai + dur * acc / tot; acc += pj[k - i]
        i = j + 1
    return w


def siap():
    """rapatkan jeda napas, percepat ke tempo gaya (kata per detik), lalu tandai waktu tiap kata NASKAH."""
    c = cerita(); os.makedirs(S, exist_ok=True)
    asal = next((p for e in ("mp3", "wav", "m4a") for p in [os.path.join(S, "vo_asli." + e)] if os.path.exists(p)), None)
    if not asal: sys.exit("taruh narasi di suara/vo_asli.mp3 (atau .wav / .m4a)")
    rapat = os.path.join(S, "rapat.wav"); cepat = os.path.join(S, "cepat.wav")
    ff("-i", asal, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,silenceremove=stop_periods=-1:stop_duration=0.16:stop_threshold=-38dB", "-ar", str(SR), "-ac", "1", rapat)
    tok = [(t, k) for k, b in enumerate(c["bagian"]) for t in b["teks"].split()]
    tempo = min(1.35, max(0.9, durasi(rapat) / (len(tok) / c["kata_per_detik"])))
    ff("-i", rapat, "-af", f"atempo={tempo:.3f},loudnorm=I=-16:TP=-1.5", "-ar", str(SR), "-ac", "1", cepat)
    ff("-i", cepat, "-ar", "16000", "-ac", "1", os.path.join(S, "c16.wav"))
    D = durasi(cepat); w = _whisper(os.path.join(S, "c16.wav")); t0 = [None] * len(tok); t1 = [None] * len(tok)
    if w:                                   # cocokkan kata naskah dengan kata yang terdengar; yang tak cocok diisi di antaranya
        sm = difflib.SequenceMatcher(None, [norm(t) for t, _ in tok], [norm(x[2]) for x in w], autojunk=False)
        for a, b, n in sm.get_matching_blocks():
            for i in range(n): t0[a + i], t1[a + i] = w[b + i][0], w[b + i][1]
    kenal = [i for i in range(len(tok)) if t0[i] is not None]
    if len(kenal) < len(tok) * 0.5:         # tanpa whisper (atau hasilnya kacau): bagi rata menurut panjang kata. Kasar; pasang whisper-cli untuk hasil tepat.
        pj = np.cumsum([0] + [len(t) + 2 for t, _ in tok]); pj = pj / pj[-1] * D
        t0 = list(pj[:-1]); t1 = list(pj[1:]); cara = "perkiraan (tanpa whisper)"
    else:
        cara = f"whisper ({len(kenal)}/{len(tok)} kata cocok)"
        for i in range(len(tok)):
            if t0[i] is None:
                a = max([k for k in kenal if k < i], default=None); b = min([k for k in kenal if k > i], default=None)
                ta = t1[a] if a is not None else 0.0; tb = t0[b] if b is not None else D
                n = (b if b is not None else len(tok)) - (a if a is not None else -1) - 1; k = i - (a if a is not None else -1) - 1
                t0[i] = ta + (tb - ta) * k / n; t1[i] = ta + (tb - ta) * (k + 1) / n
    json.dump([[round(float(a), 3), round(float(b), 3), t, k] for (t, k), a, b in zip(tok, t0, t1)], open(os.path.join(S, "kata_mentah.json"), "w"), ensure_ascii=False)
    print(f"siap: {len(tok)} kata, {D:.1f} dtk = {len(tok) / D:.2f} kata/dtk (dipercepat {tempo:.2f}x), waktu kata: {cara}")


def susun():
    """potong narasi per bagian, sisipkan jeda musik tepat di denyut lagu latar. Teriakan jatuh di tiap ketukan utama (2 denyut)."""
    c = cerita(); x = baca(os.path.join(S, "cepat.wav")); w = json.load(open(os.path.join(S, "kata_mentah.json"), encoding="utf-8"))
    DEN, GES = c["denyut"], c["geser"]; KB = 2 * DEN; nb = len(c["bagian"])
    awal = [min(a for a, b, t, k in w if k == i) for i in range(nb)]; ujung = [max(b for a, b, t, k in w if k == i) for i in range(nb)]
    batas = [0.0] + [max(ujung[i] + 0.03, min(awal[i + 1] - 0.04, ujung[i] + 0.25)) for i in range(nb - 1)] + [len(x) / SR]
    out = np.zeros(int((len(x) / SR + nb * 8 + 4) * SR), np.float32); kata, bagian, jeda, teriak = [], [], [], []; t = 0.0
    for i, b in enumerate(c["bagian"]):
        a0, a1 = batas[i], min(batas[i + 1], ujung[i] + 0.12)
        seg = x[int(a0 * SR):int(a1 * SR)].copy(); f = int(0.012 * SR); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
        out[int(t * SR):int(t * SR) + len(seg)] += seg
        kata += [[round(p - a0 + t, 3), round(q - a0 + t, 3), tx] for p, q, tx, k in w if k == i]
        bagian.append([round(t, 3), round(t + a1 - a0, 3)]); nk = int(b.get("jeda", 0))
        if nk:
            j0 = float(np.ceil((t + a1 - a0 + 0.03 - GES) / DEN) * DEN + GES); j1 = j0 + nk * KB; jeda.append([round(j0, 3), round(j1, 3)])
            if c.get("pola_teriak", "ketukan") == "tiga":       # pilihan: rangkaian tiga teriakan rapat (selang 3/5 denyut), satu rangkaian tiap 3 denyut
                u = 3 * DEN / 5
                for pd in range(1, 2 * nk - 1, 3):
                    for i3 in range(3):
                        tt = j0 + pd * DEN + i3 * u; teriak.append(round(tt, 3))
                        if c["teriak"]: kata.append([round(tt, 3), round(tt + (u - 0.02 if i3 < 2 else 0.5), 3), c["teriak"]])
            else:                                               # bawaan gaya: satu teriakan utuh di tiap ketukan utama
                for k in range(nk):
                    teriak.append(round(j0 + k * KB, 3))
                    if c["teriak"]: kata.append([round(j0 + k * KB, 3), round(j0 + (k + 1) * KB - 0.03, 3), c["teriak"]])
            t = j1 + 0.02
        else: t = t + a1 - a0 + 0.05
    DUR = round(t + 0.08, 2); tulis(os.path.join(S, "vo.wav"), out[:int(DUR * SR)]); kata.sort()
    json.dump(kata, open(os.path.join(S, "kata_rapi.json"), "w"), ensure_ascii=False)
    json.dump(dict(dur=DUR, bagian=bagian, jeda=jeda, ketuk=KB, denyut=DEN, geser=GES, teriak=teriak), open(os.path.join(S, "waktu.json"), "w"))
    print(f"susun: {DUR} dtk, {len(jeda)} jeda di", [j[0] for j in jeda])


def _hentak():
    """pengganti teriakan kalau suara/teriak.wav tidak ada: tepuk + nada pendek."""
    n = int(0.22 * SR); t = np.arange(n) / SR; z = np.random.RandomState(3).randn(n).astype(np.float32); z -= np.convolve(z, np.ones(10) / 10, "same")
    return (0.5 * z * np.exp(-t * 28) + 0.5 * np.sin(2 * np.pi * 294 * t) * np.exp(-t * 14)).astype(np.float32) * 0.6


def _pendek(h, vokal=0.085, desis=0.075):
    """kata jeda dipadatkan jadi ±0,17 dtk untuk teriakan rapat: awal vokalnya disambung langsung ke desis akhirnya ("hu" + "ss")."""
    n = int(0.01 * SR); k = len(h) // n; e = np.array([np.sqrt((h[i * n:(i + 1) * n] ** 2).mean()) for i in range(k)])
    def tinggi(i):
        sp = np.abs(np.fft.rfft(h[i * n:(i + 1) * n] * np.hanning(n))); f = np.fft.rfftfreq(n, 1 / SR); return sp[f > 3500].sum() / (sp.sum() + 1e-9)
    hf = np.array([tinggi(i) for i in range(k)])
    v0 = next((i for i in range(k) if e[i] > 0.35 * e.max() and hf[i] < 0.5), 0)                      # awal vokal
    d0 = next((i for i in range(v0 + 4, k) if hf[i] > 0.7 and e[i] > 0.04 * e.max()), None)             # awal desis
    a = h[v0 * n:v0 * n + int(vokal * SR)].copy()
    if d0 is None: return a * np.minimum(1, np.linspace(4, 0, len(a)))
    b = h[d0 * n + n:d0 * n + n + int(desis * SR)].copy() * 1.6; x = int(0.015 * SR)
    a[-x:] *= np.linspace(1, 0, x); b[:x] *= np.linspace(0, 1, x); b[-x:] *= np.linspace(1, 0, x)
    out = np.zeros(len(a) + len(b) - x, np.float32); out[:len(a)] += a; out[len(a) - x:] += b
    return out


def campur(tanpa_musik=False):
    sys.path.insert(0, P)
    from mesin.musik import bawaan
    W = json.load(open(os.path.join(S, "waktu.json"))); DUR, K, G = W["dur"], W["ketuk"], W.get("geser", 0.0)
    n = int(DUR * SR); mix = np.zeros(n + SR, np.float32); vo = baca(os.path.join(S, "vo.wav")); mix[:min(n, len(vo))] += vo[:n]
    env = np.sqrt(np.convolve(mix[:n] ** 2, np.ones(4410) / 4410, "same")); duck = 1 - 0.55 * np.clip(env / 0.08, 0, 1)        # musik menunduk saat narator bicara
    if not tanpa_musik:
        m = np.concatenate([np.zeros(int(G * SR), np.float32), bawaan(DUR, bpm=60 / K, drop=[(p - G, q - G) for p, q in W["jeda"]])])[:n]
        penuh = np.zeros(n, np.float32)
        for a, b in W["jeda"]: penuh[int(a * SR):int(b * SR)] = 1
        penuh = np.convolve(penuh, np.ones(400) / 400, "same")
        mix[:n] += m * (0.20 + 0.62 * penuh) * duck * np.clip((DUR - np.arange(n) / SR) / 0.25, 0, 1)
    pt = os.path.join(S, "teriak.wav")           # satu teriakan pendek dari suara naratormu sendiri (mis. kata jeda diucapkan sekali)
    if os.path.exists(pt):
        tmp = os.path.join(S, "_teriak44.wav"); ff("-i", pt, "-af", "silenceremove=start_periods=1:start_threshold=-40dB", "-ar", str(SR), "-ac", "1", tmp)
        # pakai kata UTUH sampai desis akhirnya ("hu-ss"); dipotong di tengah, bunyinya jadi "huk". Paling panjang satu ketukan.
        h = baca(tmp)[:int(min(0.62, K - 0.03) * SR)].copy(); f = int(0.04 * SR); h[-f:] *= np.linspace(1, 0, f); h /= np.abs(h).max() + 1e-6
        desis = h - np.convolve(h, np.ones(14) / 14, "same"); h = h + 2.2 * desis          # angkat desis akhir supaya tetap terdengar di atas musik
        h = np.tanh(h * 1.3) * 0.78
    else: h = _hentak()
    rapat = len(W["teriak"]) > 1 and min(b - a for a, b in zip(W["teriak"], W["teriak"][1:])) < 0.3
    if rapat and os.path.exists(pt): h = _pendek(h)
    for tt in W["teriak"]:
        p = int(tt * SR); mix[p:p + len(h)] += h[:len(mix) - p]
    pc = os.path.join(S, "cut.json")
    for k, c_ in enumerate(json.load(open(pc)) if os.path.exists(pc) else []):               # desir di tiap pergantian shot
        a = max(0, int((c_ - 0.12) * SR)); k2 = int(0.24 * SR); z = np.random.RandomState(k).randn(k2).astype(np.float32)
        z = np.convolve(z, np.ones(24) / 24, "same"); mix[a:a + k2] += 0.07 * (z * np.sin(np.linspace(0, np.pi, k2)) ** 2)[:len(mix) - a]
    keluar = os.path.join(S, "mix_tanpa_musik.wav" if tanpa_musik else "mix.wav"); tulis(keluar, np.tanh(mix[:n] * 1.1) * 0.9)
    print("campur:", os.path.basename(keluar), DUR, "dtk")


if __name__ == "__main__":
    a = sys.argv[1:] or [""]
    if a[0] == "siap": siap()
    elif a[0] == "susun": susun()
    elif a[0] == "campur": campur("--tanpa-musik" in a)
    else: print(__doc__)
