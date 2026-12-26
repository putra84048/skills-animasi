"""Render penuh: beberapa proses Blender sekaligus (frame yang sudah ada dilewati), campur suara, lalu rakit jadi MP4.

  python3 render.py                 semua
  python3 render.py --proses 4      jumlah proses (bawaan: inti CPU, paling banyak 8)
  python3 render.py --dari 22.2 --sampai 23.7      render ulang rentang detik itu saja (hapus frame lamanya dulu), lalu rakit
"""
import os, sys, json, math, glob, shutil, subprocess
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here)


def blender():
    c = [os.environ.get("BLENDER"), shutil.which("blender"), "/Applications/Blender.app/Contents/MacOS/Blender"]
    c += sorted(glob.glob(r"C:\Program Files\Blender Foundation\Blender*\blender.exe"), reverse=True)
    for p in c:
        if p and os.path.exists(p): return p
    sys.exit("Blender tidak ditemukan. Pasang Blender 4.2 ke atas, atau set BLENDER=/jalur/ke/blender")


a = sys.argv[1:]; ambil = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
C = json.load(open("cerita.json", encoding="utf-8")); W = json.load(open(os.path.join("suara", "waktu.json")))
laju = C.get("fps", 30) * C.get("sub", 3); total = int(W["dur"] * laju)          # sama dengan batas di mesin/film.py
f0 = max(0, int(ambil("--dari", 0.0) * laju) - 1); f1 = min(total, int(ambil("--sampai", W["dur"]) * laju) + 2)
if "--dari" in a or "--sampai" in a:
    for f in range(f0, f1):
        p = os.path.join("out", "frames", f"{f:05d}.png")
        if os.path.exists(p): os.remove(p)
N = max(1, min(ambil("--proses", min(8, os.cpu_count() or 4)), f1 - f0)); B = blender(); os.makedirs(os.path.join("out", "log"), exist_ok=True)
langkah = math.ceil((f1 - f0) / N); proses = []
for i in range(N):
    log = open(os.path.join("out", "log", f"render_{i}.log"), "w")
    proses.append(subprocess.Popen([B, "-b", "-P", "film.py", "--", "--range", str(f0 + i * langkah), str(min(f1, f0 + (i + 1) * langkah))], stdout=log, stderr=subprocess.STDOUT))
print(f"render {f1 - f0} sub-frame dengan {N} proses ... (log: out/log)", flush=True)
for p in proses: p.wait()
galat = [f for f in glob.glob(os.path.join("out", "log", "render_*.log")) if "Traceback" in open(f, errors="ignore").read()]
ada = len(glob.glob(os.path.join("out", "frames", "*.png")))
if galat or ada < total: sys.exit(f"RENDER BELUM LENGKAP: {ada}/{total} frame; galat di {galat or 'tidak ada (jalankan lagi untuk melanjutkan)'}")
print(f"render selesai: {ada} frame", flush=True)
for x in ([], ["--tanpa-musik"]): subprocess.run([sys.executable, "-m", "mesin.suara", "campur", *x], check=True)
subprocess.run([sys.executable, "rakit.py"], check=True)
