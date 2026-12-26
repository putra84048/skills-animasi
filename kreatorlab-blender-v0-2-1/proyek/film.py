"""Film contoh gaya HUSH: pola cerita "In this town, everyone's ..., except me" dengan jeda musik (teriakan tiap ketukan).
Cerita: semua warga menatap ponsel, kecuali Kiko yang berlatih jadi DJ di garasi. Waktu shot mengikuti narasi (kt) dan suara/waktu.json.

  blender -b -P film.py -- --stills        still tiap shot (cek dulu sebelum render)      python3 lihat.py -> lembar cek
  python3 render.py                         render penuh + campur suara + rakit MP4
"""
import sys, os, math, random, json
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import bpy
from mathutils import Matrix
from mesin import dasar as D, tokoh as T, lokasi as L
from mesin.film import Film, CAM, ease, pegas, lerp, muat

W, KATA, kt = muat(here); K = W["ketuk"]; JEDA = W["jeda"]; BAG = W["bagian"]
C = json.load(open(os.path.join(here, "cerita.json"), encoding="utf-8"))
D.reset(sampel=8)
F = Film(C["judul"], dur=W["dur"], fps=C.get("fps", 30), sub=C.get("sub", 3))
rng = random.Random(33)
sin, R = math.sin, math.radians
JAUH = (0, -900, -50)
ct = D.koleksi("tokoh")
mkayu = D.bahan("kayu", "#c98a55", kasar=0.6); mput = D.bahan("kusen", "#ffffff", kasar=0.6)


def blok(pusat, fn, coll=None):
    lama = set(o.name for o in bpy.data.objects); hasil = fn()
    e = D.kosong("blok", pusat, coll=coll)
    for o in bpy.data.objects:
        if o.name not in lama and o.parent is None and o is not e:
            o.parent = e; o.matrix_parent_inverse = Matrix.Translation([-c for c in pusat])
    e["x0"], e["y0"], e["z0"] = pusat
    return e, hasil


def sk(o, s): o.scale = (s, s, s)
def ketuk(t): return (t - W.get("geser", 0.0)) / K                                   # posisi dalam ketukan musik (bilangan bulat = tepat di ketukan)
def denyut(t, tajam=6.0): return math.exp(-(ketuk(t) % 1.0) * tajam)      # 1 tepat di ketukan lalu meluruh


# ================================================================== RUANG SOFA (tiga ruang kecil: warna dinding + sofa berbeda)
def ruang_sofa(o, dinding, bawah, sofa, c):
    L.ruang(o, 5.6, 4.6, 3.0, dinding, bawah, "#d9a066", c, lampu=55)
    L.sofa(L.P(o, 0, 1.3, 0), c, sofa)
    D.kotak("karpet", (3.6, 2.2, 0.02), L.P(o, 0, -0.1, 0.01), c, D.bahan("karpet_" + bawah, bawah, kasar=0.95, pola="ubin", pola_warna=L._gelap(bawah, 0.85), pola_skala=1.3))
    D.kotak("meja_kopi", (1.5, 0.6, 0.06), L.P(o, 0, -0.35, 0.4), c, mkayu, bulat=0.02, seg=2)
    for dx in (-0.65, 0.65):
        for dy in (-0.22, 0.22): D.kotak("meja_kopi_k", (0.07, 0.07, 0.4), L.P(o, dx, -0.35 + dy, 0), c, mkayu, pivot="bawah")
    for i, wn in enumerate(("#ff5a4f", "#ffd23f")): D.silinder("gelas", 0.05, 0.13, L.P(o, -0.45 + i * 0.16, -0.3, 0.43), c, D.bahan("gelas_" + wn, wn, kasar=0.3), seg=14)
    D.kotak("kotak_cemilan", (0.3, 0.2, 0.2), L.P(o, 0.35, -0.38, 0.43), c, D.bahan("cemilan", "#ffb52e", kasar=0.6), bulat=0.03, seg=2, pivot="bawah")
    L.pigura(L.P(o, -1.5, 2.27, 1.95), c, "#ffd23f", 0.6, 0.75); L.pigura(L.P(o, -0.7, 2.27, 2.05), c, "#3d8bff", 0.45, 0.55); L.jendela_dalam(L.P(o, 1.4, 2.27, 1.85), c, 1.5, 1.1)
    L.tanaman(L.P(o, 2.35, 1.6, 0), c); D.kotak("lampu_s_t", (0.05, 0.05, 1.5), L.P(o, -2.3, 1.7, 0), c, D.bahan("besi_gelap", "#3a3f4a"), pivot="bawah")
    D.silinder("lampu_s", 0.26, 0.34, L.P(o, -2.3, 1.7, 1.5), c, D.bahan("kap_lampu", "#fff1c9", emisi=0.9), seg=16, r2=0.16)


cr = D.koleksi("ruang")
R1 = (900, 0, 0); R2 = (1200, 0, 0); R3 = (1500, 0, 0)
ruang_sofa(R1, "#b9a3ee", "#7a5cff", "#ff5a4f", cr)
ruang_sofa(R2, "#9bd592", "#3f9a56", "#ff8a3c", cr)
ruang_sofa(R3, "#f7bcd2", "#e0709d", "#9a6be0", cr)

# ================================================================== TOKO ROTI (dalam)
BK = (1800, 0, 0)
L.ruang(BK, 6.0, 4.6, 3.0, "#f3e2bd", "#e2b77a", "#e9dcc6", cr, lampu=55)
L.rak_roti(L.P(BK, -1.3, 2.3, 0), cr, 2.4); L.rak_roti(L.P(BK, 1.5, 2.3, 0), cr, 2.4)
D.kotak("etalase", (3.2, 0.7, 0.95), L.P(BK, -0.2, -0.2, 0), cr, D.bahan("etalase", "#fff7e6", kasar=0.6), bulat=0.03, seg=2, pivot="bawah")
D.kotak("etalase_k", (3.0, 0.05, 0.5), L.P(BK, -0.2, -0.56, 0.3), cr, D.jendela("kaca_etalase"), pivot="bawah")
for i in range(7): D.kotak("roti_etalase", (0.24, 0.3, 0.15), L.P(BK, -1.35 + i * 0.38, -0.2, 1.0), cr, D.bahan("roti", "#e9a85c", kasar=0.8), bulat=0.07, seg=3)
L.spanduk(L.P(BK, 0.1, 2.27, 2.65), "FRESH BREAD", 2.6, 0.42, "#b0563a", cr, "#fff1c9")

