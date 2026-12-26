"""Rakit akhir (python3 biasa + numpy + PIL + ffmpeg): pendar lampu, sedikit kontras, teks satu kata di tengah, lalu MP4.

  rakit(frames_dir, keluar, fps=30, kata=[(mulai, selesai, "teks"), ...], audio=None)
"""
import os, subprocess, glob
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AKAR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
FONT = os.path.join(AKAR, "aset", "font", "PlusJakartaSans_800ExtraBold.ttf")
_W = np.array([0.2126, 0.7152, 0.0722], np.float32)


_vin = {}


def _vinyet(w, h):
    if (w, h) not in _vin:
        y, x = np.mgrid[0:h, 0:w].astype(np.float32)
        r = np.sqrt(((x / w - 0.5) * 2) ** 2 + ((y / h - 0.5) * 2) ** 2 * 0.6)
        _vin[(w, h)] = (1 - 0.15 * np.clip((r - 0.55) / 0.75, 0, 1) ** 1.6)[..., None]
    return _vin[(w, h)]


def grade(a, kuat=0.22, ambang=0.88, kilat=0.0):
    """a = float32 0..1. Kontras tegas (hitam dalam, putih menyala), pendar lampu tipis, warna jenuh, sorot hangat, bayangan sejuk,
    penajaman, vinyet. kilat 0..1 = kilatan putih (pergantian adegan)."""
    v = a * 1.26; a = np.where(v < 0.8, v, 0.8 + 0.2 * np.tanh((v - 0.8) / 0.2))          # angkat pajanan; putih boleh menyentuh penuh
    a = np.clip((a - 0.045) / (0.975 - 0.045), 0, 1)                                       # titik hitam dan titik putih
    h, w = a.shape[:2]
    l = (a @ _W)[..., None]
    hi = np.clip((l - ambang) / (1 - ambang), 0, 1) ** 1.4 * a
    kecil = Image.fromarray((hi * 255).astype(np.uint8)).resize((w // 4, h // 4), Image.BILINEAR)
    b1 = np.asarray(kecil.filter(ImageFilter.GaussianBlur(w / 260)).resize((w, h), Image.BILINEAR)).astype(np.float32) / 255
    b2 = np.asarray(kecil.filter(ImageFilter.GaussianBlur(w / 55)).resize((w, h), Image.BILINEAR)).astype(np.float32) / 255
    a = 1 - (1 - a) * (1 - b1 * kuat) * (1 - b2 * kuat * 0.6)
    a = a + 0.34 * (a - 0.5) * (1 - np.abs(2 * a - 1))                    # kurva-S tegas
    a = a ** 1.16                                                         # tengah sedikit turun: bayangan lebih berisi
    l = (a @ _W)[..., None]
    a = l + (a - l) * 0.88                                                # jenuh
    a = a * (1 + l * np.array((0.035, 0.012, -0.03), np.float32)) + (1 - l) * np.array((-0.006, 0.0, 0.016), np.float32)   # sorot hangat, bayangan sejuk
    a = np.clip(a, 0, 1)
    halus = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w / 760))).astype(np.float32) / 255
    a = a + 0.42 * (a - halus)                                             # penajaman (unsharp), radius ikut resolusi
    a = a * _vinyet(w, h)
    if kilat > 0: a = a + (1 - a) * kilat
    return np.clip(a, 0, 1)


_cache = {}


def _kata(teks, ukuran, warna="#dcf43a"):
    k = (teks, ukuran, warna)
    if k not in _cache:
        f = ImageFont.truetype(FONT, ukuran); g = int(ukuran * 0.11)
        x0, y0, x1, y1 = f.getbbox(teks, stroke_width=g)
        w, h = x1 - x0 + g * 4, y1 - y0 + g * 5
        im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.text((g * 2 - x0, g * 3 - y0), teks, font=f, fill=(0, 0, 0, 255), stroke_width=g, stroke_fill=(0, 0, 0, 255))      # bayangan jatuh
        d.text((g * 2 - x0, g * 2 - y0), teks, font=f, fill=warna, stroke_width=g, stroke_fill=(12, 12, 16, 255))
        _cache[k] = im
    return _cache[k]


