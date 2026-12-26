@echo off
setlocal EnableDelayedExpansion
title Pasang TypeMotion
cd /d "%~dp0"

echo.
echo   ==============================================
echo     TypeMotion  -  Kamu ketik, dia bergerak.
echo   ==============================================
echo.

if not exist "%~dp0skills\typemotion\SKILL.md" (
  echo   [ PERHATIAN ] Folder "skills" tidak ditemukan.
  echo       Kamu mungkin menjalankan file ini dari dalam ZIP.
  echo       Klik kanan file ZIP, pilih "Extract All", lalu jalankan
  echo       PASANG-Windows.bat dari folder hasil extract.
  echo.
  pause
  exit /b 1
)

rem ---------- 1. Cek Node.js dan ffmpeg ----------
echo   [1/2] Memeriksa Node.js dan ffmpeg ...
set NEEDNODE=0
set NEEDFF=0
where node >nul 2>nul
if errorlevel 1 (
  set NEEDNODE=1
) else (
  for /f "tokens=1 delims=v." %%a in ('node -v') do set NODEMAJOR=%%a
  if !NODEMAJOR! LSS 18 set NEEDNODE=1
)
where ffmpeg >nul 2>nul
if errorlevel 1 set NEEDFF=1

if "%NEEDNODE%"=="0" echo         Node.js  : sudah ada
if "%NEEDNODE%"=="1" echo         Node.js  : BELUM ADA (atau versinya terlalu lama)
if "%NEEDFF%"=="0"   echo         ffmpeg   : sudah ada
if "%NEEDFF%"=="1"   echo         ffmpeg   : BELUM ADA

set INSTALLED=0
if "%NEEDNODE%%NEEDFF%"=="00" goto copyskills

where winget >nul 2>nul
if errorlevel 1 goto nowinget

echo.
choice /c YN /m "        Pasang yang belum ada sekarang (gratis, butuh internet)"
if errorlevel 2 goto manual

if "%NEEDNODE%"=="1" (
  echo.
  echo         Memasang Node.js ...
  winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
  set INSTALLED=1
)
if "%NEEDFF%"=="1" (
  echo.
  echo         Memasang ffmpeg ...
  winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
  set INSTALLED=1
)
goto copyskills

:nowinget
echo.
echo   [ PERHATIAN ] Pemasang otomatis Windows (winget) tidak tersedia di komputer ini.
:manual
echo.
echo       Pasang manual, gratis:
if "%NEEDNODE%"=="1" echo         - Node.js : https://nodejs.org  (pilih tombol LTS)
if "%NEEDFF%"=="1"   echo         - ffmpeg  : buka Claude Code lalu ketik "tolong pasang ffmpeg di komputerku"
echo       Skill tetap dipasang sekarang.

rem ---------- 2. Salin skill ----------
:copyskills
echo.
echo   [2/2] Memasang skill ke %USERPROFILE%\.claude\skills ...
if not exist "%USERPROFILE%\.claude\skills" mkdir "%USERPROFILE%\.claude\skills"
set COUNT=0
for /d %%S in ("%~dp0skills\*") do (
  robocopy "%%S" "%USERPROFILE%\.claude\skills\%%~nxS" /MIR /NFL /NDL /NJH /NJS /NP >nul
  if errorlevel 8 (
    echo         GAGAL: %%~nxS
  ) else (
    set /a COUNT+=1
  )
)

echo.
echo   ==============================================
echo     Selesai. !COUNT! skill TypeMotion terpasang.
echo   ==============================================
echo.
echo   Langkah berikutnya:
if "%INSTALLED%"=="1" echo   - Restart komputer sekali, supaya Node.js dan ffmpeg terbaca.
echo   - Tutup lalu buka lagi aplikasi Claude.
echo   - Buka tab Code, pilih folder kosong, lalu ketik misalnya:
echo       Pakai TypeMotion gaya Kartun Datar 2D. Bikin video 20 detik:
echo       kucing kantor mencuri bekal makan siang.
echo.
echo   Panduan lengkap: buka "MULAI DI SINI.html"
echo.
pause
