"""Dasar Kreatorlab Blender: scene EEVEE, bahan lembut (tanpa garis tinta), bentuk membulat, cahaya, kamera dengan fokus.

Tampilan gaya HUSH: warna cerah jenuh, tepi balok membulat, bayangan lembut, lampu berpendar, latar blur.
Tokoh menghadap -Y. Satuan meter.
"""
import bpy, bmesh, math, os, random
from mathutils import Vector, Matrix, Quaternion

R = math.radians
AKAR = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
FONT = os.path.join(AKAR, "aset", "font", "PlusJakartaSans_800ExtraBold.ttf")


def lin(c):
    """'#rrggbb' atau (r,g,b) sRGB 0..1 -> RGBA linear"""
    if isinstance(c, str):
        c = c.lstrip("#"); c = tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
    f = lambda x: x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


# ------------------------------------------------------------------ scene
def reset(fps=60, res=(1080, 1920), sampel=12):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    for mesin in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):          # nama mesin EEVEE berbeda antara Blender 5.x dan 4.2-4.5
        try: sc.render.engine = mesin; break
        except TypeError: pass
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.fps = fps
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGB"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = -0.26          # sisakan ruang untuk putih; rakit.grade mengangkatnya lagi dengan bahu lembut
    ee = sc.eevee
    for nama, nilai in (("taa_render_samples", sampel), ("use_shadows", True), ("shadow_ray_count", 2), ("shadow_step_count", 6), ("use_raytracing", True), ("use_fast_gi", True)):
        try: setattr(ee, nama, nilai)          # setelan yang tidak ada di versi Blender ini dilewati
        except (AttributeError, TypeError): pass
    w = bpy.data.worlds.new("dunia"); sc.world = w; w.use_nodes = True
    _dunia(w)
    return sc


def koleksi(nama, induk=None):
    c = bpy.data.collections.get(nama)
    if c is None:
        c = bpy.data.collections.new(nama)
        (induk or bpy.context.scene.collection).children.link(c)
    return c


def _dunia(w):
    """langit bergradasi (ufuk -> puncak). Kamera melihat langit apa adanya; cahaya ambien memakai langit yang
    diputihkan separuh dengan kekuatan sendiri, supaya bayangan terang dan netral tanpa membuat langit pucat."""
    N, L = w.node_tree.nodes, w.node_tree.links
    for n in list(N): N.remove(n)
    out = N.new("ShaderNodeOutputWorld")
    tc = N.new("ShaderNodeTexCoord"); sp = N.new("ShaderNodeSeparateXYZ"); L.new(tc.outputs["Generated"], sp.inputs[0])
    mr = N.new("ShaderNodeMapRange"); mr.name = "tinggi"; mr.inputs["From Min"].default_value = -0.05; mr.inputs["From Max"].default_value = 0.55
    L.new(sp.outputs[2], mr.inputs["Value"])
    mx = N.new("ShaderNodeMix"); mx.name = "langit"; mx.data_type = "RGBA"; L.new(mr.outputs[0], mx.inputs["Factor"])
    bgc = N.new("ShaderNodeBackground"); bgc.name = "bg_kamera"; L.new(mx.outputs[2], bgc.inputs[0])
    put = N.new("ShaderNodeMix"); put.name = "putih"; put.data_type = "RGBA"; put.inputs["Factor"].default_value = 0.55
    put.inputs[7].default_value = (1, 1, 1, 1); L.new(mx.outputs[2], put.inputs[6])
    bg = N.new("ShaderNodeBackground"); bg.name = "bg"; L.new(put.outputs[2], bg.inputs[0])
    lp = N.new("ShaderNodeLightPath"); ms = N.new("ShaderNodeMixShader")
    L.new(lp.outputs["Is Camera Ray"], ms.inputs[0]); L.new(bg.outputs[0], ms.inputs[1]); L.new(bgc.outputs[0], ms.inputs[2])
    L.new(ms.outputs[0], out.inputs[0])


def langit(ufuk, puncak, kuat=1.0, putih=0.55):
    w = bpy.context.scene.world; N = w.node_tree.nodes
    N["langit"].inputs[6].default_value = lin(ufuk); N["langit"].inputs[7].default_value = lin(puncak)
    N["bg"].inputs[1].default_value = kuat; N["putih"].inputs["Factor"].default_value = putih


