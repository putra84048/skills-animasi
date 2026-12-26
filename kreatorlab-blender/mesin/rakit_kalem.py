"""Rakit film gaya KALEM: frame render -> grade sinema KALEM (diperkecil ke 1080x1920, satu pencocokan terang per shot, jadi tidak
berkedip) -> judul, caption berwarna per penutur, tanda kanal -> kartu BERSAMBUNG -> MP4 dengan musik + MP4 tanpa musik.

  python3 -m mesin.rakit_kalem                 semua (butuh out/frames lengkap, suara/campur.wav dan tanpa_musik.wav)
  python3 -m mesin.rakit_kalem --teks-saja     pasang ulang teks dan suara di atas out/master.mp4 (tanpa frame, tanpa Blender)
  python3 -m mesin.rakit_kalem --pratinjau     dari out/pratinjau (render.py --pratinjau): hasil/<nama>-PRATINJAU.mp4
  python3 -m mesin.rakit_kalem lembar          lembar still ber-grade: out/stills/lembar_0.jpg (25% shot) dan lembar_1.jpg (80%)

Hasil: hasil/<nama>.mp4 dan hasil/<nama>-TANPA-MUSIK.mp4, plus out/master.mp4 (sudah ber-grade, tanpa teks dan suara)."""
import json, os, re, subprocess, sys, time
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from . import lembut, teks_kalem as T
from .dialog import naskah, PRJ, S

O = os.path.join(PRJ, "out"); FR = os.path.join(O, "frames")
W, H = 1080, 1920
_G = {}


def nama_berkas(Nk):
    if Nk.get("nama_berkas"): return Nk["nama_berkas"]
    j = " ".join(x for x in (Nk.get("judul") or ["film"]) if x)
    return re.sub(r"[^a-z0-9]+", "-", j.lower()).strip("-") or "film"


def _siap():
    Nk = naskah(); L = json.load(open(os.path.join(S, "linimasa.json"), encoding="utf-8"))
    p = os.path.join(O, "shots.json")
    if not os.path.exists(p): sys.exit("out/shots.json belum ada: jalankan film.py sekali (mis. --daftar)")
    fps = L["fps"]
    _G.update(Nk=Nk, L=L, SHOTS=json.load(open(p)), FPS=fps, N_FILM=int(round((L["akhir_suara"] + 0.40) * fps)),
              N_KARTU=int(round(Nk.get("kartu", 2.6) * fps)), JUDUL=tuple((Nk.get("judul") or ["", ""]) + [""])[:2],
              LOGO=tuple(Nk["seri"]) if Nk.get("seri") else None, BAGIAN=Nk.get("bagian_berikut", ""))
    return _G


def shot_di(f):
    t = f / _G["FPS"]
    for s in _G["SHOTS"]:
        if s["t0"] - 1e-6 <= t < s["t1"] - 1e-6: return s
    return _G["SHOTS"][-1]


def baca(f):
    return np.asarray(Image.open(os.path.join(FR, f"{f:05d}.png")).convert("RGB"), np.float32) / 255.0


def grade(a, suasana, tetap=None):
    a = lembut.grade_sinema(a, keluar=(W, H), gaya="kalem", suasana=suasana, tetap=tetap)
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def teks(im, f):
    """judul (shot pertama), caption, tanda kanal di atas gambar ber-grade frame f."""
    t = f / _G["FPS"]; s = shot_di(f)
    if s is _G["SHOTS"][0] and any(_G["JUDUL"]): T.judul(im, *_G["JUDUL"], umur=t)
    for c in _G["L"]["caption"]:
        if c["mulai"] <= t < c["selesai"]: T.caption(im, c["teks"], umur=t - c["mulai"], warna=c["warna"], penutur=c["penutur"])
    if _G["LOGO"]: T.merek(im, _G["LOGO"])
    return im


def _init(g, tetap):
    global FR
    _G.update(g); _G["TETAP"] = tetap; FR = g.get("FR", FR)


