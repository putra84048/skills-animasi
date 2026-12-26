"""Tampilan lembut gaya kampung: garis tinta tipis (Freestyle) dan grading lembut (hitam terangkat, sorot tidak meletup).

Sasaran terukur (cara ukur = ukur.py):
terang 0,40-0,47 · hitam(5%) 0,13-0,23 · putih(95%) 0,70-0,85 · putih penuh < 1% · jenuh 0,26-0,43 · tajam 44-86.
"""
import math

R = math.radians


# ------------------------------------------------------------------ di dalam Blender
def garis_tinta(tebal=2.2, warna=(0.04, 0.024, 0.018), alfa=1.0, sudut=128, jahitan=(0.72, (0.10, 0.068, 0.055))):
    """garis tinta tipis di siluet, tepi, dan lipatan tajam; bagian wajah (koleksi 'dekal') tidak bergaris.
    Lineset kedua 'jahitan' menggambar tanda Freestyle (boneka.jahit: kelim, panel baju, lipatan) lebih tipis dan samar:
    jahitan = (pengali tebal, warna garis jahitan). Warna dalam ruang linear (0,035 = cokelat tua di layar, seperti tinta acuan).
    Alfa harus 1: di Blender 5.3 garis berkas transparan digambar berbintik (dither), jadi lemah/kuatnya garis diatur lewat warna."""
    import bpy
    sc = bpy.context.scene
    sc.render.use_freestyle = True
    bpy.context.view_layer.use_freestyle = True
    tebal = tebal * sc.render.resolution_x / 1080.0           # tebal garis ikut ukuran gambar (tebal px pada lebar 1080)
    sc.render.line_thickness_mode = "ABSOLUTE"; sc.render.line_thickness = tebal
    fs = bpy.context.view_layer.freestyle_settings
    fs.crease_angle = R(sudut); fs.use_culling = True
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("garis")
    ls.select_by_visibility = True; ls.select_by_edge_types = True
    ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True; ls.select_external_contour = True
    dk = bpy.data.collections.get("dekal")
    if dk:
        ls.select_by_collection = True; ls.collection = dk; ls.collection_negation = "EXCLUSIVE"
    st = ls.linestyle
    if st is None: st = ls.linestyle = bpy.data.linestyles.new("tinta")
    st.color = warna; st.alpha = alfa; st.thickness = tebal
    st.caps = "ROUND"; st.chaining = "PLAIN"
    lj = fs.linesets.get("jahitan") or fs.linesets.new("jahitan")
    lj.select_by_visibility = True; lj.select_by_edge_types = True
    lj.select_silhouette = lj.select_border = lj.select_crease = lj.select_external_contour = False
    lj.select_edge_mark = True
    if dk:
        lj.select_by_collection = True; lj.collection = dk; lj.collection_negation = "EXCLUSIVE"
    sj = bpy.data.linestyles.get("tinta_jahit") or bpy.data.linestyles.new("tinta_jahit"); lj.linestyle = sj
    sj.color = jahitan[1]; sj.alpha = alfa; sj.thickness = tebal * jahitan[0]
    sj.caps = "ROUND"; sj.chaining = "PLAIN"
    _TEBAL.update(dasar=tebal, jahit=tebal * jahitan[0])
    return ls


_TEBAL = {}


def tebal_garis(nama_shot):
    """tebal garis per bidikan: close-up ('dekat' di nama) lebih tebal, bidikan lebar lebih tipis (acuan).
    (Pengubah 'Distance from Camera' bawaan Freestyle justru menebalkan garis jauh di Blender 5.3, jadi diatur per shot.)"""
    import bpy
    k = 1.3 if "dekat" in nama_shot else 0.85
    st = bpy.data.linestyles.get("tinta"); sj = bpy.data.linestyles.get("tinta_jahit")
    if st and _TEBAL: st.thickness = _TEBAL["dasar"] * k
    if sj and _TEBAL: sj.thickness = _TEBAL["jahit"] * k


def kabut(o, ukuran, rapat=0.012, warna="#fff1dc"):
    """kabut tipis dalam ruang: berkas matahari dari jendela jadi tampak."""
    import bpy
    from . import dasar as D
    m = bpy.data.materials.new("kabut"); m.use_nodes = True
    N = m.node_tree.nodes; N.remove(N["Principled BSDF"])
    v = N.new("ShaderNodeVolumePrincipled"); v.inputs["Density"].default_value = rapat; v.inputs["Color"].default_value = D.lin(warna)
    m.node_tree.links.new(v.outputs[0], N["Material Output"].inputs["Volume"])
    ob = D.kotak("kabut", ukuran, o, D.koleksi("dekal"), mat=m, pivot="bawah")
    ob.visible_shadow = False
    try: bpy.context.scene.eevee.use_volumetric_shadows = True; bpy.context.scene.eevee.volumetric_samples = 48
    except Exception: pass
    return ob


def atur_kamera(shots, skala):
    """sesuaikan bidikan dengan skala tokoh. Close-up: kamera mundur searah garis pandang (bingkai wajah tetap, lensa tetap)
    dan setinggi wajah (+dz). Wide: kamera sedikit naik dan lensa lebih rapat supaya tokoh mengisi gambar seperti acuan."""
    for nm, s in shots.items():
        t, p = s["target"], s["pos"]
        if "dekat" in nm:
            s["pos"] = (t[0] + (p[0] - t[0]) * skala, t[1] + (p[1] - t[1]) * skala, t[2] + s.get("dz", -0.05))
        else:
            s["pos"] = (p[0], p[1], p[2] + 0.15); s["lens"] = s["lens"] * 1.15; s["target"] = (t[0], t[1], t[2] + 0.15)
    return shots


