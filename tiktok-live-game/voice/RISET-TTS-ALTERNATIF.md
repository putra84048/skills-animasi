# Riset TTS Alternatif selain VoxCPM — Voice Logat Indonesia KRL
Tanggal: 2026-12-13. Sumber: GitHub/HF model card primer + pembanding terverifikasi.

## Kesimpulan dulu
Masalah kita bukan VoxCPM jelek. Masalahnya metode: **voice design dari deskripsi
itu stokastik** — gender/logat cuma probabilitas dari kata sifat, tidak ada kunci.
Bukti dari kasus kita: deskripsi "wanita" menghasilkan suara cowok, pitch terukur
205 Hz tetap terdengar cowok (gender = timbre + formant, bukan F0 saja), pasangan
cowok-cewek logatnya beda karena tiap generate sampling ulang dari nol.
Riset pihak lain mengkonfirmasi: VoxCPM2 dilatih caption deskriptif Inggris,
deskripsi Indonesia di luar distribusi latihnya; knob terkuatnya justru
`control_instruction` + cfg_value tinggi, yang tidak kita pakai (kita kosongkan
karena sempat ikut terbaca). Jadi gender meleset itu bawaan metode design,
bukan bug sekali generate.

Obatnya di semua tool: **cloning dari referensi yang sudah disetujui telinga**.
Gender dan logat terkunci dari audio referensi, teks komentar dibaca persis.
15 voice VoxCPM yang sudah pemilik setujui = bank referensi. Tool cloning mana pun
tinggal membaca komentar dengan suara itu, konsisten selamanya.

## Tabel kandidat
| Tool | Indonesia | Design vs Cloning | Kontrol gender/emosi/logat | Lisensi komersial | GPU/CPU | Tes gratis |
|---|---|---|---|---|---|---|
| CosyVoice 2/3 (FunAudioLLM) | TIDAK resmi (9 bahasa zh/en/ja/ko/de/es/fr/it/ru + 18 dialek Cina) | Cloning zero-shot + instruct bahasa alami (dialek/emosi/kecepatan) | Emosi/dialek via instruct; gender dari referensi | Apache-2.0 (catatan: disclaimer akademik) | 0.5B, GPU ringan, streaming 150ms, ONNX/GGUF ada | HF Space ada |
| Fish Speech S2 Pro | YA resmi (80+ bahasa, id + jw Jawa) | Cloning 10-30 dtk + tag emosi bahasa alami inline | Emosi/prosodi kuat; gender/logat dari referensi | TIDAK: Fish Audio Research License, komersial wajib lisensi berbayar | 4-5B, GPU serius (H200 RTF 0.195) | API free tier 8rb kredit/bln |
| F5-TTS | TIDAK (base en+zh; fine-tune komunitas) | Cloning zero-shot 3-10 dtk | Minim; ikut referensi | Kode MIT, bobot CC-BY-NC non-komersial | ~0.3B, GPU ringan, Gradio | HF Space ada |
| GPT-SoVITS | TIDAK (en/ja/ko/yue/zh) | Cloning 5 dtk zero-shot, 1 mnt few-shot fine-tune | Ikut referensi; emosi dari klip referensi | MIT penuh | GPU CUDA, WebUI | HF Space + Colab |
| IndexTTS-2 | TIDAK (zh/en/ja; 2.5 +es/ar) | Cloning, timbre-emosi terpisah | Emosi terbaik: vektor 8 dimensi, teks, klip emosi, durasi persis | Lisensi bilibili: komersial perlu izin tertulis (2.5 longgar di bawah ambang raksasa) | 0.8B GPU | WebUI lokal |
| Chatterbox Multilingual V3 | TIDAK resmi, TAPI ada Malay (ms) + fine-tune Indonesia komunitas grandhigh/Chatterbox-TTS-Indonesian | Cloning zero-shot ~5 dtk | Exaggeration emosi 0-1; gender/logat terkunci referensi; watermark PerTh | MIT kode+bobot, komersial bebas | 500M GPU ringan; Nano 110M CPU | HF Space V3 |
| Zonos v0.1 / ZONOS3-Mini | v0.1 TIDAK (en/ja/zh/fr/de); **ZONOS3-Mini YA resmi id** (43 bahasa) | Cloning 10-30 dtk + **design umur/aksen/tekstur** | Emosi, pitch, rate, aksen; gender dari referensi/design | Apache-2.0 bobot | Mini 100M aktif: CPU/browser WebGPU real-time; v0.1 GPU 6GB+ | Voice Studio browser |
| Spark-TTS | TIDAK (en+zh) | Cloning + **Voice Creation parameter gender/pitch/rate** | Gender eksplisit parameter, bukan kata sifat | Kode Apache, bobot CC-BY-NC-SA non-komersial | 0.5B GPU | Gradio lokal |
| Orpheus 3B | TIDAK (en + 7 bahasa riset) | Suara tetap 8 + tag emosi; cloning lemah, tidak dilatih cloning | Tag laugh/sigh/gasp | Apache-2.0 | 3B GPU besar vLLM | Demo terbatas |
| XTTS v2 | TIDAK (17 bahasa, id tidak termasuk) | Cloning 6 dtk cross-lingual | Ikut referensi | CPML non-komersial, Coqui tutup 2024 tidak ada lisensi komersial | ~0.5B GPU 4-6GB | HF Space |
| Kokoro-82M | TIDAK (8 bahasa, 54 suara preset) | Preset saja, tanpa cloning/design | Gender dari preset | Apache-2.0 | 82M CPU enteng | HF Space |
| StyleTTS2 | TIDAK (en) | Style diffusion + adaptasi referensi | Style latent, bukan logat | MIT kode, syarat bobot | GPU | HF Space |
| MaskGCT | TIDAK (en/zh/ja/ko/fr/de) | Cloning zero-shot | Durasi | Kode MIT, bobot CC-BY-NC | GPU 10-12GB, install ribet 6 komponen | Space Amphion |
| Seed-TTS (ByteDance) | API 100+ bahasa | Cloning + tag emosi 82 | Kuat | Tertutup, API berbayar, bobot tidak dirilis | Cloud saja | API fal/BytePlus berbayar |