def _bingkai(f):
    s = shot_di(f); im = grade(baca(f), s["grade"], _G["TETAP"][s["nama"]])
    return im.tobytes(), teks(im.copy(), f).tobytes()


def _enc(path, crf, preset="slow"):
    return subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(_G["FPS"]), "-i", "-",
                             "-c:v", "libx264", "-preset", preset, "-crf", str(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", path],
                            stdin=subprocess.PIPE)


def _suara(vid, keluar, versi=(("", "campur.wav"), ("-TANPA-MUSIK", "tanpa_musik.wav"))):
    """pasang suara: dinormalkan dua langkah ke -14 LUFS (standar TikTok/Reels)."""
    hs = os.path.join(PRJ, "hasil"); os.makedirs(hs, exist_ok=True); nm = nama_berkas(_G["Nk"])
    for akhiran, wav in versi:
        wp = os.path.join(S, wav)
        if not os.path.exists(wp): sys.exit(f"suara/{wav} belum ada: jalankan  python3 -m mesin.musik_kalem")
        r = subprocess.run(["ffmpeg", "-hide_banner", "-i", wp, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
        m = json.loads(r[r.rindex("{"):r.rindex("}") + 1])
        af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
              f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        out = os.path.join(hs, nm + akhiran + ".mp4")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-i", wp, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", af,
                        "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "-shortest", out], check=True)
        keluar.append(out)


def rakit(pratinjau=False):
    global FR
    _siap(); t0 = time.time(); n = _G["N_FILM"]
    if pratinjau: FR = os.path.join(O, "pratinjau")
    if not os.path.isdir(FR): sys.exit("out/frames belum ada: jalankan render.py")
    ada = {int(x[:5]) for x in os.listdir(FR) if re.match(r"^\d{5}\.png$", x)}
    hilang = sorted(set(range(n)) - ada)
    if hilang: sys.exit(f"frame belum lengkap: {len(hilang)} hilang (mis. {hilang[:5]}). Jalankan render.py lagi untuk melanjutkan.")
    tetap = {}
    for s in _G["SHOTS"]:                                    # satu ukuran terang per shot, di frame tengahnya
        f = min(n - 1, int(round((s["t0"] + s["t1"]) / 2 * _G["FPS"]))); d = {}
        grade(baca(f), s["grade"], d); tetap[s["nama"]] = d
    vid = os.path.join(O, "_video.mp4"); master = os.path.join(O, "master.mp4")
    e1 = _enc(vid, 20 if pratinjau else 14, "fast" if pratinjau else "slow"); e2 = None if pratinjau else _enc(master, 12, "medium")
    kerja = max(1, min(9, (os.cpu_count() or 4) - 1))
    g = {k: v for k, v in _G.items()}; g["FR"] = FR
    with Pool(kerja, initializer=_init, initargs=(g, tetap)) as p:
        for i, (polos, bert) in enumerate(p.imap(_bingkai, range(n), chunksize=4)):
            if e2: e2.stdin.write(polos)
            e1.stdin.write(bert)
            if i % 300 == 0: print(f"  frame {i}/{n}  {time.time() - t0:.0f} dtk", flush=True)
    s = _G["SHOTS"][-1]; akhir = grade(baca(n - 1), s["grade"], tetap[s["nama"]])
    _kartu(e1, akhir)
    if e2: _kartu(e2, akhir, polos=True)
    for e in (e1, e2):
        if e: e.stdin.close(); e.wait()
    keluar = []
    if pratinjau: _suara(vid, keluar, (("-PRATINJAU", "campur.wav"),))
    else: _suara(vid, keluar)
    os.remove(vid)
    print(f"selesai {time.time() - t0:.0f} dtk: " + " | ".join(os.path.relpath(k, PRJ) for k in keluar))


def _kartu(enc, akhir, polos=False):
    """kartu BERSAMBUNG di atas gambar terakhir. Master menyimpan gambar terakhir polos (kartu dibuat ulang saat --teks-saja)."""
    for k in range(_G["N_KARTU"]):
        im = akhir.copy() if polos else T.bersambung(akhir.copy(), _G["BAGIAN"], umur=k / _G["FPS"], logo=_G["LOGO"]).convert("RGB")
        enc.stdin.write(im.tobytes())


def teks_saja():
    _siap(); t0 = time.time(); master = os.path.join(O, "master.mp4")
    if not os.path.exists(master): sys.exit("out/master.mp4 belum ada: rakit penuh sekali dulu")
    baca_ = subprocess.Popen(["ffmpeg", "-v", "error", "-i", master, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    vid = os.path.join(O, "_video.mp4"); e1 = _enc(vid, 14); n = _G["N_FILM"]; f = 0; akhir = None
    while True:
        b = baca_.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        im = Image.frombytes("RGB", (W, H), b)
        if f < n: e1.stdin.write(teks(im, f).tobytes()); akhir = im
        f += 1
    _kartu(e1, akhir); e1.stdin.close(); e1.wait(); baca_.wait()
    keluar = []; _suara(vid, keluar); os.remove(vid)
    print(f"teks dan suara dipasang ulang ({time.time() - t0:.0f} dtk): " + " | ".join(os.path.relpath(k, PRJ) for k in keluar))


def lembar(d=None, lebar=240, kol=6):
    """lembar still ber-grade (yang dilihat = yang nanti jadi video), dengan nama shot. Satu lembar per posisi (0 = 25%, 1 = 80%)."""
    d = d or os.path.join(O, "stills"); SH = json.load(open(os.path.join(O, "shots.json"))); h = lebar * 16 // 9
    f = ImageFont.truetype(os.path.join(os.path.dirname(T.OSWALD), "PlusJakartaSans_800ExtraBold.ttf"), max(12, lebar // 16))
    hasil = []; ukuran = {}
    for j in "01":
        sel = [s for s in SH if os.path.exists(os.path.join(d, f"{s['nama']}_{j}.png"))]
        if not sel: continue
        bar = (len(sel) + kol - 1) // kol; kepala = lebar // 9
        C = Image.new("RGB", (kol * (lebar + 4), bar * (h + 4 + kepala)), (16, 16, 18)); dr = ImageDraw.Draw(C)
        for i, s in enumerate(sel):
            a = np.asarray(Image.open(os.path.join(d, f"{s['nama']}_{j}.png")).convert("RGB"), np.float32) / 255
            b = lembut.grade_sinema(a, keluar=(a.shape[1], a.shape[0]), gaya="kalem", suasana=s["grade"])
            ukuran.setdefault(s["grade"], []).append(lembut.ukur(b))
            x, y = (i % kol) * (lebar + 4), (i // kol) * (h + 4 + kepala)
            C.paste(Image.fromarray((b * 255 + 0.5).astype(np.uint8)).resize((lebar, h), Image.LANCZOS), (x, y + kepala))
            dr.text((x + 4, y + 2), s["nama"], font=f, fill=(255, 214, 90))
        p = os.path.join(d, f"lembar_{j}.jpg"); C.save(p, quality=88); hasil.append(p); print(os.path.relpath(p, PRJ), len(sel), "shot")
    if not hasil: print("belum ada still di", d)
    for g, us in ukuran.items():          # angka tampilan ber-grade, rata-rata per suasana (sasaran: references/gaya-kalem.md)
        r = {k: sum(u[k] for u in us) / len(us) for k in us[0]}
        print(f"ukur {g:6s} terang {r['terang']:.2f}  hitam {r['hitam']:.2f}  putih {r['putih']:.2f}  penuh {r['penuh']:.1f}%  jenuh {r['jenuh']:.2f}  ({len(us)} still)")
    return hasil


if __name__ == "__main__":
    a = sys.argv[1:]
    if a and a[0] == "lembar": lembar(a[a.index("--ke") + 1] if "--ke" in a else None)
    elif "--teks-saja" in a: teks_saja()
    else: rakit(pratinjau="--pratinjau" in a)
