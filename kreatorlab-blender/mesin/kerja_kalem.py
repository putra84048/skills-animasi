"""Menjalankan Blender untuk film gaya KALEM (dipanggil oleh lihat.py dan render.py di folder proyek).

  python3 lihat.py [--hd] [--shot 3,5] [--adegan dapur]     still tiap shot (2 per shot) + lembar ber-grade di out/stills/
                                                            (--shot: hanya shot bernomor itu; shot lain di lembar = still lama)
  python3 render.py [--proses 4] [--res 1440] [--dari 12.5 --sampai 14] [--tanpa-rakit]
                                                            semua frame (beberapa Blender sekaligus, antrean bersama), lalu musik dan rakit
  python3 render.py --pratinjau                             seluruh film 540x960 tanpa motion blur, diperbesar ke 1080x1920 (±7 menit untuk 45 dtk):
                                                            hasil/<nama>-PRATINJAU.mp4 untuk cek waktu, gerak, dan suara sebelum render HD"""
import os, sys, re, json, time, glob, shutil, subprocess

PRJ = os.getcwd()


def blender():
    c = [os.environ.get("BLENDER"), shutil.which("blender"), "/Applications/Blender.app/Contents/MacOS/Blender"]
    c += sorted(glob.glob(r"C:\Program Files\Blender Foundation\Blender*\blender.exe"), reverse=True)
    c += sorted(glob.glob("/snap/bin/blender") + glob.glob(os.path.expanduser("~/blender*/blender")), reverse=True)
    for p in c:
        if p and os.path.exists(p): return p
    sys.exit("Blender tidak ditemukan. Pasang Blender 4.2 ke atas, atau set BLENDER=/jalur/ke/blender")


def _arg(a, k, d):
    return type(d)(a[a.index(k) + 1]) if k in a else d


def daftar(B):
    """jalankan film.py --daftar: tulis out/shots.json, kembalikan nama adegan."""
    r = subprocess.run([B, "-b", "--factory-startup", "--python-exit-code", "1", "-P", "film.py", "--", "--daftar"], capture_output=True, text=True, cwd=PRJ)
    m = re.search(r"^DAFTAR (\[.*\])$", r.stdout, re.M)
    if not m:
        print(r.stdout[-3000:], r.stderr[-2000:]); sys.exit("film.py --daftar gagal (lihat galat di atas)")
    return json.loads(m.group(1))


def _galat(log):
    s = open(log, errors="ignore").read()
    return s[s.index("Traceback"):][-2500:] if "Traceback" in s else None


def lihat(a):
    B = blender(); adg = daftar(B)
    if "--adegan" in a: adg = [x for x in adg if x == _arg(a, "--adegan", "")]
    d = os.path.join(PRJ, "out", "stills"); os.makedirs(d, exist_ok=True); os.makedirs(os.path.join(PRJ, "out", "log"), exist_ok=True)
    mutu = ["--hd", "--res", str(_arg(a, "--res", 1440))] if "--hd" in a else ["--kecil"]
    if "--shot" not in a:
        for p in glob.glob(os.path.join(d, "*_[01].png")): os.remove(p)          # still lama dari shot yang sudah diganti nama
    ps = []; t0 = time.time()
    for x in adg:
        cmd = [B, "-b", "--factory-startup", "--python-exit-code", "1", "-P", "film.py", "--", "--adegan", x, "--stills", "--ke", d] + mutu
        if "--shot" in a: cmd += ["--shot", _arg(a, "--shot", "")]
        log = os.path.join(PRJ, "out", "log", f"still_{x}.log")
        ps.append((subprocess.Popen(cmd, stdout=open(log, "w"), stderr=subprocess.STDOUT, cwd=PRJ), log, x))
    print(f"still {len(adg)} adegan ({'HD' if '--hd' in a else 'kecil'}) ...", flush=True)
    gagal = []
    for p, log, x in ps:
        p.wait(); g = _galat(log)
        if g or p.returncode: gagal.append((x, g or f"keluar {p.returncode}"))
    for x, g in gagal: print(f"GALAT adegan {x}:\n{g}")
    if gagal: sys.exit(1)
    print(f"still selesai {time.time() - t0:.0f} dtk")
    if "--shot" in a:
        n = sum(open(log, errors="ignore").read().count("STILL ") for _, log, _ in ps)
        if n == 0: print(f"PERINGATAN: tidak ada shot bernomor {_arg(a, '--shot', '')}. Nomor shot = angka di depan namanya (3 untuk 3_dekat_ibu)")
        else: print(f"--shot: {n // 2} shot dibuat ulang; shot lain di lembar masih still lama")
    sys.path.insert(0, PRJ)
    from mesin.rakit_kalem import lembar
    lembar(d)


def _rentang(fps, n_film):
    """frame milik tiap adegan (aturan yang sama dengan kalem.jalankan: shot berlaku t0 <= t < t1)."""
    sh = json.load(open(os.path.join(PRJ, "out", "shots.json"))); F = {}
    for f in range(n_film):
        t = f / fps; s = next((x for x in sh if x["t0"] - 1e-6 <= t < x["t1"]), None)
        if s: F.setdefault(s["adegan"], []).append(f)
    return F