Bonus di luar daftar: Qwen3-TTS (Apache-2.0, VoiceDesign teks) bahasa resmi
10 tanpa Indonesia; ada fine-tune Indonesia komunitas 0.6B satu suara.
Supertonic-3 + Tutur yang sudah kita punya tetap mesin produksi Pak Hihu.

## 3 terbaik untuk KRL 50 voice logat Indonesia
1. **ZONOS3-Mini** — satu-satunya yang Indonesia resmi + Apache komersial +
   design aksen + cloning + jalan CPU/browser. Tes pertama: clone 15 referensi
   yang sudah disetujui, baca komentar Indonesia persis. Kalau logat referensi
   bertahan, selesai: gender tidak akan meleset lagi karena terkunci audio.
2. **Chatterbox (fine-tune Indonesia / Multilingual Malay)** — MIT komersial,
   cloning 5 detik, exaggeration buat ekspresi penumpang, kualitas blind-test
   mengalahkan ElevenLabs menurut Resemble. Tes kedua dengan referensi sama.
3. **Fish Speech S2 Pro** — kualitas dan Indonesia resmi terbaik di kertas
   (80+ bahasa termasuk Jawa), tag emosi inline. Tapi lisensi riset:
   komersial wajib bayar lisensi. Tes ketiga hanya untuk pembanding kualitas;
   jangan jadikan produksi sebelum lisensi jelas. Pengganti komersialnya
   CosyVoice 3 (Apache, instruct dialek/emosi) walau Indonesia tidak resmi,
   layak dites cross-lingual dari referensi Indonesia.

## Urutan tes yang benar (5 dulu, validasi telinga pemilik)
1. Ambil 5 referensi yang sudah disetujui (Betawi cowok, Batak cowok,
   Sunda cewek, Madura cowok, Jawa cewek) sebagai klip cloning.
2. ZONOS3-Mini clone kelimanya baca kalimat komentar baru yang sama.
3. Chatterbox-ID clone kelimanya kalimat sama.
4. pemilik dengar A/B: logat bertahan? gender benar? robot atau manusia?
5. Pemenang dipakai cloning 15 yang disetujui; 35 sisanya dibuat pelan
   per 5-10 dengan metode design VoxCPM + validasi telinga, lalu dikunci
   jadi referensi cloning. Tidak ada lagi generate 35 sekaligus.

## Kenapa VoxCPM kita gendernya meleset — ringkas
- Design = sampling dari deskripsi, bukan parameter gender. Kata sifat tidak
  mengikat; pasangan cowok-cewek tidak berbagi apa pun selain teks deskripsi.
- Deskripsi kita bahasa Indonesia; caption latih VoxCPM2 deskriptif Inggris.
- control_instruction kita kosongkan + cfg default; riset pemakai lain:
  instruction eksplisit gender + cfg 3.0 yang memperbaiki gender ambigu.
- Validasi kita cuma transkrip + pitch. Pitch bukan gender. Tanpa telinga
  manusia di loop, kesalahan lolos massal.
Perbaikan kalau tetap VoxCPM: deskripsi Inggris, control_instruction gender
eksplisit, cfg naik, generate kandidat banyak, pemilik pilih, hasil pilihan
dikunci jadi referensi cloning untuk semua komentar berikutnya.
