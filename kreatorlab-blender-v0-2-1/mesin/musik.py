"""Musik latar gaya HUSH, dibuat dengan kode (tanpa berkas pihak lain).
Rancangan: ±140 BPM, D minor, bass tebal, petikan pendek yang 'mengendap-endap', dentum + tepuk + hi-hat.
musik(durasi) -> np.float32 mono 44,1 kHz, puncak ±0,9."""
import numpy as np
SR = 44100
N = lambda semi: 440.0 * 2 ** ((semi - 69) / 12)          # nomor MIDI -> Hz


def _tambah(buf, t0, x):
    a = int(t0 * SR)
    if a >= len(buf): return
    x = x[:len(buf) - a]; buf[a:a + len(x)] += x


def _dentum(kuat=1.0):
    t = np.arange(int(0.32 * SR)) / SR; f = 46 + 110 * np.exp(-t * 34)
    return kuat * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.25 * kuat * np.exp(-t * 300) * np.sin(2 * np.pi * 1800 * t)


def _tepuk(rs, kuat=1.0):
    n = int(0.16 * SR); t = np.arange(n) / SR; z = rs.randn(n).astype(np.float32)
    z = z - np.convolve(z, np.ones(10) / 10, "same"); z = np.convolve(z, np.ones(3) / 3, "same")
    env = np.exp(-t * 26) * (1 + 0.8 * (np.exp(-((t - 0.011) * 900) ** 2) + np.exp(-((t - 0.022) * 900) ** 2)))
    return kuat * 0.55 * z * env


def _hat(rs, kuat=1.0, buka=False):
    n = int((0.16 if buka else 0.045) * SR); t = np.arange(n) / SR; z = rs.randn(n).astype(np.float32)
    z = np.diff(np.diff(z, prepend=0), prepend=0)
    return kuat * 0.10 * z * np.exp(-t * (22 if buka else 95))


def _petik(f, kuat=1.0, panjang=0.28):
    """petikan senar pendek (pizzicato) + sedikit kayu (marimba)."""
    t = np.arange(int(panjang * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 5 * k)) / k ** 1.3 for k in (1, 2, 3, 4, 5))
    s += 0.5 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 40)
    return kuat * 0.30 * s * np.minimum(1, t * 900)


def _bass(f, kuat=1.0, panjang=0.2):
    t = np.arange(int(panjang * SR)) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return kuat * 0.55 * s * np.minimum(1, t * 400) * np.exp(-t * 5.5) * np.minimum(1, (panjang - t) * 90)


AKOR = [(38, (62, 65, 69)), (34, (58, 62, 65)), (41, (60, 65, 69)), (36, (60, 64, 67))]      # Dm  Bb  F  C  (akar bass, nada akor)
# motif 'mengendap' per birama, dalam langkah 1/16: (langkah, derajat akor atau selisih nada dari akar akor + 24)
MOTIF = [
    [(0, 0), (3, 3), (4, 0), (6, 7), (8, 5), (10, 3), (11, 2), (12, 0), (14, -2)],
    [(0, 0), (2, 0), (3, 4), (6, 7), (8, 4), (11, 5), (12, 7), (14, 4)],
    [(0, 0), (3, 4), (4, 7), (6, 9), (8, 7), (10, 4), (12, 2), (13, 4), (14, 0)],
    [(0, 0), (2, 4), (4, 7), (6, 4), (8, 2), (10, 0), (12, -1), (14, -1), (15, 0)],
]


