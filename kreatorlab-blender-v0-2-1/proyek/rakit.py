"""Rakit akhir: sub-frame -> MP4 ber-grading, teks per kata, suara. Dipanggil render.py; boleh dijalankan sendiri: python3 rakit.py
Sesudah sekali dirender, `python3 rakit.py --teks-saja` memasang ulang teks dan suara dari out/master.mp4 (tanpa render ulang)."""
import sys, os, json, subprocess
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from mesin.rakit import rakit
C = json.load(open(os.path.join(here, "cerita.json"), encoding="utf-8")); W = json.load(open(os.path.join(here, "suara", "waktu.json")))
w = json.load(open(os.path.join(here, "suara", "kata_rapi.json"), encoding="utf-8")); T = C.get("teriak", "HUSS!"); KATA = []
for k, (a, b, tx) in enumerate(w):
    KATA.append((a, b if tx == T else min(w[k + 1][0] if k + 1 < len(w) else b + 0.5, a + 0.9), tx))
os.makedirs(os.path.join(here, "hasil"), exist_ok=True); out = os.path.join(here, "hasil", C["judul"] + ".mp4")
kilat = [W["jeda"][i][0] for i in C.get("kilat_di_jeda", []) if i < len(W["jeda"])]          # kilatan putih di awal jeda tertentu (mis. saat musik 'jatuh')
master = os.path.join(here, "out", "master.mp4"); mix = os.path.join(here, "suara", "mix.wav"); warna = C.get("warna_teks", "#ffffff")
if "--teks-saja" in sys.argv:          # ganti teks / kata jeda / suara di atas master tanpa teks; tidak perlu render ulang
    if not os.path.exists(master): sys.exit("out/master.mp4 belum ada; jalankan render.py sekali dulu")
    from mesin.rakit import teks_ulang
    teks_ulang(master, out, C.get("fps", 30), KATA, audio=mix, warna_kata=warna, crf=20)
else:
    rakit(os.path.join(here, "out", "frames"), out, C.get("fps", 30), C.get("sub", 3), KATA, audio=mix, kilat=kilat, warna_kata=warna, crf=20, master=master)
print("JADI:", out)
tm = os.path.join(here, "suara", "mix_tanpa_musik.wav")
if os.path.exists(tm):          # versi untuk ditempeli lagu dari pustaka platform saat mengunggah
    o2 = out[:-4] + "-TANPA-MUSIK.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-i", tm, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", o2], check=True)
    print("JADI:", o2)
