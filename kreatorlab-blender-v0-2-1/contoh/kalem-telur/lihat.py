"""Still tiap shot (25% dan 80% panjang shot) + lembar ber-grade: out/stills/lembar_0.jpg dan lembar_1.jpg.

  python3 lihat.py                cepat (540x960): cek susunan, tangan, kamera, benda yang menembus
  python3 lihat.py --hd           seperti hasil akhir (1440x2560, ±20 dtk per still): lembar inilah yang dikirim ke pembeli
  python3 lihat.py --shot 3,5     hanya shot bernomor itu;   --adegan dapur   hanya adegan itu"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__)); os.chdir(here); sys.path.insert(0, here)
from mesin.kerja_kalem import lihat

if __name__ == "__main__":
    lihat(sys.argv[1:])
