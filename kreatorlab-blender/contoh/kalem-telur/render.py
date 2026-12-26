"""Film penuh: semua frame (beberapa proses Blender sekaligus; frame yang sudah ada dilewati, jadi aman dijalankan ulang),
lalu musik (python3 -m mesin.musik_kalem) dan rakit (python3 -m mesin.rakit_kalem) -> hasil/<nama>.mp4 + -TANPA-MUSIK.mp4.

  python3 render.py                       semua
  python3 render.py --proses 4            jumlah proses Blender (bawaan: separuh inti CPU, paling banyak 4)
  python3 render.py --res 1080            lebih cepat (bawaan 1440, diperkecil ke 1080x1920 saat dirakit = lebih halus)
  python3 render.py --dari 12.5 --sampai 14.2     render ulang rentang detik itu saja, lalu rakit
  python3 render.py --tanpa-rakit         frame saja"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here); sys.path.insert(0, here)
from mesin.kerja_kalem import render

if __name__ == "__main__":
    render(sys.argv[1:])
