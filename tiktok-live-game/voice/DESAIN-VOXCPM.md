# 5 sampel voice design VoxCPM2 — penumpang KRL

Engine: VoxCPM2 (OpenBMB) via Hugging Face Space openbmb/VoxCPM-Demo,
endpoint /generate, deskripsi desain dalam kurung ditempel di depan
text_input, control_instruction kosong (kalau diisi deskripsi, malah
ikut dibacakan — terverifikasi transkrip), tanpa audio referensi
(bukan kloning orang nyata). cfg 2.0, do_normalize true.

## 1. Betawi — voxcpm-01-betawi.mp3
Desain: (Pria Betawi Jakarta usia 35 tahun, suara santai ceplas-ceplos, logat Betawi kental, intonasi naik turun ekspresif, tempo sedang, nada akrab seperti ngobrol di warung kopi, sedikit serak hangat)
Kalimat: Aduh, gerah bener dah ini gerbong, AC-nya pelit amat sih! Mending gue ngopi di warung mpok aja dah!

## 2. Batak Medan — voxcpm-02-batak-medan.mp3
Desain: (Pria Batak Medan usia 40 tahun, suara lantang tegas berenergi, logat Batak Medan kental, tempo cepat bersemangat, intonasi keras tapi ramah, artikulasi jelas)
Kalimat: Bah, padat kali kereta ini, kayak ikan sarden kita semua! Tapi santai aja kau, bentar lagi sampai kita!

## 3. Sunda Bandung — voxcpm-03-sunda-bandung.mp3
Desain: (Wanita Sunda Bandung usia 28 tahun, suara lembut merdu, logat Sunda halus, intonasi melunak di akhir kalimat, tempo pelan sopan, nada ramah dan malu-malu)
Kalimat: Aduh, punten ya akang teteh, abdi mau lewat. Tas abdi nyangkut di pegangan, hampura pisan!

## 4. Madura — voxcpm-04-madura.mp3
Desain: (Pria Madura usia 38 tahun, suara keras bersemangat, logat Madura kental, tempo cepat tegas, intonasi naik tajam, nada blak-blakan dan lucu)
Kalimat: Beh, tretan! Ini kereta penuh sekali, saya berdiri dari tadi, kaki sudah pegal, tapi tetap semangat!

## 5. Jawa Solo — voxcpm-05-jawa-solo.mp3
Desain: (Wanita Jawa Solo usia 45 tahun, suara lembut kalem, logat Jawa Solo halus, tempo pelan, intonasi datar sopan, nada keibuan dan sabar)
Kalimat: Walah, ngapunten nggih, kula numpang lewat. Alon-alon mawon, sing penting slamet tekan omah.

## Aturan sistem voice KRL (disetujui pemilik 2026-12-13)
Total target: 25 logat x 2 gender = 50 voice. Setiap logat wajib ada
versi cowok dan versi cewek. Alur: orang komentar -> sistem menilai
gender dari nama/foto profil -> ambil karakter random sesuai gender
itu -> logat diambil random -> voice over memakai versi gender itu
dari logat terpilih. Teks komentar dibacakan persis bahasa Indonesia
tanpa diubah, tanpa tambahan kata daerah; yang beda hanya
logat/nada/karakter suara.

## Sampel Indonesia polos (kalimat sama semua)
Kalimat: Bang, aku baru pulang kerja, capek banget, pengen cepat
sampai rumah dan tidur.
01-05 DISETUJUI pemilik: Betawi cowok, Batak Medan cowok, Sunda Bandung
cewek, Madura cowok, Jawa Solo cewek (desain di atas).

