# Waktu render & versi terkunci — Kreatorlab Motion 3D

Buka dengan `muse.read` saat user bertanya estimasi waktu, kualitas render (standar/hemat/maksimal), atau debugging versi pustaka.

## Versi teknis per proyek (dikunci, user tidak perlu mengurus)

Remotion 4.0.539, three.js 0.186.1, React 19.2.3, @react-three/fiber 9.8.2, TypeScript 5.9.3, dan Chrome Headless Shell untuk merender.

## Perkiraan waktu (Mac Apple Silicon)

| Tahap | Waktu |
|---|---|
| Persiapan proyek pertama | 2–15 menit (tergantung internet) |
| Gaya dengan sutradara sendiri, dari VO sampai final | ±10–45 menit kerja Claude (CHARACTER FLOW ±5–15 menit untuk VO 30–40 detik; CINÉSTORY ±20–45 menit untuk VO ±1 menit; lebih lama kalau tempat atau benda baru harus dibuat dulu) |
| Gaya klasik: membangun adegan baru | puluhan menit sampai sekitar 1 jam, termasuk perbaikan |
| Render preview 30 detik | ±20 detik |
| Render final 30 detik | ±1–3 menit di Mac kelas Pro; ±5–10 menit di MacBook Air (kualitas standar) |
| Render final 110 detik | ±4–10 menit di Mac kelas Pro; lebih lama di laptop ringan |

## Kualitas & kecepatan render

Sebelum render final, Claude merender 1 detik dulu lalu memberi tahu perkiraan waktunya ("Render sekitar 8 menit").

- **Kualitas standar** (otomatis): 1080×1920, 60 fps, tepi gambar dihaluskan. Di layar HP hasilnya praktis sama dengan kualitas maksimal, tapi sekitar 2× lebih cepat.
- **Mode hemat** (otomatis di laptop ringan, misalnya RAM 8 GB, atau kalau perkiraan lebih dari ±20 menit): efek bayangan halus dan blur kedalaman dimatikan supaya cepat selesai. Ukuran dan fps tetap sama.
- **Kualitas maksimal**: bilang "pakai kualitas maksimal". Gambarnya digambar lebih besar lalu diperkecil, sedikit lebih halus di tepi kalau di-zoom, tapi sekitar 2× lebih lama. Paling cocok untuk Mac kelas Pro/Max.

Komputer yang lebih lemah akan lebih lambat. Render final yang terhenti bisa dilanjutkan; bagian yang sudah selesai dipakai ulang.

## Copot alat

Hapus folder `.kreatorlab` di folder pengguna (di Mac/Linux juga baris bertanda `# Kreatorlab tools` di `~/.zshenv`).
