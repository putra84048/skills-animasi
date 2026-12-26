"""Kendaraan gaya HUSH: mobil mungil beratap terbuka dan sepeda (satu kursi atau sepeda panjang), lengkap dengan cara
mendudukkan tokoh di atasnya. Semua menghadap -Y seperti tokoh; pindahkan dan putar lewat `.location` / `.rotation_euler` induknya.

  m = mobil("#ff4b3e");  m.location = (x, y, 0);  setir(tokoh, m, t)
  sp = sepeda("#ff5a9d", kursi=1);  sp["e"].location = (x, y, 0.16);  gelinding(sp, jarak);  kayuh(tokoh, sp, 0, t, putaran)
"""
import math, random
from . import dasar as D, tokoh as T

R = math.radians
_plat = random.Random(9)


def _gelap(h, k=0.7): return "#%02x%02x%02x" % tuple(int(int(h.lstrip("#")[i:i + 2], 16) * k) for i in (0, 2, 4))


def mobil(warna="#ff4b3e", c=None, plat=None):
    """mobil mungil beratap terbuka, satu kursi, muka ke -Y. Mengembalikan induknya (kosong). Pengemudi duduk di (0, +0.3): pakai setir()."""
    e = D.kosong("mobil", coll=c); m = D.bahan("mobil_" + warna, warna, kasar=0.35, kilap=0.8); mg = D.bahan("mobil_g" + warna, _gelap(warna), kasar=0.5)
    mbesi = D.bahan("besi_terang", "#d8dbe2", kasar=0.3)
    K_ = lambda *a, **k: D.kotak(*a, **k, induk=e)
    K_("mb_badan", (1.8, 3.7, 0.6), (0, 0, 0.25), c, m, bulat=0.14, seg=3, pivot="bawah")
    K_("mb_kap", (1.66, 1.25, 0.16), (0, -1.12, 0.8), c, m, bulat=0.07, seg=2, pivot="bawah"); K_("mb_bagasi", (1.66, 0.95, 0.2), (0, 1.3, 0.8), c, m, bulat=0.08, seg=2, pivot="bawah")
    for sx in (-1, 1):
        K_("mb_pintu", (0.13, 1.5, 0.24), (0.835 * sx, 0.2, 0.82), c, m, bulat=0.05, seg=2, pivot="bawah"); K_("mb_tiang", (0.07, 0.07, 0.3), (0.8 * sx, -0.52, 0.84), c, mg, pivot="bawah")
        K_("mb_lampu", (0.3, 0.06, 0.16), (0.58 * sx, -1.86, 0.6), c, D.bahan("lampu_mobil", "#fff3b0", emisi=0.8), bulat=0.04, seg=2); K_("mb_rem", (0.3, 0.06, 0.12), (0.58 * sx, 1.86, 0.62), c, D.bahan("lampu_rem", "#ff3b30", emisi=0.6), bulat=0.03, seg=2)
        K_("mb_spion", (0.16, 0.06, 0.1), (0.98 * sx, -0.5, 1.02), c, mg, bulat=0.02, seg=1)
        for sy in (-1.2, 1.2): D.silinder("roda", 0.36, 0.28, (0.9 * sx, sy, 0.36), c, D.bahan("ban", "#22242c", kasar=0.8), seg=16, sumbu="x", pivot="tengah", induk=e); D.silinder("velg", 0.17, 0.3, (0.9 * sx, sy, 0.36), c, mbesi, seg=12, sumbu="x", pivot="tengah", induk=e)
    K_("mb_kaca", (1.67, 0.06, 0.07), (0, -0.52, 1.12), c, mg); K_("mb_dasbor", (1.56, 0.3, 0.14), (0, -0.42, 0.84), c, mg, bulat=0.04, seg=2, pivot="bawah")
    K_("mb_sandar", (0.74, 0.16, 0.62), (0, 0.66, 0.8), c, mg, bulat=0.06, seg=2, pivot="bawah")
    D.silinder("mb_setir", 0.17, 0.045, (0, -0.24, 1.04), c, D.bahan("setir", "#22242c", kasar=0.5), seg=20, sumbu="y", pivot="tengah", induk=e, rot=(-18, 0, 0))
    K_("mb_bumper", (1.7, 0.1, 0.16), (0, -1.88, 0.34), c, mbesi, bulat=0.04, seg=2); K_("mb_plat", (0.5, 0.03, 0.16), (0, -1.94, 0.36), c, D.bahan("putih", "#ffffff", emisi=0.2))
    plat = plat or "".join(_plat.choice("ABCDEHKLMNPRSTXZ") for _ in range(2)) + " " + str(_plat.randint(10, 99))
    D.teks("mb_plat_t", plat, 0.11, (0, -1.96, 0.36), c, D.bahan("teks_gelap", "#22242c"), tebal=0.004, induk=e)
    return e


