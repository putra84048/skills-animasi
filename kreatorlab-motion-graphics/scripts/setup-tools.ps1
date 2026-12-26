# Kreatorlab setup-tools (Windows). Installs only the tools that are MISSING on this computer, without admin rights
# and without winget, then prints how to use them. The agent runs it; the buyer never types it.
# Same script in every Kreatorlab skill (macOS/Linux twin: setup-tools.sh). Works in Windows PowerShell 5.1 and 7.
#
#   powershell -NoProfile -ExecutionPolicy Bypass -File <skill-dir>\scripts\setup-tools.ps1 node=22.18 python ffmpeg whisper
#   powershell -NoProfile -ExecutionPolicy Bypass -File <skill-dir>\scripts\setup-tools.ps1 --check node=22.18 python ffmpeg
#
# Tools come from conda-forge through micromamba (one self-contained .exe) into %USERPROFILE%\.kreatorlab\env.
# Nothing outside %USERPROFILE%\.kreatorlab is touched except the user PATH (new terminals find the tools).
#
# Last line printed, and exit code:
#   KREATORLAB TOOLS READY                      0   all requested tools work. If a "PATH PREFIX" line was printed,
#                                                start EVERY later command of this session with it.
#   KREATORLAB TOOLS MISSING: <list>            1   (--check only)
#   KREATORLAB TOOLS FAILED: <reason>           3   tell the buyer the reason in one plain sentence
#   KREATORLAB TOOLS NEED NETWORK PERMISSION    11  agent sandbox without internet: re-run ONCE with network permission
#                                                and KREATORLAB_ESCALATED=1 (Codex: escalated permissions,
#                                                Antigravity: BypassSandbox, Claude Code: let the user approve)
# Env: KREATORLAB_HOME (default %USERPROFILE%\.kreatorlab), KREATORLAB_FORCE="python,ffmpeg" (treat as missing; for tests).

$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'   # Invoke-WebRequest is 10x slower with the progress bar
try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}

function Say($m) { Write-Output "[setup] $m" }
function Finish($line, $code) { Write-Output $line; exit $code }

$Check = $false; $Want = @(); $NodeMin = ''
foreach ($a in $args) {
  if ($a -eq '--check') { $Check = $true }
  elseif ($a -like 'node=*') { $NodeMin = $a.Substring(5); $Want += 'node' }
  elseif ($a -eq 'node') { $NodeMin = '20'; $Want += 'node' }
  elseif (@('python', 'ffmpeg', 'whisper') -contains $a) { $Want += $a }
  else { Write-Output "unknown argument: $a"; Finish 'KREATORLAB TOOLS FAILED: bad arguments' 3 }
}
if ($Want.Count -eq 0) { $Want = @('node', 'python', 'ffmpeg'); $NodeMin = '20' }
$Force = ',' + $env:KREATORLAB_FORCE + ','
function Forced($t) { return $Force -like "*,$t,*" }

# ---------------------------------------------------------------- where our own tools live
# v2.0.0 (VOYNANN -> Kreatorlab): reuse the tools + models a buyer already has in .voynann instead of downloading them again.
if (-not $env:KREATORLAB_HOME) {
  $pairs = @(@((Join-Path $env:USERPROFILE '.kreatorlab'), (Join-Path $env:USERPROFILE '.voynann')),
             @((Join-Path $env:USERPROFILE '.cache\kreatorlab-models'), (Join-Path $env:USERPROFILE '.cache\voynann-models')))
  foreach ($p in $pairs) { if (-not (Test-Path $p[0]) -and (Test-Path $p[1])) { try { New-Item -ItemType Junction -Path $p[0] -Target $p[1] -ErrorAction Stop | Out-Null } catch {} } }
}
$VH = $env:KREATORLAB_HOME
if (-not $VH) { $VH = Join-Path $env:USERPROFILE '.kreatorlab' }
try { New-Item -ItemType Directory -Force -Path $VH -ErrorAction Stop | Out-Null; [IO.File]::WriteAllText((Join-Path $VH '.w'), ''); Remove-Item (Join-Path $VH '.w') }
catch {
  $VH = Join-Path (Get-Location).Path '.kreatorlab'   # agent sandboxes often allow writes only inside the workspace
  try { New-Item -ItemType Directory -Force -Path $VH -ErrorAction Stop | Out-Null; Say "home folder is read-only here; using $VH" }
  catch { Finish "KREATORLAB TOOLS FAILED: cannot write to $env:USERPROFILE\.kreatorlab or $VH" 3 }
}
$EnvDir = Join-Path $VH 'env'
$MM = Join-Path $VH 'bin\micromamba.exe'
function EnvDirs {
  $d = @($EnvDir, "$EnvDir\Library\mingw-w64\bin", "$EnvDir\Library\usr\bin", "$EnvDir\Library\bin", "$EnvDir\Scripts", "$EnvDir\bin")
  return @($d | Where-Object { Test-Path $_ })
}
function UseEnv { if (Test-Path "$EnvDir\conda-meta") { $env:Path = ((EnvDirs) -join ';') + ';' + $env:Path } }
UseEnv   # tools installed by an earlier run count as present