# ================================================================== GARASI (studio latihan Kiko)
G = (600, 0, 0); gx = G[0]; cg = D.koleksi("garasi")
L.ruang(G, 7.4, 6.0, 3.2, "#cfd3da", "#ff9d2e", "#b9bec8", cg, lampu=75)
DEK_G = L.meja_dj(L.P(G, 0, 0.5, 0), cg)
KON_G = L.pengeras(L.P(G, -2.5, 2.2, 0), cg, 1.7, 0.9) + L.pengeras(L.P(G, 2.5, 2.2, 0), cg, 1.7, 0.9)
L.rak_piringan(L.P(G, -0.1, 2.8, 0), cg, 2.6, 3, seed=4)
for i, (x, z, wn) in enumerate(((-2.9, 2.35, "#ff4fd8"), (-1.9, 2.5, "#35e0ff"), (1.9, 2.5, "#ffe24a"), (2.9, 2.35, "#7dff6a"))):
    L.pigura(L.P(G, x * 0.62, 2.97, z), cg, wn, 0.5, 0.62)
D.teks("neon_mix", "MIX", 0.5, L.P(G, 0, 2.94, 1.95), cg, D.nyala("neon_#ff4fd8", "#ff4fd8", 4.0), tebal=0.03)
D.kotak("pintu_garasi", (0.06, 3.4, 2.5), L.P(G, 3.68, -0.6, 0), cg, D.bahan("pintu_garasi", "#e9edf2", kasar=0.5, pola="garis", pola_warna="#c3c9d2", pola_skala=3.0), pivot="bawah")
D.kotak("karpet_g", (3.2, 2.2, 0.02), L.P(G, 0, 0.7, 0.01), cg, D.bahan("karpet_g", "#3a3f6a", kasar=0.95, pola="ubin", pola_warna="#55598a", pola_skala=1.2))
for i, (x, y, s_, wn) in enumerate(((-3.1, 0.2, 0.55, "#c98a55"), (-3.05, 0.25, 0.4, "#d9a066"), (3.0, 1.2, 0.5, "#c98a55"))):
    D.kotak("kardus", (s_ * 1.2, s_, s_), L.P(G, x, y, 0 if i != 1 else 0.55), cg, D.bahan("kardus_" + wn, wn, kasar=0.9), bulat=0.02, seg=1, pivot="bawah", rot=(0, 0, 8 * i))
PIRINGAN_TUMPUK = [D.silinder("tumpuk", 0.2, 0.012, L.P(G, 1.25, 0.35, 0.02 + i * 0.013), cg, D.bahan("piringan", "#15141c", kasar=0.3, kilap=0.9), seg=20) for i in range(14)]
L.tanaman(L.P(G, -3.2, 2.6, 0), cg)

# ================================================================== ALUN-ALUN + PANGGUNG (siang: kosong; malam: pesta kota)
P = (300, 0, 0); px = P[0]; cp = D.koleksi("alun")
L.tanah(P, (520, 520), "#5fcf5a", cp)
D.kotak("alun", (34, 30, 0.1), L.P(P, 0, 2, 0.05), cp, D.bahan("trotoar", "#d9d4c8", kasar=0.85, pola="ubin", pola_warna="#b4aea2", pola_skala=0.36), bulat=0.03, seg=2)
PG = L.panggung(L.P(P, 0, 9, 0.1), cp)
dek_p, DEK_P = blok(L.P(P, 0, 7.55, 0.9), lambda: L.meja_dj(L.P(P, 0, 7.55, 0.9), cp), cp)
KON_P = L.pengeras(L.P(P, -4.1, 7.45, 0.9), cp, 1.8, 0.95) + L.pengeras(L.P(P, 4.1, 7.45, 0.9), cp, 1.8, 0.95)
drum_p, _ = blok(L.P(P, 1.4, 9.4, 0.9), lambda: L.drum(L.P(P, 1.4, 9.4, 0.9), cp), cp)
D.silinder("mik_t", 0.02, 1.4, L.P(P, -1.6, 8.2, 0.9), cp, D.bahan("besi_terang", "#d8dbe2", kasar=0.3), seg=8); D.bola("mik", 0.06, L.P(P, -1.6, 8.2, 2.34), cp, D.bahan("besi_gelap", "#3a3f4a"))
for i, (x, y, w_, h_, wn) in enumerate(((-21, 4, 8, 11, "#cfe4ff"), (21, 6, 8, 13, "#ffd9a8"), (-13, 22, 8, 12, "#ffc9d6"), (13, 23, 9, 10, "#d8f3c9"), (0, 26, 9, 15, "#cfe4ff"), (-24, -8, 7, 9, "#ffd9a8"), (24, -7, 7, 10, "#ffc9d6"))):
    L.gedung(L.P(P, x, y, 0), w_, 6, h_, wn, cp, seed=i + 20)
WR = [("#fff3df", "#ff7a59", "#3d8bff"), ("#d9f1ff", "#3d6fd9", "#ff9d2e"), ("#ffe1ec", "#8a5cff", "#4cc66d"), ("#fff7c9", "#2fb8b0", "#ff5a4f")]
for i, (x, y, yaw) in enumerate(((-15.5, -2, 90), (15.5, -3, -90), (-15.5, 8, 90), (15.5, 9, -90))):
    w = WR[i]; L.rumah(L.P(P, x, y, 0), w=5.2, d=4.6, h=3.0, warna=w[0], atap=w[1], pintu=w[2], yaw=yaw, c=cp, lantai2=i % 2 == 0)
for x, y in ((-10, 13), (10, 13), (-12, -6), (12, -6), (-9, 3), (9.5, 2)): L.pohon(L.P(P, x, y, 0), h=rng.uniform(3, 4), c=cp, seed=int(x + y))
for x in (-7.5, 7.5):
    for y in (-5.5, 5.5): L.lampu_jalan(L.P(P, x, y, 0.1), c=cp, watt=420)
    D.silinder("tiang_tali", 0.06, 5.2, L.P(P, x, -7, 0.1), cp, D.bahan("tiang_lampu", "#2c3350"), seg=8)
for a, b in (((-7.5, -7, 5.2), (-4.7, 6.9, 6.2)), ((7.5, -7, 5.2), (4.7, 6.9, 6.2)), ((-7.5, -7, 5.2), (7.5, -7, 5.2)), ((-7.5, -7, 5.2), (4.7, 6.9, 6.2)), ((7.5, -7, 5.2), (-4.7, 6.9, 6.2))):
    L.tali_lampu(L.P(P, *a), L.P(P, *b), n=13, kendur=1.0, c=cp)