# ------------------------------------------------------------------ bahan
def bahan(nama, warna, kasar=0.62, kilap=0.35, pola=None, pola_warna="#ffffff", pola_skala=18.0, emisi=0.0):
    """Bahan lembut. pola: None | 'bintik' | 'garis' | 'kotak' | 'bintang' (bintik jarang besar)."""
    m = bpy.data.materials.get(nama)
    if m: return m
    m = bpy.data.materials.new(nama); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    p = N["Principled BSDF"]
    p.inputs["Base Color"].default_value = lin(warna); p.inputs["Roughness"].default_value = kasar
    p.inputs["Specular IOR Level"].default_value = kilap
    if pola:
        tc = N.new("ShaderNodeTexCoord")
        mx = N.new("ShaderNodeMix"); mx.data_type = "RGBA"
        mx.inputs[6].default_value = lin(warna); mx.inputs[7].default_value = lin(pola_warna)
        if pola == "bunga":
            # motif ramai: bulatan warna pola dengan inti terang (bunga / bulan kecil) di atas warna dasar
            vo = N.new("ShaderNodeTexVoronoi"); vo.feature = "F1"; vo.inputs["Scale"].default_value = pola_skala
            L.new(tc.outputs["Object"], vo.inputs["Vector"])
            m1 = N.new("ShaderNodeMapRange"); m1.inputs["From Min"].default_value = 0.24; m1.inputs["From Max"].default_value = 0.21
            m2 = N.new("ShaderNodeMapRange"); m2.inputs["From Min"].default_value = 0.10; m2.inputs["From Max"].default_value = 0.08
            L.new(vo.outputs["Distance"], m1.inputs["Value"]); L.new(vo.outputs["Distance"], m2.inputs["Value"])
            L.new(m1.outputs[0], mx.inputs["Factor"])
            mx2 = N.new("ShaderNodeMix"); mx2.data_type = "RGBA"; mx2.inputs[7].default_value = lin("#fff6d8")
            L.new(mx.outputs[2], mx2.inputs[6]); L.new(m2.outputs[0], mx2.inputs["Factor"]); mx = mx2
        elif pola in ("bintik", "bintang"):
            vo = N.new("ShaderNodeTexVoronoi"); vo.feature = "F1"; vo.inputs["Scale"].default_value = pola_skala
            L.new(tc.outputs["Object"], vo.inputs["Vector"])
            mr = N.new("ShaderNodeMapRange"); r = 0.16 if pola == "bintik" else 0.22
            mr.inputs["From Min"].default_value = r; mr.inputs["From Max"].default_value = r - 0.03
            L.new(vo.outputs["Distance"], mr.inputs["Value"]); L.new(mr.outputs[0], mx.inputs["Factor"])
        elif pola in ("kisi", "ubin", "rajut"):
            # kisi = garis kotak tipis di bidang tegak (kain kotak-kotak); ubin = nat ubin di lantai; rajut = alur rajutan tegak yang halus
            def gel(arah, lo, hi):
                wv = N.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = arah
                wv.inputs["Scale"].default_value = pola_skala; wv.inputs["Distortion"].default_value = 0
                L.new(tc.outputs["Object"], wv.inputs["Vector"])
                mr = N.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = lo; mr.inputs["From Max"].default_value = hi
                L.new(wv.outputs["Fac"], mr.inputs["Value"]); return mr
            if pola == "rajut":
                L.new(gel("X", 0.25, 0.75).outputs[0], mx.inputs["Factor"])
            else:
                g1 = gel("X", 0.955, 0.985); g2 = gel("Y" if pola == "ubin" else "Z", 0.955, 0.985)
                mm = N.new("ShaderNodeMath"); mm.operation = "MAXIMUM"; L.new(g1.outputs[0], mm.inputs[0]); L.new(g2.outputs[0], mm.inputs[1])
                L.new(mm.outputs[0], mx.inputs["Factor"])
        else:
            wv = N.new("ShaderNodeTexWave"); wv.wave_type = "BANDS"; wv.bands_direction = "Z" if pola == "garis" else "X"
            wv.inputs["Scale"].default_value = pola_skala; wv.inputs["Distortion"].default_value = 0
            L.new(tc.outputs["Object"], wv.inputs["Vector"])
            mr = N.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = 0.48; mr.inputs["From Max"].default_value = 0.52
            L.new(wv.outputs["Fac"], mr.inputs["Value"]); L.new(mr.outputs[0], mx.inputs["Factor"])
        L.new(mx.outputs[2], p.inputs["Base Color"])
    if emisi:
        p.inputs["Emission Color"].default_value = lin(warna); p.inputs["Emission Strength"].default_value = emisi
    m.diffuse_color = lin(warna)
    return m