# ---------------------------------------------------------------- detection
function Out-Of($exe, [string[]]$argv) { try { return ((& $exe @argv 2>&1) | Out-String).Trim() } catch { return '' } }
function VerGe($have, $need) {
  $h = ($have -replace '[^0-9.]', '').Split('.') + @('0', '0', '0'); $n = ($need -replace '[^0-9.]', '').Split('.') + @('0', '0', '0')
  for ($i = 0; $i -lt 3; $i++) { $x = [int]('0' + $h[$i]); $y = [int]('0' + $n[$i]); if ($x -gt $y) { return $true }; if ($x -lt $y) { return $false } }
  return $true
}
function HasNode {
  if (Forced 'node') { return $false }
  if (-not (Get-Command node -ErrorAction SilentlyContinue) -or -not (Get-Command npm -ErrorAction SilentlyContinue)) { return $false }
  $v = Out-Of 'node' @('-v'); if (-not $v) { return $false }
  return (VerGe $v $NodeMin)
}
$script:PyCmd = $null
function HasPython {
  if (Forced 'python') { return $false }
  foreach ($cand in @('python3', 'python', 'py -3')) {
    $c = $cand.Split(' ')
    $g = Get-Command $c[0] -ErrorAction SilentlyContinue
    if (-not $g) { continue }
    if ($g.Source -like '*\WindowsApps\*') { continue }   # Microsoft Store stub, not a real Python
    $pre = @(); if ($c.Count -gt 1) { $pre = @($c[1]) }
    $ok = Out-Of $c[0] ($pre + @('-c', 'import sys; print(sys.version_info >= (3, 9))'))
    if ($ok -like '*True*') { $script:PyCmd = $cand; return $true }
  }
  return $false
}
function HasFfmpeg {
  if (Forced 'ffmpeg') { return $false }
  return [bool]((Get-Command ffmpeg -ErrorAction SilentlyContinue) -and (Get-Command ffprobe -ErrorAction SilentlyContinue))
}
function HasWhisper {
  if (Forced 'whisper') { return $false }
  return [bool](Get-Command whisper-cli -ErrorAction SilentlyContinue)
}

$Missing = @(); $Pkgs = @()
foreach ($w in $Want) {
  switch ($w) {
    'node'    { if (HasNode)    { Say "node $(Out-Of 'node' @('-v')) OK" } else { $Missing += 'node'; $Pkgs += 'nodejs>=22.18,<23' } }
    'python'  { if (HasPython)  { Say "python OK ($script:PyCmd)" }       else { $Missing += 'python'; $Pkgs += @('python=3.12', 'pip') } }
    'ffmpeg'  { if (HasFfmpeg)  { Say 'ffmpeg + ffprobe OK' }              else { $Missing += 'ffmpeg'; $Pkgs += 'ffmpeg' } }
    'whisper' { if (HasWhisper) { Say 'whisper-cli OK' }                   else { $Missing += 'whisper'; $Pkgs += 'whisper.cpp' } }
  }
}

