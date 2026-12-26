"""Kit lokasi gaya HUSH: kepingan yang disusun per cerita (tanah, jalan, rumah, toko, pohon, lampu, tali lampu, bukit, awan).
Semua fungsi menerima `o` = titik asal lokasi, jadi beberapa lokasi bisa hidup di satu berkas pada jarak berjauhan."""
import bpy, math, random
from mathutils import Vector
from . import dasar as D

R = math.radians
B = D.bahan


def P(o, x=0, y=0, z=0): return (o[0] + x, o[1] + y, (o[2] if len(o) > 2 else 0) + z)


def tanah(o, ukuran=(80, 80), warna="#58c456", c=None):
    return D.kotak("tanah", (ukuran[0], ukuran[1], 0.4), P(o, 0, 0, -0.2), c, B("rumput_" + warna, warna, kasar=0.9))


def jalan(o, panjang=60, lebar=5.0, arah="y", c=None, trotoar=1.6):
    """jalan aspal + garis putus + trotoar di kedua sisi."""
    asp = B("aspal", "#454859", kasar=0.9); tr = B("trotoar", "#c3bcab", kasar=0.85, pola="ubin", pola_warna="#978f7e", pola_skala=0.36); gr = B("garis_jalan", "#ffd23f", kasar=0.6)
    u = (lebar, panjang, 0.06) if arah == "y" else (panjang, lebar, 0.06)
    D.kotak("jalan", u, P(o, 0, 0, 0.03), c, asp)
    for i in range(int(panjang / 3)):
        d = -panjang / 2 + 1.5 + i * 3
        D.kotak("garis", (0.14, 1.3, 0.01) if arah == "y" else (1.3, 0.14, 0.01), P(o, 0 if arah == "y" else d, d if arah == "y" else 0, 0.065), c, gr)
    for s in (-1, 1):
        off = s * (lebar / 2 + trotoar / 2)
        u = (trotoar, panjang, 0.16) if arah == "y" else (panjang, trotoar, 0.16)
        D.kotak("trotoar", u, P(o, off if arah == "y" else 0, 0 if arah == "y" else off, 0.08), c, tr, bulat=0.03, seg=2)


def rumah(o, w=5.0, d=4.5, h=3.0, warna="#fff3df", atap="#ff7a59", pintu="#3d8bff", yaw=0, c=None, lantai2=False):
    """rumah balok dengan atap limas, pintu, jendela (menyala saat malam). Muka rumah menghadap -Y sebelum diputar."""
    e = D.kosong("rumah", P(o), coll=c); e.rotation_euler = (0, 0, R(yaw))
    md = B("dinding_" + warna, warna, kasar=0.85); ma = B("atap_" + atap, atap, kasar=0.7)
    mp = B("pintu_" + pintu, pintu, kasar=0.5); mk = B("kusen", "#ffffff", kasar=0.6); mj = D.jendela()
    hh = h * (1.9 if lantai2 else 1.0)
    D.kotak("badan", (w, d, hh), (0, 0, 0), c, md, bulat=0.06, seg=2, pivot="bawah", induk=e)
    D.kotak("atap", (w + 0.7, d + 0.7, 1.5), (0, 0, hh), c, ma, bulat=0.05, seg=2, pivot="bawah", lancip=(0.12, 0.45), induk=e)
    D.kotak("lis", (w + 0.5, d + 0.5, 0.16), (0, 0, hh), c, mk, bulat=0.04, seg=2, induk=e)
    D.kotak("pintu", (1.0, 0.1, 1.9), (-w * 0.2, -d / 2, 0), c, mp, bulat=0.03, seg=2, pivot="bawah", induk=e)
    D.kotak("kusenp", (1.2, 0.07, 2.02), (-w * 0.2, -d / 2 + 0.01, 0), c, mk, pivot="bawah", induk=e)
    D.bola("gagang", 0.05, (-w * 0.2 + 0.36, -d / 2 - 0.07, 0.95), c, B("emas", "#ffcf3f", kasar=0.3), induk=e)
    D.kotak("teras", (w * 0.6, 1.0, 0.14), (-w * 0.1, -d / 2 - 0.5, 0.07), c, B("trotoar", "#e9e4da"), bulat=0.03, seg=2, induk=e)
    for lt in range(2 if lantai2 else 1):
        for x in ((w * 0.24,) if lt == 0 else (-w * 0.22, w * 0.24)):
            z = 1.05 + lt * h * 0.95
            D.kotak("kusenj", (1.25, 0.07, 1.15), (x, -d / 2 + 0.01, z + 0.5), c, mk, induk=e)
            D.kotak("jendela", (1.05, 0.1, 0.95), (x, -d / 2, z + 0.5), c, mj, induk=e)
            D.kotak("palang", (0.05, 0.12, 0.95), (x, -d / 2, z + 0.5), c, mk, induk=e)
    return e


def toko(o, w=9.0, d=5.0, h=3.4, warna="#ff8fc2", nama="PESTA", neon="#ff5ad1", c=None):
    """bangunan toko / balai beretalase lebar dengan papan nama neon."""
    e = D.kosong("toko", P(o), coll=c)
    md = B("dinding_" + warna, warna, kasar=0.8); mk = B("kusen", "#ffffff", kasar=0.6)
    D.kotak("badan", (w, d, h), (0, 0, 0), c, md, bulat=0.06, seg=2, pivot="bawah", induk=e)
    D.kotak("atapdatar", (w + 0.5, d + 0.5, 0.3), (0, 0, h), c, mk, bulat=0.06, seg=2, pivot="bawah", induk=e)
    D.kotak("etalase", (w * 0.86, 0.1, h * 0.52), (0, -d / 2, h * 0.14), c, D.jendela("etalase"), pivot="bawah", induk=e)
    for i in range(5):
        D.kotak("tiang", (0.1, 0.14, h * 0.52), ((i - 2) * w * 0.215, -d / 2 - 0.01, h * 0.14), c, mk, pivot="bawah", induk=e)
    D.kotak("kanopi", (w * 0.92, 1.1, 0.14), (0, -d / 2 - 0.55, h * 0.7), c, B("kanopi", "#ffffff", pola="garis", pola_warna=warna, pola_skala=5), bulat=0.03, seg=2, induk=e)
    D.kotak("papan", (w * 0.66, 0.12, 0.95), (0, -d / 2 - 0.08, h + 0.85), c, B("papan_gelap", "#2a2140", kasar=0.6), bulat=0.06, seg=2, induk=e)
    D.teks("neon", nama, 0.62, (0, -d / 2 - 0.17, h + 0.85), c, D.nyala("neon_" + neon, neon, 2.4), tebal=0.03, induk=e)
    return e


def pohon(o, h=3.2, warna="#3fae4a", c=None, seed=0):
    rng = random.Random(seed); e = D.kosong("pohon", P(o), coll=c)
    D.silinder("batang", 0.16, h * 0.5, (0, 0, 0), c, B("batang", "#8a5a3a", kasar=0.9), seg=8, r2=0.11, induk=e)
    md = B("daun_" + warna, warna, kasar=0.85)
    for i in range(4):
        r = h * rng.uniform(0.22, 0.3)
        D.bola("daun", r, (rng.uniform(-0.5, 0.5), rng.uniform(-0.5, 0.5), h * 0.55 + i * 0.32 + rng.uniform(-0.1, 0.1)), c, md, kasar=True, induk=e)
    return e


