# Mesin HUSH (python3) — detail fungsi

Modul HUSH yang jalan di python3 biasa dari folder proyek: `rakit`, `musik`, `suara`.


## rakit.py · grading, teks per kata, MP4, master tanpa teks

- `grade(a, kuat=0.22, ambang=0.88, kilat=0.0)`  
  a = float32 0..1. Kontras tegas (hitam dalam, putih menyala), pendar lampu tipis, warna jenuh, sorot hangat, bayangan sejuk,
- `teks_kata(im, teks, umur, y=0.605, ukuran=None, warna="#dcf43a")`  
  satu kata di tengah layar; membesar cepat saat muncul.
- `rakit(frames_dir, keluar, fps=60, sub=2, kata=(), audio=None, ukuran=(1080, 1920), pendar_kuat=0.22, crf=16, kilat=(), warna_kata="#dcf43a", master=None)`  
  frames_dir berisi sub-frame (fps*sub per detik); tiap `sub` berkas dirata-rata jadi satu frame (blur gerak).
- `teks_ulang(master, keluar, fps=30, kata=(), audio=None, ukuran=(1080, 1920), crf=16, warna_kata="#dcf43a")`  
  pasang ulang teks per kata dan suara di atas master tanpa teks (tanpa render ulang Blender).

## musik.py · musik latar buatan kode

- `musik(durasi, bpm=140, drum_mulai=0.0, tenang=(), drop=())`  
  Musik pilihan kedua gaya HUSH (bawaan gaya = phonk() di bawah). Nada dasar D (minor), ±140 BPM (terasa 70), bass tebal F-C-A-D,
- `phonk(durasi, bpm=156, drop=())`  
  MUSIK BAWAAN gaya HUSH .
- `berkas_latar()`  
  berkas lagu yang ditaruh pemakai sendiri di folder musik/ (latar.mp3 / .wav / .m4a). Tidak ada lagu pihak lain yang ikut dibundel.
- `bawaan(durasi, bpm=156, drop=())`  
  musik latar gaya HUSH: lagu pemakai (musik/latar.*) diulang sepanjang film bila ada; kalau tidak, phonk() buatan kode.

## suara.py · narasi → kata bertanda waktu → jeda di ketukan → campur

- `cerita()`
- `baca(p)`
- `tulis(p, x)`
- `ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)`
- `durasi(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)`
- `siap()`  
  rapatkan jeda napas, percepat ke tempo gaya (kata per detik), lalu tandai waktu tiap kata NASKAH.
- `susun()`  
  potong narasi per bagian, sisipkan jeda musik tepat di denyut lagu latar. Teriakan jatuh di tiap ketukan utama (2 denyut).
- `campur(tanpa_musik=False)`

## Detail Files

- `mesin.md` — ringkasan HUSH/KALEM tiap sesi. Buka dengan `muse.read`.
- `mesin-detail-hush-blender.md` — detail `dasar`, `tokoh`, `lokasi`, `kendaraan`, `film` (HUSH/Blender).
