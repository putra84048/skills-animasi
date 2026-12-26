"""Cek kesiapan komputer untuk Kreatorlab Blender:   python3 cek.py   (gaya KALEM: python3 cek.py --gaya kalem)"""
import os, sys, glob, shutil, subprocess
ok = True


def baris(nama, lulus, ket, wajib=True):
    global ok
    ok = ok and (lulus or not wajib); print(("OK   " if lulus else ("KURANG" if wajib else "saran ")), nama, "-", ket)


try:
    import numpy, PIL; baris("python", True, f"{sys.version.split()[0]}, numpy {numpy.__version__}, Pillow {PIL.__version__}")
except Exception as e: baris("python", False, f"{e}. Pasang: python3 -m pip install numpy pillow")
try:
    import cv2; baris("opencv", True, f"{cv2.__version__} (grade gaya KALEM)")
except Exception: baris("opencv", False, "dibutuhkan gaya KALEM (grade sinema). Pasang: python3 -m pip install opencv-python-headless",
                        wajib="--gaya" in sys.argv)
f = shutil.which("ffmpeg"); baris("ffmpeg", bool(f), f or "belum ada. macOS: brew install ffmpeg · Windows: winget install ffmpeg")
c = [os.environ.get("BLENDER"), shutil.which("blender"), "/Applications/Blender.app/Contents/MacOS/Blender"] + sorted(glob.glob(r"C:\Program Files\Blender Foundation\Blender*\blender.exe"), reverse=True)
b = next((p for p in c if p and os.path.exists(p)), None)
if b:
    v = subprocess.run([b, "--version"], capture_output=True, text=True).stdout.split("\n")[0]; n = v.replace("Blender", "").strip().split(".")
    baris("blender", n[0].isdigit() and (int(n[0]), int(n[1]) if len(n) > 1 and n[1].isdigit() else 0) >= (4, 2), f"{v} ({b}); butuh 4.2 ke atas, diuji di 5.3")
else: baris("blender", False, "belum ada. Unduh dari blender.org lalu pasang; atau set BLENDER=/jalur/ke/blender")
w = shutil.which("whisper-cli") or shutil.which("whisper-cpp"); m = os.environ.get("WHISPER_MODEL") or next(iter(sorted(glob.glob(os.path.expanduser("~/.cache/whisper.cpp/ggml-*.bin")), reverse=True)), None)
baris("whisper", bool(w and m), (f"{w}, model {os.path.basename(m)}" if w and m else "tanpa ini waktu kata hanya perkiraan (teks dan potongan shot bisa meleset). macOS: brew install whisper-cpp, lalu taruh model ggml-*.bin di ~/.cache/whisper.cpp/ atau set WHISPER_MODEL"), wajib=False)
print("\nSIAP" if ok else "\nBELUM SIAP: lengkapi yang bertanda KURANG")
sys.exit(0 if ok else 1)