def semak(o, r=0.5, warna="#2f9e44", c=None):
    md = B("daun_" + warna, warna, kasar=0.85)
    for dx, s in ((0, 1.0), (r * 0.8, 0.75), (-r * 0.75, 0.8)):
        D.bola("semak", r * s, P(o, dx, 0, r * s * 0.6), c, md, kasar=True, skala=(1, 1, 0.8))


def palem(o, h=4.6, c=None, seed=0):
    rng = random.Random(seed); e = D.kosong("palem", P(o), coll=c)
    mb = B("batang_palem", "#b98a55", kasar=0.9); md = B("daun_palem", "#2fa35a", kasar=0.8)
    for i in range(6):
        D.silinder("ruas", 0.15 - i * 0.012, h / 6 + 0.02, (math.sin(i * 0.5) * 0.12, 0, i * h / 6), c, mb, seg=8, induk=e)
    for i in range(7):
        a = i / 7 * math.tau + rng.uniform(-0.2, 0.2)
        D.kotak("pelepah", (0.34, 1.9, 0.05), (math.sin(5 * 0.5) * 0.12 + math.sin(a) * 0.85, -math.cos(a) * 0.85, h - 0.18), c, md, bulat=0.02, seg=1,
                rot=(-24, 0, math.degrees(a)), induk=e)
    return e


def lampu_jalan(o, h=3.4, c=None, watt=260, warna="#ffd9a0"):
    """tiang lampu; mengembalikan (bahan bohlam, lampu) supaya bisa dinyalakan saat malam."""
    mt = B("tiang_lampu", "#2c3350", kasar=0.5); mbh = D.nyala("bohlam_jalan", warna, 0.0)
    D.silinder("tiang", 0.07, h, P(o), c, mt, seg=10)
    D.kotak("kap", (0.42, 0.42, 0.12), P(o, 0, 0, h + 0.32), c, mt, bulat=0.04, seg=2)
    D.kotak("bohlam", (0.3, 0.3, 0.3), P(o, 0, 0, h + 0.1), c, mbh, bulat=0.1, seg=3)
    l = D.lampu("lampu_jalan", P(o, 0, 0, h - 0.15), warna, watt, r=0.25, coll=c)
    l.data.energy = 0.0
    return l


def tali_lampu(a, b, n=9, kendur=0.6, c=None, warna=("#ffd23f", "#ff6fb1", "#5ad1ff", "#ffffff"), kuat=3.2, r=0.10):
    """tali lampu hias dari a ke b; bohlam warna-warni yang berpendar."""
    ttk = D.lengkung(a, b, kendur, n * 2)
    D.kawat("tali", ttk, 0.012, c, B("kabel", "#1c1c24"))
    for i in range(n):
        p = ttk[1 + i * 2]; w = warna[i % len(warna)]
        D.bola("bohlam", r, (p[0], p[1], p[2] - r * 0.9), c, D.nyala("bohlam_" + w, w, kuat), skala=(1, 1, 1.25))


def bendera(a, b, n=10, kendur=0.4, c=None, warna=("#ff5a4f", "#ffd23f", "#3d8bff", "#4cc66d", "#ff6fb1")):
    ttk = D.lengkung(a, b, kendur, n * 2)
    D.kawat("tali", ttk, 0.01, c, B("kabel", "#1c1c24"))
    d = (Vector(b) - Vector(a)); yaw = math.degrees(math.atan2(d.y, d.x))
    for i in range(n):
        p = ttk[1 + i * 2]; w = warna[i % len(warna)]
        D.kotak("bendera", (0.30, 0.012, 0.34), (p[0], p[1], p[2]), c, B("bendera_" + w, w, kasar=0.7), pivot="atas", rot=(0, 0, yaw))


def bukit(o, n=7, jarak=55, c=None, seed=3, warna=("#49b85a", "#3da552", "#5cc96a")):
    """deretan bukit kerucut di kejauhan (latar)."""
    rng = random.Random(seed)
    for i in range(n):
        x = (i - (n - 1) / 2) * 22 + rng.uniform(-6, 6); h = rng.uniform(12, 24)
        D.kerucut("bukit", h * 1.25, h, P(o, x, jarak + rng.uniform(-8, 12), -0.5), c, B("bukit_" + warna[i % 3], warna[i % 3], kasar=0.95), seg=7).rotation_euler.z = rng.uniform(0, 1)


def awan(o, n=6, tinggi=22, jarak=45, c=None, seed=5):
    rng = random.Random(seed); m = D.bahan("awan", "#ffffff", kasar=1.0, emisi=0.12)
    for i in range(n):
        x = rng.uniform(-45, 45); y = jarak + rng.uniform(-15, 20); z = tinggi + rng.uniform(-5, 8); s = rng.uniform(1.8, 3.2)
        for dx, k in ((0, 1.0), (s * 0.9, 0.7), (-s * 0.85, 0.75), (s * 0.3, 0.8)):
            b = D.bola("awan", s * k, P(o, x + dx, y, z + (0.3 if k < 1 else 0)), c, m, kasar=True, skala=(1.2, 0.8, 0.62)); b.visible_shadow = False


def bintang(o, n=140, c=None, seed=9):
    rng = random.Random(seed); m = D.nyala("bintang", "#ffffff", 1.6)
    for i in range(n):
        a = rng.uniform(0, math.tau); el = rng.uniform(0.08, 1.3); r = 220
        b = D.kotak("bintang", (0.5, 0.5, 0.5), P(o, math.cos(a) * math.cos(el) * r, math.sin(a) * math.cos(el) * r, math.sin(el) * r), c, m)
        b.scale = (rng.uniform(0.5, 1.5),) * 3; b.visible_shadow = False
    bl = D.bola("bulan", 6, P(o, -70, 170, 150), c, D.nyala("bulan", "#fff6d8", 1.2)); bl.visible_shadow = False


def pagar(o, panjang=6.0, arah="x", c=None, warna="#ffffff"):
    m = B("pagar_" + warna, warna, kasar=0.6); n = int(panjang / 0.32)
    for i in range(n):
        d = -panjang / 2 + 0.16 + i * 0.32
        D.kotak("bilah", (0.2, 0.05, 0.9), P(o, d if arah == "x" else 0, 0 if arah == "x" else d, 0), c, m, bulat=0.02, seg=1, pivot="bawah", rot=(0, 0, 0 if arah == "x" else 90))
    D.kotak("palang", (panjang, 0.04, 0.08) if arah == "x" else (0.04, panjang, 0.08), P(o, 0, 0.03 if arah == "x" else 0, 0.6), c, m)


def meja_pesta(o, c=None):
    """meja bertaplak + kue tingkat + gelas. Mengembalikan tinggi permukaan meja."""
    D.kotak("taplak", (2.2, 1.0, 0.72), P(o), c, B("taplak", "#ffffff", pola="kotak", pola_warna="#ff5a4f", pola_skala=4), bulat=0.03, seg=2, pivot="bawah")
    kr = B("kue_krim", "#fff6ea", kasar=0.5); pk = B("kue_pink", "#ff8fb8", kasar=0.5)
    for i, (r, h) in enumerate(((0.36, 0.2), (0.27, 0.18), (0.18, 0.16))):
        D.silinder("kue", r, h, P(o, 0, 0, 0.72 + sum((0.2, 0.18, 0.16)[:i])), c, kr if i % 2 == 0 else pk, seg=20)
    D.silinder("lilin", 0.02, 0.14, P(o, 0, 0, 1.26), c, B("lilin", "#3d8bff"), seg=8)
    D.bola("api", 0.035, P(o, 0, 0, 1.44), c, D.nyala("api", "#ffb84a", 8.0), skala=(1, 1, 1.5))
    for dx in (-0.8, -0.6, 0.62, 0.82):
        D.silinder("gelas", 0.05, 0.13, P(o, dx, -0.2, 0.72), c, B("gelas_" + str(dx), random.Random(dx).choice(["#ff5a4f", "#3d8bff", "#ffd23f"]), kasar=0.3), seg=10, r2=0.06)
    return 0.72