def hujan(o, ukuran, jumlah=1500, panjang=(0.12, 0.26), miring=(7, -4), kuat=0.25, tebal=0.0022, seed=3, alfa=0.16, hindari=()):
    """garis hujan tipis samar dalam kotak (o = tengah bawah). Satu mesh, tanpa bayangan, tidak digaris tinta (koleksi dekal).
    hindari = [((x, y), r), ...]: tidak ada garis dalam radius r dari titik itu (ruang di depan kamera close-up)."""
    import bpy, bmesh, random
    from mathutils import Matrix
    from . import dasar as D
    rng = random.Random(seed); bm = bmesh.new()
    rot = Matrix.Rotation(R(miring[0]), 3, "X") @ Matrix.Rotation(R(miring[1]), 3, "Y")
    n = 0
    while n < jumlah:
        x = o[0] + rng.uniform(-ukuran[0] / 2, ukuran[0] / 2); y = o[1] + rng.uniform(-ukuran[1] / 2, ukuran[1] / 2)
        if any((x - hx) ** 2 + (y - hy) ** 2 < r * r for (hx, hy), r in hindari): continue
        n += 1
        v = bmesh.ops.create_cube(bm, size=1.0)["verts"]; L = rng.uniform(*panjang)
        bmesh.ops.scale(bm, vec=(tebal, tebal, L), verts=v)
        bmesh.ops.rotate(bm, verts=v, cent=(0, 0, 0), matrix=rot)
        bmesh.ops.translate(bm, vec=(x, y, o[2] + rng.uniform(0, ukuran[2])), verts=v)
    me = bpy.data.meshes.new("hujan"); bm.to_mesh(me); bm.free()
    m = bpy.data.materials.new("hujan"); m.use_nodes = True; p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (0.75, 0.8, 0.9, 1); p.inputs["Alpha"].default_value = alfa
    p.inputs["Emission Color"].default_value = (0.72, 0.8, 1.0, 1); p.inputs["Emission Strength"].default_value = kuat
    me.materials.append(m)
    ob = bpy.data.objects.new("hujan", me); D.koleksi("dekal").objects.link(ob)
    ob.visible_shadow = False
    return ob


# ------------------------------------------------------------------ di luar Blender (numpy)
SUASANA = {
    "siang": {},
    # gang mendung / malam hujan: hitam terangkat ke biru, sorot tidak dihangatkan, kabut kebiruan
    "biru": dict(lift=(0.05, 0.068, 0.115), hangat=0.0, jenuh=1.3, kabut_=0.05, kabut_warna=(0.60, 0.68, 0.86), sasaran=(0.14, 0.74), jenuh_sasaran=0.31),
}


def suasana_untuk(nama):
    """pilih grade dari nama folder/berkas: gang dan malam biru, lainnya hangat siang."""
    return SUASANA["biru"] if any(k in nama for k in ("gang", "ronda", "malam", "hujan")) else SUASANA["siang"]



def grade_lembut(a, lift=0.07, gain=0.92, pendar=0.42, kabut_=0.025, jenuh=1.32, hangat=0.03, lembut=0.6, kabut_warna=(0.86, 0.80, 0.72),
                 cocok=0.7, sasaran=(0.17, 0.78), jenuh_sasaran=0.33, selubung=0.24, tetap=None):
    """a = float32 0..1 (keluaran render, view transform Standard). Hasil: kontras rendah, hitam terangkat,
    sorot dipadatkan dengan bahu lembut, pendar lebar, sedikit kabut hangat, sedikit lembut (tidak setajam render).
    tetap = dict untuk film: kosong -> ukuran rentang terang/kejenuhan frame ini disimpan ke dalamnya; berisi -> ukuran itu
    dipakai (bukan diukur ulang), jadi satu shot memakai satu pencocokan dan tidak berkedip."""
    import numpy as np
    from PIL import Image, ImageFilter
    W = np.array([0.2126, 0.7152, 0.0722], np.float32)
    h, w = a.shape[:2]
    # bahu lembut: sorot tidak pernah putih penuh
    x = a * 1.12
    a = np.where(x < 0.62, x, 0.62 + 0.38 * np.tanh((x - 0.62) / 0.38))
    # pendar: sorot dikaburkan lebar lalu ditumpuk (screen)
    l = (a @ W)[..., None]
    hi = np.clip((l - 0.55) / 0.45, 0, 1) * a
    kecil = Image.fromarray((np.clip(hi, 0, 1) * 255).astype(np.uint8)).resize((w // 6, h // 6), Image.BILINEAR)
    b1 = np.asarray(kecil.filter(ImageFilter.GaussianBlur(w / 220)).resize((w, h), Image.BILINEAR)).astype(np.float32) / 255
    b2 = np.asarray(kecil.filter(ImageFilter.GaussianBlur(w / 60)).resize((w, h), Image.BILINEAR)).astype(np.float32) / 255
    a = 1 - (1 - a) * (1 - b1 * pendar * 0.6) * (1 - b2 * pendar)
    # selubung: seluruh gambar dikaburkan sangat lebar lalu ditumpuk tipis (screen). Acuan tampak seperti difilter kabut/difusi:
    # cahaya merembes ke sekitarnya, bayangan di dekat bidang terang ikut terangkat.
    if selubung > 0:
        kc = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((w // 8, h // 8), Image.BILINEAR)
        vb = np.asarray(kc.filter(ImageFilter.GaussianBlur(w / 8 / 16)).resize((w, h), Image.BILINEAR)).astype(np.float32) / 255
        a = 1 - (1 - a) * (1 - vb * selubung)
    # jenuh sebagai "vibrance": warna kalem dinaikkan penuh, warna yang sudah jenuh (kulit, baju terang) hampir tidak.
    # Diukur ronde 10: dengan jenuh rata, kulit wajah hijab di close-up naik ke S 0,8-1,0 (acuan S ~0,5).
    def _vib(a, f):
        mx = np.clip(a.max(2, keepdims=True), 1e-4, None); sp = np.clip((mx - a.min(2, keepdims=True)) / mx, 0, 1)
        l = (a @ W)[..., None]; return l + (a - l) * (1 + (f - 1) * (1 - sp) ** 2)
    a = _vib(a, jenuh)
    # hangat di sorot, sedikit biru di bayangan
    a = a * (1 + l * np.array((hangat, hangat * 0.3, -hangat), np.float32)) + (1 - l) * np.array((-0.004, 0.0, 0.012), np.float32)
    # kabut: dorong semua ke warna kabut sedikit
    a = a * (1 - kabut_) + np.array(kabut_warna, np.float32) * kabut_
    # angkat hitam, turunkan putih
    lift = np.array(lift, np.float32) if isinstance(lift, (tuple, list)) else lift
    a = lift + (gain - lift) * np.clip(a, 0, 1)
    # cocokkan rentang terang ke acuan (hitam 5% dan putih 95% terukur), sebagian saja supaya tiap suasana tetap beda
    if cocok > 0:
        if tetap and "p5" in tetap: p5, p95 = tetap["p5"], tetap["p95"]
        else:
            l = (a @ W)[::4, ::4]; p5, p95 = float(np.percentile(l, 5)), float(np.percentile(l, 95))
            if tetap is not None: tetap.update(p5=p5, p95=p95)
        # geseran dan regangan dibatasi: frame tanpa hitam (close-up hijab di dinding krem) dulu menyeret wajah menjadi "hitam 5%"
        # (V 0,79 -> 0,58) dan meregang 1,5x sampai kanal biru kulit habis (S 1,0)
        t5 = float(np.clip(sasaran[0], p5 - 0.10, p5 + 0.10)); t95 = float(np.clip(sasaran[1], p95 - 0.10, p95 + 0.10))
        k = float(np.clip((t95 - t5) / max(p95 - p5, 1e-3), 0.75, 1.22))
        a = a * (1 - cocok) + (a * k + (t5 - p5 * k)) * cocok
    # cocokkan kejenuhan rata-rata ke acuan, juga sebagian
    if jenuh_sasaran:
        if tetap and "sj" in tetap: sj = tetap["sj"]
        else:
            sub = np.clip(a[::4, ::4], 1e-4, 1); mx = sub.max(2); sj = float(((mx - sub.min(2)) / mx).mean())
            if tetap is not None: tetap["sj"] = sj
        f = float(np.clip((jenuh_sasaran / max(sj, 1e-3)) ** 0.7, 0.65, 1.3))
        a = _vib(a, f) if f > 1 else (lambda l: l + (a - l) * f)((a @ W)[..., None])
    a = np.where(a > 0.86, 0.86 + 0.105 * np.tanh((a - 0.86) / 0.105), a)        # bahu lagi: pencocokan tidak boleh membuat putih meletup
    a = np.clip(a, 0, 1)
    # lembut: campur sedikit versi kabur (render lebih tajam dari acuan)
    if lembut > 0:
        kb = np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(w / 720))).astype(np.float32) / 255
        a = a * (1 - lembut) + kb * lembut
    # vinyet halus
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx / w - 0.5) * 2) ** 2 + ((yy / h - 0.5) * 2) ** 2 * 0.6)
    a = a * (1 - 0.10 * np.clip((r - 0.6) / 0.7, 0, 1) ** 1.5)[..., None]
    return np.clip(a, 0, 1)


