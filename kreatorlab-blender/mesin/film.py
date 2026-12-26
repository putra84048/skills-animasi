"""Mesin film Kreatorlab Blender: daftar shot berwaktu -> kamera (dengan fokus), suasana cahaya, dan fungsi `atur` per shot.

  F = Film("judul", dur=11.0)
  F.shot(0.0, cam=CAM((0,-4,1.2), (0,0,1.1), lens=28), suasana="siang", atur=lambda t, lt, F: ...)
  F.jalankan()      # baca argumen: --stills | --range a b | --pct 50 | --simpan

Jalankan:  blender -b -P film.py -- --stills
"""
import bpy, math, os, sys, time
from mathutils import Vector
from . import dasar as D

R = math.radians


def ease(k):
    k = max(0.0, min(1.0, k)); return k * k * (3 - 2 * k)


def lerp(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))


def pegas(k, pantul=1.6):
    """0 -> 1 dengan sedikit lewat (untuk benda yang muncul 'pop')."""
    k = max(0.0, min(1.0, k)); return 1 - math.cos(k * math.pi * pantul) * (1 - k) ** 2 if k < 1 else 1.0


def CAM(p0, t0, lens=28, p1=None, t1=None, lens1=None, roll=0.0, roll1=None, fokus=None, f=2.0, goyang=0.004, busur=(0, 0, 0), hentak=0.0, laju=1.0):
    """Kamera 3D: bergerak p0 -> p1 sambil membidik t0 -> t1. busur = lengkungan jalur (orbit / derek), roll -> roll1 miring,
    hentak = lensa 'menyentak masuk' di awal shot, laju > 1 = gerak selesai lebih cepat lalu melayang pelan."""
    return dict(p0=p0, t0=t0, p1=p1 or p0, t1=t1 or t0, lens=lens, lens1=lens1 or lens, roll=roll, roll1=roll if roll1 is None else roll1,
                fokus=fokus, f=f, goyang=goyang, busur=busur, hentak=hentak, laju=laju)


SUASANA = {
    #            matahari: rot, kuat, warna            langit: ufuk, puncak, kuat    malam
    "siang": dict(rot=(50, 0, -34), kuat=2.75, warna="#fff0d6", ufuk="#a9d6ff", puncak="#2f80ea", ambien=0.55, malam=0.0, sudut=9, putih=0.4),
    "sore":  dict(rot=(64, 0, 150), kuat=2.9, warna="#ffb777", ufuk="#ffb68a", puncak="#5d63d6", ambien=0.66, malam=0.0, sudut=9, putih=0.2),
    "senja": dict(rot=(78, 0, 150), kuat=1.7, warna="#ff9a6a", ufuk="#ff9f7a", puncak="#2c2a8a", ambien=0.6, malam=0.85, sudut=9, putih=0.1),
    "ruang": dict(rot=(40, 0, -20), kuat=0.0, warna="#ffffff", ufuk="#f2f4f8", puncak="#e6ecf6", ambien=0.42, malam=1.0, putih=0.8),
    "malam": dict(rot=(48, 0, 35), kuat=0.8, warna="#a9b6ff", ufuk="#8a5fd6", puncak="#241a66", ambien=0.62, malam=1.0),
    "dalam": dict(rot=(40, 0, -20), kuat=0.0, warna="#ffffff", ufuk="#20283a", puncak="#0d1020", ambien=0.25, malam=1.0),
}