def balon(o, n=3, c=None, seed=1, tinggi=2.3):
    rng = random.Random(seed)
    for i in range(n):
        w = rng.choice(["#ff5a4f", "#ffd23f", "#3d8bff", "#ff6fb1", "#4cc66d", "#7a5cff"])
        x, y, z = rng.uniform(-0.35, 0.35), rng.uniform(-0.2, 0.2), tinggi + rng.uniform(-0.3, 0.4)
        D.bola("balon", 0.27, P(o, x, y, z), c, B("balon_" + w, w, kasar=0.25, kilap=0.8), skala=(1, 1, 1.2))
        D.kawat("benang", [P(o, 0, 0, 0.0), P(o, x * 0.6, y * 0.6, z * 0.5), P(o, x, y, z - 0.32)], 0.006, c, B("kabel", "#1c1c24"))


# ================================================================== properti kota (supaya lingkungan padat)
def _gelap(h, k=0.85): return "#%02x%02x%02x" % tuple(int(int(h.lstrip("#")[i:i + 2], 16) * k) for i in (0, 2, 4))


def kotak_surat(o, c=None, warna="#3d8bff"):
    D.silinder("ks_tiang", 0.04, 1.0, P(o), c, B("kayu_putih", "#f1eee6"), seg=8)
    D.kotak("ks_kotak", (0.26, 0.42, 0.24), P(o, 0, 0, 1.1), c, B("ks_" + warna, warna, kasar=0.5), bulat=0.06, seg=3)
    D.kotak("ks_bendera", (0.02, 0.05, 0.16), P(o, 0.14, 0.1, 1.2), c, B("merah_cerah", "#ff4b3e"))


def tong_sampah(o, c=None, warna="#2fb86a"):
    D.silinder("tong", 0.26, 0.75, P(o), c, B("tong_" + warna, warna, kasar=0.6, pola="rajut", pola_warna=_gelap(warna), pola_skala=4), seg=16)
    D.silinder("tong_tutup", 0.31, 0.08, P(o, 0, 0, 0.75), c, B("besi_gelap", "#3a3f4a"), seg=16)


def bangku(o, c=None, arah="x"):
    mk = B("kayu", "#c98a55", kasar=0.6); mb = B("besi_gelap", "#3a3f4a")
    q = (lambda a, b: (a, b)) if arah == "x" else (lambda a, b: (b, a))
    for i in range(3): D.kotak("bangku_d", q(1.5, 0.13) + (0.05,), P(o, *q(0, -0.15 + i * 0.15), 0.45), c, mk, bulat=0.012, seg=1)
    for i in range(2): D.kotak("bangku_s", q(1.5, 0.05) + (0.13,), P(o, *q(0, 0.22), 0.66 + i * 0.17), c, mk, bulat=0.012, seg=1)
    for s in (-0.62, 0.62):
        D.kotak("bangku_k", q(0.07, 0.5) + (0.45,), P(o, *q(s, 0), 0), c, mb, pivot="bawah")
        D.kotak("bangku_t", q(0.07, 0.06) + (0.45,), P(o, *q(s, 0.22), 0.45), c, mb, pivot="bawah")


def hidran(o, c=None):
    m = B("hidran", "#ff4b3e", kasar=0.4, kilap=0.6)
    D.silinder("hidran", 0.11, 0.5, P(o), c, m, seg=12); D.bola("hidran_a", 0.125, P(o, 0, 0, 0.52), c, m, skala=(1, 1, 0.7))
    D.silinder("hidran_k", 0.05, 0.34, P(o, 0, 0, 0.34), c, B("besi_terang", "#d8dbe2", kasar=0.3), seg=8, sumbu="x", pivot="tengah")


def pot(o, c=None, bunga="#ff6fb1", r=0.2):
    D.silinder("pot", r, r * 1.5, P(o), c, B("gerabah", "#d9744a", kasar=0.8), seg=12)
    D.bola("pot_daun", r * 1.35, P(o, 0, 0, r * 2.3), c, B("daun_#2f9e44", "#2f9e44", kasar=0.9), kasar=True)
    for i in range(4):
        a = i * 1.7; D.bola("pot_bunga", r * 0.33, P(o, math.cos(a) * r * 0.95, math.sin(a) * r * 0.95, r * 2.9 + 0.05 * (i % 2)), c, B("bunga_" + bunga, bunga, kasar=0.6))


def bunga_rumput(o, luas=(4, 4), n=10, c=None, seed=0):
    """rumpun rumput dan bunga kecil ditabur di petak (luas) berpusat di o: halaman tidak lagi rata polos."""
    rng = random.Random(seed); mh = B("rumput_tua", "#3fb04c", kasar=0.9)
    for i in range(n):
        x, y = rng.uniform(-luas[0] / 2, luas[0] / 2), rng.uniform(-luas[1] / 2, luas[1] / 2)
        for k in range(3):
            D.kerucut("rumput", 0.05, rng.uniform(0.14, 0.24), P(o, x + (k - 1) * 0.07, y + rng.uniform(-0.04, 0.04), 0), c, mh, seg=4, rot=(rng.uniform(-14, 14), rng.uniform(-14, 14), 0))
        if i % 2 == 0:
            w = rng.choice(["#ffffff", "#ffd23f", "#ff6fb1", "#ff5a4f"])
            D.silinder("tangkai", 0.012, 0.2, P(o, x + 0.16, y + 0.1, 0), c, mh, seg=5)
            D.bola("bunga", 0.055, P(o, x + 0.16, y + 0.1, 0.22), c, B("bunga_" + w, w, kasar=0.6))


def gedung(o, w=7.0, d=6.0, h=11.0, warna="#ffd9a8", c=None, seed=0, orang=True):
    """gedung bertingkat di latar: kisi jendela, beberapa siluet orang di dalamnya, tangki dan kotak AC di atap. Muka menghadap -Y."""
    rng = random.Random(seed); md = B("gedung_" + warna, warna, kasar=0.85); mk = B("kusen", "#ffffff", kasar=0.6); mj = D.jendela()
    D.kotak("gedung", (w, d, h), P(o), c, md, bulat=0.05, seg=2, pivot="bawah")
    D.kotak("gedung_lis", (w + 0.4, d + 0.4, 0.3), P(o, 0, 0, h), c, mk, bulat=0.05, seg=2)
    kol = max(2, int(w / 1.7)); bar = max(2, int((h - 1.2) / 1.9)); ms = B("siluet", "#27304f", kasar=0.9)
    for i in range(kol):
        for j in range(bar):
            x = (i - (kol - 1) / 2) * (w / kol); z = 1.9 + j * 1.9
            D.kotak("g_kusen", (1.05, 0.07, 1.15), P(o, x, -d / 2 + 0.01, z), c, mk)
            D.kotak("g_jendela", (0.9, 0.1, 1.0), P(o, x, -d / 2, z), c, mj)
            if orang and rng.random() < 0.3:
                D.kotak("g_orang_b", (0.4, 0.04, 0.42), P(o, x + 0.1, -d / 2 - 0.055, z - 0.29), c, ms); D.kotak("g_orang_k", (0.3, 0.04, 0.28), P(o, x + 0.1, -d / 2 - 0.055, z + 0.07), c, ms)
    D.kotak("g_ac", (1.0, 0.8, 0.6), P(o, -w * 0.2, 0, h + 0.15), c, B("besi_terang", "#d8dbe2", kasar=0.3), bulat=0.04, seg=2, pivot="bawah")
    D.silinder("g_tangki", 0.55, 1.1, P(o, w * 0.22, 0.4, h + 0.15), c, B("tangki", "#8fb7d9", kasar=0.4), seg=14)
    D.kotak("g_pintu", (1.3, 0.1, 2.1), P(o, 0, -d / 2, 0), c, B("pintu_#2c3350", "#2c3350", kasar=0.5), bulat=0.03, seg=2, pivot="bawah")
    aw = rng.choice(["#ff5a4f", "#3d8bff", "#2fb86a", "#ff9d2e"])
    D.kotak("g_tenda", (w * 0.7, 0.9, 0.08), P(o, 0, -d / 2 - 0.4, 2.55), c, B("tenda_" + aw, aw, kasar=0.7, pola="kotak", pola_warna="#ffffff", pola_skala=1.1), rot=(14, 0, 0))


