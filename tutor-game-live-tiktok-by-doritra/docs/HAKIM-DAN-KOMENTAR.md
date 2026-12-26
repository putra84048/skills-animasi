# Hakim AI dan Komentar

## Prinsip hakim: nilai ide, bukan orang
Hakim menilai ide/peran yang diajukan penonton untuk dimainkan,
bukan apakah orangnya pantas masuk. Tiga hasil contoh Kebon Duren:
- **WARGA** — ide jadi peran nyata di dunia (tukang siram, penjaga
  pos, pemetik durian).
- **TAMU** — lucu tapi sementara/bersyarat.
- **DIUSIR** — ide bertabrakan dengan dunia (mau membakar kebun,
  jualan di gerbang, mengganggu warga).
Penolakan menyerang idenya, tidak pernah menghina orang, fisik,
atau identitasnya. Live pernah kena pembatasan visibilitas 10 menit
karena Harassment and Bullying; ini risiko platform, bukan selera.
Tanpa kata kasar, tanpa ejekan berulang: orang yang sama maksimal
dihukum sekali untuk ide yang sama. Pemain lama mempertahankan
status; komentar baru adalah ronde peran/promosi/mutasi, ide yang
bertabrakan cukup sanksi animasi sementara tanpa kehilangan status.

## Distribusi
Arah rasa sekitar **40/35/25** (terima/tamu/tolak) adalah arah
lembut, **bukan kuota** yang memaksa komentar masuk akal ditolak.
Kriteria tidak boleh berayun tiap perbaikan: terlalu lunak (nol
penolakan), lalu overkoreksi (mayoritas diterbangkan), lalu semua
tamu — ketiganya pernah terjadi dalam satu live. Pantau distribusi
per 20 vonis saat live; ubah prompt di antara live, bukan di tengah.
Mood hakim hanya bumbu penyampaian, tidak pernah alasan keputusan.
Punchline wajib datang dari komentar penonton, bukan template
berulang (kentongan/pos ronda/buku tamu yang sama terus = bosan).
Target vonis pendek (≤150 karakter, pagar keras 180), bahasa
Indonesia bersih, satu repair call mempertahankan keputusan.

## Tiga lane komentar (wajib)
Kegagalan live pertama: semua komentar masuk antrean vonis sebagai
"alasan masuk", termasuk sapaan dan chat antar penonton. Antrean
meledak, jawaban telat menit-menitan, komentar hilang tak dinilai.
Pisahkan sejak ingest:
- **Lane A — vonis penuh:** hanya ide/peran/niat masuk dunia.
  Kartu, stempel, counter, spotlight.
- **Lane B — sapaan:** respon cepat in-character, tanpa kartu,
  tanpa counter. "Halo" bukan TAMU.
- **Lane C — meta/chat:** pertanyaan soal nama game, cara ikut,
  efek gift, teknis stream dijawab singkat; chat antar penonton
  diabaikan sopan. Hanya pertanyaan meta yang answer-only; pertanyaan
  lain ("boleh jadi polisi?") adalah bahan vonis.

## Respon komentar verbatim (mode voice over)
Di game tanpa hakim, komentar dibaca **persis kata-katanya** dalam
bahasa Indonesia; yang diambil dari karakter hanya aksen/nada/gaya.
Jangan parafrase, jangan tambahkan kata, jangan bacakan deskripsi
desain suara. Karakter dan voice dipilih sesuai gender penonton
(ditebak dari nama/profil, boleh salah sesekali — yang tidak boleh
adalah karakter dan voice beda gender satu sama lain).
Tokoh penegak aturan (security/satpam) bicara dialog tegurannya
sendiri menyebut pelanggaran spesifik, **tidak pernah mengulang
komentar penonton**. Siapkan banyak variasi teguran per kategori
situasi (contoh terbukti: 94 kalimat, 23 kategori) ditutup bentakan
setelah aksi, supaya tidak terdengar template.
NPC menyela komedi secara acak setelah beberapa komentar penonton
(mis. setelah 3/5/8), antre FIFO, tidak memotong pembicara.

## Moderasi dan keamanan isi
- Saring komentar sebelum tampil/dibacakan: kata kasar berat, SARA,
  spam link, data pribadi. Yang disaring tidak dapat spotlight.
- Nama penonton disanitasi untuk validator/model (lihat
  LOGIC-ANTREAN-DAN-LIVE.md) tapi ditampilkan seutuhnya yang aman.
- Tanpa nama model/provider/jargon teknis di layar penonton.
- AI disclosure lewat toggle TikTok, bukan label di panggung.
- Tanpa fallback template saat model lambat/gagal: tampilkan status
  jujur singkat, lewati, antrean lanjut. Template vonis terasa palsu
  dan merusak kepercayaan penonton pada hakim.