def ukur(a):
    """angka tampilan dengan cara ukur.py (a = float 0..1 HxWx3). Kembalikan dict."""
    import numpy as np
    from PIL import Image
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((288, 512), Image.LANCZOS)).astype(np.float32) / 255
    y = a @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    lap = y[1:-1, 1:-1] * 4 - y[:-2, 1:-1] - y[2:, 1:-1] - y[1:-1, :-2] - y[1:-1, 2:]
    mx = a.max(2)
    return dict(terang=float(y.mean()), hitam=float(np.percentile(y, 5)), putih=float(np.percentile(y, 95)),
                penuh=float((y > 0.97).mean() * 100), jenuh=float(((mx - a.min(2)) / (mx + 1e-6)).mean()), tajam=float(lap.var() * 1e4))


def kualitas_hd(sc, gi="gi"):
    """setelan EEVEE untuk hasil HD (Blender 5.x): ray tracing + GI layar resolusi penuh, bayangan lebih halus,
    filter piksel lebih tajam. Dipakai bersama render 1440x2560 yang diperkecil ke 1080x1920 saat dirakit."""
    ee = sc.eevee
    for nama, nilai in (("use_raytracing", True), ("ray_tracing_method", "SCREEN"), ("use_fast_gi", True), ("fast_gi_method", "GLOBAL_ILLUMINATION"),
                        ("fast_gi_resolution", "1"), ("fast_gi_quality", 0.6), ("fast_gi_ray_count", 4), ("fast_gi_step_count", 12),
                        ("fast_gi_distance", 0.0), ("shadow_ray_count", 3), ("shadow_step_count", 10), ("shadow_pool_size", "1024"),
                        ("shadow_resolution_scale", 1.0), ("gi_diffuse_bounces", 3)):
        try: setattr(ee, nama, nilai)
        except (AttributeError, TypeError, ValueError): print("lewati", nama)
    ro = ee.ray_tracing_options
    for nama, nilai in (("resolution_scale", "1"), ("screen_trace_quality", 0.6), ("use_denoise", True)):
        try: setattr(ro, nama, nilai)
        except (AttributeError, TypeError, ValueError): print("lewati", nama)
    sc.render.filter_size = 1.5    # 1,15 terlalu tajam: tepi bergerak berkelip (aliasing); supersampling 1440 tetap menjaga tajam
    if gi == "ao": ee.fast_gi_method = "AMBIENT_OCCLUSION_ONLY"      # tanpa pantulan layar: emisi tokoh tidak berpendar ke tanah


# ------------------------------------------------------------------ revisi KALEM (2026-12-05, banding acuan)
def _tokoh():
    """awalan nama semua tokoh yang sudah dibangun (bagian dan bahan tokoh bernama '<nama>_...')."""
    from . import boneka
    return tuple(boneka.NAMA)