def rambu(o, c=None, warna="#2c6bff", teks="P"):
    D.silinder("rambu_t", 0.035, 2.3, P(o), c, B("besi_terang", "#d8dbe2", kasar=0.3), seg=8)
    D.kotak("rambu", (0.5, 0.04, 0.5), P(o, 0, 0, 2.3), c, B("rambu_" + warna, warna, kasar=0.5), bulat=0.06, seg=2)
    D.teks("rambu_x", teks, 0.3, P(o, 0, -0.03, 2.3), c, B("putih", "#ffffff", emisi=0.2), tebal=0.008)


def burung(c=None, warna="#3a3f4a"):
    """burung sederhana: badan + dua sayap yang bisa dikepakkan (sayap['L'/'R'].rotation_euler.y)."""
    m = B("burung_" + warna, warna, kasar=0.8); e = D.kosong("burung", coll=c)
    D.kotak("burung_b", (0.14, 0.34, 0.1), (0, 0, 0), c, m, bulat=0.04, seg=2, induk=e); sayap = {}
    for sisi, sx in (("L", 1), ("R", -1)):
        p = D.kosong("sayap" + sisi, (0.06 * sx, 0, 0.02), e, c)
        D.kotak("burung_s", (0.36, 0.18, 0.02), (0.18 * sx, 0, 0), c, m, induk=p); sayap[sisi] = p
    for o_ in [e] + list(e.children_recursive):
        if o_.type == "MESH": o_.visible_shadow = False
    return dict(e=e, sayap=sayap)


# ================================================================== ruang dalam
def ruang(o, w=9.0, d=7.0, h=3.3, dinding="#f6ecd6", bawah="#2c4fd6", lantai="#eef0f3", c=None, lampu=95, panel=True):
    """ruang dalam yang terbuka ke arah -Y (sisi kamera): lantai berubin, tiga dinding berlis warna, plafon berpetak dengan panel lampu."""
    D.kotak("lantai", (w, d, 0.1), P(o, 0, 0, -0.05), c, B("lantai_" + lantai, lantai, kasar=0.45, pola="ubin", pola_warna=_gelap(lantai, 0.8), pola_skala=0.4))
    md = B("dinding_r_" + dinding, dinding, kasar=0.9); mb = B("lis_" + bawah, bawah, kasar=0.7); mp = B("kusen", "#ffffff", kasar=0.6)
    D.kotak("dinding", (w + 0.4, 0.2, h), P(o, 0, d / 2 + 0.1, 0), c, md, pivot="bawah")
    D.kotak("lis", (w, 0.03, 0.95), P(o, 0, d / 2 - 0.015, 0), c, mb, pivot="bawah"); D.kotak("lis_p", (w, 0.04, 0.07), P(o, 0, d / 2 - 0.02, 0.95), c, mp, pivot="bawah")
    for s in (-1, 1):
        D.kotak("dinding", (0.2, d, h), P(o, s * (w / 2 + 0.1), 0, 0), c, md, pivot="bawah")
        D.kotak("lis", (0.03, d, 0.95), P(o, s * (w / 2 - 0.015), 0, 0), c, mb, pivot="bawah"); D.kotak("lis_p", (0.04, d, 0.07), P(o, s * (w / 2 - 0.02), 0, 0.95), c, mp, pivot="bawah")
    D.kotak("plafon", (w + 0.4, d, 0.1), P(o, 0, 0, h + 0.05), c, B("plafon", "#dedbd2", kasar=0.9, pola="ubin", pola_warna="#cfcabf", pola_skala=0.26))
    for x in (-w * 0.25, w * 0.25):
        for y in (-d * 0.2, d * 0.22):
            if panel: D.kotak("panel_lampu", (1.3, 0.62, 0.04), P(o, x, y, h - 0.012), c, D.nyala("panel_lampu", "#fffaf0", 1.1)).visible_shadow = False
            if lampu: D.lampu("lampu_ruang", P(o, x, y, h - 0.4), "#fff5e4", lampu, r=1.0, coll=c)


def loker(o, n=6, c=None, warna="#2c4fd6", h=1.9):
    """deret loker menghadap -Y, mulai dari o ke arah +X."""
    m = B("loker_" + warna, warna, kasar=0.45, kilap=0.6); mg = B("loker_g", _gelap(warna, 0.6)); mt = B("besi_terang", "#d8dbe2", kasar=0.3)
    for i in range(n):
        x = i * 0.52
        D.kotak("loker", (0.5, 0.42, h), P(o, x, 0, 0), c, m, bulat=0.018, seg=2, pivot="bawah")
        for k in range(3): D.kotak("loker_v", (0.26, 0.02, 0.022), P(o, x, -0.212, h - 0.22 - k * 0.06), c, mg)
        D.kotak("loker_h", (0.035, 0.03, 0.12), P(o, x + 0.16, -0.22, h * 0.52), c, mt)
        D.kotak("loker_n", (0.14, 0.012, 0.07), P(o, x, -0.213, h - 0.09), c, B("putih", "#ffffff", emisi=0.2))


def jam_dinding(o, c=None, r=0.3):
    D.cakram("jam_t", r, r, P(o), c, B("besi_gelap", "#3a3f4a")); D.cakram("jam", r * 0.88, r * 0.88, P(o, 0, -0.006, 0), c, B("putih", "#ffffff", emisi=0.2))
    D.kotak("jam_j", (0.02, 0.01, r * 0.6), P(o, 0, -0.012, r * 0.28), c, B("besi_gelap", "#3a3f4a")); D.kotak("jam_m", (r * 0.45, 0.01, 0.02), P(o, r * 0.2, -0.012, 0), c, B("besi_gelap", "#3a3f4a"))


def spanduk(o, teks="GO TEAM", w=3.4, h=0.7, warna="#2c4fd6", c=None, warna_teks="#ffc42e"):
    D.kotak("spanduk_p", (w + 0.12, 0.04, h + 0.12), P(o, 0, 0.01, 0), c, B("kusen", "#ffffff", kasar=0.6))
    D.kotak("spanduk", (w, 0.05, h), P(o), c, B("spanduk_" + warna, warna, kasar=0.6))
    D.teks("spanduk_t", teks, h * 0.58, P(o, 0, -0.04, 0), c, B("teks_" + warna_teks, warna_teks, kasar=0.6, emisi=0.25), tebal=0.012)


