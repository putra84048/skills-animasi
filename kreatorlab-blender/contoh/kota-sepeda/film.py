"""Film gaya HUSH: "In this town, everyone's stuck in their car, except me."
Cerita: seisi kota ke mana-mana naik mobil, kecuali Naya yang bersepeda. Suatu pagi bensin habis; semua ikut naik sepeda panjangnya.

  blender -b -P film.py -- --stills        still tiap shot      python3 lihat.py -> lembar cek
  python3 render.py                         render penuh + campur suara + rakit MP4
"""
import sys, os, math, random, json
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
import bpy
from mathutils import Matrix
from mesin import dasar as D, tokoh as T, lokasi as L, kendaraan as KD
from mesin.film import Film, CAM, ease, pegas, lerp, muat, ikut

W, KATA, kt = muat(here); K = W["ketuk"]; JEDA = W["jeda"]; BAG = W["bagian"]
C = json.load(open(os.path.join(here, "cerita.json"), encoding="utf-8"))
D.reset(sampel=8)
F = Film(C["judul"], dur=W["dur"], fps=C.get("fps", 30), sub=C.get("sub", 3))
rng = random.Random(51); rk = random.Random(9)          # rng = tokoh, rk = dekor
sin, cos, R = math.sin, math.cos, math.radians
JAUH = (0, -900, -50)
ct = D.koleksi("tokoh"); ck = D.koleksi("kota")
mkayu = D.bahan("kayu", "#c98a55", kasar=0.6); mput = D.bahan("kusen", "#ffffff", kasar=0.6); mgelap = D.bahan("besi_gelap", "#3a3f4a"); mbesi = D.bahan("besi_terang", "#d8dbe2", kasar=0.3)


def sk(o, s): o.scale = (s, s, s)
def ketuk(t): return (t - W.get("geser", 0.0)) / K
def denyut(t, tajam=6.0): return math.exp(-(ketuk(t) % 1.0) * tajam)
def teriak(t): return any(0 <= t - x + 0.02 < 0.24 for x in W["teriak"])


def frak(t): return F.frak(t)


# ================================================================== KOTA: jalan utama (sumbu Y) penuh mobil, rumah di dua sisi
A = (0, 0, 0)
L.tanah(A, (520, 520), "#5fcf5a", ck)
L.jalan((0, 40, 0), panjang=176, lebar=7.0, c=ck, trotoar=2.4)
L.jalan((0, 40.5, 0.004), panjang=150, lebar=6.0, arah="x", c=ck, trotoar=1.6)
WR = [("#fff3df", "#ff7a59", "#3d8bff"), ("#d9f1ff", "#3d6fd9", "#ff9d2e"), ("#ffe1ec", "#8a5cff", "#4cc66d"), ("#fff7c9", "#2fb8b0", "#ff5a4f"), ("#e9ffe1", "#ff9d2e", "#7a5cff")]
for i in range(18):
    y = -36 + i * 8.5
    if 34 < y < 47: continue                                   # persimpangan
    for s in (-1, 1):
        w = WR[(i * 2 + (s > 0)) % 5]
        L.rumah((s * 11.2, y, 0), w=5.2, d=4.6, h=3.0, warna=w[0], atap=w[1], pintu=w[2], yaw=-90 * s, c=ck, lantai2=(i + s) % 3 == 0)
        L.pohon((s * 7.6, y + 4.2, 0), h=rk.uniform(2.8, 3.8), warna=rk.choice(["#3fae4a", "#58c456", "#2f9e44"]), c=ck, seed=i * 3 + s)
        L.pagar((s * 8.0, y, 0), 3.4, "y", ck); L.kotak_surat((s * 6.25, y - 1.9, 0.16), ck, w[2])
        L.pot((s * 6.3, y + 0.6, 0.16), ck, ["#ff6fb1", "#ffd23f", "#ff5a4f", "#ffffff"][(i + (s > 0)) % 4])
        if i % 2 == 0: L.tong_sampah((s * 6.3, y + 3.2, 0.16), ck, "#2fb86a" if s > 0 else "#3d8bff")
        if i % 3 == 1: L.bangku((s * 6.35, y + 1.9, 0.16), ck, "y")
        w2 = WR[(i + 2) % 5]; L.rumah((s * 21, y + 3, 0), w=5.2, d=4.6, h=3.0, warna=w2[0], atap=w2[1], pintu=w2[2], yaw=90 * s, c=ck, lantai2=i % 2 == 0)
        if i % 3 == 0: L.gedung((s * 31, y + 2, 0), 8, 7, 9 + (i * 3 + s) % 7, ["#ffd9a8", "#cfe4ff", "#ffc9d6", "#d8f3c9"][(i + (s > 0)) % 4], ck, seed=i * 5 + s, orang=False)
    if i % 2: L.lampu_jalan((5.6 if i % 4 == 1 else -5.6, y + 4, 0.16), c=ck)
for x in (-50, -40, 40, 50):
    for y in (33, 48): L.rumah((x, y, 0), w=5.2, d=4.6, h=3.0, warna=WR[int(abs(x) + y) % 5][0], atap=WR[int(abs(x) + y) % 5][1], pintu="#3d8bff", yaw=0 if y > 40 else 180, c=ck)
for i in range(40):
    a_ = rk.uniform(0, math.tau); r_ = rk.uniform(40, 110); x, y = cos(a_) * r_, 40 + sin(a_) * r_
    if abs(x) < 36 and -42 < y < 125: continue
    L.pohon((x, y, 0), h=rk.uniform(3.5, 5.5), warna=["#3fae4a", "#58c456", "#2f9e44"][i % 3], c=ck, seed=200 + i)
