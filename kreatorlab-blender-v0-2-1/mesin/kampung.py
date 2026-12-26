"""Set gaya kampung: tempat Indonesia sehari-hari yang padat isi (sekolah, rumah, gang, pos ronda).

Semua ruang terbuka ke arah -Y (sisi kamera), seperti mesin HUSH. o = titik asal lantai di tengah ruang.
Bahan memakai boneka.cat (dicat tangan, gelap di lekukan). Tulisan papan memakai D.teks.
"""
import bpy, math, random
from mathutils import Vector
from . import dasar as D
from .boneka import cat, bongkah, Boneka, KULIT

R = math.radians


def P(o, x=0, y=0, z=0): return (o[0] + x, o[1] + y, (o[2] if len(o) > 2 else 0) + z)


def arah(ob, vec):
    """putar lampu/benda supaya sumbu -Z menunjuk ke vec."""
    ob.rotation_euler = Vector(vec).normalized().to_track_quat("-Z", "Y").to_euler()


# ------------------------------------------------------------------ bagian ruang
def dinding_sekolah(a, b, h, c, tebal=0.16, dado=1.0, atas="#eee1c4", bawah="#4c9a7c", lubang=()):
    """dinding dari a ke b (titik lantai), krem di atas, lis hijau di bawah, dengan lubang jendela/pintu.
    lubang = [(jarak dari a, lebar, z bawah, z atas), ...]."""
    a, b = Vector(a), Vector(b); d = b - a; L = d.length; u = d.normalized()
    yaw = math.degrees(math.atan2(u.y, u.x))
    ma = cat("dinding_" + atas, atas, kasar=0.92, kilap=0.1, variasi=0.05, skala=1.5)
    mb = cat("dado_" + bawah, bawah, kasar=0.6, kilap=0.3, variasi=0.05, skala=2)
    mp = cat("lis_putih", "#f3efe4", kasar=0.6)
    # potong panjang dinding menjadi kolom-kolom di antara lubang
    tepi = [0.0]
    for s, w, z0, z1 in sorted(lubang): tepi += [s, s + w]
    tepi.append(L)
    def blok(s0, s1, z0, z1, mat, dy=0.0, nm="dinding"):
        if s1 - s0 < 1e-3 or z1 - z0 < 1e-3: return
        m = a + u * ((s0 + s1) / 2)
        n = Vector((-u.y, u.x, 0))
        ob = D.kotak(nm, (s1 - s0, tebal, z1 - z0), (m.x + n.x * dy, m.y + n.y * dy, a.z + z0), c, mat, pivot="bawah")
        ob.rotation_euler = (0, 0, R(yaw))
    for i in range(0, len(tepi), 2):
        blok(tepi[i], tepi[i + 1], 0, h, ma)
    for s, w, z0, z1 in lubang:
        blok(s, s + w, 0, z0, ma); blok(s, s + w, z1, h, ma)
    # lis hijau + lis putih menempel di sisi dalam (arah normal kiri dari a->b)
    for i in range(0, len(tepi), 2):
        blok(tepi[i], tepi[i + 1], 0, dado, mb, dy=-(tebal / 2 + 0.006), nm="dado")
        blok(tepi[i], tepi[i + 1], dado, dado + 0.06, mp, dy=-(tebal / 2 + 0.012), nm="lis")
    for s, w, z0, z1 in lubang:
        if z0 > 0.05:
            blok(s, s + w, 0, min(dado, z0), mb, dy=-(tebal / 2 + 0.006), nm="dado")