def setir(g, mob, t, wajah="marah", toleh=0.0, pose=None, getar=0.0):
    """dudukkan tokoh g di mobil `mob` (ikut posisi dan arah mobil), kedua tangan di setir. pose = kunci pose pengganti (mis. satu lengan keluar)."""
    yaw = mob.rotation_euler.z; x, y, z = mob.location
    g.taruh(x + 0.3 * math.sin(yaw), y + 0.3 * math.cos(yaw), math.degrees(yaw)); g.wajah(wajah); g.hidup(t)
    p = dict(kakiL=88, kakiR=88, lututL=88, lututR=88, lenganL=(66, -12), lenganR=(66, -12), sikuL=22, sikuR=22, kepala=(2, toleh, 0), badan=(4, 0))
    if pose: p.update(pose)
    p = T.campur(p, p, 0); p["z"] = (z + 0.5 - 0.42 * g.s) / g.s + getar * 0.01 * math.sin(t * 40); g.pose(p)


def sepeda(warna="#ff5a9d", kursi=1, c=None):
    """sepeda muka ke -Y; kursi ke-i di y = 0.18 + i*0.8 (kursi > 1 = sepeda panjang). Mengembalikan dict(e, roda, engkol, bel, kursi)."""
    e = D.kosong("sepeda", coll=c); m = D.bahan("sepeda_" + warna, warna, kasar=0.35, kilap=0.8); mb = D.bahan("ban", "#22242c", kasar=0.8)
    mbesi = D.bahan("besi_terang", "#d8dbe2", kasar=0.3); mgelap = D.bahan("besi_gelap", "#3a3f4a")
    yb = 0.18 + (kursi - 1) * 0.8 + 0.46; roda, engkol = [], []
    for y in (-0.62, yb):
        r = D.kosong("roda_s", (0, y, 0.34), e, c); D.silinder("ban_s", 0.34, 0.055, (0, 0, 0), c, mb, seg=24, sumbu="x", pivot="tengah", induk=r)
        D.silinder("velg_s", 0.275, 0.06, (0, 0, 0), c, mbesi, seg=24, sumbu="x", pivot="tengah", induk=r); D.silinder("velg_d", 0.24, 0.064, (0, 0, 0), c, D.bahan("velg_dalam", "#f4f4f0", kasar=0.6), seg=24, sumbu="x", pivot="tengah", induk=r)
        for k in range(3): D.kotak("jari", (0.066, 0.03, 0.5), (0, 0, 0), c, mgelap, induk=r, rot=(k * 60, 0, 0))
        D.kotak("spakbor", (0.09, 0.5, 0.03), (0, y, 0.72), c, m, bulat=0.012, seg=1, induk=e); roda.append(r)
    D.kotak("batang", (0.06, yb + 0.5, 0.06), (0, (yb - 0.5) / 2, 0.5), c, m, bulat=0.02, seg=1, induk=e)
    D.kotak("garpu", (0.05, 0.05, 0.78), (0, -0.56, 0.34), c, m, pivot="bawah", rot=(-12, 0, 0), induk=e)
    D.kotak("stang", (0.66, 0.05, 0.05), (0, -0.42, 1.1), c, mbesi, bulat=0.02, seg=1, induk=e)
    for sx in (-1, 1): D.kotak("pegangan", (0.14, 0.065, 0.065), (0.3 * sx, -0.42, 1.1), c, mgelap, bulat=0.025, seg=2, induk=e)
    bel = D.silinder("bel", 0.055, 0.045, (0.16, -0.42, 1.13), c, D.bahan("emas", "#ffcf3f", kasar=0.3), seg=14, induk=e)
    D.kotak("keranjang", (0.42, 0.3, 0.26), (0, -0.72, 0.86), c, D.bahan("keranjang", "#e9c48a", kasar=0.8, pola="kisi", pola_warna="#b8904f", pola_skala=14), bulat=0.03, seg=2, pivot="bawah", induk=e)
    for i in range(kursi):
        y = 0.18 + i * 0.8
        D.kotak("tiang_sadel", (0.05, 0.05, 0.42), (0, y, 0.5), c, m, pivot="bawah", induk=e); D.kotak("sadel", (0.22, 0.3, 0.075), (0, y, 0.9), c, mgelap, bulat=0.03, seg=2, pivot="bawah", induk=e)
        D.kotak("batang_miring", (0.05, 0.05, 0.5), (0, y - 0.12, 0.5), c, m, pivot="bawah", rot=(28, 0, 0), induk=e)
        k_ = D.kosong("engkol", (0, y - 0.24, 0.36), e, c); D.kotak("engkol_b", (0.04, 0.03, 0.3), (0, 0, 0), c, mbesi, induk=k_)
        for sx in (-1, 1): D.kotak("pedal", (0.16, 0.09, 0.03), (0.12 * sx, 0, 0.14 * sx), c, mgelap, induk=k_)
        if i: D.kotak("stang_b_t", (0.04, 0.04, 0.34), (0, y - 0.5, 0.74), c, m, pivot="bawah", induk=e); D.kotak("stang_b", (0.5, 0.045, 0.045), (0, y - 0.5, 1.08), c, mbesi, bulat=0.02, seg=1, induk=e)
        engkol.append(k_)
    return dict(e=e, roda=roda, engkol=engkol, bel=bel, kursi=kursi)