L.bukit((0, 150, 0), c=ck, seed=4); L.awan((0, 40, 0), n=10, tinggi=30, jarak=60, c=ck, seed=6)
for y in (4.0, 21.0, 55.0): L.bendera((-5.8, y, 3.8), (5.8, y, 3.8), 13, 0.6, ck)
L.hidran((6.0, 9.3, 0.16), ck); L.rambu((-6.1, 1.2, 0.16), ck, "#2c6bff", "P"); L.rambu((6.1, 27.5, 0.16), ck, "#ff4b3e", "!")
L.bunga_rumput((-8.5, 12, 0), (2.0, 30), 26, ck, seed=3); L.bunga_rumput((8.5, 12, 0), (2.0, 30), 26, ck, seed=5)
# detail jalan dari kit: papan iklan, zebra cross, panah, lampu lalu lintas, tali lampu (menyala saat senja), meteran parkir
for i, (x, y, tx, wn, t2) in enumerate(((6.9, 3.0, "DRIVE-THRU", "#ff4b3e", "everything"), (-6.9, 14.5, "CAR WASH", "#2c6bff", "open 24 hours"), (6.9, 24.0, "PARKING", "#2fb86a", "always full"), (-6.9, 31.5, "TIRES", "#ff9d2e", "buy 4 get 1"),
                                        (6.9, 49.0, "DRIVE IN", "#8a5cff", "cinema"), (-6.9, 57.0, "CAR SHOP", "#ff5a9d", None), (6.9, 71.0, "TAXI", "#ffb000", "to next door"), (-6.9, -6.0, "NO WALKING", "#2c3350", "just kidding"))):
    L.papan_iklan((x, y), tx, wn, t2, c=ck)
for y in (-1.0, 19.0, 45.5, 66.0): L.zebra((0, y), c=ck)
for y in (8.0, 28.0, 52.0): L.panah_jalan((-1.75, y), maju=False, c=ck); L.panah_jalan((1.75, y), maju=True, c=ck)
L.lampu_lalin((5.4, 36.4), ck); L.lampu_lalin((-5.4, 44.6), ck)
for y in (-8.0, 9.5, 27.0, 49.5, 63.0): L.tali_lampu((-6.6, y, 4.3), (6.6, y, 4.3), n=11, kendur=0.8, c=ck, kuat=2.6, r=0.11)
for i in range(6): L.meter_parkir((3.75 if i % 2 else -3.75, 2.0 + i * 9.0), ck)
# rak sepeda kosong di sekolah
for i in range(5): D.kotak("rak_sepeda", (0.05, 0.6, 0.6), (-9.0 + i * 0.5, 129.5, 0.12), ck, mbesi, pivot="bawah")
D.teks("rak_teks", "BIKES", 0.3, (-8.0, 129.1, 1.0), ck, D.bahan("putih", "#ffffff", emisi=0.4), tebal=0.01)
# sekolah di ujung jalan + lapangan untuk putaran sepeda
D.kotak("lapangan", (26, 20, 0.12), (0, 137, 0.06), ck, D.bahan("lapangan", "#e9a36a", kasar=0.9, pola="ubin", pola_warna="#d8905a", pola_skala=0.3), bulat=0.03, seg=2)
L.toko((0, 152, 0), w=15, d=6, h=4.8, warna="#ff8a5c", nama="SCHOOL", neon="#ffffff", c=ck)
D.kotak("jam_sekolah", (1.5, 0.14, 1.5), (0, 148.9, 7.2), ck, mput, bulat=0.4, seg=3); D.kotak("jam_j", (0.07, 0.04, 0.5), (0, 148.8, 7.42), ck, mgelap); D.kotak("jam_m", (0.42, 0.04, 0.07), (0.2, 148.8, 7.2), ck, mgelap)
D.silinder("pulau", 1.5, 0.3, (0, 136, 0.1), ck, D.bahan("pulau", "#58c456", kasar=0.9), seg=24); L.pohon((0, 136, 0.3), h=3.6, c=ck, seed=77)
for x in (-11, 11): L.pohon((x, 144, 0), c=ck, seed=int(x)); L.bangku((x * 0.8, 129, 0.12), ck)
# pom bensin (kanan jalan)
L.pom_bensin((10.5, 62, 0), ck)

# ================================================================== tiga set kecil untuk daftar warga (mobil diparkir tepat di tujuannya)
SB = (900, 0, 0); SM = (1200, 0, 0); SG = (1500, 0, 0); cs = D.koleksi("set")
for o in (SB, SM, SG): L.tanah(o, (120, 120), "#5fcf5a", cs); L.awan(o, n=5, c=cs, seed=int(o[0])); L.bukit(o, c=cs, seed=int(o[0]) + 1)
D.kotak("trotoar_roti", (22, 9, 0.1), L.P(SB, 0, 2.0, 0.05), cs, D.bahan("trotoar", "#c3bcab", kasar=0.85, pola="ubin", pola_warna="#978f7e", pola_skala=0.36), bulat=0.03, seg=2)
L.toko(L.P(SB, 0, 8.2, 0), w=9, d=5, h=3.4, warna="#ffcf8a", nama="BAKERY", neon="#ffffff", c=cs)
for x in (-7.5, 7.5): L.pohon(L.P(SB, x, 5, 0), c=cs, seed=int(x)); L.gedung(L.P(SB, x * 1.5, 10, 0), 7, 6, 10 + abs(x) % 3, "#cfe4ff" if x < 0 else "#ffc9d6", cs, seed=int(x) + 9)
for x in (-3.4, -2.6, 2.9): L.pot(L.P(SB, x, 5.3, 0.1), cs, "#ffd23f" if x > 0 else "#ff6fb1", 0.24)
L.bangku(L.P(SB, 4.6, 5.2, 0.1), cs); L.tong_sampah(L.P(SB, -4.6, 5.2, 0.1), cs); L.rambu(L.P(SB, -6.0, 1.5, 0.1), cs, "#2c6bff", "P")
D.kotak("meja_roti", (1.5, 0.7, 0.07), L.P(SB, -2.6, 3.9, 0.82), cs, mkayu, bulat=0.02, seg=2)
for dx in (-0.65, 0.65): D.kotak("meja_roti_k", (0.07, 0.6, 0.8), L.P(SB, -2.6 + dx, 3.9, 0.1), cs, mkayu, pivot="bawah")
for i in range(4): D.kotak("roti_pajang", (0.2, 0.34, 0.15), L.P(SB, -3.1 + i * 0.32, 3.9, 0.93), cs, D.bahan("roti", "#e9a85c", kasar=0.8), bulat=0.06, seg=3)
L.jalan(L.P(SM, 0, 1.5, 0), panjang=60, lebar=6.0, arah="x", c=cs, trotoar=2.0)
for i, x in enumerate((-12, -4, 4, 12)):
    w = WR[i]; L.rumah(L.P(SM, x, 10.5, 0), w=5.2, d=4.6, h=3.0, warna=w[0], atap=w[1], pintu=w[2], c=cs, lantai2=i % 2 == 0); L.pohon(L.P(SM, x + 4, 8.5, 0), c=cs, seed=i + 3)
    L.pagar(L.P(SM, x, 7.4, 0), 3.4, "x", cs)
