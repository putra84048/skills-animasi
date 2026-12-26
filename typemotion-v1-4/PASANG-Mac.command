#!/bin/bash
# Pasang TypeMotion di Mac. Klik dua kali file ini (kalau diblokir: lihat MULAI DI SINI.html, bagian Mac).
cd "$(dirname "$0")" || exit 1
DEST="$HOME/.claude/skills"

echo
echo "  =============================================="
echo "    TypeMotion  -  Kamu ketik, dia bergerak."
echo "  =============================================="
echo

if [ ! -f "skills/typemotion/SKILL.md" ]; then
  echo "  [ PERHATIAN ] Folder skills tidak ditemukan. Extract dulu ZIP-nya, lalu jalankan file ini dari folder hasil extract."
  read -r -p "  Tekan Enter untuk menutup..." _
  exit 1
fi

echo "  [1/2] Memeriksa Node.js dan ffmpeg ..."
NEED=""
if command -v node >/dev/null 2>&1 && [ "$(node -v | sed 's/^v//; s/\..*//')" -ge 18 ]; then
  echo "        Node.js  : sudah ada"
else
  echo "        Node.js  : BELUM ADA (atau versinya terlalu lama)"; NEED="$NEED node"
fi
if command -v ffmpeg >/dev/null 2>&1; then
  echo "        ffmpeg   : sudah ada"
else
  echo "        ffmpeg   : BELUM ADA"; NEED="$NEED ffmpeg"
fi

if [ -n "$NEED" ]; then
  if command -v brew >/dev/null 2>&1; then
    read -r -p "        Pasang yang belum ada sekarang lewat Homebrew? (y/n) " ans
    if [ "$ans" = "y" ] || [ "$ans" = "Y" ]; then
      # shellcheck disable=SC2086
      brew install $NEED
    fi
  else
    echo
    echo "        Homebrew belum ada. Pasang manual, gratis:"
    echo "          - Node.js : https://nodejs.org  (pilih tombol LTS)"
    echo "          - ffmpeg  : buka Claude Code lalu ketik \"tolong pasang ffmpeg di Mac-ku\""
    echo "        Skill tetap dipasang sekarang."
  fi
fi

echo
echo "  [2/2] Memasang skill ke $DEST ..."
mkdir -p "$DEST"
COUNT=0
for d in skills/*/; do
  name="$(basename "$d")"
  rm -rf "${DEST:?}/$name"
  cp -R "$d" "$DEST/$name" && COUNT=$((COUNT + 1))
done

echo
echo "  =============================================="
echo "    Selesai. $COUNT skill TypeMotion terpasang."
echo "  =============================================="
echo
echo "  Langkah berikutnya:"
echo "  - Tutup lalu buka lagi aplikasi Claude."
echo "  - Buka tab Code, pilih folder kosong, lalu ketik misalnya:"
echo "      Pakai TypeMotion gaya Kartun Datar 2D. Bikin video 20 detik:"
echo "      kucing kantor mencuri bekal makan siang."
echo
echo "  Panduan lengkap: buka \"MULAI DI SINI.html\""
echo
read -r -p "  Tekan Enter untuk menutup..." _