def jendela_nako(o, yaw, w, h, c, kusen="#3f7f63"):
    """jendela kaca nako (bilah kaca miring) dengan kusen hijau. o = tengah bawah. Bilah tidak menahan matahari."""
    mk = cat("kusen_" + kusen, kusen, kasar=0.5, kilap=0.4)
    kaca = bpy.data.materials.get("kaca_nako")
    if not kaca:
        kaca = bpy.data.materials.new("kaca_nako"); kaca.use_nodes = True
        p = kaca.node_tree.nodes["Principled BSDF"]
        p.inputs["Base Color"].default_value = D.lin("#cfe6e8"); p.inputs["Roughness"].default_value = 0.08
        p.inputs["Alpha"].default_value = 0.28
        try: kaca.surface_render_method = "BLENDED"
        except Exception: kaca.blend_method = "BLEND"
    e = D.kosong("jendela", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    for dz in (0, h): D.kotak("kusen_h", (w, 0.12, 0.06), (0, 0, dz), c, mk, induk=e)
    for dx in (-w / 2, 0, w / 2): D.kotak("kusen_v", (0.06, 0.12, h), (dx, 0, 0), c, mk, pivot="bawah", induk=e)
    n = int(h / 0.11)
    for i in range(n):
        for sx in (-1, 1):
            b = D.kotak("nako", (w / 2 - 0.07, 0.10, 0.012), (sx * w / 4, 0, 0.08 + i * (h - 0.12) / max(1, n - 1)), c, kaca, induk=e, rot=(28, 0, 0))
            b.visible_shadow = False
    return e


def papan_tulisan(o, teks, w, h, c, dasar="#f3ead6", bingkai="#c8392b", warna_teks="#c8392b", yaw=0, tinggi_teks=None, tebal_bingkai=0.05):
    """papan nama tempat (KANTIN, POS SATPAM): papan + bingkai + tulisan. Menghadap -Y (yaw untuk dinding samping)."""
    e = D.kosong("papan", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    D.kotak("papan_d", (w, 0.03, h), (0, 0, 0), c, cat("papan_" + dasar, dasar, kasar=0.7), induk=e)
    mb = cat("bingkai_" + bingkai, bingkai, kasar=0.55)
    for dz in (-h / 2, h / 2): D.kotak("papan_b", (w + tebal_bingkai, 0.05, tebal_bingkai), (0, -0.01, dz), c, mb, induk=e)
    for dx in (-w / 2, w / 2): D.kotak("papan_b", (tebal_bingkai, 0.05, h + tebal_bingkai), (dx, -0.01, 0), c, mb, induk=e)
    t = D.teks("papan_t", teks, tinggi_teks or h * 0.62, (0, -0.02, 0), c, D.bahan("teks_" + warna_teks, warna_teks, kasar=0.6), tebal=0.008, induk=e)
    return e


def papan_menu(o, c, baris=("MENU", "Nasi uduk   5.000", "Gorengan   1.000", "Es teh   3.000", "Mi goreng   7.000"), w=0.9, h=1.1):
    e = D.kosong("menu", o, coll=c)
    D.kotak("menu_p", (w, 0.03, h), (0, 0, 0), c, cat("papan_tulis", "#24302b", kasar=0.85), induk=e)
    D.kotak("menu_b", (w + 0.06, 0.02, h + 0.06), (0, 0.012, 0), c, cat("kayu_tua", "#7a5233", kasar=0.6), induk=e)
    kapur = D.bahan("kapur", "#ecebe4", kasar=0.9)
    for i, b in enumerate(baris):
        D.teks("menu_t", b, 0.085 if i == 0 else 0.052, (0, -0.02, h / 2 - 0.13 - i * 0.17 - (0.03 if i else 0)), c, kapur, tebal=0.002, induk=e)
    return e


def jam_dinding(o, c, r=0.22, yaw=0):
    e = D.kosong("jam", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    D.silinder("jam_t", r, 0.05, (0, 0, 0), c, cat("jam_tepi", "#2b2b2e", kasar=0.4), seg=32, sumbu="y", pivot="tengah", induk=e)
    D.cakram("jam_m", r * 0.86, r * 0.86, (0, -0.027, 0), c, cat("jam_muka", "#f6f4ee", kasar=0.5, ao=0), e, seg=32)
    hit = cat("jam_jarum", "#1c1c1e", kasar=0.4, ao=0)
    for i in range(12):
        a = R(i * 30); D.kotak("jam_g", (0.012, 0.004, 0.03 if i % 3 else 0.045), (math.sin(a) * r * 0.72, -0.03, math.cos(a) * r * 0.72), c, hit, induk=e, rot=(0, math.degrees(a), 0))
    D.kotak("jam_j1", (0.016, 0.004, r * 0.5), (0.03, -0.032, r * 0.2), c, hit, induk=e, rot=(0, 25, 0))
    D.kotak("jam_j2", (0.012, 0.004, r * 0.72), (-0.07, -0.034, 0.05), c, hit, induk=e, rot=(0, -60, 0))
    return e


def rak_dinding(o, c, w=1.2, isi=("#c8392b", "#d9a440", "#3f8f5a", "#c8392b", "#e7d9b5", "#3f6fa8"), seed=0):
    rng = random.Random(seed)
    D.kotak("rak", (w, 0.24, 0.03), o, c, cat("kayu_rak", "#b98858", kasar=0.6))
    x = -w / 2 + 0.08
    while x < w / 2 - 0.08:
        wn = rng.choice(isi); h = rng.uniform(0.12, 0.22); r = rng.uniform(0.045, 0.07)
        D.silinder("toples", r, h, P(o, x, 0, 0.015), c, cat("toples_" + wn, wn, kasar=0.4, kilap=0.5), seg=14)
        D.silinder("toples_tutup", r * 0.95, 0.025, P(o, x, 0, 0.015 + h), c, cat("tutup_toples", "#e9e4d6", kasar=0.4), seg=14)
        x += r * 2 + rng.uniform(0.02, 0.06)


def etalase(o, c, w=1.3, d=0.5, h=0.45, seed=1):
    """etalase kaca berisi gorengan, di atas meja konter. o = tengah bawah."""
    rng = random.Random(seed)
    mk = cat("etalase_rangka", "#d6d2c8", kasar=0.35, kilap=0.6)
    kaca = bpy.data.materials.get("kaca_etalase")
    if not kaca:
        kaca = bpy.data.materials.new("kaca_etalase"); kaca.use_nodes = True
        p = kaca.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value = D.lin("#e8f2f2"); p.inputs["Roughness"].default_value = 0.05
        p.inputs["Alpha"].default_value = 0.18
        try: kaca.surface_render_method = "BLENDED"
        except Exception: kaca.blend_method = "BLEND"
    D.kotak("et_alas", (w, d, 0.04), P(o, 0, 0, 0), c, mk, pivot="bawah")
    D.kotak("et_atap", (w, d, 0.03), P(o, 0, 0, h), c, mk, pivot="bawah")
    for dx in (-w / 2, w / 2):
        for dy in (-d / 2, d / 2): D.kotak("et_tiang", (0.025, 0.025, h), P(o, dx, dy, 0), c, mk, pivot="bawah")
    for nm, uk, lc in (("et_kd", (w, 0.01, h), (0, -d / 2, 0)), ("et_kb", (w, 0.01, h), (0, d / 2, 0)), ("et_ks", (0.01, d, h), (-w / 2, 0, 0)), ("et_ks", (0.01, d, h), (w / 2, 0, 0))):
        g = D.kotak(nm, uk, P(o, *lc), c, kaca, pivot="bawah"); g.visible_shadow = False
    D.kotak("et_rak", (w - 0.04, d - 0.04, 0.012), P(o, 0, 0, h * 0.5), c, mk, pivot="bawah").visible_shadow = False
    warna = ("#d6a04a", "#c98a35", "#e0b45e", "#b9752c")
    for lantai in (0.045, h * 0.5 + 0.012):
        for i in range(int(w / 0.09)):
            x = -w / 2 + 0.07 + i * 0.09 + rng.uniform(-0.01, 0.01)
            for j in range(3):
                y = -d / 2 + 0.1 + j * 0.13 + rng.uniform(-0.02, 0.02)
                bongkah("gorengan", (rng.uniform(0.06, 0.09), rng.uniform(0.05, 0.07), rng.uniform(0.03, 0.045)), P(o, x, y, lantai + 0.02), c,
                        cat("goreng_%d" % (i % 4), warna[i % 4], kasar=0.8, variasi=0.12, skala=40), bulat=0.018, seg=1, rot=(rng.uniform(-8, 8), rng.uniform(-8, 8), rng.uniform(0, 180)))


def konter(o, c, panjang=3.2, tinggi=0.95, dalam=0.7, depan="#2f8c86", atas="#eadbbd", yaw=0):
    """meja konter warung/kantin: muka depan panel toska bergaris, alas atas krem. Muka depan menghadap -Y (sebelum yaw)."""
    e = D.kosong("konter", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    md = cat("konter_" + depan, depan, kasar=0.45, kilap=0.45, variasi=0.04)
    mg = cat("konter_g_" + depan, "#226b66", kasar=0.5)
    D.kotak("konter_badan", (panjang, dalam, tinggi - 0.05), (0, 0, 0), c, md, pivot="bawah", induk=e)
    D.kotak("konter_atas", (panjang + 0.08, dalam + 0.1, 0.05), (0, -0.03, tinggi - 0.05), c, cat("konter_atas_" + atas, atas, kasar=0.4, kilap=0.4), bulat=0.012, seg=2, pivot="bawah", induk=e)
    n = int(panjang / 0.42)
    for i in range(n + 1):
        D.kotak("konter_garis", (0.025, 0.012, tinggi - 0.15), (-panjang / 2 + i * panjang / n, -dalam / 2 - 0.006, 0.05), c, mg, pivot="bawah", induk=e)
    D.kotak("konter_kaki", (panjang, 0.012, 0.06), (0, -dalam / 2 - 0.008, 0), c, mg, pivot="bawah", induk=e)
    return e


def meja_panjang(o, c, panjang=2.4, yaw=0, kayu="#c99a63", kaki="#3f7f63"):
    e = D.kosong("meja", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    mk = cat("meja_" + kayu, kayu, kasar=0.55, variasi=0.08, skala=8)
    mkk = cat("kaki_" + kaki, kaki, kasar=0.5)
    D.kotak("meja_a", (panjang, 0.75, 0.05), (0, 0, 0.72), c, mk, bulat=0.01, seg=1, pivot="bawah", induk=e)
    for dx in (-panjang / 2 + 0.12, panjang / 2 - 0.12):
        for dy in (-0.3, 0.3): D.kotak("meja_k", (0.05, 0.05, 0.72), (dx, dy, 0), c, mkk, pivot="bawah", induk=e)
    for dy in (-0.62, 0.62):
        D.kotak("bangku_a", (panjang, 0.28, 0.045), (0, dy, 0.42), c, mk, bulat=0.008, seg=1, pivot="bawah", induk=e)
        for dx in (-panjang / 2 + 0.15, panjang / 2 - 0.15): D.kotak("bangku_k", (0.045, 0.2, 0.42), (dx, dy, 0), c, mkk, pivot="bawah", induk=e)
    return e


def piring(o, c, isi="#f3e7c9"):
    D.silinder("piring", 0.11, 0.02, o, c, cat("piring", "#f4f2ec", kasar=0.3, kilap=0.5), seg=20)
    bongkah("makanan", (0.12, 0.1, 0.04), P(o, 0, 0, 0.035), c, cat("nasi_" + isi, isi, kasar=0.9, variasi=0.1, skala=30), bulat=0.02, seg=1)


def gelas(o, c, isi="#b86a2c"):
    g = D.silinder("gelas", 0.036, 0.11, o, c, cat("gelas_isi_" + isi, isi, kasar=0.2, kilap=0.7), seg=14, r2=0.042)
    return g


def buku(c, warna="#c8473a", w=0.16, h=0.21, tebal=0.03):
    """buku tulis: sampul berwarna + halaman putih menyembul di tiga sisi. Berdiri di bidang XZ (menghadap -Y)."""
    e = D.kosong("buku", coll=c)
    bongkah("buku_sampul", (w, tebal, h), (0, 0, 0), c, cat("sampul_" + warna, warna, kasar=0.6), bulat=0.004, seg=1, induk=e)
    bongkah("buku_isi", (w * 0.96, tebal * 1.06, h * 0.95), (0.006, 0, 0), c, cat("halaman", "#f3efe4", kasar=0.8), bulat=0.002, seg=1, induk=e)
    D.kotak("buku_label", (w * 0.6, 0.002, h * 0.16), (0, -tebal * 0.53, h * 0.18), c, cat("label_buku", "#f3efe4", kasar=0.8), induk=e)
    return e


def figuran(nama, rng, coll, cewek=None):
    """siswa acak berseragam (latar)."""
    cewek = rng.random() < 0.5 if cewek is None else cewek
    if cewek:
        return Boneka(nama, kulit=rng.choice(KULIT), tutup="hijab", warna_tutup="#f1efe9", busana="seragam", rok="#7d8188", lencana=None, coll=coll, seed=rng.randint(0, 9999))
    return Boneka(nama, kulit=rng.choice(KULIT), rambut=rng.choice(["balok", "belah", "balok"]), busana="seragam", lencana=None, coll=coll, seed=rng.randint(0, 9999))


def renceng(a, b, c, n=7, seed=3, warna=("#e23b3b", "#f2b632", "#2f7fd1", "#3aa65a", "#e86aa6", "#f08a2c")):
    """tali dengan untaian jajanan sachet bergantung (warung)."""
    rng = random.Random(seed); a, b = Vector(a), Vector(b)
    D.kawat("tali_renceng", [tuple(a.lerp(b, i / 12) - Vector((0, 0, 0.05 * math.sin(math.pi * i / 12)))) for i in range(13)], r=0.006, coll=c, mat=cat("tali", "#3a3a3a", kasar=0.6))
    for i in range(n):
        p = a.lerp(b, (i + 0.5) / n); wn = rng.choice(warna); k = rng.randint(3, 4)
        for j in range(k):
            s = D.kotak("sachet", (0.075, 0.012, 0.085), (p.x, p.y, p.z - 0.07 - j * 0.09 - 0.05 * math.sin(math.pi * (i + 0.5) / n)), c,
                        cat("sachet_" + wn, wn, kasar=0.35, kilap=0.6, variasi=0.1), rot=(rng.uniform(-6, 6), 0, rng.uniform(-8, 8)))
            yaw = math.degrees(math.atan2((b - a).y, (b - a).x)); s.rotation_euler.z = R(yaw)
            D.kotak("sachet_l", (0.05, 0.013, 0.02), (p.x, p.y, p.z - 0.07 - j * 0.09 - 0.05 * math.sin(math.pi * (i + 0.5) / n) + 0.01), c,
                    cat("sachet_label", "#f6f1e2", kasar=0.4), rot=(0, 0, yaw))


def kipas_dinding(o, c, yaw=0):
    e = D.kosong("kipas", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    mk = cat("kipas_putih", "#ece8de", kasar=0.4, kilap=0.5); mb = cat("kipas_biru", "#5b8fc7", kasar=0.4, kilap=0.5)
    D.kotak("kipas_dudukan", (0.1, 0.12, 0.14), (0, 0.06, 0), c, mk, bulat=0.03, seg=2, induk=e)
    D.silinder("kipas_mesin", 0.07, 0.14, (0, -0.06, 0), c, mk, seg=16, sumbu="y", pivot="tengah", induk=e)
    D.silinder("kipas_ram", 0.24, 0.07, (0, -0.2, 0), c, cat("kipas_ram", "#d9d6cf", kasar=0.5), seg=24, sumbu="y", pivot="tengah", induk=e).display_type = "WIRE"
    for i in range(3):
        D.kotak("kipas_daun", (0.08, 0.01, 0.2), (0, -0.2, 0), c, mb, bulat=0.03, seg=2, induk=e, rot=(0, i * 120, 0))
    return e


def poster(o, c, judul="JAGA KEBERSIHAN", warna="#3f7fbf", w=0.6, h=0.8, yaw=0):
    e = D.kosong("poster", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    D.kotak("poster_k", (w, 0.01, h), (0, 0, 0), c, cat("poster_" + warna, "#f4efe2", kasar=0.8), induk=e)
    D.kotak("poster_a", (w * 0.9, 0.012, h * 0.28), (0, -0.002, h * 0.3), c, cat("poster_w_" + warna, warna, kasar=0.7), induk=e)
    D.teks("poster_t", judul, h * 0.06, (0, -0.012, h * 0.3), c, D.bahan("teks_putih_p", "#ffffff", kasar=0.7), tebal=0.002, induk=e)
    for i in range(4): D.kotak("poster_g", (w * (0.7 - i * 0.08), 0.012, 0.018), (0, -0.002, -h * 0.05 - i * 0.08), c, cat("poster_garis", "#8a8478", kasar=0.8), induk=e)
    return e


def krat(o, c, warna="#d6402f", tumpuk=2, yaw=0):
    m = cat("krat_" + warna, warna, kasar=0.45, kilap=0.45)
    for i in range(tumpuk):
        k = D.kotak("krat", (0.42, 0.32, 0.27), P(o, 0, 0, i * 0.27), c, m, bulat=0.015, seg=1, pivot="bawah"); k.rotation_euler.z = R(yaw)
        for j in range(5):
            d = D.silinder("botol", 0.028, 0.24, P(o, -0.16 + j * 0.08, 0, i * 0.27 + 0.05), c, cat("botol_kaca", "#5d7f45", kasar=0.15, kilap=0.8), seg=10) if i == tumpuk - 1 else None


def kursi_plastik(o, c, warna="#2f74c0", yaw=0):
    e = D.kosong("kursi", o, coll=c); e.rotation_euler = (0, 0, R(yaw)); m = cat("plastik_" + warna, warna, kasar=0.4, kilap=0.5)
    D.kotak("kursi_dudukan", (0.4, 0.4, 0.04), (0, 0, 0.43), c, m, bulat=0.03, seg=2, pivot="bawah", induk=e)
    D.kotak("kursi_sandaran", (0.4, 0.04, 0.35), (0, 0.19, 0.47), c, m, bulat=0.03, seg=2, pivot="bawah", induk=e, rot=(-8, 0, 0))
    for dx in (-0.17, 0.17):
        for dy in (-0.17, 0.17): D.kotak("kursi_kaki", (0.035, 0.035, 0.43), (dx, dy, 0), c, m, pivot="bawah", induk=e, rot=(dy * -30, dx * 30, 0))
    return e


# ------------------------------------------------------------------ lokasi
def kantin(o, c, ct=None, seed=7, figur=True):
    """kantin sekolah. Konter di kanan (muka menghadap -X), meja makan di kiri, jendela nako di dinding kiri.
    Lebar 8 (x), dalam 7 (y), tinggi 3,1. Kembalikan dict(konter_x, figuran, meja): konter_x = x muka depan konter,
    figuran = daftar Boneka (kosong kalau figur=False), meja = titik tengah dua meja makan. Peta: references/set-kalem.md."""
    rng = random.Random(seed); ct = ct or D.koleksi("tokoh")
    W, Dd, H = 8.0, 7.0, 3.1
    D.kotak("lantai", (W + 0.4, Dd + 4, 0.1), P(o, 0, -1.5, -0.05), c, cat("ubin_kantin", "#e8dfcb", kasar=0.35, kilap=0.45, variasi=0.04, skala=1.2, pola="ubin", pola_warna="#cbbd9f", pola_skala=1.6))
    dinding_sekolah(P(o, -W / 2, Dd / 2), P(o, W / 2, Dd / 2), H, c, lubang=[(1.2, 1.1, 0.0, 2.2)])                    # belakang + pintu ke koridor
    dinding_sekolah(P(o, -W / 2, -Dd / 2 - 1.5), P(o, -W / 2, Dd / 2), H, c, lubang=[(1.6, 1.5, 1.0, 2.3), (3.6, 1.5, 1.0, 2.3), (5.6, 1.5, 1.0, 2.3)])
    dinding_sekolah(P(o, W / 2, Dd / 2), P(o, W / 2, -Dd / 2 - 1.5), H, c)
    for i, y in enumerate((-3.5 - 1.5 + 1.6 + 0.75, -3.5 - 1.5 + 3.6 + 0.75, -3.5 - 1.5 + 5.6 + 0.75)):
        jendela_nako(P(o, -W / 2, y, 1.0), 90, 1.5, 1.3, c)
    # plafon + balok
    D.kotak("plafon", (W + 0.4, Dd + 3, 0.08), P(o, 0, -1.0, H), c, cat("plafon", "#f1eee6", kasar=0.9), pivot="bawah")
    for y in (-2.5, -0.5, 1.5, 3.2):
        D.kotak("balok_plafon", (W, 0.22, 0.24), P(o, 0, y, H - 0.24), c, cat("balok_putih", "#f4f1ea", kasar=0.8), pivot="bawah")
    # lampu neon di plafon
    for x in (-2.0, 1.5):
        for y in (-1.5, 1.8):
            D.kotak("neon", (1.0, 0.08, 0.04), P(o, x, y, H - 0.27), c, D.nyala("neon_tl", "#fffdf4", 2.0)).visible_shadow = False
    # konter di kanan, muka menghadap -X
    kx = W / 2 - 1.15
    konter(P(o, kx, 0.6, 0), c, panjang=4.0, tinggi=0.82, yaw=-90)
    etalase_x = P(o, kx - 0.05, 0.1, 0.95)
    _etalase_samping(etalase_x, c, seed)
    # barang di konter
    D.kotak("baki_merah", (0.32, 0.24, 0.06), P(o, kx - 0.1, 1.2, 0.82), c, cat("baki_merah", "#c8392b", kasar=0.5), bulat=0.01, seg=1, pivot="bawah")
    D.silinder("termos", 0.11, 0.38, P(o, kx + 0.05, 1.6, 0.82), c, cat("termos", "#d65a3a", kasar=0.4, kilap=0.5), seg=18)
    D.silinder("termos_t", 0.08, 0.06, P(o, kx + 0.05, 1.6, 1.20), c, cat("tutup_termos", "#efe8d6", kasar=0.4), seg=18)
    for i in range(5): gelas(P(o, kx - 0.15, 2.0 + i * 0.1, 0.82), c, isi=("#b86a2c", "#e2c14d", "#b86a2c", "#cf5b3e", "#b86a2c")[i])
    # dinding belakang konter: papan KANTIN, rak toples, menu
    papan_tulisan(P(o, W / 2 - 0.09, 1.3, 2.35), "KANTIN", 1.6, 0.5, c, yaw=-90)
    for i, z in enumerate((1.55, 1.95)):
        rk = D.kosong("rak_e", P(o, W / 2 - 0.16, 0.2, z), coll=c); rk.rotation_euler = (0, 0, R(-90))
        lama = set(bpy.data.objects)
        rak_dinding((0, 0, 0), c, w=1.5, seed=seed + i)
        for ob in set(bpy.data.objects) - lama:
            if ob.parent is None: ob.parent = rk
    papan_menu(P(o, 2.3, Dd / 2 - 0.1, 1.75), c)
    renceng(P(o, kx - 0.42, -1.3, 2.05), P(o, kx - 0.42, 2.5, 2.05), c, n=8, seed=seed)
    kipas_dinding(P(o, 0.6, Dd / 2 - 0.12, 2.45), c)
    poster(P(o, -0.3, Dd / 2 - 0.09, 1.6), c, "JAGA KEBERSIHAN", "#3f7fbf")
    poster(P(o, 0.55, Dd / 2 - 0.09, 1.55), c, "MAKAN SEHAT", "#d9822b", w=0.5, h=0.65)
    papan_tulisan(P(o, -2.9, Dd / 2 - 0.09, 1.7), "MADING", 1.4, 0.9, c, dasar="#c99a63", bingkai="#7a5233", warna_teks="#7a5233", tinggi_teks=0.12)
    krat(P(o, kx - 0.2, -1.85, 0), c, "#d6402f", 2)
    krat(P(o, kx + 0.3, -1.85, 0), c, "#e8b730", 1)
    for i, (x, y, w) in enumerate(((0.3, 2.4, "#2f74c0"), (-0.6, 2.9, "#d6402f"), (1.4, 3.1, "#2f74c0"))): kursi_plastik(P(o, x, y), c, w, yaw=i * 35)
    jam_dinding(P(o, -1.3, Dd / 2 - 0.1, 2.45), c)
    # pintu ke koridor (terang) di dinding belakang
    D.kotak("koridor_lantai", (1.4, 3, 0.1), P(o, -W / 2 + 1.75, Dd / 2 + 1.5, -0.05), c, cat("ubin_koridor", "#ece4d2", kasar=0.4, pola="ubin", pola_warna="#cdbfa3", pola_skala=1.6))
    D.kotak("koridor_dinding", (3, 0.2, H), P(o, -W / 2 + 1.75, Dd / 2 + 2.6, 0), c, cat("dinding_koridor", "#f3ead4", kasar=0.9), pivot="bawah")
    # meja makan di kiri
    meja = []
    for i, (x, y) in enumerate(((-2.2, -0.6), (-2.2, 1.7))):
        meja_panjang(P(o, x, y, 0), c, panjang=2.6, yaw=90)
        for j in range(3):
            piring(P(o, x + rng.uniform(-0.12, 0.12), y - 0.9 + j * 0.8, 0.77), c, isi=rng.choice(["#f3e7c9", "#e3b45f", "#f0dfb8"]))
            gelas(P(o, x + 0.22, y - 0.7 + j * 0.8, 0.77), c, isi=rng.choice(["#b86a2c", "#cf5b3e"]))
        meja.append(P(o, x, y))
    D.kotak("tong", (0.4, 0.4, 0.6), P(o, -W / 2 + 0.35, Dd / 2 - 0.4, 0), c, cat("tong_hijau", "#3f8f5a", kasar=0.5), bulat=0.05, seg=2, pivot="bawah")
    # figuran: duduk di bangku dan berdiri antre
    fig = []
    if figur:
        for i, (x, y, yaw, duduk) in enumerate(((-2.82, -1.2, 90, True), (-2.82, 0.2, 90, True), (-1.58, -0.3, -90, True), (-2.82, 2.3, 90, True),
                                                 (-1.58, 1.4, -90, True), (-1.58, 2.6, -90, True), (-0.2, 2.6, 160, False), (0.6, 3.0, -150, False))):
            f = figuran(f"fig{i}", rng, ct)
            f.taruh(o[0] + x, o[1] + y, yaw)
            f.pose("duduk" if duduk else "santai")
            if duduk: f.duduk((o[2] if len(o) > 2 else 0) + 0.465)
            f.wajah(rng.choice(["senyum", "netral", "bicara", "senang"]))
            fig.append(f)
    return dict(konter_x=o[0] + kx - 0.45, figuran=fig, meja=meja)


def _etalase_samping(o, c, seed):
    """etalase memanjang searah konter (sumbu y), muka kaca menghadap -X."""
    e = D.kosong("etalase", o, coll=c); e.rotation_euler = (0, 0, R(-90))
    lama = set(bpy.data.objects)
    etalase((0, 0, 0), c, w=1.3, d=0.45, h=0.42, seed=seed)
    for ob in set(bpy.data.objects) - lama:
        if ob.parent is None and ob is not e: ob.parent = e


# ================================================================== RUMAH: DAPUR
def tabung_gas(o, c):
    m = cat("gas_hijau", "#5f9e3a", kasar=0.4, kilap=0.5)
    D.bola("gas_badan", 0.15, P(o, 0, 0, 0.2), c, m, skala=(1, 1, 1.15))
    D.silinder("gas_kaki", 0.11, 0.06, P(o, 0, 0, 0.0), c, m, seg=16)
    D.silinder("gas_leher", 0.045, 0.06, P(o, 0, 0, 0.36), c, m, seg=12)
    D.kotak("gas_reg", (0.07, 0.05, 0.04), P(o, 0, 0, 0.43), c, cat("regulator", "#c9c6bd", kasar=0.3, kilap=0.7), bulat=0.01, seg=1)


def kompor(o, c, wajan=True):
    """kompor gas dua tungku (hitam) + wajan. o = tengah bawah di atas meja."""
    mh = cat("kompor_hitam", "#2a2a2d", kasar=0.35, kilap=0.6)
    D.kotak("kompor", (0.62, 0.36, 0.09), o, c, mh, bulat=0.015, seg=2, pivot="bawah")
    for dx in (-0.16, 0.16):
        D.silinder("tungku", 0.07, 0.025, P(o, dx, 0, 0.09), c, cat("tungku", "#4a4a4e", kasar=0.3, kilap=0.7), seg=18)
        D.silinder("tombol", 0.018, 0.02, P(o, dx, -0.19, 0.045), c, cat("tombol", "#d8d4c8", kasar=0.4), seg=10, sumbu="y", pivot="tengah")
    if wajan:
        mw = cat("wajan", "#3b3b40", kasar=0.3, kilap=0.7)
        D.silinder("wajan", 0.16, 0.07, P(o, -0.16, 0, 0.115), c, mw, seg=24, r2=0.19)
        D.kotak("wajan_gagang", (0.22, 0.03, 0.025), P(o, -0.16 - 0.28, 0, 0.17), c, cat("gagang_kayu", "#6b4428", kasar=0.6), bulat=0.01, seg=1)
        D.silinder("panci", 0.12, 0.15, P(o, 0.16, 0, 0.115), c, cat("panci", "#c9c9cc", kasar=0.25, kilap=0.8), seg=20)


def rak_piring(o, c, seed=4):
    rng = random.Random(seed); mr = cat("rak_piring", "#d7d9db", kasar=0.3, kilap=0.7)
    D.kotak("rak_alas", (0.5, 0.3, 0.03), o, c, mr, pivot="bawah")
    for dx in (-0.24, 0.24):
        for dy in (-0.14, 0.14): D.kotak("rak_tiang", (0.015, 0.015, 0.35), P(o, dx, dy, 0), c, mr, pivot="bawah")
    for i in range(7):
        D.silinder("piring_rak", 0.11, 0.012, P(o, -0.2 + i * 0.065, 0, 0.14), c, cat("piring_" + str(i % 3), ("#f4f2ec", "#cfe2ef", "#f2d9c9")[i % 3], kasar=0.3, kilap=0.5), seg=20, sumbu="x", pivot="tengah")
    for i in range(3):
        D.silinder("gelas_rak", 0.035, 0.1, P(o, 0.05 + i * 0.08, 0.1, 0.03), c, cat("gelas_rak", "#e8f0f0", kasar=0.15, kilap=0.8), seg=12)


def tudung_saji(o, c, warna="#d64a63"):
    m = cat("tudung_" + warna, warna, kasar=0.5, kilap=0.3, pola="garis", pola_warna=_gelap_hex(warna), pola_skala=14)
    D.bola("tudung", 0.24, P(o, 0, 0, 0), c, m, skala=(1, 1, 0.55))
    D.silinder("tudung_pegangan", 0.025, 0.04, P(o, 0, 0, 0.13), c, cat("tudung_peg", "#f2e6c9", kasar=0.5), seg=10)


def _gelap_hex(h, k=0.75):
    h = h.lstrip("#"); return "#%02x%02x%02x" % tuple(int(int(h[i:i + 2], 16) * k) for i in (0, 2, 4))


def lampu_gantung(o, c, watt=60, warna="#ffc98a", kap="#3f6e5c"):
    D.kawat("kabel_lampu", [P(o, 0, 0, 0.0), P(o, 0, 0, 0.7)], r=0.006, coll=c, mat=cat("kabel", "#222222"))
    D.silinder("kap_lampu", 0.2, 0.14, P(o, 0, 0, 0.0), c, cat("kap_" + kap, kap, kasar=0.4, kilap=0.5), seg=20, r2=0.05, pivot="bawah")
    D.bola("bohlam", 0.055, P(o, 0, 0, -0.005), c, D.nyala("bohlam", "#fff1d0", 6.0)).visible_shadow = False
    return D.lampu("lampu_gantung", P(o, 0, 0, -0.12), warna, watt, r=0.08, coll=c)


def kalender(o, c, yaw=0, warna="#c8392b"):
    e = D.kosong("kalender", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    D.kotak("kal_k", (0.32, 0.01, 0.46), (0, 0, 0), c, cat("kal_kertas", "#f5f1e6", kasar=0.8), induk=e)
    D.kotak("kal_a", (0.3, 0.012, 0.14), (0, -0.001, 0.14), c, cat("kal_" + warna, warna, kasar=0.7), induk=e)
    for r in range(4):
        for k in range(5): D.kotak("kal_t", (0.03, 0.012, 0.022), (-0.11 + k * 0.055, -0.002, 0.0 - r * 0.05), c, cat("kal_angka", "#7a756b", kasar=0.8), induk=e)


def dapur(o, c, ct=None, seed=12):
    """dapur rumah. Meja dapur + kompor + bak cuci di dinding belakang (jendela di atasnya), meja makan bertaplak
    kotak-kotak di tengah, kulkas di kanan. Lebar 5, dalam 4,6, tinggi 2,8. Kembalikan dict(kompor, meja) (titik lantai).
    Peta: references/set-kalem.md."""
    rng = random.Random(seed)
    W, Dd, H = 5.0, 4.6, 2.8
    D.kotak("lantai_dapur", (W + 0.4, Dd + 3, 0.1), P(o, 0, -1.0, -0.05), c, cat("keramik_dapur", "#d8c7a8", kasar=0.4, kilap=0.4, pola="ubin", pola_warna="#b9a684", pola_skala=2.1))
    md = cat("dinding_dapur", "#e7dcc1", kasar=0.9, skala=1.5)
    mt = cat("keramik_dinding", "#e9eef0", kasar=0.25, kilap=0.6, pola="ubin_xz", pola_warna="#b9c9d1", pola_skala=3.1)
    mtb = cat("keramik_dinding_s", "#e9eef0", kasar=0.25, kilap=0.6, pola="ubin_yz", pola_warna="#b9c9d1", pola_skala=3.1)
    # dinding belakang dengan lubang jendela di atas bak cuci
    jx0 = 0.3; jw = 1.2
    for x0, x1 in ((-W / 2, jx0 - jw / 2), (jx0 + jw / 2, W / 2)):
        D.kotak("dinding_b", (x1 - x0, 0.15, H), P(o, (x0 + x1) / 2, Dd / 2 + 0.075, 0), c, md, pivot="bawah")
    D.kotak("dinding_b", (jw, 0.15, 1.15), P(o, jx0, Dd / 2 + 0.075, 0), c, md, pivot="bawah")
    D.kotak("dinding_b", (jw, 0.15, H - 2.15), P(o, jx0, Dd / 2 + 0.075, 2.15), c, md, pivot="bawah")
    for x0, x1, z0, z1 in ((-W / 2, jx0 - jw / 2, 0, 1.65), (jx0 + jw / 2, W / 2, 0, 1.65), (jx0 - jw / 2, jx0 + jw / 2, 0, 1.15)):
        D.kotak("keramik_b", (x1 - x0, 0.01, z1 - z0), P(o, (x0 + x1) / 2, Dd / 2 - 0.005, z0), c, mt, pivot="bawah")
    # jendela + gorden
    mk = cat("kusen_kayu", "#8a5a36", kasar=0.6)
    for dz in (1.15, 2.15): D.kotak("kusen", (jw, 0.12, 0.05), P(o, jx0, Dd / 2 + 0.06, dz), c, mk)
    for dx in (-jw / 2, 0, jw / 2): D.kotak("kusen", (0.05, 0.12, 1.0), P(o, jx0 + dx, Dd / 2 + 0.06, 1.15), c, mk, pivot="bawah")
    for dx in (-jw / 2 + 0.12, jw / 2 - 0.12):
        D.kotak("gorden", (0.28, 0.04, 0.9), P(o, jx0 + dx, Dd / 2 - 0.03, 1.25), c, cat("gorden", "#e8c96a", kasar=0.9, pola="garis", pola_warna="#d9b04e", pola_skala=40), bulat=0.02, seg=2, pivot="bawah")
    D.kotak("luar_terang", (3, 0.1, 3), P(o, jx0, Dd / 2 + 2.5, 0.5), c, D.nyala("luar_dapur", "#f6efdc", 1.6), pivot="bawah").visible_shadow = False
    for s in (-1, 1):
        D.kotak("dinding_s", (0.15, Dd + 2, H), P(o, s * (W / 2 + 0.075), -0.6, 0), c, md, pivot="bawah")
        D.kotak("keramik_s", (0.01, Dd, 1.65), P(o, s * (W / 2 - 0.005), 0, 0), c, mtb, pivot="bawah")
    D.kotak("plafon_dapur", (W + 0.4, Dd + 2, 0.06), P(o, 0, -0.6, H), c, cat("plafon_triplek", "#e9e1cf", kasar=0.9, pola="ubin", pola_warna="#cfc3a8", pola_skala=1.0), pivot="bawah")
    # meja dapur sepanjang dinding belakang
    mm = cat("meja_dapur", "#e4e0d6", kasar=0.3, kilap=0.5, pola="ubin", pola_warna="#c6c0b2", pola_skala=4.0)
    D.kotak("meja_dapur", (3.6, 0.6, 0.82), P(o, -0.3, Dd / 2 - 0.3, 0), c, cat("meja_dapur_badan", "#cfc6b3", kasar=0.6), pivot="bawah")
    D.kotak("meja_dapur_a", (3.66, 0.64, 0.05), P(o, -0.3, Dd / 2 - 0.32, 0.82), c, mm, pivot="bawah")
    for i in range(4):
        D.kotak("pintu_lemari", (0.82, 0.02, 0.62), P(o, -1.8 + i * 0.95, Dd / 2 - 0.61, 0.1), c, cat("lemari_dapur", "#7fa9a0", kasar=0.5), bulat=0.01, seg=1, pivot="bawah")
        D.kotak("pegangan", (0.12, 0.02, 0.02), P(o, -1.8 + i * 0.95, Dd / 2 - 0.63, 0.62), c, cat("pegangan", "#d5d1c6", kasar=0.3, kilap=0.7))
    kompor(P(o, -1.3, Dd / 2 - 0.32, 0.87), c)
    D.kotak("bak_cuci", (0.6, 0.45, 0.04), P(o, jx0, Dd / 2 - 0.32, 0.86), c, cat("bak_stainless", "#bfc3c6", kasar=0.2, kilap=0.8), pivot="bawah")
    D.silinder("keran", 0.015, 0.25, P(o, jx0, Dd / 2 - 0.1, 0.87), c, cat("keran", "#c9cccf", kasar=0.2, kilap=0.9), seg=10)
    rak_piring(P(o, jx0 + 0.75, Dd / 2 - 0.32, 0.87), c)
    D.silinder("rice_cooker", 0.15, 0.22, P(o, 1.35, Dd / 2 - 0.3, 0.87), c, cat("ricecooker", "#f1eee6", kasar=0.3, kilap=0.6), seg=20)
    D.bola("rice_cooker_t", 0.15, P(o, 1.35, Dd / 2 - 0.3, 1.09), c, cat("ricecooker_t", "#e2a3b4", kasar=0.3, kilap=0.6), skala=(1, 1, 0.35))
    for i, w in enumerate(("#c8392b", "#e2b44a", "#6b8f3a", "#8a5a36", "#e8e0cc")):
        D.silinder("bumbu", 0.035, 0.11, P(o, -0.75 + i * 0.09, Dd / 2 - 0.15, 0.87), c, cat("bumbu_" + w, w, kasar=0.4, kilap=0.5), seg=12)
    tabung_gas(P(o, -1.3, Dd / 2 - 0.85, 0), c)
    # rak dinding + gantungan alat masak
    D.kotak("rak_bumbu", (1.0, 0.2, 0.03), P(o, -1.5, Dd / 2 - 0.1, 1.85), c, cat("kayu_rak", "#b98858", kasar=0.6))
    for i in range(5): D.silinder("toples_d", 0.05, 0.14, P(o, -1.9 + i * 0.2, Dd / 2 - 0.1, 1.865), c, cat("toples_d" + str(i % 3), ("#d94f3d", "#e8c055", "#f2ede0")[i % 3], kasar=0.4), seg=12)
    for i in range(4):
        D.kotak("sutil", (0.05, 0.01, 0.28), P(o, -0.75 + i * 0.12, Dd / 2 - 0.03, 1.4), c, cat("sutil", "#9a9a9e", kasar=0.3, kilap=0.7), bulat=0.008, seg=1)
    # kulkas kanan, kalender, jam
    D.kotak("kulkas", (0.7, 0.66, 1.65), P(o, W / 2 - 0.45, 0.6, 0), c, cat("kulkas", "#d9e4e6", kasar=0.3, kilap=0.6), bulat=0.05, seg=2, pivot="bawah")
    D.kotak("kulkas_g", (0.02, 0.03, 0.45), P(o, W / 2 - 0.82, 0.6, 1.1), c, cat("pegangan", "#d5d1c6"), pivot="bawah")
    for i, w in enumerate(("#e85a4f", "#3f8fd1", "#f2b632")): D.kotak("magnet", (0.07, 0.01, 0.07), P(o, W / 2 - 0.82, 0.45 + i * 0.15, 1.35 - i * 0.12), c, cat("magnet_" + w, w), bulat=0.01, seg=1)
    kalender(P(o, -W / 2 + 0.01, 0.4, 1.75), c, yaw=90)
    jam_dinding(P(o, -0.9, Dd / 2 - 0.02, 2.25), c, r=0.17)
    # meja makan + taplak kotak-kotak + tudung saji + kursi
    mtk = cat("taplak", "#f2efe6", kasar=0.85, pola="kotak", pola_warna="#5f9e7a", pola_skala=9)
    D.kotak("meja_makan", (1.5, 0.9, 0.05), P(o, -0.2, -0.2, 0.72), c, mtk, bulat=0.01, seg=1, pivot="bawah")
    D.kotak("taplak_jatuh", (1.56, 0.96, 0.18), P(o, -0.2, -0.2, 0.58), c, mtk, bulat=0.01, seg=1, pivot="bawah")
    for dx in (-0.65, 0.45):
        for dy in (-0.33, 0.33): D.kotak("kaki_meja", (0.05, 0.05, 0.58), P(o, -0.2 + dx, -0.2 + dy, 0), c, cat("kayu_meja", "#8a5a36", kasar=0.6), pivot="bawah")
    tudung_saji(P(o, -0.35, -0.15, 0.77), c)
    D.silinder("teko", 0.07, 0.18, P(o, 0.2, -0.05, 0.77), c, cat("teko", "#e9e5dc", kasar=0.3, kilap=0.6), seg=16, r2=0.055)
    for dx in (0.05, 0.32): gelas(P(o, dx, -0.42, 0.77), c, isi="#b86a2c")
    for i, (dx, dy, yaw) in enumerate(((-0.95, -0.2, 90), (0.7, -0.2, -90), (-0.2, 0.42, 0))):
        kr = D.kosong("kursi_kayu", P(o, -0.2 + dx + 0.2, dy, 0), coll=c); kr.rotation_euler = (0, 0, R(yaw))
        mkk = cat("kayu_kursi", "#9a6a40", kasar=0.6)
        D.kotak("kursi_d", (0.42, 0.42, 0.04), (0, 0, 0.44), c, mkk, pivot="bawah", induk=kr)
        D.kotak("kursi_s", (0.42, 0.04, 0.45), (0, 0.2, 0.48), c, mkk, pivot="bawah", induk=kr)
        for kx in (-0.18, 0.18):
            for ky in (-0.18, 0.18): D.kotak("kursi_k", (0.04, 0.04, 0.44), (kx, ky, 0), c, mkk, pivot="bawah", induk=kr)
    lampu_gantung(P(o, -0.2, -0.2, 2.1), c, watt=45)
    return dict(kompor=P(o, -1.3, Dd / 2 - 0.9, 0), meja=P(o, -0.2, -0.2, 0))


# ================================================================== GANG KAMPUNG
def rumah_gang(o, c, yaw=0, warna="#efe6d2", pintu="#6f8f6a", atap="#b5523a", seed=0, lebar=4.2, nyala=False):
    """muka rumah petak di sisi gang (menghadap -Y sebelum yaw): teras bertiang putih, atap genteng menjorok,
    pintu + jendela berteralis, pagar tembok rendah. o = tengah bawah garis pagar."""
    rng = random.Random(seed)
    e = D.kosong("rumah", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    md = cat("rumah_" + warna, warna, kasar=0.9, variasi=0.06, skala=1.2)
    mp = cat("tiang_putih", "#f2eee4", kasar=0.7)
    ma = cat("genteng_" + atap, atap, kasar=0.75, pola="garis", pola_warna=_gelap_hex(atap, 0.72), pola_skala=7.5, variasi=0.1)
    # dinding depan rumah (mundur 1,6 dari pagar)
    D.kotak("dinding_rumah", (lebar, 0.2, 2.8), (0, 1.7, 0), c, md, pivot="bawah", induk=e)
    D.kotak("dinding_bawah", (lebar, 0.02, 0.6), (0, 1.59, 0), c, cat("plint_" + warna, _gelap_hex(warna, 0.82), kasar=0.7), pivot="bawah", induk=e)
    D.kotak("teras", (lebar, 1.6, 0.18), (0, 0.85, 0), c, cat("teras_keramik", "#c9b79a", kasar=0.4, pola="ubin", pola_warna="#a8977a", pola_skala=2.5), pivot="bawah", induk=e)
    px = rng.uniform(-0.6, 0.6)
    D.kotak("pintu", (0.85, 0.06, 2.0), (px - 0.8, 1.58, 0.18), c, cat("pintu_" + pintu, pintu, kasar=0.55), bulat=0.01, seg=1, pivot="bawah", induk=e)
    D.kotak("kusen_pintu", (0.95, 0.04, 2.08), (px - 0.8, 1.6, 0.18), c, cat("kusen_tua", "#6b4428", kasar=0.6), pivot="bawah", induk=e)
    kaca = D.nyala("jendela_malam", "#ffcf85", 2.2) if nyala else cat("kaca_gelap", "#3e4c55", kasar=0.15, kilap=0.8)
    D.kotak("jendela_r", (1.1, 0.04, 0.9), (px + 0.65, 1.585, 1.0), c, kaca, pivot="bawah", induk=e).visible_shadow = not nyala
    for i in range(5): D.kotak("teralis", (0.025, 0.04, 0.9), (px + 0.65 - 0.44 + i * 0.22, 1.56, 1.0), c, cat("teralis", "#2f3a33", kasar=0.4), pivot="bawah", induk=e)
    D.kotak("kusen_j", (1.2, 0.05, 1.0), (px + 0.65, 1.595, 0.95), c, cat("kusen_tua", "#6b4428"), pivot="bawah", induk=e)
    # tiang teras + atap
    for dx in (-lebar / 2 + 0.15, lebar / 2 - 0.15): D.kotak("tiang", (0.16, 0.16, 2.45), (dx, 0.15, 0.18), c, mp, bulat=0.01, seg=1, pivot="bawah", induk=e)
    D.kotak("atap", (lebar + 0.3, 2.3, 0.08), (0, 0.85, 2.75), c, ma, pivot="bawah", induk=e, rot=(-16, 0, 0))
    D.kotak("lisplang", (lebar + 0.3, 0.04, 0.16), (0, -0.28, 2.42), c, cat("lisplang", "#f2eee4", kasar=0.7), pivot="bawah", induk=e)
    D.kotak("atap_atas", (lebar + 0.3, 2.4, 0.08), (0, 2.9, 3.35), c, ma, pivot="bawah", induk=e, rot=(16, 0, 0))
    D.kotak("dinding_atas", (lebar, 0.2, 0.8), (0, 1.75, 2.75), c, md, pivot="bawah", induk=e)
    # pagar tembok rendah + gerbang besi
    D.kotak("pagar", (lebar * 0.36, 0.14, 0.95), (-lebar * 0.32, 0, 0), c, md, pivot="bawah", induk=e)
    D.kotak("pagar_t", (lebar * 0.38, 0.18, 0.06), (-lebar * 0.32, 0, 0.95), c, mp, pivot="bawah", induk=e)
    D.kotak("pagar", (lebar * 0.2, 0.14, 0.95), (lebar * 0.4, 0, 0), c, md, pivot="bawah", induk=e)
    mg = cat("gerbang_" + pintu, _gelap_hex(pintu, 0.7), kasar=0.45, kilap=0.4)
    D.kotak("gerbang_a", (lebar * 0.42, 0.04, 0.04), (lebar * 0.09, 0, 1.0), c, mg, induk=e)
    D.kotak("gerbang_b", (lebar * 0.42, 0.04, 0.04), (lebar * 0.09, 0, 0.12), c, mg, induk=e)
    for i in range(9): D.kotak("gerbang_j", (0.025, 0.03, 0.9), (lebar * 0.09 - lebar * 0.2 + i * lebar * 0.05, 0, 0.12), c, mg, pivot="bawah", induk=e)
    # pot tanaman di teras / atas pagar
    for i in range(rng.randint(1, 3)):
        x = rng.uniform(-lebar * 0.45, -lebar * 0.15)
        D.silinder("pot", 0.1, 0.16, (x, 0.35, 0.18), c, cat("pot_tanah", "#a8553a", kasar=0.7), seg=12, r2=0.12, induk=e)
        D.bola("daun_pot", 0.17, (x, 0.35, 0.45), c, cat("daun_" + str(i % 2), ("#4c8a3a", "#5f9e46")[i % 2], kasar=0.7, variasi=0.15, skala=9), skala=(1, 1, 0.9), kasar=True, induk=e)
    return e


def tiang_listrik(o, c, h=6.5):
    D.silinder("tiang_listrik", 0.08, h, o, c, cat("tiang_beton", "#b9b4a8", kasar=0.8), seg=10, r2=0.06)
    D.kotak("lengan_tiang", (1.2, 0.06, 0.06), P(o, 0, 0, h - 0.4), c, cat("besi_tua", "#4a4a4a", kasar=0.6))
    return P(o, 0, 0, h - 0.35)


def pohon_bulat(o, c, h=3.2, r=1.3, seed=0, warna=("#4f8a3c", "#5e9a45", "#447a35")):
    rng = random.Random(seed)
    D.silinder("batang", 0.12, h * 0.6, o, c, cat("batang", "#6b4a32", kasar=0.8), seg=8, r2=0.08)
    for i in range(4):
        D.bola("tajuk", r * rng.uniform(0.55, 0.8), P(o, rng.uniform(-0.5, 0.5) * r, rng.uniform(-0.5, 0.5) * r, h * 0.62 + rng.uniform(0, 0.6) * r), c,
               cat("tajuk_" + str(i % 3), warna[i % 3], kasar=0.8, variasi=0.18, skala=6), kasar=True)


def genangan(o, c, rx, ry, seed=0):
    """genangan air: datar mengilap sedikit di atas jalan."""
    m = bpy.data.materials.get("genangan")
    if not m:
        m = bpy.data.materials.new("genangan"); m.use_nodes = True
        p = m.node_tree.nodes["Principled BSDF"]; p.inputs["Base Color"].default_value = D.lin("#6f7a80"); p.inputs["Roughness"].default_value = 0.04
        p.inputs["Specular IOR Level"].default_value = 0.9
    rng = random.Random(seed)
    import bmesh
    bm = bmesh.new(); vs = []
    for i in range(18):
        a = i / 18 * math.tau; k = rng.uniform(0.7, 1.15)
        vs.append(bm.verts.new((math.cos(a) * rx * k, math.sin(a) * ry * k, 0)))
    bm.faces.new(vs); me = bpy.data.meshes.new("genangan"); bm.to_mesh(me); bm.free()
    ob = D._obj("genangan", me, c, m); ob.location = P(o, 0, 0, 0.012); ob.visible_shadow = False
    return ob


def gang(o, c, ct=None, panjang=26.0, lebar=2.6, seed=21, basah=True, nyala=False):
    """gang sempit beton di sepanjang sumbu +Y dari o; deret rumah di kedua sisi, got di tepi, tiang dan kabel,
    pohon di belakang. Kembalikan dict(tengah) = titik tengah gang. Peta: references/set-kalem.md."""
    rng = random.Random(seed)
    # beton basah: lebih gelap dan mengilap memantulkan langit (acuan gang habis hujan)
    mb = cat("beton_gang", "#a3a198" if basah else "#b9b5aa", kasar=0.42 if basah else 0.8, kilap=0.5 if basah else 0.28, variasi=0.16 if basah else 0.10, skala=0.8,
             pola="ubin", pola_warna="#8a887f" if basah else "#9d998e", pola_skala=0.9)
    D.kotak("jalan_gang", (lebar, panjang, 0.1), P(o, 0, panjang / 2, -0.05), c, mb)
    D.kotak("tanah", (60, panjang + 30, 0.1), P(o, 0, panjang / 2, -0.07), c, cat("tanah_rumput", "#6f8f4a", kasar=0.9))
    mgot = cat("got", "#5f625e", kasar=0.6); mtp = cat("tepi_got", "#cfcac0", kasar=0.8)
    for s in (-1, 1):
        D.kotak("got", (0.35, panjang, 0.02), P(o, s * (lebar / 2 + 0.175), panjang / 2, -0.12), c, mgot)
        D.kotak("tepi_got", (0.08, panjang, 0.12), P(o, s * (lebar / 2 + 0.39), panjang / 2, -0.12), c, mtp, pivot="bawah")
        for i in range(int(panjang / 3)):
            D.kotak("tutup_got", (0.36, 0.6, 0.03), P(o, s * (lebar / 2 + 0.175), 1.2 + i * 3.0, -0.02), c, cat("tutup_got", "#8f8b82", kasar=0.8), bulat=0.01, seg=1)
    warna = ("#efe6d2", "#d9e6d2", "#f0dcc4", "#dfe3ea", "#f2e9c2", "#e8d4d0")
    pintu = ("#6f8f6a", "#3f6f9a", "#8a5a36", "#7a8f3a", "#a84a3a")
    atap = ("#b5523a", "#a8483a", "#9a4a36", "#b8603f")
    y = 1.0; i = 0
    while y < panjang - 2:
        lw = rng.uniform(3.6, 4.6)
        for s in (-1, 1):
            rumah_gang(P(o, s * (lebar / 2 + 0.5), y + lw / 2), c, yaw=-90 * s, warna=warna[(i + (s > 0)) % len(warna)], pintu=rng.choice(pintu), atap=rng.choice(atap), seed=seed + i * 7 + s, lebar=lw, nyala=nyala and (i + (s > 0)) % 2 == 0)
        y += lw + 0.15; i += 1
    # tiang listrik + kabel melintang
    tops = []
    for k in range(4):
        s = 1 if k % 2 else -1
        tops.append(tiang_listrik(P(o, s * (lebar / 2 + 0.25), 3 + k * 6.5), c))
    mk = cat("kabel", "#222222")
    for a, b in zip(tops, tops[1:]):
        for dz in (0, -0.25, -0.5):
            D.kawat("kabel", D.lengkung(P(a, 0, 0, dz), P(b, 0, 0, dz), 0.35 + rng.uniform(0, 0.2)), r=0.008, coll=c, mat=mk)
    for k in range(6):
        pohon_bulat(P(o, rng.choice((-1, 1)) * rng.uniform(5.5, 8), 2 + k * 4.2), c, h=rng.uniform(3.5, 5), r=rng.uniform(1.4, 2.0), seed=k)
    if basah:
        for k in range(16):
            genangan(P(o, rng.uniform(-1.0, 1.0), 1.2 + k * 1.5), c, rng.uniform(0.3, 0.9), rng.uniform(0.4, 1.4), seed=k)
        md = [cat("daun_" + w, w, kasar=0.7) for w in ("#a8743a", "#7d8a3c", "#c29a4a")]
        for k in range(40):                                # daun basah berserakan
            D.kotak("daun", (0.05, 0.03, 0.004), P(o, rng.uniform(-1.2, 1.2), rng.uniform(1, panjang - 2), 0.003), c, rng.choice(md), rot=(0, 0, rng.uniform(0, 180)))
    # motor parkir + ember + sandal
    motor(P(o, lebar / 2 - 0.45, 7.5), c, yaw=0)
    D.silinder("ember", 0.14, 0.24, P(o, -lebar / 2 + 0.3, 4.4), c, cat("ember", "#3f8fd1", kasar=0.4, kilap=0.5), seg=14, r2=0.17)
    return dict(tengah=P(o, 0, panjang / 2))


def payung(c, warna="#3d5f9a", r=0.55):
    """payung lipat terbuka: kanopi segi delapan + gagang. Pivot di genggaman, gagang ke +Z."""
    e = D.kosong("payung", (0, 0, 0), coll=c)
    D.silinder("gagang_payung", 0.012, 0.78, (0, 0, -0.05), c, cat("gagang_payung", "#2a2a2c", kasar=0.5), seg=8, induk=e)
    D.silinder("kanopi", r, 0.2, (0, 0, 0.58), c, cat("payung_" + warna, warna, kasar=0.45, kilap=0.4), seg=8, r2=0.03, induk=e)
    return e


def motor(o, c, yaw=0, warna="#c8392b"):
    """motor bebek sederhana (parkir)."""
    e = D.kosong("motor", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    mh = cat("ban", "#1e1e20", kasar=0.8); mb = cat("motor_" + warna, warna, kasar=0.35, kilap=0.6)
    for dy in (-0.62, 0.62): D.silinder("ban", 0.26, 0.09, (0, dy, 0.26), c, mh, seg=20, sumbu="x", pivot="tengah", induk=e)
    D.kotak("bodi", (0.28, 1.0, 0.32), (0, 0.05, 0.5), c, mb, bulat=0.1, seg=2, induk=e)
    D.kotak("jok", (0.28, 0.62, 0.1), (0, 0.18, 0.72), c, cat("jok", "#202024", kasar=0.6), bulat=0.04, seg=2, induk=e)
    D.kotak("tameng", (0.32, 0.12, 0.5), (0, -0.48, 0.72), c, mb, bulat=0.05, seg=2, induk=e, rot=(-15, 0, 0))
    D.kotak("setang", (0.62, 0.05, 0.05), (0, -0.52, 1.05), c, cat("besi_tua", "#4a4a4a"), induk=e)
    D.bola("lampu_motor", 0.06, (0, -0.58, 0.95), c, cat("lampu_motor", "#f2efe0", kasar=0.2, kilap=0.8), induk=e)


# ================================================================== POS RONDA (malam)
def pos_ronda(o, c, yaw=0):
    """pos ronda kayu: bale-bale, empat tiang, atap seng miring, dinding setengah bambu, kentongan, bohlam."""
    e = D.kosong("pos_ronda", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    mk = cat("kayu_pos", "#8a5a36", kasar=0.7, variasi=0.1, skala=6); mkg = cat("kayu_pos_g", "#6b4428", kasar=0.7)
    mbb = cat("bambu", "#c9a464", kasar=0.7, pola="garis", pola_warna="#a8843f", pola_skala=40)
    D.kotak("bale", (2.4, 1.6, 0.08), (0, 0, 0.5), c, mk, pivot="bawah", induk=e)
    for dx in (-1.15, 1.15):
        for dy in (-0.75, 0.75):
            D.kotak("tiang_pos", (0.1, 0.1, 2.3 if dy > 0 else 2.55), (dx, dy, 0), c, mkg, pivot="bawah", induk=e)
            D.kotak("kaki_bale", (0.08, 0.08, 0.5), (dx * 0.8, dy * 0.8, 0), c, mkg, pivot="bawah", induk=e)
    D.kotak("dinding_bambu", (2.4, 0.05, 0.8), (0, 0.76, 0.58), c, mbb, pivot="bawah", induk=e)
    for s in (-1, 1): D.kotak("dinding_bambu_s", (0.05, 1.5, 0.45), (s * 1.2, 0, 0.58), c, mbb, pivot="bawah", induk=e)
    ms = cat("seng", "#9aa2a6", kasar=0.4, kilap=0.6, pola="garis", pola_warna="#7c8488", pola_skala=60)
    D.kotak("atap_seng", (2.9, 2.2, 0.03), (0, -0.05, 2.43), c, ms, induk=e, rot=(-7, 0, 0))
    D.kotak("balok_atap", (2.5, 0.08, 0.1), (0, -0.7, 2.45), c, mkg, induk=e)
    # kentongan bergantung di depan
    D.kawat("tali_k", [(0.85, -0.75, 2.4), (0.85, -0.75, 1.85)], r=0.008, coll=c, mat=cat("tali", "#3a3a3a")).parent = e
    D.silinder("kentongan", 0.08, 0.55, (0.85, -0.75, 1.3), c, cat("kentongan", "#7a4a2a", kasar=0.6), seg=12, induk=e)
    D.kotak("celah_k", (0.03, 0.02, 0.35), (0.85, -0.83, 1.4), c, cat("celah", "#2a1a10"), induk=e)
    D.kotak("papan_pos", (1.0, 0.03, 0.26), (-0.2, -0.78, 2.18), c, cat("papan_pos", "#f0e6c8", kasar=0.7), induk=e)
    D.teks("papan_pos_t", "POS RONDA RT 04", 0.08, (-0.2, -0.8, 2.18), c, D.bahan("teks_pos", "#7a2a1a", kasar=0.6), tebal=0.004, induk=e)
    # tumpukan sarung + termos + gelas kopi di bale
    D.kotak("sarung_tumpuk", (0.5, 0.35, 0.14), (-0.75, 0.3, 0.58), c, cat("sarung_tumpuk", "#4a5f8a", kasar=0.9, pola="kotak", pola_warna="#a8483a", pola_skala=10), bulat=0.05, seg=2, pivot="bawah", induk=e)
    D.silinder("termos_pos", 0.07, 0.3, (0.5, 0.4, 0.58), c, cat("termos_biru", "#3f6fa8", kasar=0.4, kilap=0.5), seg=14, induk=e)
    D.silinder("gelas_kopi", 0.035, 0.08, (0.3, 0.2, 0.58), c, cat("gelas_kopi", "#e8e2d2", kasar=0.3), seg=12, induk=e)
    D.kotak("papan_catur", (0.36, 0.36, 0.02), (0.05, -0.15, 0.58), c, cat("catur", "#e6dcc6", kasar=0.6, pola="kotak", pola_warna="#5a3a22", pola_skala=11), pivot="bawah", induk=e)
    # bohlam di bawah atap
    D.kawat("kabel_b", [(0, 0, 2.38), (0, 0, 2.1)], r=0.005, coll=c, mat=cat("kabel", "#222222")).parent = e
    D.bola("bohlam_pos", 0.06, (0, 0, 2.06), c, D.nyala("bohlam_kuning", "#ffd28a", 9.0), induk=e).visible_shadow = False
    l = D.lampu("lampu_pos", (0, 0, 1.95), "#ffb766", 55, r=0.06, coll=c); l.parent = e
    return e


def lampu_jalan_kampung(o, c, watt=120):
    D.silinder("tiang_lampu", 0.05, 4.0, o, c, cat("tiang_beton", "#b9b4a8"), seg=10)
    D.kotak("lengan_lampu", (0.8, 0.05, 0.05), P(o, 0.35, 0, 3.9), c, cat("besi_tua", "#4a4a4a"))
    D.silinder("kap_jalan", 0.14, 0.08, P(o, 0.7, 0, 3.82), c, cat("kap_jalan", "#3a3a3e", kasar=0.4), seg=14, r2=0.06)
    D.bola("bohlam_jalan", 0.06, P(o, 0.7, 0, 3.8), c, D.nyala("bohlam_jalan", "#ffd9a0", 10.0)).visible_shadow = False
    return D.lampu("lampu_jalan", P(o, 0.7, 0, 3.7), "#ffc27a", watt, r=0.1, coll=c)


def jendela_nyala(o, c, w=1.0, h=0.8, yaw=0, warna="#ffcf85", kuat=2.2):
    e = D.kosong("jendela_n", o, coll=c); e.rotation_euler = (0, 0, R(yaw))
    D.kotak("kaca_nyala", (w, 0.03, h), (0, 0, 0), c, D.nyala("jendela_malam_" + warna, warna, kuat), induk=e).visible_shadow = False
    for i in range(4): D.kotak("teralis_n", (0.025, 0.05, h), (-w / 2 + (i + 0.5) * w / 4, -0.03, 0), c, cat("teralis", "#2f3a33"), induk=e)
    return e


def ronda(o, c, ct=None, seed=31, basah=True):
    """pojok gang malam: pos ronda di tepi jalan, rumah dengan jendela menyala di belakang, pohon mangga, lampu jalan.
    Kembalikan dict(pos) = tengah pos ronda. Peta: references/set-kalem.md."""
    rng = random.Random(seed)
    D.kotak("jalan_malam", (5, 30, 0.1), P(o, 0, 0, -0.05), c, cat("aspal_kampung", "#55575c", kasar=0.42 if basah else 0.85, kilap=0.45 if basah else 0.28, variasi=0.12, skala=1.5))
    D.kotak("tanah_malam", (60, 60, 0.1), P(o, 0, 0, -0.07), c, cat("tanah_malam", "#4f5f3a", kasar=0.9))
    D.kotak("bahu_jalan", (2.0, 30, 0.12), P(o, 3.5, 0, -0.05), c, cat("beton_bahu", "#9a978e", kasar=0.8, pola="ubin", pola_warna="#85827a", pola_skala=0.9))
    pos_ronda(P(o, 3.6, 1.0), c, yaw=0)
    for k, (y, w) in enumerate(((-6.0, 4.4), (-1.4, 4.2), (3.4, 4.0), (7.8, 4.4))):
        rumah_gang(P(o, 5.6 if k not in (1, 2) else 7.4, y), c, yaw=-90, warna=("#e8dcc0", "#d9e0d0", "#efd9c0", "#dfe3ea")[k], seed=seed + k, lebar=w, nyala=k % 2 == 0)
    for k, (y, w) in enumerate(((-4.0, 4.6), (1.0, 4.2), (5.6, 4.4))):
        rumah_gang(P(o, -3.1, y), c, yaw=90, warna=("#e6dcc6", "#d6dfe0", "#efe2c4")[k], seed=seed + 10 + k, lebar=w, nyala=True)
    pohon_bulat(P(o, 2.6, 4.0), c, h=3.8, r=1.7, seed=4, warna=("#2f5a33", "#3a6a3a", "#2a4f2e"))
    lj = lampu_jalan_kampung(P(o, -1.9, 4.5), c, watt=140)
    if basah:                                              # jalan basah habis hujan: genangan memantulkan lampu
        for k in range(7): genangan(P(o, rng.uniform(-1.9, 1.9), -6 + k * 2.1), c, rng.uniform(0.4, 0.9), rng.uniform(0.5, 1.3), seed=50 + k)
    return dict(pos=P(o, 3.6, 1.0))
