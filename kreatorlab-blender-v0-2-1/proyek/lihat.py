"""Lembar cek: still tiap shot + grading akhir (yang dilihat = yang nanti jadi video). Jalankan sesudah `blender -b -P film.py -- --stills`."""
import sys, os, glob
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import numpy as np
from PIL import Image
from mesin.rakit import grade
d = os.path.join(here, "out", "stills"); W = 300; kol = 8
for j in "01":
    fs = sorted(glob.glob(os.path.join(d, f"s*_{j}.png")))
    if not fs: continue
    ims = [Image.fromarray((grade(np.asarray(Image.open(f).convert("RGB")).astype(np.float32) / 255) * 255).astype(np.uint8)).resize((W, W * 16 // 9)) for f in fs]
    H = W * 16 // 9; sh = Image.new("RGB", (kol * W, ((len(ims) + kol - 1) // kol) * H))
    for i, im in enumerate(ims): sh.paste(im, ((i % kol) * W, (i // kol) * H))
    sh.save(os.path.join(d, f"lembar_{j}.jpg"), quality=88); print(os.path.join(d, f"lembar_{j}.jpg"), len(ims), "shot")