def musik(durasi, bpm=140, drum_mulai=0.0, tenang=(), drop=()):
    """Musik pilihan kedua gaya HUSH (bawaan gaya = phonk() di bawah). Nada dasar D (minor), ±140 BPM (terasa 70), bass tebal F-C-A-D,
    petikan pendek 'mengendap-endap'. Melodi dan bunyinya buatan sendiri.
    tenang = [(mulai, selesai)]: tanpa drum dan bass (bagian sedih / hening).
    drop   = [(mulai, selesai)]: jeda 'HUSS!' — dentum tiap ketuk, bass lebih keras, tepuk + hi-hat rapat, petikan digandakan satu oktaf."""
    n = int(durasi * SR); b = np.zeros(n + SR, np.float32); rs = np.random.RandomState(7)
    langkah = 60.0 / bpm / 4; bir = 0
    di = lambda t, rent: any(p - 1e-4 <= t < q - 1e-4 for p, q in rent)
    while bir * 16 * langkah < durasi:
        akar, ak = AKOR[bir % 4]; t0 = bir * 16 * langkah
        for s in range(16):
            t = t0 + s * langkah; penuh = di(t, drop); hening = (di(t, tenang) or t < drum_mulai) and not penuh
            if penuh:
                if s % 4 == 0: _tambah(b, t, _dentum(1.0)); _tambah(b, t, _bass(N(akar), 1.35, 0.26))
                if s % 4 == 2: _tambah(b, t, _bass(N(akar + 12), 1.0, 0.16))
                if s % 8 == 4: _tambah(b, t, _tepuk(rs, 1.1))
                _tambah(b, t, _hat(rs, 1.0 if s % 2 == 0 else 0.6, buka=(s % 8 == 6)))
            elif not hening:
                if s in (0, 6, 8) or (s == 11 and bir % 2): _tambah(b, t, _dentum(0.9))
                if s in (4, 12): _tambah(b, t, _tepuk(rs))
                if s % 2 == 0: _tambah(b, t, _hat(rs, 1.0 if s % 4 == 0 else 0.6))
                if bir % 4 == 3 and s in (13, 15): _tambah(b, t, _hat(rs, 0.8))
                if bir % 4 == 3 and s == 14: _tambah(b, t, _hat(rs, 0.9, buka=True))
                if s in (0, 3, 8, 11): _tambah(b, t, _bass(N(akar), 1.0))
                if s in (6, 14): _tambah(b, t, _bass(N(akar + 12), 1.0))
        for s, d in MOTIF[bir % 4]:
            t = t0 + s * langkah; penuh = di(t, drop); hening = (di(t, tenang) or t < drum_mulai) and not penuh
            _tambah(b, t, _petik(N(akar + 24 + d), (0.9 if s % 4 == 0 else 0.7) * (1.25 if penuh else 1.0)))
            if penuh: _tambah(b, t, _petik(N(akar + 36 + d), 0.5))
            if s in (0, 8) and not hening: _tambah(b, t, _petik(N(ak[1] + 12), 0.35))
        if di(t0, tenang) and not di(t0, drop):
            for i, nd in enumerate(ak): _tambah(b, t0 + i * 0.02, _petik(N(nd), 0.35, 1.2))
        bir += 1
    b = b[:n]; m = np.abs(b).max() or 1.0
    return (np.tanh(b / m * 1.6) * 0.9).astype(np.float32)


