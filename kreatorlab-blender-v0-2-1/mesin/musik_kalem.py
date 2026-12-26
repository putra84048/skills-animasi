"""Musik gaya KALEM + campuran suara. Semua bunyi dibuat dengan kode (tidak ada lagu pihak lain).

  python3 -m mesin.musik_kalem      ->  suara/musik.wav, suara/campur.wav (suara + musik), suara/tanpa_musik.wav

Diatur di naskah.json "musik" (rujukan waktu seperti di mesin.dialog.waktu: "05_nabel@jadi-0.35", "09_nabel", 0, ...):

  "musik": {
    "bagian": [ {"dari": 0, "suasana": "jenaka"},
                {"dari": "05_nabel@jadi-0.35", "suasana": "malam"},
                {"dari": "09_nabel-0.10", "suasana": "tegang"}, ... ],      tiap bagian berlaku sampai bagian berikutnya
    "aksen":  [ {"bunyi": "sengat", "di": "02_ibu"}, {"bunyi": "boing", "di": "04_bapak@nyasar"}, ... ]
  }

Suasana:  jenaka  pizzicato oom-pah + marimba (F mayor), untuk keseharian yang lucu ("kuat": 0.9 untuk lebih pelan)
          malam   dengung, jangkrik, petik pelan berayun; santai, bukan seram
          tegang  mengendap: balok kayu + detak; kalau ada aksen "ungkap" di dalamnya: desir naik, hantaman, lalu tremolo
          hangat  pad lembut + glockenspiel (rukun, lega, baikan); siang hari: "jangkrik": false
          sedih   pad minor pelan + glockenspiel jarang (kehilangan, menyesal)
          sepi    hanya dengung pelan (jeda, canggung)
Aksen:    sengat (Ibu curiga, bentakan) · ting (gelas kosong, ketahuan) · boing (alasan konyol) · kilau (benda ajaib
          muncul) · desir (pindah tempat/waktu; aksen di titik potong) · ungkap (desir 1,3 dtk + hantaman TEPAT di kata)
          · hantam · wahwah (nasib sial di kalimat terakhir)
Kartu BERSAMBUNG selalu dapat dun-dun-DUN. Musik tidak pernah sunyi; di bawah suara diredam ±6 dB.
Musik sendiri yang berlisensi: taruh di musik/latar.mp3 (dipakai sebagai ganti musik kode, dipotong dan dipudarkan)."""
import json, os, sys, wave, subprocess
import numpy as np
from .musik import SR, N, _tambah, _dentum, _tepuk, _hat, _petik, _bass
from .dialog import waktu, naskah, PRJ, S

rs = np.random.RandomState(7)


# ------------------------------------------------------------------ alat bunyi
def marimba(f, kuat=1.0, panjang=0.45):
    t = np.arange(int(panjang * SR)) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 80)
    return kuat * 0.32 * s * np.minimum(1, t * 1500)


def glock(f, kuat=1.0, panjang=1.2):
    t = np.arange(int(panjang * SR)) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12)
    return kuat * 0.20 * s * np.minimum(1, t * 3000)


def pad(nada, panjang, kuat=1.0, serang=0.6, lepas=0.8, getar=0.0):
    """pad lembut: tiap nada = 3 gergaji tipis yang sedikit dilaras beda."""
    n = int(panjang * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for m in nada:
        f = N(m)
        for d in (-0.08, 0.0, 0.07):
            ff = f * 2 ** (d / 12)
            s += sum(np.sin(2 * np.pi * ff * k * t + k) / k ** 1.6 for k in (1, 2, 3))
    s /= max(1, len(nada) * 3)
    e = np.minimum(1, t / serang) * np.minimum(1, (panjang - t) / lepas)
    if getar: e = e * (0.75 + 0.25 * np.sin(2 * np.pi * getar * t))
    return kuat * 0.5 * s * np.clip(e, 0, 1)


def balok(f=900, kuat=1.0):
    t = np.arange(int(0.09 * SR)) / SR
    return kuat * 0.35 * (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.3 * t)) * np.exp(-t * 60)


def jangkrik(panjang):
    out = np.zeros(int(panjang * SR))
    for ekor, (f0, jarak) in enumerate(((4600, 0.95), (5150, 1.35))):
        t0 = rs.uniform(0, 0.6)
        while t0 < panjang - 0.3:
            for k in range(rs.randint(3, 5)):
                n = int(0.028 * SR); tt = np.arange(n) / SR
                x = np.sin(2 * np.pi * (f0 + rs.uniform(-60, 60)) * tt) * np.sin(np.pi * tt / 0.028) ** 2
                _tambah(out, t0 + k * 0.042, x * (0.05 if ekor == 0 else 0.035))
            t0 += jarak * rs.uniform(0.7, 1.3)
    return out


