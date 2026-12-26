# Mesin: daftar fungsi

Panduan singkat. Signatur lengkap tiap fungsi ada di file detail (bawah) — buka dengan `muse.read` saat memakai modulnya. Semua modul ada di `mesin/` dalam proyek.

## Konvensi (berlaku semua gaya)

- Satuan meter. Tokoh menghadap **-Y** (kamera biasanya di sisi -Y). Warna `"#rrggbb"`. Sudut dalam derajat.
- Jalan di dalam Blender: `dasar` (D), `tokoh` (T, HUSH), `lokasi` (L, HUSH), `kendaraan` (KD, HUSH), `film` (HUSH), `kalem` (KL), `boneka` (B), `kampung` (K), `benda` (BD), `lembut` (G).
- Jalan di python3 biasa: `rakit`, `musik`, `suara` (HUSH); `dialog`, `musik_kalem`, `rakit_kalem`, `kerja_kalem` lewat `lihat.py`/`render.py` (KALEM).
- Nama tokoh harus unik dan tidak boleh menjadi awalan nama benda set (KALEM: bagian tokoh berawalan `<nama>_`).

## Dua gaya — jangan tertukar

**HUSH** — tokoh balok `tokoh.Tokoh` (tinggi ±1,52 m, u = 0,28 m; badan 2u×2u×1u, kepala lebih sempit dari badan). Kerangka `film.Film` + `CAM`. Musik bawaan `musik.phonk()`.

**KALEM** — tokoh `boneka.Boneka`, **bukan** `tokoh.py` (tinggi ±1,74 m, `boneka.SKALA` 1,3; kamera dekat menjauh, tidak memperbesar). Kerangka `kalem` (KL): `film.py` proyek hanya berisi set, tokoh, dan shot; sisanya (argumen, waktu dari suara, jadwal, tokoh hidup, pose, pegang benda, kamera, cahaya, still/frame/QA) ada di KL. Detail: `references/gaya-kalem.md`; peta set: `references/set-kalem.md`. Gaya HUSH: `references/gaya-hush.md`.

## Peta modul

| Modul | Impor | Isi | Detail |
|---|---|---|---|
| `dasar.py` | `D` | scene, bahan, bentuk (`kotak`/`silinder`/`bola`/`cakram`/`busur`/`kerucut`/`teks`/`kawat`), cahaya (`matahari`/`lampu`/`nyala`/`sinar`/`set_malam`), kamera (`kamera`/`bidik`) | `mesin-hush-dasar-tokoh.md` |
| `tokoh.py` | `T` | tokoh balok HUSH: `Tokoh.wajah/hidup/taruh/pose/jalan/lompat/pegang`, `acak` untuk figuran | `mesin-hush-dasar-tokoh.md` |
| `lokasi.py` | `L` | kit HUSH: `tanah`, `jalan`, `rumah`, `toko`, `pohon`/`palem`, `gedung`, `ruang`, `pom_bensin`, lampu jalan, zebra, rambu, dll. `o` = titik asal, `c` = koleksi | `mesin-hush-lokasi-kendaraan.md` |
| `kendaraan.py` | `KD` | `mobil`+`setir`, `sepeda`+`kayuh`/`tinggi_sadel`/`gelinding` | `mesin-hush-lokasi-kendaraan.md` |
| `film.py` | — | HUSH: `Film.shot/siap/suasana/terapkan/frak/jalankan`, `CAM`, `ease`/`lerp`/`pegas`, `ikut`, `muat`; suasana `siang/sore/senja/malam/ruang/dalam` | `mesin-hush-film-suara.md` |
| `rakit.py` | — | HUSH: `grade`, `teks_kata`, `rakit` (sub-frame dirata-rata = motion blur), `teks_ulang` di atas master tanpa teks | `mesin-hush-film-suara.md` |
| `musik.py` | — | HUSH: `phonk` (bawaan), `musik`, `bawaan` (lagu pemakai `musik/latar.*` bila ada), `berkas_latar` | `mesin-hush-film-suara.md` |
| `suara.py` | — | HUSH: `siap` (tempo + waktu kata), `susun` (jeda di ketukan), `campur`, `cerita/baca/tulis/ff/durasi` | `mesin-hush-film-suara.md` |
| `kalem.py` | `KL` | kerangka KALEM: `siapkan`, `jadwal`, `kata/mulai/selesai`, `Tok`, `pose/berdiri/duduk/jalan_pose`, `pegang_dua/jepit/di_atas_tangan/lengan_ke_mulut`, `shot/kam/dekat`, `lampu_dekat`, `blur`, `jalankan` | `mesin-kalem-kerangka.md` |
| `boneka.py` | `B` | tokoh KALEM: `Boneka` (rambut/tutup/busana/tubuh), `cat`, `bongkah`, `prisma`; ekspresi `EXPR`, pose `POSE` | `mesin-kalem-tokoh-set.md` |
| `kampung.py` | `K` | set KALEM: `kantin`, `dapur`, `gang`, `ronda`, `rumah_gang`, `pos_ronda`, konter/etalase/kompor/kipas/poster, dll. Ubah warna: buat bahan bernama sama lebih dulu (`B.cat(...)` sebelum set) | `mesin-kalem-tokoh-set.md` |
| `benda.py` | `BD` | benda pegang KALEM: piring/cangkir/wajan/mangkuk/buku/ponsel, `rak_telur`+`isi_rak`, `telur`, `dadar` | `mesin-kalem-tokoh-set.md` |
| `lembut.py` | `G` | tampilan KALEM: `garis_kalem`/`pilih_garis` (garis hanya di tokoh), `bahan_kalem`, `dof_kalem`, `detail_set`, `kabut`, `hujan`, `grade_sinema`, `cari_impit`/`rapikan_impit` (anti-kedip), `kualitas_hd` | `mesin-kalem-tokoh-set.md` |
| `teks_kalem.py` | — | `caption` (warna per penutur), `judul`, `merek`, `latar_bersambung`, `bersambung`; dipakai `rakit_kalem` | `mesin-kalem-suara-rakit.md` |
| `dialog.py` | `python3 -m mesin.dialog` | suara per baris → `suara/linimasa.json` + `vo.wav`; waktu kata dari whisper-cli (fallback suku kata); rujukan `waktu()` | `mesin-kalem-suara-rakit.md` |
| `musik_kalem.py` | `python3 -m mesin.musik_kalem` | musik suasana (`jenaka/malam/tegang/hangat/sedih/sepi`) + aksen, diatur di `naskah.json`; → `musik.wav`, `campur.wav`, `tanpa_musik.wav` | `mesin-kalem-suara-rakit.md` |
| `rakit_kalem.py` | `python3 -m mesin.rakit_kalem` | grade sinema → teks/caption → kartu BERSAMBUNG → MP4 + MP4 tanpa musik + `out/master.mp4`; `--teks-saja`, `--pratinjau`, `lembar` | `mesin-kalem-suara-rakit.md` |
| `kerja_kalem.py` | `lihat.py`, `render.py` | still per shot (`lihat.py`) dan render paralel antrean bersama (`render.py`, `--pratinjau` 540×960) | `mesin-kalem-suara-rakit.md` |

