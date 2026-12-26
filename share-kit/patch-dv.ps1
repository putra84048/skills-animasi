# patch-dv.ps1 - unlock the Dukun.Viral (PC) license gate on this machine.
#
# Usage:
#   powershell -NoProfile -ExecutionPolicy Bypass -File patch-dv.ps1
#   powershell -NoProfile -ExecutionPolicy Bypass -File patch-dv.ps1 -AppDir "C:\path\to\Dukun.Viral"
#   powershell -NoProfile -ExecutionPolicy Bypass -File patch-dv.ps1 -Restore
#
# What it does:
#   1) locate the install folder (registry -> %LOCALAPPDATA%\Programs\Dukun.Viral -> -AppDir)
#   2) patch one line inside resources\app.asar (devBypass no longer requires non-packaged mode)
#   3) write LISENSI_PENGEMBANG=1 into %APPDATA%\Dukun.Viral\data\.env without touching existing keys
# The patch is byte-for-byte in place, so app.asar keeps its exact size: no repack, no asar-integrity break.

param(
  [string]$AppDir = "",
  [switch]$Restore
)

$ErrorActionPreference = "Stop"
$OLD = 'const devBypass = () => !process.env.SCV_PACKAGED && loadConfig().LISENSI_PENGEMBANG === "1";'
$NEW = 'const devBypass = () => loadConfig().LISENSI_PENGEMBANG === "1";'
$ENC = [System.Text.Encoding]::GetEncoding(28591)

function Find-AppDir {
  param([string]$Hint)
  if ($Hint) {
    $p = Join-Path $Hint "resources\app.asar"
    if (Test-Path $p) { return (Resolve-Path $Hint).Path }
  }
  $keys = @(
    "HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*",
    "HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*",
    "HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*"
  )
  foreach ($k in $keys) {
    $hit = Get-ItemProperty $k -ErrorAction SilentlyContinue |
      Where-Object { $_.DisplayName -match 'Dukun\.?Viral' -and $_.UninstallString } |
      ForEach-Object {
        $u = $_.UninstallString -replace '^"', '' -replace '".*$', ''
        if ($u -and (Test-Path $u)) { Split-Path -Parent $u }
      } | Where-Object { $_ -and (Test-Path (Join-Path $_ "resources\app.asar")) } | Select-Object -First 1
    if ($hit) { return (Resolve-Path $hit).Path }
  }
  foreach ($c in @("$env:LOCALAPPDATA\Programs\Dukun.Viral", "$env:ProgramFiles\Dukun.Viral", "${env:ProgramFiles(x86)}\Dukun.Viral")) {
    if (Test-Path (Join-Path $c "resources\app.asar")) { return (Resolve-Path $c).Path }
  }
  return $null
}

$dir = Find-AppDir -Hint $AppDir
if (-not $dir) {
  Write-Host "Dukun.Viral install folder not found. Install DukunViral-Setup.exe first, or pass -AppDir." -ForegroundColor Red
  exit 1
}
$asar = Join-Path $dir "resources\app.asar"
$bak = Join-Path $dir "resources\app.asar.bak"
Write-Host ("App folder : " + $dir)
Write-Host ("app.asar   : " + $asar + "  (" + [math]::Round((Get-Item $asar).Length / 1MB, 1) + " MB)")

if ($Restore) {
  if (-not (Test-Path $bak)) { Write-Host "No app.asar.bak backup present." -ForegroundColor Red; exit 1 }
  Copy-Item $bak $asar -Force
  Write-Host "app.asar restored from backup." -ForegroundColor Yellow
  exit 0
}

$bytes = [System.IO.File]::ReadAllBytes($asar)
$txt = $ENC.GetString($bytes)

if ($txt.IndexOf($OLD) -lt 0) {
  if ($txt.IndexOf($NEW) -ge 0) {
    Write-Host "app.asar is already patched - nothing to change." -ForegroundColor Green
  } else {
    Write-Host "Signature not found (different build?). Manual patch required." -ForegroundColor Red
    exit 2
  }
} else {
  $i = $txt.IndexOf($OLD)
  $pad = ' ' * ($OLD.Length - $NEW.Length)
  $rep = $ENC.GetBytes($NEW + $pad)
  if (-not (Test-Path $bak)) { Copy-Item $asar $bak -Force; Write-Host "Backup written: app.asar.bak" }
  [Array]::Copy($rep, 0, $bytes, $i, $rep.Length)
  [System.IO.File]::WriteAllBytes($asar, $bytes)
  Write-Host ("app.asar patched at offset " + $i + " (size unchanged).") -ForegroundColor Green
}

$data = Join-Path $env:APPDATA "Dukun.Viral\data"
New-Item -ItemType Directory -Force -Path $data | Out-Null
$envFile = Join-Path $data ".env"
$lines = @()
if (Test-Path $envFile) { $lines = @(Get-Content $envFile) }
$have = $false
$lines = @($lines | ForEach-Object {
  if ($_ -match '^\s*LISENSI_PENGEMBANG\s*=') { $have = $true; 'LISENSI_PENGEMBANG=1' } else { $_ }
})
if (-not $have) { $lines = @($lines) + 'LISENSI_PENGEMBANG=1' }
Set-Content -Path $envFile -Value $lines -Encoding ASCII
Write-Host ("env file   : " + $envFile) -ForegroundColor Green
Write-Host ""
Write-Host "Done. Start Dukun.Viral - the license-code screen is skipped." -ForegroundColor Cyan
Write-Host "Note: Suara Kreator (K-01) stays locked (its AES key only comes from the license server)."
