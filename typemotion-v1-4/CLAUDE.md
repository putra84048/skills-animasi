# Paket TypeMotion

Folder ini adalah paket TypeMotion hasil unduhan: skill gaya video animasi vertikal (gaya unggulan + gaya bonus), satu skill pemandu (`skills/typemotion`), dan skill 3D Toon (`skills/toon-3d-reels`, panduannya di folder `3D Toon`).

Kalau pengguna minta dipasangkan ("pasang TypeMotion", "install skill ini", atau installer gagal):
1. Salin setiap folder di `skills/` ke folder skill pribadi Claude Code: `~/.claude/skills/<nama-folder>`. Di Windows letaknya `%USERPROFILE%\.claude\skills\`. Folder dengan nama yang sama ditimpa; folder skill lain jangan disentuh.
2. Periksa Node.js 18+ (`node -v`) dan ffmpeg (`ffmpeg -version`). Kalau belum ada, tawarkan memasangnya dan tunggu persetujuan pengguna: Windows lewat `winget install -e --id OpenJS.NodeJS.LTS` dan `winget install -e --id Gyan.FFmpeg`, Mac lewat `brew install node ffmpeg`.
3. Laporkan berapa skill yang terpasang, lalu minta pengguna menutup dan membuka lagi aplikasi Claude. Sesudah itu mereka membuat video dari folder kosong lain, bukan dari folder paket ini.

Jangan membuat video di dalam folder paket ini.
