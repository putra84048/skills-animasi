"""Buat proyek film baru dari skill ini:   python3 mulai.py <folder-proyek> [--gaya kalem [--baru]] [--contoh sepeda]
Menyalin mesin, font, dan proyek contoh ke folder itu. Proyek berdiri sendiri: tidak bergantung pada folder skill.
Gaya HUSH (bawaan): contoh = cerita DJ (ruang dalam, panggung, malam); --contoh sepeda = cerita sepeda (jalan raya, siang ke senja).
Gaya KALEM (--gaya kalem): contoh = "Telur Siapa Ini?" (dapur pagi + pos ronda malam, narator + tiga tokoh bicara).
  --baru: untuk cerita sendiri. naskah.json dan film.py contoh tetap disalin sebagai pola, tapi suara contoh tidak
  (suara/baris kosong), jadi tidak ada rekaman atau waktu kata lama yang ikut terbaca."""
import os, sys, shutil
akar = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
a = [x for x in sys.argv[1:] if not x.startswith("--")]; contoh = sys.argv[sys.argv.index("--contoh") + 1] if "--contoh" in sys.argv else None
gaya = (sys.argv[sys.argv.index("--gaya") + 1] if "--gaya" in sys.argv else "hush").lower()
for x in (contoh, gaya):
    if x in a: a.remove(x)
if gaya not in ("hush", "kalem"): sys.exit("gaya tidak dikenal: " + gaya + " (hush, kalem)")
if not a: sys.exit(__doc__)
tuju = os.path.abspath(a[0])
if os.path.exists(os.path.join(tuju, "film.py")): sys.exit(f"sudah ada proyek di {tuju} (film.py ada). Pakai folder lain.")
os.makedirs(tuju, exist_ok=True); abai = shutil.ignore_patterns("__pycache__", "*.pyc", ".DS_Store")
for d in ("mesin", "aset"): shutil.copytree(os.path.join(akar, d), os.path.join(tuju, d), dirs_exist_ok=True, ignore=abai)
if gaya == "kalem":
    baru = "--baru" in sys.argv
    abai_k = shutil.ignore_patterns("__pycache__", "*.pyc", ".DS_Store", *(("baris", "waktu", "wav") if baru else ()))
    shutil.copytree(os.path.join(akar, "contoh", "kalem-telur"), tuju, dirs_exist_ok=True, ignore=abai_k)
    os.makedirs(os.path.join(tuju, "suara", "baris"), exist_ok=True)
    if baru:
        print("proyek KALEM baru siap di", tuju, "(naskah.json dan film.py = pola contoh, suara/baris kosong)")
    else:
        print("proyek KALEM siap di", tuju, "(contoh lengkap: Telur Siapa Ini?, dengan suaranya)")
        print("untuk cerita sendiri lebih aman:  python3 mulai.py <folder-lain> --gaya kalem --baru  (tanpa suara contoh)")
    print("berikutnya: tulis naskah.json, taruh rekaman tiap baris di suara/baris/<berkas>.mp3, lalu  python3 -m mesin.dialog && python3 -m mesin.musik_kalem")
    sys.exit(0)
shutil.copytree(os.path.join(akar, "proyek"), tuju, dirs_exist_ok=True, ignore=abai)
if contoh:
    c = os.path.join(akar, "contoh", "kota-" + contoh if not contoh.startswith("kota-") else contoh)
    if not os.path.isdir(c): sys.exit("contoh tidak dikenal: " + contoh + " (yang ada: " + ", ".join(sorted(x for x in os.listdir(os.path.join(akar, "contoh")) if x.startswith("kota-"))) + ")")
    shutil.copytree(c, tuju, dirs_exist_ok=True, ignore=abai)
print("proyek siap di", tuju, "(contoh: " + (contoh or "dj") + ")")
print("berikutnya: tulis cerita.json, taruh narasi di suara/vo_asli.mp3, lalu  python3 -m mesin.suara siap && python3 -m mesin.suara susun")