L.kotak_surat(L.P(SM, 1.25, 1.9, 0.0), cs, "#ff5a4f"); L.semak(L.P(SM, -5.5, 6.5, 0), 0.5, c=cs); L.pot(L.P(SM, 3.0, 5.0, 0.16), cs, "#ffd23f")
L.rumah(L.P(SG, 0, 12, 0), w=7, d=5, h=3.2, warna="#fff3df", atap="#ff7a59", pintu="#8a5cff", c=cs)
L.pagar(L.P(SG, -6.5, 4, 0), 9, "y", cs); L.pagar(L.P(SG, 6.5, 4, 0), 9, "y", cs)
L.pohon(L.P(SG, -5, 8, 0), c=cs, seed=3); L.pohon(L.P(SG, 5.2, 7, 0), c=cs, seed=4)
L.bunga_rumput(L.P(SG, 0, 3, 0), (11, 9), 46, cs, seed=12)
for i, (x, y) in enumerate(((-2.2, 1.4), (2.3, 2.6), (-3.1, 4.2), (3.3, 0.4), (1.6, 5.2), (-1.5, 5.6))):
    L.pot(L.P(SG, x, y, 0), cs, ["#ff6fb1", "#ffd23f", "#ff5a4f", "#ffffff"][i % 4], 0.26); L.semak(L.P(SG, x * 1.5, y + 2.4, 0), 0.4, c=cs)


# ================================================================== kendaraan dari kit (mesin/kendaraan.py)
def mobil(warna): return KD.mobil(warna, ct)
def sepeda(warna, kursi=1): return KD.sepeda(warna, kursi, ct)
def setir(g, mob, t, wajah="marah", toleh=0.0, kiri=None, getar=0.0): KD.setir(g, mob, t, wajah, toleh, kiri, getar)
def kayuh(g, sp, i, t, laju=1.0, wajah="marah", mulut=None, santai=False, toleh=0.0): KD.kayuh(g, sp, i, t, ketuk(t) * laju, wajah, mulut, santai, toleh)
gelinding = KD.gelinding


# ================================================================== TOKOH
naya = T.Tokoh("naya", kulit="#f3bf8c", baju="#35b56a", celana="#34466e", rambut="#3b2a20", gaya_rambut="kuncir", busana="jaket", aksen="#ffd23f", sepatu="#ffffff", celana_pola="jeans", bintik=True, skala=0.94, coll=ct)
mhelm = D.bahan("helm", "#ffd23f", kasar=0.35, kilap=0.8)
D.kotak("helm", (0.5, 0.5, 0.2), (0, 0.0, 0.33), ct, mhelm, bulat=0.09, seg=3, pivot="bawah", induk=naya.kepala); D.kotak("helm_lidah", (0.4, 0.14, 0.035), (0, -0.28, 0.36), ct, D.bahan("helm_g", "#e0a92e", kasar=0.4), bulat=0.012, seg=1, induk=naya.kepala)
for i in range(3): D.kotak("helm_garis", (0.05, 0.42, 0.02), ((i - 1) * 0.13, 0.0, 0.535), ct, D.bahan("putih", "#ffffff", emisi=0.2), bulat=0.008, seg=1, induk=naya.kepala)
D.kotak("ransel", (0.36, 0.16, 0.36), (0, 0.2, 0.14), ct, D.bahan("ransel", "#ff5a4f", kasar=0.7), bulat=0.06, seg=3, pivot="bawah", induk=naya.pinggul)
roti = T.Tokoh("tukang_roti", kumis=True, hidung="#f2a57e", kulit="#e8b888", baju="#f4f4f0", celana="#3a3f4a", rambut="#2a1d17", gaya_rambut="tipis", busana="kemeja", aksen="#e8e8e8", sepatu="#2a1d17", coll=ct)
D.kotak("celemek", (0.44, 0.02, 0.5), (0, -0.146, 0.22), ct, D.bahan("celemek", "#ff6f6f", kasar=0.8), bulat=0.008, seg=1, induk=roti.pinggul)
D.kotak("topi_koki_b", (0.42, 0.40, 0.10), (0, 0, 0.44), ct, mput, bulat=0.02, seg=2, induk=roti.kepala); D.kotak("topi_koki", (0.50, 0.46, 0.22), (0, 0, 0.60), ct, mput, bulat=0.09, seg=3, induk=roti.kepala)
pos = T.Tokoh("tukang_pos", kulit="#f3bf8c", baju="#7fa6e0", celana="#34466e", rambut="#1c1c24", gaya_rambut="topi", topi="#2c3a66", busana="kemeja", aksen="#ffffff", sepatu="#2a1d17", coll=ct)
D.kotak("tali_tas", (0.07, 0.014, 0.66), (0, -0.147, 0.28), ct, D.bahan("tas", "#7a4a2a", kasar=0.5), rot=(0, 38, 0), induk=pos.pinggul)
surat = D.kotak("surat", (0.24, 0.02, 0.16), (0, 0, 0), ct, D.bahan("putih", "#ffffff", emisi=0.2)); D.kotak("surat_p", (0.05, 0.022, 0.05), (0.07, 0, 0.03), ct, D.bahan("perangko", "#ff5a4f"), induk=surat)
nenek = T.Tokoh("nenek", kulit="#f6cf9f", baju="#ff9ec0", celana="#8a6bd0", rambut="#f1eee8", gaya_rambut="bob", busana="kemeja", pola="bunga", pola_warna="#ffffff", aksen="#ffffff", kacamata="#22202c", sepatu="#f4f4f0", skala=0.94, coll=ct)
D.kotak("sanggul", (0.2, 0.2, 0.15), (0, 0.06, 0.5), ct, D.bahan("nenek_rambut", "#f1eee8", kasar=0.55), bulat=0.06, seg=3, induk=nenek.kepala)
gembor = D.kosong("gembor", coll=ct); D.silinder("gembor_b", 0.11, 0.2, (0, 0, -0.1), ct, D.bahan("gembor", "#3d8bff", kasar=0.4), seg=14, induk=gembor); D.kotak("gembor_c", (0.04, 0.26, 0.04), (0, -0.2, 0.02), ct, D.bahan("gembor", "#3d8bff", kasar=0.4), rot=(-25, 0, 0), induk=gembor)
teman = T.Tokoh("teman", kulit="#f9d2a8", baju="#ff5a4f", celana="#3a3f4a", rambut="#3b2a20", gaya_rambut="duri", busana="kaos", pola="garis", pola_warna="#ffffff", kacamata="#22202c", aksen="#ffffff", sepatu="#ffffff", coll=ct)
warga = []
for i in range(10):
    g = T.acak(f"warga{i}", rng, coll=ct); g.fase = rng.random(); warga.append(g)
