"""Benda kecil gaya KALEM yang sering dipegang atau disorot: piring berisi, rak telur, cangkir enamel, wajan, dadar.
Semua mengembalikan empty induk (asal di dasar tengah benda), dibuat di koleksi 'set'. Pindahkan dengan .location,
pegang dengan KL.pegang_dua() / KL.di_atas_tangan(), sembunyikan dengan KL.sembunyi().

Bahan memakai B.cat dengan nama tetap: kalau film.py membuat bahan bernama sama lebih dulu, warna itu yang dipakai
(cara mengganti warna tanpa menyentuh modul ini)."""
import math
import bpy
import bmesh
from . import dasar as D, boneka as B

R = math.radians


def _c(): return D.koleksi("set")


def sembunyi(ob, v=True):
    ob.hide_render = v; ob.hide_viewport = v
    for ch in ob.children: sembunyi(ch, v)


def _jadi_obj(nama, bm, mat, induk=None, halus=True):
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(nama, me); _c().objects.link(ob); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = halus
    if induk: ob.parent = induk
    return ob


def tabung(nama, r0, r1, z0, z1, mat, induk, seg=28, tebal=0.004):
    """dinding tabung terbuka (berlubang sungguhan, jadi dari atas tampak dalamnya), ditebalkan ke dalam."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, cap_tris=False, segments=seg, radius1=r0, radius2=r1, depth=z1 - z0)
    bmesh.ops.translate(bm, vec=(0, 0, (z0 + z1) / 2), verts=bm.verts)
    ob = _jadi_obj(nama, bm, mat, induk); m = ob.modifiers.new("tebal", "SOLIDIFY"); m.thickness = tebal; m.offset = -1.0
    return ob


def piring(nama):
    """piring kosong (Ø 25 cm)."""
    c = _c(); e = D.kosong(nama, coll=c)
    D.silinder(nama + "_piring", 0.12, 0.016, (0, 0, 0), c, B.cat("piring_putih", "#f4f2ec", kasar=0.3, kilap=0.5), seg=24, induk=e)
    D.silinder(nama + "_bibir", 0.125, 0.012, (0, 0, 0.010), c, B.cat("piring_bibir", "#dfe6e8", kasar=0.3, kilap=0.5), seg=24, r2=0.13, induk=e)
    return e


def piring_ceplok(nama):
    """piring + telur ceplok."""
    c = _c(); e = piring(nama)
    mp = B.cat("putih_telur", "#f7f2e6", kasar=0.4, kilap=0.45)
    for (x, y, r, sx) in ((0.0, 0.0, 0.074, 1.0), (0.03, -0.025, 0.05, 1.1), (-0.035, 0.02, 0.045, 0.9)):
        D.bola(nama + "_putih", r, (x, y, 0.022), c, mp, skala=(sx, 0.85, 0.09), induk=e)
    D.bola(nama + "_kuning", 0.029, (0.004, 0.004, 0.026), c, B.cat("kuning_telur", "#f39a17", kasar=0.25, kilap=0.65), skala=(1, 1, 0.62), induk=e)
    return e


def piring_tempe(nama):
    """piring + tiga potong tempe goreng."""
    c = _c(); e = piring(nama); mt = B.cat("tempe_goreng", "#b9813f", kasar=0.8, variasi=0.14, skala=24)
    for (x, y, rz) in ((-0.04, -0.02, 10), (0.035, 0.0, -14), (0.0, 0.045, 30)):
        tp = B.bongkah(nama + "_tempe", (0.075, 0.045, 0.018), (x, y, 0.026), c, mt, bulat=0.006, seg=1)
        tp.parent = e; tp.rotation_euler = (0, 0, R(rz))
    return e


def piring_nasi(nama):
    """piring + nasi + kerupuk."""
    c = _c(); e = piring(nama)
    D.bola(nama + "_nasi", 0.058, (-0.02, 0.0, 0.018), c, B.cat("nasi_putih", "#f6f1e4", kasar=0.95, variasi=0.08, skala=40), skala=(1, 1, 0.55), induk=e)
    D.silinder(nama + "_kerupuk", 0.045, 0.006, (0.05, -0.02, 0.02), c, B.cat("kerupuk", "#f1dba4", kasar=0.8, variasi=0.1), seg=10, induk=e)
    return e


def dadar(nama, r=0.085, induk=None, loc=(0, 0, 0)):
    """telur dadar bulat (bisa diletakkan di piring atau wajan lewat induk)."""
    c = _c(); md = B.cat("telur_dadar", "#f1bd45", kasar=0.6, variasi=0.22, skala=14)
    d = D.silinder(nama, r, 0.014, loc, c, md, seg=24, induk=induk)
    D.bola(nama + "_gembung", r * 0.7, (r * 0.15, 0, 0.010), c, md, skala=(1, 0.85, 0.12), induk=d)
    return d


def piring_dadar(nama):
    e = piring(nama); dadar(nama + "_dadar", induk=e, loc=(0, 0, 0.018)); return e


def rak_telur(nama):
    """rak telur kertas 3x4 (lebar 30 cm) + 2 telur 'lebih' di atasnya. Kembalikan (empty, telur di lubang, telur lebih).
    Atur isinya dengan isi_rak()."""
    c = _c(); e = D.kosong(nama, coll=c)
    mr = B.cat("rak_kertas", "#cdbf9f", kasar=0.95, variasi=0.12, skala=14)
    D.kotak(nama + "_alas", (0.30, 0.23, 0.02), (0, 0, 0.01), c, mr, bulat=0.006, seg=1, induk=e)
    me = B.cat("telur_cokelat", "#e3b98c", kasar=0.5, kilap=0.3, variasi=0.06, skala=9)
    lubang, lebih = [], []
    for i in range(3):
        for j in range(4):
            x, y = -0.105 + j * 0.07, -0.07 + i * 0.07
            D.silinder(nama + "_cekung", 0.031, 0.014, (x, y, 0.018), c, mr, seg=14, induk=e, r2=0.026)
            lubang.append(D.bola(nama + "_telur", 0.026, (x, y, 0.052), c, me, skala=(1, 1, 1.28), induk=e))
    for i in range(2):
        for j in range(3):
            D.kerucut(nama + "_tonjol", 0.02, 0.05, (-0.07 + j * 0.07, -0.035 + i * 0.07, 0.02), c, mr, seg=6, induk=e)
    for x, y in ((-0.035, -0.004), (0.032, 0.03)):
        lebih.append(D.bola(nama + "_lebih", 0.026, (x, y, 0.105), c, me, skala=(1.28, 1, 1), induk=e))
    return e, lubang, lebih


def isi_rak(lubang, lebih, n, n_lebih=0):
    """n telur di lubang (yang kosong lebih dulu: kanan depan), n_lebih telur ditumpuk di atas (0-2)."""
    urut = [3] + [k for k in range(12) if k != 3]
    for k, ob in enumerate(lubang): sembunyi(ob, k in urut[:12 - n])
    for k, ob in enumerate(lebih): sembunyi(ob, k >= n_lebih)


def telur(nama, loc=(0, 0, 0), induk=None, r=0.026):
    """satu telur cokelat (berdiri)."""
    return D.bola(nama, r, loc, _c(), B.cat("telur_cokelat", "#e3b98c", kasar=0.5, kilap=0.3, variasi=0.06, skala=9), skala=(1, 1, 1.28), induk=induk)


def cangkir(nama, warna="#efede4", bibir="#3f7a5a"):
    """cangkir enamel: badan berbintik, bibir berwarna, gagang ke +X. Berlubang, jadi dari atas tampak kosong."""
    c = _c(); e = D.kosong(nama, coll=c)
    mp = B.cat("enamel_" + warna, warna, kasar=0.3, kilap=0.6, variasi=0.05, skala=30); mh = B.cat("enamel_" + bibir, bibir, kasar=0.3, kilap=0.6)
    tabung(nama + "_badan", 0.040, 0.043, 0.0, 0.088, mp, e)
    tabung(nama + "_bibir", 0.043, 0.0435, 0.088, 0.100, mh, e)
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=28, radius=0.040)
    _jadi_obj(nama + "_dasar", bm, mp, e).location = (0, 0, 0.002)
    D.busur(nama + "_gagang", 0.026, 0.010, -80, 80, (0.043, 0, 0.052), c, mh, induk=e, n=12).rotation_euler = (0, 0, 0)
    return e


def isi_cangkir(nama, induk, warna="#7a3d1a", tinggi=0.07):
    """permukaan minuman di dalam cangkir (teh/kopi). Sembunyikan untuk cangkir kosong."""
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=28, radius=0.039)
    ob = _jadi_obj(nama, bm, B.cat("minum_" + warna, warna, kasar=0.15, kilap=0.8), induk); ob.location = (0, 0, tinggi); return ob


def wajan(nama):
    """wajan besi: mangkuk dangkal berlubang + gagang kayu ke arah +X. Asal di dasar tengah."""
    c = _c(); e = D.kosong(nama, coll=c)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=14, radius=0.15)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 1e-4], context="VERTS")
    for v in bm.verts: v.co.z = v.co.z * 0.42 + 0.063
    ob = _jadi_obj(nama + "_mangkuk", bm, B.cat("besi_wajan", "#2e2d2f", kasar=0.35, kilap=0.6), e)
    m = ob.modifiers.new("tebal", "SOLIDIFY"); m.thickness = 0.005; m.offset = 1.0
    D.silinder(nama + "_gagang", 0.013, 0.17, (0.22, 0, 0.066), c, B.cat("gagang_kayu", "#6b4428", kasar=0.6), seg=10, sumbu="x", pivot="tengah", induk=e)
    return e


def mangkuk(nama, warna="#f4f2ec", isi=None, r=0.075):
    """mangkuk berlubang (Ø 15 cm); isi = warna permukaan kuah/bubur, atau None untuk kosong."""
    c = _c(); e = D.kosong(nama, coll=c)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=14, radius=r)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 1e-4], context="VERTS")
    for v in bm.verts: v.co.z = v.co.z * 0.75 + r * 0.75
    ob = _jadi_obj(nama + "_badan", bm, B.cat("mangkuk_" + warna, warna, kasar=0.3, kilap=0.55), e)
    m = ob.modifiers.new("tebal", "SOLIDIFY"); m.thickness = 0.004; m.offset = 1.0
    if isi:
        bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=28, radius=r * 0.88)
        _jadi_obj(nama + "_isi", bm, B.cat("kuah_" + isi, isi, kasar=0.2, kilap=0.7), e).location = (0, 0, r * 0.55)
    return e


def buku(nama, warna="#c8473a", w=0.16, h=0.21, tebal=0.03):
    """buku tertutup (rebah). Asal di dasar tengah."""
    c = _c(); e = D.kosong(nama, coll=c)
    D.kotak(nama + "_sampul", (w, h, tebal), (0, 0, tebal / 2), c, B.cat("sampul_" + warna, warna, kasar=0.7), bulat=0.003, seg=1, induk=e)
    D.kotak(nama + "_kertas", (w - 0.008, h - 0.006, tebal - 0.006), (0.005, 0, tebal / 2), c, B.cat("kertas_buku", "#f3ecd9", kasar=0.9), induk=e)
    return e


def ponsel(nama, warna="#1d1f24", layar="#9cc7e8", nyala=1.5):
    """ponsel (rebah, layar ke atas, sedikit bercahaya)."""
    c = _c(); e = D.kosong(nama, coll=c)
    D.kotak(nama + "_badan", (0.075, 0.155, 0.009), (0, 0, 0.0045), c, B.cat("ponsel_" + warna, warna, kasar=0.35, kilap=0.6), bulat=0.006, seg=2, induk=e)
    mat = B.cat("layar_" + layar, layar, kasar=0.2, kilap=0.8)
    try:
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf is not None:
            bsdf.inputs["Emission Color"].default_value = D.lin(layar); bsdf.inputs["Emission Strength"].default_value = nyala
    except Exception: pass
    D.kotak(nama + "_layar", (0.067, 0.142, 0.001), (0, 0, 0.0092), c, mat, induk=e)
    return e