if __name__ == "__main__":
    import sys, wave
    x = musik(float(sys.argv[2]) if len(sys.argv) > 2 else 30.0)
    w = wave.open(sys.argv[1], "w"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()


# ------------------------------------------------------------------ phonk (cowbell + 808) untuk cerita ber-jeda "HUSS!"
def _lonceng(f, kuat=1.0, panjang=0.22):
    """cowbell 808: dua gelombang kotak (f dan 1,48 f) dengan peluruhan cepat."""
    t = np.arange(int(panjang * SR)) / SR
    s = np.sign(np.sin(2 * np.pi * f * t)) + 0.8 * np.sign(np.sin(2 * np.pi * f * 1.48 * t))
    s = s - np.convolve(s, np.ones(40) / 40, "same")                       # buang bagian rendah
    return kuat * 0.16 * s * (np.exp(-t * 16) + 0.25 * np.exp(-t * 4)) * np.minimum(1, t * 2000)


def _bass808(f, kuat=1.0, panjang=0.36):
    t = np.arange(int(panjang * SR)) / SR; ff = f * (1 + 0.5 * np.exp(-t * 40))
    s = np.tanh(3.2 * np.sin(2 * np.pi * np.cumsum(ff) / SR))             # 808 yang didistorsi
    return kuat * 0.42 * s * np.exp(-t * 4.5) * np.minimum(1, (panjang - t) * 60)


RIFF = [74, 74, 77, 74, 81, 79, 77, 75, 74, 74, 77, 74, 82, 81, 79, 77]      # D frigia, per 1/8 ketuk (2 birama)


def phonk(durasi, bpm=156, drop=()):
    """MUSIK BAWAAN gaya HUSH .
    drop = [(mulai, selesai)]: rentang 'HUSS!' yang penuh (cowbell keras, 808, dentum tiap ketuk). Di luar itu: versi tipis di bawah narator.
    Pola dihitung dari awal tiap rentang, jadi jeda tidak harus jatuh di garis birama."""
    n = int(durasi * SR); b = np.zeros(n + SR, np.float32); rs = np.random.RandomState(11); k = 60.0 / bpm
    batas = sorted(set([0.0, durasi] + [x for d in drop for x in d])); 
    for a, z in zip(batas[:-1], batas[1:]):
        penuh = any(p <= a + 1e-6 < q for p, q in drop); i = 0
        while a + i * k / 2 < z - 1e-6:
            t0 = a + i * k / 2; ket = i // 2; genap = i % 2 == 0
            nada = RIFF[i % 16]
            if penuh:
                _tambah(b, t0, _lonceng(N(nada), 1.0))
                if genap:
                    _tambah(b, t0, _dentum(1.0)); _tambah(b, t0, _bass808(N(38 if ket % 4 != 3 else 36), 1.0, k * 0.95))
                    if ket % 2 == 1: _tambah(b, t0, _tepuk(rs, 1.0))
                _tambah(b, t0, _hat(rs, 0.9)); _tambah(b, t0 + k / 4, _hat(rs, 0.5))
            else:
                if i % 16 in (0, 3, 6, 8, 11, 14): _tambah(b, t0, _lonceng(N(nada), 0.42))
                if i % 8 in (0, 5): _tambah(b, t0, _dentum(0.7)); _tambah(b, t0, _bass808(N(38), 0.45, k * 0.8))
                if i % 8 == 4: _tambah(b, t0, _tepuk(rs, 0.6))
                _tambah(b, t0, _hat(rs, 0.55 if genap else 0.35))
            i += 1
    b = b[:n]; m = np.abs(b).max() or 1.0
    return (np.tanh(b / m * 1.5) * 0.9).astype(np.float32)


# ------------------------------------------------------------------ musik bawaan: berkas milik pemakai kalau ada, kalau tidak phonk()
import os as _os, subprocess as _sp
FOLDER_MUSIK = _os.path.normpath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "..", "musik"))


def berkas_latar():
    """berkas lagu yang ditaruh pemakai sendiri di folder musik/ (latar.mp3 / .wav / .m4a). Tidak ada lagu pihak lain yang ikut dibundel."""
    for e in ("mp3", "wav", "m4a"):
        p = _os.path.join(FOLDER_MUSIK, "latar." + e)
        if _os.path.exists(p): return p
    return None


def bawaan(durasi, bpm=156, drop=()):
    """musik latar gaya HUSH: lagu pemakai (musik/latar.*) diulang sepanjang film bila ada; kalau tidak, phonk() buatan kode."""
    p = berkas_latar()
    if not p: return phonk(durasi, bpm, drop)
    raw = _sp.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32); x = np.tile(x, int(durasi * SR / len(x)) + 1)[:int(durasi * SR)]
    return (x / (np.abs(x).max() or 1.0) * 0.9).astype(np.float32)
