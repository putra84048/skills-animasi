"""Tokoh mainan gaya KALEM: figur gemuk seperti mainan plastik/tanah liat.

Ciri: kepala kotak membulat lebih tinggi dari lebarnya dan sedikit meruncing ke dagu,
permukaan sedikit bersegi; wajah tempelan datar (mata oval hitam berkilau satu titik, pipi merah muda, mulut kecil,
tanpa hidung); rambut balok rata di atas; hijab cangkang membulat; peci kotak pipih; badan membulat; lengan pendek
dengan sendi bahu bulat; tangan kepal besar; kaki pendek dengan sepatu besar membulat.

Menghadap -Y. Sisi "L" = +X (kiri tokoh = kanan penonton). Satuan meter. Tinggi ±1,27 m sampai puncak kepala.
Bagian wajah masuk koleksi "dekal" supaya tidak diberi garis tinta.
"""
import bpy, bmesh, math, random, colorsys, os
from mathutils import Vector, Matrix
from mathutils import geometry as GEO
from mathutils.bvhtree import BVHTree
from . import dasar as D

R = math.radians

KULIT = ["#d9a06a", "#c98d58", "#b97a47", "#a86b3c", "#8f5a33", "#e2b080"]


# ------------------------------------------------------------------ bahan
def _hex(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def _kulit(h):
    """warna kulit masuk -> warna bahan. Diukur (ronde 10): kulit acuan setelah grade H 26, S 0,5, V 0,76; kulit kita
    sebelumnya bergeser kuning (H 31-39) dan terlalu jenuh karena sorot wajah mentok. Geser sedikit ke merah, kurangi jenuh dan terang."""
    r, g, b = _hex(h); hh, ss, vv = colorsys.rgb_to_hsv(r, g, b)
    r, g, b = colorsys.hsv_to_rgb((hh - 4 / 360) % 1, ss * 0.86, vv * 0.9)
    return "#%02x%02x%02x" % tuple(int(max(0, min(1, v)) * 255) for v in (r, g, b))


def _kali(h, k):
    return "#%02x%02x%02x" % tuple(max(0, min(255, int(v * 255 * k))) for v in _hex(h))


_TEPI = 0.0          # kilau tepi aktif; Boneka menyalakannya selama membangun tokoh (bahan set tidak kena)

BUNGA = [(0.00, "#d0403a"), (0.46, "#f3ead8"), (0.66, "#e9b43c"), (0.86, "#6f8f4e")]   # merah, putih, kuning, daun


def _bunga(N, L, tc, dasar, skala):
    """motif daster: bunga lima kelopak merah / putih / kuning bertebaran + daun hijau kecil di atas warna dasar.
    Tiap sel Voronoi 3D = satu bunga di titik pusatnya; kelopak dari sudut di bidang XZ (tampak depan)."""
    def mt(op, a, b=None, c=None, klem=False):
        m = N.new("ShaderNodeMath"); m.operation = op; m.use_clamp = klem
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: L.new(v, m.inputs[i])
        return m.outputs[0]
    vor = N.new("ShaderNodeTexVoronoi"); vor.voronoi_dimensions = "3D"; vor.feature = "F1"
    vor.inputs["Scale"].default_value = skala; vor.inputs["Randomness"].default_value = 0.9
    L.new(tc.outputs["Object"], vor.inputs["Vector"])
    d = N.new("ShaderNodeVectorMath"); d.operation = "SUBTRACT"
    L.new(tc.outputs["Object"], d.inputs[0]); L.new(vor.outputs["Position"], d.inputs[1])
    sp = N.new("ShaderNodeSeparateXYZ"); L.new(d.outputs[0], sp.inputs[0])
    ln = N.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; L.new(d.outputs[0], ln.inputs[0])
    acak = N.new("ShaderNodeSeparateColor"); L.new(vor.outputs["Color"], acak.inputs[0])
    r1, r2, r3 = acak.outputs[0], acak.outputs[1], acak.outputs[2]
    daun = mt("GREATER_THAN", r2, BUNGA[-1][0])
    R0 = mt("MULTIPLY", mt("ADD", mt("MULTIPLY", r1, 0.40), 0.80), 0.42 / skala)        # jari-jari bunga
    R0 = mt("MULTIPLY", R0, mt("SUBTRACT", 1.0, mt("MULTIPLY", daun, 0.42)))            # daun lebih kecil
    th = mt("ARCTAN2", sp.outputs["Z"], sp.outputs["X"])
    kel = mt("ADD", mt("MULTIPLY", mt("ABSOLUTE", mt("COSINE", mt("MULTIPLY", th, 2.5))), 0.48), 0.52)
    kel = mt("ADD", mt("MULTIPLY", kel, mt("SUBTRACT", 1.0, daun)), mt("MULTIPLY", daun, 0.8))
    rr = mt("MULTIPLY", R0, kel)
    def tepi_lembut(nilai, r, k0):
        m = N.new("ShaderNodeMapRange"); m.clamp = True
        L.new(nilai, m.inputs["Value"]); L.new(mt("MULTIPLY", r, k0), m.inputs["From Min"]); L.new(r, m.inputs["From Max"])
        m.inputs["To Min"].default_value = 1.0; m.inputs["To Max"].default_value = 0.0
        return m.outputs[0]
    ada = mt("GREATER_THAN", r3, 0.06)
    topeng = mt("MULTIPLY", tepi_lembut(ln.outputs["Value"], rr, 0.86), ada)
    tengah = mt("MULTIPLY", mt("MULTIPLY", tepi_lembut(ln.outputs["Value"], mt("MULTIPLY", R0, 0.26), 0.7), topeng), mt("SUBTRACT", 1.0, daun))
    cr = N.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = "CONSTANT"
    el = cr.color_ramp.elements
    while len(el) < len(BUNGA): el.new(0.5)
    for e, (pos, w) in zip(el, BUNGA): e.position = pos; e.color = (*D.lin(w)[:3], 1.0)
    L.new(r2, cr.inputs[0])
    m1 = N.new("ShaderNodeMix"); m1.data_type = "RGBA"; L.new(topeng, m1.inputs["Factor"]); L.new(dasar, m1.inputs[6]); L.new(cr.outputs[0], m1.inputs[7])
    m2 = N.new("ShaderNodeMix"); m2.data_type = "RGBA"; L.new(tengah, m2.inputs["Factor"]); L.new(m1.outputs[2], m2.inputs[6])
    m2.inputs[7].default_value = D.lin("#b8553a")
    return m2.outputs[2]


def cat(nama, warna, kasar=0.62, kilap=0.28, variasi=0.07, skala=4.0, pola=None, pola_warna="#000000", pola_skala=10.0, ao=0.45,
        pola_warna2=None, tepi=None):
    """Bahan "dicat tangan": warna dasar dengan sedikit belang lembut + gelap di lekukan (AO), tanpa tekstur gambar.
    pola: None | 'kotak' (sarung kotak-kotak) | 'tartan' (blok bertumpuk + garis tipis pola_warna; pola_warna2 = warna blok)
          | 'ubin' (nat lantai) | 'garis' (garis tegak).
    tepi: kilau tipis di tepi bentuk (acuan: garis terang di dalam garis tinta gelap pada tokoh)."""
    tepi = _TEPI if tepi is None else tepi
    m = bpy.data.materials.get(nama)
    if m: return m
    tokoh = _TEPI > 0
    if tokoh:   # ronde 14 (permintaan: jangan kesan plastik): bahan tokoh doff seperti tanah liat dicat
        kasar = max(kasar, 0.80); kilap = min(kilap, 0.12)
    m = bpy.data.materials.new(nama); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    p = N["Principled BSDF"]
    p.inputs["Roughness"].default_value = kasar; p.inputs["Specular IOR Level"].default_value = kilap
    tc = N.new("ShaderNodeTexCoord")
    no = N.new("ShaderNodeTexNoise"); no.inputs["Scale"].default_value = skala; no.inputs["Detail"].default_value = 2.0
    L.new(tc.outputs["Object"], no.inputs["Vector"])
    mr = N.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.3; mr.inputs["From Max"].default_value = 0.7
    L.new(no.outputs["Fac"], mr.inputs["Value"])
    mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"
    mx.inputs[6].default_value = D.lin(_kali(warna, 1 - variasi)); mx.inputs[7].default_value = D.lin(_kali(warna, 1 + variasi * 0.6))
    L.new(mr.outputs[0], mx.inputs["Factor"])
    akhir = mx.outputs[2]
    if pola == "bunga":
        akhir = _bunga(N, L, tc, akhir, pola_skala)
    elif pola:
        if pola == "tartan":
            # blok lebar dua arah (tumpukan lebih gelap) + satu garis tipis terang di tengah tiap blok
            blok, garis = [], []
            for arah in ("X", "Z"):
                wv = N.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = arah
                wv.inputs["Scale"].default_value = pola_skala; wv.inputs["Distortion"].default_value = 0
                L.new(tc.outputs["Object"], wv.inputs["Vector"])
                q = N.new("ShaderNodeMapRange"); q.inputs["From Min"].default_value = 0.5; q.inputs["From Max"].default_value = 0.53
                L.new(wv.outputs["Fac"], q.inputs["Value"]); blok.append(q)
                g2 = N.new("ShaderNodeMapRange"); g2.inputs["From Min"].default_value = 0.975; g2.inputs["From Max"].default_value = 0.99
                L.new(wv.outputs["Fac"], g2.inputs["Value"]); garis.append(g2)
            ad = N.new("ShaderNodeMath"); ad.operation = "ADD"; L.new(blok[0].outputs[0], ad.inputs[0]); L.new(blok[1].outputs[0], ad.inputs[1])
            hb = N.new("ShaderNodeMath"); hb.operation = "MULTIPLY"; hb.inputs[1].default_value = 0.5; L.new(ad.outputs[0], hb.inputs[0])
            mb_ = N.new("ShaderNodeMix"); mb_.data_type = "RGBA"
            mb_.inputs[7].default_value = D.lin(pola_warna2 or _kali(warna, 0.62))
            L.new(akhir, mb_.inputs[6]); L.new(hb.outputs[0], mb_.inputs["Factor"]); akhir = mb_.outputs[2]
            mm = N.new("ShaderNodeMath"); mm.operation = "MAXIMUM"; L.new(garis[0].outputs[0], mm.inputs[0]); L.new(garis[1].outputs[0], mm.inputs[1])
            fac = mm.outputs[0]
        elif pola == "kotak":
            pw = N.new("ShaderNodeTexChecker"); pw.inputs["Scale"].default_value = pola_skala
            pw.inputs["Color1"].default_value = (1, 1, 1, 1); pw.inputs["Color2"].default_value = (0, 0, 0, 1)
            L.new(tc.outputs["Object"], pw.inputs["Vector"])
            # kotak-kotak sarung: dua arah garis lebar ditumpuk
            g = []
            for arah in ("X", "Z"):
                wv = N.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = arah
                wv.inputs["Scale"].default_value = pola_skala; wv.inputs["Distortion"].default_value = 0
                L.new(tc.outputs["Object"], wv.inputs["Vector"])
                q = N.new("ShaderNodeMapRange"); q.inputs["From Min"].default_value = 0.55; q.inputs["From Max"].default_value = 0.6
                L.new(wv.outputs["Fac"], q.inputs["Value"]); g.append(q)
            ad = N.new("ShaderNodeMath"); ad.operation = "ADD"; ad.use_clamp = False
            L.new(g[0].outputs[0], ad.inputs[0]); L.new(g[1].outputs[0], ad.inputs[1])
            mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 0.5; mul.use_clamp = True
            L.new(ad.outputs[0], mul.inputs[0]); fac = mul.outputs[0]
        else:
            g = []
            sumbu = {"ubin": ("X", "Y"), "ubin_xz": ("X", "Z"), "ubin_yz": ("Y", "Z")}.get(pola, ("X",))
            for arah in sumbu:
                wv = N.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = arah
                wv.inputs["Scale"].default_value = pola_skala; wv.inputs["Distortion"].default_value = 0
                L.new(tc.outputs["Object"], wv.inputs["Vector"])
                q = N.new("ShaderNodeMapRange"); q.inputs["From Min"].default_value = 0.955 if pola.startswith("ubin") else 0.45; q.inputs["From Max"].default_value = 0.985 if pola.startswith("ubin") else 0.5
                L.new(wv.outputs["Fac"], q.inputs["Value"]); g.append(q)
            if len(g) == 2:
                mm = N.new("ShaderNodeMath"); mm.operation = "MAXIMUM"; L.new(g[0].outputs[0], mm.inputs[0]); L.new(g[1].outputs[0], mm.inputs[1]); fac = mm.outputs[0]
            else: fac = g[0].outputs[0]
        mp = N.new("ShaderNodeMix"); mp.data_type = "RGBA"; mp.inputs[7].default_value = D.lin(pola_warna)
        L.new(akhir, mp.inputs[6]); L.new(fac, mp.inputs["Factor"]); akhir = mp.outputs[2]
    if ao:
        a = N.new("ShaderNodeAmbientOcclusion"); a.inputs["Distance"].default_value = 0.12; a.only_local = True
        L.new(akhir, a.inputs["Color"])
        ma = N.new("ShaderNodeMix"); ma.data_type = "RGBA"; ma.blend_type = "MULTIPLY"; ma.inputs["Factor"].default_value = ao
        L.new(akhir, ma.inputs[6])
        inv = N.new("ShaderNodeMapRange"); inv.inputs["To Min"].default_value = 0.55; inv.inputs["To Max"].default_value = 1.0
        L.new(a.outputs["AO"], inv.inputs["Value"])
        cr = N.new("ShaderNodeCombineColor"); L.new(inv.outputs[0], cr.inputs[0]); L.new(inv.outputs[0], cr.inputs[1]); L.new(inv.outputs[0], cr.inputs[2])
        L.new(cr.outputs[0], ma.inputs[7]); akhir = ma.outputs[2]
    L.new(akhir, p.inputs["Base Color"])
    if tokoh and RATA > 0:   # sebagian warna dasar memancar sendiri: bentuk terbaca seperti cat rata (acuan), bukan plastik
        em = N.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = RATA; L.new(akhir, em.inputs["Color"])
        ad_ = N.new("ShaderNodeAddShader"); L.new(p.outputs[0], ad_.inputs[0]); L.new(em.outputs[0], ad_.inputs[1])
        L.new(ad_.outputs[0], N["Material Output"].inputs["Surface"])
    if tepi:
        lw = N.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.5
        tr = N.new("ShaderNodeMapRange"); tr.inputs["From Min"].default_value = 0.80; tr.inputs["From Max"].default_value = 0.90
        tr.inputs["To Max"].default_value = tepi
        L.new(lw.outputs["Facing"], tr.inputs["Value"])
        p.inputs["Emission Color"].default_value = (1.0, 0.96, 0.9, 1)
        L.new(tr.outputs[0], p.inputs["Emission Strength"])
    m.diffuse_color = D.lin(warna)
    return m


def pipi_bahan(warna="#f2918a", alfa=0.62):
    """bercak pipi lembut: tepinya memudar."""
    nama = f"pipi_{warna}_{alfa}"
    m = bpy.data.materials.get(nama)
    if m: return m
    m = bpy.data.materials.new(nama); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links; N.remove(N["Principled BSDF"])
    tc = N.new("ShaderNodeTexCoord")
    vm = N.new("ShaderNodeVectorMath"); vm.operation = "SUBTRACT"; vm.inputs[1].default_value = (0.5, 0.5, 0.5)
    L.new(tc.outputs["Generated"], vm.inputs[0])
    sk = N.new("ShaderNodeVectorMath"); sk.operation = "MULTIPLY"; sk.inputs[1].default_value = (2, 0, 2)
    L.new(vm.outputs[0], sk.inputs[0])
    ln = N.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; L.new(sk.outputs[0], ln.inputs[0])
    mr = N.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.25; mr.inputs["From Max"].default_value = 1.0
    mr.inputs["To Min"].default_value = alfa; mr.inputs["To Max"].default_value = 0.0
    L.new(ln.outputs["Value"], mr.inputs["Value"])
    e = N.new("ShaderNodeEmission"); e.inputs[0].default_value = D.lin(warna); e.inputs[1].default_value = 1.0
    tr = N.new("ShaderNodeBsdfTransparent"); mx = N.new("ShaderNodeMixShader")
    L.new(mr.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], N["Material Output"].inputs[0])
    try: m.surface_render_method = "BLENDED"
    except (AttributeError, TypeError): m.blend_method = "BLEND"
    return m


