"""Kerangka film gaya KALEM (jalan di dalam Blender). film.py proyek hanya berisi set, tokoh, dan shot; semua yang sama di tiap
film ada di sini: argumen, waktu dari suara, jadwal shot, tokoh hidup (mulut, kedip, napas), pose, tangan memegang benda,
kamera, cahaya kunci/tepi per shot, tampilan KALEM, still, frame dengan antrean bersama, dan motion blur untuk kamera cepat.

  blender -b --factory-startup -P film.py -- --adegan dapur --stills [--kecil] [--shot 3,5] [--hd --res 1440] [--ke DIR]
  blender -b --factory-startup -P film.py -- --adegan dapur --frames 0 9999 --hd --res 1440 [--ke DIR]
  blender -b --factory-startup -P film.py -- --daftar            tulis out/shots.json (daftar shot + adegan) lalu keluar
  blender -b --factory-startup -P film.py -- --adegan dapur --periksa   tubuh yang menembus meja/konter; baris akhir LULUS / CEK

Kerangka film.py:

    from mesin import kalem as KL, dasar as D, boneka as B, kampung as K, benda as BD, lembut as G
    KL.siapkan(__file__)
    kata, mulai = KL.kata, KL.mulai
    KL.jadwal({"1_lebar_dapur": (0.0, "dapur"), "2_dekat_ibu": (mulai("02_ibu") - 0.06, "dapur"), ...},
              grade={"dapur": "siang", "teras": "biru"})
    if KL.ADEGAN == "dapur":
        K.dapur((0, 0, 0), KL.c, KL.ct); ...                       # set + cahaya adegan
        ibu = KL.Tok(B.Boneka("ibu", ..., coll=KL.ct), "ibu")      # "ibu" = penutur di naskah.json (mulutnya ikut suara)
        def a1(t, lt, k): ...                                      # taruh dan pose semua untuk detik t
        KL.shot("1_lebar_dapur", lambda: KL.kam((0, -2.7, 1.5), (0.3, 0.1, 1.06), lens=28), a1)
    KL.jalankan()

Aturan shot: fungsi atur(t, lt, k) tidak boleh bergantung pada frame sebelumnya (frame dirender paralel dari mana saja).
t = detik film, lt = detik sejak shot mulai, k = 0..1 sepanjang shot."""
import sys, os, math, json, time, shutil, glob
import bpy
from mathutils import Vector
from . import dasar as D, boneka as B, lembut as G

R = math.radians
ARG = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ADEGAN = ARG[ARG.index("--adegan") + 1] if "--adegan" in ARG else None
KECIL = "--kecil" in ARG
HD = "--hd" in ARG
RES = int(ARG[ARG.index("--res") + 1]) if "--res" in ARG else 1080
GARIS = ARG[ARG.index("--garis") + 1] if "--garis" in ARG else "tanpa"     # tanpa (bawaan) | tipis (garis cokelat di tokoh saja)
HERE = OUT = None
LM = {}; FPS = 30; T_AKHIR = 0.0; BARIS = {}
JADWAL, AKHIR, GRADE = {}, {}, {}
SHOTS, TOK = [], []
BLUR = set()                 # nama shot yang kameranya bergerak cepat (lihat blur())
SUB = 16                     # sub-frame per frame untuk motion blur (5 tampak bertingkat)
LAMPU = dict(kunci=38, tepi=0)
sc = c = ct = cam = kunci = tepi = None


def ease(k):
    k = max(0.0, min(1.0, k)); return k * k * (3 - 2 * k)


# ------------------------------------------------------------------ waktu dari suara
def bersih(s): return "".join(ch for ch in s.lower() if ch.isalnum())


def kata(berkas, w, ke=1):
    """detik mulai kata w (kemunculan ke-n) di baris `berkas` (nama berkas suara tanpa ekstensi, mis. "02_ibu")."""
    c_ = [a for a, b, x in BARIS[berkas]["kata"] if bersih(x) == bersih(w)]
    if len(c_) < ke: raise KeyError(f"kata '{w}' (ke-{ke}) tidak ada di baris {berkas}: {[x for _, _, x in BARIS[berkas]['kata']]}")
    return c_[ke - 1]


def mulai(berkas): return BARIS[berkas]["mulai"]
def selesai(berkas): return BARIS[berkas]["selesai"]