def papan_tulis(o, c=None, w=3.2, h=1.3, teks="12 x 12 = ?"):
    D.kotak("pt_bingkai", (w + 0.16, 0.05, h + 0.16), P(o, 0, 0.01, 0), c, B("kayu", "#c98a55", kasar=0.6), bulat=0.02, seg=2)
    D.kotak("pt_papan", (w, 0.06, h), P(o), c, B("papan_hijau", "#2f7d5b", kasar=0.9))
    D.teks("pt_teks", teks, 0.3, P(o, 0, -0.04, 0.12), c, B("kapur", "#f4f6f2", kasar=0.9, emisi=0.15), tebal=0.004)
    D.kotak("pt_rak", (w * 0.6, 0.1, 0.04), P(o, 0, -0.05, -h / 2 - 0.06), c, B("kayu", "#c98a55", kasar=0.6))
    for i, wn in enumerate(("#ffffff", "#ffd23f", "#ff6fb1")): D.kotak("pt_kapur", (0.12, 0.03, 0.03), P(o, -0.3 + i * 0.3, -0.07, -h / 2 - 0.03), c, B("kapur_" + wn, wn))


def meja_kursi(o, c=None, warna="#c98a55"):
    """meja + kursi murid menghadap -Y (murid duduk di sisi +Y)."""
    mk = B("kayu_" + warna, warna, kasar=0.6); mb = B("besi_terang", "#d8dbe2", kasar=0.3)
    D.kotak("mj_daun", (0.95, 0.6, 0.05), P(o, 0, 0, 0.72), c, mk, bulat=0.015, seg=2)
    for sx in (-0.42, 0.42):
        for sy in (-0.25, 0.25): D.kotak("mj_kaki", (0.04, 0.04, 0.72), P(o, sx, sy, 0), c, mb, pivot="bawah")
    D.kotak("kr_duduk", (0.44, 0.42, 0.04), P(o, 0, 0.62, 0.44), c, mk, bulat=0.012, seg=1); D.kotak("kr_sandar", (0.44, 0.04, 0.36), P(o, 0, 0.83, 0.76), c, mk, bulat=0.012, seg=1)
    for sx in (-0.19, 0.19):
        for sy in (0.44, 0.81): D.kotak("kr_kaki", (0.035, 0.035, 0.44 if sy < 0.6 else 0.9), P(o, sx, sy, 0), c, mb, pivot="bawah")


def jendela_dalam(o, c=None, w=2.0, h=1.4):
    """jendela di dinding belakang ruang (menghadap -Y) dengan pemandangan langit, bukit, awan."""
    D.kotak("jd_bingkai", (w + 0.18, 0.06, h + 0.18), P(o, 0, 0.02, 0), c, B("kusen", "#ffffff", kasar=0.6), bulat=0.02, seg=2)
    D.kotak("jd_langit", (w, 0.05, h), P(o), c, B("jd_langit", "#7cc0ff", kasar=0.9, emisi=1.0))
    D.kotak("jd_bukit", (w, 0.052, h * 0.34), P(o, 0, -0.002, -h * 0.33), c, B("jd_bukit", "#4cc66d", kasar=0.9, emisi=0.8))
    D.cakram("jd_bukit2", w * 0.3, h * 0.3, P(o, -w * 0.18, -0.03, -h * 0.18), c, B("jd_bukit", "#4cc66d", kasar=0.9, emisi=0.8))
    for x, z, r in ((w * 0.2, h * 0.22, 0.2), (w * 0.32, h * 0.2, 0.15), (-w * 0.3, h * 0.3, 0.13)): D.cakram("jd_awan", r * 1.4, r, P(o, x, -0.031, z), c, B("jd_awan", "#ffffff", emisi=1.0))
    D.kotak("jd_palang", (0.05, 0.07, h), P(o, 0, -0.035, 0), c, B("kusen", "#ffffff", kasar=0.6)); D.kotak("jd_palang", (w, 0.07, 0.05), P(o, 0, -0.035, 0), c, B("kusen", "#ffffff", kasar=0.6))
    D.kotak("jd_ambang", (w + 0.3, 0.2, 0.06), P(o, 0, -0.08, -h / 2 - 0.1), c, B("kusen", "#ffffff", kasar=0.6), bulat=0.015, seg=1)


def kulkas(o, c=None, warna="#bfe8dc"):
    m = B("kulkas_" + warna, warna, kasar=0.3, kilap=0.7); mt = B("besi_terang", "#d8dbe2", kasar=0.3)
    D.kotak("kulkas", (0.85, 0.75, 1.95), P(o), c, m, bulat=0.05, seg=3, pivot="bawah")
    D.kotak("kulkas_g", (0.86, 0.02, 0.02), P(o, 0, -0.372, 1.3), c, B("besi_gelap", "#3a3f4a"))
    for z in (1.0, 1.5): D.kotak("kulkas_h", (0.04, 0.05, 0.3), P(o, -0.3, -0.4, z), c, mt, bulat=0.012, seg=1)
    for i, wn in enumerate(("#ff5a4f", "#ffd23f", "#3d8bff")): D.kotak("kulkas_m", (0.09, 0.012, 0.09), P(o, 0.1 + (i % 2) * 0.15, -0.381, 1.55 + i * 0.11), c, B("magnet_" + wn, wn), bulat=0.02, seg=2)


def lemari_dapur(o, w=3.0, c=None, warna="#ffe3b0", daun="#ff9d2e"):
    """lemari bawah + meja dapur + lemari gantung, menempel dinding belakang (menghadap -Y), berpusat di o."""
    m = B("dapur_" + warna, warna, kasar=0.6); md = B("dapur_d_" + daun, daun, kasar=0.5); mt = B("besi_terang", "#d8dbe2", kasar=0.3)
    D.kotak("dp_bawah", (w, 0.6, 0.86), P(o), c, m, bulat=0.02, seg=2, pivot="bawah"); D.kotak("dp_meja", (w + 0.06, 0.66, 0.06), P(o, 0, -0.02, 0.89), c, B("marmer", "#f1f1f4", kasar=0.3, kilap=0.7), bulat=0.02, seg=2)
    D.kotak("dp_atas", (w, 0.36, 0.7), P(o, 0, 0.12, 1.6), c, m, bulat=0.02, seg=2, pivot="bawah")
    k = max(2, int(w / 0.75))
    for i in range(k):
        x = (i - (k - 1) / 2) * (w / k)
        D.kotak("dp_pintu", (w / k - 0.08, 0.03, 0.7), P(o, x, -0.305, 0.08), c, md, bulat=0.02, seg=2, pivot="bawah"); D.bola("dp_knop", 0.03, P(o, x + w / k * 0.3, -0.34, 0.6), c, mt)
        D.kotak("dp_pintu", (w / k - 0.08, 0.03, 0.58), P(o, x, -0.065, 1.66), c, md, bulat=0.02, seg=2, pivot="bawah"); D.bola("dp_knop", 0.03, P(o, x + w / k * 0.3, -0.1, 1.74), c, mt)
    D.silinder("dp_panci", 0.16, 0.16, P(o, -w * 0.25, -0.05, 0.92), c, B("panci", "#ff5a4f", kasar=0.3, kilap=0.8), seg=16); D.silinder("dp_tutup", 0.17, 0.02, P(o, -w * 0.25, -0.05, 1.08), c, mt, seg=16)
    D.kotak("dp_roti", (0.18, 0.3, 0.14), P(o, w * 0.25, -0.05, 0.99), c, B("roti", "#e9a85c", kasar=0.8), bulat=0.05, seg=2)