# ------------------------------------------------------------------ bentuk
def bongkah(nama, ukuran, loc=(0, 0, 0), coll=None, mat=None, bulat=0.05, seg=2, pivot="tengah", atas=(1.0, 1.0), bawah=(1.0, 1.0),
            gembung=0.0, induk=None, rot=None, sudut=38.0, iris=0, kerut=None):
    """kotak membulat bersegi lembut. atas/bawah = pengali lebar (x, y) sisi atas/bawah (meruncing).
    gembung = perut/pipi menggembung di tengah tinggi (hanya terasa di tengah bila iris > 0: sisi tegak dipotong mendatar).
    kerut = (lapis, amp): tonjolan kain mendatar bertumpuk (acuan daster). sudut = batas sudut halus."""
    sx, sy, sz = ukuran
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x *= sx; v.co.y *= sy; v.co.z *= sz
    b = min(bulat, min(sx, sy, sz) * 0.49)
    if b > 0: bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=b, segments=seg, profile=0.5, affect="EDGES")
    for i in range(1, iris + 1):
        zi = -sz / 2 + b + (sz - 2 * b) * i / (iris + 1)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], dist=1e-6, plane_co=(0, 0, zi), plane_no=(0, 0, 1))
    for v in bm.verts:
        t = v.co.z / sz + 0.5
        fx = bawah[0] + (atas[0] - bawah[0]) * t; fy = bawah[1] + (atas[1] - bawah[1]) * t
        g = 1 + gembung * math.sin(math.pi * min(1, max(0, t)))
        if kerut and 0.0 < t < 1.0:
            g *= 1 + kerut[1] * (abs(math.sin(math.pi * kerut[0] * t)) ** 0.6 - 0.55)
        v.co.x *= fx * g; v.co.y *= fy * g
        if pivot == "bawah": v.co.z += sz / 2
        elif pivot == "atas": v.co.z -= sz / 2
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    try: me.set_sharp_from_angle(angle=R(sudut))
    except Exception: pass
    ob = D._obj(nama, me, coll, mat); ob.location = loc
    if rot: ob.rotation_euler = [R(a) for a in rot]
    if induk: ob.parent = induk
    return ob


def prisma(nama, titik2d, tebal, loc=(0, 0, 0), coll=None, mat=None, induk=None, rot=None):
    """bidang poligon (x,z) ditebalkan ke arah +Y (kerah, tetes keringat, kumis)."""
    bm = bmesh.new()
    a = [bm.verts.new((x, -tebal / 2, z)) for x, z in titik2d]
    b = [bm.verts.new((x, tebal / 2, z)) for x, z in titik2d]
    bm.faces.new(a[::-1]); bm.faces.new(b)
    n = len(titik2d)
    for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    ob = D._obj(nama, me, coll, mat); ob.location = loc
    if rot: ob.rotation_euler = [R(x) for x in rot]
    if induk: ob.parent = induk
    return ob


# ------------------------------------------------------------------ kain menempel (timbul, bukan garis)
def _bvh(ob):
    me = ob.data
    return BVHTree.FromPolygons([v.co.copy() for v in me.vertices], [tuple(p.vertices) for p in me.polygons]), ob.location.copy()


def _tembak(bvhs, x, z, sisi=-1):
    """tembak sinar tegak dari depan (sisi -1) / belakang (1) ke kumpulan alas; kembalikan (titik, normal keluar) terdekat."""
    best = None
    for bvh, o in bvhs:
        h = bvh.ray_cast(Vector((x - o.x, sisi * 3.0, z - o.z)), Vector((0, -sisi, 0)))
        if h[0] is not None and (best is None or h[3] < best[2]):
            nr = h[1].normalized()
            if nr.y * sisi < 0: nr = -nr
            best = (h[0] + o, nr, h[3])
    return best


def _di_dalam(x, z, poli):
    ada = False; n = len(poli)
    for i in range(n):
        (x0, z0), (x1, z1) = poli[i], poli[(i + 1) % n]
        if (z0 > z) != (z1 > z) and x < x0 + (z - z0) * (x1 - x0) / (z1 - z0): ada = not ada
    return ada


def _rapatkan(poli, rapat):
    out = []
    for i in range(len(poli)):
        (x0, z0), (x1, z1) = poli[i], poli[(i + 1) % len(poli)]
        k = max(1, int(math.hypot(x1 - x0, z1 - z0) / rapat + 0.5))
        out += [(x0 + (x1 - x0) * j / k, z0 + (z1 - z0) * j / k) for j in range(k)]
    return out


def tambal(nama, titik2d, tebal, alas, coll, mat, induk, sisi=-1, rapat=0.012, celah=-0.002, lunak=0.004):
    """potongan kain / aksesori TIMBUL yang menempel mengikuti lengkung permukaan alas (daftar objek, ruang induk sama):
    daun kerah, saku, panel perut, sabuk, pita leher. titik2d = garis luar (x, z) tampak depan dalam ruang induk.
    Kulit belakangnya sedikit masuk ke alas (celah < 0) supaya tidak ada sela; tepinya dilunakkan (lunak)."""
    bvhs = [_bvh(o) for o in alas]
    tepi = _rapatkan(titik2d, rapat); nb = len(tepi)
    xs = [p[0] for p in tepi]; zs = [p[1] for p in tepi]
    pts = list(tepi)
    x = min(xs) + rapat * 0.5
    while x < max(xs):
        z = min(zs) + rapat * 0.5
        while z < max(zs):
            if _di_dalam(x, z, tepi) and min(math.hypot(x - a, z - b) for a, b in tepi) > rapat * 0.45: pts.append((x, z))
            z += rapat
        x += rapat
    hasil = GEO.delaunay_2d_cdt([Vector(p) for p in pts], [(i, (i + 1) % nb) for i in range(nb)], [list(range(nb))], 1, 1e-7)
    vco, faces = hasil[0], hasil[2]
    kena = [_tembak(bvhs, p.x, p.y, sisi) for p in vco]
    for i, h in enumerate(kena):               # sinar meleset (di tepi siluet): pinjam titik kena terdekat
        if h is None:
            j = min((j for j in range(len(vco)) if kena[j] is not None), key=lambda j: (vco[j] - vco[i]).length, default=None)
            if j is None: return None
            p, nr, _ = kena[j]; kena[i] = (Vector((vco[i].x, p.y, vco[i].y)), nr, 0)
    bm = bmesh.new()
    dep = [bm.verts.new(h[0] + h[1] * (celah + tebal)) for h in kena]
    bel = [bm.verts.new(h[0] + h[1] * celah) for h in kena]
    hit = {}
    for f in faces:
        try: bm.faces.new([dep[i] for i in f]); bm.faces.new([bel[i] for i in f[::-1]])
        except ValueError: continue
        for a, b in zip(f, f[1:] + f[:1]): hit[(a, b)] = hit.get((a, b), 0) + 1
    for (a, b) in list(hit):
        if (b, a) not in hit:
            try: bm.faces.new((dep[b], dep[a], bel[a], bel[b]))
            except ValueError: pass
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    ob = D._obj(nama, me, coll, mat); ob.parent = induk
    if lunak > 0:
        bv = ob.modifiers.new("lunak", "BEVEL"); bv.width = lunak; bv.segments = 2; bv.limit_method = "ANGLE"; bv.angle_limit = R(50)
        bv.harden_normals = False
    return ob


def pipa(nama, titik, r, coll, mat, induk, tutup=False, res=3):
    """tabung lunak sepanjang titik (ruang induk): pita leher bergulung, lipatan kain timbul, kelim gulung."""
    ob = D.kawat(nama, titik, r=r, coll=coll, mat=mat)
    cu = ob.data; cu.bevel_resolution = res; cu.use_fill_caps = True
    if tutup: cu.splines[0].use_cyclic_u = True
    for s in cu.splines: s.use_smooth = True
    ob.parent = induk
    return ob


def garis_tempel(alas, garis, sisi=-1, angkat=0.0):
    """polyline (x, z) tampak depan -> titik 3D di permukaan alas (+ angkat sepanjang normal)."""
    bvhs = [_bvh(o) for o in alas]; out = []
    for x, z in garis:
        h = _tembak(bvhs, x, z, sisi)
        if h: out.append(tuple(h[0] + h[1] * angkat))
    return out


def _superelips(a, b, n, th):
    c, s = math.cos(th), math.sin(th)
    return a * math.copysign(abs(c) ** (2 / n), c), b * math.copysign(abs(s) ** (2 / n), s)


def _cr(p0, p1, p2, p3, t):
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)


def lonceng(nama, kunci, coll, mat, induk, nu=64, sub=4, ubah=None, mat_dalam=None, puncak=None):
    """kain berbentuk lonceng/tudung dari irisan superelips kunci [(z, a, b, yc, n), ...] urut atas -> bawah
    (diinterpolasi halus). ubah(t, th, x, y, z) -> (x, y, z) untuk lipit dan ujung bawah. Atas ditutup kipas di puncak,
    bawah ditutup kipas cekung (bahan mat_dalam = lapisan dalam bila ada)."""
    K = kunci; baris = []
    for i in range(len(K) - 1):
        p0, p1, p2, p3 = K[max(i - 1, 0)], K[i], K[i + 1], K[min(i + 2, len(K) - 1)]
        for s in range(sub): baris.append(tuple(_cr(p0[j], p1[j], p2[j], p3[j], s / sub) for j in range(5)))
    baris.append(K[-1])
    bm = bmesh.new(); cincin = []
    for r, (z, a, b, yc, n) in enumerate(baris):
        t = r / (len(baris) - 1); ring = []
        for k in range(nu):
            th = 2 * math.pi * k / nu; x, y = _superelips(a, b, n, th); y += yc; zz = z
            if ubah: x, y, zz = ubah(t, th, x, y, zz)
            ring.append(bm.verts.new((x, y, zz)))
        cincin.append(ring)
    for r0, r1 in zip(cincin[:-1], cincin[1:]):
        for k in range(nu): bm.faces.new((r0[k], r1[k], r1[(k + 1) % nu], r0[(k + 1) % nu]))
    z0, _, _, yc0, _ = baris[0]
    va = bm.verts.new(puncak or (0, yc0, z0))
    for k in range(nu): bm.faces.new((cincin[0][(k + 1) % nu], cincin[0][k], va))
    zl, al, bl, ycl, nl = baris[-1]
    dalam = []
    for k in range(nu):
        v = cincin[-1][k].co; dalam.append(bm.verts.new((v.x * 0.86, ycl + (v.y - ycl) * 0.86, zl + 0.025)))
    vb = bm.verts.new((0, ycl, zl + 0.06))
    fd = []
    for k in range(nu):
        fd.append(bm.faces.new((cincin[-1][k], cincin[-1][(k + 1) % nu], dalam[(k + 1) % nu], dalam[k])))
        fd.append(bm.faces.new((dalam[k], dalam[(k + 1) % nu], vb)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if mat_dalam:
        for f in fd: f.material_index = 1
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    try: me.set_sharp_from_angle(angle=R(70))
    except Exception: pass
    ob = D._obj(nama, me, coll, mat)
    if mat_dalam: me.materials.append(mat_dalam)
    ob.parent = induk
    return ob


def pelat_wajah(nama, W, H, n, tebal, lengkung, coll, mat, induk, loc, nu=56, tajam=False):
    """muka cakram datar (acuan wajah berhijab): garis luar superelips W x H, muka depan melengkung tipis ke samping
    (y += lengkung x^2), tepi depan dibulatkan (kecuali tajam: dipakai sebagai pemotong lubang)."""
    bm = bmesh.new()
    def ring(s, y):
        out = []
        for k in range(nu):
            x, z = _superelips(s * W / 2, s * H / 2, n, 2 * math.pi * k / nu)
            out.append(bm.verts.new((x, y + lengkung * x * x, z)))
        return out
    lap = [(1.0, 0.0), (0.7, 0.0), (0.4, 0.0)] if tajam else [(1.0, 0.0075), (0.982, 0.0022), (0.955, 0.0), (0.8, 0.0), (0.58, 0.0), (0.34, 0.0)]
    cin = [ring(s, y) for s, y in lap]
    for r0, r1 in zip(cin[:-1], cin[1:]):
        for k in range(nu): bm.faces.new((r0[k], r0[(k + 1) % nu], r1[(k + 1) % nu], r1[k]))
    pd = bm.verts.new((0, 0, 0))
    for k in range(nu): bm.faces.new((cin[-1][k], cin[-1][(k + 1) % nu], pd))
    bl = ring(1.0, tebal)
    for k in range(nu): bm.faces.new((bl[k], bl[(k + 1) % nu], cin[0][(k + 1) % nu], cin[0][k]))
    pb = bm.verts.new((0, tebal, 0))
    for k in range(nu): bm.faces.new((bl[(k + 1) % nu], bl[k], pb))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    try: me.set_sharp_from_angle(angle=R(60))
    except Exception: pass
    ob = D._obj(nama, me, coll, mat); ob.parent = induk; ob.location = loc
    return ob


def _tanda_layer(bm):
    return bm.edges.layers.bool.get("freestyle_edge") or bm.edges.layers.bool.new("freestyle_edge")


def jahit(ob, garis, sisi=-1):
    """garis jahitan/lipatan di permukaan ob, digambar garis tinta tipis (lineset 'jahitan', lembut.garis_tinta).
    garis = [[(x, z), ...], ...] polyline tampak depan dalam ruang induk ob (ob tanpa rotasi). Tiap ruas memotong mesh
    dengan bidang tegak lurus layar, lalu hanya potongan dalam rentang ruas yang ditandai.
    sisi: -1 muka depan saja (y < 0), 1 belakang saja, 0 keduanya."""
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me); lay = _tanda_layer(bm)
    ox, oz = ob.location.x, ob.location.z
    for pl in garis:
        for (x0, z0), (x1, z1) in zip(pl[:-1], pl[1:]):
            x0, z0, x1, z1 = x0 - ox, z0 - oz, x1 - ox, z1 - oz
            dx, dz = x1 - x0, z1 - z0; L2 = dx * dx + dz * dz
            if L2 < 1e-10: continue
            r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(x0, 0, z0), plane_no=(-dz, 0, dx))
            for e in r["geom_cut"]:
                if not isinstance(e, bmesh.types.BMEdge): continue
                mx = (e.verts[0].co + e.verts[1].co) / 2
                t = ((mx.x - x0) * dx + (mx.z - z0) * dz) / L2
                if -0.005 <= t <= 1.005 and (sisi == 0 or mx.y * sisi > 0): e[lay] = True
    bm.to_mesh(me); bm.free()
    return ob


def segi(ob, rasio=0.03, campur=0.8, acak=0.0, biji=0, punggung=0.0):
    """ronde 15 (acuan close-up: kepala dan tangan acuan LOW-POLY BERSEGI: bidang datar besar, punggungan tegak di tengah
    muka, bidang miring di pipi dan rahang). Bentuk tidak diubah (wajah, alis, mulut tetap menempel); hanya bayangannya:
    normal tiap sudut muka diambil dari muka terdekat versi kasar (Decimate, simetris X), dicampur sedikit normal halus.
    rasio: sisa muka versi kasar (kecil = segi besar). acak: goyangan titik versi kasar (m) supaya segi tidak rata.
    punggung: titik tengah muka depan versi kasar dimajukan (m), jadi muka depan = dua bidang bertemu di punggungan tegak."""
    tmp = ob.copy(); tmp.data = ob.data.copy(); bpy.context.scene.collection.objects.link(tmp); tmp.parent = None
    tmp.modifiers.clear()
    dm = tmp.modifiers.new("kasar", "DECIMATE"); dm.ratio = rasio; dm.use_symmetry = True; dm.symmetry_axis = "X"
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = tmp.evaluated_get(dg); mk_ = ev.to_mesh()
    rng = random.Random(biji)
    V = [v.co.copy() for v in mk_.vertices]
    if punggung:
        hx = max(1e-4, max(abs(v.x) for v in V))
        for v in V:
            if v.y < 0: v.y -= punggung * max(0.0, 1 - abs(v.x) / (0.62 * hx))
    if acak:
        for v in V:
            if abs(v.x) > 1e-4: v += Vector((rng.uniform(-acak, acak), rng.uniform(-acak, acak), rng.uniform(-acak, acak)))
    F = [tuple(q.vertices) for q in mk_.polygons]
    ev.to_mesh_clear(); td = tmp.data; bpy.data.objects.remove(tmp); bpy.data.meshes.remove(td)
    if len(F) < 4: return ob
    bvh = BVHTree.FromPolygons(V, F)
    me = ob.data
    for q in me.polygons: q.use_smooth = True
    try: halus = [Vector(c.vector) for c in me.corner_normals]
    except AttributeError: halus = [me.vertices[l.vertex_index].normal.copy() for l in me.loops]
    nn = []
    for i, l in enumerate(me.loops):
        h = bvh.find_nearest(me.vertices[l.vertex_index].co)
        n_ = h[1] if h[1] is not None else halus[i]
        if n_.dot(halus[i]) < 0: n_ = -n_
        nn.append(tuple((n_ * campur + halus[i] * (1 - campur)).normalized()))
    me.normals_split_custom_set(nn)
    return ob