L.bendera(L.P(P, -7.5, -7, 4.4), L.P(P, 7.5, -7, 4.4), 15, 0.7, cp)
for x in (-6.2, 6.2): L.bangku(L.P(P, x, -3.0, 0.1), cp, "y"); L.pot(L.P(P, x, -1.2, 0.1), cp, "#ff5a4f", 0.28); L.tong_sampah(L.P(P, x, 0.6, 0.1), cp)
L.balon(L.P(P, -5.6, 6.3, 0.1), 3, cp, seed=2); L.balon(L.P(P, 5.6, 6.3, 0.1), 3, cp, seed=5)
L.meja_pesta(L.P(P, -9.5, 1.5, 0.1), cp)
L.bukit(P, c=cp, seed=4); L.awan(P, n=8, tinggi=26, jarak=42, c=cp, seed=6)
rk = random.Random(7)          # acak sendiri untuk kota, supaya tokoh figuran tidak ikut berubah
# kota di sekeliling alun-alun (terlihat dari shot drone pembuka)
L.jalan(L.P(P, 0, -15.5, 0), panjang=150, lebar=5.0, arah="x", c=cp); L.jalan(L.P(P, -31, 8, 0), panjang=110, lebar=5.0, arah="y", c=cp); L.jalan(L.P(P, 31, 8, 0), panjang=110, lebar=5.0, arah="y", c=cp)
for i in range(12):
    w = WR[i % 4]; x = -44 + i * 8
    L.rumah(L.P(P, x, -23.5, 0), w=5.2, d=4.6, h=3.0, warna=w[0], atap=w[1], pintu=w[2], yaw=180, c=cp, lantai2=i % 3 == 0)
    L.pohon(L.P(P, x + 4, -20.5, 0), h=rk.uniform(2.8, 3.8), warna=["#3fae4a", "#58c456", "#2f9e44"][i % 3], c=cp, seed=i)
    w = WR[(i + 2) % 4]; L.rumah(L.P(P, x + 2, -33, 0), w=5.2, d=4.6, h=3.0, warna=w[0], atap=w[1], pintu=w[2], yaw=0, c=cp, lantai2=i % 3 == 1)
for i in range(9):
    for s_ in (-1, 1):
        w = WR[(i + (s_ > 0)) % 4]; y = -6 + i * 8
        L.rumah(L.P(P, s_ * 38.5, y, 0), w=5.2, d=4.6, h=3.0, warna=w[0], atap=w[1], pintu=w[2], yaw=90 * s_, c=cp, lantai2=i % 2 == 0)
        if i % 2: L.pohon(L.P(P, s_ * 35, y + 4, 0), c=cp, seed=i * 2 + s_)
for i, (x, y, h_, wn) in enumerate(((-30, 34, 14, "#ffd9a8"), (-10, 40, 18, "#cfe4ff"), (12, 38, 13, "#ffc9d6"), (30, 36, 16, "#d8f3c9"), (-48, 20, 12, "#cfe4ff"), (48, 22, 15, "#ffd9a8"), (-50, -8, 10, "#ffc9d6"), (50, -10, 12, "#d8f3c9"))):
    L.gedung(L.P(P, x, y, 0), 8, 7, h_, wn, cp, seed=40 + i, orang=False)
for i in range(7): D.kotak("mobil_jauh", (3.4, 1.7, 1.2), L.P(P, -40 + i * 13, -14.3 if i % 2 else -16.7, 0.2), cp, D.bahan("mobil_" + ["#ff4b3e", "#3d8bff", "#ffd23f", "#4cc66d"][i % 4], ["#ff4b3e", "#3d8bff", "#ffd23f", "#4cc66d"][i % 4], kasar=0.35, kilap=0.8), bulat=0.3, seg=3, pivot="bawah")
L.jalan(L.P(P, 0, -41, 0), panjang=150, lebar=5.0, arah="x", c=cp)
for i in range(13):
    for j, (y, yaw) in enumerate(((-49, 180), (-58.5, 0), (-67, 180))):
        w = WR[(i + j) % 4]; x = -50 + i * 8 + j * 2.5
        L.rumah(L.P(P, x, y, 0), w=5.2, d=4.6, h=3.0, warna=w[0], atap=w[1], pintu=w[2], yaw=yaw, c=cp, lantai2=(i + j) % 3 == 0)
        if (i + j) % 2: L.pohon(L.P(P, x + 4, y + 2.5, 0), h=rk.uniform(2.8, 3.8), warna=["#3fae4a", "#58c456", "#2f9e44"][i % 3], c=cp, seed=i + j * 9)
for i in range(46):
    a_ = rk.uniform(0, math.tau); r_ = rk.uniform(58, 95); x, y = math.cos(a_) * r_, math.sin(a_) * r_ * 0.9
    if y > -72 and abs(x) < 56 and y < 30: continue
    L.pohon(L.P(P, x, y, 0), h=rk.uniform(3.5, 5.5), warna=["#3fae4a", "#58c456", "#2f9e44"][i % 3], c=cp, seed=100 + i)
cb = D.koleksi("bintang"); L.bintang(P, c=cb)
asap = [D.bola("asap", 0.09, (0, 0, 0), ct, D.bahan("asap", "#8f8f9a", kasar=1.0), kasar=True) for i in range(8)]
for o in asap: o.visible_shadow = False
konfeti = []
for i in range(46):
    wn = ["#ff4fd8", "#35e0ff", "#ffe24a", "#7dff6a", "#ffffff"][i % 5]
    o = D.kotak("konfeti", (0.07, 0.012, 0.11), (0, 0, 0), ct, D.bahan("konfeti_" + wn, wn, kasar=0.5, emisi=0.6)); o.visible_shadow = False
    o["x"], o["y"], o["f"], o["v"] = rng.uniform(-6, 6), rng.uniform(-1.5, 7.5), rng.uniform(0, 6), rng.uniform(0.8, 1.5); konfeti.append(o)

# ================================================================== TOKOH
def headphone(tk, warna="#f4f4f0", nyala_="#35e0ff"):
    k = tk.kepala; m = D.bahan("hp_" + warna, warna, kasar=0.4, kilap=0.7)
    D.kotak("hp_pita", (0.58, 0.075, 0.035), (0, 0.02, 0.468), ct, m, bulat=0.015, seg=2, induk=k)
    for sx in (-1, 1):
        D.kotak("hp_sisi", (0.035, 0.075, 0.25), (0.275 * sx, 0.02, 0.355), ct, m, bulat=0.012, seg=2, induk=k)
        D.kotak("hp_mangkuk", (0.095, 0.21, 0.23), (0.262 * sx, 0.02, 0.2), ct, D.bahan("hp_gelap", "#22202c", kasar=0.5), bulat=0.035, seg=3, induk=k)
        D.kotak("hp_cincin", (0.02, 0.13, 0.15), (0.315 * sx, 0.02, 0.2), ct, D.nyala("hp_nyala", nyala_, 3.0), bulat=0.02, seg=2, induk=k)