## Kerangka KALEM (yang selalu dipakai)

```python
from mesin import kalem as KL, dasar as D, boneka as B, kampung as K, benda as BD, lembut as G
KL.siapkan(__file__)
kata, mulai = KL.kata, KL.mulai
KL.jadwal({"1_lebar_dapur": (0.0, "dapur"), "2_dekat_ibu": (mulai("02_ibu") - 0.06, "dapur"), ...},
          grade={"dapur": "siang", "teras": "biru"})
if KL.ADEGAN == "dapur":
    K.dapur((0, 0, 0), KL.c, KL.ct)
    ibu = KL.Tok(B.Boneka("ibu", ..., coll=KL.ct), "ibu")   # "ibu" = penutur di naskah.json
    def a1(t, lt, k): ...                                    # taruh dan pose semua untuk detik t
    KL.shot("1_lebar_dapur", lambda: KL.kam((0, -2.7, 1.5), (0.3, 0.1, 1.06), lens=28), a1)
KL.jalankan()
```

- Aturan shot: `atur(t, lt, k)` tidak boleh bergantung pada frame sebelumnya (frame dirender paralel dari mana saja). `t` = detik film, `lt` = detik sejak shot mulai, `k` = 0..1 sepanjang shot.
- Nama shot harus ada di `jadwal()` (semua adegan, supaya akhir tiap shot benar di proses mana pun). Shot berakhir saat shot berikutnya mulai.
- Perintah Blender: `--stills [--kecil] [--shot 3,5] [--hd --res 1440]`, `--frames 0 9999 --hd --res 1440`, `--daftar` (tulis `out/shots.json`), `--adegan <nama> --periksa` (tubuh menembus meja/konter; baris akhir LULUS/CEK). Sesudah `siapkan`: `KL.ADEGAN/HD/KECIL/FPS/T_AKHIR/LM/sc/c/ct/cam/kunci/tepi/JADWAL/TOK`.
- Pakai `KL.pose(tok, ...)` (bukan `Boneka.pose` langsung) supaya ada napas. `KL.Tok(b, pen)` menggerakkan mulut mengikuti suara penuturnya; `pen=None` untuk narator di luar gambar.
- `KL.dekat(tk, arah, ...)` = close-up lensa panjang (wajah utuh tajam, latar kabur); `arah` dari `hadap(yaw_tokoh, putar)`. `KL.blur(*nama)` untuk shot kamera cepat (>±15 px/frame): motion blur sungguhan, ±5× lebih lama per frame.

## Detail Files

- `references/mesin-hush-dasar-tokoh.md` — signatur lengkap `dasar.py` (D) dan `tokoh.py` (T) HUSH. Buka dengan `muse.read` saat memakai bentuk/bahan/cahaya/kamera dasar atau tokoh balok HUSH.
- `references/mesin-hush-lokasi-kendaraan.md` — signatur lengkap `lokasi.py` (L) dan `kendaraan.py` (KD) HUSH. Buka saat membangun set jalan/rumah/toko/ruang atau mobil/sepeda.
- `references/mesin-hush-film-suara.md` — `film.py`, `rakit.py`, `musik.py`, `suara.py` HUSH. Buka saat menyusun shot, merakit MP4, musik phonk, atau narasi bertanda waktu.
- `references/mesin-kalem-kerangka.md` — `kalem.py` (KL) lengkap: jadwal, Tok, pose, pegang dua tangan, kamera, blur. Buka untuk setiap film KALEM.
- `references/mesin-kalem-tokoh-set.md` — `boneka.py` (B), `kampung.py` (K), `benda.py` (BD), `lembut.py` (G). Buka saat membuat tokoh Boneka, set kampung, benda pegang, atau tampilan/hujan/kabut/anti-kedip.
- `references/mesin-kalem-suara-rakit.md` — `teks_kalem.py`, `dialog.py`, `musik_kalem.py`, `rakit_kalem.py`, `kerja_kalem.py`. Buka untuk caption, dialog per baris, musik suasana, rakit, dan render paralel KALEM.
- `references/gaya-hush.md`, `references/gaya-kalem.md`, `references/set-kalem.md` — panduan gaya dan peta set.