SEMUA = [naya, roti, pos, nenek, teman] + warga
WM = ["#ff4b3e", "#3d8bff", "#4cc66d", "#ffd23f", "#ff9d2e", "#8a5cff", "#2fb8b0", "#ff6fb1", "#f4f4f0", "#3d6fd9"]
m_roti, m_pos, m_nenek, m_teman = mobil("#f4f4f0"), mobil("#3d8bff"), mobil("#ff9ec0"), mobil("#ff4b3e")
MW = [mobil(WM[i]) for i in range(10)]
# posisi macet: lajur kiri (x=-1.75) menghadap -Y, lajur kanan (x=1.75) menghadap +Y
MACET = {id(m_teman): (-1.75, 5.0, 0), id(m_roti): (-1.75, 11.0, 0), id(m_pos): (-1.75, 17.0, 0), id(m_nenek): (1.75, 13.5, 180)}
for i, m in enumerate(MW): MACET[id(m)] = ((-1.75, 23.0 + (i // 2) * 6.0, 0) if i % 2 == 0 else (1.75, 1.5 + (i // 2) * 6.0 + (12.0 if i // 2 >= 2 else 0), 180))
PENGEMUDI = [(m_teman, teman), (m_roti, roti), (m_pos, pos), (m_nenek, nenek)] + list(zip(MW, warga))
sp1 = sepeda("#ff5a9d", 1); sp4 = sepeda("#ff5a9d", 4); SPW = [sepeda(["#3d8bff", "#ffd23f", "#4cc66d"][i], 1) for i in range(3)]
asap = [D.bola("asap", 0.09, (0, 0, 0), ct, D.bahan("asap", "#8f8f9a", kasar=1.0), kasar=True) for i in range(12)]
keringat = [D.bola("keringat", 0.03, (0, 0, 0), ct, D.bahan("keringat", "#7fd0ff", kasar=0.2, emisi=0.3), skala=(1, 1, 1.5)) for i in range(4)]
ding = [D.kotak("ding", (0.02, 0.02, 0.12), (0, 0, 0), ct, D.nyala("ding", "#ffe24a", 3.0)) for i in range(5)]
for o in asap + keringat + ding: o.visible_shadow = False


def singkir(*kec):
    for g in SEMUA:
        if g not in kec: g.root.location = JAUH
    for o in asap + keringat + ding + [surat, gembor]: o.location = JAUH
    for sp in [sp1, sp4] + SPW: sp["e"].location = JAUH; sp["e"].rotation_euler = (0, 0, 0)
    sk(sp1["bel"], 1); sk(sp4["bel"], 1)


def macet(t, wajah="marah", gerak=0.0, kosong=(), toleh=None, getar=0.0):
    """semua mobil di jalan utama dengan pengemudinya. gerak = merayap pelan (0..1); kosong = pengemudi yang sudah turun."""
    for m, g in PENGEMUDI:
        x, y, yaw = MACET[id(m)]; arah = -1 if yaw == 0 else 1
        m.location = (x, y + arah * gerak * (0.35 + 0.25 * sin(t * 0.9 + y)), 0.012 * sin(t * 11 + y) * (1 if gerak else getar)); m.rotation_euler = (0, 0, R(yaw))
        if g in kosong: continue
        th = toleh(m, g) if toleh else 6 * sin(t * 0.7 + y)
        setir(g, m, t, wajah if isinstance(wajah, str) else wajah(g), th, getar=getar)


def naik(t, y, laju=1.0, wajah="marah", mulut=None, x=-4.7, toleh=0.0):
    sp1["e"].location = (x, y, 0.16); sp1["e"].rotation_euler = (0, 0, 0); gelinding(sp1, -y); kayuh(naya, sp1, 0, t, laju, wajah, mulut, toleh=toleh)


# ================================================================== SHOT
def s_drone(t, lt, F):      # "In this town,"
    singkir(*[g for m, g in PENGEMUDI]); macet(t, gerak=1.0)


def s_macet(t, lt, F):      # "everyone's stuck in their car,"
    singkir(*[g for m, g in PENGEMUDI]); macet(t, gerak=1.0)


def s_kecuali(t, lt, F):    # "except me."
    singkir(naya, *[g for m, g in PENGEMUDI]); macet(t, gerak=1.0); naik(t, 8.0, 0.0, "marah")
    naya.pose(dict(kakiL=10, kakiR=70, lututR=40, lenganL=(52, -5), lenganR=(52, -5), sikuL=8, sikuR=8, badan=(10, 0), kepala=(-4, 0, 0), z=(0.16 + 0.975 + 0.138 * naya.s - 0.56 * naya.s) / naya.s))


def s_huss(y0, y1, laju=1.0):
    def f(t, lt, F):
        singkir(naya, *[g for m, g in PENGEMUDI]); macet(t, gerak=1.0)
        naik(t, y0 + (y1 - y0) * frak(t), laju, "marah", "o" if teriak(t) else None)
    return f


def s_roti(t, lt, F):       # "You see, the baker drives to the bakery."
    singkir(roti); m_roti.location = L.P(SB, 0, 2.6, 0.1); m_roti.rotation_euler = (0, 0, 0); setir(roti, m_roti, t, "marah", 5 * sin(t * 1.3))


def s_pos(t, lt, F):        # "The mailman drives to the mailbox."
    singkir(pos); m_pos.location = L.P(SM, 0, 1.5, 0.06); m_pos.rotation_euler = (0, 0, 0)
    k = ease((lt - 0.25) / 0.3)
    setir(pos, m_pos, t, "marah", -14 * k, kiri=dict(lenganL=(66 - 30 * k, -12 + 72 * k), sikuL=22 - 14 * k))
    pos.pegang(surat, "L", loc=(0, -0.03, -0.12), rot=(0, 0, 90))


def s_nenek(t, lt, F):      # "Grandma drives to her own garden."
    singkir(nenek); m_nenek.location = L.P(SG, 0, 2.2, 0.0); m_nenek.rotation_euler = (0, 0, 0)
    k = ease((lt - 0.2) / 0.3)
    setir(nenek, m_nenek, t, "senyum" if lt > 0.3 else "marah", 12 * k, kiri=dict(lenganR=(66 - 26 * k, -12 + 70 * k), sikuR=22 + 20 * k))
    nenek.pegang(gembor, "R", loc=(0, -0.02, -0.1), rot=(40 * k, 0, 0))


def s_sepi(t, lt, F):       # "Nobody walks anymore." / "Even the sidewalks got lonely."
    singkir(*[g for m, g in PENGEMUDI]); macet(t, gerak=1.0)


def s_sendiri(t, lt, F):    # "Only me, alone on my bike."
    singkir(naya, *[g for m, g in PENGEMUDI]); macet(t, gerak=1.0); naik(t, 34.0 - 9.0 * frak(t), 1.0, "marah")


def s_putaran(t, lt, F):    # "Five hundred laps before school."
    singkir(naya); a = -t * 2.3; r = 3.1
    sp1["e"].location = (r * cos(a), 136 + r * sin(a), 0.12); sp1["e"].rotation_euler = (0, 0, a + math.pi)
    gelinding(sp1, t * 11); kayuh(naya, sp1, 0, t, 1.0, "marah")


def s_teman(t, lt, F):      # "My friend said, bro, in a car you don't even sweat."
    singkir(naya, teman, *[g for m, g in PENGEMUDI]); macet(t, gerak=0.0)
    k = ease((lt - 0.15) / 0.25)
    setir(teman, m_teman, t, "tawa" if lt > 0.5 else "senyum", -40 * k, kiri=dict(lenganR=(66 + 10 * k, -12 + 60 * k), sikuR=22, kepala=(-4, -40 * k, 6 * sin(lt * 6))))
    teman.hidup(t, bicara=0.3 < lt < 2.4)
    naik(t, 5.4, 0.0, "sinis", toleh=-50)
    naya.pose(dict(kakiL=10, kakiR=70, lututR=40, lenganL=(52, -5), lenganR=(52, -5), sikuL=8, sikuR=8, badan=(10, 0), kepala=(-2, -50, 0), z=(0.16 + 0.975 + 0.138 * naya.s - 0.56 * naya.s) / naya.s))
    h = naya.titik("kepala")
    for i, o in enumerate(keringat):
        u = (t * 1.3 + i / 4) % 1.0; o.location = (h[0] + (-0.3 if i % 2 else 0.3), h[1] - 0.05 + 0.1 * (i // 2), h[2] + 0.12 - 0.5 * u)


def s_kubilang(t, lt, F):   # "I said,"
    singkir(naya, teman, *[g for m, g in PENGEMUDI]); macet(t, gerak=0.0); setir(teman, m_teman, t, "tawa", -40)
    naik(t, 5.4, 0.0, "sinis"); naya.wajah("sinis"); naya.hidup(t, bicara=lt > 0.1, kedip=False)
    naya.pose(dict(kakiL=10, kakiR=70, lututR=40, lenganL=(52, -5), lenganR=(52, -5), sikuL=8, sikuR=8, badan=(10, 0), kepala=(-3, -18, 0), z=(0.16 + 0.975 + 0.138 * naya.s - 0.56 * naya.s) / naya.s))


def s_huss3(t, lt, F):      # jeda: Naya melesat meninggalkan mobil temannya
    singkir(naya, teman, *[g for m, g in PENGEMUDI]); macet(t, gerak=0.0)
    y = 5.4 - 12.0 * frak(t); setir(teman, m_teman, t, "kaget", 0)
    naik(t, y, 1.5, "marah", "o" if teriak(t) else None)


def mogok(t, lt, wajah="kaget"):
    macet(t, wajah=wajah, gerak=0.0, getar=max(0.0, 1 - lt / 0.5))
    for i, o in enumerate(asap):
        m = PENGEMUDI[i % 6][0]; u = (t * 0.7 + i / 12) % 1.0
        o.location = (m.location.x + 0.2 * sin(i * 2.2), m.location.y - 1.5 * (1 if m.rotation_euler.z == 0 else -1), 0.95 + u * 1.3); sk(o, 0.6 + u * 1.6)


def s_bensin(t, lt, F):     # "Then one morning, the gas ran out."
    singkir(*[g for m, g in PENGEMUDI]); macet(t, gerak=1.0)
    MW[9].location = (8.3, 60.4, 0.14); MW[9].rotation_euler = (0, 0, R(180)); setir(warga[9], MW[9], t, "kaget" if lt > 0.9 else "marah", -60 if lt > 0.9 else 0)
    MW[7].location = (8.3, 55.0, 0.14); MW[7].rotation_euler = (0, 0, R(180)); setir(warga[7], MW[7], t, "marah", 0)


def s_berhenti(t, lt, F):   # "Every car stopped."
    singkir(*[g for m, g in PENGEMUDI]); mogok(t, lt)


def s_telat(t, lt, F):      # "The whole town was late."
    singkir(*[g for m, g in PENGEMUDI]); mogok(t, lt + 1.0, wajah=lambda g: "sedih" if g in (roti, nenek) else "kaget")
    setir(roti, m_roti, t, "sedih", 0, kiri=dict(lenganL=(96, -30), sikuL=110, kepala=(14, 0, 0)))          # melihat jam tangan


def s_bel(t, lt, F):        # "So I rang my bell,"
    singkir(naya, *[g for m, g in PENGEMUDI]); mogok(t, lt + 2.0, "sedih"); naik(t, 22.0, 0.0, "sinis")
    naya.pose(dict(kakiL=10, kakiR=70, lututR=40, lenganL=(52, -5), lenganR=(52, -5), sikuL=8, sikuR=8, badan=(10, 0), kepala=(-2, 0, 0), z=(0.16 + 0.975 + 0.138 * naya.s - 0.56 * naya.s) / naya.s))
    dering = 0.25 < lt < 0.75; sk(sp1["bel"], 1 + 0.5 * abs(sin(lt * 40)) * dering)
    for i, o in enumerate(ding):
        a = -0.8 + i * 0.4; r = 0.09 + 0.07 * ((lt * 3) % 1.0); sk(o, 0.45)
        o.location = (-4.7 + 0.16 + sin(a) * r, 22.0 - 0.42, 0.16 + 1.2 + cos(a) * r) if dering else JAUH; o.rotation_euler = (0, a, 0)


def s_melaju(t, lt, F):     # "and rode."
    singkir(naya, *[g for m, g in PENGEMUDI]); mogok(t, lt + 3.0, "sedih"); naik(t, 22.0 - 5.0 * ease(lt / 0.9) ** 2, 1.4, "marah")


def lihat_naya(m, g):
    dx = naya.root.location.x - m.location.x; dy = naya.root.location.y - m.location.y; a = math.degrees(math.atan2(dx, -dy)) - math.degrees(m.rotation_euler.z)
    a = (a + 180) % 360 - 180; return max(-75, min(75, a))


def s_huss4(y0, y1):
    def f(t, lt, F):
        singkir(naya, *[g for m, g in PENGEMUDI]); naik(t, y0 + (y1 - y0) * frak(t), 1.5, "marah", "o" if teriak(t) else None)
        macet(t, wajah="kaget", toleh=lihat_naya)
    return f


TY = 9.0                                                       # sepeda panjang berhenti di y=9 (kursi di 9.18, 9.98, 10.78, 11.58)


def panjang(t, y=TY, maju=0.0, x=-4.7):
    sp4["e"].location = (x, y, 0.16); gelinding(sp4, -y)


def lompat_ke(g, mob, i, lt, t, t0=0.1, dur=0.5):
    """g melompat dari mobilnya ke kursi ke-i sepeda panjang, lalu mengayuh."""
    u = (lt - t0) / dur; tuju = (sp4["e"].location.x, sp4["e"].location.y + 0.18 + i * 0.8)
    if u <= 0: setir(g, mob, t, "kaget", lihat_naya(mob, g)); return
    if u >= 1:
        kayuh(g, sp4, i, t, 0.0, "tawa"); g.pose(dict(kakiL=34, kakiR=52, lututL=52, lututR=36, lenganL=(52, -5), sikuL=8, lenganR=(165, 12), badan=(8, 0), kepala=(-8, 0, 0), z=(0.16 + 0.975 + 0.138 * g.s - 0.56 * g.s) / g.s + 0.02 * abs(sin(t * 9)))); return
    e = ease(u); x0, y0 = mob.location.x, mob.location.y + 0.3 * cos(mob.rotation_euler.z)
    g.taruh(x0 + (tuju[0] - x0) * e, y0 + (tuju[1] - y0) * e, 360 * e); g.wajah("tawa"); g.hidup(t, kedip=False)
    p = dict(T.POSE["hore"]); p.update(kakiL=40, kakiR=20, lututL=60, lututR=30); p = T.campur(p, p, 0)
    p["z"] = (0.5 + (0.16 + 0.975 + 0.138 * g.s - 0.56 * g.s - 0.5) * e + 1.5 * 4 * u * (1 - u)) / g.s; g.pose(p)


def s_naik(siapa):
    urut = [(roti, m_roti, 1), (pos, m_pos, 2), (nenek, m_nenek, 3)]

    def f(t, lt, F):
        singkir(naya, *[g for m, g in PENGEMUDI]); panjang(t)
        macet(t, wajah="kaget", toleh=lihat_naya, kosong=[u[0] for u in urut[:siapa + 1]])
        kayuh(naya, sp4, 0, t, 0.0, "senyum", santai=True, toleh=40 if lt < 0.6 else 0)
        for k, (g, m, i) in enumerate(urut[:siapa + 1]): lompat_ke(g, m, i, lt if k == siapa else 9.0, t)
    return f


IKUT = [(warga[0], SPW[0], -3.0), (warga[2], SPW[1], -5.2), (warga[4], SPW[2], -7.6)]


def rombongan(t, y, laju=1.0, mulut=None, naya_santai=True):
    sp4["e"].location = (-4.7, y, 0.16); gelinding(sp4, -y)
    kayuh(naya, sp4, 0, t, laju, "sinis" if naya_santai else "marah", None, santai=naya_santai)
    for g, i in ((roti, 1), (pos, 2), (nenek, 3)): kayuh(g, sp4, i, t, laju, "tawa" if mulut is None else "senang", mulut)
    for k, (g, sp, dx) in enumerate(IKUT):
        sp["e"].location = (-4.2 - (k % 2) * 1.0, y + 4.6 + k * 2.3, 0.16); gelinding(sp, -y); kayuh(g, sp, 0, t, laju, "tawa", mulut)
    macet(t, wajah="senang", kosong=[roti, pos, nenek, warga[0], warga[2], warga[4]], toleh=lihat_naya)


def s_semua(y0, y1, mulut=False, santai=True):
    def f(t, lt, F):
        singkir(*SEMUA); rombongan(t, y0 + (y1 - y0) * frak(t), 1.0, ("o" if teriak(t) else None) if mulut else None, santai)
        if mulut and teriak(t): naya.wajah("sinis", mulut="o")
    return f


AWAN = [(o, o.location.x) for o in bpy.data.objects if o.name.startswith("awan")]
burungs = [L.burung(ct, "#3a3f4a" if i % 2 else "#f4f4f0") for i in range(5)]
for b_ in burungs: b_["e"].scale = (2.6, 2.6, 2.6)


def latar(t, s):
    for o, x0 in AWAN: o.location.x = x0 + t * 0.4
    for i, b_ in enumerate(burungs):
        b_["e"].location = (-24 + ((t * 3.0 + i * 5.4) % 48), 30 + i * 6.4, 11 + 1.2 * sin(t * 0.7 + i * 1.3)); b_["e"].rotation_euler = (0, 0, R(-90)); kep = sin(t * 10 + i * 1.7) * 0.75
        b_["sayap"]["L"].rotation_euler = (0, -kep, 0); b_["sayap"]["R"].rotation_euler = (0, kep, 0)


F.selalu = latar
J = JEDA


sb, sm, sg = SB[0], SM[0], SG[0]
F.shot(0.00, CAM((-22, -78, 52), (0, 6, 0), lens=24, p1=(-4.5, -22, 11), t1=(0, 12, 1.5), roll=-4, roll1=1, f=11.0, goyang=0.0), "siang", s_drone, "drone")
F.shot(kt("everyone's"), CAM((-0.4, -6.5, 2.3), (-1.2, 12, 1.2), lens=26, p1=(-0.8, -3.0, 1.9), roll=-2, roll1=1, f=5.6, hentak=0.10), "siang", s_macet, "macet")
F.shot(kt("stuck"), CAM((-0.6, 2.2, 1.5), (-1.75, 5.3, 1.3), lens=34, p1=(-0.9, 2.6, 1.5), roll=2, roll1=0, f=2.8, hentak=0.12), "siang", s_macet, "macet-dekat")
F.shot(kt("except"), CAM((-4.5, 6.0, 1.92), (-4.7, 8.1, 1.98), lens=46, p1=(-4.55, 6.5, 1.95), lens1=54, roll=-1, roll1=0, f=2.4, laju=2.0, hentak=0.10), "siang", s_kecuali, "kecuali-aku")
F.shot(J[0][0], ikut((-3.3, 26.6, 0.7), (-4.7, 29.5, 1.35), -5.5, lens=22, roll=5, roll1=-2, f=4.0, hentak=0.16, goyang=0.012), "siang", s_huss(30.0, 24.5), "huss1")
F.shot(J[0][0] + 2 * K, ikut((-6.5, 22.2, 0.85), (-4.7, 24.4, 1.4), -3.5, lens=22, roll=-4, roll1=1, f=4.0, hentak=0.14, goyang=0.012), "siang", s_huss(24.5, 21.0), "huss1-samping")
F.shot(BAG[1][0], CAM((sb + 0.75, 0.75, 1.8), (sb, 2.9, 1.36), lens=38, p1=(sb + 0.55, 0.95, 1.78), roll=2, roll1=-1, f=2.8, hentak=0.12), "siang", s_roti, "roti")
F.shot(kt("the", 3), CAM((sm - 0.6, -0.35, 1.8), (sm + 0.3, 1.8, 1.36), lens=34, p1=(sm - 0.4, -0.15, 1.78), roll=-2, roll1=1, f=2.8, hentak=0.12), "siang", s_pos, "pos")
F.shot(kt("Grandma"), CAM((sg + 0.75, 0.35, 1.75), (sg - 0.15, 2.5, 1.3), lens=34, p1=(sg + 0.55, 0.55, 1.73), roll=2, roll1=-1, f=2.8, hentak=0.12), "siang", s_nenek, "nenek")
F.shot(kt("Nobody"), CAM((6.9, -6.0, 1.6), (4.9, 14, 1.2), lens=22, p1=(6.7, -2.5, 1.4), roll=-2, roll1=1, f=5.6, hentak=0.08, goyang=0.008), "siang", s_sepi, "sepi")
F.shot(kt("Even"), CAM((5.2, 7.8, 0.9), (6.35, 10.4, 0.6), lens=28, p1=(5.1, 8.1, 0.95), roll=2, roll1=-1, f=2.8, hentak=0.10), "siang", s_sepi, "trotoar")
F.shot(kt("Only"), ikut((-3.05, 29.6, 1.75), (-4.7, 33.3, 1.35), -9.0, lens=24, roll=-2, roll1=1, f=5.6, hentak=0.08), "siang", s_sendiri, "sendiri")
F.shot(kt("Five"), CAM((0.9, 128.2, 9.6), (0, 135.6, 0.9), lens=22, p1=(0.5, 128.8, 9.0), roll=3, roll1=-1, f=8.0, hentak=0.10), "sore", s_putaran, "putaran")
F.shot(J[1][0], ikut((-4.15, 25.2, 2.4), (-4.7, 29.5, 1.5), -5.5, lens=24, roll=-5, roll1=2, f=4.0, hentak=0.16, goyang=0.012), "siang", s_huss(30.0, 24.5), "huss2")
F.shot(J[1][0] + 2 * K, ikut((-4.4, 21.3, 1.45), (-4.7, 24.5, 1.6), -3.5, lens=34, roll=2, roll1=0, f=2.8, hentak=0.16, goyang=0.012), "siang", s_huss(24.5, 21.0), "huss2-dekat")
F.shot(BAG[2][0], CAM((-3.6, 2.6, 1.55), (-2.0, 5.3, 1.38), lens=30, p1=(-3.4, 3.0, 1.55), roll=-2, roll1=1, f=2.8, hentak=0.12), "siang", s_teman, "teman")
F.shot(kt("I"), CAM((-4.0, 3.5, 1.92), (-4.7, 5.5, 1.98), lens=50, p1=(-4.1, 3.8, 1.95), roll=1, roll1=0, f=2.4, hentak=0.10), "siang", s_kubilang, "kubilang")
F.shot(J[2][0], CAM((-3.0, -9.5, 0.6), (-4.6, 0.0, 1.3), lens=22, p1=(-3.2, -9.0, 0.7), t1=(-4.7, -5.0, 1.3), roll=5, roll1=-2, f=4.0, hentak=0.16, goyang=0.012), "siang", s_huss3, "huss3")
F.shot(BAG[3][0], CAM((-2.2, 51.5, 2.0), (7.4, 59.0, 3.3), lens=20, p1=(-1.2, 52.5, 1.9), t1=(7.4, 59.0, 3.0), roll=-2, roll1=1, f=5.6, hentak=0.10), "siang", s_bensin, "bensin")
F.shot(kt("Every"), CAM((0.3, -7.0, 2.6), (-0.6, 12, 1.2), lens=24, p1=(0.0, -5.0, 2.2), roll=2, roll1=-1, f=5.6, hentak=0.12, goyang=0.01), "siang", s_berhenti, "berhenti")
F.shot(kt("the", 7), CAM((-0.9, 8.3, 1.5), (-1.75, 11.3, 1.32), lens=34, p1=(-1.0, 8.6, 1.5), roll=-2, roll1=1, f=2.8, hentak=0.12), "siang", s_telat, "telat")
F.shot(kt("So"), CAM((-3.95, 20.75, 1.62), (-4.56, 21.62, 1.32), lens=30, p1=(-4.02, 20.85, 1.58), roll=2, roll1=-1, f=2.8, hentak=0.12), "siang", s_bel, "bel")
F.shot(kt("and"), CAM((-3.6, 13.5, 0.6), (-4.7, 19.5, 1.3), lens=22, p1=(-3.7, 14.0, 0.7), t1=(-4.7, 17.5, 1.3), roll=-4, roll1=1, f=4.0, hentak=0.14), "siang", s_melaju, "melaju")
F.shot(J[3][0], ikut((-3.2, 13.2, 0.7), (-4.7, 16.3, 1.35), -6.5, lens=21, roll=5, roll1=-2, f=4.0, hentak=0.18, goyang=0.014), "siang", s_huss4(17.0, 10.5), "huss4")
F.shot(J[3][0] + 2 * K, CAM((1.2, -4.5, 4.6), (-3.0, 8.0, 1.0), lens=22, p1=(0.6, -3.5, 3.6), roll=-3, roll1=2, f=5.6, hentak=0.14, goyang=0.014), "siang", s_huss4(10.5, 6.0), "huss4-lebar")
F.shot(BAG[4][0], CAM((-7.6, 6.2, 1.9), (-4.3, 10.0, 1.6), lens=24, p1=(-7.4, 6.6, 1.85), roll=2, roll1=-1, f=4.0, hentak=0.12), "sore", s_naik(0), "roti-naik")
F.shot(kt("the", 9), CAM((-7.4, 6.6, 1.85), (-4.3, 10.5, 1.6), lens=26, p1=(-7.2, 7.0, 1.8), roll=-2, roll1=1, f=4.0, hentak=0.12), "sore", s_naik(1), "pos-naik")
F.shot(kt("Grandma", 2), CAM((-7.2, 7.0, 1.8), (-4.3, 11.0, 1.6), lens=28, p1=(-7.0, 7.4, 1.8), roll=2, roll1=-1, f=4.0, hentak=0.12), "sore", s_naik(2), "nenek-naik")
F.shot(kt("Now"), ikut((-3.0, 3.2, 2.3), (-4.7, 9.8, 1.4), -7.0, lens=22, roll=-2, roll1=2, f=5.6, hentak=0.10, goyang=0.012), "sore", s_semua(9.0, 2.0), "semua-kayuh")
F.shot(kt("except", 2), ikut((-4.45, -0.1, 1.92), (-4.7, 2.2, 1.98), -2.5, lens=44, roll=-1, roll1=0, f=2.4, hentak=0.10), "sore", s_semua(2.0, -0.5), "kecuali-aku-2")
F.shot(J[4][0], ikut((-3.3, -4.0, 0.7), (-4.7, -0.6, 1.4), -7.0, lens=20, roll=5, roll1=-2, f=4.0, hentak=0.18, goyang=0.014), "senja", s_semua(-0.5, -7.5, mulut=True), "huss5")
F.shot(J[4][0] + 3 * K, CAM((-2.0, -16.0, 2.2), (-4.6, -9.0, 1.3), lens=22, p1=(2.5, -30.0, 13.0), t1=(-3.0, -8.0, 1.0), roll=3, roll1=-2, f=8.0, hentak=0.16, goyang=0.014), "senja", s_semua(-7.5, -13.0, mulut=True), "huss5-lebar")
json.dump([round(s["t0"], 3) for s in F.shots][1:], open(os.path.join(here, "suara", "cut.json"), "w"))
F.jalankan()
