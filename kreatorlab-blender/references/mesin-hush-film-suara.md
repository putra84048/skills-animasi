# mesin-hush-film-suara

Detail HUSH: `film.py`, `rakit.py`, `musik.py`, `suara.py`. Buka saat menyusun shot HUSH, merakit MP4, musik phonk, atau narasi bertanda waktu.

## film.py · daftar shot, kamera, suasana

- `ease(k)`
- `lerp(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))`
- `pegas(k, pantul=1.6)`  
  0 -> 1 dengan sedikit lewat (untuk benda yang muncul 'pop').
- `CAM(p0, t0, lens=28, p1=None, t1=None, lens1=None, roll=0.0, roll1=None, fokus=None, f=2.0, goyang=0.004, busur=(0, 0, 0), hentak=0.0, laju=1.0)`  
  Kamera 3D: bergerak p0 -> p1 sambil membidik t0 -> t1. busur = lengkungan jalur (orbit / derek), roll -> roll1 miring, hentak = lensa 'menyentak masuk' di awal shot, laju > 1 = gerak selesai lebih cepat lalu melayang pelan.
- **class `Film`** 
- `Film.__init__(self, nama, dur, fps=60, sub=2, akar=None)`  
  fps = fps video akhir; sub = sub-frame per frame (dirata-rata saat rakit -> blur gerak yang halus).
- `Film.shot(self, t0, cam, suasana="siang", atur=None, nama="")`
- `Film.siap(self)`
- `Film.suasana(self, nama)`
- `Film.terapkan(self, t)`
- `Film.frak(self, t)`  
  kemajuan shot yang sedang jalan (0..1) dengan lengkung yang sama dengan kamera, supaya benda dan kamera bergerak bersama.
- `Film.jalankan(self)`
- `ikut(p, tg, dy, **kw)`  
  kamera yang bergerak sejauh dy searah sumbu Y bersama bendanya (pakai dengan F.frak(t) untuk posisi benda).
- `muat(here)`  
  baca hasil `python3 -m mesin.suara susun`: (W, KATA, kt). kt("kata", ke=1) = detik mulai kata narator itu (dikurangi 0,04), supaya potongan shot ikut narasi dan tempo boleh diganti tanpa menyunting angka.
- Suasana bernama: `siang`, `sore`, `senja`, `malam`, `ruang` (dalam ruang terang), `dalam` (ruang gelap). Bisa juga dict sendiri.
- `F.selalu = fn(t, shot)`: dipanggil tiap frame sesudah `atur` shot, untuk gerak latar (awan, burung).

## rakit.py · grading, teks per kata, MP4, master tanpa teks

- `grade(a, kuat=0.22, ambang=0.88, kilat=0.0)`  
  a = float32 0..1. Kontras tegas (hitam dalam, putih menyala), pendar lampu tipis, warna jenuh, sorot hangat, bayangan sejuk, penajaman, vinyet. kilat 0..1 = kilatan putih (pergantian adegan).
- `teks_kata(im, teks, umur, y=0.605, ukuran=None, warna="#dcf43a")`  
  satu kata di tengah layar; membesar cepat saat muncul.
- `rakit(frames_dir, keluar, fps=60, sub=2, kata=(), audio=None, ukuran=(1080, 1920), pendar_kuat=0.22, crf=16, kilat=(), warna_kata="#dcf43a", master=None)`  
  frames_dir berisi sub-frame (fps*sub per detik); tiap `sub` berkas dirata-rata jadi satu frame (blur gerak). kilat = detik pergantian adegan dengan kilatan putih singkat. master = jalur MP4 kedua TANPA teks (sudah ber-grading) untuk teks_ulang() tanpa render ulang.
- `teks_ulang(master, keluar, fps=30, kata=(), audio=None, ukuran=(1080, 1920), crf=16, warna_kata="#dcf43a")`  
  pasang ulang teks per kata dan suara di atas master tanpa teks (tanpa render ulang Blender).

## musik.py · musik latar buatan kode

- `musik(durasi, bpm=140, drum_mulai=0.0, tenang=(), drop=())`  
  Musik pilihan kedua gaya HUSH (bawaan gaya = phonk() di bawah). Nada dasar D (minor), ±140 BPM (terasa 70), bass tebal F-C-A-D, petikan pendek 'mengendap-endap'. Melodi dan bunyinya buatan sendiri. tenang = [(mulai, selesai)]: tanpa drum dan bass (bagian sedih/hening).
- `phonk(durasi, bpm=156, drop=())`  
  MUSIK BAWAAN gaya HUSH. drop = [(mulai, selesai)]: rentang 'HUSS!' penuh (cowbell keras, 808, dentum tiap ketuk); di luar itu versi tipis di bawah narator. Pola dihitung dari awal tiap rentang, jadi jeda tidak harus di garis birama.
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
