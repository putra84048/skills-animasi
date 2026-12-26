"""Ukur tampilan still ber-grading (cara ukur sama dengan lembar banding referensi): python3 ukur.py"""
import sys, os, glob, json
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
import numpy as np
from PIL import Image
from mesin.rakit import grade
L, tj, cl, sa = [], [], [], []
for f in sorted(glob.glob(os.path.join(here, "out", "stills", "s*_?.png"))):
    a = grade(np.asarray(Image.open(f).convert("RGB")).astype(np.float32) / 255)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((288, 512), Image.LANCZOS)).astype(np.float32) / 255
    y = a @ np.array([0.2126, 0.7152, 0.0722]); L.append(y.ravel()[::7]); cl.append((y > 0.97).mean())
    lap = y[1:-1, 1:-1] * 4 - y[:-2, 1:-1] - y[2:, 1:-1] - y[1:-1, :-2] - y[1:-1, 2:]; tj.append(lap.var() * 1e4)
    mx = a.max(2); sa.append(((mx - a.min(2)) / (mx + 1e-6)).mean())
L = np.concatenate(L)
print("still   : terang %.2f  hitam(5%%) %.2f  tengah %.2f  putih(95%%) %.2f  putih penuh %.1f%%  jenuh %.2f  tajam %.0f" % (L.mean(), np.percentile(L, 5), np.percentile(L, 50), np.percentile(L, 95), np.mean(cl) * 100, np.mean(sa), np.median(tj)))
print("sasaran : terang 0.45-0.58  hitam <=0.13  putih >=0.95  putih penuh 2-9%  jenuh 0.39-0.45  tajam >=78   (dari tiga video referensi; still tanpa blur gerak jadi tajamnya sedikit lebih tinggi dari video)")