def siapkan(berkas_film):
    """baca suara/linimasa.json di folder film.py, siapkan render, koleksi 'set' dan 'tokoh', kamera, dan lampu kunci/tepi."""
    global HERE, OUT, LM, FPS, T_AKHIR, BARIS, sc, c, ct, cam, kunci, tepi
    HERE = os.path.dirname(os.path.abspath(berkas_film)); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
    p = os.path.join(HERE, "suara", "linimasa.json")
    if not os.path.exists(p): sys.exit("suara/linimasa.json belum ada: jalankan dulu  python3 -m mesin.dialog")
    LM = json.load(open(p, encoding="utf-8")); FPS = LM["fps"]
    T_AKHIR = LM["akhir_suara"] + 0.40          # sesudah ini: kartu BERSAMBUNG di atas frame terakhir (dirakit, tidak dirender)
    BARIS = {g["berkas"]: g for g in LM["baris"]}
    if KECIL: D.reset(fps=FPS, res=(540, 960), sampel=12)
    else: D.reset(fps=FPS, res=(RES, RES * 16 // 9), sampel=int(ARG[ARG.index("--sampel") + 1]) if "--sampel" in ARG else (32 if HD else 20))
    sc = bpy.context.scene
    if HD: G.kualitas_hd(sc)
    c = D.koleksi("set"); ct = D.koleksi("tokoh")
    cam = D.kamera()
    kunci = D.lampu("kunci", (0, 0, 0), "#ffe6c8", 0, r=0.45, bayangan=True)
    tepi = D.lampu("tepi", (0, 0, 0), "#8fb0ff", 0, r=0.3, bayangan=False)


def jadwal(tabel, grade):
    """tabel = {nama_shot: (detik_mulai, adegan)} untuk SEMUA adegan (supaya akhir tiap shot benar di proses mana pun).
    grade = {adegan: suasana grade} ('siang' terang hangat, 'biru' malam). Shot berakhir saat shot berikutnya mulai."""
    JADWAL.clear(); JADWAL.update(tabel); GRADE.clear(); GRADE.update(grade)
    urut = sorted(tabel.items(), key=lambda kv: kv[1][0])
    for j, (nm, _) in enumerate(urut): AKHIR[nm] = urut[j + 1][1][0] if j + 1 < len(urut) else T_AKHIR
    for nm, (t0, adg) in urut:
        if AKHIR[nm] - t0 < 0.25: print(f"PERINGATAN shot {nm} hanya {AKHIR[nm] - t0:.2f} dtk")
        if adg not in grade: sys.exit(f"adegan '{adg}' (shot {nm}) belum punya grade")
    json.dump([dict(nama=nm, t0=round(v[0], 3), t1=round(AKHIR[nm], 3), adegan=v[1], grade=grade[v[1]]) for nm, v in urut],
              open(os.path.join(OUT, "shots.json"), "w"), indent=1)
    if "--daftar" in ARG:
        print("DAFTAR", json.dumps(sorted(set(v[1] for v in tabel.values())))); sys.exit(0)
    if ADEGAN is None: sys.exit("pakai --adegan <nama> (adegan yang ada: " + ", ".join(sorted(set(v[1] for v in tabel.values()))) + ")")


# ------------------------------------------------------------------ tokoh hidup
def hadap(yaw, putar=0.0):
    """arah pandang tokoh (yaw derajat: 0 = menghadap -Y, 90 = +X, -90 = -X, 180 = +Y), diputar `putar` derajat. Untuk dekat():
    putar > 0 = kamera bergeser ke sisi kiri tokoh, putar < 0 = ke sisi kanan."""
    a = R(yaw + putar); return Vector((math.sin(a), -math.cos(a), 0.0))


def yaw_ke(dari, ke):
    """yaw supaya tokoh di `dari` (x, y) menghadap titik `ke` (x, y)."""
    d = Vector((ke[0] - dari[0], ke[1] - dari[1])); return math.degrees(math.atan2(d.x, -d.y))


def sembunyi(ob, v=True):
    ob.hide_render = v; ob.hide_viewport = v
    for ch in ob.children: sembunyi(ch, v)


class Tok:
    """tokoh + ekspresi hidup. pen = id penutur di naskah.json: mulutnya bergerak mengikuti kuat suara baris-barisnya sendiri
    (narator yang hanya bersuara di luar gambar: pen=None). ex = nama ekspresi (B.EXPR) atau dict; mulut = paksa bentuk mulut."""
    def __init__(self, b, pen=None, fase=None):
        self.b, self.pen = b, pen; self.fase = fase if fase is not None else (sum(map(ord, b.nama)) % 37) / 10
        self.ex = "netral"; self.mulut = None
        self.baris = [g for g in LM["baris"] if g["penutur"] == pen] if pen else []
        TOK.append(self)

    def bicara(self, t):
        for g in self.baris:
            if g["mulai"] <= t < g["selesai"] - 0.05:
                f = int((t - g["mulai"]) * FPS); f -= f % 2          # tahan 2 frame: mulut tidak bergetar
                v = g["kuat"][min(f, len(g["kuat"]) - 1)]
                return "buka" if v > 0.62 else ("o" if v > 0.22 else None)
        return None

    def hidup(self, t):
        e = dict(B.EXPR[self.ex]) if isinstance(self.ex, str) else dict(self.ex)
        mu = self.bicara(t) or self.mulut or e["mulut"]
        if (t + self.fase) % 3.4 < 0.11 and e["mata"] in ("buka", "setengah"): e["mata"] = "pejam"
        self.b.wajah(e, mulut=mu)


def pose(tk, dasar, t, napas=1.0, **tambah):
    """pose dasar (nama di B.POSE: diri santai sodor pegang tunjuk pinggang silang pikir kaget lambai duduk lesu, atau dict) + napas
    pelan di badan dan kepala. tambah: kepala=(angguk, miring, toleh), badan=(condong, putar). Tangan = kepalan balok: tunjuk terbaca dari lengan."""
    p = dict(B.POSE[dasar]) if isinstance(dasar, str) else dict(dasar)
    p.update(tambah)
    ag, tl, mr = p.get("kepala", (0, 0, 0)); cd, pt = p.get("badan", (0, 0))
    s = math.sin(t * 1.7 + tk.fase) * napas; s2 = math.sin(t * 0.9 + tk.fase * 2) * napas
    p["kepala"] = (ag + 1.2 * s, tl + 1.5 * s2, mr + 0.8 * s2); p["badan"] = (cd + 0.8 * s, pt)
    return p


def berdiri(tk, dasar, t, **kw): tk.b.pose(pose(tk, dasar, t, **kw))


def duduk(tk, alas, dasar, t, **kw):
    """duduk dengan pinggul setinggi `alas` (m): kursi 0,48, bale 0,58. dasar = tambahan pose lengan dsb."""
    p = pose(tk, dict(B.POSE["duduk"], **(dasar or {})), t, **kw); tk.b.duduk(alas, p)


def jalan_pose(t, kuat=22, langkah=1.7, lengan=14, **tambah):
    """pose melangkah (dipanggil tiap frame dengan t berjalan). langkah = langkah per detik."""
    ph = math.sin(t * langkah * math.pi * 2)
    p = dict(kakiL=kuat * ph, kakiR=-kuat * ph, lututL=max(0.0, -ph) * kuat * 1.1, lututR=max(0.0, ph) * kuat * 1.1,
             lenganL=(-lengan * ph, 6), lenganR=(lengan * ph, 6), z=0.010 * abs(math.cos(t * langkah * math.pi * 2)))
    p.update(tambah); return p


# ------------------------------------------------------------------ tangan dan benda
def tangan(tk, sisi):
    """titik pergelangan tangan sisi 'L'/'R' (dunia)."""
    bpy.context.view_layer.update(); return tk.b.tangan[sisi].matrix_world.translation.copy()


def kotak_dunia(obs):
    mn = Vector((1e9, 1e9, 1e9)); mx = -mn
    for o in obs:
        if o.type != "MESH": continue
        for v in o.bound_box:
            w = o.matrix_world @ Vector(v); mn = Vector([min(a, b) for a, b in zip(mn, w)]); mx = Vector([max(a, b) for a, b in zip(mx, w)])
    return mn, mx


def pusat_tangan(tk, sisi):
    """(pusat, sudut bawah, sudut atas) genggaman tangan sisi 'L'/'R' (mesh tangan, bukan titik pergelangan)."""
    bpy.context.view_layer.update(); a, b = kotak_dunia(tk.b.tangan[sisi].children_recursive); return (a + b) / 2, a, b


def jepit(tk, atur, lebar, lo=-60.0, hi=35.0):
    """benda dipegang DUA tangan (piring, rak, buku): cari sudut buka lengan s (atur(s) memasang pose) sampai jarak pusat
    kedua genggaman = lebar benda + sedikit. Kembalikan titik tengah kedua genggaman: taruh bendanya di situ."""
    for _ in range(11):
        m = (lo + hi) / 2; atur(m)
        if (pusat_tangan(tk, "L")[0] - pusat_tangan(tk, "R")[0]).length > lebar: hi = m
        else: lo = m
    atur((lo + hi) / 2)
    return (pusat_tangan(tk, "L")[0] + pusat_tangan(tk, "R")[0]) / 2


def pegang_dua(tk, benda, atur, lebar=0.30):
    """jepit() lalu taruh benda (empty) di tengah kedua genggaman. atur(s) = pose tokoh dengan buka lengan s."""
    m = jepit(tk, atur, lebar); benda.location = m - Vector((0, 0, 0.005)); benda.rotation_euler = (0, 0, 0)


def di_atas_tangan(ob, tk, sisi, dz=-0.012):
    """benda ditopang satu tangan: duduk di atas genggaman, sedikit terbenam supaya tampak menempel."""
    c_, a, b = pusat_tangan(tk, sisi); ob.location = Vector((c_.x, c_.y, b.z + dz)); ob.rotation_euler = (0, 0, 0)


_MULUT = {}


def lengan_ke_mulut(tk, sisi="R", maju=0.24, turun=0.31):
    """genggaman ke depan mulut (cangkir/makanan di atasnya menyentuh bibir). Pose lengan biasa tidak bisa mengayun lengan
    yang terangkat ke dalam (buka hanya memuntir), jadi angkat bahu, ayun Z bahu, dan tekuk siku dicari sekali lalu disimpan.
    Panggil SESUDAH pose/duduk, lalu di_atas_tangan(benda, tk, sisi). maju/turun: geser titik tuju dari wajah (m)."""
    lg, sk = tk.b.lengan[sisi], tk.b.siku[sisi]; kk = (tk.b.nama, sisi, maju, turun)
    if kk not in _MULUT:
        bpy.context.view_layer.update(); m3 = tk.b.root.matrix_world.to_3x3()
        tuju = Vector(tk.b.titik("wajah")) + (m3 @ Vector((0, -1, 0))).normalized() * maju - Vector((0, 0, turun))

        def coba(a_, z_, s_):
            lg.rotation_euler.x = -R(a_); lg.rotation_euler.z = R(z_); sk.rotation_euler.x = -R(s_)
            return (pusat_tangan(tk, sisi)[0] - tuju).length
        h = min((coba(a_, z_, s_), a_, z_, s_) for a_ in range(30, 131, 10) for z_ in range(-60, 61, 10) for s_ in range(20, 141, 10))
        for lang in (4, 2):
            h = min([h] + [(coba(h[1] + da, h[2] + dz_, h[3] + ds), h[1] + da, h[2] + dz_, h[3] + ds)
                           for da in (-lang, 0, lang) for dz_ in (-lang, 0, lang) for ds in (-lang, 0, lang)])
        _MULUT[kk] = h[1:]; print("lengan_ke_mulut", kk, h[1:], "selisih", round(h[0], 3))
    a_, z_, s_ = _MULUT[kk]; lg.rotation_euler.x = -R(a_); lg.rotation_euler.z = R(z_); sk.rotation_euler.x = -R(s_)


# ------------------------------------------------------------------ kamera dan shot
def shot(nama, kamera, atur):
    """nama harus ada di jadwal(). kamera = fungsi tanpa argumen yang mengembalikan kam(...) / dekat(...) (dihitung dari susunan
    di awal shot). atur(t, lt, k) menaruh dan memose semua untuk detik t."""
    t0, adegan = JADWAL[nama]
    SHOTS.append(dict(t0=t0, t1=AKHIR[nama], nama=nama, adegan=adegan, cam=kamera, atur=atur))


def kam(p0, t0, lens=28, p1=None, t1=None, lens1=None, f=4.0, fokus=None, hentak=0.0, dekat=False):
    """kamera dari p0 melihat t0, bergerak pelan ke p1/t1 sepanjang shot. fokus = titik tajam (bawaan t0).
    hentak 0,1-0,25 = lensa memendek sebentar di awal (kaget, bentakan)."""
    return dict(p0=Vector(p0), t0=Vector(t0), p1=Vector(p1 or p0), t1=Vector(t1 or t0), lens=lens, lens1=lens1 or lens, f=f,
                fokus=fokus, dekat=dekat, hentak=hentak)


def dekat(tk, arah, jarak=2.3, lens=57, dz=-0.08, f=7.0, dorong=0.05, naik=0.0, geser=0.0, hentak=0.0):
    """close-up: dari jauh dengan lensa panjang (wajah utuh tajam, latar kabur). arah = vektor datar wajah -> kamera
    (pakai hadap(yaw_tokoh, putar)); dz menurunkan titik bidik (bahu masuk); naik mengangkat kamera (melihat puncak kepala);
    geser ke samping; dorong = maju pelan sepanjang shot."""
    w = Vector(tk.b.titik("wajah")); d = Vector((arah[0], arah[1], 0)).normalized(); kanan = d.cross(Vector((0, 0, 1)))
    tg = w + Vector((0, 0, dz)) + kanan * geser
    p0 = tg + d * jarak + Vector((0, 0, naik)); p1 = tg + d * jarak * (1 - dorong) + Vector((0, 0, naik * (1 - dorong)))
    return dict(p0=p0, t0=tg, p1=p1, t1=tg, lens=lens, lens1=lens, f=f, fokus=w, dekat=True, hentak=hentak, tok=tk.b.nama)


def lampu_dekat(kunci=38, tepi=0, warna_kunci=None, warna_tepi=None):
    """kuat lampu kunci (samping) dan tepi (belakang) yang ikut kamera di tiap shot adegan ini (watt). Bidikan lebar memakai
    kunci x2,2 dan tepi x1,6 dari arah yang sama tapi lebih jauh. Siang dalam rumah: (50, 70); malam luar: (34, 90)."""
    LAMPU.update(kunci=kunci, tepi=tepi); g = globals()
    if warna_kunci: g["kunci"].data.color = D.lin(warna_kunci)[:3]
    if warna_tepi: g["tepi"].data.color = D.lin(warna_tepi)[:3]


def blur(*nama):
    """shot yang kameranya bergeser cepat (lebih dari ~15 px per frame): tiap frame dirender SUB kali dalam rana 180 derajat
    lalu dirata-rata (motion blur sungguhan; motion blur bawaan EEVEE memberi tepi berbayang). ±5x lebih lama per frame."""
    BLUR.update(nama)


_cam_cache = {}


def terapkan(s, t):
    lt = t - s["t0"]; k = lt / max(1e-6, s["t1"] - s["t0"])
    for tk in TOK: tk.mulut = None
    s["atur"](t, lt, k)
    bpy.context.view_layer.update()
    if s["nama"] not in _cam_cache:
        s["atur"](s["t0"], 0.0, 0.0); bpy.context.view_layer.update()       # kamera dihitung dari susunan di awal shot
        _cam_cache[s["nama"]] = s["cam"](); s["atur"](t, lt, k); bpy.context.view_layer.update()
    cm = _cam_cache[s["nama"]]
    for tk in TOK: tk.hidup(t)
    e = ease(k) * 0.7 + k * 0.3
    wob = Vector((math.sin(t * 1.3 + 0.4) + 0.5 * math.sin(t * 3.1), math.sin(t * 1.05 + 2.0) * 0.6, math.sin(t * 1.7 + 1.1) + 0.4 * math.sin(t * 2.7))) * 0.003
    pos = cm["p0"].lerp(cm["p1"], e) + wob; tg = cm["t0"].lerp(cm["t1"], e)
    lens = (cm["lens"] + (cm["lens1"] - cm["lens"]) * e) * (1 - cm["hentak"] * math.exp(-lt * 10.0))
    f_ = 2.4 if cm["dekat"] else (2.8 if lens > 40 else 3.2)                  # lensa terbuka: latar (dan benda depan) kabur
    D.bidik(cam, pos, tg, 0.0, lens, cm["fokus"] or tg, f_)
    if cm["dekat"]:     # kunci dari samping (wajah setengah terang), tepi dari belakang
        d = tg - pos; kanan = d.cross(Vector((0, 0, 1))).normalized(); dn = d.normalized()
        kunci.location = tg - dn * 0.3 - kanan * 1.3 + Vector((0, 0, 0.5))
        tepi.location = tg + dn * 0.8 + kanan * 0.7 + Vector((0, 0, 0.45))
        kunci.data.energy = LAMPU["kunci"]; tepi.data.energy = LAMPU["tepi"]
    else:               # bidikan lebar: kunci samping lebih jauh dan lebih kuat ke titik fokus, tepi dari belakang
        fk = Vector(cm["fokus"] or tg); d = fk - pos; kanan = d.cross(Vector((0, 0, 1))).normalized(); dn = d.normalized()
        kunci.location = fk - dn * 0.4 - kanan * 2.0 + Vector((0, 0, 0.9)); kunci.data.energy = LAMPU["kunci"] * 2.2
        tepi.location = fk + dn * 1.2 + kanan * 0.9 + Vector((0, 0, 0.7)); tepi.data.energy = LAMPU["tepi"] * 1.6
    if GARIS == "tipis": G.pilih_garis(cm.get("tok") if cm["dekat"] else None); G.tebal_garis("dekat" if cm["dekat"] else "lebar")
    bpy.context.view_layer.update()


def render(path):
    sc.render.filepath = path; t0 = time.time(); bpy.ops.render.render(write_still=True); return time.time() - t0


def _python():
    """python sistem (dengan numpy + Pillow) untuk merata-rata sub-frame; python bawaan Blender tidak punya Pillow."""
    for p in (os.environ.get("PYTHON"), shutil.which("python3"), shutil.which("python"), shutil.which("py")):
        if p and os.path.exists(p): return p
    sys.exit("python sistem tidak ditemukan untuk motion blur; set PYTHON=/jalur/ke/python")


RATA = ("import sys, numpy as np; from PIL import Image; a = sum(np.asarray(Image.open(x).convert('RGB'), np.float64) for x in sys.argv[2:])"
        " / len(sys.argv[2:]); Image.fromarray((a + 0.5).clip(0, 255).astype(np.uint8)).save(sys.argv[1])")


def render_shot(s, t, p):
    if s["nama"] not in BLUR or KECIL:            # pratinjau kecil: tanpa motion blur (16x lebih cepat)
        terapkan(s, t); return render(p)
    import subprocess
    n0 = sc.eevee.taa_render_samples; sc.eevee.taa_render_samples = max(8, -(-n0 // SUB) + 2)
    sub = []; m = time.time()
    try:
        for k_ in range(SUB):
            terapkan(s, t + ((k_ + 0.5) / SUB - 0.5) * 0.5 / FPS); q = p[:-4] + f"_s{k_}.png"; render(q); sub.append(q)
        subprocess.run([_python(), "-c", RATA, p] + sub, check=True)
    finally:
        sc.eevee.taa_render_samples = n0
        for q in sub:
            if os.path.exists(q): os.remove(q)
    return time.time() - m


# ------------------------------------------------------------------ jalankan
def _periksa(ini):
    """QA: bagian tubuh tokoh yang menembus daun meja atau konter (objek bernama meja*/konter* setinggi 0,6 m ke atas).
    Diperiksa di tengah tiap shot. Baris akhir "PERIKSA <adegan>: ... LULUS" = tidak ada badan yang tembus (tangan boleh)."""
    awal = tuple(B.NAMA)

    def kotak(ob):
        cs = [ob.matrix_world @ Vector(v) for v in ob.bound_box]
        return Vector([min(q[i] for q in cs) for i in range(3)]), Vector([max(q[i] for q in cs) for i in range(3)])
    alas = ("meja", "konter"); n_badan = n_tangan = 0
    for s in ini:
        terapkan(s, (s["t0"] + s["t1"]) / 2); bpy.context.view_layer.update()
        for m in [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith(alas) and not o.hide_render]:
            a0, a1 = kotak(m)
            if a1.z < 0.6: continue
            for o in bpy.data.objects:
                if o.type != "MESH" or o.hide_render or not o.name.startswith(awal): continue
                b0, b1 = kotak(o); ov = [min(a1[i], b1[i]) - max(a0[i], b0[i]) for i in range(3)]
                if min(ov) <= 0.003: continue
                dg = bpy.context.evaluated_depsgraph_get(); oe = o.evaluated_get(dg); me = oe.to_mesh(); mw = o.matrix_world
                dalam = [mw @ v.co for v in me.vertices]; oe.to_mesh_clear()
                dalam = [v for v in dalam if all(a0[i] + 0.003 < v[i] < a1[i] - 0.003 for i in range(3))]
                if not dalam: continue
                tangan = any(k in o.name for k in ("telapak", "jari", "jempol"))
                if tangan: n_tangan += 1
                else: n_badan += 1
                print(f"TEMBUS {s['nama']} {o.name} masuk {m.name}: {len(dalam)} titik" + ("  (tangan: biasanya wajar, tangan bertumpu)" if tangan else ""))
    print(f"PERIKSA {ADEGAN}: {n_badan} bagian badan menembus meja/konter, {n_tangan} tangan menyentuh. "
          + ("LULUS" if n_badan == 0 else "CEK: geser tokoh/kursi atau naikkan duduk() di shot yang disebut"))
    print("periksa selesai")


def jalankan():
    """dipanggil di akhir film.py: bahan KALEM, anti-kedip, garis, DOF, lalu still / frame / QA sesuai argumen."""
    if HD: G.detail_set()
    G.bahan_kalem(); G.rapikan_impit()
    if GARIS == "tipis": G.garis_kalem()
    else: sc.render.use_freestyle = False
    G.dof_kalem(sc)
    SHOTS.sort(key=lambda s: s["t0"])
    ini = [s for s in SHOTS if s["adegan"] == ADEGAN]
    kurang = [nm for nm, (_, adg) in JADWAL.items() if adg == ADEGAN and nm not in {s["nama"] for s in ini}]
    if kurang: sys.exit(f"shot di jadwal tanpa KL.shot(...): {kurang}")
    if "--stills" in ARG:
        d = ARG[ARG.index("--ke") + 1] if "--ke" in ARG else os.path.join(OUT, "stills"); os.makedirs(d, exist_ok=True)
        pilih = ARG[ARG.index("--shot") + 1].split(",") if "--shot" in ARG else None
        for s in ini:
            if pilih is not None and s["nama"].split("_")[0] not in pilih: continue
            for j, kk in enumerate((0.25, 0.8)):
                t = s["t0"] + (s["t1"] - s["t0"]) * kk; terapkan(s, t)
                dt = render(os.path.join(d, f"{s['nama']}_{j}.png")); print(f"STILL {s['nama']} t={t:.2f} {dt:.1f}s", flush=True)
    if "--frames" in ARG:
        i = ARG.index("--frames"); f0, f1 = int(ARG[i + 1]), int(ARG[i + 2])
        d = ARG[ARG.index("--ke") + 1] if "--ke" in ARG else os.path.join(OUT, "frames"); os.makedirs(d, exist_ok=True)
        for f in range(f0, min(f1, int(T_AKHIR * FPS) + 1)):
            t = f / FPS
            s = next((x for x in ini if x["t0"] - 1e-6 <= t < x["t1"]), None)
            if s is None: continue
            p = os.path.join(d, f"{f:05d}.png")
            if os.path.exists(p): continue
            # antrean bersama: beberapa proses boleh memakai rentang yang sama; tiap frame diklaim lewat berkas kunci,
            # jadi tidak ada frame yang dirender dua kali dan tidak ada proses yang menganggur di akhir
            lk = p + ".kunci"
            try: os.close(os.open(lk, os.O_CREAT | os.O_EXCL | os.O_WRONLY))
            except FileExistsError:
                if time.time() - os.path.getmtime(lk) < 600: continue          # sedang dikerjakan proses lain
            dt = render_shot(s, t, p); print(f"FRAME {f} {s['nama']} {dt:.1f}s", flush=True)
            try: os.remove(lk)
            except OSError: pass
    if "--periksa" in ARG: _periksa(ini)
    if "--cari-impit" in ARG:
        for (a_, b_), r_ in sorted(G.cari_impit().items(), key=lambda x: -x[1]["luas"])[:40]: print(f"IMPIT {a_:28s} {b_:28s} {r_['luas']*1e4:8.1f} cm2")
    if "--simpan" in ARG: bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"film_{ADEGAN}.blend"))
    print("SELESAI", ADEGAN)