def nyala(nama, warna, kuat=3.0):
    """bahan menyala (lampu, neon, layar). kuat bisa diubah lewat set_nyala()."""
    m = bpy.data.materials.get(nama)
    if m: return m
    m = bpy.data.materials.new(nama); m.use_nodes = True
    N = m.node_tree.nodes; N.remove(N["Principled BSDF"])
    e = N.new("ShaderNodeEmission"); e.name = "e"; e.inputs[0].default_value = lin(warna); e.inputs[1].default_value = kuat
    m.node_tree.links.new(e.outputs[0], N["Material Output"].inputs[0])
    m["nyala"] = kuat
    return m


def sinar(nama, warna, kuat=3.0, alfa=0.3):
    """berkas cahaya tembus pandang (sorot panggung): menyala, makin pudar menjauhi sumber (sumber = sisi atas benda)."""
    m = bpy.data.materials.get(nama)
    if m: return m
    m = bpy.data.materials.new(nama); m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links; N.remove(N["Principled BSDF"])
    e = N.new("ShaderNodeEmission"); e.name = "e"; e.inputs[0].default_value = lin(warna); e.inputs[1].default_value = kuat
    tr = N.new("ShaderNodeBsdfTransparent"); mx = N.new("ShaderNodeMixShader")
    tc = N.new("ShaderNodeTexCoord"); sp = N.new("ShaderNodeSeparateXYZ"); mm = N.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.name = "alfa"; mm.inputs[1].default_value = alfa
    pw = N.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 1.6
    L.new(tc.outputs["Generated"], sp.inputs[0]); L.new(sp.outputs["Z"], pw.inputs[0]); L.new(pw.outputs[0], mm.inputs[0]); L.new(mm.outputs[0], mx.inputs[0])
    L.new(tr.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], N["Material Output"].inputs[0])
    try: m.surface_render_method = "BLENDED"
    except (AttributeError, TypeError): m.blend_method = "BLEND"
    m.use_backface_culling = False
    return m


def set_nyala(m, kuat):
    m.node_tree.nodes["e"].inputs[1].default_value = kuat


def datar(nama, warna):
    """warna rata tanpa cahaya (bagian wajah)."""
    return nyala(nama, warna, 1.0)


def jendela(nama="jendela"):
    """kaca jendela: gelap di siang hari, menyala hangat di malam hari (lihat set_malam)."""
    m = bpy.data.materials.get(nama)
    if m: return m
    m = bpy.data.materials.new(nama); m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = lin("#8fd0f0"); p.inputs["Roughness"].default_value = 0.15
    p.inputs["Emission Color"].default_value = lin("#ffd98a"); p.inputs["Emission Strength"].default_value = 0.0
    m["jendela"] = 1
    return m


def set_malam(k):
    """k 0 = siang, 1 = malam: jendela dan lampu jalan menyala."""
    for m in bpy.data.materials:
        if m.get("jendela"):
            p = m.node_tree.nodes["Principled BSDF"]
            p.inputs["Emission Strength"].default_value = 1.4 * k
            p.inputs["Base Color"].default_value = lin("#8fd0f0") if k < 0.5 else lin("#3a2c18")


# ------------------------------------------------------------------ bentuk
def _obj(nama, me, coll, mat=None):
    """mat = objek Material (hasil B.cat / nyala / ...) atau nama material yang sudah dibuat."""
    if isinstance(mat, str):
        m = bpy.data.materials.get(mat)
        if m is None: raise ValueError(f"material '{mat}' belum ada: buat dulu, mis. B.cat('{mat}', '#d9a548'), atau berikan Material-nya langsung")
        mat = m
    ob = bpy.data.objects.new(nama, me); (coll or bpy.context.scene.collection).objects.link(ob)
    if mat: me.materials.append(mat)
    return ob


