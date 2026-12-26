"""Tokoh balok gaya HUSH: kepala balok membulat besar, badan dan anggota badan balok utuh (tanpa siku / lutut),
wajah dari kepingan datar yang bisa berganti ekspresi, rambut dari balok dan kerucut.

Menghadap -Y. Sisi "L" = +X, "R" = -X. Tinggi ±1,45 m pada skala 1.
"""
import bpy, math, random
from mathutils import Vector
from . import dasar as D

R = math.radians

KULIT = ["#f9d2a8", "#f9d2a8", "#f6cf9f", "#e8b888", "#c98a5c", "#8a5636"]
RAMBUT = ["#2a1d17", "#5a3a22", "#8a4a1e", "#e8641e", "#1c1c24", "#d9b25a", "#e9e6e0", "#7a2f2f"]
BAJU = ["#ff5a4f", "#ff9d2e", "#ffd23f", "#4cc66d", "#2fb8b0", "#3d8bff", "#7a5cff", "#ff6fb1", "#f4f4f0", "#2c3350"]
CELANA = ["#2c3a66", "#3a3f4a", "#5b4636", "#274b3a", "#6b2f45", "#e8e2d2", "#1f2430"]

# ekspresi: mata buka|lengkung|pejam ; alis (miring derajat, naik m) ; mulut senyum|buka|o|datar|murung|kecil
EXPR = {
    "netral": dict(mata="buka", alis=(0, 0.0), mulut="kecil"),
    "senyum": dict(mata="buka", alis=(-4, 0.006), mulut="senyum"),
    "senang": dict(mata="buka", alis=(-6, 0.012), mulut="buka"),
    "tawa":   dict(mata="lengkung", alis=(-6, 0.014), mulut="buka"),
    "kaget":  dict(mata="bulat", alis=(-8, 0.022), mulut="o"),
    "sedih":  dict(mata="buka", alis=(-20, 0.004), mulut="murung"),
    "marah":  dict(mata="buka", alis=(22, -0.012), mulut="datar"),
    "sinis":  dict(mata="buka", pipih=0.62, alis=(12, -0.016), mulut="datar"),
    "pejam":  dict(mata="pejam", alis=(0, 0.0), mulut="kecil"),
    "bicara": dict(mata="buka", alis=(-3, 0.006), mulut="o"),
}

POSE = {
    "diri":     dict(),
    "santai":   dict(lenganL=(6, 3), lenganR=(-6, 3)),
    "hore":     dict(lenganL=(165, 14), lenganR=(165, 14), kepala=(-8, 0, 0)),
    "hore1":    dict(lenganR=(165, 14), lenganL=(10, 6)),
    "lambai":   dict(lenganR=(155, 20), lenganL=(4, 5)),
    "tunjuk":   dict(lenganR=(88, 4), lenganL=(4, 5)),
    "sodor":    dict(lenganL=(70, 4), lenganR=(70, 4)),
    "pegang":   dict(lenganR=(28, 4), sikuR=78, lenganL=(4, 3)),
    "pikir":    dict(lenganR=(40, 6), sikuR=120, kepala=(4, 8, 6)),
    "silang":   dict(lenganL=(24, -8), lenganR=(24, -8), sikuL=96, sikuR=96),
    "melayang": dict(lenganL=(20, 38), lenganR=(20, 38), sikuL=20, sikuR=20, kakiL=10, kakiR=-14, lututL=18, lututR=34),
    "pinggang": dict(lenganL=(-10, 30), lenganR=(-10, 30), sikuL=70, sikuR=70),
    "takut":    dict(lenganL=(120, 8), lenganR=(120, 8), badan=(-8, 0)),
    "lesu":     dict(lenganL=(8, 2), lenganR=(8, 2), badan=(12, 0), kepala=(12, 0, 0)),
    "duduk":    dict(kakiL=88, kakiR=88, lututL=88, lututR=88, lenganL=(20, 4), lenganR=(20, 4), sikuL=50, sikuR=50),
}
BAWAAN = dict(lenganL=(0, 0), lenganR=(0, 0), sikuL=0.0, sikuR=0.0, lututL=0.0, lututR=0.0, kakiL=0.0, kakiR=0.0, badan=(0, 0), kepala=(0, 0, 0), z=0.0, gepeng=1.0)


def campur(a, b, k):
    o = {}
    for kk in BAWAAN:
        da, db = a.get(kk, BAWAAN[kk]), b.get(kk, BAWAAN[kk])
        o[kk] = tuple(x + (y - x) * k for x, y in zip(da, db)) if isinstance(da, tuple) else da + (db - da) * k
    return o


