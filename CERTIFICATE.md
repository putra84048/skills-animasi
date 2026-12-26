# 📜 Sertifikat Backup

Sertifikat integritas untuk arsip **Skills Animasi**.

| Field | Value |
|---|---|
| Nama arsip | `SKILLS-ANIMASI.zip` |
| Ukuran arsip | 1.119.539.941 bytes (1,04 GiB) |
| SHA-256 arsip | `f5271a200a4788fa2559a42d705bdc9fb40492d98f81cf4b41cf8142f210da66` |
| Jumlah skill (`SKILL.md`) | 241 |
| Folder top-level | 114 |
| Total file (unpacked) | 15.168 |
| Ukuran unpacked | 1.434.498.661 bytes |
| Tanggal backup | 2026-12-17 (isi arsip), 2026-12-26 (repo) |
| Sumber | Backup skills animasi (241 skills) |
| Status | ✅ Verified |

## Verifikasi

Cek isi arsip:
```bash
sha256sum SKILLS-ANIMASI.zip
# f5271a200a4788fa2559a42d705bdc9fb40492d98f81cf4b41cf8142f210da66
```

Cek file repo:
```bash
sha256sum -c MANIFEST.sha256
```

Hitung ulang skill:
```bash
find . -name SKILL.md | wc -l   # 241
```

## Catatan
- Semua 241 `SKILL.md` sudah ter-include.
- File >90MB tidak ada (maksimum ~36MB — aman untuk GitHub).
- Lisensi tiap skill mengikuti `LICENSE.md` masing-masing folder.
