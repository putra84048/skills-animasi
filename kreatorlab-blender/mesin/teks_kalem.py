"""Teks gaya KALEM: caption 1-3 kata, warna per penutur
dengan label pil, kartu judul dua baris (putih + kuning), kartu BERSAMBUNG di gambar terakhir yang digelapkan.

Semua ukuran relatif lebar layar (W), jadi sama di 1080x1920 maupun pratinjau kecil. Font: Oswald (OFL, aset/font).

  caption(im, "GUE CUMA BELI", umur)                                    narasi "gue": putih tanpa label
  caption(im, "BUKAN GUE", umur, penutur="ARIF", warna="kuning")       kalimat tokoh: teks berwarna + pil nama
  judul(im, "KEMBALIAN", "KURANG", umur)                                 shot pertama
  bersambung(im_terakhir, "Bagian 2: Uang Receh", umur, logo=("CERITA", "GANG"))
  merek(im, ("CERITA", "GANG"))                                          tanda kanal kecil kiri atas (milik pembeli)
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

AKAR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
OSWALD = os.path.join(AKAR, "aset", "font", "Oswald-Var.ttf")

# warna per penutur (acuan: narasi putih; tokoh kuning, hijau, emas, ungu muda, merah muda, oranye, biru)
WARNA = {"putih": "#ffffff", "kuning": "#f6c739", "hijau": "#86d77c", "emas": "#e9b350", "ungu": "#c9adf7",
         "pink": "#f294b0", "oranye": "#f5a552", "biru": "#68bdf0", "tosca": "#62d2c3"}
BAYANG = (27, 19, 14)

_f, _c = {}, {}


def _hex(h):
    h = WARNA.get(h, h).lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _font(ukuran, berat="Bold"):
    k = (ukuran, berat)
    if k not in _f:
        f = ImageFont.truetype(OSWALD, ukuran)
        try: f.set_variation_by_name(berat)
        except Exception: pass
        _f[k] = f
    return _f[k]


def _ukuran_kapital(tinggi, berat="Bold"):
    """ukuran font supaya tinggi huruf kapital = tinggi (px)."""
    b = _font(200, berat).getbbox("H"); return max(6, int(round(200 * tinggi / (b[3] - b[1]))))


def _lebar(teks, f, spasi=0.0):
    if not spasi: return f.getlength(teks)
    return sum(f.getlength(ch) for ch in teks) + spasi * f.size * (len(teks) - 1)


def _tulis(d, xy, teks, f, isi, spasi=0.0, **kw):
    if not spasi: d.text(xy, teks, font=f, fill=isi, **kw); return
    x, y = xy
    for ch in teks:
        d.text((x, y), ch, font=f, fill=isi, **kw); x += f.getlength(ch) + spasi * f.size


def _gambar_teks(teks, kapital, warna, berat="Bold", spasi=0.0, maks=None):
    """teks + garis tepi tipis gelap + bayangan keras jatuh ke kanan-bawah + bayangan lembut (acuan). Kembalikan RGBA,
    titik tengah huruf kapital ada di tengah tinggi gambar."""
    k = (teks, kapital, warna, berat, spasi, maks)
    if k in _c: return _c[k]
    s = _ukuran_kapital(kapital, berat); f = _font(s, berat)
    if maks and _lebar(teks, f, spasi) > maks:
        s = max(6, int(s * maks / _lebar(teks, f, spasi))); f = _font(s, berat)
    cap = f.getbbox("H"); ch = cap[3] - cap[1]
    g = max(1, int(round(ch * 0.035)))                     # garis tepi
    dx, dy = max(1, int(round(ch * 0.045))), max(1, int(round(ch * 0.065)))   # bayangan keras
    pad = int(ch * 0.5)
    w = int(_lebar(teks, f, spasi)) + 2 * pad; h = ch + 2 * pad
    oy = pad - cap[1]
    lap = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    lunak = Image.new("L", (w, h), 0); _tulis(ImageDraw.Draw(lunak), (pad + dx, oy + dy), teks, f, 255, spasi, stroke_width=g * 2)
    lunak = lunak.filter(ImageFilter.GaussianBlur(ch * 0.10)).point(lambda v: int(v * 0.42))
    lap.paste(Image.new("RGBA", (w, h), BAYANG + (255,)), (0, 0), lunak)
    keras = Image.new("L", (w, h), 0); _tulis(ImageDraw.Draw(keras), (pad + dx, oy + dy), teks, f, 255, spasi, stroke_width=g)
    lap.paste(Image.new("RGBA", (w, h), BAYANG + (255,)), (0, 0), keras.point(lambda v: int(v * 0.92)))
    d = ImageDraw.Draw(lap)
    _tulis(d, (pad, oy), teks, f, _hex(warna) + (255,), spasi, stroke_width=g, stroke_fill=BAYANG + (235,))
    _c[k] = lap
    return lap


def _pil(nama, warna, W):
    """label nama penutur: pil berisi warna penutur, huruf gelap renggang."""
    k = ("pil", nama, warna, W)
    if k in _c: return _c[k]
    kap = W * 0.0165; s = _ukuran_kapital(kap); f = _font(s); cap = f.getbbox("H"); ch = cap[3] - cap[1]
    sp = 0.16; tw = _lebar(nama, f, sp)
    ph = int(ch * 1.85); pw = int(tw + ch * 1.6); m = int(ch * 0.6)
    lap = Image.new("RGBA", (pw + 2 * m, ph + 2 * m), (0, 0, 0, 0)); d = ImageDraw.Draw(lap)
    c = _hex(warna)
    d.rounded_rectangle((m + 1, m + 2, m + pw + 1, m + ph + 2), radius=int(ph * 0.32), fill=BAYANG + (150,))
    d.rounded_rectangle((m, m, m + pw, m + ph), radius=int(ph * 0.32), fill=c + (255,))
    gelap = tuple(int(v * 0.16) for v in c)
    _tulis(d, (m + (pw - tw) / 2, m + (ph - ch) / 2 - cap[1]), nama, f, gelap + (255,), sp)
    _c[k] = lap
    return lap


def _tempel(im, lap, cx, cy, skala=1.0, alfa=1.0):
    if skala != 1.0:
        lap = lap.resize((max(2, int(lap.width * skala)), max(2, int(lap.height * skala))), Image.BICUBIC)
    if alfa < 1.0:
        a = lap.getchannel("A").point(lambda v: int(v * alfa)); lap = lap.copy(); lap.putalpha(a)
    im.paste(lap, (int(round(cx - lap.width / 2)), int(round(cy - lap.height / 2))), lap)


def _muncul(umur, lama=0.12):
    """skala dan alfa saat muncul: membesar cepat dari 0,86 dengan sedikit lewat, alfa naik."""
    t = max(0.0, min(1.0, umur / lama))
    e = 1 - (1 - t) ** 3
    return 0.86 + 0.14 * e + 0.03 * np.sin(np.pi * t) * (1 - t), min(1.0, t * 1.6)


def caption(im, teks, umur=1.0, warna="putih", penutur=None, y=0.715):
    """caption 1-3 kata, huruf besar, di ~71% tinggi layar. penutur = nama tokoh (pil di atas, warna sama)."""
    W, H = im.size; sk, al = _muncul(umur)
    t = _gambar_teks(teks.upper(), W * 0.054, warna, maks=W * 0.86)
    _tempel(im, t, W / 2, H * y, sk, al)
    if penutur:
        p = _pil(penutur.upper(), warna, W)
        _tempel(im, p, W / 2, H * y - W * 0.054 * 0.5 - W * 0.026 - p.height / 2 * 0.6, sk, al)
    return im


def judul(im, baris1, baris2, umur=1.0, y=0.335):
    """kartu judul shot pertama: dua baris rata tengah, baris 1 putih, baris 2 kuning."""
    W, H = im.size; kap = W * 0.074; jarak = kap * 1.36
    for i, (tx, wr) in enumerate(((baris1, "putih"), (baris2, "kuning"))):
        if not tx: continue
        sk, al = _muncul(umur - i * 0.08, 0.16)
        _tempel(im, _gambar_teks(tx.upper(), kap, wr, spasi=0.02, maks=W * 0.84), W / 2, H * y + (i - 0.5) * jarak, sk, al)
    return im


def merek(im, logo, alfa=0.9):
    """tanda kanal kecil di kiri atas: bagian 1 putih, bagian 2 emas (milik pembeli; jangan pakai logo kanal lain)."""
    if not logo: return im
    W, H = im.size; a, b = (logo if isinstance(logo, (tuple, list)) else (logo, ""))
    t1 = _gambar_teks(a.upper(), W * 0.016, "putih", spasi=0.06); t2 = _gambar_teks(b.upper(), W * 0.016, "emas", spasi=0.06) if b else None
    pad = t1.height * 0.25; x = W * 0.045; yy = H * 0.024
    _tempel(im, t1, x + t1.width / 2 - pad, yy + t1.height / 2, 1.0, alfa)
    if t2: _tempel(im, t2, x + t1.width - 2 * pad + t2.width / 2 - pad * 0.55, yy + t1.height / 2, 1.0, alfa)
    return im


def latar_bersambung(im):
    """gambar terakhir digelapkan, dikaburkan, dan ditarik ke biru tua keabuan (acuan kartu penutup)."""
    W, H = im.size
    b = np.asarray(im.convert("RGB").resize((W // 4, H // 4), Image.BILINEAR).filter(ImageFilter.GaussianBlur(W / 90))
                   .resize((W, H), Image.BILINEAR)).astype(np.float32) / 255
    l = (b @ np.array([0.2126, 0.7152, 0.0722], np.float32))[..., None]
    b = l + (b - l) * 0.35
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    r = np.sqrt(((xx / W - 0.5) * 1.6) ** 2 + ((yy / H - 0.47) * 1.15) ** 2)[..., None]
    dasar = np.array((0.215, 0.222, 0.315), np.float32) * (1.12 - 0.42 * np.clip(r, 0, 1) ** 1.4)
    a = dasar * 0.78 + b * 0.30 * (0.55 + 0.45 * dasar / 0.3)
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def bersambung(im, bagian="", umur=1.0, logo=None, masuk=0.45):
    """kartu penutup: latar = gambar terakhir digelapkan (memudar masuk selama `masuk` detik), BERSAMBUNG... kuning besar,
    'Bagian 2: <judul>' putih kecil di bawahnya, tanda kanal kecil di bawah."""
    W, H = im.size; k = max(0.0, min(1.0, umur / masuk)); k = k * k * (3 - 2 * k)
    gl = latar_bersambung(im)
    im = Image.blend(im.convert("RGB"), gl, k) if k < 1 else gl
    u = umur - masuk * 0.8
    if u > 0:
        sk, al = _muncul(u, 0.18)
        _tempel(im, _gambar_teks("BERSAMBUNG...", W * 0.088, "kuning", maks=W * 0.84), W / 2, H * 0.49, sk, al)
    u2 = umur - masuk * 0.8 - 0.12
    if bagian and u2 > 0:
        sk, al = _muncul(u2, 0.18)
        _tempel(im, _gambar_teks(bagian, W * 0.040, "putih", berat="SemiBold", maks=W * 0.80), W / 2, H * 0.558, sk, al)
    if logo and u2 > 0:
        a, b = (logo if isinstance(logo, (tuple, list)) else (logo, ""))
        t1 = _gambar_teks(a.upper(), W * 0.0155, "putih", spasi=0.08); t2 = _gambar_teks(b.upper(), W * 0.0155, "emas", spasi=0.08) if b else None
        pad = t1.height * 0.25; tot = t1.width + (t2.width if t2 else 0) - 2 * pad * (2 if t2 else 1)
        x0 = W / 2 - tot / 2
        _tempel(im, t1, x0 + t1.width / 2 - pad, H * 0.885, 1.0, min(1.0, u2 * 3) * 0.85)
        if t2: _tempel(im, t2, x0 + t1.width - 2 * pad + t2.width / 2 - pad * 0.55, H * 0.885, 1.0, min(1.0, u2 * 3) * 0.85)
    return im