PONSEL = {}


def ponsel(tk, warna="#22202c"):
    e = D.kosong("ponsel", coll=ct)
    D.kotak("ponsel_b", (0.15, 0.024, 0.27), (0, 0, 0), ct, D.bahan("ponsel_" + warna, warna, kasar=0.3, kilap=0.8), bulat=0.01, seg=2, induk=e)
    D.kotak("ponsel_l", (0.13, 0.004, 0.245), (0, -0.013, 0), ct, D.nyala("layar_ponsel", "#cfeaff", 2.4), induk=e).visible_shadow = False
    D.kotak("ponsel_k", (0.04, 0.006, 0.04), (0.04, 0.013, 0.09), ct, D.bahan("besi_gelap", "#3a3f4a"), bulat=0.008, seg=1, induk=e)
    tk.pegang(e, "R", loc=(0.2, -0.03, -0.03), rot=(-50, 0, 0)); PONSEL[tk.nama] = e
    return e


kiko = T.Tokoh("kiko", kulit="#e9b98a", baju="#ffc42e", celana="#34466e", rambut="#2a1d17", gaya_rambut="topi", topi="#e0362c", busana="hoodie", aksen="#ffffff", sepatu="#ffffff", celana_pola="jeans", coll=ct)
headphone(kiko)
roti = T.Tokoh("tukang_roti", kumis=True, hidung="#f2a57e", kulit="#e8b888", baju="#f4f4f0", celana="#3a3f4a", rambut="#2a1d17", gaya_rambut="tipis", busana="kemeja", aksen="#e8e8e8", sepatu="#2a1d17", coll=ct)
D.kotak("celemek", (0.44, 0.02, 0.5), (0, -0.146, 0.22), ct, D.bahan("celemek", "#ff6f6f", kasar=0.8), bulat=0.008, seg=1, induk=roti.pinggul)
D.kotak("topi_koki_b", (0.42, 0.40, 0.10), (0, 0, 0.44), ct, mput, bulat=0.02, seg=2, induk=roti.kepala); D.kotak("topi_koki", (0.50, 0.46, 0.22), (0, 0, 0.60), ct, mput, bulat=0.09, seg=3, induk=roti.kepala)
pos = T.Tokoh("tukang_pos", kulit="#f3bf8c", baju="#7fa6e0", celana="#34466e", rambut="#1c1c24", gaya_rambut="topi", topi="#2c3a66", busana="kemeja", aksen="#ffffff", sepatu="#2a1d17", coll=ct)
D.kotak("tali_tas", (0.07, 0.014, 0.66), (0, -0.147, 0.28), ct, D.bahan("tas", "#7a4a2a", kasar=0.5), rot=(0, 38, 0), induk=pos.pinggul)
D.kotak("tas_pos", (0.3, 0.12, 0.24), (-0.36, -0.06, 0.05), ct, D.bahan("tas", "#7a4a2a", kasar=0.5), bulat=0.03, seg=2, induk=pos.pinggul)
nenek = T.Tokoh("nenek", kulit="#f6cf9f", baju="#ff9ec0", celana="#8a6bd0", rambut="#f1eee8", gaya_rambut="bob", busana="kemeja", pola="bunga", pola_warna="#ffffff", aksen="#ffffff", kacamata="#22202c", sepatu="#f4f4f0", celana_pola="rajut", skala=0.94, coll=ct)
D.kotak("sanggul", (0.2, 0.2, 0.15), (0, 0.06, 0.5), ct, D.bahan("nenek_rambut", "#f1eee8", kasar=0.55), bulat=0.06, seg=3, induk=nenek.kepala)
teman = T.Tokoh("teman", kulit="#f9d2a8", baju="#ff5a4f", celana="#3a3f4a", rambut="#3b2a20", gaya_rambut="kupluk", topi="#3d8bff", busana="hoodie", aksen="#ffffff", sepatu="#ffffff", bintik=True, coll=ct)
warga = []
for i in range(13):
    g = T.acak(f"warga{i}", rng, coll=ct); g.fase = rng.random(); warga.append(g)
BERPONSEL = [roti, pos, nenek, teman] + warga
for g in BERPONSEL: ponsel(g, rng.choice(["#f4f4f0", "#ff5a4f", "#3d8bff", "#ffd23f", "#4cc66d"]))
terbang = D.kosong("ponsel_terbang", coll=ct)
D.kotak("ponsel_b", (0.115, 0.02, 0.21), (0, 0, 0), ct, D.bahan("ponsel_#ff5a4f", "#ff5a4f", kasar=0.3, kilap=0.8), bulat=0.008, seg=2, induk=terbang); D.kotak("ponsel_l", (0.098, 0.004, 0.185), (0, -0.011, 0), ct, D.nyala("layar_ponsel", "#cfeaff", 2.4), induk=terbang)
colok = D.kotak("colokan", (0.07, 0.07, 0.1), (0, 0, 0), ct, D.bahan("colokan", "#ffe24a", kasar=0.4), bulat=0.015, seg=2)
D.kotak("colokan_k", (0.03, 0.03, 0.5), (0, 0, 0.3), ct, D.bahan("kabel", "#1c1c24"), induk=colok)
SEMUA = [kiko, roti, pos, nenek, teman] + warga
MENATAP = dict(lenganR=(52, -20), sikuR=38, lenganL=(52, -20), sikuL=38, kepala=(13, 0, 0))
KURSI = dict(kakiL=88, kakiR=88, lututL=88, lututR=88)


def singkir(*kec):
    for g in SEMUA:
        if g not in kec: g.root.location = JAUH
    for g in BERPONSEL: sk(PONSEL[g.nama], 1); PONSEL[g.nama].rotation_euler = (R(-50), 0, 0)
    KON_P[0].rotation_euler = (0, 0, 0)
    for o in asap + konfeti + [terbang, colok]: o.location = JAUH
    cb.hide_render = True


def duduk(g, o, x, t, wajah="marah", extra=None, bicara=False):
    """duduk di sofa ruang `o` sambil menatap ponsel."""
    g.taruh(o[0] + x, 1.0, 0); g.wajah(wajah); g.hidup(t, bicara=bicara)
    p = dict(MENATAP | KURSI); p.update(extra or {}); p = T.campur(p, p, 0)
    p["z"] = (0.54 - 0.42 * g.s) / g.s; p["kepala"] = (p["kepala"][0] + 1.5 * sin(t * 1.3 + x), p["kepala"][1], p["kepala"][2])
    g.pose(p)