class Film:
    def __init__(self, nama, dur, fps=60, sub=2, akar=None):
        """fps = fps video akhir; sub = sub-frame per frame (dirata-rata saat rakit -> blur gerak yang halus)."""
        self.nama, self.dur, self.fps, self.sub = nama, dur, fps, sub
        self.shots = []
        self.sc = bpy.context.scene
        self.cam = D.kamera(); self.sun = D.matahari()
        self.akar = akar or os.path.dirname(os.path.abspath(sys.argv[sys.argv.index("-P") + 1])) if "-P" in sys.argv else os.getcwd()
        self.out = os.path.join(self.akar, "out")

    def shot(self, t0, cam, suasana="siang", atur=None, nama=""):
        self.shots.append(dict(t0=t0, cam=cam, suasana=suasana, atur=atur, nama=nama))

    def siap(self):
        self.shots.sort(key=lambda s: s["t0"])
        for i, s in enumerate(self.shots):
            s["t1"] = self.shots[i + 1]["t0"] if i + 1 < len(self.shots) else self.dur; s["i"] = i

    def suasana(self, nama):
        p = SUASANA[nama] if isinstance(nama, str) else nama
        self.sun.rotation_euler = [R(a) for a in p["rot"]]; self.sun.data.energy = p["kuat"]; self.sun.data.color = D.lin(p["warna"])[:3]; self.sun.data.angle = R(p.get("sudut", 9))
        D.langit(p["ufuk"], p["puncak"], p["ambien"], p.get("putih", 0.0)); D.set_malam(p["malam"])
        for o in bpy.data.objects:
            if o.type == "LIGHT" and "watt" in o: o.data.energy = o["watt"] * p["malam"]
        m = bpy.data.materials.get("bohlam_jalan")
        if m: m.node_tree.nodes["e"].inputs[1].default_value = 3.0 * p["malam"]

    def terapkan(self, t):
        s = next(x for x in reversed(self.shots) if t >= x["t0"] - 1e-6)
        lt = t - s["t0"]; k = lt / max(1e-6, s["t1"] - s["t0"])
        self.suasana(s["suasana"])
        if s["atur"]: s["atur"](t, lt, self)
        if getattr(self, "selalu", None): self.selalu(t, s)                # gerak latar yang jalan terus (awan, burung, pejalan)
        c = s["cam"]; g = c["goyang"]
        kk = min(1.0, k * c["laju"]); e = (1 - (1 - kk) ** 3) * 0.75 + k * 0.25 if c["laju"] > 1 else ease(k) * 0.7 + k * 0.3
        wob = Vector((math.sin(t * 1.3 + 0.4) + 0.5 * math.sin(t * 3.1), math.sin(t * 1.05 + 2.0) * 0.6, math.sin(t * 1.7 + 1.1) + 0.4 * math.sin(t * 2.7))) * g
        tgt = lerp(c["t0"], c["t1"], e)
        pos = Vector(lerp(c["p0"], c["p1"], e)) + Vector(c["busur"]) * math.sin(math.pi * e) + wob
        lens = (c["lens"] + (c["lens1"] - c["lens"]) * e) * (1 - c["hentak"] * math.exp(-lt * 9.0))
        D.bidik(self.cam, pos, tgt, c["roll"] + (c["roll1"] - c["roll"]) * e, lens, c["fokus"] or tgt, c["f"] * 1.7)          # latar tidak terlalu buram
        bpy.context.view_layer.update()
        return s

    def frak(self, t):
        """kemajuan shot yang sedang jalan (0..1) dengan lengkung yang sama dengan kamera, supaya benda dan kamera bergerak bersama."""
        s = next(x for x in reversed(self.shots) if t >= x["t0"] - 1e-6); k = (t - s["t0"]) / max(1e-6, s["t1"] - s["t0"])
        return ease(k) * 0.7 + k * 0.3

    def _render(self, path, pct):
        self.sc.render.resolution_percentage = pct; self.sc.render.filepath = path
        bpy.ops.render.render(write_still=True)

    def jalankan(self):
        self.siap()
        a = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
        pct = int(a[a.index("--pct") + 1]) if "--pct" in a else None
        if "--stills" in a:
            d = os.path.join(self.out, "stills"); os.makedirs(d, exist_ok=True)
            for s in self.shots:
                for j, kk in enumerate((0.15, 0.75)):
                    t = s["t0"] + (s["t1"] - s["t0"]) * kk; self.terapkan(t)
                    t0 = time.time(); self._render(os.path.join(d, f"s{s['i']:02d}_{j}.png"), pct or 50)
                    print(f"STILL shot {s['i']} t={t:.2f} {time.time() - t0:.1f}s", flush=True)
        elif "--range" in a:
            i = a.index("--range"); f0, f1 = int(a[i + 1]), int(a[i + 2])
            d = os.path.join(self.out, "frames"); os.makedirs(d, exist_ok=True)
            laju = self.fps * self.sub
            for f in range(f0, min(f1, int(self.dur * laju))):
                p = os.path.join(d, f"{f:05d}.png")
                if os.path.exists(p): continue
                self.terapkan(f / laju); t0 = time.time(); self._render(p, pct or 100)
                print(f"FRAME {f} {time.time() - t0:.1f}s", flush=True)
        if "--simpan" in a:
            self.terapkan(float(a[a.index("--simpan") + 1]) if len(a) > a.index("--simpan") + 1 else 0.0)
            bpy.ops.wm.save_as_mainfile(filepath=os.path.join(self.akar, f"{self.nama}.blend"))


def ikut(p, tg, dy, **kw):
    """kamera yang bergerak sejauh dy searah sumbu Y bersama bendanya (pakai dengan F.frak(t) untuk posisi benda)."""
    return CAM(p, tg, p1=(p[0], p[1] + dy, p[2]), t1=(tg[0], tg[1] + dy, tg[2]), **kw)


def muat(here):
    """baca hasil `python3 -m mesin.suara susun`: (W, KATA, kt). kt("kata", ke=1) = detik mulai kata narator itu (dikurangi 0,04),
    supaya potongan shot ikut narasi dan tempo boleh diganti tanpa menyunting angka."""
    import json
    W = json.load(open(os.path.join(here, "suara", "waktu.json"))); KATA = json.load(open(os.path.join(here, "suara", "kata_rapi.json"), encoding="utf-8"))
    bersih = lambda s: "".join(ch for ch in s.lower() if ch.isalnum())

    def kt(teks, ke=1):
        cocok = [a for a, b, x in KATA if bersih(x) == bersih(teks)]
        if len(cocok) < ke: raise KeyError(f'kata "{teks}" ke-{ke} tidak ada di narasi')
        return cocok[ke - 1] - 0.04
    return W, KATA, kt