def desir(panjang, kuat=1.0):
    n = int(panjang * SR); t = np.arange(n) / SR; z = rs.randn(n)
    z = np.diff(z, prepend=0) * (t / panjang) + np.convolve(z, np.ones(30) / 30, "same") * (1 - t / panjang)
    return kuat * 0.10 * z * (t / panjang) ** 2.2


def hantam(nada=(38, 41, 45, 50), kuat=1.0, panjang=2.2):
    x = np.zeros(int(panjang * SR)); _tambah(x, 0, _dentum(1.3 * kuat))
    t = np.arange(len(x)) / SR; s = np.zeros(len(x))
    for m in nada:
        for d in (-0.1, 0.1):
            f = N(m) * 2 ** (d / 12); s += np.tanh(2.2 * np.sin(2 * np.pi * f * t)) * 0.5
    return x + kuat * 0.22 * s / len(nada) * np.exp(-t * 1.6) * np.minimum(1, t * 800)


def boing(kuat=1.0, panjang=0.55):
    t = np.arange(int(panjang * SR)) / SR; f = 180 + 520 * (1 - np.exp(-t * 7)) + 25 * np.sin(2 * np.pi * 14 * t)
    return kuat * 0.30 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * np.minimum(1, t * 600)


def wahwah(kuat=1.0):
    out = np.zeros(int(2.0 * SR))
    for j, (nn, d) in enumerate(((58, 0.28), (57, 0.28), (56, 0.28), (55, 0.9))):
        n = int(d * SR); t = np.arange(n) / SR; f = N(nn) * (1 + (0.012 * np.sin(2 * np.pi * 5.5 * t) if j == 3 else 0))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = sum(np.sin(k * ph) / k ** 1.1 for k in range(1, 8)) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.08)
        _tambah(out, j * 0.30, kuat * 0.16 * x)
    return out


# ------------------------------------------------------------------ suasana
def jenaka(m, t0, t1, kuat=1.0, **_):
    AK = [(41, (65, 69, 72)), (38, (62, 65, 69)), (34, (62, 65, 70)), (36, (64, 67, 72))]          # F Dm Bb C
    MEL = [[(0, 72), (2, 69), (4, 65), (5, 69), (6, 72)], [(0, 74), (2, 72), (3, 69), (4, 74), (6, 77)],
           [(0, 74), (1, 72), (2, 70), (4, 70), (5, 74), (6, 72)], [(0, 72), (2, 67), (4, 64), (5, 67), (6, 70), (7, 72)]]
    ketuk = 0.5; i = 0; t = t0
    while t < t1 - 0.05:
        akar, akor = AK[i % 4]
        for k in range(4):
            tk = t + k * ketuk
            if tk >= t1: break
            _tambah(m, tk, _bass(N(akar + (0 if k % 2 == 0 else 7)), 0.9 * kuat, 0.22))
            for nn in akor: _tambah(m, tk + ketuk / 2, _petik(N(nn), 0.32 * kuat, 0.2))
            _tambah(m, tk + ketuk / 2, _hat(rs, 0.5 * kuat))
        if i % 8 >= 2:                                                 # melodi masuk sesudah 2 birama
            for e, nn in MEL[i % 4]:
                te = t + e * ketuk / 2
                if te < t1 - 0.05: _tambah(m, te, marimba(N(nn + (12 if i % 8 >= 6 else 0)), 0.55 * kuat))
        t += 4 * ketuk; i += 1


def dengung(m, t0, t1, kuat=0.10, **_):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR
    dr = (np.sin(2 * np.pi * N(38) * tt) + 0.5 * np.sin(2 * np.pi * N(45) * tt) + 0.2 * np.sin(2 * np.pi * N(50) * tt)) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.25 * tt))
    _tambah(m, t0, dr * np.minimum(1, tt / 1.0) * np.minimum(1, (t1 - t0 - tt) / 0.3) * kuat)


def malam(m, t0, t1, **_):
    dengung(m, t0, t1, 0.08); _tambah(m, t0, jangkrik(t1 - t0))
    JALAN = [50, 57, 53, 57, 52, 57, 53, 55]; k = 0; t = t0 + 0.3
    while t < t1 - 0.05:
        _tambah(m, t, _petik(N(JALAN[k % 8]), 0.6, 0.3))
        if k % 2 == 1: _tambah(m, t, balok(950, 0.3))
        t += 0.45; k += 1