def pigura(o, c=None, warna="#ff9d2e", w=0.6, h=0.75):
    D.kotak("pg_bingkai", (w + 0.1, 0.04, h + 0.1), P(o, 0, 0.01, 0), c, B("kayu", "#c98a55", kasar=0.6), bulat=0.015, seg=1)
    D.kotak("pg_gambar", (w, 0.045, h), P(o), c, B("pg_" + warna, warna, kasar=0.8))
    D.cakram("pg_bulat", w * 0.24, w * 0.24, P(o, 0, -0.026, h * 0.08), c, B("pg_isi", "#fff6d8", kasar=0.8)); D.kotak("pg_tanah", (w, 0.047, h * 0.25), P(o, 0, -0.001, -h * 0.375), c, B("pg_tanah", _gelap(warna, 0.7)))


def tanaman(o, c=None, h=1.1):
    D.silinder("tn_pot", 0.2, 0.34, P(o), c, B("pot_putih", "#f1f1f4", kasar=0.4), seg=14)
    for i in range(5):
        a = i * 1.26; D.kerucut("tn_daun", 0.11, h * (0.7 + 0.3 * (i % 2)), P(o, math.cos(a) * 0.07, math.sin(a) * 0.07, 0.3), c, B("daun_#2f9e44", "#2f9e44", kasar=0.8), seg=4, rot=(math.cos(a) * 16, math.sin(a) * 16, i * 30))


# ================================================================== pesta / DJ
def neon(a, b, warna="#ff4fd8", c=None, r=0.03, kuat=4.0):
    """garis neon lurus dari a ke b."""
    d = Vector(b) - Vector(a); o = D.kotak("neon", (r * 2, r * 2, d.length), tuple((Vector(a) + Vector(b)) / 2), c, D.nyala("neon_" + warna, warna, kuat))
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); o.visible_shadow = False
    return o


def pengeras(o, c=None, h=1.5, w=0.8, warna="#1d1b2a", neon_="#ff4fd8"):
    """pengeras suara menghadap -Y; mengembalikan konus-konusnya (skala bisa didenyutkan mengikuti ketukan)."""
    m = B("pengeras_" + warna, warna, kasar=0.6); mk = B("konus", "#4a4860", kasar=0.5, kilap=0.6); mt = B("konus_t", "#0f0e16", kasar=0.4); kon = []
    D.kotak("pengeras", (w, 0.6, h), P(o), c, m, bulat=0.04, seg=2, pivot="bawah")
    for z, r in ((h * 0.36, w * 0.36), (h * 0.78, w * 0.2)):
        e = D.kosong("konus", P(o, 0, -0.305, z), coll=c)
        D.cakram("konus_l", r, r, (0, 0, 0), c, mk, e); D.cakram("konus_d", r * 0.82, r * 0.82, (0, -0.004, 0), c, mt, e); D.cakram("konus_i", r * 0.34, r * 0.34, (0, -0.008, 0), c, mk, e)
        kon.append(e)
    for z in (0.03, h - 0.03): neon(P(o, -w / 2, -0.31, z), P(o, w / 2, -0.31, z), neon_, c, 0.018)
    return kon