def garis_kalem(tebal=1.5, warna=(0.075, 0.048, 0.034), jahitan=(0.6, (0.13, 0.095, 0.08)), awalan=None):
    """garis hanya di tokoh (set tanpa garis, bentuk dari bayangan seperti acuan), lebih tipis dan cokelat, bukan hitam.
    Satu koleksi 'garis_<nama>' per tokoh: close-up menggaris tokoh yang difokus saja, karena garis Freestyle digambar
    sesudah render dan tidak ikut kabur oleh DOF (tokoh di latar yang kabur tidak boleh bergaris tajam)."""
    import bpy
    awalan = awalan or _tokoh()
    ls = garis_tinta(tebal=tebal, warna=warna, jahitan=jahitan)
    dk = bpy.data.collections.get("dekal"); dkn = set(o.name for o in dk.all_objects) if dk else set()
    ct = bpy.data.collections["tokoh"]; root = bpy.context.scene.collection
    semua = bpy.data.collections.new("garis_semua"); root.children.link(semua)
    for nm in awalan:
        obs = [o for o in ct.all_objects if o.name.startswith(nm) and o.name not in dkn]
        if not obs: continue
        k = bpy.data.collections.new("garis_" + nm); root.children.link(k)
        for o in obs: k.objects.link(o); semua.objects.link(o)
    pilih_garis(None)
    return ls


def pilih_garis(nama=None):
    """koleksi yang digaris: satu tokoh (close-up) atau semua tokoh."""
    import bpy
    k = (bpy.data.collections.get("garis_" + nama) if nama else None) or bpy.data.collections.get("garis_semua")
    for l in bpy.context.view_layer.freestyle_settings.linesets:
        l.select_by_collection = True; l.collection = k; l.collection_negation = "INCLUSIVE"


def bahan_kalem(awalan=None, kotor=0.14, sss=0.25):
    """kulit sedikit tembus cahaya (subsurface: batas terang-gelap hangat, tidak seperti plastik) dan baju sedikit kusam
    bernoda (belang lebar, bukan butir). Bentuk dan warna dasar tokoh tidak berubah."""
    import bpy
    awalan = tuple(awalan or _tokoh())
    lewat = ("kulit", "leher", "rambut", "jambul", "kumis", "alis", "mata", "pipi", "mulut", "gigi", "lidah", "sepatu", "sol_", "papan", "lencana")
    n = 0
    for m in bpy.data.materials:
        if not m.name.startswith(awalan) or not m.use_nodes: continue
        p = m.node_tree.nodes.get("Principled BSDF")
        if not p: continue
        if "kulit" in m.name or m.name.endswith("leher"):
            for k, v in (("Subsurface Weight", sss), ("Subsurface Radius", (1.0, 0.42, 0.25)), ("Subsurface Scale", 0.012)):
                try: p.inputs[k].default_value = v
                except (KeyError, TypeError): print("lewati", k)
            n += 1; continue
        if any(k in m.name for k in lewat): continue
        N, L = m.node_tree.nodes, m.node_tree.links
        tc = N.new("ShaderNodeTexCoord")
        nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 7.0; nz.inputs["Detail"].default_value = 3.0
        nz.inputs["Roughness"].default_value = 0.55; L.new(tc.outputs["Object"], nz.inputs["Vector"])
        mr = N.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.42; mr.inputs["From Max"].default_value = 0.62
        mr.inputs["To Min"].default_value = 1 - kotor; mr.inputs["To Max"].default_value = 1.0; L.new(nz.outputs["Fac"], mr.inputs["Value"])
        mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0
        bc = p.inputs["Base Color"]
        if bc.is_linked: L.new(bc.links[0].from_socket, mx.inputs[6])
        else: mx.inputs[6].default_value = bc.default_value
        L.new(mr.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], bc); n += 1
    print("bahan_kalem:", n, "bahan")


def dof_kalem(sc, maks=160.0):
    """kabur latar/depan yang lebar (lensa terbuka); ukuran bokeh maksimum dinaikkan untuk render 1440."""
    for k, v in (("bokeh_max_size", maks), ("bokeh_threshold", 1.0), ("bokeh_neighbor_max", 10.0)):
        try: setattr(sc.eevee, k, v)
        except (AttributeError, TypeError, ValueError): print("lewati", k)


# ------------------------------------------------------------------ grade HD (permintaan 2026-12-04: "kurang HD", grading harus bagus)
SUASANA_HD = {
    # siang dapur: hangat, bersih; hitam sedikit terangkat saja
    "siang": dict(lift=(0.030, 0.026, 0.024), gain=0.975, hangat=0.045, dingin=0.035, jenuh=1.16, sasaran=(0.075, 0.86), jenuh_sasaran=0.36),
    # malam: biru dalam, sorot lampu hangat dibiarkan hangat
    "biru": dict(lift=(0.020, 0.028, 0.050), gain=0.96, hangat=0.06, dingin=0.06, jenuh=1.14, sasaran=(0.055, 0.80), jenuh_sasaran=0.34),
}