def render(a):
    B = blender(); adg = daftar(B)
    L = json.load(open(os.path.join(PRJ, "suara", "linimasa.json"), encoding="utf-8")); fps = L["fps"]
    n_film = int(round((L["akhir_suara"] + 0.40) * fps)); F = _rentang(fps, n_film)
    praj = "--pratinjau" in a
    FR = os.path.join(PRJ, "out", "pratinjau" if praj else "frames"); os.makedirs(FR, exist_ok=True); os.makedirs(os.path.join(PRJ, "out", "log"), exist_ok=True)
    res = 540 if praj else _arg(a, "--res", 1440)
    mutu = ["--kecil", "--ke", FR] if praj else ["--hd", "--res", str(res)]
    rentang = "--dari" in a or "--sampai" in a
    if rentang:      # hanya rentang ini yang dirender (frame lama di rentang itu dihapus dulu); frame lain tidak disentuh
        f0 = max(0, int(_arg(a, "--dari", 0.0) * fps) - 1); f1 = min(n_film, int(_arg(a, "--sampai", n_film / fps) * fps) + 2)
        for f in range(f0, f1):
            for p in (os.path.join(FR, f"{f:05d}.png"), os.path.join(FR, f"{f:05d}.png.kunci")):
                if os.path.exists(p): os.remove(p)
        F = {x: [f for f in v if f0 <= f < f1] for x, v in F.items()}; F = {x: v for x, v in F.items() if v}
        print(f"frame {f0}-{f1 - 1} dirender ulang")
    for p in glob.glob(os.path.join(FR, "*.kunci")): os.remove(p)        # kunci sisa proses yang terhenti
    for p in glob.glob(os.path.join(FR, "*_s[0-9]*.png")): os.remove(p)  # sub-frame motion blur yang tertinggal
    ada = lambda f: os.path.exists(os.path.join(FR, f"{f:05d}.png"))
    sisa = {x: [f for f in F[x] if not ada(f)] for x in adg if x in F}
    total = sum(len(v) for v in sisa.values())
    if total:
        bebas = shutil.disk_usage(FR).free / 1e9; perlu = total * (res / 1440) ** 2 * 9.5 / 1000
        print(f"{total} frame belum ada ({n_film} total), {res}x{res * 16 // 9}. Perlu ±{perlu:.0f} GB, bebas {bebas:.0f} GB.")
        if bebas < perlu * 1.1: sys.exit("ruang disk kurang: kosongkan dulu, atau pakai --res 1080")
    P = max(1, _arg(a, "--proses", min(4, max(1, (os.cpu_count() or 4) // 2))))
    jalan = []; t0 = time.time(); k = 0; awal = total; cetak = 0
    while total:
        for p, x, log in list(jalan):
            if p.poll() is not None:
                jalan.remove((p, x, log)); g = _galat(log)
                if g or p.returncode:
                    for q, _, _ in jalan: q.terminate()
                    sys.exit(f"GALAT render adegan {x} (log {os.path.relpath(log, PRJ)}):\n{g or 'keluar ' + str(p.returncode)}")
        sisa = {x: [f for f in v if not ada(f)] for x, v in sisa.items()}; total = sum(len(v) for v in sisa.values())
        if not total: break
        while len(jalan) < P:
            n_jalan = {x: sum(1 for _, y, _ in jalan if y == x) for x in sisa}
            cand = sorted(((len(v) / (1 + n_jalan[x]), x) for x, v in sisa.items() if len(v) > 2 * n_jalan[x]), reverse=True)
            if not cand: break
            x = cand[0][1]; f0, f1 = F[x][0], F[x][-1] + 1; log = os.path.join(PRJ, "out", "log", f"render_{k}_{x}.log"); k += 1
            cmd = [B, "-b", "--factory-startup", "--python-exit-code", "1", "-P", "film.py", "--", "--adegan", x, "--frames", str(f0), str(f1)] + mutu
            jalan.append((subprocess.Popen(cmd, stdout=open(log, "w"), stderr=subprocess.STDOUT, cwd=PRJ), x, log))
        if not jalan: sys.exit(f"{total} frame belum ada tetapi tidak ada proses yang bisa mengerjakannya (lihat out/log)")
        if time.time() - cetak > 60:
            selesai = awal - total; dt = time.time() - t0
            eta = f", sisa ±{dt / selesai * total / 60:.0f} mnt" if selesai > P else ""
            print(f"  {selesai}/{awal} frame, {len(jalan)} proses, {dt / 60:.0f} mnt{eta}", flush=True); cetak = time.time()
        time.sleep(4)
    for p, _, _ in jalan: p.wait()
    if rentang:
        semua = _rentang(fps, n_film); kurang = sum(1 for v in semua.values() for f in v if not ada(f))
        print(f"rentang selesai dalam {(time.time() - t0) / 60:.0f} mnt", flush=True)
        if kurang:
            print(f"{kurang} frame lain belum ada: rakit dilewati. Jalankan  python3 render.py{' --pratinjau' if praj else ''}  untuk melengkapi.")
            return
    else: print(f"frame lengkap ({n_film}) dalam {(time.time() - t0) / 60:.0f} mnt", flush=True)
    if "--tanpa-rakit" in a: return
    subprocess.run([sys.executable, "-m", "mesin.musik_kalem"], check=True, cwd=PRJ)
    subprocess.run([sys.executable, "-m", "mesin.rakit_kalem"] + (["--pratinjau"] if praj else []), check=True, cwd=PRJ)