def berdiri_ponsel(g, x, y, yaw, t, wajah="marah", z0=0.0):
    g.taruh(x, y, yaw); g.wajah(wajah); g.hidup(t)
    p = T.campur(MENATAP, MENATAP, 0); p["z"] = z0 / g.s; p["kepala"] = (13 + 1.5 * sin(t * 1.3 + x), 0, 0); g.pose(p)


def dj(g, x, y, t, z0=0.0, kuat=1.0, wajah="marah", teriak=False):
    """Kiko di belakang meja DJ: tangan di piringan, menggaruk bergantian tiap ketukan, kepala mengangguk."""
    b = ketuk(t); a = 14 * sin(b * math.pi) * kuat; ang = 9 * denyut(t, 4) * kuat
    g.taruh(x, y, 0); g.wajah(wajah, mulut="o" if teriak else None); g.hidup(t, kedip=not teriak)
    g.pose(dict(lenganL=(52 + a, 7), lenganR=(52 - a, 7), sikuL=24 - a * 0.5, sikuR=24 + a * 0.5, kepala=(6 + ang, 5 * sin(b * math.pi / 2) * kuat, 0), badan=(7 + 2 * denyut(t) * kuat, 5 * sin(b * math.pi / 2) * kuat), z=z0 / g.s))


def dek_hidup(dek, t, kuat=1.0):
    b = ketuk(t)
    dek["piring"][0].rotation_euler.z = t * 3.4 + 0.5 * sin(b * math.pi) * kuat; dek["piring"][1].rotation_euler.z = -t * 3.4 + 0.5 * sin(b * math.pi) * kuat
    for i, o in enumerate(dek["bar"]): o.scale.z = 0.12 + kuat * (0.25 + 0.63 * abs(sin(b * math.pi + i * 1.9)) * (0.5 + 0.5 * denyut(t, 3)))
    for i, o in enumerate(dek["pad"]): o.scale = (1, 1, 1 + 2.0 * kuat * (int(b * 2 + i * 3) % 8 == i))


def konus(kon, t, kuat=1.0):
    for i, e in enumerate(kon): sk(e, 1 + 0.16 * denyut(t, 5) * kuat)


def teriak(t):
    """True selama 0,22 detik sejak tiap teriakan 'huss' (daftar waktunya dari susun.py)."""
    return any(0 <= t - x + 0.02 < 0.24 for x in W["teriak"])