def tegang(m, t0, t1, ungkap=None, **_):
    dengung(m, t0, t1, 0.10); _tambah(m, t0, jangkrik(t1 - t0) * 0.6)
    SNEAK = [50, 53, 57, 56, 55, 53, 52, 49]; k = 0; t = t0
    batas = (ungkap - 1.3) if ungkap else t1
    while t < batas:
        _tambah(m, t, balok(1100 if k % 2 == 0 else 820, 0.55))
        if k % 2 == 0: _tambah(m, t, _petik(N(SNEAK[(k // 2) % 8]), 0.75, 0.32)); _tambah(m, t, _dentum(0.4)); _tambah(m, t + 0.22, _dentum(0.28))
        t += 0.55; k += 1
    if ungkap and t1 - ungkap > 0.7:
        _tambah(m, ungkap + 0.5, pad((50, 53, 56), t1 - ungkap - 0.1, 0.5, serang=0.25, lepas=0.5, getar=7.0))


def _pad_arp(m, t0, t1, AK, kuat_glock=(0.55, 0.35), langkah=8, jangkrik_=0.5):
    bir = 2.4; i = 0; t = t0
    while t < t1 - 0.1:
        p = min(bir + 0.6, t1 - t + 0.5)
        _tambah(m, t, pad(AK[i % 4], p, 0.75, serang=0.5, lepas=0.7)); _tambah(m, t, _bass(N(AK[i % 4][0] - 12), 0.6, 1.2))
        arp = [AK[i % 4][1] + 12, AK[i % 4][2] + 12, AK[i % 4][3] + 12, AK[i % 4][2] + 12]
        for j in range(langkah):
            tj = t + j * bir / langkah
            if tj < t1 - 0.05: _tambah(m, tj, glock(N(arp[j % 4]), kuat_glock[0] if j % 2 == 0 else kuat_glock[1]))
        t += bir; i += 1
    if jangkrik_: _tambah(m, t0, jangkrik(t1 - t0) * jangkrik_)


def hangat(m, t0, t1, malam_=True, **_):
    _pad_arp(m, t0, t1, [(53, 57, 60, 65), (48, 55, 60, 64), (50, 57, 62, 65), (46, 53, 58, 62)], jangkrik_=0.5 if malam_ else 0)   # F C Dm Bb


def sedih(m, t0, t1, **_):
    _pad_arp(m, t0, t1, [(50, 57, 62, 65), (46, 53, 58, 62), (41, 48, 53, 57), (45, 52, 57, 61)], kuat_glock=(0.40, 0.0), langkah=4, jangkrik_=0)   # Dm Bb F A


def sepi(m, t0, t1, **_): dengung(m, t0, t1, 0.07)


SUASANA = dict(jenaka=jenaka, malam=malam, tegang=tegang, hangat=hangat, sedih=sedih, sepi=sepi)


def aksen(m, bunyi, t):
    if bunyi == "sengat": _tambah(m, t - 0.03, _dentum(0.8)); _tambah(m, t - 0.03, _tepuk(rs, 0.8))
    elif bunyi == "ting": _tambah(m, t + 0.05, glock(N(96), 0.7, 0.8)); _tambah(m, t + 0.17, glock(N(91), 0.5, 0.8))
    elif bunyi == "boing": _tambah(m, t + 0.1, boing(0.9))
    elif bunyi == "kilau":
        for j, nn in enumerate((74, 78, 81, 86, 90, 93)): _tambah(m, t - 0.25 + j * 0.06, glock(N(nn), 0.8, 1.4))
    elif bunyi == "desir": _tambah(m, t - 0.4, desir(0.5, 0.6))
    elif bunyi == "ungkap": _tambah(m, t - 1.3, desir(1.3, 1.0)); _tambah(m, t - 0.02, hantam((38, 41, 45, 50), 1.0, 2.0))
    elif bunyi == "hantam": _tambah(m, t - 0.02, hantam((38, 41, 45, 50), 0.8, 1.6))
    elif bunyi == "wahwah": _tambah(m, t - 0.05, wahwah(1.0))
    else: sys.exit(f"aksen '{bunyi}' tidak dikenal (sengat, ting, boing, kilau, desir, ungkap, hantam, wahwah)")


def latar_sendiri(dur):
    for e in ("mp3", "wav", "m4a"):
        p = os.path.join(PRJ, "musik", "latar." + e)
        if os.path.exists(p):
            b = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
            x = np.frombuffer(b, np.float32).copy(); n = int(dur * SR)
            if len(x) < n: x = np.tile(x, int(np.ceil(n / max(1, len(x)))))
            print("musik: musik/latar." + e + " (milik pembeli)"); return x[:n]
    return None


def main():
    Nk = naskah(); L = json.load(open(os.path.join(S, "linimasa.json"), encoding="utf-8"))
    KARTU = Nk.get("kartu", 2.6); T_AKHIR = L["akhir_suara"] + 0.40; DUR = T_AKHIR + KARTU
    cfg = Nk.get("musik", {}); w = lambda r: waktu(L, r)
    m = latar_sendiri(DUR)
    if m is None:
        m = np.zeros(int((DUR + 0.5) * SR))
        bag = sorted(cfg.get("bagian") or [{"dari": 0, "suasana": "jenaka"}], key=lambda b: w(b["dari"]))
        aks = [(a["bunyi"], w(a["di"])) for a in cfg.get("aksen", [])]
        for j, b in enumerate(bag):
            t0 = max(0.0, w(b["dari"])); t1 = w(bag[j + 1]["dari"]) if j + 1 < len(bag) else T_AKHIR
            if b["suasana"] not in SUASANA: sys.exit(f"suasana '{b['suasana']}' tidak dikenal ({', '.join(SUASANA)})")
            ung = next((t for nm, t in aks if nm == "ungkap" and t0 < t < t1), None)
            SUASANA[b["suasana"]](m, t0, t1, kuat=b.get("kuat", 1.0), ungkap=ung, malam_=b.get("jangkrik", True))
            print(f"  {t0:6.2f}-{t1:6.2f}  {b['suasana']}")
        for nm, t in aks: aksen(m, nm, t); print(f"  aksen {nm:7s} {t:6.2f}")
        for k, (dt, kuat, nada) in enumerate(((0.0, 0.7, (38, 45, 50)), (0.32, 0.7, (38, 45, 50)), (0.70, 1.0, (37, 44, 49)))):
            _tambah(m, T_AKHIR + dt, hantam(nada, kuat, 2.3 if k == 2 else 0.5))          # kartu BERSAMBUNG: dun - dun - DUN
        m = m[:int(DUR * SR)]
    n = int(0.6 * SR); m[-n:] *= np.linspace(1, 0, n)

    with wave.open(os.path.join(S, "vo.wav")) as f:
        vo = np.frombuffer(f.readframes(f.getnframes()), np.int16).astype(np.float32) / 32768
    vo = np.pad(vo, (0, max(0, len(m) - len(vo))))[:len(m)]
    aktif = np.abs(vo) > 0.02
    vo *= 10 ** (-16 / 20) / np.sqrt(np.mean(vo[aktif] ** 2) + 1e-12)                          # suara ±-16 dBFS RMS
    m *= 10 ** (-25 / 20) / np.sqrt(np.mean(m ** 2) + 1e-12)                                    # musik ±-25 dBFS RMS
    w_ = int(0.05 * SR); en = np.sqrt(np.convolve(vo ** 2, np.ones(w_) / w_, "same"))
    en = np.convolve(en, np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
    duck = 1 - 0.5 * np.clip(en / 0.05, 0, 1); duck[int(T_AKHIR * SR):] = 1.0                    # -6 dB di bawah suara, kartu penuh
    campur = np.tanh(1.1 * (vo + m * duck)) / np.tanh(1.1)

    def tulis(nama, x):
        x = np.clip(x / max(1e-6, np.max(np.abs(x))) * 0.93, -1, 1)
        with wave.open(os.path.join(S, nama), "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((x * 32767).astype(np.int16).tobytes())
    tulis("musik.wav", m); tulis("campur.wav", campur); tulis("tanpa_musik.wav", vo)
    db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
    print(f"durasi {DUR:.2f} dtk (film {T_AKHIR:.2f} + kartu {KARTU})  musik di bawah suara {db(m[:int(T_AKHIR * SR)] * duck[:int(T_AKHIR * SR)]):.1f} dB, suara {db(vo):.1f} dB")
    print("suara/campur.wav siap. Kirim ke pembeli sebagai mp3 untuk didengar sebelum render panjang.")


if __name__ == "__main__":
    main()