def meja_dj(o, c=None, t=0.78, warna="#1d1b2a"):
    """meja DJ menghadap -Y (DJ berdiri di sisi +Y): dua piringan yang bisa diputar, mixer dengan tombol menyala, batang EQ di muka meja."""
    m = B("dj_" + warna, warna, kasar=0.5, kilap=0.6); mp = B("dj_panel", "#34324c", kasar=0.4, kilap=0.7); ml = B("besi_terang", "#d8dbe2", kasar=0.3)
    D.kotak("dj_meja", (1.8, 0.72, 0.08), P(o, 0, 0, t), c, m, bulat=0.02, seg=2)
    D.kotak("dj_depan", (1.8, 0.06, t), P(o, 0, -0.33, 0), c, m, bulat=0.02, seg=2, pivot="bawah")
    for s in (-1, 1): D.kotak("dj_sisi", (0.06, 0.72, t), P(o, s * 0.87, 0, 0), c, m, pivot="bawah")
    neon(P(o, -0.9, -0.365, t + 0.03), P(o, 0.9, -0.365, t + 0.03), "#35e0ff", c, 0.02); neon(P(o, -0.9, -0.365, 0.04), P(o, 0.9, -0.365, 0.04), "#ff4fd8", c, 0.02)
    bar, piring, pad = [], [], []
    for i in range(9):
        w_ = ["#ff4fd8", "#35e0ff", "#ffe24a"][i % 3]
        bar.append(D.kotak("dj_bar", (0.1, 0.02, t * 0.62), P(o, (i - 4) * 0.17, -0.365, 0.14), c, D.nyala("neon_" + w_, w_, 4.0), pivot="bawah"))
    for s in (-1, 1):
        D.kotak("dj_dek", (0.62, 0.6, 0.05), P(o, s * 0.56, 0, t + 0.06), c, mp, bulat=0.015, seg=2)
        e = D.kosong("piring", P(o, s * 0.56, 0, t + 0.09), coll=c)
        D.silinder("piring_h", 0.24, 0.02, (0, 0, 0), c, B("piringan", "#15141c", kasar=0.3, kilap=0.9), seg=28, induk=e)
        D.silinder("piring_l", 0.085, 0.024, (0, 0, 0), c, B("label_" + ("a" if s < 0 else "b"), "#ff4fd8" if s < 0 else "#35e0ff", emisi=0.6), seg=20, induk=e)
        D.kotak("piring_g", (0.03, 0.2, 0.026), (0, 0.12, 0), c, ml, induk=e)
        piring.append(e)
    D.kotak("dj_mixer", (0.42, 0.6, 0.06), P(o, 0, 0, t + 0.065), c, mp, bulat=0.015, seg=2)
    for i in range(8):
        w_ = ["#ff4fd8", "#35e0ff", "#ffe24a", "#7dff6a"][i % 4]
        pad.append(D.kotak("dj_pad", (0.07, 0.07, 0.02), P(o, (i % 4 - 1.5) * 0.09, 0.12 + (i // 4) * 0.09, t + 0.1), c, D.nyala("pad_" + w_, w_, 3.0), bulat=0.01, seg=1))
    geser = [D.kotak("dj_geser", (0.035, 0.06, 0.035), P(o, (i - 1) * 0.11, -0.14, t + 0.105), c, ml, bulat=0.008, seg=1) for i in range(3)]
    for i in range(3): D.kotak("dj_alur", (0.012, 0.2, 0.004), P(o, (i - 1) * 0.11, -0.14, t + 0.097), c, B("besi_gelap", "#3a3f4a"))
    return dict(piring=piring, bar=bar, pad=pad, geser=geser)


def panggung(o, c=None, w=10.0, d=4.5, h=0.8):
    """panggung menghadap -Y: lantai gelap berneon, dinding LED dengan batang EQ, rangka lampu dengan sorot dan laser.
    Mengembalikan dict(bar, sorot, laser, lampu) untuk digerakkan / dinyalakan per shot."""
    m = B("panggung", "#22203a", kasar=0.5, kilap=0.5); mr = B("rangka", "#8d93a6", kasar=0.35, kilap=0.8)
    D.kotak("panggung", (w, d, h), P(o), c, m, bulat=0.04, seg=2, pivot="bawah")
    neon(P(o, -w / 2, -d / 2 - 0.02, h - 0.07), P(o, w / 2, -d / 2 - 0.02, h - 0.07), "#ff4fd8", c, 0.03); neon(P(o, -w / 2, -d / 2 - 0.02, 0.09), P(o, w / 2, -d / 2 - 0.02, 0.09), "#35e0ff", c, 0.03)
    D.kotak("led", (w - 1.2, 0.2, 3.8), P(o, 0, d / 2 - 0.3, h), c, D.nyala("led_dinding", "#2a1466", 0.6), pivot="bawah")
    bar, sorot, laser = [], [], []; nb = 14; lb = (w - 2.0) / nb
    for i in range(nb):
        w_ = ["#ff4fd8", "#35e0ff"][i % 2]
        bar.append(D.kotak("led_bar", (lb * 0.7, 0.04, 2.8), P(o, (i - (nb - 1) / 2) * lb, d / 2 - 0.42, h + 0.3), c, D.nyala("neon_" + w_, w_, 4.0), pivot="bawah"))
    for s in (-1, 1):
        for y in (d / 2 - 0.3, -d / 2 + 0.4): D.silinder("rangka_t", 0.09, 5.4, P(o, s * (w / 2 - 0.3), y, h), c, mr, seg=8)
        D.kotak("rangka_s", (0.2, d - 0.7, 0.2), P(o, s * (w / 2 - 0.3), 0.05, h + 5.3), c, mr)
    for y in (d / 2 - 0.3, -d / 2 + 0.4): D.kotak("rangka_a", (w, 0.2, 0.2), P(o, 0, y, h + 5.3), c, mr)
    for i in range(6):
        w_ = ["#ff4fd8", "#35e0ff", "#ffe24a"][i % 3]; x = (i - 2.5) * (w - 1.5) / 6
        e = D.kosong("sorot", P(o, x, -d / 2 + 0.4, h + 5.15), coll=c)
        D.kotak("sorot_k", (0.3, 0.3, 0.36), (0, 0, 0), c, B("besi_gelap", "#3a3f4a"), bulat=0.04, seg=2, induk=e)
        D.silinder("sorot_s", 1.5, 10.0, (0, 0, -0.15), c, D.sinar("sinar_" + w_, w_, 2.4, 0.13), seg=14, pivot="atas", r2=0.1, induk=e).visible_shadow = False
        sorot.append(e)
    for i in range(10):
        e = D.kosong("laser", P(o, (i % 2 * 2 - 1) * (w / 2 - 1.0), d / 2 - 0.5, h + 4.7), coll=c); w_ = "#7dff6a" if i % 2 else "#35e0ff"
        D.kotak("laser_s", (0.035, 28, 0.035), (0, -14, 0), c, D.nyala("laser_" + w_, w_, 6.0), induk=e).visible_shadow = False
        laser.append(e)
    lampu = [D.lampu("lampu_pesta", P(o, x, -d / 2 - 2.5, h + 4.2), w_, 480, r=0.7, coll=c) for x, w_ in ((-4.0, "#ff4fd8"), (0, "#35e0ff"), (4.0, "#ffe24a"))]
    lampu.append(D.lampu("lampu_dj", P(o, 0, -d / 2 - 0.8, h + 2.6), "#ffe9ff", 55, r=0.5, coll=c))
    return dict(bar=bar, sorot=sorot, laser=laser, lampu=lampu)


def sofa(o, c=None, warna="#ff8a3c", w=2.4):
    m = B("sofa_" + warna, warna, kasar=0.85, pola="rajut", pola_warna=_gelap(warna, 0.92), pola_skala=40); mg = B("sofa_g" + warna, _gelap(warna, 0.82), kasar=0.85)
    D.kotak("sofa_alas", (w, 0.95, 0.3), P(o, 0, 0, 0.12), c, mg, bulat=0.06, seg=3, pivot="bawah")
    for i in range(int(w / 0.8)):
        n = int(w / 0.8); D.kotak("sofa_dudukan", (w / n - 0.03, 0.8, 0.16), P(o, (i - (n - 1) / 2) * w / n, -0.06, 0.38), c, m, bulat=0.06, seg=3, pivot="bawah")
    D.kotak("sofa_sandar", (w, 0.26, 0.85), P(o, 0, 0.42, 0.25), c, m, bulat=0.09, seg=3, pivot="bawah")
    for s in (-1, 1): D.kotak("sofa_lengan", (0.26, 0.95, 0.62), P(o, s * (w / 2 + 0.1), 0, 0.12), c, m, bulat=0.09, seg=3, pivot="bawah")
    for s in (-1, 1): D.kotak("sofa_kaki", (0.1, 0.1, 0.12), P(o, s * (w / 2 - 0.1), -0.3, 0), c, B("kayu", "#c98a55", kasar=0.6), pivot="bawah")


def rak_roti(o, c=None, w=2.6, n=3):
    """rak dinding berisi roti (menghadap -Y)."""
    mk = B("kayu", "#c98a55", kasar=0.6); mr = [B("roti", "#e9a85c", kasar=0.8), B("roti_tua", "#c97f3c", kasar=0.8)]
    for j in range(n):
        z = 0.9 + j * 0.55
        D.kotak("rak", (w, 0.34, 0.05), P(o, 0, -0.17, z), c, mk, bulat=0.012, seg=1)
        for s in (-1, 1): D.kotak("rak_s", (0.05, 0.3, 0.22), P(o, s * (w / 2 - 0.2), -0.15, z - 0.13), c, mk, lancip=(1, 0.3))
        k = int(w / 0.34)
        for i in range(k):
            if (i + j) % 4 == 3: continue
            D.kotak("roti_rak", (0.24, 0.2, 0.15), P(o, (i - (k - 1) / 2) * 0.34, -0.17, z + 0.1), c, mr[(i + j) % 2], bulat=0.07, seg=3)


def rak_piringan(o, c=None, w=1.8, n=3, seed=0):
    """rak piringan hitam / buku tipis warna-warni (menghadap -Y)."""
    rng = random.Random(seed); mk = B("kayu_gelap", "#7a4a2a", kasar=0.6)
    D.kotak("rakp_b", (w, 0.34, n * 0.42 + 0.06), P(o, 0, 0, 0), c, mk, pivot="bawah")
    for j in range(n):
        D.kotak("rakp_l", (w - 0.08, 0.3, 0.36), P(o, 0, -0.03, 0.06 + j * 0.42), c, B("rak_dalam", "#3b2416", kasar=0.8), pivot="bawah"); x = -w / 2 + 0.08
        while x < w / 2 - 0.1:
            t_ = rng.uniform(0.025, 0.05); wn = rng.choice(["#ff5a4f", "#ffd23f", "#3d8bff", "#4cc66d", "#ff6fb1", "#f4f4f0", "#8a5cff", "#22202c"])
            D.kotak("rakp_i", (t_, 0.27, rng.uniform(0.28, 0.33)), P(o, x + t_ / 2, -0.06, 0.07 + j * 0.42), c, B("sampul_" + wn, wn, kasar=0.7), pivot="bawah"); x += t_ + 0.006


def drum(o, c=None):
    """set drum sederhana yang ditinggal di panggung."""
    mm = B("drum_merah", "#ff4b3e", kasar=0.4, kilap=0.7); mp = B("putih", "#ffffff", emisi=0.2); ml = B("besi_terang", "#d8dbe2", kasar=0.3); me = B("emas", "#ffcf3f", kasar=0.3)
    D.silinder("drum_bas", 0.42, 0.45, P(o, 0, 0, 0.42), c, mm, seg=24, sumbu="y", pivot="tengah"); D.cakram("drum_kulit", 0.38, 0.38, P(o, 0, -0.23, 0.42), c, mp)
    for s in (-1, 1):
        D.silinder("drum_tom", 0.2, 0.22, P(o, s * 0.3, 0, 0.92), c, mm, seg=18); D.silinder("drum_tom_k", 0.2, 0.012, P(o, s * 0.3, 0, 1.14), c, mp, seg=18)
        D.silinder("drum_tiang", 0.015, 1.35, P(o, s * 0.85, 0.15, 0), c, ml, seg=8); D.silinder("drum_simbal", 0.28, 0.012, P(o, s * 0.85, 0.15, 1.35), c, me, seg=20, rot=(8, 8 * s, 0))
    D.silinder("drum_snare", 0.22, 0.14, P(o, -0.62, -0.25, 0.62), c, ml, seg=18); D.silinder("drum_kursi", 0.18, 0.06, P(o, 0, 0.62, 0.5), c, B("besi_gelap", "#3a3f4a"), seg=14); D.silinder("drum_kursi_t", 0.03, 0.5, P(o, 0, 0.62, 0), c, ml, seg=8)


# ================================================================== detail jalan (tulisan dan marka: tiap adegan luar perlu ini)
def papan_iklan(o, teks="CAR WASH", warna="#2c6bff", teks2=None, z=3.3, c=None):
    """papan iklan di tiang, muka ke -Y. teks2 = baris kecil kuning di bawahnya (tempat lelucon)."""
    x, y = o[0], o[1]; z0 = o[2] if len(o) > 2 else 0.16
    D.silinder("papan_t", 0.07, z + 0.5, (x, y, z0), c, B("tiang_lampu", "#2c3350"), seg=8)
    D.kotak("papan", (2.5, 0.12, 1.15), (x, y, z + 0.6), c, B("papan_" + warna, warna, kasar=0.5), bulat=0.07, seg=2)
    D.kotak("papan_lis", (2.6, 0.1, 1.25), (x, y + 0.03, z + 0.6), c, B("kusen", "#ffffff", kasar=0.6), bulat=0.08, seg=2)
    D.teks("papan_x", teks, 0.4 if teks2 else 0.5, (x, y - 0.07, z + (0.8 if teks2 else 0.6)), c, B("putih", "#ffffff", emisi=0.4), tebal=0.012)
    if teks2: D.teks("papan_x2", teks2, 0.26, (x, y - 0.07, z + 0.33), c, B("kuning_teks", "#ffe24a", emisi=0.5), tebal=0.012)


def zebra(o, n=7, c=None):
    """zebra cross melintang jalan yang membujur sumbu Y, berpusat di o."""
    mz = B("zebra", "#f4f4f0", kasar=0.8)
    for i in range(n): D.kotak("zebra", (0.55, 2.2, 0.012), (o[0] - (n - 1) / 2 + i * 1.0, o[1], 0.066), c, mz)


def panah_jalan(o, maju=True, c=None):
    """panah marka di lajur (maju=True menunjuk +Y)."""
    mz = B("zebra", "#f4f4f0", kasar=0.8)
    D.kotak("panah_b", (0.16, 1.5, 0.012), (o[0], o[1], 0.066), c, mz); D.kotak("panah_k", (0.7, 0.7, 0.012), (o[0], o[1] + (1.0 if maju else -1.0), 0.066), c, mz, rot=(0, 0, 45))


def lampu_lalin(o, c=None, merah=True):
    """lampu lalu lintas, lampu menghadap -Y."""
    x, y = o[0], o[1]; z0 = o[2] if len(o) > 2 else 0.16
    D.silinder("lalin_t", 0.08, 4.2, (x, y, z0), c, B("tiang_lampu", "#2c3350"), seg=8); D.kotak("lalin", (0.42, 0.3, 1.2), (x, y, 4.4), c, B("lalin", "#22242c", kasar=0.5), bulat=0.06, seg=2, pivot="bawah")
    for k, wn in enumerate(("#ff3b30", "#ffcc00", "#34c759")): D.bola("lalin_l", 0.13, (x, y - 0.16, 5.38 - k * 0.36), c, D.nyala("lalin_" + wn, wn, 2.4 if (k == 0) == merah and k != 1 else 0.35))


def meter_parkir(o, c=None, warna="#3d8bff"):
    z0 = o[2] if len(o) > 2 else 0.16
    D.kotak("parkir_meter_t", (0.07, 0.07, 1.0), (o[0], o[1], z0), c, B("besi_terang", "#d8dbe2", kasar=0.3), pivot="bawah"); D.kotak("parkir_meter", (0.2, 0.14, 0.3), (o[0], o[1], z0 + 1.0), c, B("meter", warna, kasar=0.4), bulat=0.05, seg=2, pivot="bawah")


def pom_bensin(o, c=None, nama="GAS", status="EMPTY", sisi=-1):
    """pom bensin kecil: kanopi merah di empat tiang, dua pompa, papan nama tinggi di tepi jalan. sisi=-1: jalan ada di arah -X dari pom."""
    mp = B("kusen", "#ffffff", kasar=0.6); mg = B("besi_gelap", "#3a3f4a")
    D.kotak("pom_lantai", (9, 9, 0.14), P(o, 0, 0, 0.07), c, B("pom_lantai", "#cfd3da", kasar=0.8, pola="ubin", pola_warna="#aeb4c2", pola_skala=0.4))
    for sx in (-3.6, 3.6):
        for sy in (-3.4, 3.4): D.silinder("pom_tiang", 0.14, 4.0, P(o, sx, sy, 0.1), c, mp, seg=10)
    D.kotak("pom_atap", (9.4, 8.6, 0.5), P(o, 0, 0, 4.1), c, B("pom_atap", "#ff4b3e", kasar=0.5), bulat=0.1, seg=2, pivot="bawah"); D.kotak("pom_lis", (9.5, 8.7, 0.14), P(o, 0, 0, 4.1), c, mp)
    for sy in (-1.6, 1.6):
        D.kotak("pompa", (0.7, 0.5, 1.6), P(o, 1.2 * sisi, sy, 0.14), c, B("pompa", "#ffd23f", kasar=0.4, kilap=0.7), bulat=0.06, seg=2, pivot="bawah")
        D.kotak("pompa_layar", (0.03, 0.34, 0.3), P(o, 1.56 * sisi, sy, 1.3), c, D.nyala("pompa_layar", "#ff3b30", 2.2)); D.teks("pompa_t", "0", 0.22, P(o, 1.585 * sisi, sy, 1.3), c, B("putih", "#ffffff", emisi=0.6), tebal=0.006, rot=(90, 0, 90 * sisi))
        D.kotak("pompa_slang", (0.06, 0.06, 0.8), P(o, 1.2 * sisi, sy + 0.3, 0.6), c, mg)
    tx, ty = o[0] + 4.1 * sisi, o[1] - 5.4
    D.silinder("pom_tiang_p", 0.12, 5.6, (tx, ty, 0.16), c, mp, seg=10); D.kotak("pom_papan", (0.3, 2.6, 1.3), (tx, ty, 5.4), c, B("pom_papan", "#2c3350", kasar=0.5), bulat=0.08, seg=2)
    D.teks("pom_gas", nama, 0.62, (tx + 0.16 * sisi, ty, 5.62), c, B("putih", "#ffffff", emisi=0.5), tebal=0.02, rot=(90, 0, 90 * sisi))
    if status: D.teks("pom_habis", status, 0.4, (tx + 0.16 * sisi, ty, 5.0), c, D.nyala("pom_habis", "#ff3b30", 3.0), tebal=0.02, rot=(90, 0, 90 * sisi))
