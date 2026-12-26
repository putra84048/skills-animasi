# Voice Hunt — Suara Indonesia Gratis & Unik (2026-12-10)

Dua kalimat uji untuk semua suara:
- **Beri:** "Durian montong tiga biji? Hmm, baunya sih meyakinkan. Tapi muka lu mencurigakan. Sana, terbang!"
- **Pelamar:** "Bang Beri, nih aku bawa durian montong, boleh masuk nggak bang?"

Semua sampel di `samples/` sudah diverifikasi bunyi beneran pakai transkrip balik faster-whisper (model small, dipaksa id) + pengukuran pitch median (F0). Kesalahan kecil di transkrip ("montong"→"mentong") sebagian besar salah dengar Whisper terhadap slang, bukan file rusak — tidak ada file senyap/rusak.

## Kandidat yang BERHASIL dijalankan (24 sampel)

| Sumber / suara | F0 terukur | Lisensi | Jalan di | Catatan |
|---|---|---|---|---|
| **Supertonic-3 · M2** (Supertone) | ~91–102 Hz (laki-laki paling berat) | Bobot OpenRAIL-M (komersial boleh, ada batasan pakai); kode MIT. Proyek diarsipkan 2026, model tetap bisa dipakai | Pipeline lokal (ONNX CPU) | Diksi paling bersih di semua tes; transkrip balik nyaris sempurna; ekspresif. Unduhan model besar (~26 file) sekali di awal |
| **Supertonic-3 · M1** | ~162 Hz (laki-laki ringan) | sama seperti di atas | Pipeline lokal | Bersih, lebih muda dari M2 — cocok pelamar laki-laki dewasa |
| **Supertonic-3 · F1** | ~198–200 Hz (perempuan) | sama seperti di atas | Pipeline lokal | Transkrip balik SEMPURNA dua kalimat |
| **Tutur SID 3** (faisalburhanudin/tutur) | ~120–130 Hz (laki-laki) | Model **CC BY 4.0** (wajib atribusi); basis LibriTTS-R CC BY 4.0; mesin Piper GPL-3.0 | Pipeline lokal + **browser** (ONNX 20 MB) | Suara laki-laki Indonesia ASLI (bukan hasil geser pitch). Sangat cepat (RTF 0.022, audio pertama ~55 ms). Diksi sedikit kurang bersih di kata slang |
| **Tutur SID 0 / 1 / 2** | ~193–235 Hz (3 perempuan berbeda) | CC BY 4.0 | Pipeline lokal + browser | Tiga perempuan Indonesia berbeda karakter — modal rotasi pelamar. Sesekali kata agak melebur ("meyatintan") |
| **Piper resmi id_ID-news_tts-medium** | **~258 Hz (tinggi, rentang perempuan)** | Kartu model: lisensi dataset "See URL" (tautan Kaggle di kartunya); gender TIDAK dinyatakan resmi | Pipeline lokal + browser (ONNX) | Koreksi penting: satu katalog mirror menandainya "Male", tapi pengukuran pitch kami 258 Hz — kedengarannya tinggi/perempuan. Diksi bersih. Cocok hewan kecil/lucu |
| **sanoTTS · id** (ampixa) | ~254–258 Hz | GPL-3.0 | Pipeline lokal + browser (WASM) | Distilasi dari news_tts (keluarga suara sama, jadi tidak unik) dan paling lemah: akhir kalimat pelamarnya rusak ("Bola Masul Garban"). Tidak direkomendasikan kecuali butuh model superkecil (<4 MB) |
| **TikTok endpoint · id_001** | ~235–267 Hz (perempuan) | Endpoint publik tidak resmi — tanpa kejelasan lisensi/ToS | Browser/prototipe (sudah dipakai prototipe sekarang) | Daftar suara dicek ulang: **id_002 TIDAK ada** (respons kosong) — tetap cuma satu suara Indonesia di endpoint ini |
| **Edge-TTS · Ardi** (pembanding) | ~111–122 Hz (laki-laki) | Layanan Microsoft (protokol Edge; pemakaian produksi abu-abu) | Pipeline lokal via raw-websocket | Diksi Indonesia paling rapi, tapi ini suara laki-laki standar yang paling pasaran |
| **Edge-TTS · Gadis** (pembanding) | ~235 Hz (perempuan) | sama seperti di atas | Pipeline lokal | Standar/pasaran, disertakan cuma buat pembanding |

## Disurvei tapi tidak dijalankan

| Kandidat | Kenapa |
|---|---|
| **VoxCPM2** (OpenBMB, Apache-2.0) | Mendukung Indonesia + *voice design* (bikin suara dari deskripsi teks) + cloning dari klip pendek — jalur masa depan buat suara Bang Beri yang benar-benar didesain. Tapi 2B parameter, berat untuk VM ini; tidak dijalankan. Catatan: VoxCPM2 adalah "guru" yang dipakai melatih Tutur |
| **Narakeet** (108 suara Indonesia) | Web/API komersial; free tier cuma pratinjau terbatas, bukan buat pipeline live real-time |
| **Google Cloud TTS id-ID** | Punya lebih banyak varian (Standard/WaveNet/Neural2) daripada Edge, tapi butuh akun+billing GCP dan tetap keluarga suara Google |
| **Ming-3.0-tts** (inclusionAI) | Multilingual + cloning, dukungan Indonesia tidak terkonfirmasi jelas; belum dicoba |
| MMS-TTS ind, F5-TTS + fine-tune Indonesia, XTTS v2, Kokoro | Sudah didiskualifikasi riset sebelumnya (CC-BY-NC / tidak ada Indonesia) — tidak diulang |

## Rekomendasi

**Bang Beri (butuh: laki-laki, berat, santai, berkarakter):**
1. **Supertonic-3 M2** — paling berat (~100 Hz) dan paling bersih; karakter satpamnya langsung dapet.
2. **Tutur SID 3** — laki-laki Indonesia asli, file mungil 20 MB, tercepat, bisa jalan di browser prototipe juga; lisensi CC BY 4.0 cuma minta atribusi.
3. **Edge Ardi** — cadangan paling aman diksinya, tapi pasaran.

**Pelamar (butuh: banyak variasi):**
1. **Tutur SID 0/1/2 + SID 3** — empat manusia Indonesia berbeda siap rotasi per hewan, satu file model 20 MB.
2. **Supertonic-3 F1 + M1** — pasangan perempuan/laki-laki paling bersih buat pelamar "utama".
3. **Piper news_tts** (258 Hz, tinggi) — pas buat hewan kecil/lucu (ayam, kepiting); **TikTok id_001** tetap bisa buat variasi prototipe.

Kombinasi produksi paling realistis: **Supertonic-3 (Beri = M2, pelamar utama = F1/M1) + Tutur (rotasi pelamar + fallback browser)** — semuanya lokal, tanpa biaya per panggilan, tanpa tergantung endpoint pihak ketiga.