def _setengah(nama, rx, rz, mat, induk, loc):
    """setengah elips bawah (mulut terbuka)"""
    import bmesh
    bm = bmesh.new(); vs = [bm.verts.new((math.cos(R(a)) * rx, 0, math.sin(R(a)) * rz)) for a in range(180, 361, 12)]
    bm.faces.new(vs)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    ob = bpy.data.objects.new(nama, me); induk.users_collection[0].objects.link(ob); ob.parent = induk; ob.location = loc
    return ob


class Tokoh:
    """Proporsi gaya ini: satuan u = 0,28 m. Badan 2u x 2u x 1u, lengan dan kaki 1u x 2u x 1u menempel rata,
    kepala hampir kubus (0,44 x 0,42 x 0,40) LEBIH SEMPIT dari badan. Tinggi ±1,52 m + rambut."""

    def __init__(self, nama, kulit="#f9d2a8", baju="#ff5a4f", celana="#2c3a66", rambut="#8a4a1e", gaya_rambut="duri",
                 busana="kaos", pola=None, pola_warna="#ffffff", sepatu="#f4f4f0", aksen="#ffffff", bintik=False,
                 topi_pesta=None, topi="#2c4fd6", skala=1.0, ringan=False, coll=None, celana_pola="rajut", logo=None, strip=None, kacamata=None, kumis=False, hidung=None, mata_skala=1.0):
        self.nama = nama; self.s = skala; self.mata_skala = mata_skala
        c = self.coll = coll or D.koleksi("tokoh")
        seg = 2 if ringan else 3
        n = lambda x: f"{nama}_{x}"
        gelap = lambda h, k=0.82: "#%02x%02x%02x" % tuple(int(int(h.lstrip("#")[i:i + 2], 16) * k) for i in (0, 2, 4))
        mk = D.bahan(n("kulit"), kulit, kasar=0.45, kilap=0.5)
        rajut = pola is None and busana in ("hoodie", "jaket")            # baju hangat beralur rajut, celana berserat
        mb = D.bahan(n("baju"), baju, kasar=0.75, pola="rajut" if rajut else pola, pola_warna=gelap(baju, 0.88) if rajut else pola_warna,
                     pola_skala=34 if rajut else (22 if pola in ("bintik", "bintang") else (16 if pola == "bunga" else (9 if pola == "kisi" else 12))))
        mrib = D.bahan(n("rib"), baju, kasar=0.8, pola="kotak", pola_warna=gelap(baju), pola_skala=70)       # rajutan manset / tepi bawah
        mc = D.bahan(n("celana"), celana, kasar=0.85, pola="rajut" if celana_pola == "jeans" else celana_pola, pola_warna=gelap(celana, 0.8 if celana_pola == "kisi" else 0.9), pola_skala=7 if celana_pola == "kisi" else 60)
        mjh = D.bahan("jahitan", "#f0a94a", kasar=0.7) if celana_pola == "jeans" else None
        ms = D.bahan(n("sepatu"), sepatu, kasar=0.5)
        mr = D.bahan(n("rambut"), rambut, kasar=0.55)
        ma = D.bahan(n("aksen"), aksen, kasar=0.7)
        mst = D.bahan(n("strip"), strip, kasar=0.6) if strip else None
        self.m_topi = D.bahan(n("topi"), topi, kasar=0.6)
        self.root = D.kosong(n("root"), coll=c); self.root.scale = (skala,) * 3
        U = 0.28
        # kaki: 1u x 2u x 1u, rapat
        self.kaki, self.lutut = {}, {}
        for sisi, sx in (("L", 1), ("R", -1)):
            e = D.kosong(n("kaki" + sisi), (0.14 * sx, 0, 0.56), self.root, c)
            D.kotak(n("paha" + sisi), (0.274, 0.276, 0.26), (0, 0, 0), c, mc, bulat=0.016, seg=seg, pivot="atas", induk=e)
            if mst: D.kotak(n("strip"), (0.012, 0.055, 0.25), (0.137 * sx, 0, -0.004), c, mst, pivot="atas", induk=e)
            if mjh:                                         # jeans: jahitan sisi, saku depan, lipatan bawah
                D.kotak(n("jh_sisi"), (0.006, 0.008, 0.25), (0.105 * sx, -0.139, -0.004), c, mjh, pivot="atas", induk=e)
                D.kotak(n("jh_saku"), (0.10, 0.008, 0.007), (0.045 * sx, -0.139, -0.07), c, mjh, pivot="atas", rot=(0, 24 * sx, 0), induk=e)
                D.kotak(n("jh_saku2"), (0.007, 0.008, 0.06), (0.003 * sx, -0.139, -0.012), c, mjh, pivot="atas", induk=e)
            lt = D.kosong(n("lutut" + sisi), (0, 0, -0.24), e, c)
            D.kotak(n("betis" + sisi), (0.272, 0.274, 0.24), (0, 0, 0.012), c, mc, bulat=0.016, seg=seg, pivot="atas", induk=lt)
            if mst: D.kotak(n("strip"), (0.012, 0.055, 0.22), (0.136 * sx, 0, 0.008), c, mst, pivot="atas", induk=lt)
            if mjh:
                D.kotak(n("jh_sisi"), (0.006, 0.008, 0.20), (0.105 * sx, -0.138, 0.008), c, mjh, pivot="atas", induk=lt)
                D.kotak(n("jh_lipat"), (0.28, 0.282, 0.035), (0, 0, -0.178), c, D.bahan(n("celana_lipat"), gelap(celana, 1.0).replace("#", "#"), kasar=0.85), bulat=0.012, seg=1, pivot="atas", induk=lt)
                D.kotak(n("jh_lipat_j"), (0.282, 0.008, 0.006), (0, -0.138, -0.18), c, mjh, pivot="atas", induk=lt)
            D.kotak(n("sepatu" + sisi), (0.278, 0.30, 0.105), (0, -0.012, -0.215), c, ms, bulat=0.022, seg=seg, pivot="atas", induk=lt)
            D.kotak(n("ujung" + sisi), (0.20, 0.03, 0.05), (0, -0.165, -0.262), c, ma, bulat=0.012, seg=1, pivot="atas", induk=lt)
            D.kotak(n("sol" + sisi), (0.282, 0.305, 0.03), (0, -0.012, -0.29), c, ma, bulat=0.01, seg=1, pivot="atas", induk=lt)
            self.lutut[sisi] = lt
            self.kaki[sisi] = e
        # badan 2u x 2u x 1u
        self.pinggul = D.kosong(n("pinggul"), (0, 0, 0.56), self.root, c)
        self.badan = D.kotak(n("badan"), (0.56, 0.28, 0.57), (0, 0, -0.01), c, mb, bulat=0.018, seg=seg, pivot="bawah", induk=self.pinggul)
        if busana in ("hoodie", "jaket"):
            D.kotak(n("tepi"), (0.572, 0.292, 0.075), (0, 0, 0.0), c, mrib, bulat=0.02, seg=2, pivot="bawah", induk=self.pinggul)
        if busana == "hoodie":
            D.kotak(n("kantong"), (0.30, 0.02, 0.15), (0, -0.142, 0.17), c, D.bahan(n("kantong"), gelap(baju, 0.93), kasar=0.7), bulat=0.008, seg=1, lancip=(0.72, 1), induk=self.pinggul)
            D.kotak(n("kerah"), (0.30, 0.26, 0.05), (0, 0.0, 0.555), c, D.bahan(n("kantong"), gelap(baju, 0.93)), bulat=0.02, seg=2, induk=self.pinggul)
            for sx in (-1, 1):
                D.kotak(n("tali"), (0.016, 0.012, 0.15), (0.045 * sx, -0.145, 0.43), c, ma, bulat=0.005, seg=1, induk=self.pinggul)
        elif busana == "jaket":
            D.kotak(n("resleting"), (0.018, 0.012, 0.55), (0, -0.142, 0.28), c, ma, induk=self.pinggul)
        elif busana == "kemeja":
            for sx in (-1, 1):
                D.kotak(n("kerah"), (0.11, 0.015, 0.07), (0.06 * sx, -0.143, 0.52), c, ma, bulat=0.005, seg=1, rot=(0, 20 * sx, 0), induk=self.pinggul)
            for i in range(4):
                D.cakram(n("kancing"), 0.011, 0.011, (0, -0.1425, 0.10 + i * 0.11), c, ma, self.pinggul, seg=10)
        # detail baju : logo dada, saku, kerah jas
        mgel = D.bahan(n("baju_gelap"), gelap(baju, 0.86), kasar=0.75)
        if logo and busana in ("kaos", "hoodie"):
            D.kotak(n("logo"), (0.055, 0.012, 0.055), (0.17, -0.143, 0.45), c, D.bahan(n("logo"), logo, kasar=0.5, emisi=0.1), bulat=0.022, seg=2, induk=self.pinggul)
        if busana == "kaos":
            D.kotak(n("kerah_k"), (0.24, 0.012, 0.035), (0, -0.143, 0.545), c, mgel, bulat=0.006, seg=1, induk=self.pinggul)
        if busana == "kemeja":
            D.kotak(n("saku"), (0.12, 0.012, 0.11), (0.15, -0.143, 0.37), c, mgel, bulat=0.006, seg=1, induk=self.pinggul)
        if busana == "jaket":
            for sx in (-1, 1):
                D.kotak(n("lapel"), (0.085, 0.014, 0.24), (0.075 * sx, -0.144, 0.43), c, mgel, bulat=0.006, seg=1, rot=(0, 14 * sx, 0), induk=self.pinggul)
                D.kotak(n("saku_j"), (0.15, 0.014, 0.04), (0.15 * sx, -0.144, 0.19), c, mgel, bulat=0.006, seg=1, induk=self.pinggul)
        # lengan 1u x 2u x 1u, menempel rata di sisi badan; sepertiga bawah = tangan
        self.lengan, self.tangan, self.siku = {}, {}, {}
        for sisi, sx in (("L", 1), ("R", -1)):
            e = D.kosong(n("lengan" + sisi), (0.42 * sx, 0, 0.49), self.pinggul, c)
            e.rotation_mode = "YXZ"            # buka ke samping dulu, baru angkat: lengan ke atas tetap membuka keluar
            D.kotak(n("lbaju" + sisi), (0.272, 0.276, 0.30), (0, 0, 0.07), c, mb, bulat=0.017, seg=seg, pivot="atas", induk=e)
            sk = D.kosong(n("siku" + sisi), (0, 0, -0.21), e, c)
            D.kotak(n("lbawah" + sisi), (0.270, 0.274, 0.13), (0, 0, 0.012), c, mb, bulat=0.017, seg=seg, pivot="atas", induk=sk)
            D.kotak(n("manset" + sisi), (0.282, 0.286, 0.06), (0, 0, -0.105), c, mrib if busana in ("hoodie", "jaket") else mb, bulat=0.018, seg=2, pivot="atas", induk=sk)
            D.kotak(n("tangan" + sisi), (0.262, 0.266, 0.135), (0, 0, -0.15), c, mk, bulat=0.028, seg=seg, pivot="atas", induk=sk)
            self.lengan[sisi] = e; self.siku[sisi] = sk
            self.tangan[sisi] = D.kosong(n("genggam" + sisi), (0, 0, -0.22), sk, c)
        # kepala: hampir kubus, lebih sempit dari badan
        self.kepala = D.kosong(n("kepala"), (0, 0, 0.565), self.pinggul, c)
        D.kotak(n("muka"), (0.44, 0.42, 0.40), (0, 0, 0), c, mk, bulat=0.03, seg=max(seg, 3), pivot="bawah", induk=self.kepala)
        self._wajah(n, c, bintik)
        self._rambut(n, c, mr, gaya_rambut, ma, seg)
        Y = -0.2115; tb = []
        if kacamata:                                        # bingkai kotak di depan tiap mata + jembatan + gagang
            mkc = D.bahan("kacamata_" + kacamata, kacamata, kasar=0.4)
            for sx in (-1, 1):
                for dz in (-0.05, 0.05): tb.append(D.kotak(n("kc_h"), (0.118, 0.012, 0.012), (0.088 * sx, Y - 0.012, 0.205 + dz), c, mkc, induk=self.kepala))
                for dx in (-0.053, 0.053): tb.append(D.kotak(n("kc_v"), (0.012, 0.012, 0.112), (0.088 * sx + dx, Y - 0.012, 0.205), c, mkc, induk=self.kepala))
                tb.append(D.kotak(n("kc_g"), (0.012, 0.2, 0.012), (0.222 * sx, Y + 0.09, 0.215), c, mkc, induk=self.kepala))
            tb.append(D.kotak(n("kc_j"), (0.07, 0.012, 0.012), (0, Y - 0.012, 0.215), c, mkc, induk=self.kepala))
        if kumis:
            for sx in (-1, 1): tb.append(D.kotak(n("kumis"), (0.085, 0.014, 0.034), (0.04 * sx, Y - 0.006, 0.156), c, mr, bulat=0.006, seg=1, rot=(0, -14 * sx, 0), induk=self.kepala))
        if hidung:
            tb.append(D.bola(n("hidung"), 0.027, (0, Y - 0.012, 0.172), c, D.bahan("hidung_" + hidung, hidung, kasar=0.5), induk=self.kepala))
        D.tanpa_bayangan(*tb)
        if topi_pesta:
            mt = D.bahan(n("topipesta"), topi_pesta, kasar=0.5, pola="garis", pola_warna="#ffffff", pola_skala=30)
            z = 0.42 if gaya_rambut not in ("topi", "kupluk") else 0.45
            D.kerucut(n("topipesta"), 0.085, 0.20, (0.04, 0, z), c, mt, seg=14, induk=self.kepala, rot=(0, 8, 0))
            D.bola(n("pom"), 0.024, (0.068, 0, z + 0.2), c, ma, induk=self.kepala)
        self.t_kedip = random.Random(sum(map(ord, nama))).uniform(0, 3)
        self.wajah("netral")

    # ------------------------------------------------------------------ wajah
    def _wajah(self, n, c, bintik):
        k = self.kepala; Y = -0.2115
        hit = D.datar("wajah_hitam", "#1b1420"); put = D.datar("wajah_putih", "#ffffff"); alis = D.datar("wajah_alis", "#5a3520")
        merah = D.bahan("wajah_mulut", "#7a1f2a", kasar=0.9, kilap=0); lidah = D.bahan("wajah_lidah", "#ff8f9c", kasar=0.9, kilap=0); pipi = D.bahan("wajah_pipi", "#ffb09a", kasar=0.9, kilap=0)
        self.mata, self.alis = {}, {}
        EX, EZ = 0.088, 0.205
        for sisi, sx in (("L", 1), ("R", -1)):
            e = D.kosong(n("mata" + sisi), (EX * sx, Y, EZ), k, c)
            b = D.cakram(n("m_buka" + sisi), 0.027, 0.041, (0, 0, 0), c, hit, e)
            D.cakram(n("m_kilau" + sisi), 0.010, 0.013, (0.008, -0.001, 0.016), c, put, b, seg=12)
            D.cakram(n("m_kilau2" + sisi), 0.005, 0.006, (-0.009, -0.001, -0.017), c, put, b, seg=10)
            u = D.cakram(n("m_bulat" + sisi), 0.040, 0.040, (0, 0, 0), c, hit, e)                       # mata kaget: bulat putih bertepi
            D.cakram(n("m_bulatp" + sisi), 0.032, 0.032, (0, -0.001, 0), c, put, u)
            D.cakram(n("m_bulati" + sisi), 0.011, 0.012, (0, -0.002, 0), c, hit, u, seg=12)
            l = D.busur(n("m_lengkung" + sisi), 0.030, 0.017, 15, 165, (0, 0, -0.014), c, hit, e)
            p = D.busur(n("m_pejam" + sisi), 0.028, 0.012, 200, 340, (0, 0, 0.018), c, hit, e)
            self.mata[sisi] = dict(e=e, buka=b, bulat=u, lengkung=l, pejam=p)
            a = D.kotak(n("alis" + sisi), (0.066, 0.004, 0.014), (EX * sx, Y, EZ + 0.072), c, alis, induk=k)
            self.alis[sisi] = a
        self.z_alis = EZ + 0.072
        self.mulut = dict(
            senyum=D.busur(n("mu_senyum"), 0.046, 0.013, 222, 318, (0, Y, 0.142), c, hit, k),
            kecil=D.busur(n("mu_kecil"), 0.030, 0.011, 232, 308, (0, Y, 0.128), c, hit, k),
            murung=D.busur(n("mu_murung"), 0.040, 0.012, 48, 132, (0, Y, 0.058), c, hit, k),
            datar=D.kotak(n("mu_datar"), (0.055, 0.004, 0.011), (0, Y, 0.098), c, hit, induk=k),
            o=D.cakram(n("mu_o"), 0.019, 0.025, (0, Y, 0.095), c, merah, k, seg=16),
            buka=_setengah(n("mu_buka"), 0.050, 0.044, merah, k, (0, Y, 0.118)),
        )
        D.cakram(n("mu_lidah"), 0.026, 0.014, (0, -0.001, -0.030), c, lidah, self.mulut["buka"], seg=14)
        bag = []
        for sx in (-1, 1):
            if bintik:
                for dx, dz in ((0, 0), (0.016, 0.006), (-0.015, 0.008)):
                    bag.append(D.cakram(n("bintik"), 0.0035, 0.0035, (0.135 * sx + dx, Y, 0.150 + dz), c, D.bahan("wajah_bintik", "#b9703f", kasar=0.9, kilap=0), k, seg=8))
            bag.append(D.cakram(n("pipi"), 0.022, 0.013, (0.145 * sx, Y + 0.0005, 0.135), c, pipi, k, seg=14))
        for o in self.coll.objects:
            if o.name.startswith(f"{self.nama}_m") and o.type == "MESH" and ("_m_" in o.name or "_mu_" in o.name): o.visible_shadow = False
        D.tanpa_bayangan(*bag, *self.alis.values())

    def wajah(self, nama, mulut=None):
        e = EXPR[nama] if isinstance(nama, str) else nama
        self._expr = e
        for sisi, sx in (("L", 1), ("R", -1)):
            m = self.mata[sisi]
            for k in ("buka", "bulat", "lengkung", "pejam"):
                m[k].hide_render = (k != e["mata"])
                for ch in m[k].children: ch.hide_render = (k != e["mata"])
            b = e.get("besar", 1.0) * self.mata_skala; m["e"].scale = (b, 1, b * e.get("pipih", 1.0))
            mir, naik = e["alis"]; a = self.alis[sisi]
            a.rotation_euler = (0, R(mir) * (-sx), 0); a.location.z = self.z_alis + naik
        mu = mulut or e["mulut"]
        for k, o in self.mulut.items():
            o.hide_render = (k != mu)
            for ch in o.children: ch.hide_render = (k != mu)

    def hidup(self, t, bicara=False, kedip=True):
        """kedip otomatis + mulut bergerak kalau bicara. Panggil setelah wajah()."""
        e = self._expr
        if kedip and e["mata"] == "buka" and ((t + self.t_kedip) % 3.1) < 0.11:
            for sisi in "LR":
                m = self.mata[sisi]; m["buka"].hide_render = True; m["pejam"].hide_render = False
                for ch in m["buka"].children: ch.hide_render = True
        if bicara:
            f = int(t * 9.0) % 3
            mu = ("o", "buka", e["mulut"] if e["mulut"] not in ("o", "buka") else "kecil")[f]
            for k, o in self.mulut.items():
                o.hide_render = (k != mu)
                for ch in o.children: ch.hide_render = (k != mu)

    # ------------------------------------------------------------------ rambut
    def _rambut(self, n, c, mr, gaya, ma, seg):
        """Rambut gaya ini = kepingan bersegi (limas dan gumpalan), bukan satu massa halus.
        Kepala: lebar 0,44, dalam 0,42, tinggi 0,40 (puncak z=0,40, muka y=-0,21)."""
        k = self.kepala; rng = random.Random(sum(map(ord, self.nama)) + 3)
        K = lambda nm, u, l, **kw: D.kotak(n(nm), u, l, c, mr, induk=k, seg=2, **kw)
        duri = lambda nm, r, h, l, rot, s=4: D.kerucut(n(nm), r, h, l, c, mr, seg=s, induk=k, rot=rot)
        if gaya in ("duri", "gumpal", "bob", "kuncir", "tipis", "klimis"):
            K("r_atas", (0.47, 0.45, 0.09 if gaya != "tipis" else 0.05), (0, 0.005, 0.375 if gaya != "tipis" else 0.39), bulat=0.03)
        if gaya in ("duri", "gumpal", "klimis"):
            K("r_belakang", (0.47, 0.07, 0.22), (0, 0.20, 0.28), bulat=0.03)
            for sx in (-1, 1): K("r_samping", (0.035, 0.26, 0.13), (0.225 * sx, 0.09, 0.32), bulat=0.012)
        if gaya == "duri":
            # garis rambut: deretan limas kecil mengelilingi dahi; puncak: limas besar miring ke belakang
            for i in range(7):
                x = (i - 3) * 0.066
                duri(f"r_dahi{i}", 0.040, 0.055, (x, -0.212, 0.345), (118 + rng.uniform(-8, 8), 0, rng.uniform(-6, 6) + 45))
            for sx in (-1, 1):
                for j in range(4):
                    duri(f"r_sisi{j}", 0.040, 0.05, (0.225 * sx, -0.16 + j * 0.085, 0.345), (0, 112 * sx, 45))
            for i in range(13):
                x = rng.uniform(-0.17, 0.17); y = rng.uniform(-0.16, 0.17)
                duri(f"r_puncak{i}", rng.uniform(0.055, 0.08), rng.uniform(0.09, 0.17), (x, y, 0.405), (-18 + y * -70 + rng.uniform(-12, 12), x * 110, rng.uniform(0, 90)))
        if gaya == "gumpal":
            # poni dari gumpalan membulat yang berjajar; di atasnya beberapa duri besar
            for i in range(6):
                x = (i - 2.5) * 0.082
                K(f"r_poni{i}", (0.095, 0.10, 0.10 + rng.uniform(-0.01, 0.015)), (x, -0.20, 0.335), bulat=0.035, rot=(rng.uniform(-8, 8), rng.uniform(-10, 10), 0))
            for sx in (-1, 1):
                for j in range(3):
                    K(f"r_gsisi{j}", (0.07, 0.10, 0.11), (0.222 * sx, -0.10 + j * 0.10, 0.33), bulat=0.03)
            for i, (x, y, h, rx, ry) in enumerate(((-0.10, -0.05, 0.20, -8, -22), (0.04, -0.08, 0.24, -14, 6), (0.13, 0.02, 0.17, 4, 26), (-0.02, 0.08, 0.19, 22, -6), (0.09, 0.12, 0.14, 30, 18))):
                duri(f"r_jambul{i}", 0.075, h, (x, y, 0.40), (rx, ry, i * 37), 5)
        if gaya == "klimis":            # rambut rapi orang tua: balok datar + belahan
            K("r_depan", (0.47, 0.06, 0.075), (0, -0.20, 0.36), bulat=0.02)
            K("r_jambul", (0.20, 0.14, 0.07), (-0.08, -0.12, 0.43), bulat=0.025, rot=(0, -8, 0))
        if gaya in ("bob", "kuncir"):
            K("r_belakang", (0.48, 0.08, 0.36), (0, 0.20, 0.215), bulat=0.035)
            for sx in (-1, 1): K("r_samping", (0.045, 0.33, 0.30), (0.228 * sx, 0.06, 0.24), bulat=0.018)
            for i in range(5): K(f"r_poni{i}", (0.092, 0.05, 0.075 + (i % 2) * 0.012), ((i - 2) * 0.09, -0.205, 0.345), bulat=0.02)
        if gaya == "kuncir":
            K("r_ekor", (0.12, 0.12, 0.26), (0, 0.30, 0.26), bulat=0.045, rot=(-24, 0, 0))
            D.kotak(n("r_ikat"), (0.14, 0.05, 0.05), (0, 0.25, 0.36), c, ma, bulat=0.015, seg=2, induk=k)
        if gaya == "topi":          # topi bisbol terbalik (lidah ke belakang)
            mt = self.m_topi
            D.kotak(n("t_kubah"), (0.47, 0.45, 0.15), (0, 0.0, 0.365), c, mt, bulat=0.06, seg=3, induk=k)
            D.kotak(n("t_lidah"), (0.30, 0.17, 0.025), (0, 0.28, 0.305), c, mt, bulat=0.012, seg=2, induk=k, rot=(8, 0, 0))
            D.kotak(n("t_panel"), (0.20, 0.016, 0.075), (0, -0.222, 0.37), c, ma, bulat=0.006, seg=1, induk=k)
            for sx in (-1, 1): K("r_cambang", (0.03, 0.10, 0.07), (0.218 * sx, -0.08, 0.285), bulat=0.008)
        if gaya == "kupluk":
            D.kotak(n("t_kupluk"), (0.48, 0.46, 0.18), (0, 0, 0.375), c, self.m_topi, bulat=0.08, seg=3, induk=k)
            D.kotak(n("t_lipat"), (0.495, 0.475, 0.07), (0, 0, 0.32), c, self.m_topi, bulat=0.022, seg=2, induk=k)

    # ------------------------------------------------------------------ gerak
    def taruh(self, x, y, yaw=0.0, z=0.0):
        self.root.location = (x, y, z); self.root.rotation_euler = (0, 0, R(yaw))

    def pose(self, p):
        """p = nama pose atau dict; sudut derajat. lengan=(angkat ke depan, buka ke samping)."""
        p = campur(POSE[p], POSE[p], 0) if isinstance(p, str) else campur(p, p, 0)
        for sisi, sx in (("L", 1), ("R", -1)):
            angkat, buka = p["lengan" + sisi]
            if angkat < 30: buka = max(buka, 0.0)          # lengan boleh menutup ke tengah hanya kalau sudah terangkat ke depan
            self.lengan[sisi].rotation_euler = (-R(angkat), -R(buka) * sx, 0)
            self.kaki[sisi].rotation_euler = (-R(p["kaki" + sisi]), 0, 0)
            self.siku[sisi].rotation_euler = (-R(p["siku" + sisi]), 0, 0)          # siku menekuk ke depan
            self.lutut[sisi].rotation_euler = (R(p["lutut" + sisi]), 0, 0)         # lutut menekuk ke belakang
        cd, pt = p["badan"]; self.pinggul.rotation_euler = (-R(cd), 0, R(pt))
        ag, tl, mr = p["kepala"]; self.kepala.rotation_euler = (-R(ag), R(mr), R(tl))
        self.root.location.z = p["z"] * self.s
        g = p["gepeng"]; self.root.scale = (self.s * (2 - g) ** 0.5, self.s * (2 - g) ** 0.5, self.s * g)
        return p

    def jalan(self, t, laju=1.0, dasar=None):
        """ayunan jalan di atas pose dasar; laju 1 = langkah santai."""
        p = campur(dasar or {}, dasar or {}, 0); w = t * 7.2 * laju; a = math.sin(w) * 30
        p["kakiL"] = a; p["kakiR"] = -a
        p["lututL"] = max(0.0, -math.sin(w + 0.9)) * 46; p["lututR"] = max(0.0, math.sin(w + 0.9)) * 46        # kaki yang terayun ke belakang menekuk
        la, lb = p["lenganL"]; ra, rb = p["lenganR"]
        if abs(la) < 20 and not p["sikuL"]: p["lenganL"] = (-a * 0.9, lb); p["sikuL"] = 18 + max(0.0, -a) * 0.8
        if abs(ra) < 20 and not p["sikuR"]: p["lenganR"] = (a * 0.9, rb); p["sikuR"] = 18 + max(0.0, a) * 0.8
        p["z"] = abs(math.sin(w)) * 0.035
        return p

    def lompat(self, t, tempo=2.2, tinggi=0.22, fase=0.0, dasar=None):
        """lompat-lompat riang (kerumunan pesta)."""
        p = campur(dasar or POSE["hore"], dasar or POSE["hore"], 0)
        u = (t * tempo + fase) % 1.0
        if u < 0.7:
            v = u / 0.7; p["z"] = 4 * v * (1 - v) * tinggi; p["gepeng"] = 1.0 + 0.06 * math.sin(v * math.pi)
        else:
            v = (u - 0.7) / 0.3; p["gepeng"] = 1.0 - 0.07 * math.sin(v * math.pi)
            p["lututL"] = p["lututR"] = 0.0
        return p

    def pegang(self, ob, sisi="R", loc=(0, 0, 0), rot=(0, 0, 0)):
        """benda ditaruh DI DALAM genggaman (titik tengah tangan), jadi selalu tampak terpegang."""
        ob.parent = self.tangan[sisi]; ob.location = loc; ob.rotation_euler = [R(a) for a in rot]

    def titik(self, apa="kepala"):
        bpy.context.view_layer.update()
        o = dict(kepala=self.kepala, badan=self.pinggul)[apa]
        return tuple(o.matrix_world @ Vector((0, 0, 0.2 if apa == "kepala" else 0.28)))