def pesta(t, hidup=1.0, sorot=True):
    """lampu, laser, sorot, dan batang LED panggung. hidup 0 = pesta mati (sebelum Kiko main)."""
    b = ketuk(t)
    for i, o in enumerate(PG["bar"]): o.scale.z = 0.04 + hidup * (0.2 + 0.76 * abs(sin(b * math.pi * 0.5 + i * 2.3)) * (0.45 + 0.55 * denyut(t, 3)))
    for i, e in enumerate(PG["sorot"]):
        sk(e, 1.0 if hidup > 0.5 and sorot else 0.001); e.rotation_euler = (R(-34 + 14 * sin(b * 0.8 + i)), R(26 * sin(b * 0.6 + i * 1.4)), 0)
    for i, e in enumerate(PG["laser"]):
        sk(e, 1.0 if hidup > 0.5 else 0.001); s = 1 if i % 2 else -1
        e.rotation_euler = (R(10 + 5 * (i // 2) + 9 * sin(b * 1.1 + i)), 0, R(s * (8 + 9 * (i // 2)) * (0.5 + 0.5 * sin(b * 0.7 + i * 0.6)) - s * 30 + s * 12 * (i // 2)))
    for i, l in enumerate(PG["lampu"]):
        l.data.energy = l["watt"] * (0.10 if hidup < 0.5 else (0.75 + 0.5 * denyut(t, 3))) if i < 3 else l["watt"] * (0.35 + 0.65 * hidup)
    konus(KON_P, t, hidup); dek_hidup(DEK_P, t, hidup)
    for o in konfeti:
        if hidup > 0.5:
            u = (t * 0.35 * o["v"] + o["f"]) % 1.0
            o.location = (px + o["x"] + 0.4 * sin(t * 2 + o["f"]), o["y"], 6.5 - 6.2 * u); o.rotation_euler = (t * 5 * o["v"], t * 3, o["f"] * 9)


# kerumunan pesta: menghadap panggung (+Y)
TMP = [(-3.4, 4.3), (-0.7, 4.6), (1.2, 4.4), (3.5, 4.2), (-4.6, 2.6), (-2.3, 2.7), (2.6, 2.5), (4.7, 2.8), (-3.5, 0.9), (-1.1, 1.1), (1.0, 0.8), (3.4, 1.0), (0.1, 2.6)]
INTI = {"tukang_roti": (-1.9, 4.5), "tukang_pos": (0.2, 4.9), "nenek": (2.2, 4.6)}


def kerumunan(t, mode):
    """mode 'ponsel' = semua menunduk ke ponsel; 'joget' = melompat mengikuti ketukan."""
    for i, g in enumerate(warga + [roti, pos, nenek]):
        x, y = INTI[g.nama] if g.nama in INTI else TMP[i]
        if mode == "ponsel": berdiri_ponsel(g, px + x, y, 180 + 8 * sin(i * 2.1), t, "marah" if i % 3 else "netral", 0.1)
        else:
            g.taruh(px + x, y, 180 + 14 * sin(ketuk(t) * math.pi / 2 + i)); g.wajah("tawa" if i % 3 else "senang"); g.hidup(t)
            p = g.lompat(t + (0.5 * K if i % 2 else 0), tempo=1 / K, tinggi=0.2, dasar=T.POSE["hore"] if i % 3 else T.POSE["hore1"]); p["z"] += 0.1 / g.s; g.pose(p)


# ================================================================== SHOT
def s01(t, lt, F):      # "In this town, everyone's staring at their phone,"
    singkir(teman, warga[0], warga[1])
    duduk(teman, R1, 0.0, t); duduk(warga[0], R1, -0.82, t); duduk(warga[1], R1, 0.82, t, "netral")


def s02(t, lt, F):      # "except me."
    singkir(kiko); dek_hidup(DEK_G, t, 0.4)
    kiko.taruh(gx, 1.12, 0); kiko.wajah("marah"); kiko.hidup(t, kedip=False)
    kiko.pose(dict(lenganL=(52, 7), lenganR=(52, 7), sikuL=24, sikuR=24, kepala=(0, 0, 0)))


def s_huss(t, lt, F):   # jeda "HUSS!" di garasi
    singkir(kiko); dek_hidup(DEK_G, t, 1.0); konus(KON_G, t, 1.0)
    dj(kiko, gx, 1.12, t, 0.0, 1.0, "marah", teriak(t))


def s05(t, lt, F):      # "You see, the baker's on his phone."
    singkir(roti); berdiri_ponsel(roti, BK[0] + 0.5, 0.75, 0, t)


def s06(t, lt, F):      # "The mailman's on his phone."
    singkir(pos); duduk(pos, R2, 0.0, t)


def s07(t, lt, F):      # "Grandma is on her phone."
    singkir(nenek); duduk(nenek, R3, 0.0, t)


def s08(t, lt, F):      # "Nobody dances anymore."  alun-alun siang, kosong
    singkir(); pesta(t, 0); [setattr(l.data, 'energy', 0.0) for l in PG['lampu']]; dek_p.location = JAUH; drum_p.location = (drum_p["x0"], drum_p["y0"], drum_p["z0"])


def s10(t, lt, F):      # "Only me, alone in the garage."
    singkir(kiko); dek_hidup(DEK_G, t, 0.6); konus(KON_G, t, 0.5); dj(kiko, gx, 1.12, t, 0.0, 0.6)


def s14(t, lt, F):      # "My friend said, bro, on your phone you can watch a real DJ."
    singkir(teman, warga[0], warga[1])
    duduk(warga[0], R1, -0.82, t); duduk(warga[1], R1, 0.82, t, "netral")
    k = ease((lt - 0.2) / 0.25)
    duduk(teman, R1, 0.0, t, "tawa" if lt > 0.6 else "senyum", dict(lenganL=(52 + 40 * k, -20 + 24 * k), sikuL=38 - 30 * k, kepala=(13 - 17 * k, 0, 6 * sin(lt * 5))), bicara=0.3 < lt < 2.5)


def s15(t, lt, F):      # "I said,"
    singkir(kiko); dek_hidup(DEK_G, t, 0.3)
    kiko.taruh(gx, 1.12, 0); kiko.wajah("sinis"); kiko.hidup(t, bicara=lt > 0.1, kedip=False)
    kiko.pose(dict(lenganL=(52, 7), lenganR=(52, 7), sikuL=24, sikuR=24, kepala=(-2, 0, 0)))


def malam_awal(): cb.hide_render = False; dek_p.location = (dek_p["x0"], dek_p["y0"], dek_p["z0"]); drum_p.location = JAUH


def s17(t, lt, F):      # "Then came the town party."
    singkir(*warga, roti, pos, nenek); malam_awal(); pesta(t, 0); kerumunan(t, "ponsel")


def s18(t, lt, F):      # "The speakers broke."
    singkir(); malam_awal(); pesta(t, 0)
    KON_P[0].rotation_euler = (0, R(14 * min(1, lt / 0.2)), 0)
    for i, o in enumerate(asap):
        u = (t * 0.8 + i / 8) % 1.0; o.location = (px - 4.1 + 0.18 * sin(i * 2.2 + t), 7.05, 1.6 + u * 1.5); sk(o, 0.7 + u * 1.9)


def s19(t, lt, F):      # "Nobody even noticed."
    singkir(*warga, roti, pos, nenek); malam_awal(); pesta(t, 0); kerumunan(t, "ponsel")


def s20(t, lt, F):      # "So I plugged in,"
    singkir(kiko); malam_awal(); pesta(t, 0); KON_P[0].rotation_euler = (0, 0, 0)
    k = ease((lt - 0.12) / 0.3)
    kiko.taruh(px + 3.05, 7.0, 90); kiko.wajah("marah"); kiko.hidup(t)
    kiko.pose(dict(lenganR=(30 + 52 * k, 0), sikuR=60 - 52 * k, lenganL=(6, 4), kepala=(4, 0, 0), badan=(8 * k, 0), z=0.9))
    kiko.pegang(colok, "R", loc=(0, 0, -0.1), rot=(180, 0, 0))


def s20b(t, lt, F):     # "and dropped it."
    singkir(kiko); malam_awal(); pesta(t, 0)
    k = ease(lt / 0.3); j = ease((lt - 0.55) / 0.12)
    kiko.taruh(px, 8.17, 0); kiko.wajah("marah"); kiko.hidup(t, kedip=False)
    kiko.pose(dict(lenganR=(52 + 118 * k - 118 * j, 7), sikuR=24 * (1 - k) + 24 * j, lenganL=(52, 7), sikuL=24, kepala=(-6 * k + 14 * j, 0, 0), z=0.9))


def s21(t, lt, F):      # jeda "HUSS!": musik jatuh, panggung menyala
    singkir(kiko); malam_awal(); pesta(t, 1); dj(kiko, px, 8.17, t, 0.9, 1.0, "marah", teriak(t))


def s22(t, lt, F):      # jeda lanjut: kerumunan melompat
    singkir(kiko, *warga, roti, pos, nenek); malam_awal(); pesta(t, 1); dj(kiko, px, 8.17, t, 0.9, 1.0, "marah", teriak(t)); kerumunan(t, "joget")


def lihat_atas(g, t, lt, n):
    """warga mengangkat kepala dari ponsel lalu ikut berjoget."""
    x, y = INTI[g.nama]; k = ease((lt - 0.12) / 0.18)
    g.taruh(px + x, y, 180); g.wajah("marah" if lt < 0.12 else ("kaget" if lt < 0.5 else "tawa")); g.hidup(t, kedip=False)
    p = T.campur(MENATAP, dict(lenganR=(14, 4), sikuR=30, lenganL=(8, 4), sikuL=20, kepala=(-10, 0, 0)), k)
    if lt > 0.5: p = g.lompat(t, tempo=1 / K, tinggi=0.16, dasar=T.POSE["hore1"])
    p["z"] = p["z"] + 0.1 / g.s; g.pose(p)


def s23(t, lt, F):      # "The baker looked up."
    singkir(*warga, roti, pos, nenek); malam_awal(); pesta(t, 1, sorot=False); kerumunan(t, "joget"); lihat_atas(roti, t, lt, 0)


def s24(t, lt, F):      # "The mailman looked up."
    singkir(*warga, roti, pos, nenek); malam_awal(); pesta(t, 1, sorot=False); kerumunan(t, "joget"); lihat_atas(pos, t, lt, 1)


def s25(t, lt, F):      # "Grandma threw her phone."
    singkir(*warga, roti, pos, nenek); malam_awal(); pesta(t, 1, sorot=False); kerumunan(t, "joget")
    x, y = INTI["nenek"]; k = ease((lt - 0.38) / 0.14)
    nenek.taruh(px + x, y, 180); nenek.wajah("marah" if lt < 0.3 else "tawa"); nenek.hidup(t, kedip=False)
    p = T.campur(MENATAP, dict(lenganR=(168, 10), sikuR=0, lenganL=(150, 14), sikuL=0, kepala=(-12, 0, 0)), k)
    if lt > 0.7: p = nenek.lompat(t, tempo=1 / K, tinggi=0.16, dasar=T.POSE["hore"])
    p["z"] = p["z"] + 0.1 / nenek.s; nenek.pose(p)
    if lt > 0.45:
        sk(PONSEL["nenek"], 0.001); u = lt - 0.45
        terbang.location = (px + x - 0.3 - 1.6 * u, y + 0.3 - 0.8 * u, 2.2 + 5.2 * u - 4.2 * u * u); terbang.rotation_euler = (u * 14, u * 9, u * 4)


def s26(t, lt, F):      # "Now in this town, everyone's dancing,"
    singkir(kiko, *warga, roti, pos, nenek); malam_awal(); pesta(t, 1); dj(kiko, px, 8.17, t, 0.9, 0.8); kerumunan(t, "joget"); sk(PONSEL["nenek"], 0.001)


def s27(t, lt, F):      # "except me. I'm working."
    singkir(kiko, *warga, roti, pos, nenek); malam_awal(); pesta(t, 1); kerumunan(t, "joget"); sk(PONSEL["nenek"], 0.001)
    dj(kiko, px, 8.17, t, 0.9, 0.5, "marah" if lt < 0.75 else "sinis")
    if lt > 0.75: kiko.hidup(t, bicara=lt < 1.3, kedip=False)


AWAN = [(o, o.location.x) for o in bpy.data.objects if o.name.startswith("awan")]
burungs = [L.burung(ct, "#3a3f4a" if i % 2 else "#f4f4f0") for i in range(4)]
for b_ in burungs: b_["e"].scale = (2.6, 2.6, 2.6)


def latar(t, s):
    for o, x0 in AWAN: o.location.x = x0 + t * 0.4
    siang = s["nama"] in ("kosong", "band-pergi")
    for i, b_ in enumerate(burungs):
        b_["e"].location = (px - 24 + ((t * 3.2 + i * 5.4) % 48), 20 + i * 2.4, 11 + 1.2 * sin(t * 0.7 + i * 1.3)) if siang else JAUH
        b_["e"].rotation_euler = (0, 0, R(-90)); kep = sin(t * 10 + i * 1.7) * 0.75
        b_["sayap"]["L"].rotation_euler = (0, -kep, 0); b_["sayap"]["R"].rotation_euler = (0, kep, 0)


F.selalu = latar
MALAM = dict(rot=(52, 0, 28), kuat=0.55, warna="#a9b6ff", ufuk="#7a4fd0", puncak="#1b1458", ambien=0.5, malam=1.0, putih=0.1)
J = JEDA; r1, r2, r3, bk = R1[0], R2[0], R3[0], BK[0]
# kamera dekat khas gaya ini: setinggi dada, lensa agak lebar, selalu bergerak pelan
F.shot(0.00, CAM((px - 20, -84, 50), (px, -8, 0), lens=24, p1=(px - 4, -31, 13), t1=(px, 4, 2.5), roll=-4, roll1=1, f=11.0, laju=1.0, goyang=0.0), "siang", s08, "drone")
F.shot(kt("everyone's"), CAM((r1 + 1.0, -1.9, 1.6), (r1, 1.0, 1.2), lens=30, p1=(r1 + 0.4, -1.6, 1.55), roll=-2, roll1=1, f=4.0, hentak=0.10), "ruang", s01, "trio")
F.shot(kt("staring"), CAM((r1 - 0.3, -0.8, 1.38), (r1, 1.0, 1.26), lens=32, p1=(r1 - 0.15, -0.6, 1.36), roll=2, roll1=0, f=2.8, hentak=0.12), "ruang", s01, "trio-dekat")
F.shot(kt("except"), CAM((gx + 0.15, -0.55, 1.3), (gx, 1.12, 1.36), lens=46, p1=(gx + 0.1, -0.2, 1.34), lens1=54, roll=-1, roll1=0, f=2.4, laju=2.0, hentak=0.10), "ruang", s02, "kecuali-aku")
F.shot(J[0][0], CAM((gx + 1.5, -0.55, 1.12), (gx + 0.05, 0.95, 1.2), lens=20, p1=(gx + 1.25, -0.45, 1.18), roll=5, roll1=-2, f=4.0, hentak=0.16, goyang=0.012), "ruang", s_huss, "huss1")
F.shot(J[0][0] + 2 * K, CAM((gx - 1.9, -2.3, 1.5), (gx, 1.0, 1.15), lens=24, p1=(gx - 1.5, -2.0, 1.4), roll=-3, roll1=1, f=4.0, hentak=0.14, goyang=0.012), "ruang", s_huss, "huss1-lebar")
F.shot(BAG[1][0], CAM((bk + 0.9, -1.25, 1.42), (bk + 0.5, 0.75, 1.2), lens=34, p1=(bk + 0.75, -1.05, 1.4), roll=2, roll1=-1, f=2.8, hentak=0.12), "ruang", s05, "roti")
F.shot(kt("the", 2), CAM((r2 - 0.4, -0.8, 1.38), (r2, 1.0, 1.26), lens=32, p1=(r2 - 0.25, -0.6, 1.36), roll=-2, roll1=1, f=2.8, hentak=0.12), "ruang", s06, "pos")
F.shot(kt("grandma"), CAM((r3 + 0.4, -0.8, 1.34), (r3, 1.0, 1.22), lens=32, p1=(r3 + 0.25, -0.6, 1.32), roll=2, roll1=-1, f=2.8, hentak=0.12), "ruang", s07, "nenek")
F.shot(kt("Nobody"), CAM((px + 1.5, -9.5, 1.5), (px, 6, 2.6), lens=20, p1=(px + 0.6, -5.5, 1.7), t1=(px, 7, 2.8), roll=-2, roll1=1, f=8.0, hentak=0.08, goyang=0.008), "siang", s08, "kosong")
F.shot(kt("Even"), CAM((px + 3.6, 2.2, 1.5), (px + 0.9, 9.0, 2.3), lens=24, p1=(px + 2.9, 3.2, 1.7), roll=2, roll1=-1, f=5.6, hentak=0.10), "siang", s08, "band-pergi")
F.shot(kt("Only"), CAM((gx - 2.6, -2.7, 2.1), (gx, 0.9, 1.1), lens=22, p1=(gx - 1.7, -2.5, 1.7), roll=-2, roll1=1, f=4.0, hentak=0.08), "ruang", s10, "garasi")
F.shot(kt("Five"), CAM((gx + 0.6, 1.8, 2.7), (gx, 0.5, 0.9), lens=40, p1=(gx + 0.4, 1.75, 2.6), roll=3, roll1=-1, f=2.8, hentak=0.10), "ruang", s10, "500-mix")
F.shot(J[1][0], CAM((gx - 1.5, -0.55, 1.12), (gx - 0.05, 0.95, 1.2), lens=20, p1=(gx - 1.25, -0.45, 1.18), roll=-5, roll1=2, f=4.0, hentak=0.16, goyang=0.012), "ruang", s_huss, "huss2")
F.shot(J[1][0] + 2 * K, CAM((gx + 0.2, -1.2, 1.3), (gx, 1.12, 1.3), lens=30, p1=(gx + 0.1, -0.5, 1.32), lens1=40, roll=2, roll1=0, f=2.8, hentak=0.16, goyang=0.012), "ruang", s_huss, "huss2-dekat")
F.shot(BAG[2][0], CAM((r1 + 0.45, -0.85, 1.38), (r1, 1.0, 1.28), lens=30, p1=(r1 + 0.25, -0.6, 1.36), roll=-2, roll1=1, f=2.8, hentak=0.12), "ruang", s14, "teman")
F.shot(kt("I"), CAM((gx - 0.15, -0.3, 1.32), (gx, 1.12, 1.36), lens=50, p1=(gx - 0.1, -0.15, 1.34), roll=1, roll1=0, f=2.4, hentak=0.10), "ruang", s15, "kubilang")
F.shot(J[2][0], CAM((gx + 1.5, -0.55, 1.12), (gx + 0.05, 0.95, 1.2), lens=20, p1=(gx + 1.0, -0.6, 1.25), roll=5, roll1=-2, f=4.0, hentak=0.16, goyang=0.012), "ruang", s_huss, "huss3")
F.shot(BAG[3][0], CAM((px + 2.2, -6.1, 3.1), (px, 6, 2.2), lens=20, p1=(px + 1.2, -4.2, 2.5), roll=-2, roll1=1, f=8.0, hentak=0.08, goyang=0.008), MALAM, s17, "pesta")
F.shot(kt("speakers"), CAM((px - 3.2, 5.0, 1.7), (px - 4.1, 7.2, 1.9), lens=30, p1=(px - 3.4, 5.4, 1.8), roll=3, roll1=-1, f=2.8, hentak=0.12), MALAM, s18, "pengeras-rusak")
F.shot(kt("Nobody", 2), CAM((px + 1.6, 6.3, 1.45), (px + 0.2, 4.7, 1.3), lens=30, p1=(px + 1.1, 6.3, 1.45), roll=-2, roll1=1, f=2.8, hentak=0.10), MALAM, s19, "tak-sadar")
F.shot(kt("I", 2), CAM((px + 1.9, 4.6, 2.1), (px + 3.5, 7.1, 2.05), lens=28, p1=(px + 2.2, 4.9, 2.15), roll=2, roll1=-1, f=2.8, hentak=0.12), MALAM, s20, "colok")
F.shot(kt("and"), CAM((px + 1.35, 6.5, 2.05), (px, 8.1, 2.2), lens=24, p1=(px + 1.15, 6.6, 2.1), roll=-3, roll1=1, f=4.0, hentak=0.12), MALAM, s20b, "jatuhkan")
F.shot(J[3][0], CAM((px + 1.55, 6.45, 1.95), (px + 0.05, 8.0, 2.15), lens=19, p1=(px + 1.25, 6.55, 2.05), roll=5, roll1=-2, f=4.0, hentak=0.18, goyang=0.014), MALAM, s21, "huss4")
F.shot(J[3][0] + 2 * K, CAM((px - 2.4, -5.5, 2.2), (px, 7, 3.0), lens=19, p1=(px - 1.4, -3.5, 2.6), roll=-3, roll1=2, f=8.0, hentak=0.14, goyang=0.014), MALAM, s22, "huss4-lebar")
F.shot(BAG[4][0], CAM((px - 1.5, 6.25, 1.5), (px - 1.9, 4.5, 1.42), lens=34, p1=(px - 1.6, 6.05, 1.5), roll=2, roll1=-1, f=2.8, hentak=0.12), MALAM, s23, "roti-lihat")
F.shot(kt("the", 6), CAM((px + 0.6, 6.6, 1.5), (px + 0.2, 4.9, 1.42), lens=34, p1=(px + 0.5, 6.4, 1.5), roll=-2, roll1=1, f=2.8, hentak=0.12), MALAM, s24, "pos-lihat")
F.shot(kt("grandma", 2), CAM((px + 1.7, 6.35, 1.35), (px + 2.2, 4.6, 1.5), lens=30, p1=(px + 1.8, 6.2, 1.4), t1=(px + 2.1, 4.6, 1.8), roll=2, roll1=-2, f=2.8, hentak=0.12), MALAM, s25, "nenek-lempar")
F.shot(kt("Now"), CAM((px + 2.6, -5.0, 3.6), (px, 6, 2.2), lens=20, p1=(px + 0.8, -3.2, 2.4), roll=-2, roll1=2, f=8.0, hentak=0.10, goyang=0.012), MALAM, s26, "semua-joget")
F.shot(kt("except", 2), CAM((px + 0.35, 6.75, 2.15), (px, 8.17, 2.26), lens=44, p1=(px + 0.25, 6.95, 2.2), lens1=52, roll=-1, roll1=0, f=2.4, hentak=0.10), MALAM, s27, "kecuali-aku-2")
F.shot(J[4][0], CAM((px - 1.55, 6.45, 1.95), (px - 0.05, 8.0, 2.15), lens=19, p1=(px - 1.2, 6.55, 2.05), roll=-5, roll1=2, f=4.0, hentak=0.18, goyang=0.014), MALAM, s22, "huss5")
F.shot(J[4][0] + 3 * K, CAM((px + 1.2, -3.0, 1.9), (px, 7, 3.0), lens=19, p1=(px + 1.9, -5.6, 3.2), t1=(px, 7, 2.6), roll=3, roll1=-2, f=8.0, hentak=0.16, goyang=0.014), MALAM, s22, "huss5-lebar")
json.dump([round(s["t0"], 3) for s in F.shots][1:], open(os.path.join(here, "suara", "cut.json"), "w"))
F.jalankan()