def kotak(nama, ukuran, loc=(0, 0, 0), coll=None, mat=None, bulat=0.0, seg=3, pivot="tengah", lancip=None, rot=None, induk=None):
    """Kotak (x,y,z) bertepi membulat. pivot 'tengah' | 'bawah' | 'atas'. lancip=(fx,fy) memperkecil sisi atas.
    mat (juga di silinder/bola) = Material dari B.cat(...) atau nama material yang sudah dibuat."""
    sx, sy, sz = ukuran
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        fx, fy = (lancip if (lancip and v.co.z > 0) else (1.0, 1.0))
        v.co.x *= sx * fx; v.co.y *= sy * fy; v.co.z *= sz
        if pivot == "bawah": v.co.z += sz / 2
        elif pivot == "atas": v.co.z -= sz / 2
    if bulat > 0:
        bulat = min(bulat, min(sx, sy, sz) * 0.49)
        bmesh.ops.bevel(bm, geom=bm.edges[:] + bm.verts[:], offset=bulat, segments=seg, profile=0.5, affect="EDGES")
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = bulat > 0
    ob = _obj(nama, me, coll, mat); ob.location = loc
    if rot: ob.rotation_euler = [R(a) for a in rot]
    if induk: ob.parent = induk
    return ob


def silinder(nama, r, h, loc=(0, 0, 0), coll=None, mat=None, seg=20, pivot="bawah", r2=None, sumbu="z", induk=None, rot=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    for v in bm.verts:
        if pivot == "bawah": v.co.z += h / 2
        elif pivot == "atas": v.co.z -= h / 2
    if sumbu == "x": bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(R(90), 3, "Y"))
    elif sumbu == "y": bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(R(90), 3, "X"))
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    ob = _obj(nama, me, coll, mat); ob.location = loc
    if rot: ob.rotation_euler = [R(a) for a in rot]
    if induk: ob.parent = induk
    return ob


def bola(nama, r, loc=(0, 0, 0), coll=None, mat=None, skala=(1, 1, 1), kasar=False, induk=None):
    """kasar=True -> bola low-poly bersegi (pohon, semak, awan)."""
    bm = bmesh.new()
    if kasar: bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r)
    else: bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=r)
    for v in bm.verts: v.co.x *= skala[0]; v.co.y *= skala[1]; v.co.z *= skala[2]
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = not kasar
    ob = _obj(nama, me, coll, mat); ob.location = loc
    if induk: ob.parent = induk
    return ob


def cakram(nama, rx, rz, loc=(0, 0, 0), coll=None, mat=None, induk=None, seg=24):
    """elips datar di bidang XZ (menghadap -Y): mata, pipi, stiker."""
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=seg, radius=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * rx, 0, v.co.y * rz))
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    ob = _obj(nama, me, coll, mat); ob.location = loc
    if induk: ob.parent = induk
    return ob


def busur(nama, r, tebal, a0, a1, loc=(0, 0, 0), coll=None, mat=None, induk=None, n=14, pipih=1.0):
    """pita melengkung datar di bidang XZ dari sudut a0 ke a1 (derajat; 270 = bawah): senyum, mata terpejam, alis."""
    bm = bmesh.new(); prev = None
    for i in range(n + 1):
        a = R(a0 + (a1 - a0) * i / n)
        k = math.sin(math.pi * i / n) ** 0.5 * 0.5 + 0.5          # ujung menipis
        ri, ro = r - tebal * k / 2, r + tebal * k / 2
        p = (bm.verts.new((math.cos(a) * ri, 0, math.sin(a) * ri * pipih)), bm.verts.new((math.cos(a) * ro, 0, math.sin(a) * ro * pipih)))
        if prev: bm.faces.new((prev[0], prev[1], p[1], p[0]))
        prev = p
    me = bpy.data.meshes.new(nama); bm.to_mesh(me); bm.free()
    ob = _obj(nama, me, coll, mat); ob.location = loc
    if induk: ob.parent = induk
    return ob