def tinggi_sadel(g, sp):
    """nilai kunci pose `z` supaya tokoh g duduk tepat di sadel sepeda sp (untuk pose buatan sendiri, mis. berhenti dengan satu kaki turun)."""
    return (sp["e"].location.z + 0.975 + 0.138 * g.s - 0.56 * g.s) / g.s


def kayuh(g, sp, i, t, putaran=0.0, wajah="marah", mulut=None, santai=False, toleh=0.0):
    """dudukkan tokoh g di kursi ke-i sepeda sp dan kayuh. putaran = jumlah putaran pedal sejauh ini (mis. ketukan musik x laju).
    santai=True: kaki diam terangkat (pengemudi sepeda panjang yang tidak mengayuh)."""
    e = sp["e"]; yaw = e.rotation_euler.z; x, y, z = e.location; dy = 0.18 + i * 0.8
    g.taruh(x + dy * math.sin(yaw), y + dy * math.cos(yaw), math.degrees(yaw)); g.wajah(wajah, mulut=mulut); g.hidup(t, kedip=mulut is None)
    f = putaran * math.tau + i * 0.9; a = math.sin(f)
    p = dict(kakiL=34 + 26 * a, kakiR=34 - 26 * a, lututL=52 - 30 * a, lututR=52 + 30 * a, lenganL=(52, -5), lenganR=(52, -5), sikuL=8, sikuR=8, badan=(15, 2 * a), kepala=(-9, toleh, 0))
    if santai: p.update(kakiL=70, kakiR=70, lututL=20, lututR=20, badan=(6, 0), kepala=(-2, toleh, 0))
    p = T.campur(p, p, 0); p["z"] = tinggi_sadel(g, sp); g.pose(p)
    sp["engkol"][i].rotation_euler.x = -f


def gelinding(sp, jarak):
    """putar roda sesuai jarak tempuh (meter)."""
    for r in sp["roda"]: r.rotation_euler.x = jarak / 0.34