function PrefixLine {
  if (Test-Path "$EnvDir\conda-meta") {
    $d = (EnvDirs) -join ';'
    Write-Output "PATH PREFIX (PowerShell): `$env:Path = `"$d;`" + `$env:Path; "
    Write-Output "PATH PREFIX (cmd): set `"PATH=$d;%PATH%`" && "
  }
}

if ($Missing.Count -eq 0) { PrefixLine; Finish 'KREATORLAB TOOLS READY' 0 }
if ($Check) { Finish "KREATORLAB TOOLS MISSING: $($Missing -join ' ')" 1 }
Say "missing: $($Missing -join ' ') -> installing into $EnvDir (one time, no admin needed)"

# ---------------------------------------------------------------- network helpers
$Log = Join-Path $VH 'setup.log'; Set-Content -Path $Log -Value '' -Encoding UTF8
function NeedNetwork($why) {
  if ($env:KREATORLAB_ESCALATED -eq '1') { Finish "KREATORLAB TOOLS FAILED: download failed even with network permission ($why). Check the internet connection / VPN / proxy." 3 }
  Write-Output ''
  Write-Output "AGENT ACTION: the download failed ($why). Coding agents (Codex in the ChatGPT app, Gemini / Antigravity, Cursor,"
  Write-Output 'Claude Code) often run commands in a sandbox without internet and with writes limited to the workspace.'
  Write-Output "Re-run this exact command ONCE with network + full file permission through your tool's approval flow"
  Write-Output '(Codex: request escalated permissions; Antigravity: BypassSandbox; Claude Code: let the user approve), with'
  Write-Output 'KREATORLAB_ESCALATED=1 in its environment. Tell the buyer in one sentence that the video tools are downloaded once.'
  Finish 'KREATORLAB TOOLS NEED NETWORK PERMISSION' 11
}
function Fetch($url, $dest) {
  try { Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $dest -TimeoutSec 600 -ErrorAction Stop }
  catch {
    Add-Content -Path $Log -Value $_.Exception.Message -Encoding UTF8
    $m = $_.Exception.Message
    if ($m -match '404|Not Found') { Finish "KREATORLAB TOOLS FAILED: $url not found" 3 }
    NeedNetwork "download of $url failed: $m"
  }
}

# ---------------------------------------------------------------- micromamba
if (-not (Test-Path $MM)) {
  New-Item -ItemType Directory -Force -Path (Split-Path $MM) | Out-Null
  # win-64 build; Windows on ARM runs it through the built-in x64 emulation (conda-forge has few win-arm64 packages)
  $base = 'https://github.com/mamba-org/micromamba-releases/releases/latest/download/micromamba-win-64'
  Say 'downloading micromamba (~15 MB) ...'
  Fetch $base "$MM.part"; Fetch "$base.sha256" "$MM.sha256"
  $want = ((Get-Content "$MM.sha256" -Raw) -replace '\s', '').Substring(0, 64).ToLower()
  $got = (Get-FileHash -Algorithm SHA256 "$MM.part").Hash.ToLower()
  if ($want -ne $got) { Remove-Item "$MM.part" -Force; Finish 'KREATORLAB TOOLS FAILED: micromamba checksum mismatch' 3 }
  Move-Item -Force "$MM.part" $MM; Remove-Item "$MM.sha256" -Force
}

# ---------------------------------------------------------------- install the missing packages
$action = 'create'; if (Test-Path "$EnvDir\conda-meta") { $action = 'install' }
Say "micromamba $action $($Pkgs -join ' ') (first time ~2-5 min) ..."
& $MM $action -y -q --no-rc -r "$VH\mamba" -p $EnvDir -c conda-forge --override-channels @Pkgs 2>&1 | Out-File -FilePath $Log -Append -Encoding UTF8
if ($LASTEXITCODE -ne 0) {
  $tail = ((Get-Content $Log -Tail 3) -join ' ')
  if ($tail -match 'resolve|connect|timed out|timeout|unreachable|SSL|certificate|proxy|curl error|network|denied') { NeedNetwork 'conda-forge download failed' }
  if ($tail.Length -gt 300) { $tail = $tail.Substring(0, 300) }
  Finish "KREATORLAB TOOLS FAILED: micromamba $action failed: $tail" 3
}
& $MM clean -y -q --no-rc -r "$VH\mamba" --all *> $null   # drop the download cache (~half the size)

# the skills call python3 in places: give the env's Python that name too (same folder, so it finds its DLLs)
if ((Test-Path "$EnvDir\python.exe") -and -not (Test-Path "$EnvDir\python3.exe")) { Copy-Item "$EnvDir\python.exe" "$EnvDir\python3.exe" }
UseEnv

# ---------------------------------------------------------------- verify
$Force = ',,'; $Failed = @()
foreach ($w in $Missing) {
  $ok = switch ($w) { 'node' { HasNode } 'python' { HasPython } 'ffmpeg' { HasFfmpeg } 'whisper' { HasWhisper } }
  if (-not $ok) { $Failed += $w } else { Say "installed $w" }
}
if ($Failed.Count -gt 0) { Finish "KREATORLAB TOOLS FAILED: still not working after install: $($Failed -join ' ') (see $Log)" 3 }

# ---------------------------------------------------------------- new terminals find the tools too (user PATH, no admin)
if ($VH.StartsWith($env:USERPROFILE) -and $env:KREATORLAB_NO_PROFILE -ne '1') {
  $user = [Environment]::GetEnvironmentVariable('Path', 'User'); if (-not $user) { $user = '' }
  $parts = @($user.Split(';') | Where-Object { $_ })
  $add = @(EnvDirs | Where-Object { $parts -notcontains $_ })
  if ($add.Count -gt 0) {
    [Environment]::SetEnvironmentVariable('Path', (($add + $parts) -join ';'), 'User')
    Say 'added the tools to the user PATH (new terminals find them; this session uses the PATH PREFIX below)'
  }
}

PrefixLine
Finish 'KREATORLAB TOOLS READY' 0