def kerucut(nama, r, h, loc=(0, 0, 0), coll=None, mat=None, seg=6, induk=None, rot=None):
    return silinder(nama, r, h, loc, coll, mat, seg=seg, r2=0.0, induk=induk, rot=rot)


def teks(nama, isi, tinggi=0.3, loc=(0, 0, 0), coll=None, mat=None, tebal=0.02, rot=(90, 0, 0), induk=None, rata="CENTER"):
    """tulisan 3D (papan, neon, angka melayang). Menghadap -Y secara bawaan."""
    cu = bpy.data.curves.new(nama, "FONT"); cu.body = isi; cu.size = tinggi; cu.extrude = tebal
    cu.align_x = rata; cu.align_y = "CENTER"
    try: cu.font = bpy.data.fonts.load(FONT, check_existing=True)
    except Exception: pass
    ob = bpy.data.objects.new(nama, cu); (coll or bpy.context.scene.collection).objects.link(ob)
    if mat: cu.materials.append(mat)
    ob.location = loc; ob.rotation_euler = [R(a) for a in rot]
    if induk: ob.parent = induk
    return ob


def kawat(nama, titik, r=0.012, coll=None, mat=None):
    cu = bpy.data.curves.new(nama, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 1
    sp = cu.splines.new("POLY"); sp.points.add(len(titik) - 1)
    for p, t in zip(sp.points, titik): p.co = (*t, 1)
    ob = bpy.data.objects.new(nama, cu); (coll or bpy.context.scene.collection).objects.link(ob)
    if mat: cu.materials.append(mat)
    return ob


def lengkung(a, b, kendur, n=16):
    a, b = Vector(a), Vector(b)
    return [tuple(a.lerp(b, i / n) - Vector((0, 0, kendur * 4 * (i / n) * (1 - i / n)))) for i in range(n + 1)]


def kosong(nama, loc=(0, 0, 0), induk=None, coll=None):
    ob = bpy.data.objects.new(nama, None); (coll or bpy.context.scene.collection).objects.link(ob)
    ob.location = loc; ob.empty_display_size = 0.05
    if induk: ob.parent = induk
    return ob


def tanpa_bayangan(*obs):
    for o in obs: o.visible_shadow = False


# ------------------------------------------------------------------ cahaya & kamera
def matahari(rot=(55, 0, 30), kuat=3.2, warna="#fff1d8", sudut=7.0):
    l = bpy.data.lights.new("matahari", "SUN"); l.energy = kuat; l.color = lin(warna)[:3]; l.angle = R(sudut)
    ob = bpy.data.objects.new("matahari", l); bpy.context.scene.collection.objects.link(ob)
    ob.rotation_euler = [R(a) for a in rot]
    return ob


def lampu(nama, loc, warna="#ffd9a0", watt=120.0, r=0.12, coll=None, bayangan=True, jenis="POINT", rot=None, kerucut_=70):
    l = bpy.data.lights.new(nama, jenis); l.energy = watt; l.color = lin(warna)[:3]; l.shadow_soft_size = r
    l.use_shadow = bayangan
    if jenis == "SPOT": l.spot_size = R(kerucut_); l.spot_blend = 0.5
    ob = bpy.data.objects.new(nama, l); (coll or bpy.context.scene.collection).objects.link(ob); ob.location = loc
    if rot: ob.rotation_euler = [R(a) for a in rot]
    ob["watt"] = watt
    return ob


def kamera():
    c = bpy.data.cameras.new("kamera"); c.lens = 24; c.clip_start = 0.03; c.clip_end = 600
    c.sensor_fit = "VERTICAL"; c.sensor_height = 36.0
    c.dof.use_dof = True; c.dof.aperture_fstop = 2.0
    ob = bpy.data.objects.new("kamera", c); bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def bidik(cam, pos, target, roll=0.0, lens=None, fokus=None, f=None):
    cam.location = pos
    d = (Vector(target) - Vector(pos)).normalized()
    q = d.to_track_quat("-Z", "Y")
    cam.rotation_euler = (q @ Quaternion((0, 0, 1), R(roll))).to_euler()
    if lens: cam.data.lens = lens
    cam.data.dof.focus_distance = (Vector(fokus if fokus else target) - Vector(pos)).length
    if f: cam.data.dof.aperture_fstop = f