def segi_prof(ob, prof, H, tz=(1.0, 0.93, 0.70, 0.25, 0.12, 0.04, 0.0), sudut=(0, 20, 60, 90, 120, 160, 180, 200, 236, 270, 304, 340),
              campur=0.9, punggung=0.003):
    """ronde 16 (segi Decimate acak terbaca belang/kotor di muka bawah, seperti bayangan jenggot): segi TERATUR seperti
    acuan. Versi kasar dibangun dari profil kepala yang sama (prof) dengan sedikit cincin dan sudut terpilih, jadi muka =
    dua bidang depan bertemu di punggungan tengah, bidang sudut di x ~0,75 setengah lebar, sisi tegak, satu
    bidang rahang miring dan satu bidang bawah dagu. Bentuk tidak berubah; hanya normal (bayangan)."""
    V, F, cin = [], [], []
    for t in tz:
        z = H * t; a, bf, bb, nf, nb = prof(z); ring = []
        for d in sudut:
            th = math.radians(d); dep = math.sin(th) < -1e-9
            x, y = _superelips(a, bf if dep else bb, nf if dep else nb, th)
            if d == 270 and 0.0 < t < 0.9: y -= punggung
            ring.append(len(V)); V.append(Vector((x, y, z)))
        cin.append(ring)
    m = len(sudut)
    for r0, r1 in zip(cin[:-1], cin[1:]):
        for k in range(m): F.append((r0[k], r1[k], r1[(k + 1) % m], r0[(k + 1) % m]))
    ia = len(V); V.append(Vector((0, 0, H))); ib = len(V); V.append(Vector((0, 0, 0)))
    for k in range(m):
        F.append((cin[0][(k + 1) % m], cin[0][k], ia)); F.append((cin[-1][k], cin[-1][(k + 1) % m], ib))
    bvh = BVHTree.FromPolygons(V, F)
    me = ob.data
    for q in me.polygons: q.use_smooth = True
    try: halus = [Vector(c.vector) for c in me.corner_normals]
    except AttributeError: halus = [me.vertices[l.vertex_index].normal.copy() for l in me.loops]
    nn = []
    for i, l in enumerate(me.loops):
        h = bvh.find_nearest(me.vertices[l.vertex_index].co)
        n_ = h[1] if h[1] is not None else halus[i]
        if n_.dot(halus[i]) < 0: n_ = -n_
        nn.append(tuple((n_ * campur + halus[i] * (1 - campur)).normalized()))
    me.normals_split_custom_set(nn)
    return ob


def lipat(ob, garis, dalam=0.006, lebar=0.011, sisi=-1, res=0.0065, tinta=True):
    """lipatan kain TIMBUL (ronde 13, permintaan: baju terlihat banyak lipatan, lebih manusiawi): permukaan ob dilekuk
    sepanjang polyline tampak depan [(x, z), ...] (ruang induk ob, seperti jahit): lembah di garis, punggung landai di
    kedua sisinya (profil topi Meksiko). Mesh dipadatkan dulu dengan irisan tegak dan mendatar di sekitar garis.
    sisi: -1 muka depan, 1 belakang, 0 keduanya. tinta: garis tinta tipis ikut digambar di sepanjang lembah."""
    if not garis: return ob
    # permukaan halus acuan (Catmull-Clark): titik hasil irisan diproyeksikan ke sini supaya bayangan tetap halus,
    # bukan bersegi mengikuti bidang datar jaring kasar
    tmp = ob.copy(); tmp.data = ob.data.copy(); bpy.context.scene.collection.objects.link(tmp)
    tmp.modifiers.clear(); sm_ = tmp.modifiers.new("halus", "SUBSURF"); sm_.levels = 2; sm_.render_levels = 2
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); ev = tmp.evaluated_get(dg); mh = ev.to_mesh()
    halus = BVHTree.FromPolygons([v.co.copy() for v in mh.vertices], [tuple(q.vertices) for q in mh.polygons])
    ev.to_mesh_clear(); td = tmp.data; bpy.data.objects.remove(tmp); bpy.data.meshes.remove(td)
    me = ob.data; bm = bmesh.new(); bm.from_mesh(me)
    ox, oz = ob.location.x, ob.location.z
    G = [[(x - ox, z - oz) for x, z in pl] for pl in garis]
    xs = [x for pl in G for x, _ in pl]; zs = [z for pl in G for _, z in pl]; pad = lebar * 2.6
    def hadap(f):
        return sisi == 0 or f.normal.y * sisi > 0.15
    def iris(no, lo, hi):
        v = lo
        while v <= hi:
            fs = [f for f in bm.faces if hadap(f)]
            if fs:
                ed = list({e for f in fs for e in f.edges}); vs = list({u for f in fs for u in f.verts})
                bmesh.ops.bisect_plane(bm, geom=vs + ed + fs, dist=1e-6, plane_co=(v * no[0], 0, v * no[2]), plane_no=no)
            v += res
    bm.normal_update()
    iris((1, 0, 0), min(xs) - pad, max(xs) + pad); iris((0, 0, 1), min(zs) - pad, max(zs) + pad)
    # irisan yang jatuh dekat titik lama meninggalkan tepi super pendek dan muka tipis (sliver); setelah diproyeksi muka itu
    # bisa terlipat (sudut 170-180 derajat) dan Freestyle menggambarnya sebagai goresan putus-putus. Gabungkan dulu.
    zona = [v for v in bm.verts if min(xs) - pad <= v.co.x <= max(xs) + pad and min(zs) - pad <= v.co.z <= max(zs) + pad]
    bmesh.ops.remove_doubles(bm, verts=zona, dist=res * 0.28)
    bmesh.ops.dissolve_degenerate(bm, dist=res * 0.05, edges=bm.edges[:])
    # poligon banyak-sisi (cekung) hasil irisan dibaca Freestyle sebagai siluet putus-putus: pecah jadi segitiga rapi
    ng = [f for f in bm.faces if len(f.verts) > 3 and any(v.is_valid for v in f.verts)
          and min(xs) - pad <= f.calc_center_median().x <= max(xs) + pad and min(zs) - pad <= f.calc_center_median().z <= max(zs) + pad]
    bmesh.ops.triangulate(bm, faces=ng, quad_method="BEAUTY", ngon_method="BEAUTY")
    for v in bm.verts:
        h = halus.find_nearest(v.co)
        if h[0] is not None: v.co = h[0]
    bm.normal_update()
    def jarak(px, pz, pl):
        best = 9.0
        for (x0, z0), (x1, z1) in zip(pl[:-1], pl[1:]):
            dx, dz = x1 - x0, z1 - z0; L2 = dx * dx + dz * dz
            t = 0.0 if L2 < 1e-12 else min(1.0, max(0.0, ((px - x0) * dx + (pz - z0) * dz) / L2))
            ex, ez = x0 + dx * t - px, z0 + dz * t - pz
            # ujung lipatan meruncing: makin ke ujung ruas pertama / terakhir makin dangkal
            best = min(best, math.sqrt(ex * ex + ez * ez))
        return best
    def ujung(px, pz, pl):
        (x0, z0), (x1, z1) = pl[0], pl[-1]
        d0 = math.hypot(px - x0, pz - z0); d1 = math.hypot(px - x1, pz - z1)
        L = sum(math.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(pl[:-1], pl[1:]))
        return _ss(0.0, max(L * 0.35, 1e-4), min(d0, d1))
    geser = []
    for v in bm.verts:
        ny = v.normal.y
        w = 1.0 if sisi == 0 else _ss(0.25, 0.62, ny * sisi)   # bidang yang miring menjauh tidak dilipat
        if w <= 0: continue
        tot = 0.0
        for pl in G:
            u = jarak(v.co.x, v.co.z, pl) / lebar
            if u > 3.2: continue
            tot += -dalam * (1 - u * u) * math.exp(-u * u / 2) * ujung(v.co.x, v.co.z, pl)
        if tot: geser.append((v, v.normal * tot * w))
    for v, d in geser: v.co += d
    bm.normal_update(); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    if tinta:
        # garis tinta: hanya bagian tengah lipatan (ujungnya meruncing tanpa garis) dan digeser ke lereng atas lembah,
        # bukan tepat di dasar lembah (di sana garis Freestyle putus-putus karena tertutup punggung lipatan)
        tg = []
        for i, pl in enumerate(garis):
            if tinta is not True and i not in tinta: continue
            L = [0.0]
            for a_, b_ in zip(pl[:-1], pl[1:]): L.append(L[-1] + math.hypot(b_[0] - a_[0], b_[1] - a_[1]))
            def titik(s_):
                for j in range(len(pl) - 1):
                    if L[j + 1] >= s_ or j == len(pl) - 2:
                        t = 0 if L[j + 1] - L[j] < 1e-9 else (s_ - L[j]) / (L[j + 1] - L[j])
                        return (pl[j][0] + (pl[j + 1][0] - pl[j][0]) * t, pl[j][1] + (pl[j + 1][1] - pl[j][1]) * t + lebar * 0.45)
            ss_ = [L[-1] * 0.18] + [l for l in L[1:-1] if L[-1] * 0.18 < l < L[-1] * 0.82] + [L[-1] * 0.82]
            tg.append([titik(x) for x in ss_])
        if tg: jahit(ob, tg, sisi=sisi)
    return ob