06 Betawi cewek — indo-06-betawi-cewek.mp3
Desain: (Wanita Betawi Jakarta usia 32 tahun, suara ceria ceplas-ceplos, logat Betawi kental, intonasi naik turun ekspresif, tempo sedang cepat, nada akrab seperti ibu-ibu ngobrol di warung, hangat dan lucu)
07 Batak Medan cewek — indo-07-batak-cewek.mp3
Desain: (Wanita Batak Medan usia 35 tahun, suara lantang tegas berenergi, logat Batak Medan kental, tempo cepat bersemangat, intonasi keras tapi ramah, artikulasi jelas)
08 Sunda Bandung cowok — indo-08-sunda-cowok.mp3
Desain: (Pria Sunda Bandung usia 30 tahun, suara lembut halus, logat Sunda kental, intonasi melunak di akhir kalimat, tempo pelan sopan, nada ramah dan kalem)
09 Madura cewek — indo-09-madura-cewek.mp3
Desain: (Wanita Madura usia 34 tahun, suara keras bersemangat, logat Madura kental, tempo cepat tegas, intonasi naik tajam, nada blak-blakan dan lucu)
10 Jawa Solo cowok — indo-10-jawa-cowok.mp3
Desain: (Pria Jawa Solo usia 42 tahun, suara lembut kalem berwibawa, logat Jawa Solo halus, tempo pelan, intonasi datar sopan, nada sabar dan kebapakan)
11 Minang Padang cowok — indo-11-minang-cowok.mp3
Desain: (Pria Minang Padang usia 36 tahun, suara tegas berwibawa, logat Minang Padang kental, intonasi naik di akhir kalimat, tempo sedang, nada percaya diri seperti pedagang)
12 Bugis Makassar cewek — indo-12-bugis-cewek.mp3
Desain: (Wanita Bugis Makassar usia 30 tahun, suara tegas jelas, logat Bugis Makassar kental, intonasi tegas naik turun, tempo sedang cepat, nada berani dan ramah)
13 Bali cowok — indo-13-bali-cowok.mp3
Desain: (Pria Bali usia 34 tahun, suara lembut tenang, logat Bali kental, intonasi halus bergelombang, tempo pelan santai, nada ramah dan damai)
14 Banjar cewek — indo-14-banjar-cewek.mp3
Desain: (Wanita Banjar Kalimantan Selatan usia 32 tahun, suara lembut manis, logat Banjar kental, intonasi melunak, tempo sedang, nada ramah dan hangat)
15 Papua cowok — indo-15-papua-cowok.mp3
Desain: (Pria Papua usia 33 tahun, suara hangat bersahabat, logat Papua kental, intonasi naik ceria, tempo sedang, nada akrab dan semangat)