def grade_hd(a, keluar=(1080, 1920), lift=0.03, gain=0.975, hangat=0.045, dingin=0.035, jenuh=1.16, sasaran=(0.075, 0.86),
             jenuh_sasaran=0.36, cocok=0.55, pendar=0.22, selubung=0.06, jelas=0.22, tajam=0.45, vinyet=0.14, tetap=None):
    """grade versi HD. a = float32 0..1 render (boleh lebih besar dari keluaran: diperkecil INTER_AREA = supersampling).
    Urutan: perkecil -> bahu sorot -> pendar sempit -> selubung tipis -> vibrance -> nada belah (sorot hangat, bayangan dingin)
    -> pencocokan rentang (per shot lewat `tetap`) -> kurva S lembut -> kejelasan (kontras lokal) -> tajam (unsharp halus) -> vinyet.
    Semua di float32 (cv2), tanpa bolak-balik 8 bit, jadi gradasi langit dan dinding tidak bergaris."""
    import numpy as np, cv2
    W = np.array([0.2126, 0.7152, 0.0722], np.float32)
    a = np.ascontiguousarray(a, np.float32)
    if (a.shape[1], a.shape[0]) != tuple(keluar): a = cv2.resize(a, keluar, interpolation=cv2.INTER_AREA)
    h, w = a.shape[:2]
    lum = lambda x: (x @ W)[..., None]
    # bahu sorot: putih bergulir lembut, tidak terpotong
    x = a * 1.06; a = np.where(x < 0.70, x, 0.70 + 0.30 * np.tanh((x - 0.70) / 0.30))
    # pendar sempit (lampu dan jendela bersinar, sisanya tetap tajam)
    hi = np.clip((lum(a) - 0.62) / 0.38, 0, 1) * a
    b1 = cv2.GaussianBlur(hi, (0, 0), w / 260); b2 = cv2.GaussianBlur(cv2.resize(hi, (w // 4, h // 4), interpolation=cv2.INTER_AREA), (0, 0), w / 4 / 70)
    b2 = cv2.resize(b2, (w, h), interpolation=cv2.INTER_LINEAR)
    a = 1 - (1 - a) * (1 - b1 * pendar * 0.7) * (1 - b2 * pendar)
    if selubung > 0:
        kc = cv2.resize(a, (w // 8, h // 8), interpolation=cv2.INTER_AREA); vb = cv2.resize(cv2.GaussianBlur(kc, (0, 0), w / 8 / 16), (w, h))
        a = 1 - (1 - a) * (1 - vb * selubung)
    # vibrance: warna kalem naik, kulit dan warna yang sudah jenuh hampir tidak
    def _vib(a, f):
        mx = np.clip(a.max(2, keepdims=True), 1e-4, None); sp = np.clip((mx - a.min(2, keepdims=True)) / mx, 0, 1)
        l = lum(a); return l + (a - l) * (1 + (f - 1) * (1 - sp) ** 2)
    a = _vib(a, jenuh)
    # nada belah: sorot hangat, bayangan sedikit biru-hijau (teal)
    l = lum(a); s_hi = np.clip((l - 0.45) / 0.45, 0, 1); s_lo = np.clip((0.45 - l) / 0.45, 0, 1)
    a = a + s_hi * np.array((hangat, hangat * 0.45, -hangat * 0.7), np.float32) + s_lo * np.array((-dingin * 0.6, dingin * 0.1, dingin), np.float32) * 0.5
    lift = np.array(lift, np.float32) if isinstance(lift, (tuple, list)) else np.float32(lift)
    a = lift + (gain - lift) * np.clip(a, 0, 1)
    # pencocokan rentang terang/kejenuhan, sekali per shot (tetap)
    if cocok > 0:
        if tetap and "p5" in tetap: p5, p95 = tetap["p5"], tetap["p95"]
        else:
            ls = (a[::4, ::4] @ W); p5, p95 = float(np.percentile(ls, 5)), float(np.percentile(ls, 95))
            if tetap is not None: tetap.update(p5=p5, p95=p95)
        t5 = float(np.clip(sasaran[0], p5 - 0.08, p5 + 0.08)); t95 = float(np.clip(sasaran[1], p95 - 0.10, p95 + 0.10))
        k = float(np.clip((t95 - t5) / max(p95 - p5, 1e-3), 0.85, 1.25))
        a = a * (1 - cocok) + (a * k + (t5 - p5 * k)) * cocok
    if jenuh_sasaran:
        if tetap and "sj" in tetap: sj = tetap["sj"]
        else:
            sub = np.clip(a[::4, ::4], 1e-4, 1); mx = sub.max(2); sj = float(((mx - sub.min(2)) / mx).mean())
            if tetap is not None: tetap["sj"] = sj
        f = float(np.clip((jenuh_sasaran / max(sj, 1e-3)) ** 0.6, 0.8, 1.25))
        a = _vib(a, f) if f > 1 else (lambda l: l + (a - l) * f)(lum(a))
    a = np.clip(a, 0, 1)
    # kurva S lembut di luminans (warna tetap)
    l = lum(a); ls_ = l + 0.10 * (l - 0.5) * (1 - np.abs(2 * l - 1)) * 2
    a = a * (ls_ / np.clip(l, 1e-4, None)) ** 0.9 if False else a + (ls_ - l)
    # kejelasan: kontras lokal lebar di luminans
    l = lum(a); a = a + jelas * (l - cv2.GaussianBlur(l[..., 0], (0, 0), w / 90)[..., None]) * (1 - np.abs(2 * l - 1)) * 1.4
    # tajam: unsharp halus di luminans (garis tinta dan tekstur jadi jelas, tanpa lingkar putih)
    l = lum(a); d = l - cv2.GaussianBlur(l[..., 0], (0, 0), 0.9)[..., None]
    a = a + tajam * np.clip(d, -0.08, 0.08)
    # bahu terakhir + vinyet
    a = np.where(a > 0.90, 0.90 + 0.09 * np.tanh((a - 0.90) / 0.09), a)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx / w - 0.5) * 2) ** 2 + ((yy / h - 0.5) * 2) ** 2 * 0.6)
    a = a * (1 - vinyet * np.clip((r - 0.55) / 0.75, 0, 1) ** 1.6)[..., None]
    return np.clip(a, 0, 1)


def detail_set(koleksi_tokoh="tokoh", kuat=1.0, skala=55.0):
    """detail mikro untuk bahan SET (tokoh tidak disentuh): tonjolan halus + bintik warna tipis (±5%), supaya bidang besar
    (dinding, lantai, taplak, kayu, aspal) tidak licin seperti plastik saat ditonton HD. Skala dalam ruang objek (per meter):
    55 = butir ±2 cm, cukup besar supaya tidak berkelip di bidikan lebar."""
    import bpy
    ct = bpy.data.collections.get(koleksi_tokoh)
    tok_ob = set(o.name for o in ct.all_objects) if ct else set()
    tok = set(s.material.name for o in (ct.all_objects if ct else []) for s in getattr(o, "material_slots", []) if s.material)
    selesai = set(); n = 0
    for o in bpy.data.objects:
        if o.type != "MESH" or o.name in tok_ob: continue
        for sl in o.material_slots:
            m = sl.material
            if not m or m.name in tok or m.name in selesai or not m.use_nodes: continue
            selesai.add(m.name)
            p = m.node_tree.nodes.get("Principled BSDF")
            if not p or p.inputs["Normal"].is_linked: continue
            N, L = m.node_tree.nodes, m.node_tree.links
            tc = N.new("ShaderNodeTexCoord")
            nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = skala; nz.inputs["Detail"].default_value = 5.0
            nz.inputs["Roughness"].default_value = 0.62; L.new(tc.outputs["Object"], nz.inputs["Vector"])
            bp = N.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.09 * kuat; bp.inputs["Distance"].default_value = 0.003
            L.new(nz.outputs["Fac"], bp.inputs["Height"]); L.new(bp.outputs["Normal"], p.inputs["Normal"])
            mr = N.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.3; mr.inputs["From Max"].default_value = 0.7
            mr.inputs["To Min"].default_value = 1 - 0.05 * kuat; mr.inputs["To Max"].default_value = 1 + 0.035 * kuat
            L.new(nz.outputs["Fac"], mr.inputs["Value"])
            mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs["Factor"].default_value = 1.0
            bc = p.inputs["Base Color"]
            if bc.is_linked: L.new(bc.links[0].from_socket, mx.inputs[6])
            else: mx.inputs[6].default_value = bc.default_value
            L.new(mr.outputs[0], mx.inputs[7]); L.new(mx.outputs[2], bc); n += 1
    print("detail_set:", n, "bahan")


# ------------------------------------------------------------------ grade sinema (revisi 2026-12-04: "grading kurang banget", ada kedip)
# Garis tinta dan tekstur tetap tajam (dasar diperkecil dari 1440, penajaman tipis saja supaya tepi tidak berkelip), lalu
# "suasana" dibangun di atasnya: keseimbangan warna lift/gamma/gain per kanal, pendar lebar berwarna yang ditumpuk (screen,
# bukan blur dasar), kabut tipis berwarna yang mengangkat hitam, kurva S, nada belah, vinyet.
GAYA = {
    # emas: hangat keemasan. Siang keemasan berkabut, sinar matahari berpendar, hitam terangkat cokelat hangat.
    # Malam biru-ungu dalam, bohlam dan jendela hangat berpendar lebar.
    "emas": {
        "siang": dict(eksposur=1.04, lift=(0.050, 0.030, 0.010), gamma=(1.06, 1.00, 0.90), gain=(1.03, 0.98, 0.86),
                      jenuh=1.10, hangat=0.05, dingin=0.00, kontras=0.16, pendar=0.42, ambang=0.66, warna_pendar=(1.0, 0.80, 0.52),
                      kabut=0.08, warna_kabut=(0.98, 0.84, 0.62), sasaran=(0.11, 0.86), jenuh_sasaran=0.38, tajam=0.22, vinyet=0.22),
        "biru": dict(eksposur=1.02, lift=(0.040, 0.030, 0.085), gamma=(0.96, 0.98, 1.08), gain=(0.95, 0.96, 1.04),
                     jenuh=1.12, hangat=0.07, dingin=0.05, kontras=0.14, pendar=0.55, ambang=0.62, warna_pendar=(1.0, 0.78, 0.50),
                     kabut=0.06, warna_kabut=(0.46, 0.48, 0.80), sasaran=(0.09, 0.80), jenuh_sasaran=0.40, tajam=0.22, vinyet=0.26),
    },
    # sinema: kontras film, bayangan teal, kulit dan lampu jingga, warna padat; pendar sedang.
    "sinema": {
        "siang": dict(eksposur=1.02, lift=(0.010, 0.022, 0.030), gamma=(1.03, 1.00, 0.97), gain=(1.02, 0.98, 0.92),
                      jenuh=1.18, hangat=0.07, dingin=0.06, kontras=0.30, pendar=0.32, ambang=0.60, warna_pendar=(1.0, 0.86, 0.66),
                      kabut=0.02, warna_kabut=(0.90, 0.86, 0.80), sasaran=(0.05, 0.88), jenuh_sasaran=0.42, tajam=0.25, vinyet=0.22),
        "biru": dict(eksposur=1.00, lift=(0.006, 0.026, 0.060), gamma=(0.97, 1.00, 1.06), gain=(0.98, 0.97, 1.00),
                     jenuh=1.16, hangat=0.08, dingin=0.08, kontras=0.28, pendar=0.45, ambang=0.55, warna_pendar=(1.0, 0.80, 0.55),
                     kabut=0.02, warna_kabut=(0.40, 0.46, 0.70), sasaran=(0.04, 0.80), jenuh_sasaran=0.42, tajam=0.25, vinyet=0.24),
    },
    # kalem: gambar seperti susu. Hitam terangkat ~0,25, tengah ~0,50,
    # putih tertahan ~0,75, kejenuhan ~0,30, tanpa penajaman, difusi lembut. Hangat hanya di sorot dan kulit; bayangan
    # keunguan-dingin (bukan oranye semua / biru semua). Malam lebih terang dan tidak terlalu biru.
    "kalem": {
        "siang": dict(eksposur=0.94, hitam=0.14, lift=(0.060, 0.056, 0.074), gamma=(1.02, 1.01, 1.00), gain=(0.97, 0.955, 0.92),
                      jenuh=0.96, jenuh_kali=0.95, hangat=0.035, dingin=0.0, bayangan=(0.010, -0.006, 0.026), kontras=0.05,
                      pendar=0.28, ambang=0.74, warna_pendar=(1.0, 0.90, 0.74), difusi=0.12, kabut=0.08, warna_kabut=(0.82, 0.80, 0.86),
                      sasaran=(0.12, 0.70), jenuh_sasaran=0.30, tajam=0.0, vinyet=0.12, bahu=0.74, atap=0.94),
        "biru": dict(eksposur=1.02, hitam=0.12, lift=(0.060, 0.060, 0.090), gamma=(1.02, 1.01, 1.03), gain=(1.00, 0.98, 0.97),
                     jenuh=0.94, jenuh_kali=0.92, hangat=0.05, dingin=0.0, bayangan=(0.012, -0.004, 0.024), kontras=0.05,
                     pendar=0.42, ambang=0.62, warna_pendar=(1.0, 0.82, 0.58), difusi=0.12, kabut=0.06, warna_kabut=(0.52, 0.53, 0.70),
                     sasaran=(0.10, 0.66), jenuh_sasaran=0.30, tajam=0.0, vinyet=0.14, bahu=0.68, atap=0.88),
    },
}


def grade_sinema(a, keluar=(1080, 1920), gaya="emas", suasana="siang", cocok=0.6, tetap=None, **ubah):
    import numpy as np, cv2
    P = dict(GAYA[gaya][suasana]); P.update(ubah)
    W = np.array([0.2126, 0.7152, 0.0722], np.float32)
    a = np.ascontiguousarray(a, np.float32)
    if (a.shape[1], a.shape[0]) != tuple(keluar): a = cv2.resize(a, keluar, interpolation=cv2.INTER_AREA)
    h, w = a.shape[:2]
    lum = lambda x: (x @ W)[..., None]
    a = a * P["eksposur"]
    # pencocokan rentang terang/kejenuhan sekali per shot (tetap): tiap shot satu ukuran, jadi tidak berkedip
    if cocok > 0:
        if tetap and "p5" in tetap: p5, p95 = tetap["p5"], tetap["p95"]
        else:
            ls = (np.clip(a[::4, ::4], 0, 1) @ W); p5, p95 = float(np.percentile(ls, 5)), float(np.percentile(ls, 95))
            if tetap is not None: tetap.update(p5=p5, p95=p95)
        t5 = float(np.clip(P.get("hitam", 0.06), p5 - 0.08, p5 + 0.08)); t95 = float(np.clip(P["sasaran"][1], p95 - 0.10, p95 + 0.10))
        k = float(np.clip((t95 - t5) / max(p95 - p5, 1e-3), 0.85, 1.25))
        a = a * (1 - cocok) + (a * k + (t5 - p5 * k)) * cocok
    # bahu sorot: putih bergulir, tidak terpotong
    a = np.where(a < 0.75, a, 0.75 + 0.25 * np.tanh((a - 0.75) / 0.25)); a = np.clip(a, 0, 1)
    # penajaman tipis di dasar (sebelum pendar dan kabut, yang halus dan tidak ikut ditajamkan)
    l = lum(a); d = l - cv2.GaussianBlur(l[..., 0], (0, 0), 0.8)[..., None]
    a = np.clip(a + P["tajam"] * np.clip(d, -0.05, 0.05), 0, 1)
    # keseimbangan warna: lift / gamma / gain per kanal
    lift = np.array(P["lift"], np.float32); gam = np.array(P["gamma"], np.float32); gain = np.array(P["gain"], np.float32)
    a = np.clip(gain * (a + lift * (1 - a)), 0, 1) ** (1 / gam)
    # vibrance
    mx = np.clip(a.max(2, keepdims=True), 1e-4, None); sp = np.clip((mx - a.min(2, keepdims=True)) / mx, 0, 1)
    l = lum(a); a = l + (a - l) * (1 + (P["jenuh"] - 1) * (1 - sp) ** 2)
    if P.get("jenuh_kali"): l = lum(a); a = l + (a - l) * P["jenuh_kali"]
    # kejenuhan per shot ke sasaran (sekali ukur, tetap)
    if P.get("jenuh_sasaran"):
        if tetap and "sj" in tetap: sj = tetap["sj"]
        else:
            sub = np.clip(a[::4, ::4], 1e-4, 1); m_ = sub.max(2); sj = float(((m_ - sub.min(2)) / m_).mean())
            if tetap is not None: tetap["sj"] = sj
        f = float(np.clip((P["jenuh_sasaran"] / max(sj, 1e-3)) ** 0.5, 0.85, 1.2)); l = lum(a); a = l + (a - l) * f
    # nada belah
    l = lum(a); s_hi = np.clip((l - 0.45) / 0.45, 0, 1); s_lo = np.clip((0.45 - l) / 0.45, 0, 1)
    a = a + s_hi * np.array((P["hangat"], P["hangat"] * 0.45, -P["hangat"] * 0.7), np.float32) \
          + s_lo * np.array((-P["dingin"] * 0.6, P["dingin"] * 0.1, P["dingin"]), np.float32) * 0.5
    if "bayangan" in P: a = a + s_lo * np.array(P["bayangan"], np.float32)
    a = np.clip(a, 0, 1)
    # kurva S di luminans
    l = lum(a); ls_ = l + P["kontras"] * (l - 0.5) * (1 - np.abs(2 * l - 1)) * 2; a = np.clip(a + (ls_ - l), 0, 1)
    # pendar lebar berwarna (sinar matahari, bohlam, jendela), ditumpuk dengan screen
    t = P["ambang"]; hi = np.clip((lum(a) - t) / (1 - t), 0, 1) ** 1.5 * a
    kc = cv2.resize(hi, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    g1 = cv2.resize(cv2.GaussianBlur(kc, (0, 0), w / 4 / 60), (w, h), interpolation=cv2.INTER_LINEAR)
    g2 = cv2.resize(cv2.GaussianBlur(kc, (0, 0), w / 4 / 16), (w, h), interpolation=cv2.INTER_LINEAR)
    g = (g1 * 0.45 + g2 * 0.75) * np.array(P["warna_pendar"], np.float32) * P["pendar"]
    a = 1 - (1 - a) * (1 - np.clip(g, 0, 1))
    if P.get("difusi"):
        kc = cv2.resize(a, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        bl = cv2.resize(cv2.GaussianBlur(kc, (0, 0), w / 4 / 110), (w, h), interpolation=cv2.INTER_LINEAR)
        a = a * (1 - P["difusi"]) + np.maximum(a, bl) * P["difusi"]
    # kabut tipis berwarna: hitam terangkat (bayangan berisi), lebih banyak di bagian gelap
    k = P["kabut"] * (1 - 0.5 * lum(a)); a = a * (1 - k) + np.array(P["warna_kabut"], np.float32) * k
    # bahu akhir + vinyet
    bh, at = P.get("bahu", 0.92), P.get("atap", 0.99)          # putih bergulir dari `bahu`, tidak pernah melewati `atap`
    a = np.where(a > bh, bh + (at - bh) * np.tanh((a - bh) / (at - bh)), a)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((xx / w - 0.5) * 2) ** 2 + ((yy / h - 0.5) * 2) ** 2 * 0.6)
    a = a * (1 - P["vinyet"] * np.clip((r - 0.50) / 0.80, 0, 1) ** 1.5)[..., None]
    return np.clip(a, 0, 1)


# ------------------------------------------------------------------ anti z-fighting (revisi 2026-12-04: "ada yang kedip-kedip")
def cari_impit(koleksi_tokoh="tokoh", tol=0.0006, min_luas=2e-5, kecuali=None):
    """pasangan sisi SEARAH dari dua objek set berbeda yang sebidang (<tol) dan saling tumpang. Sisi searah berarti dua-duanya
    menghadap kamera di tempat yang sama, jadi gantian menang di depth buffer tiap frame = berkedip. (Sisi berlawanan, mis. dasar
    piring di atas meja, tertutup badan objeknya sendiri.) Hasil: {(a, b): dict(luas, normal, luas_a, luas_b)}."""
    import bpy
    from collections import defaultdict
    from mathutils import Vector
    kecuali = tuple(kecuali) if kecuali else _tokoh()
    dg = bpy.context.evaluated_depsgraph_get(); ct = bpy.data.collections.get(koleksi_tokoh)
    tok = set(o.name for o in ct.all_objects) if ct else set(); ember = defaultdict(list)
    for o in bpy.data.objects:
        if o.type != "MESH" or o.hide_render or o.name in tok or o.name.startswith(("kabut",) + tuple(kecuali)): continue
        oe = o.evaluated_get(dg); me = oe.to_mesh()
        if len(me.polygons) <= 6000:
            mw = o.matrix_world; nm = mw.inverted().transposed().to_3x3(); vs = [mw @ v.co for v in me.vertices]
            for p in me.polygons:
                if p.area < 1e-5: continue
                n = (nm @ p.normal).normalized()
                if n.z < -0.7: continue          # sisi menghadap ke bawah tidak terlihat dari kamera (selalu di atas lantai)
                d = n.dot(mw @ p.center); pts = [vs[i] for i in p.vertices]
                lo = Vector([min(q[i] for q in pts) for i in range(3)]); hi = Vector([max(q[i] for q in pts) for i in range(3)])
                key = (round(n.x, 2), round(n.y, 2), round(n.z, 2), int(round(d / tol)))
                ember[key].append((o.name, lo, hi, n.copy()))
        oe.to_mesh_clear()
    hasil = {}
    for key, fs in ember.items():
        cand = fs + ember.get(key[:3] + (key[3] + 1,), [])
        for i, a in enumerate(fs):
            for b in cand[i + 1:]:
                if a[0] == b[0]: continue
                ov = sorted(min(a[2][q], b[2][q]) - max(a[1][q], b[1][q]) for q in range(3))
                if ov[0] < -tol or ov[1] <= 0.003 or ov[1] * ov[2] < min_luas: continue
                k = tuple(sorted((a[0], b[0])))
                r = hasil.setdefault(k, dict(luas=0.0, normal=key[:3], n=a[3]))
                r["luas"] += ov[1] * ov[2]
    return hasil


def rapikan_impit(geser=0.0015, koleksi_tokoh="tokoh", cetak=True, putaran=6):
    """geser objek yang LEBIH KECIL dari tiap pasangan sebidang sejauh `geser` searah normal sisinya (ke arah yang terlihat),
    supaya satu sisi selalu di depan. 1,5 mm tidak tampak di layar, tapi cukup untuk depth buffer di jarak 0,03-600 m."""
    import bpy
    from mathutils import Vector
    vol = lambda o: max(1e-9, o.dimensions.x * o.dimensions.y * o.dimensions.z)
    # objek kembar (bentuk dan tempat sama persis, mis. pot ditaruh dua kali) disembunyikan satu
    seen = {}; ct = bpy.data.collections.get(koleksi_tokoh); tok = set(o.name for o in ct.all_objects) if ct else set()
    for o in bpy.data.objects:   # hanya objek set: tokoh dan bagiannya tidak pernah disentuh
        if o.type != "MESH" or o.hide_render or o.name in tok or o.name.startswith(_tokoh()): continue
        cs = [o.matrix_world @ Vector(c) for c in o.bound_box]; pc = sum(cs, Vector()) / 8
        key = (len(o.data.vertices), o.active_material.name if o.active_material else "") + tuple(round(v / 0.01) for v in pc) \
              + tuple(round(v / 0.01) for v in o.dimensions)     # sama dalam 1 cm = ditaruh dua kali
        if key in seen:
            o.hide_render = o.hide_viewport = True
            if cetak: print("rapikan_impit: kembar disembunyikan", o.name, "=", seen[key])
        else: seen[key] = o.name
    awal = None
    for k in range(putaran):       # diulang: kalau dua objek sepasang sama-sama ikut tergeser, putaran berikutnya memisahkannya
        pas = cari_impit(koleksi_tokoh)
        if awal is None: awal = len(pas)
        if not pas: break
        dorong = {}
        for (a, b), r in pas.items():
            oa, ob = bpy.data.objects[a], bpy.data.objects[b]
            kecil = oa if ((vol(oa), oa.name) <= (vol(ob), ob.name)) == (k < 2) else ob   # putaran 3+: yang besar ganti digeser
            dorong.setdefault(kecil.name, {})[r["normal"]] = Vector(r["n"]) * geser
        for nama, arah in dorong.items():
            o = bpy.data.objects[nama]; v = sum(arah.values(), Vector()); mw = o.matrix_world.copy(); mw.translation += v; o.matrix_world = mw
        bpy.context.view_layer.update()
        if cetak: print(f"rapikan_impit putaran {k + 1}: {len(pas)} pasangan sebidang, {len(dorong)} objek digeser {geser*1000:.1f} mm")
    return awal