def _elips_titik(cx, cz, a, d, a0, a1, n=12):
    return [(cx + a * math.cos(R(a0 + (a1 - a0) * i / n)), cz + d * math.sin(R(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def _ss(e0, e1, x):
    t = min(1.0, max(0.0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t)


def kepala_mesh(nama, W, Dp, H, coll, mat, induk, rahang=0.86, pipi=0.04, n=4.2, p=5.0, nu=40, nv=24):
    """kepala mainan: kotak-bulat superelips yang menyempit ke rahang, pipi bawah sedikit menggembung,
    muka depan rata, atas dan dagu rata dengan sudut membulat lebar. Tanpa sudut tajam (halus seluruhnya).
    Kembalikan (objek, ukur) dengan ukur(z) -> (setengah lebar, setengah dalam) pada tinggi z."""
    def ukur(z):
        t = min(1.0, max(0.0, z / H)); v = 2 * t - 1
        sq = max(0.0, 1 - abs(v) ** p) ** (1 / p)
        f = rahang + (1 - rahang) * _ss(0.0, 0.62, t) - 0.03 * _ss(0.62, 1.0, t)
        d = 0.92 + 0.08 * _ss(0.0, 0.55, t)
        g = 1 + pipi * math.exp(-((t - 0.36) / 0.2) ** 2)
        return W / 2 * f * g * sq, Dp / 2 * d * g * sq
    bm = bmesh.new(); cincin = []
    for i in range(1, nv):
        z = (0.5 - 0.5 * math.cos(math.pi * i / nv)) * H; a, b = ukur(z); r = []
        for k in range(nu):
            th = 2 * math.pi * k / nu; c, sn = math.cos(th), math.sin(th)
            r.append(bm.verts.new((a * math.copysign(abs(c) ** (2 / n), c), b * math.copysign(abs(sn) ** (2 / n), sn), z)))
        cincin.append(r)
    v0 = bm.verts.new((0, 0, 0)); v1 = bm.verts.new((0, 0, H))
    for r0, r1 in zip(cincin[:-1], cincin[1:]):
        for k in range(nu): bm.faces.new((r0[k], r0[(k + 1) % nu], r1[(k + 1) % nu], r1[k]))
    for k in range(nu):
        bm.faces.new((cincin[0][(k + 1) % nu], cincin[0][k], v0)); bm.faces.new((cincin[-1][k], cincin[-1][(k + 1) % nu], v1))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    ob = D._obj(nama, me, coll, mat); ob.parent = induk
    return ob, ukur


def kepala_bata(nama, W, Dp, H, coll, mat, induk, sisi=0.16, rahang=0.14, rahang_seg=1, atas=0.95, lunak=0.012, sudut=40):
    """kepala acuan: bata tegak, BUKAN telur. Muka depan rata; empat rusuk tegak dipotong miring
    (penampang segi delapan, sisi x W); rahang dipotong miring (rahang x H, rahang_seg>1 = lebih bulat);
    sedikit menyempit ke atas (atas); semua tepi dilunakkan tipis (lunak) supaya bersegi tapi tidak tajam.
    Kembalikan (objek, ukur(z) -> (setengah lebar, setengah dalam), yw(z, x) -> y muka depan untuk dekal)."""
    cs, cj, ct = sisi * W, rahang * H, 0.10 * H
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x *= W; v.co.y *= Dp; v.co.z = (v.co.z + 0.5) * H
    def tepi(f): return [e for e in bm.edges if f(e.verts[0].co, e.verts[1].co)]
    bmesh.ops.bevel(bm, geom=tepi(lambda a, b: abs(a.z - b.z) > H * 0.5), offset=cs, segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
    bmesh.ops.bevel(bm, geom=tepi(lambda a, b: a.z < 1e-5 and b.z < 1e-5), offset=cj, segments=rahang_seg, profile=0.5, affect="EDGES", clamp_overlap=True)
    bmesh.ops.bevel(bm, geom=tepi(lambda a, b: a.z > H - 1e-5 and b.z > H - 1e-5), offset=ct, segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
    if lunak > 0: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=lunak, segments=2, profile=0.5, affect="EDGES", clamp_overlap=True)
    for v in bm.verts:
        k = 1 - (1 - atas) * v.co.z / H; v.co.x *= k; v.co.y *= k
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    try: me.set_sharp_from_angle(angle=R(sudut))
    except Exception: pass
    ob = D._obj(nama, me, coll, mat); ob.parent = induk
    def _k(z): return 1 - (1 - atas) * z / H
    def ukur(z):
        k = _k(z); a, b = W / 2 * k, Dp / 2 * k
        susut = max(0.0, cj - z) + max(0.0, z - (H - ct))
        return a - susut, b - susut
    def yw(z, x=0.0):
        k = _k(z); a, b = W / 2 * k, Dp / 2 * k; xa = a - cs * k
        return -(b - max(0.0, abs(x) - xa) - max(0.0, cj - z)) - 0.0015
    return ob, ukur, yw


def kepala_lunak(nama, W, Dp, H, coll, mat, induk, rj=0.075, rd=0.070, rb=0.060, pipi=0.03, atas=0.95, nu=72):
    """kepala ronde 13: bagian atas tetap blok (muka depan rata, sisi tegak), tapi
    TANPA rusuk potong: sudut membulat halus (superelips), pipi bawah sedikit menggembung, rahang dan dagu membulat
    seperti huruf U (jari-jari rj tampak depan, rd tampak samping) lalu masuk ke leher. Belakang kepala lebih bulat.
    Kembalikan (objek, ukur(z) -> (setengah lebar, setengah dalam), yw(z, x) -> y muka depan, prof(z))."""
    rt = 0.09 * H
    def prof(z):
        zz = min(1.0, max(0.0, z / H)); k = 1 - (1 - atas) * zz
        a, bf, bb = W / 2, Dp / 2, Dp / 2
        if z < rj:   # ronde 14 (diukur dari close-up): rahang MIRING masuk (bukan busur bola), dagu bawah membulat kecil
            t_ = (rj - z) / rj; a = W / 2 * (1 - 0.40 * t_ ** 1.45)
            if z < rj * 0.22: a -= W / 2 * 0.10 * (1 - math.sqrt(max(0.0, 1 - ((rj * 0.22 - z) / (rj * 0.22)) ** 2)))
        if z < rd: bf = Dp / 2 - rd + math.sqrt(max(0.0, rd * rd - (rd - z) ** 2))
        if z < rb: bb = Dp / 2 - rb + math.sqrt(max(0.0, rb * rb - (rb - z) ** 2))
        g = 1 + pipi * math.exp(-((zz - 0.30) / 0.14) ** 2)
        a *= k * g; bf *= k * (1 + 0.5 * (g - 1)); bb *= k
        if z > H - rt:
            d = rt - math.sqrt(max(0.0, rt * rt - (z - (H - rt)) ** 2)); a -= d; bf -= d; bb -= d
        nf = 2.5 + 1.6 * _ss(0.0, rj * 1.6, z); nb = 2.4 + 0.5 * _ss(0.0, rb * 1.5, z)
        return a, bf, bb, nf, nb
    tz = [1.0, 0.997, 0.99, 0.978, 0.962, 0.94, 0.91, 0.86, 0.78, 0.68, 0.58, 0.48, 0.40, 0.33, 0.27, 0.22, 0.18, 0.145,
          0.115, 0.09, 0.07, 0.053, 0.039, 0.027, 0.017, 0.009, 0.0035, 0.0]
    bm = bmesh.new(); cincin = []
    for t in tz:
        z = H * t; a, bf, bb, nf, nb = prof(z); ring = []
        for kk in range(nu):
            th = 2 * math.pi * kk / nu; dep = math.sin(th) < 0
            x, y = _superelips(a, bf if dep else bb, nf if dep else nb, th)
            ring.append(bm.verts.new((x, y, z)))
        cincin.append(ring)
    for r0, r1 in zip(cincin[:-1], cincin[1:]):
        for kk in range(nu): bm.faces.new((r0[kk], r1[kk], r1[(kk + 1) % nu], r0[(kk + 1) % nu]))
    va = bm.verts.new((0, 0, H)); vb = bm.verts.new((0, 0, 0))
    for kk in range(nu):
        bm.faces.new((cincin[0][(kk + 1) % nu], cincin[0][kk], va)); bm.faces.new((cincin[-1][kk], cincin[-1][(kk + 1) % nu], vb))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    ob = D._obj(nama, me, coll, mat); ob.parent = induk
    def ukur(z):
        a, bf, bb, _, _ = prof(z); return a, (bf + bb) / 2
    def yw(z, x=0.0):
        a, bf, _, nf, _ = prof(z); u = min(abs(x) / max(a, 1e-4), 0.999)
        return -bf * (1 - u ** nf) ** (1 / nf) - 0.0015
    return ob, ukur, yw, prof


def tempurung(nama, prof, tebal, z0, z1, sudut, coll, mat, induk, nu=40, gerigi=0.0, blok=None):
    """rambut belakang ronde 13 (permintaan: rambut turun menutup belakang kepala, bukan topi di atas saja): kulit tipis
    yang mengikuti bentuk kepala (prof) dari z1 (atas, masuk ke blok rambut) turun ke z0 (tengkuk). sudut(z) -> sudut
    awal sisi kanan (derajat; 0 = sisi, 90 = belakang tengah); sisi kiri dicerminkan. Ditebalkan ke dalam (SOLIDIFY)."""
    nz = 22; bm = bmesh.new(); baris = []
    for i in range(nz + 1):
        z = z1 + (z0 - z1) * i / nz; a, bf, bb, nf, nb = prof(z); s0 = math.radians(sudut(z)); ring = []
        a, bf, bb = a + tebal, bf + tebal, bb + tebal
        if blok:   # di zona blok (di atas poni zf) berbentuk kotak-bulat membungkus belakang blok, lalu turun mengikuti kepala
            A_, yb_, yf_, jarak, zf_, zt_ = blok; w = _ss(zf_ - jarak, zf_, z)
            r_ = 0.035; dy = (r_ - math.sqrt(max(0.0, r_ * r_ - (z - (zt_ - r_)) ** 2))) if z > zt_ - r_ else 0.0
            a = a + (A_ - a) * w; bb = bb + (yb_ - dy - bb) * w; bf = bf + (-yf_ - bf) * w
            nf = nf + (10.0 - nf) * w; nb = nb + (10.0 - nb) * w
        for kk in range(nu + 1):
            th = s0 + (math.pi - 2 * s0) * kk / nu; dep = math.sin(th) < 0
            x, y = _superelips(a, bf if dep else bb, nf if dep else nb, th)
            zz = z + (gerigi * math.sin(kk * 0.9) * abs(math.sin(kk * 0.45)) if i == nz else 0.0)
            ring.append(bm.verts.new((x, y, zz)))
        baris.append(ring)
    for r0, r1 in zip(baris[:-1], baris[1:]):
        for kk in range(nu): bm.faces.new((r0[kk], r0[kk + 1], r1[kk + 1], r1[kk]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    ob = D._obj(nama, me, coll, mat); ob.parent = induk
    m = ob.modifiers.new("tebal", "SOLIDIFY"); m.thickness = tebal * 2.2; m.offset = 1.0; m.use_even_offset = True; m.use_rim = True
    p0 = me.polygons[0].center                         # arah normal bisa ke luar / dalam: tebalkan selalu ke dalam kepala
    if me.polygons[0].normal.dot(Vector((p0.x, p0.y, 0))) > 0: m.offset = -1.0
    return ob


def rambut_blok(nama, profil, y0, y1, coll, mat, induk, bulat=0.022, seg=3, sudut=40, zp=None):
    """rambut acuan: satu blok padat dari profil tampak depan [(x, z), ...] (berlawanan jarum jam dilihat dari
    depan) yang ditarik dari y0 (depan) ke y1 (belakang). Atas rata, sisi lurus, tepi poni bergerigi patah (bukan tetesan).
    Tepi muka depan dan belakang dilunakkan (bulat), rusuk ke belakang tetap tegas."""
    bm = bmesh.new()
    f = [bm.verts.new((x, y0, z)) for x, z in profil]; b = [bm.verts.new((x, y1, z)) for x, z in profil]
    n = len(profil)
    bm.faces.new(f); bm.faces.new(b[::-1])
    for i in range(n): bm.faces.new((f[i], b[i], b[(i + 1) % n], f[(i + 1) % n]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    datar = lambda e: abs(e.verts[0].co.y - e.verts[1].co.y) < 1e-6
    if zp is not None:   # tepi poni dilunakkan tipis saja, supaya tidak melengkung masuk ke belakang dahi
        ed = [e for e in bm.edges if datar(e) and max(e.verts[0].co.z, e.verts[1].co.z) <= zp + 0.004]
        bmesh.ops.bevel(bm, geom=ed, offset=0.006, segments=2, profile=0.5, affect="EDGES", clamp_overlap=True)
    ed = [e for e in bm.edges if datar(e) and (zp is None or min(e.verts[0].co.z, e.verts[1].co.z) > zp + 0.02)]
    bmesh.ops.bevel(bm, geom=ed, offset=bulat, segments=seg, profile=0.5, affect="EDGES", clamp_overlap=True)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for q in me.polygons: q.use_smooth = True
    try: me.set_sharp_from_angle(angle=R(sudut))
    except Exception: pass
    ob = D._obj(nama, me, coll, mat); ob.parent = induk
    return ob


def _sudut_bulat(cx, cz, r, a0, a1, n=5):
    return [(cx + r * math.cos(R(a0 + (a1 - a0) * i / n)), cz + r * math.sin(R(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]


def _kurangi(ob, pemotong, tumpul=0.0):
    """lubangi ob dengan pemotong (boolean difference, diterapkan), lalu buang pemotong. tumpul: bibir lubang dibulatkan."""
    m = ob.modifiers.new("lubang", "BOOLEAN"); m.operation = "DIFFERENCE"; m.object = pemotong; m.solver = "EXACT"
    if tumpul > 0:
        bv = ob.modifiers.new("tumpul", "BEVEL"); bv.width = tumpul; bv.segments = 3; bv.limit_method = "ANGLE"; bv.angle_limit = R(55)
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear(); lama = ob.data; ob.data = me; bpy.data.meshes.remove(lama)
    for q in me.polygons: q.use_smooth = True
    try: me.set_sharp_from_angle(angle=R(50))
    except Exception: pass
    pm = pemotong.data; bpy.data.objects.remove(pemotong); bpy.data.meshes.remove(pm)
    return ob


def gumpal_mesh(nama, elemen, coll, mat, induk, res=0.009, ambang=0.6):
    """massa lunak seperti tanah liat dari elemen metaball, langsung dijadikan mesh (rambut).
    elemen: [(jenis 'CUBE'|'ELLIPSOID'|'BALL', co, radius, ukuran xyz atau None, rot derajat atau None, negatif), ...].
    Permukaan elemen tunggal ada di 0,575 x radius (CUBE: ukuran + 0,575 r; ELLIPSOID: 0,575 r x ukuran)."""
    from mathutils import Euler
    mb = bpy.data.metaballs.new("mb" + "".join(ch for ch in nama if ch.isalnum()))
    mb.resolution = res; mb.render_resolution = res; mb.threshold = ambang
    ob = bpy.data.objects.new(mb.name, mb); bpy.context.scene.collection.objects.link(ob)
    for jenis, co, r, uk, rot, neg in elemen:
        e = mb.elements.new(type=jenis); e.co = co; e.radius = r; e.use_negative = neg
        if uk: e.size_x, e.size_y, e.size_z = uk
        if rot: e.rotation = Euler([R(x) for x in rot]).to_quaternion()
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg)); me.name = nama
    bpy.data.objects.remove(ob); bpy.data.metaballs.remove(mb)
    for q in me.polygons: q.use_smooth = True
    o = D._obj(nama, me, coll, mat); o.parent = induk
    return o


def _poligon_datar(nama, titik2d, mat, induk, loc, coll):
    bm = bmesh.new(); vs = [bm.verts.new((x, 0, z)) for x, z in titik2d]; bm.faces.new(vs)
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    ob = bpy.data.objects.new(nama, me); coll.objects.link(ob); ob.parent = induk; ob.location = loc
    return ob


def _elips(rx, rz, a0=0, a1=360, n=24):
    return [(math.cos(R(a0 + (a1 - a0) * i / n)) * rx, math.sin(R(a0 + (a1 - a0) * i / n)) * rz) for i in range(n + (0 if a1 - a0 >= 360 else 1))]


# ------------------------------------------------------------------ ekspresi & pose
# mata: buka | setengah | lengkung (senang ^ ^) | pejam | kaget ; alis (miring, naik) ; mulut: kecil | senyum | datar | o | buka | sinis | murung
EXPR = {
    "netral": dict(mata="buka", alis=(0, 0.0), mulut="kecil"),
    "senyum": dict(mata="buka", alis=(-4, 0.004), mulut="senyum"),
    "senang": dict(mata="lengkung", alis=(-6, 0.008), mulut="buka"),
    "tawa":   dict(mata="lengkung", alis=(-8, 0.012), mulut="buka"),
    "kaget":  dict(mata="kaget", alis=(-6, 0.018), mulut="o"),
    "bingung": dict(mata="buka", alis=(-14, 0.008), mulut="o", keringat=True),
    "sedih":  dict(mata="buka", alis=(-18, 0.004), mulut="murung"),
    "marah":  dict(mata="buka", alis=(20, -0.010), mulut="datar"),
    "sinis":  dict(mata="setengah", alis=(4, -0.004), mulut="datar"),
    "ngantuk": dict(mata="setengah", alis=(-6, 0.0), mulut="kecil"),
    "pejam":  dict(mata="pejam", alis=(0, 0.0), mulut="kecil"),
    "bicara": dict(mata="buka", alis=(-3, 0.004), mulut="o"),
    "gugup":  dict(mata="buka", alis=(-12, 0.010), mulut="senyum", keringat=True),
}

POSE = {
    "diri":    dict(),
    "santai":  dict(lenganL=(4, 6), lenganR=(-4, 6)),
    "sodor":   dict(lenganL=(70, 2), lenganR=(70, 2), sikuL=10, sikuR=10),
    "pegang":  dict(lenganL=(30, 6), lenganR=(30, 6), sikuL=62, sikuR=62),           # dua tangan di depan perut (buku, mangkok)
    "pegang1": dict(lenganR=(30, 4), sikuR=70, lenganL=(2, 5)),
    "tunjuk":  dict(lenganR=(85, 6), lenganL=(2, 5)),
    "pinggang": dict(lenganL=(-6, 34), lenganR=(-6, 34), sikuL=72, sikuR=72),
    "silang":  dict(lenganL=(48, -30), lenganR=(44, -30), sikuL=100, sikuR=96, kepala=(0, 0, 3)),
    "pikir":   dict(lenganR=(42, 8), sikuR=122, kepala=(4, 8, 6), lenganL=(2, 5)),
    "kaget":   dict(lenganL=(40, 24), lenganR=(40, 24), sikuL=40, sikuR=40, badan=(-6, 0), kepala=(-6, 0, 0)),
    "lambai":  dict(lenganR=(150, 22), sikuR=20, lenganL=(2, 5)),
    "duduk":   dict(kakiL=88, kakiR=88, lututL=88, lututR=88, lenganL=(16, 6), lenganR=(16, 6), sikuL=34, sikuR=34),
    "lesu":    dict(lenganL=(6, 2), lenganR=(6, 2), badan=(10, 0), kepala=(12, 0, 0)),
}
# skala tokoh terhadap set. Acuan: tokoh seukuran orang dewasa di ruang biasa (kepala sejajar jam dinding),
# jadi tinggi tokoh ~1,74 m (1,34 m x 1,3). Semua ukuran tokoh di bawah ditulis untuk skala 1.
SKALA = 1.3
NAMA = []          # nama semua tokoh yang sudah dibangun (lembut.py memakainya untuk garis, bahan, dan anti-kedip)
TEPI = 0.4          # kuat kilau tepi bahan tokoh
RATA = 0.30         # ronde 14: bagian warna tokoh yang "dicat rata" (emisi warna dasar), meredam kontras bayangan
BAWAAN = dict(lenganL=(0, 0), lenganR=(0, 0), sikuL=0.0, sikuR=0.0, lututL=0.0, lututR=0.0, kakiL=0.0, kakiR=0.0, badan=(0, 0), kepala=(0, 0, 0), z=0.0)


def campur(a, b, k):
    o = {}
    for kk in BAWAAN:
        da, db = a.get(kk, BAWAAN[kk]), b.get(kk, BAWAAN[kk])
        o[kk] = tuple(x + (y - x) * k for x, y in zip(da, db)) if isinstance(da, tuple) else da + (db - da) * k
    return o


# ------------------------------------------------------------------ tokoh
class Boneka:
    """
    rambut: 'balok' (cowok, atas rata) | 'belah' (balok dengan belahan samping) | 'pendek' (tipis, orang tua) |
            'panjang' (cewek tanpa hijab) | None
    tutup:  None | 'hijab' | 'peci' | 'topi'
    busana: 'seragam' (kemeja putih lengan pendek + celana) | 'kaos' | 'kemeja' (lengan panjang) | 'jaket' |
            'singlet' (+ sarung) | 'gamis' (baju panjang sampai mata kaki) | 'daster'
    tubuh:  'biasa' | 'gendut' | 'kecil' (anak)
    """

    def __init__(self, nama, kulit="#c98d58", rambut="balok", warna_rambut="#24221f", tutup=None, warna_tutup="#2d2d2d",
                 busana="seragam", baju="#f2f1ec", celana="#7d8188", sepatu="#1e1e22", sarung=("#5a3a2a", "#c7a25a"),
                 tubuh="biasa", kacamata=None, kumis=None, papan_nama=None, lencana="#22346e", rok=None, skala=1.0, coll=None, seed=None,
                 tepi_hijab=None, pita_peci=None, panel_peci=None):
        global _TEPI
        _TEPI = TEPI
        try: self._bangun(nama, kulit, rambut, warna_rambut, tutup, warna_tutup, busana, baju, celana, sepatu, sarung, tubuh, kacamata, kumis,
                          papan_nama, lencana, rok, skala, coll, seed, tepi_hijab, pita_peci, panel_peci)
        finally: _TEPI = 0.0

    def _bangun(self, nama, kulit, rambut, warna_rambut, tutup, warna_tutup, busana, baju, celana, sepatu, sarung, tubuh, kacamata, kumis,
                papan_nama, lencana, rok, skala, coll, seed, tepi_hijab, pita_peci, panel_peci):
        skala = skala * SKALA
        self.nama = nama; self.s = skala
        if nama not in NAMA: NAMA.append(nama)
        c = self.coll = coll or D.koleksi("tokoh")
        self.cd = D.koleksi("dekal")
        n = self.n = lambda x: f"{nama}_{x}"
        rng = self.rng = random.Random(seed if seed is not None else sum(map(ord, nama)))
        kulit = _kulit(kulit)
        mk = self.mk = cat(n("kulit"), kulit, kasar=0.55, kilap=0.32, variasi=0.05)
        self.warna_rambut = warna_rambut
        if busana == "daster":       # acuan: dasar oranye-peach + bunga merah/putih/kuning + daun hijau
            mb = cat(n("baju_bunga"), baju, kasar=0.8, kilap=0.14, variasi=0.04, pola="bunga", pola_skala=13.0)   # ronde 12: acuan lebih rapat, bunga lebih kecil
        else:
            mb = cat(n("baju"), baju, kasar=0.78, kilap=0.18, variasi=0.04)
        mbg = cat(n("baju_lipat"), _kali(baju, 0.86), kasar=0.8, kilap=0.15)
        mc = cat(n("celana"), celana, kasar=0.85, kilap=0.15, variasi=0.05)
        ms = cat(n("sepatu"), sepatu, kasar=0.45, kilap=0.45, variasi=0.03)
        msol = cat("sol_" + sepatu, _kali(sepatu, 1.6) if sepatu != "#1e1e22" else "#3a3a40", kasar=0.6)
        mr = self.mr = cat(n("rambut"), warna_rambut, kasar=0.9, kilap=0.08, variasi=0.08, tepi=0.0)
        gendut = tubuh == "gendut"; kecil = tubuh == "kecil"
        # ronde 16 (diukur ulang, acuan: kepala+rambut 36%, badan 37%, kaki 27%): badan kita 44% dan kaki
        # 22%, jadi badan dipendekkan dan kaki dipanjangkan (kepala kini juga duduk lebih rendah di kerah)
        # ronde 16: acuan depan, badan setinggi perut ~1,2x lebar muka (~1,0x lebar rambut); kita 1,27x
        TW, TD, TH = (0.49, 0.36, 0.48) if gendut else ((0.34, 0.25, 0.38) if kecil else (0.38, 0.28, 0.45))
        HIP = 0.27 if kecil else 0.39
        LW, LD = (0.15, 0.17) if kecil else (0.17, 0.19)
        self.TW, self.TD, self.TH, self.HIP = TW, TD, TH, HIP
        self.root = D.kosong(n("root"), coll=c); self.root.scale = (skala,) * 3
        tutup_kaki = busana in ("singlet", "gamis", "daster") or bool(rok)

        # ---------------- kaki
        self.kaki, self.lutut = {}, {}
        paha = HIP - (0.25 if not kecil else 0.18)
        for sisi, sx in (("L", 1), ("R", -1)):
            e = D.kosong(n("kaki" + sisi), (TW * 0.23 * sx, 0, HIP - 0.02), self.root, c)
            ph = bongkah(n("paha" + sisi), (LW, LD, paha + 0.02), (0, 0, 0.02), c, mc, bulat=0.06, seg=3, pivot="atas", gembung=0.06, induk=e)
            lt = D.kosong(n("lutut" + sisi), (0, 0, -paha), e, c)
            betis = HIP - 0.02 - paha - 0.085
            bt = bongkah(n("betis" + sisi), (LW * 0.96, LD * 0.96, betis + 0.02), (0, 0, 0.01), c, mc if not tutup_kaki else mk, bulat=0.05, seg=3, pivot="atas", induk=lt)
            if not tutup_kaki:
                # celana (acuan): lipit tengah depan + tambalan lutut kotak
                jahit(ph, [[(0, 0.01), (0, -paha + 0.005)]])
                lipat(ph, [[(-LW * 0.42, -paha + 0.035), (LW * 0.10, -paha + 0.028)], [(-LW * 0.05, -paha + 0.065), (LW * 0.42, -paha + 0.052)]],
                      dalam=0.004, lebar=0.008, tinta=False)
                kx = LW * 0.30
                jahit(bt, [[(-kx, -0.012), (-kx, -0.07), (kx, -0.07), (kx, -0.012), (-kx, -0.012)], [(0, -0.07), (0, -betis + 0.01)]])
            sp = bongkah(n("sepatu" + sisi), (LW * 1.06, LD * 1.38, 0.10), (0, -LD * 0.16, -betis - 0.005), c, ms, bulat=0.045, seg=3, pivot="atas", atas=(0.92, 0.9), induk=lt)
            bongkah(n("sol" + sisi), (LW * 1.08, LD * 1.40, 0.022), (0, -LD * 0.16, -betis - 0.083), c, msol, bulat=0.01, seg=1, pivot="atas", induk=lt)
            self.kaki[sisi] = e; self.lutut[sisi] = lt

        # ---------------- badan
        self.pinggul = D.kosong(n("pinggul"), (0, 0, HIP), self.root, c)
        if busana in ("singlet", "gamis", "daster") or rok:
            ws = sarung if busana == "singlet" else ((rok, rok) if rok else (baju, _kali(baju, 0.8)))
            # sarung (acuan): kotak-kotak blok bertumpuk + garis tipis terang, gulungan di pinggang
            msr = mb if (busana == "daster" and not rok) else cat(n("sarung"), ws[0], kasar=0.85, kilap=0.1, pola="tartan" if busana == "singlet" else None,
                      pola_warna=ws[1], pola_warna2=ws[2] if len(ws) > 2 else None, pola_skala=2.4)
            panjang = HIP - 0.07
            if busana == "daster" and not rok:   # daster = satu kain: rok naik ke dalam badan, sisi menyambung rata tanpa takik pinggang
                sr = bongkah(n("sarung"), (TW * 0.97, TD * 0.97, panjang + 0.10), (0, 0, 0.14), c, msr, bulat=0.06, seg=3, pivot="atas", atas=(1.0, 1.0), bawah=(1.08, 1.10),
                             iris=28, kerut=(4.5, 0.035), induk=self.pinggul)
            else:
                sr = bongkah(n("sarung"), (TW * 0.98, TD * 1.02, panjang), (0, 0, 0.04), c, msr, bulat=0.06, seg=3, pivot="atas", atas=(1.0, 1.0), bawah=(1.06, 1.08), induk=self.pinggul)
            if busana == "singlet":
                bongkah(n("sarung_gulung"), (TW * 1.01, TD * 1.07, 0.05), (0, 0, 0.055), c, msr, bulat=0.024, seg=3, pivot="atas", induk=self.pinggul)
                jahit(sr, [[(-TW * 0.12, -0.03), (-TW * 0.16, -panjang + 0.08)], [(TW * 0.20, -0.04), (TW * 0.26, -panjang + 0.1)]])
            self.rok = True
        else:
            bongkah(n("celana_atas"), (TW * 0.96, TD * 0.98, 0.12), (0, 0, 0.04), c, mc, bulat=0.05, pivot="atas", induk=self.pinggul)
            self.rok = False
        badan_mat = mb
        keluar = busana in ("seragam", "kemeja", "kaos")            # baju dikeluarkan (acuan): ujung baju menutup pinggang celana
        # ronde 12: badan seperti TONG, mengecil ke bahu (bahu landai), bukan kotak lurus
        aw_, bw_, gb_ = (0.80 if gendut else 0.84), (1.03 if keluar else 0.95), (0.14 if gendut else 0.09)
        z0b, hb = (-0.05 if keluar else 0.0), TH + (0.05 if keluar else 0)
        def lebar(z):                                      # setengah lebar badan setinggi z (untuk sendi lengan, lubang ketiak)
            t = min(1.0, max(0.0, (z - z0b) / hb)); return TW / 2 * (bw_ + (aw_ - bw_) * t) * (1 + gb_ * math.sin(math.pi * t))
        self.lebar_badan = lebar
        self.badan = bongkah(n("badan"), (TW, TD, hb), (0, 0, z0b), c, badan_mat, bulat=0.14 if not gendut else 0.16, seg=4,
                             pivot="bawah", atas=(aw_, 0.92), bawah=(bw_, 1.03) if keluar else (bw_, 0.98), gembung=gb_, iris=10, induk=self.pinggul)
        if busana == "singlet":
            # singlet = badan itu sendiri: bahan putih, leher lebar dan bahu luar berbahan kulit (bidang dibelah, bukan tempelan)
            msg = cat(n("singlet"), "#f1efe8", kasar=0.8, kilap=0.15)
            me = self.badan.data; me.materials.clear(); me.materials.append(msg); me.materials.append(mk)
            # leher bulat tinggi + lubang lengan lengkung; batas bahan digambar garis jahitan
            na, nd = TW * 0.19, (0.062 if gendut else 0.055)   # ronde 12: lubang leher kecil, tertutup gulungan tebal
            la, ld = TW * 0.17, 0.15
            leher = _elips_titik(0, TH, na, nd, 180, 360, 14)
            xk = lebar(TH - 0.03)
            ketiak = [_elips_titik(sx * xk, TH, la, ld, a0, a1, 8) for sx, a0, a1 in ((1, 180, 285), (-1, 255, 360))]
            jahit(self.badan, [leher] + ketiak, sisi=0)
            bm = bmesh.new(); bm.from_mesh(me); lay = _tanda_layer(bm)
            def kulit_(cc):
                if (cc.x / na) ** 2 + ((cc.z - TH) / nd) ** 2 < 1: return True
                return any(((cc.x - sx * xk) / la) ** 2 + ((cc.z - TH) / ld) ** 2 < 1 for sx in (-1, 1))
            for f in bm.faces: f.material_index = 1 if kulit_(f.calc_center_median()) else 0
            for e in bm.edges:
                if len(e.link_faces) == 2 and e.link_faces[0].material_index != e.link_faces[1].material_index: e[lay] = True
            bm.to_mesh(me); bm.free()
            jahit(self.badan, [[(-TW * 0.7, 0.035), (TW * 0.7, 0.035)]], sisi=0)
            jahit(self.badan, [[(TW * 0.2, TH * 0.74), (TW * 0.2, TH * 0.6)]])
        self.perut = None
        if gendut:                                         # perut bundar menonjol ke depan-bawah
            # ronde 12: perut BOLA besar menonjol ~10 cm di depan dada dan menggantung di atas gulungan sarung
            self.perut = bongkah(n("perut"), (TW * 0.78, TD * 0.80, TH * 0.66), (0, -TD * 0.34, -0.02), c, self.badan.data.materials[0], bulat=0.15, seg=4,
                                 pivot="bawah", gembung=0.22, bawah=(0.92, 0.92), induk=self.pinggul)
        # ronde 13 (permintaan: baju banyak lipatan, lebih manusiawi): lipatan kain TIMBUL sebelum tempelan baju dipasang
        if busana in ("seragam", "kemeja", "kaos", "jaket"):
            lp = [[(-TW * 0.47, TH * 0.80), (-TW * 0.40, TH * 0.67), (-TW * 0.35, TH * 0.53)],          # tarikan ketiak
                  [(TW * 0.47, TH * 0.79), (TW * 0.41, TH * 0.66), (TW * 0.37, TH * 0.55)],
                  [(-TW * 0.46, TH * 0.44), (-TW * 0.36, TH * 0.40), (-TW * 0.27, TH * 0.385)],          # kerut samping
                  [(TW * 0.46, TH * 0.47), (TW * 0.38, TH * 0.43)],
                  [(-TW * 0.05, TH * 0.70), (TW * 0.02, TH * 0.655)]]                                    # dada tengah
            if busana != "seragam":                       # tanpa pelat perut: kerut pinggang di atas kelim
                lp += [[(-TW * 0.42, TH * 0.13), (-TW * 0.26, TH * 0.17), (-TW * 0.12, TH * 0.15)],
                       [(-TW * 0.04, TH * 0.07), (TW * 0.10, TH * 0.11), (TW * 0.22, TH * 0.09)],
                       [(TW * 0.20, TH * 0.24), (TW * 0.33, TH * 0.20), (TW * 0.44, TH * 0.22)],
                       [(-TW * 0.20, TH * 0.32), (-TW * 0.08, TH * 0.27)]]
            lipat(self.badan, lp, dalam=0.0058, lebar=0.014, tinta=[0, 1, 2, 5, 6])
            lipat(self.badan, [[(-TW * 0.40, TH * 0.70), (-TW * 0.25, TH * 0.45)], [(TW * 0.38, TH * 0.68), (TW * 0.26, TH * 0.47)]],
                  dalam=0.004, lebar=0.017, sisi=1, tinta=False)
        elif busana == "singlet":                          # acuan: singlet tertarik di dada, berkerut di atas perut
            lipat(self.badan, [[(-TW * 0.30, TH * 0.70), (-TW * 0.16, TH * 0.64), (-TW * 0.04, TH * 0.66)],
                               [(TW * 0.06, TH * 0.63), (TW * 0.20, TH * 0.67), (TW * 0.32, TH * 0.74)],
                               [(-TW * 0.42, TH * 0.56), (-TW * 0.30, TH * 0.52)], [(TW * 0.42, TH * 0.55), (TW * 0.31, TH * 0.51)]],
                  dalam=0.006, lebar=0.015, tinta=False)
            if self.perut:
                lipat(self.perut, [[(-TW * 0.26, TH * 0.50), (-TW * 0.10, TH * 0.47), (TW * 0.06, TH * 0.48)],
                                   [(TW * 0.12, TH * 0.44), (TW * 0.26, TH * 0.47)], [(-TW * 0.30, TH * 0.10), (-TW * 0.14, TH * 0.06)]],
                      dalam=0.0065, lebar=0.017, tinta=[0])
        elif busana in ("daster", "gamis"):
            lipat(self.badan, [[(-TW * 0.40, TH * 0.66), (-TW * 0.32, TH * 0.52)], [(TW * 0.40, TH * 0.64), (TW * 0.33, TH * 0.50)]],
                  dalam=0.004, lebar=0.016)
        alas = [self.badan] + ([self.perut] if self.perut else [])
        Y = -TD / 2 * (1.12 if gendut else 1.04)            # muka depan badan (untuk detail baju)
        if busana == "singlet":
            # acuan: leher singlet berpita tebal timbul, lipatan melintang di perut (bukan sekadar garis)
            na, nd, w = TW * 0.19, (0.062 if gendut else 0.055), 0.019
            luar = [(x, min(z, TH - 0.004)) for x, z in _elips_titik(0, TH, na + w, nd + w, 180, 360, 20)]
            dalam = [(x, min(z, TH - 0.004)) for x, z in _elips_titik(0, TH, na - w * 0.6, nd - w * 0.6, 360, 180, 20)]
            tambal(n("pita_leher"), luar + dalam, 0.021, alas, c, msg, self.pinggul, rapat=0.008, lunak=0.009)
            zl = TH * (0.30 if gendut else 0.26)
            atas_ = [(x, zl + 0.006 * math.sin(x * 38)) for x in [-TW * 0.42 + TW * 0.84 * i / 16 for i in range(17)]]
            bawah_ = [(x, z - 0.024 + 0.004 * math.sin(x * 51)) for x, z in atas_[::-1]]
            tambal(n("lipat_perut"), atas_ + bawah_, 0.010, alas, c, msg, self.pinggul, rapat=0.01, lunak=0.006)
        if busana in ("seragam", "kemeja"):
            if tutup != "hijab":
                # kerah: pita leher tegak + dua daun kerah lebar yang rebah MENEMPEL di dada-bahu,
                # ujung runcing turun ke tengah membentuk V (tertutup jubah bila berhijab)
                bongkah(n("kerah_b"), (TW * 0.50, TD * 0.58, 0.05), (0, 0.012, TH - 0.012), c, mb, bulat=0.018, induk=self.pinggul)
                # acuan: kerah = pelat lebar mengelilingi leher sampai bahu, tepi bawahnya bergerigi seperti mahkota
                # (dua ujung turun mengapit takik tengah), terbelah di tengah depan; garis jahitan ganda mengikuti tepinya
                for sx in (-1, 1):
                    # ronde 11 (diukur ulang dari close-up): mahkota kerah hanya selebar +-0,3 badan dan turun ~0,15 TH
                    kr = [(0.0, TH * 0.913), (0.016, TH * 0.895), (0.040, TH * 0.846), (0.083, TH * 0.876), (0.121, TH * 0.935), (0.117, TH - 0.006), (0.010, TH - 0.004)]
                    kr = [(x * sx, z) for x, z in kr]
                    ob = tambal(n("kerah"), kr if sx > 0 else kr[::-1], 0.015, alas, c, mb, self.pinggul, rapat=0.009, lunak=0.005)
                    if ob: jahit(ob, [[(0.012 * sx, TH * 0.904), (0.040 * sx, TH * 0.866), (0.081 * sx, TH * 0.892), (0.108 * sx, TH * 0.932)]])
            if busana == "kemeja":                            # kemeja biasa: plaket kancing; seragam polos
                jahit(self.badan, [[(-0.009, TH * 0.06), (-0.009, TH * 0.80)], [(0.009, TH * 0.06), (0.009, TH * 0.80)]])
            # saku dada kiri tokoh (timbul, sudut membulat)
            sxk, szk = TW * 0.24, TH * 0.52
            saku = _sudut_bulat(sxk + 0.046, szk - 0.043, 0.012, 270, 360, 3) + [(sxk + 0.058, szk + 0.055), (sxk - 0.058, szk + 0.055)] + _sudut_bulat(sxk - 0.046, szk - 0.043, 0.012, 180, 270, 3)
            sk_ = tambal(n("saku"), saku, 0.008, alas, c, mb, self.pinggul, rapat=0.012, lunak=0.003)
            alas_s = alas + ([sk_] if sk_ else [])
            def depan(x, z, ob=alas_s):
                h = _tembak([_bvh(o) for o in ob], x, z); return h[0].y if h else Y
            if lencana and busana == "seragam" and tutup != "hijab":     # siswi berhijab: lencana tertutup hijab
                # lencana sekolah: perisai biru tua berbintang kuning di POJOK ATAS LUAR saku, menyembul di atas tepinya
                tepi_ = [(-0.030, 0.034), (0.030, 0.034), (0.030, 0.006), (0.022, -0.016), (0.0, -0.034), (-0.022, -0.016), (-0.030, 0.006)]
                lx, lz = sxk + 0.030, szk + 0.050
                ps = prisma(n("lencana"), tepi_, 0.004, (lx, depan(lx, lz) - 0.0035, lz), c, cat("lencana_" + lencana, lencana, kasar=0.55, kilap=0.25), self.pinggul)
                bintang = [((0.0175 if i % 2 == 0 else 0.0072) * math.sin(R(i * 36)), (0.0175 if i % 2 == 0 else 0.0072) * math.cos(R(i * 36))) for i in range(10)]
                prisma(n("lencana_b"), bintang, 0.0015, (0, -0.0024, 0.003), self.cd, D.datar("lencana_kuning", "#f2c230"), ps)
            if papan_nama and tutup != "hijab":
                px_, pz_ = -TW * 0.24, TH * 0.585
                pn = bongkah(n("papan_nama"), (0.11, 0.008, 0.026), (px_, depan(px_, pz_, alas) - 0.004, pz_), c, cat("papan_hitam", "#1a1a1c", kasar=0.4), bulat=0.003, seg=1, induk=self.pinggul)
                t = D.teks(n("nama_t"), papan_nama.upper(), 0.016, (0, -0.0055, -0.001), self.cd, D.datar("teks_putih", "#f4f4f4"), tebal=0.0005, induk=pn)
                t.data.space_character = 1.15
            if busana == "seragam":
                # acuan: pelat perut besar timbul (tepi atas hampir lurus, sudut membulat turun ke sisi) memuat heksagon
                # timbul bertingkat; garis dada melintang setinggi bawah saku
                w_ = TW * 0.47
                pp = [(-w_, 0.0), (w_, 0.0), (w_, 0.125), (w_ - 0.05, 0.165), (-w_ + 0.05, 0.165), (-w_, 0.125)]
                pl = tambal(n("pelat_perut"), pp, 0.010, alas, c, mb, self.pinggul, rapat=0.011, lunak=0.005)
                zh_, hh = 0.088, 0.050
                hx = lambda a, b: [(-a, zh_), (-a * 0.62, zh_ - b), (a * 0.62, zh_ - b), (a, zh_), (a * 0.62, zh_ + b), (-a * 0.62, zh_ + b)]
                h1 = tambal(n("heksa"), hx(0.100, hh), 0.012, alas + ([pl] if pl else []), c, mb, self.pinggul, rapat=0.009, lunak=0.004)
                if h1: tambal(n("heksa_d"), hx(0.060, hh * 0.55), 0.005, [h1], c, mbg, self.pinggul, rapat=0.007, lunak=0.002)
                jahit(self.badan, [[(-TW * 0.55, TH * 0.41), (TW * 0.55, TH * 0.41)]])
            # jahitan: garis bahu berzigzag di bawah kerah, panel samping dari ketiak, kelim bawah
            jahit(self.badan, [
                [(-TW * 0.62, TH * 0.84), (-TW * 0.40, TH * 0.79), (-TW * 0.22, TH * 0.745), (0, TH * 0.725), (TW * 0.22, TH * 0.745), (TW * 0.40, TH * 0.79), (TW * 0.62, TH * 0.84)],
                [(-TW * 0.42, TH * 0.70), (-TW * 0.40, TH * 0.22)], [(TW * 0.42, TH * 0.70), (TW * 0.40, TH * 0.22)]])
            jahit(self.badan, [[(-TW * 0.7, -0.02), (TW * 0.7, -0.02)]], sisi=0)
            jahit(self.badan, [[(-TW * 0.62, TH * 0.78), (TW * 0.62, TH * 0.78)]], sisi=1)
        elif busana == "kaos":
            rr, xf, yf_ = (0.16 if gendut else 0.125), self.lebar_badan(TH) - (0.16 if gendut else 0.125), TD / 2 * 0.94 - (0.16 if gendut else 0.125)
            cin = []
            for i in range(32):
                a_ = 2 * math.pi * i / 32; x, y = TW * 0.21 * math.cos(a_), TD * 0.33 * math.sin(a_) - 0.006
                dx, dy = max(0.0, abs(x) - xf), max(0.0, abs(y) - yf_)
                cin.append((x, y, TH - (rr - math.sqrt(max(0.0, rr * rr - dx * dx - dy * dy))) + 0.004))
            pipa(n("kerah_k"), cin, 0.013, c, mbg, self.pinggul, tutup=True)
            jahit(self.badan, [[(-TW * 0.7, 0.025), (TW * 0.7, 0.025)]], sisi=0)
            jahit(self.badan, [[(-TW * 0.44, TH * 0.34), (-TW * 0.30, TH * 0.22)], [(TW * 0.46, TH * 0.30), (TW * 0.33, TH * 0.20)]])
        elif busana == "jaket":
            # jaket: kerah lipat (lapel), kemeja dalam gelap berbentuk V, kancing (+), tutup saku, kelim
            me = self.badan.data; me.materials.append(cat(n("baju_dalam"), _kali(baju, 0.58), kasar=0.8))
            vx, vz = TW * 0.2, TH * 0.45
            jahit(self.badan, [[(-vx, TH + 0.01), (0, vz), (vx, TH + 0.01)]])
            bm = bmesh.new(); bm.from_mesh(me)
            for f in bm.faces:
                cc = f.calc_center_median()
                if cc.y < 0 and cc.z > vz and abs(cc.x) < vx * (cc.z - vz) / (TH + 0.01 - vz): f.material_index = 1
            bm.to_mesh(me); bm.free()
            jahit(self.badan, [
                [(-vx, TH), (-TW * 0.37, TH * 0.80), (-TW * 0.31, TH * 0.74), (-TW * 0.06, vz + 0.02)],
                [(vx, TH), (TW * 0.37, TH * 0.80), (TW * 0.31, TH * 0.74), (TW * 0.06, vz + 0.02)],
                [(0, vz), (0, 0.0)]])
            jahit(self.badan, [[(-TW * 0.7, TH * 0.08), (TW * 0.7, TH * 0.08)]], sisi=0)
            bongkah(n("kerah_j"), (TW * 0.52, TD * 0.46, 0.06), (0, TD * 0.2, TH - 0.012), c, mb, bulat=0.025, seg=2, induk=self.pinggul)
            for sx in (-1, 1): bongkah(n("saku_j"), (0.12, 0.014, 0.036), (TW * 0.27 * sx, Y - 0.003, TH * 0.24), c, mbg, bulat=0.007, seg=2, induk=self.pinggul)
            for z in (TH * 0.56, TH * 0.36): self._plus(n("kancing_j"), 0.021, (TW * 0.13, Y - 0.004, z), self.pinggul, mbg, sumbu="y")
        elif busana in ("gamis", "daster"):
            jahit(self.badan, [[(-TW * 0.24, TH + 0.01), (-TW * 0.16, TH * 0.86), (0, TH * 0.82), (TW * 0.16, TH * 0.86), (TW * 0.24, TH + 0.01)]])
            jahit(self.badan, [[(-TW * 0.7, TH * 0.28), (TW * 0.7, TH * 0.28)]], sisi=0)
            if busana == "daster":       # acuan: kerut kain lembut di perut = goresan pendek melengkung (ronde 12: bukan pita timbul)
                jahit(self.badan, [[(-TW * 0.34, TH * 0.40), (-TW * 0.20, TH * 0.37), (-TW * 0.06, TH * 0.385)],
                                   [(TW * 0.04, TH * 0.33), (TW * 0.18, TH * 0.30), (TW * 0.32, TH * 0.32)],
                                   [(-TW * 0.26, TH * 0.20), (-TW * 0.10, TH * 0.175), (TW * 0.06, TH * 0.19)]])

        # ---------------- lengan: lengan baju (atas), sendi bahu bulat, lengan bawah, tangan kepal
        lengan_panjang = busana in ("kemeja", "jaket", "gamis", "daster")
        tanpa_lengan = busana == "singlet"
        mlb = mk if tanpa_lengan else mb
        # ronde 14 (diukur: lengan acuan ~0,24-0,27 lebar muka, menempel ke badan; gemuk berlengan tebal)
        AW = 0.13 if gendut else (0.09 if kecil else 0.10)
        self.lengan, self.siku, self.tangan = {}, {}, {}
        for sisi, sx in (("L", 1), ("R", -1)):
            hj_ = tutup == "hijab"           # berhijab: bahu tertutup jubah, lengan keluar dari bawahnya
            # bahu landai (acuan): puncak lengan sedikit di bawah puncak badan, sendi menempel di sisi tong
            # ronde 16: bahu = lengkung badan; lengan baju mulai LEBIH RENDAH dan menempel,
            # bukan gumpal di pojok atas (terbaca bantalan bahu / robot)
            zp = TH - (0.11 if hj_ else 0.115); xp = self.lebar_badan(zp) + AW * (0.12 if hj_ else (0.04 if tanpa_lengan else 0.10))
            self.x_lengan, self.AW = xp, AW
            e = D.kosong(n("lengan" + sisi), (xp * sx, 0, zp), self.pinggul, c)
            e.rotation_mode = "YXZ"
            if tanpa_lengan:   # ronde 14: lengan atas kulit = satu blok panjang dari bawah tali singlet, bukan bola
                lb = bongkah(n("lbaju" + sisi), (AW * 0.98, AW * 1.05, 0.23), (0, 0, 0.085), c, mlb, bulat=AW * 0.46, seg=4, pivot="atas",
                             gembung=0.04, bawah=(0.94, 0.94), induk=e, sudut=60)
                segi(lb, 0.20, 0.5)
            else:
                lb = bongkah(n("lbaju" + sisi), (AW * 1.10, AW * 1.20, 0.20), (0, 0, 0.065), c, mlb, bulat=AW * 0.50, seg=3, pivot="atas", gembung=0.05, induk=e)
            sk = D.kosong(n("siku" + sisi), (0, 0, -0.125), e, c)
            mlbw = mb if lengan_panjang else mk
            lw_ = bongkah(n("lbawah" + sisi), (AW * 1.0, AW * 1.06, 0.125), (0, 0, 0.022), c, mlbw, bulat=AW * 0.34, seg=4, pivot="atas", gembung=0.06,
                          bawah=(0.94, 0.94), induk=sk, sudut=60)
            if not lengan_panjang: segi(lw_, 0.20, 0.5)
            # sendi mainan (+) di lengan yang terbuka
            if tanpa_lengan: self._plus(n("sendi" + sisi), AW * 0.25, (AW * 0.61 * sx, 0, -0.03), e, mk, sumbu="x", arah=sx)
            elif busana == "seragam":   # acuan: lambang bulat (+) di sisi luar lengan baju
                self._plus(n("lambang" + sisi), AW * 0.24, (AW * 0.62 * sx, 0, -0.05), e, mbg, sumbu="x", arah=sx)
            elif not lengan_panjang: self._plus(n("sendi" + sisi), AW * 0.19, (AW * 0.545 * sx, 0, -0.025), sk, mk, sumbu="x", arah=sx)
            # lipatan kain lengan baju
            if not tanpa_lengan:   # ronde 13: lipatan lengan baju timbul (melingkar miring), depan dan belakang
                lipat(lb, [[(-AW * 0.62, 0.030), (AW * 0.05, 0.012), (AW * 0.62, 0.004)], [(-AW * 0.10, -0.018), (AW * 0.62, -0.036)]],
                      dalam=0.0038, lebar=0.010, sisi=0)
            if lengan_panjang:
                lipat(lw_, [[(-AW * 0.55, 0.0), (AW * 0.55, -0.025)], [(-AW * 0.5, -0.045), (AW * 0.3, -0.06)]], dalam=0.0035, lebar=0.009, sisi=0)
            if not lengan_panjang and not tanpa_lengan:
                bongkah(n("ujung_lengan" + sisi), (AW * 1.12, AW * 1.24, 0.035), (0, 0, 0.03), c, mb, bulat=0.014, pivot="atas", induk=sk)
            g = D.kosong(n("genggam" + sisi), (0, 0, -0.135), sk, c)
            self._tangan(n, c, mk, g, sx, AW)
            self.lengan[sisi] = e; self.siku[sisi] = sk; self.tangan[sisi] = g

        # ---------------- kepala
        HW, HD, HH = (0.30, 0.26, 0.35) if kecil else (0.345, 0.295, 0.40)
        self.HW, self.HD, self.HH = HW, HD, HH
        # ronde 13: kepala bulat-bawah duduk sedikit lebih tinggi supaya leher tampak di bawah dagu (berhijab: tetap)
        # ronde 16: kepala DUDUK di kerah, dagu menutup pita leher; leher tidak tampak
        # (ronde 13-15 kepala di atas leher terbaca seperti kepala boneka ditancap tiang)
        self.kepala = D.kosong(n("kepala"), (0, 0, TH + (-0.02 if tutup != "hijab" else -0.012)), self.pinggul, c)
        self.tutup = tutup
        # kepala bata bersudut terpotong untuk semua tokoh; (gendut) rahang lebih bulat dan lebar.
        # Yang berhijab: kepala tidak dibangun; wajahnya cakram datar besar di lubang tudung.
        self.fa = None; self.Sw = 1.0; self.ukur_kepala = None
        if tutup == "hijab":
            self._hijab(n, c, warna_tutup, tepi_hijab, TW, TD, TH)
            self.Yw = self.yw(self.Zw)
        else:
            jb_ = rambut == "jambul" and not tutup
            # ronde 13 (permintaan: kepala jangan kotak 3D; dagu bulat, lekuk ke leher seperti manusia)
            _, ukur, yw, prof = kepala_lunak(n("muka"), HW, HD, HH, c, mk, self.kepala,
                                             rj=HH * (0.22 if jb_ else (0.21 if gendut else 0.25)), rd=HD * 0.24, rb=HD * 0.20,
                                             pipi=0.015 if (gendut or jb_) else 0.0)   # ronde 16: acuan bapak bermuka kotak, pipi tidak menggembung
            self.ukur_kepala = ukur; self.prof_kepala = prof
            rj_ = HH * (0.22 if jb_ else (0.21 if gendut else 0.25)) / HH
            # ronde 16: segi teratur (bidang besar bersih), bukan Decimate acak yang membuat muka bawah belang
            segi_prof(_, prof, HH, tz=(1.0, 0.93, 0.70, rj_, rj_ * 0.48, rj_ * 0.16, 0.0))
            # leher: tabung kulit sedikit lebih gelap dari dagu turun ke dalam kerah / badan
            D.silinder(n("leher"), HW * (0.21 if gendut else 0.18), 0.10, (0, HD * 0.04, -0.07), c, cat(n("leher"), _kali(kulit, 0.88), kasar=0.6),
                       seg=24, induk=self.kepala)
            # acuan (diukur dari dagu): mata 0,38 H, alis +0,072, mulut -0,078, poni mulai 0,78 H
            self.yw = yw; self.Zw = HH * 0.41; self.Yw = yw(self.Zw)
            if rambut == "jambul" and not tutup:
                # acuan bapak berjambul (close-up depan): poni rendah (0,675 H) jadi mata lebih rendah, mata kecil sayu
                self.Zw = HH * 0.31; self.Yw = yw(self.Zw)
                self.fa = dict(ex=HW * 0.17, alis=0.046, mulut=0.068, px=HW * 0.26, pz=0.028, sm=0.56, s=0.95)
            # telinga bulat di samping: gumpal setengah bulat + lekuk dalam lebih gelap
            mkd = cat(n("kulit_d"), _kali(kulit, 0.84), kasar=0.6)
            zt = HH * 0.40
            for sx in (-1, 1):
                xt = ukur(zt)[0] * sx
                D.bola(n("telinga"), 1.0, (xt + 0.002 * sx, 0.014, zt), c, mk, skala=(0.017, 0.050, 0.066), induk=self.kepala)   # ronde 12: acuan, telinga ~0,35 tinggi kepala
                D.bola(n("telinga_d"), 1.0, (xt + 0.010 * sx, 0.016, zt - 0.002), c, mkd, skala=(0.008, 0.029, 0.041), induk=self.kepala)
        self._wajah(n)
        if tutup != "hijab":
            self._rambut(n, c, mr, "bawah_peci" if tutup in ("peci", "topi") and rambut else rambut)
        if tutup == "peci":
            mp = cat(n("peci"), warna_tutup, kasar=0.85, kilap=0.12, variasi=0.04)
            # peci (acuan): kotak hitam tinggi bersudut lembut, pita sedikit lebih lebar di bawah
            # peci besar duduk rendah tepat di atas alis, sedikit melebar ke atas
            zp = HH * 0.70
            pc = bongkah(n("peci"), (HW * 1.13, HD * 1.10, 0.16), (0, 0.006, zp), c, mp, bulat=0.03, seg=3, pivot="bawah", atas=(1.05, 1.04), induk=self.kepala, sudut=30, rot=(4, 0, 0))
            # pita bawah sedikit lebih lebar. Acuan: pita cokelat karamel + panel depan cokelat muda (pita_peci, panel_peci)
            bongkah(n("peci_pita"), (HW * 1.16, HD * 1.14, 0.044), (0, 0.006, zp - 0.008), c, cat(n("peci_pita"), pita_peci or _kali(warna_tutup, 0.75), kasar=0.75), bulat=0.012, seg=2, pivot="bawah", induk=self.kepala)
            if panel_peci:
                bongkah(n("peci_panel"), (HW * 0.90, 0.008, 0.085), (0, -HD * 1.10 / 2 * 1.0 - 0.004, 0.10), c, cat(n("peci_panel"), panel_peci, kasar=0.8), bulat=0.004, seg=1, induk=pc)
        elif tutup == "topi":
            mt = cat(n("topi"), warna_tutup, kasar=0.7)
            bongkah(n("topi"), (HW * 1.06, HD * 1.04, 0.14), (0, 0.0, HH - 0.07), c, mt, bulat=0.06, seg=2, pivot="bawah", induk=self.kepala)
            bongkah(n("topi_lidah"), (HW * 0.9, HD * 0.55, 0.02), (0, -HD * 0.62, HH - 0.045), c, mt, bulat=0.01, seg=1, induk=self.kepala, rot=(-6, 0, 0))
        if kacamata: self._kacamata(n, kacamata)
        if kumis: self._kumis(n, kumis)
        self.wajah("netral"); self.pose("diri")

    # ------------------------------------------------------------------ bagian
    def _hijab(self, n, c, warna, tepi, TW, TD, TH):
        """hijab (diukur dari close-up depan dan 3/4): kain tipis, BUKAN roti kaku.
        Tudung kubah membulat membungkus kepala (lebar ~1,43x wajah, menjulang ~0,3 tinggi wajah di atasnya), lalu langsung
        mekar di bawah dagu menjadi jubah lonceng yang menutup bahu sampai siku (lengan keluar dari bawahnya), berlipit
        lembut, sudut samping menggantung lebih rendah. Wajah = cakram datar besar (lebar/tinggi 1,25) hampir rata dengan
        muka tudung, dibingkai bibir tudung tipis. Kepala bata tidak dibangun (tertutup).
        tepi: warna lapisan dalam (tampak dari bawah jubah)."""
        k = self.kepala; u = self.HW / 0.345
        FW, FH = 0.276 * u, 0.212 * u                  # cakram wajah (lebar/tinggi ~1,3)
        # wajah duduk lebih tinggi: tudung membungkus leher dulu (~0,35 tinggi wajah) sebelum mekar ke bahu
        z0 = 0.105 * u; zft = z0 + FH                  # dagu, tepi atas wajah
        A, B, yc = 0.210 * u, 0.180 * u, 0.020 * u     # tudung: lebar ~1,55x wajah
        yf = yc - B + 0.008 * u                        # muka cakram wajah: sedikit di belakang muka tudung
        lk = 0.6 / u                                   # muka wajah melengkung tipis ke samping
        S = self.x_lengan + self.AW * 0.60 + 0.035     # setengah lebar jubah: pas menutup lengan atas, tidak mekar
        bd = TD / 2
        zt = zft + 0.24 * FH + 0.012 * u
        # kubah bulat: sisi tudung mulai melengkung dari setinggi mata sampai puncak (hampir
        # setengah lingkaran); muka tudung tetap tegak sampai tepi atas wajah lalu membulat ke puncak; belakang membulat lebar
        zs0, zfr, zb0 = z0 + FH * 0.62, zft + 0.005 * u, 0.16 * u
        yfr, ybk, yap = yc - B, yc + B, 0.03 * u
        def iris(z):
            a = A * (math.sqrt(max(0.0, 1 - ((z - zs0) / (zt - zs0)) ** 2)) if z > zs0 else 1.0)
            fr = yfr if z <= zfr else yap - (yap - yfr) * math.sqrt(max(0.0, 1 - ((z - zfr) / (zt - zfr)) ** 2))
            bk = ybk if z <= zb0 else yap + (ybk - yap) * math.sqrt(max(0.0, 1 - ((z - zb0) / (zt - zb0)) ** 2))
            return (z, max(a, 0.004), max((bk - fr) / 2, 0.004), (bk + fr) / 2, 3.6 if z < zft + 0.02 * u else 2.8)
        kunci = [iris(zt - (zt - 0.15 * u) * (i / 10) ** 1.7) for i in range(1, 11)]
        yj = yc * 0.5
        # kain JATUH, bukan kap lampu. Bahu membulat lalu sisi turun hampir tegak menutup lengan atas;
        # ujung bawah setinggi siku, tidak melebar keluar; muka jubah jatuh dekat dada (lengan bawah keluar dari bawahnya)
        bj = max(B * 1.0, bd + 0.035)
        kunci += [(0.085 * u, A * 0.985, B * 0.995, yc, 3.4), (0.055 * u, A * 1.03, B * 1.0, yc, 3.3),
                  (0.030 * u, A + 0.22 * (S - A), bj, yc * 0.85, 3.0),
                  (0.005 * u, A + 0.48 * (S - A), bj, yc * 0.65, 2.8),
                  (-0.030 * u, A + 0.75 * (S - A), bj, yj, 2.8),
                  (-0.075 * u, A + 0.93 * (S - A), bj * 1.01, yj, 2.8),
                  (-0.150 * u, S * 1.0, bj * 1.02, yj, 2.7)]
        zh = -0.215 * u
        kunci.append((zh, S * 1.0, bj * 1.025, yj, 2.7))
        def ubah(t, th, x, y, z):
            if z < 0.0:                                # lipit tegak lembut makin dalam ke ujung bawah
                w = min(1.0, z / zh) ** 0.8; f = 1 + 0.030 * w * math.cos(7 * th + 0.7)
                x *= f; y = yj + (y - yj) * f
            if t > 0.999:                              # ujung bawah: sudut samping menggantung + sedikit bergelombang
                z += -0.050 * u * abs(math.cos(th)) ** 6 + 0.010 * u * math.cos(7 * th + 0.7)
            return x, y, z
        mh = cat(n("hijab"), warna, kasar=0.82, kilap=0.14, variasi=0.05)
        ml = cat(n("hijab_dalam"), tepi or _kali(warna, 0.80), kasar=0.85, kilap=0.1)
        hj = lonceng(n("hijab"), kunci, c, mh, k, ubah=ubah, mat_dalam=ml, puncak=(0, yc, zt))
        # lubang wajah: pemotong cakram sedikit lebih besar; kantong dangkal di belakang muka wajah, bibir dibulatkan
        pt = pelat_wajah(n("hijab_lubang"), FW + 0.004 * u, FH + 0.004 * u, 2.25, 0.128, lk, c, None, k, (0, yf - 0.10, z0 + FH / 2), tajam=True)
        _kurangi(hj, pt, tumpul=0.009 * u)
        # lipatan kain: kerut di bawah dagu + dua lipatan jatuh di depan jubah (acuan siswi berhijab putih)
        jahit(hj, [[(-0.09 * u, z0 - 0.02 * u), (-0.03 * u, z0 - 0.036 * u), (0.03 * u, z0 - 0.036 * u), (0.09 * u, z0 - 0.02 * u)],
                   [(-0.07 * u, -0.02 * u), (-0.10 * u, -0.13 * u)], [(0.09 * u, -0.03 * u), (0.13 * u, -0.15 * u)]])
        mwj = cat(n("kulit_cakram"), _kali("#%02x%02x%02x" % tuple(int(v * 255) for v in [x ** (1 / 2.2) for x in self.mk.diffuse_color[:3]]), 0.9),
                  kasar=0.6, kilap=0.25, variasi=0.05)
        self.muka = pelat_wajah(n("muka"), FW, FH, 2.25, 0.030 * u, lk, c, mwj, k, (0, yf, z0 + FH / 2))
        self.yw = lambda z, x=0.0: yf + lk * x * x - 0.0015
        self.Zw = z0 + FH * 0.53
        # acuan: mata 0,47 dari atas wajah di x +-0,21 lebar; alis +0,22 tinggi; mulut -0,27; pipi -0,16 di x +-0,33
        self.fa = dict(ex=0.21 * FW, alis=0.22 * FH, mulut=0.27 * FH, px=0.33 * FW, pz=0.16 * FH, sm=0.62, s=0.85)
        self.hijab = hj

    def _plus(self, nama, r, loc, induk, mat, sumbu="x", arah=1):
        """sendi / kancing (+) ala mainan: cakram tipis (tepinya bergaris tinta) dengan silang tinta di mukanya."""
        h = 0.007
        d = D.silinder(nama, r, h, loc, self.coll, mat, seg=20, pivot="tengah", sumbu=sumbu, induk=induk)
        tinta = D.datar("tinta_plus", "#2a1f1a"); w, t = r * 1.45, 0.0032
        if sumbu == "x":
            o = (arah * (h / 2 + 0.0005), 0, 0)
            D.kotak(nama + "_a", (0.0008, w, t), o, self.cd, tinta, induk=d); D.kotak(nama + "_b", (0.0008, t, w), o, self.cd, tinta, induk=d)
        else:
            o = (0, -(h / 2 + 0.0005), 0)
            D.kotak(nama + "_a", (w, 0.0008, t), o, self.cd, tinta, induk=d); D.kotak(nama + "_b", (t, 0.0008, w), o, self.cd, tinta, induk=d)
        return d

    def _tangan(self, n, c, mk, g, sx, AW):
        """ronde 15: kepal = SATU ROTI LONJONG. Punggung tangan dan gumpal jari sama lebar dan
        rata atasnya, bertemu di satu lekuk melintang (terbaca garis tinta), bukan bola-bola bertumpuk. + jempol di sisi dalam."""
        W = AW * 1.22
        bel = bongkah(n("telapak"), (W * 1.04, W * 0.72, W * 1.02), (0, W * 0.15, 0.004), c, mk, bulat=W * 0.30, seg=4, induk=g, sudut=60,
                      gembung=0.05)
        dep = bongkah(n("jari"), (W * 1.02, W * 0.58, W * 0.94), (0, -W * 0.44, -W * 0.03), c, mk, bulat=W * 0.27, seg=4, induk=g,
                      rot=(9, 0, 0), sudut=60, gembung=0.05)
        jp = bongkah(n("jempol"), (W * 0.30, W * 0.52, W * 0.44), (-W * 0.47 * sx, -W * 0.24, W * 0.12), c, mk, bulat=W * 0.13, seg=3, induk=g,
                     rot=(0, -12 * sx, 0), sudut=60)
        for o in (bel, dep, jp): segi(o, 0.22, 0.55)

    def _wajah(self, n):
        k = self.kepala; cd = self.cd; Y = self.Yw; Z = self.Zw; HW = self.HW; yw = self.yw
        # jangkar wajah: bawaan = kepala bata; hijab / jambul memberi self.fa sendiri
        # ronde 14: alis = busur yang garisnya ~0,035 DI ATAS jangkarnya, jadi jangkar diturunkan supaya garis alis tampak
        # +0,065 di atas mata
        fa = self.fa or dict(ex=HW * 0.166, alis=0.030, mulut=0.064, px=HW * 0.24, pz=0.034, sm=0.80, s=1.0)
        s = fa["s"] * self.Sw
        hit = D.datar("wajah_hitam", "#17110f"); put = D.datar("wajah_putih", "#ffffff")
        alis_m = D.datar("wajah_alis", "#1f1512"); mulut_m = D.datar("wajah_mulut", "#5a1f22"); lidah = D.datar("wajah_lidah", "#e9767a")
        self.mata, self.alis = {}, {}
        EX = fa["ex"]; EZ = Z; sm = fa["sm"] * self.Sw          # sm: ukuran mata
        for sisi, sx in (("L", 1), ("R", -1)):
            e = D.kosong(n("mata" + sisi), (EX * sx, yw(EZ, EX), EZ), k, cd)
            b = D.cakram(n("m_buka" + sisi), 0.0205 * sm, 0.031 * sm, (0, 0, 0), cd, hit, e, seg=20)
            D.cakram(n("m_kilau" + sisi), 0.0068 * sm, 0.0072 * sm, (0.006 * sm, -0.0006, 0.012 * sm), cd, put, b, seg=10)
            st = _poligon_datar(n("m_setengah" + sisi), _elips(0.021 * sm, 0.030 * sm, 180, 360, 14), hit, e, (0, 0, 0.004 * sm), cd)
            D.kotak(n("m_kelopak" + sisi), (0.050 * sm, 0.001, 0.005 * sm), (0, -0.0004, 0.0005), cd, hit, induk=st, rot=(0, 6 * sx, 0))
            D.cakram(n("m_kilau_s" + sisi), 0.0055 * sm, 0.0055 * sm, (0.006 * sm, -0.0006, -0.010 * sm), cd, put, st, seg=10)
            l = D.busur(n("m_lengkung" + sisi), 0.022 * sm, 0.009 * sm, 18, 162, (0, 0, -0.010 * sm), cd, hit, e)
            p = D.busur(n("m_pejam" + sisi), 0.021 * sm, 0.007 * sm, 200, 340, (0, 0, 0.012 * sm), cd, hit, e)
            u = D.cakram(n("m_kaget" + sisi), 0.026 * sm, 0.036 * sm, (0, 0, 0), cd, hit, e, seg=20)
            D.cakram(n("m_kaget_k" + sisi), 0.009 * sm, 0.009 * sm, (0.007 * sm, -0.0006, 0.013 * sm), cd, put, u, seg=10)
            D.cakram(n("m_kaget_k2" + sisi), 0.004 * sm, 0.004 * sm, (-0.008 * sm, -0.0006, -0.012 * sm), cd, put, u, seg=8)
            self.mata[sisi] = dict(e=e, buka=b, setengah=st, lengkung=l, pejam=p, kaget=u)
            a = D.busur(n("alis" + sisi), 0.040 * s, 0.0075 * s, 62, 118, (EX * sx, yw(EZ + fa["alis"], EX), EZ + fa["alis"]), cd, alis_m, k)
            self.alis[sisi] = a
        self.z_alis = EZ + fa["alis"]
        MZ = Z - fa["mulut"]
        self.mulut = dict(
            kecil=D.busur(n("mu_kecil"), 0.014 * s, 0.006 * s, 235, 305, (0, yw(MZ), MZ + 0.012 * s), cd, hit, k),
            senyum=D.busur(n("mu_senyum"), 0.030 * s, 0.008 * s, 220, 320, (0, yw(MZ), MZ + 0.024 * s), cd, hit, k),
            datar=D.kotak(n("mu_datar"), (0.030 * s, 0.001, 0.006 * s), (0, yw(MZ), MZ), cd, hit, induk=k),
            murung=D.busur(n("mu_murung"), 0.024 * s, 0.007 * s, 50, 130, (0, yw(MZ - 0.022 * s), MZ - 0.022 * s), cd, hit, k),
            o=D.cakram(n("mu_o"), 0.011 * s, 0.014 * s, (0, yw(MZ), MZ), cd, mulut_m, k, seg=16),
            buka=_poligon_datar(n("mu_buka"), _elips(0.030 * s, 0.028 * s, 180, 360, 14), mulut_m, k, (0, yw(MZ), MZ + 0.010 * s), cd),
            sinis=D.busur(n("mu_sinis"), 0.026 * s, 0.007 * s, 240, 300, (0.008 * s, yw(MZ), MZ + 0.018 * s), cd, hit, k),
        )
        D.cakram(n("mu_lidah"), 0.016 * s, 0.008 * s, (0, -0.0006, -0.018 * s), cd, lidah, self.mulut["buka"], seg=12)
        pm = pipi_bahan()
        for sx in (-1, 1):
            px = fa["px"]; pz = Z - fa["pz"]
            D.cakram(n("pipi"), 0.033 * s, 0.019 * s, (px * sx, yw(pz, px) + 0.0006, pz), cd, pm, k, seg=20)
        # tetes keringat (muncul di ekspresi gugup / bingung)
        self.keringat = prisma(n("keringat"), [(0, 0.022), (0.011, 0.0), (0.009, -0.009), (0, -0.013), (-0.009, -0.009), (-0.011, 0.0)], 0.004,
                               (fa["px"] * 1.3, yw(Z + fa["alis"] * 1.2, fa["px"] * 1.3) - 0.002, Z + fa["alis"] * 1.2), cd, D.datar("keringat", "#7fc4f0"), k)
        for o in self.cd.objects:
            if o.name.startswith(self.nama + "_"): o.visible_shadow = False

    def _tempurung(self, n, c, mr, z1, z0, titik, blok=None):
        """titik = ((z/HH, sudut), ...) dari atas ke bawah: sudut awal sisi kanan (derajat) diinterpolasi halus;
        dekat tengkuk ujungnya membulat (sudut naik) supaya batas rambut belakang melengkung U."""
        HH = self.HH; prof = getattr(self, "prof_kepala", None)
        if prof is None: return None
        def sudut(z):
            t = z / HH
            if t >= titik[0][0]: s_ = titik[0][1]
            elif t <= titik[-1][0]: s_ = titik[-1][1]
            else:
                for (ta, sa), (tb, sb) in zip(titik[:-1], titik[1:]):
                    if tb <= t <= ta: s_ = sa + (sb - sa) * _ss(ta, tb, t); break
            return s_ + 22 * (1 - _ss(z0, z0 + 0.045, z))
        return tempurung(n("rambut_tempurung"), prof, 0.008, z0, z1, sudut, c, mr, self.kepala, gerigi=0.004, blok=blok)

    def _rambut(self, n, c, mr, gaya):
        """rambut = satu massa lunak (metaball -> mesh), bukan tumpukan balok. Bentuk: balok (atas rata, poni runcing
        tidak rata, guratan helai), jambul (flat-top membulat), bapak-bapak (tipis), cewek (panjang)."""
        if not gaya: return
        k = self.kepala; HW, HD, HH = self.HW, self.HD, self.HH; rng = self.rng; q = 0.575
        def kubus(cx, cy, cz, hx, hy, hz, r):         # kotak lunak dengan setengah ukuran luar (hx, hy, hz)
            return ("CUBE", (cx, cy, cz), r, (max(0.001, hx - q * r), max(0.001, hy - q * r), max(0.001, hz - q * r)), None, False)
        def lonjong(cx, cy, cz, hx, hy, hz, r=0.06, rot=None, neg=False):   # elips dengan setengah sumbu (hx, hy, hz)
            return ("ELLIPSOID", (cx, cy, cz), r, (hx / (q * r), hy / (q * r), hz / (q * r)), rot, neg)
        tutup_bel = kubus(0, HD * 0.15, HH * 0.74, HW * 0.55, HD * 0.40, HH * 0.24, 0.07)       # tutup belakang + samping sampai telinga
        cambang = [lonjong(HW * 0.50 * sx, -HD * 0.16, HH * 0.60, 0.02, 0.032, 0.055, rot=(0, 0, 0)) for sx in (-1, 1)]
        el, garis = [], []
        if gaya in ("balok", "belah"):
            # blok rambut: menutup sepertiga atas kepala, atas rata, sisi lurus
            # menyatu dengan sisi kepala dan turun sampai setinggi alis; poni bergerigi patah, poni lurus.
            balok = gaya == "balok"
            A = HW * (0.565 if balok else 0.545)                # setengah lebar: menempel ke sisi kepala (lebih sempit dari acuan 1,24x)
            zt = HH * (1.13 if balok else 1.10)                 # puncak rata, rendah
            zf = HH * (0.78 if balok else 0.74)                 # tepi poni turun menutup dahi
            zs = HH * (0.60 if balok else 0.53)                 # rambut samping turun menempel di pelipis sampai setinggi alis
            rc = 0.034 if balok else 0.04                       # ronde 14: sudut atas lebih tegas (acuan lempeng, bukan bantal)
            rb_ = 0.03                                         # sudut bawah rambut samping membulat ke dalam
            p = _sudut_bulat(-A + rc, zt - rc, rc, 180, 90) + _sudut_bulat(A - rc, zt - rc, rc, 90, 0) + _sudut_bulat(A - rb_, zs + rb_, rb_, 0, -90, 4)
            p += [(0.80 * A, zs + 0.004)]
            # ronde 14: tepi poni = gumpal TUMPUL membulat (bukan gigi patah): satu besar, satu sedang,
            # satu kecil, celah di antaranya; tepi dasar sedikit bergelombang
            if balok: gp = [(0.44, 0.16, 0.044), (-0.04, 0.10, 0.014), (-0.56, 0.14, 0.030)]
            else: gp = [(0.40, 0.20, 0.006), (-0.45, 0.20, 0.005)]          # acuan: poni hampir lurus
            def tepi_poni(xf):
                d = (0.004 if balok else 0.0015) * math.sin(xf * 9.0)
                for cx_, hw_, dd in gp:
                    if abs(xf - cx_) < hw_: d -= dd * math.cos(math.pi / 2 * (xf - cx_) / hw_) ** 2
                return d
            u = [(0.80 - 1.60 * i / 48, 0.0) for i in range(49)]
            p += [(x * A, zf - 0.012 + tepi_poni(x)) for x, _ in u]
            p += [(-0.80 * A, zs + 0.004)] + _sudut_bulat(-A + rb_, zs + rb_, rb_, 270, 180, 4)
            y0, y1 = -HD / 2 * (1 - 0.05 * zf / HH) - 0.009, HD / 2 - 0.006     # depan hampir rata dengan dahi; belakang = tempurung
            rb = rambut_blok(n("rambut"), p, y0, y1, c, mr, k, bulat=0.013, zp=zs + 0.03)
            # ronde 13 (permintaan: rambut turun sampai belakang, bukan di atas saja): tempurung rambut mengikuti kepala dari
            # bawah blok sampai tengkuk; di samping membungkus ke depan di atas telinga, di bawahnya hanya belakang
            self._tempurung(n, c, mr, zt - 0.003, HH * 0.27, ((0.62, -18), (0.50, 30), (0.34, 42)), blok=(A - 0.002, y1 + 0.016, y0 + 0.01, 0.10, zf, zt))
            # ronde 16: jumput rendah melebar (versi lama terbaca tangkai baret di puncak rambut)
            bongkah(n("jumput"), (HW * 0.34, HD * 0.34, 0.034), (HW * (0.02 if balok else -0.10), -HD * 0.02, zt - 0.022), c, mr,
                    bulat=0.016, seg=4, pivot="bawah", atas=(0.62, 0.66), induk=k, rot=(0, 0, 12 if balok else -8), sudut=60)
            if balok:   # guratan helai halus di muka rambut (acuan: garis tipis terang melengkung)
                garis = [[(-0.80 * A, zt - 0.065), (-0.62 * A, zt - 0.050), (-0.34 * A, zt - 0.080)],
                         [(-0.26 * A, zt - 0.040), (0.04 * A, zt - 0.048), (0.24 * A, zt - 0.062)],
                         [(0.30 * A, zt - 0.075), (0.56 * A, zt - 0.052)],
                         [(0.60 * A, zt - 0.112), (0.84 * A, zt - 0.078)]]
                jahit(rb, garis)
            return rb
        elif gaya == "jambul":
            # acuan bapak berjambul (close-up depan): DUA tingkat. Blok belakang cokelat tua tinggi (puncak 1,22 H) yang
            # turun lurus sampai telinga (cambang) + lempeng jambul depan lebih terang keabuan, lebih lebar dari kepala
            # (1,22x), menjorok sedikit di atas dahi, tepi bawahnya poni rata dengan ikal kecil kemerahan.
            A = HW * 0.52; zt = HH * 1.08; zf = HH * 0.675; zs = HH * 0.42; rc = 0.06; rb_ = 0.022
            p = _sudut_bulat(-A + rc, zt - rc, rc, 180, 90) + _sudut_bulat(A - rc, zt - rc, rc, 90, 0) + _sudut_bulat(A - rb_, zs + rb_, rb_, 0, -90, 4)
            p += [(0.78 * A, zs + 0.004), (0.78 * A, zf + 0.03), (-0.78 * A, zf + 0.03), (-0.78 * A, zs + 0.004)]
            p += _sudut_bulat(-A + rb_, zs + rb_, rb_, 270, 180, 4)
            y0, y1 = -HD / 2 * (1 - 0.05 * zf / HH) - 0.006, HD / 2 - 0.004
            rb = rambut_blok(n("rambut"), p, y0, y1, c, mr, k, bulat=0.03, zp=zs + 0.03)
            self._tempurung(n, c, mr, zt - 0.003, HH * 0.27, ((0.45, -10), (0.36, 35), (0.30, 44)), blok=(A - 0.002, y1 + 0.016, y0 + 0.01, 0.10, zf, zt))
            # ronde 11 (diukur ulang dari close-up): lempeng hanya ~0,3 tinggi muka dan ~1,1x lebar kepala; blok belakang
            # menyembul ~0,07 di atasnya; cambang rata dengan sisi kepala turun sampai setinggi mata
            mj = cat(n("jambul"), _kali(self.warna_rambut, 1.75), kasar=0.88, kilap=0.08, variasi=0.06)
            dj = HD * 0.56; hj = HH * 0.22
            yj = y0 - 0.016 + dj / 2
            jb = bongkah(n("jambul"), (HW * 1.10, dj, hj), (0, yj, zf), c, mj, bulat=0.026, seg=3, pivot="bawah", atas=(0.99, 0.94), induk=k, sudut=35)
            jahit(jb, [[(-0.15, zf + hj * 0.62), (-0.06, zf + hj * 0.74), (0.04, zf + hj * 0.60)], [(0.07, zf + hj * 0.52), (0.15, zf + hj * 0.68)]])
            # acuan: ikal = goresan tipis cokelat kemerahan yang MENGGANTUNG dari tepi poni ke dahi (bukan paku di lempeng)
            ik = D.datar(n("ikal"), "#6e4130")
            for x0, r_, sx_, a1 in ((-0.094, 0.014, -1, 300), (-0.050, 0.011, 1, 250), (-0.020, 0.010, -1, 270), (0.030, 0.012, 1, 290), (0.080, 0.015, 1, 240)):
                cx, cz = x0 + sx_ * r_ * 0.9, zf - 0.006 - r_
                pts = [(x0, zf + 0.004), (x0 + sx_ * r_ * 0.3, zf - 0.004)]
                for j in range(17):                        # gelung dari puncak lingkaran berputar ke arah sx_
                    ang = R(90 + 60 * sx_ + sx_ * a1 * j / 16)
                    pts.append((cx + r_ * math.cos(ang), cz + r_ * math.sin(ang)))
                kw = D.kawat(n("ikal"), [(x, self.yw(z) - 0.0004, z) for x, z in pts], r=0.0017, coll=self.cd, mat=ik)
                kw.parent = k; kw.visible_shadow = False
            return rb
        elif gaya == "pendek":
            el = [kubus(0, HD * 0.02, HH + 0.005, HW * 0.55, HD * 0.55, 0.05, 0.05),
                  kubus(0, HD * 0.2, HH * 0.8, HW * 0.54, HD * 0.34, HH * 0.18, 0.05)] + cambang
        elif gaya == "bawah_peci":            # hanya cambang dan rambut tengkuk yang keluar dari bawah peci / topi
            return None                       # kepala polos di bawah peci, tanpa cambang
        elif gaya == "panjang":
            el = [kubus(0, HD * 0.02, HH + 0.03, HW * 0.60, HD * 0.58, 0.07, 0.08),
                  kubus(0, HD * 0.42, HH * 0.45, HW * 0.58, 0.06, HH * 0.55, 0.07)]
            el += [kubus(HW * 0.55 * sx, 0.02, HH * 0.5, 0.035, HD * 0.42, HH * 0.42, 0.05) for sx in (-1, 1)]
            el += [lonjong((i - 2) * 0.19 * HW, -HD * 0.53, HH - 0.02, 0.032, 0.016, 0.04) for i in range(5)]
        if not el: return
        rb = gumpal_mesh(n("rambut"), el, c, mr, k)
        if garis: jahit(rb, garis)
        return rb

    def _kacamata(self, n, warna):
        """kacamata bulat kawat: dua lingkar di depan mata, jembatan, gagang ke telinga."""
        m = cat("kacamata_" + warna, warna, kasar=0.35, kilap=0.6, ao=0)
        Y = self.Yw - 0.012; r = 0.036 * self.Sw
        xs = {sx: self.mata["L" if sx > 0 else "R"]["e"].location.x for sx in (-1, 1)}; z = self.mata["L"]["e"].location.z
        for sx in (-1, 1):
            pts = [(xs[sx] + x, Y, z + zz) for x, zz in _elips(r, r * 0.94, 0, 360, 28)]
            D.kawat(n("kc_b"), pts + [pts[0]], r=0.0042, coll=self.coll, mat=m).parent = self.kepala
            D.kawat(n("kc_g"), [(xs[sx] + r * sx, Y, z + 0.006), (self.HW * 0.53 * sx, Y + 0.03, z + 0.01), (self.HW * 0.53 * sx, 0.04, z + 0.01)], r=0.004, coll=self.coll, mat=m).parent = self.kepala
        D.kawat(n("kc_j"), [(xs[-1] + r, Y, z + 0.008), (xs[1] - r, Y, z + 0.008)], r=0.004, coll=self.coll, mat=m).parent = self.kepala

    def _kumis(self, n, warna):
        fa = self.fa or dict(mulut=0.078)
        Z = self.Zw - fa["mulut"] * 0.66; Y = self.yw(Z) - 0.0008; m = D.datar("kumis_" + warna, warna)
        for sx in (-1, 1):
            # acuan bapak: kumis tebal bergelombang, lekuk di tengah atas, ujung melengkung turun (lebar ~0,32 muka)
            pts = [(0.0, 0.002), (0.013 * sx, 0.010), (0.031 * sx, 0.011), (0.047 * sx, 0.004), (0.060 * sx, -0.011),
                   (0.045 * sx, -0.005), (0.027 * sx, -0.007), (0.010 * sx, -0.009), (0.0, -0.005)]
            if sx < 0: pts = pts[::-1]
            _poligon_datar(n("kumis"), pts, m, self.kepala, (-0.002 * sx, Y, Z), self.cd).visible_shadow = False

    # ------------------------------------------------------------------ kendali
    def wajah(self, nama, mulut=None):
        e = EXPR[nama] if isinstance(nama, str) else nama
        self._expr = e
        def tampak(o, v):
            o.hide_render = not v; o.hide_viewport = not v
            for ch in o.children: tampak(ch, v)
        for sisi, sx in (("L", 1), ("R", -1)):
            m = self.mata[sisi]
            for k in ("buka", "setengah", "lengkung", "pejam", "kaget"): tampak(m[k], k == e["mata"])
            mir, naik = e["alis"]; a = self.alis[sisi]
            a.rotation_euler = (0, R(mir) * (-sx), 0); a.location.z = self.z_alis + naik
        mu = mulut or e["mulut"]
        for k, o in self.mulut.items(): tampak(o, k == mu)
        tampak(self.keringat, bool(e.get("keringat")))

    def taruh(self, x, y, yaw=0.0, z=0.0):
        """yaw derajat: 0 = menghadap -Y, 90 = +X, -90 = -X, 180 = +Y. z = tinggi pijakan (undakan, bangku); pose() menambah lompatan di atasnya."""
        self.z0 = z
        self.root.location = (x, y, z); self.root.rotation_euler = (0, 0, R(yaw))

    def pose(self, p):
        p = campur(POSE[p], POSE[p], 0) if isinstance(p, str) else campur(p, p, 0)
        for sisi, sx in (("L", 1), ("R", -1)):
            angkat, buka = p["lengan" + sisi]
            if angkat < 30: buka = max(buka, 0.0)
            self.lengan[sisi].rotation_euler = (-R(angkat), -R(buka + 3) * sx, 0)
            self.kaki[sisi].rotation_euler = (-R(p["kaki" + sisi]), 0, 0)
            self.siku[sisi].rotation_euler = (-R(p["siku" + sisi]), 0, 0)
            self.lutut[sisi].rotation_euler = (R(p["lutut" + sisi]), 0, 0)
        cd, pt = p["badan"]; self.pinggul.rotation_euler = (-R(cd), 0, R(pt))
        ag, tl, mr = p["kepala"]; self.kepala.rotation_euler = (-R(ag), R(mr), R(tl))
        self.root.location.z = getattr(self, "z0", 0.0) + p["z"] * self.s
        return p

    def duduk(self, alas=0.48, p="duduk"):
        """pose duduk dengan paha menempel di permukaan kursi setinggi alas (dunia)."""
        self.pose(p); LD = 0.17 if self.HIP < 0.3 else 0.19
        self.root.location.z = alas - (self.HIP - 0.02 - LD / 2) * self.s
        return self

    def pegang(self, ob, sisi="R", loc=(0, 0, 0), rot=(0, 0, 0)):
        ob.parent = self.tangan[sisi]; ob.location = loc; ob.rotation_euler = [R(a) for a in rot]

    def titik(self, apa="wajah"):
        """titik dunia untuk membidik kamera: 'wajah' | 'dada' | 'kaki'."""
        bpy.context.view_layer.update()
        if apa == "wajah": return tuple(self.kepala.matrix_world @ Vector((0, 0, self.HH * 0.52)))   # tengah kepala + rambut, supaya close-up memuat puncak rambut
        if apa == "dada": return tuple(self.pinggul.matrix_world @ Vector((0, 0, self.TH * 0.6)))
        return tuple(self.root.matrix_world @ Vector((0, 0, 0.1)))