def teks_kata(im, teks, umur, y=0.605, ukuran=None, warna="#dcf43a"):
    """satu kata di tengah layar; membesar cepat saat muncul."""
    W, H = im.size; ukuran = ukuran or int(W * 0.105)
    k = min(1.0, umur / 0.10); s = 0.72 + 0.34 * k - 0.06 * max(0.0, min(1.0, (umur - 0.10) / 0.08))
    t = _kata(teks, ukuran, warna)
    t = t.resize((max(2, int(t.width * s)), max(2, int(t.height * s))), Image.BICUBIC)
    im.paste(t, (int(W / 2 - t.width / 2), int(H * y - t.height / 2)), t)
    return im


def rakit(frames_dir, keluar, fps=60, sub=2, kata=(), audio=None, ukuran=(1080, 1920), pendar_kuat=0.22, crf=16, kilat=(), warna_kata="#dcf43a", master=None):
    """frames_dir berisi sub-frame (fps*sub per detik); tiap `sub` berkas dirata-rata jadi satu frame (blur gerak).
    kilat = detik-detik pergantian adegan yang diberi kilatan putih singkat.
    master = jalur MP4 kedua TANPA teks (sudah ber-grading): teks atau suara bisa diganti nanti lewat teks_ulang() tanpa render ulang."""
    files = sorted(glob.glob(os.path.join(frames_dir, "*.png")))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{ukuran[0]}x{ukuran[1]}", "-r", str(fps), "-i", "-"]
    if audio: cmd += ["-i", audio, "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", str(crf), "-preset", "medium", "-movflags", "+faststart", keluar]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    pm = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{ukuran[0]}x{ukuran[1]}", "-r", str(fps), "-i", "-",
                           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "13", "-preset", "medium", master], stdin=subprocess.PIPE) if master else None
    for i in range(len(files) // sub):
        t = i / fps
        acc = None
        for f in files[i * sub:(i + 1) * sub]:
            im = Image.open(f).convert("RGB")
            if im.size != ukuran: im = im.resize(ukuran, Image.LANCZOS)
            x = np.asarray(im).astype(np.float32) / 255
            acc = x if acc is None else acc + x
        k = max([max(0.0, 1 - abs(t - tk) / 0.09) for tk in kilat] or [0.0]) * 0.45
        im = Image.fromarray((grade(acc / sub, pendar_kuat, kilat=k) * 255).astype(np.uint8))
        if pm: pm.stdin.write(im.tobytes())
        for kt in kata:                      # (mulai, selesai, teks[, y]) ; y = posisi tegak 0..1 (bawaan 0,605)
            if kt[0] <= t < kt[1]: im = teks_kata(im, kt[2], t - kt[0], kt[3] if len(kt) > 3 else 0.605, None, warna_kata); break
        p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait()
    if pm: pm.stdin.close(); pm.wait()
    return keluar


def teks_ulang(master, keluar, fps=30, kata=(), audio=None, ukuran=(1080, 1920), crf=16, warna_kata="#dcf43a"):
    """pasang ulang teks per kata dan suara di atas master tanpa teks (tanpa render ulang Blender)."""
    baca = subprocess.Popen(["ffmpeg", "-v", "error", "-i", master, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{ukuran[0]}x{ukuran[1]}", "-r", str(fps), "-i", "-"]
    if audio: cmd += ["-i", audio, "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", str(crf), "-preset", "medium", "-movflags", "+faststart", keluar]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE); n = ukuran[0] * ukuran[1] * 3; i = 0
    while True:
        b = baca.stdout.read(n)
        if len(b) < n: break
        t = i / fps; im = Image.frombytes("RGB", ukuran, b); i += 1
        for kt in kata:
            if kt[0] <= t < kt[1]: im = teks_kata(im, kt[2], t - kt[0], kt[3] if len(kt) > 3 else 0.605, None, warna_kata); break
        p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait(); baca.wait()
    return keluar