def acak(nama, rng, coll=None, pesta=False, ringan=True, skala=None):
    """figuran acak dari palet (untuk kerumunan)."""
    return Tokoh(nama, kulit=rng.choice(KULIT), baju=rng.choice(BAJU), celana=rng.choice(CELANA), rambut=rng.choice(RAMBUT),
                 gaya_rambut=rng.choice(["duri", "duri", "gumpal", "gumpal", "bob", "kuncir", "kupluk", "topi", "klimis"]),
                 busana=rng.choice(["kaos", "kaos", "hoodie", "jaket", "kemeja"]), pola=rng.choice([None, None, "bintik", "garis", "bunga", "kisi", "bintang"]),
                 aksen=rng.choice(["#ffffff", "#ffd23f", "#2c3350", "#ff5a4f"]), bintik=rng.random() < 0.3,
                 topi_pesta=rng.choice(["#ff5a9d", "#3d8bff", "#ffd23f", None]) if pesta else None, topi=rng.choice(BAJU),
                 skala=skala or rng.uniform(0.92, 1.04), ringan=ringan, coll=coll,
                 celana_pola=rng.choice(["rajut", "jeans", "jeans", "kisi"]), kacamata=rng.choice([None, None, None, None, "#22202c", "#b0563a"]),
                 kumis=rng.random() < 0.12, hidung=rng.choice([None, None, None, "#ff9a8a", "#f2a57e"]), mata_skala=rng.choice([1.0, 1.0, 0.8]), logo=rng.choice([None, "#ffffff", "#ffd23f", "#ff5a4f"]), strip=rng.choice([None, None, "#ffffff", "#ffd23f"]))