16-50 (selesai 2026-12-13, kalimat Indonesia polos sama):
16 Minang Padang cewek — indo-16-minang-cewek.mp3
Desain: (Wanita dewasa feminin usia 33 tahun, suara perempuan dewasa yang jelas tinggi dan lembut, pitch tinggi sekitar 220 Hz, timbre perempuan dewasa, sama sekali bukan suara laki-laki, logat Minang Padang kental, intonasi naik di akhir kalimat, tempo sedang, nada percaya diri dan ramah)
F0 terukur: 205.1 Hz, durasi 8.04 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
17 Bugis Makassar cowok — indo-17-bugis-cowok.mp3
Desain: (Pria dewasa maskulin usia 36 tahun, suara laki-laki dewasa yang jelas berat dan rendah, pitch rendah sekitar 110 Hz, timbre dada pria dewasa, sama sekali bukan suara perempuan, bukan suara anak, logat Bugis Makassar kental, intonasi tegas naik turun, tempo sedang cepat, nada berani dan ramah)
F0 terukur: 145.5 Hz, durasi 4.03 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
18 Bali cewek — indo-18-bali-cewek.mp3
Desain: (Wanita dewasa feminin usia 30 tahun, suara perempuan dewasa yang jelas tinggi dan lembut, pitch tinggi sekitar 220 Hz, timbre perempuan dewasa, sama sekali bukan suara laki-laki, logat Bali kental, intonasi halus bergelombang, tempo wajar sedang santai, nada ramah dan damai, natural seperti manusia asli dengan napas dan jeda alami, tidak robot, tidak monoton, tidak kaku, suara perempuan muda feminin sekali, jernih dan tinggi)
F0 terukur: 225.4 Hz, durasi 6.43 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
19 Banjar cowok — indo-19-banjar-cowok.mp3
Desain: (Pria dewasa maskulin usia 35 tahun, suara laki-laki dewasa yang jelas berat dan rendah, pitch rendah sekitar 110 Hz, timbre dada pria dewasa, sama sekali bukan suara perempuan, bukan suara anak, logat Banjar Kalimantan Selatan kental, intonasi melunak, tempo sedang, nada ramah dan hangat)
F0 terukur: 133.3 Hz, durasi 4.99 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
20 Papua cewek — indo-20-papua-cewek.mp3
Desain: (Wanita dewasa feminin usia 30 tahun, suara perempuan dewasa yang jelas tinggi dan lembut, pitch tinggi sekitar 220 Hz, timbre perempuan dewasa, sama sekali bukan suara laki-laki, logat Papua kental, intonasi naik ceria bersemangat, tempo sedang, nada akrab dan riang)
F0 terukur: 219.2 Hz, durasi 5.16 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
21 Suroboyoan Cowok — indo-21-suroboyoan-cowok.mp3
Desain: (Pria dewasa maskulin usia 38 tahun, suara laki-laki dewasa yang jelas berat dan rendah, pitch rendah sekitar 110 Hz, timbre dada pria dewasa, sama sekali bukan suara perempuan, bukan suara anak, logat Suroboyoan Surabaya Jawa Timur yang kental dan khas, intonasi naik tajam ekspresif khas arek Suroboyo, tempo cepat, nada blak-blakan ceplas-ceplos dan lucu, suara pria bariton dalam dan maskulin sekali)
F0 terukur: 103.2 Hz, durasi 4.2 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
22 Suroboyoan Cewek — indo-22-suroboyoan-cewek.mp3
Desain: (Wanita dewasa feminin usia 32 tahun, suara perempuan dewasa yang jelas tinggi dan lembut, pitch tinggi sekitar 220 Hz, timbre perempuan dewasa, sama sekali bukan suara laki-laki, logat Suroboyoan Surabaya Jawa Timur yang kental dan khas, intonasi naik tajam ekspresif khas arek Suroboyo, tempo cepat, nada blak-blakan ceplas-ceplos dan lucu, suara perempuan muda feminin sekali, jernih dan tinggi)
F0 terukur: 235.3 Hz, durasi 4.03 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
23 Ngapak Cowok — indo-23-ngapak-cowok.mp3
Desain: (Pria dewasa maskulin usia 40 tahun, suara laki-laki dewasa yang jelas berat dan rendah, pitch rendah sekitar 110 Hz, timbre dada pria dewasa, sama sekali bukan suara perempuan, bukan suara anak, logat Ngapak Banyumas Jawa Tengah yang sangat kental dan khas, pengucapan vokal a dibaca jelas terbuka khas ngapak, konsonan akhir kata tegas, intonasi datar membumi apa adanya khas orang Banyumas, tempo sedang, nada akrab dan lucu)
F0 terukur: 144.1 Hz, durasi 4.03 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
24 Ngapak Cewek — indo-24-ngapak-cewek.mp3
Desain: (Wanita dewasa feminin usia 34 tahun, suara perempuan dewasa yang jelas tinggi dan lembut, pitch tinggi sekitar 220 Hz, timbre perempuan dewasa, sama sekali bukan suara laki-laki, logat Ngapak Banyumas Jawa Tengah yang sangat kental dan khas, pengucapan vokal a dibaca jelas terbuka khas ngapak, konsonan akhir kata tegas, intonasi datar membumi apa adanya khas orang Banyumas, tempo sedang, nada akrab dan lucu)
F0 terukur: 188.2 Hz, durasi 6.26 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
25 Cirebon Cowok — indo-25-cirebon-cowok.mp3
Desain: (Pria dewasa maskulin usia 35 tahun, suara laki-laki dewasa yang jelas berat dan rendah, pitch rendah sekitar 110 Hz, timbre dada pria dewasa, sama sekali bukan suara perempuan, bukan suara anak, logat Cirebon kental khas pesisir, intonasi naik turun ringan, tempo sedang, nada ramah dan akrab, suara bapak-bapak dewasa berwibawa, sangat rendah dan berat, jelas laki-laki tua)
F0 terukur: 153.8 Hz, durasi 6.91 dtk (generate ulang batch 16-25, pitch gender terverifikasi)
26 Cirebon Cewek — indo-26-cirebon-cewek.mp3
Desain: (Wanita Cirebon usia 32 tahun, suara lembut ceria, logat Cirebon kental, intonasi naik turun ringan, tempo sedang, nada ramah dan hangat)
27 Banten Cowok — indo-27-banten-cowok.mp3
Desain: (Pria Banten usia 36 tahun, suara tegas mantap, logat Banten kental, intonasi tegas datar, tempo sedang, nada berwibawa dan ramah)
28 Banten Cewek — indo-28-banten-cewek.mp3
Desain: (Wanita Banten usia 33 tahun, suara lembut tegas, logat Banten kental, intonasi tegas melunak, tempo sedang, nada ramah dan hangat)
29 Aceh Cowok — indo-29-aceh-cowok.mp3
Desain: (Pria Aceh usia 38 tahun, suara tegas berwibawa, logat Aceh kental, intonasi mantap naik di akhir, tempo sedang, nada sopan dan percaya diri)
30 Aceh Cewek — indo-30-aceh-cewek.mp3
Desain: (Wanita Aceh usia 34 tahun, suara lembut tegas, logat Aceh kental, intonasi mantap melunak, tempo sedang, nada sopan dan hangat)
31 Palembang Cowok — indo-31-palembang-cowok.mp3
Desain: (Pria Palembang usia 35 tahun, suara santai akrab, logat Palembang kental, intonasi naik turun ringan, tempo sedang, nada ramah seperti ngobrol di tepian sungai)
32 Palembang Cewek — indo-32-palembang-cewek.mp3
Desain: (Wanita Palembang usia 32 tahun, suara ceria hangat, logat Palembang kental, intonasi naik turun ringan, tempo sedang, nada akrab dan riang)
33 Lampung Cowok — indo-33-lampung-cowok.mp3
Desain: (Pria Lampung usia 36 tahun, suara tegas hangat, logat Lampung kental, intonasi mantap, tempo sedang, nada ramah dan berwibawa)
34 Lampung Cewek — indo-34-lampung-cewek.mp3
Desain: (Wanita Lampung usia 33 tahun, suara lembut hangat, logat Lampung kental, intonasi melunak, tempo sedang, nada ramah dan sopan)
35 Pontianak Cowok — indo-35-pontianak-cowok.mp3
Desain: (Pria Melayu Pontianak usia 34 tahun, suara santai lembut, logat Melayu Pontianak kental, intonasi halus bergelombang, tempo sedang, nada ramah dan akrab)
36 Pontianak Cewek — indo-36-pontianak-cewek.mp3
Desain: (Wanita Melayu Pontianak usia 31 tahun, suara lembut manis, logat Melayu Pontianak kental, intonasi halus bergelombang, tempo sedang, nada ramah dan hangat)
37 Dayak Cowok — indo-37-dayak-cowok.mp3
Desain: (Pria Dayak Kalimantan usia 37 tahun, suara tenang mantap, logat Dayak kental, intonasi datar bersahaja, tempo pelan sedang, nada ramah dan bijak)
38 Dayak Cewek — indo-38-dayak-cewek.mp3
Desain: (Wanita Dayak Kalimantan usia 34 tahun, suara lembut tenang, logat Dayak kental, intonasi datar bersahaja, tempo pelan sedang, nada ramah dan hangat)
39 Manado Cowok — indo-39-manado-cowok.mp3
Desain: (Pria Manado usia 33 tahun, suara ceria bersemangat, logat Manado kental, intonasi naik riang, tempo cepat sedang, nada akrab dan lucu)
40 Manado Cewek — indo-40-manado-cewek.mp3
Desain: (Wanita Manado usia 30 tahun, suara ceria merdu, logat Manado kental, intonasi naik riang, tempo cepat sedang, nada akrab dan hangat)
41 Ambon Cowok — indo-41-ambon-cowok.mp3
Desain: (Pria Ambon usia 35 tahun, suara hangat musikal, logat Ambon kental, intonasi bergelombang ceria, tempo sedang, nada akrab dan bersahabat)
42 Ambon Cewek — indo-42-ambon-cewek.mp3
Desain: (Wanita Ambon usia 32 tahun, suara merdu hangat, logat Ambon kental, intonasi bergelombang ceria, tempo sedang, nada akrab dan riang)
43 Kupang Cowok — indo-43-kupang-cowok.mp3
Desain: (Pria Kupang NTT usia 34 tahun, suara tegas ceria, logat Kupang kental, intonasi naik bersemangat, tempo sedang cepat, nada akrab dan lucu)
44 Kupang Cewek — indo-44-kupang-cewek.mp3
Desain: (Wanita Kupang NTT usia 31 tahun, suara ceria tegas, logat Kupang kental, intonasi naik bersemangat, tempo sedang cepat, nada akrab dan hangat)
45 Sasak Cowok — indo-45-sasak-cowok.mp3
Desain: (Pria Sasak Lombok usia 35 tahun, suara lembut mantap, logat Sasak Lombok kental, intonasi halus datar, tempo sedang, nada ramah dan sopan)
46 Sasak Cewek — indo-46-sasak-cewek.mp3
Desain: (Wanita Sasak Lombok usia 32 tahun, suara lembut manis, logat Sasak Lombok kental, intonasi halus melunak, tempo sedang, nada ramah dan hangat)
47 Gorontalo Cowok — indo-47-gorontalo-cowok.mp3
Desain: (Pria Gorontalo usia 36 tahun, suara tegas hangat, logat Gorontalo kental, intonasi mantap naik turun, tempo sedang, nada ramah dan berwibawa)
48 Gorontalo Cewek — indo-48-gorontalo-cewek.mp3
Desain: (Wanita Gorontalo usia 33 tahun, suara lembut tegas, logat Gorontalo kental, intonasi melunak naik turun, tempo sedang, nada ramah dan hangat)
49 Jambi Cowok — indo-49-jambi-cowok.mp3
Desain: (Pria Jambi usia 35 tahun, suara santai hangat, logat Jambi kental, intonasi halus bergelombang, tempo sedang, nada akrab dan ramah)
50 Jambi Cewek — indo-50-jambi-cewek.mp3
Desain: (Wanita Jambi usia 32 tahun, suara lembut ceria, logat Jambi kental, intonasi halus bergelombang, tempo sedang, nada akrab dan hangat)

Status: 16-25 digenerate ulang 2026-12-13 dengan verifikasi pitch
gender (cowok 90-160 Hz, cewek 180-260 Hz), menunggu validasi
pemilik. 26-50 BELUM digenerate ulang, jangan dipakai sebelum batch
berikutnya disetujui.
