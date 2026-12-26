#!/usr/bin/env bash
# Kreatorlab setup-tools (macOS / Linux). Installs only the tools that are MISSING on this computer, without admin
# rights, without a password and without Homebrew, then prints how to use them. The agent runs it; the buyer never
# types it. Same script in every Kreatorlab skill (Windows twin: setup-tools.ps1).
#
#   bash <skill-dir>/scripts/setup-tools.sh node=22.18 python ffmpeg whisper   # install what is missing
#   bash <skill-dir>/scripts/setup-tools.sh --check node=22.18 python ffmpeg   # report only, change nothing
#
# Tools come from conda-forge through micromamba (one self-contained program) into ~/.kreatorlab/env, so nothing
# outside ~/.kreatorlab is touched except one line that adds ~/.kreatorlab/env/bin to PATH for new terminals
# (~/.zshenv, plus ~/.bashrc / ~/.bash_profile / ~/.profile when they exist; skip with KREATORLAB_NO_PROFILE=1).
#
# Last line printed, and exit code:
#   KREATORLAB TOOLS READY                      0   all requested tools work. If a "PATH PREFIX:" line was printed,
#                                                start EVERY later shell command of this session with it.
#   KREATORLAB TOOLS MISSING: <list>            1   (--check only)
#   KREATORLAB TOOLS FAILED: <reason>           3   tell the buyer the reason in one plain sentence
#   KREATORLAB TOOLS NEED NETWORK PERMISSION    11  agent sandbox without internet: re-run ONCE with network permission
#                                                and KREATORLAB_ESCALATED=1 (Codex: escalated permissions,
#                                                Antigravity: BypassSandbox, Claude Code: let the user approve)
# Env: KREATORLAB_HOME (default ~/.kreatorlab), KREATORLAB_FORCE="python,ffmpeg" (treat as missing; for tests).
set -u

CHECK=0; WANT=(); NODE_MIN=""
for a in "$@"; do
  case "$a" in
    --check) CHECK=1 ;;
    node=*) NODE_MIN="${a#node=}"; WANT+=(node) ;;
    node) NODE_MIN="20"; WANT+=(node) ;;
    python|ffmpeg|whisper) WANT+=("$a") ;;
    *) echo "unknown argument: $a"; echo "KREATORLAB TOOLS FAILED: bad arguments"; exit 3 ;;
  esac
done
[ ${#WANT[@]} -eq 0 ] && WANT=(node python ffmpeg) && NODE_MIN="20"

say() { echo "[setup] $*"; }
forced() { case ",${KREATORLAB_FORCE:-}," in *",$1,"*) return 0 ;; esac; return 1; }
wants() { local w; for w in "${WANT[@]}"; do [ "$w" = "$1" ] && return 0; done; return 1; }

# ---------------------------------------------------------------- where our own tools live
# v2.0.0 (VOYNANN -> Kreatorlab): reuse the tools + models a buyer already has in ~/.voynann instead of downloading them again.
if [ -z "${KREATORLAB_HOME:-}" ]; then
  [ -e "$HOME/.kreatorlab" ] || [ ! -d "$HOME/.voynann" ] || ln -s "$HOME/.voynann" "$HOME/.kreatorlab" 2>/dev/null || true
  [ -e "$HOME/.cache/kreatorlab-models" ] || [ ! -d "$HOME/.cache/voynann-models" ] || ln -s "$HOME/.cache/voynann-models" "$HOME/.cache/kreatorlab-models" 2>/dev/null || true
fi
VH="${KREATORLAB_HOME:-$HOME/.kreatorlab}"
if ! mkdir -p "$VH" 2>/dev/null || ! touch "$VH/.w" 2>/dev/null; then
  # agent sandboxes often allow writes only inside the workspace
  VH="$PWD/.kreatorlab"; mkdir -p "$VH" 2>/dev/null || { echo "KREATORLAB TOOLS FAILED: cannot write to $HOME/.kreatorlab or $VH"; exit 3; }
  say "home folder is read-only here; using $VH"
fi
rm -f "$VH/.w" 2>/dev/null
ENV="$VH/env"; MM="$VH/bin/micromamba"
[ -d "$ENV/bin" ] && export PATH="$ENV/bin:$PATH"   # tools installed by an earlier run count as present

# ---------------------------------------------------------------- detection
ver_ge() { # ver_ge 22.20.1 22.18 -> true
  local IFS=.; local a=($1) b=($2) i
  for i in 0 1 2; do
    local x=${a[$i]:-0} y=${b[$i]:-0}; x=${x//[!0-9]/}; y=${y//[!0-9]/}; x=${x:-0}; y=${y:-0}
    [ "$x" -gt "$y" ] && return 0; [ "$x" -lt "$y" ] && return 1
  done; return 0
}
has_node() {
  forced node && return 1
  command -v node >/dev/null 2>&1 && command -v npm >/dev/null 2>&1 || return 1
  local v; v=$(node -v 2>/dev/null | tr -d v); [ -n "$v" ] && ver_ge "$v" "${NODE_MIN:-20}"
}
has_python() {
  forced python && return 1
  local p; p=$(command -v python3 2>/dev/null) || return 1
  # macOS ships /usr/bin/python3 as a stub that opens an "install developer tools" window: not a real Python
  if [ "$(uname)" = Darwin ] && [ "$p" = /usr/bin/python3 ] && ! xcode-select -p >/dev/null 2>&1; then return 1; fi
  python3 -c 'import sys; sys.exit(0 if sys.version_info >= (3, 9) else 1)' >/dev/null 2>&1
}
has_ffmpeg() {
  forced ffmpeg && return 1
  ffmpeg -hide_banner -version >/dev/null 2>&1 && ffprobe -hide_banner -version >/dev/null 2>&1
}
has_whisper() {
  forced whisper && return 1
  command -v whisper-cli >/dev/null 2>&1 || [ -x /opt/homebrew/bin/whisper-cli ] || [ -x /usr/local/bin/whisper-cli ]
}

MISSING=(); PKGS=()
for w in "${WANT[@]}"; do
  case "$w" in
    node)    if has_node;    then say "node $(node -v) OK";                    else MISSING+=(node);    PKGS+=("nodejs>=22.18,<23"); fi ;;
    python)  if has_python;  then say "$(python3 --version 2>&1) OK";          else MISSING+=(python);  PKGS+=("python=3.12" pip); fi ;;
    ffmpeg)  if has_ffmpeg;  then say "ffmpeg + ffprobe OK";                   else MISSING+=(ffmpeg);  PKGS+=(ffmpeg); fi ;;
    whisper) if has_whisper; then say "whisper-cli OK";                        else MISSING+=(whisper); PKGS+=("whisper.cpp"); fi ;;
  esac
done

prefix_line() { [ -d "$ENV/bin" ] && echo "PATH PREFIX: export PATH=\"$ENV/bin:\$PATH\"; "; }

if [ ${#MISSING[@]} -eq 0 ]; then
  prefix_line; echo "KREATORLAB TOOLS READY"; exit 0
fi
if [ $CHECK -eq 1 ]; then
  echo "KREATORLAB TOOLS MISSING: ${MISSING[*]}"; exit 1
fi
say "missing: ${MISSING[*]} -> installing into $ENV (one time, no admin needed)"

# ---------------------------------------------------------------- network helpers
LOG="$VH/setup.log"; : > "$LOG"
need_network() {
  if [ "${KREATORLAB_ESCALATED:-}" = 1 ]; then
    echo "KREATORLAB TOOLS FAILED: download failed even with network permission ($1). Check the internet connection / VPN / proxy."; exit 3
  fi
  cat <<EOF

AGENT ACTION: the download failed ($1). Coding agents (Codex in the ChatGPT app, Gemini / Antigravity, Cursor,
Claude Code) often run commands in a sandbox without internet and with writes limited to the workspace.
Re-run this exact command ONCE with network + full file permission through your tool's approval flow
(Codex: request escalated permissions; Antigravity: BypassSandbox; Claude Code: let the user approve), with
KREATORLAB_ESCALATED=1 in its environment. Tell the buyer in one sentence that the video tools are downloaded once.
KREATORLAB TOOLS NEED NETWORK PERMISSION
EOF
  exit 11
}
netish() { grep -qiE 'resolve|could not connect|failed to connect|timed out|timeout|unreachable|operation not permitted|connection (refused|reset)|ssl|certificate|proxy|curl error|network' "$LOG"; }
fetch() { # fetch URL DEST
  curl -fL --retry 3 --connect-timeout 20 -sS -o "$2" "$1" 2>>"$LOG"; local rc=$?
  if [ $rc -ne 0 ]; then
    case $rc in 5|6|7|28|35|56|60) need_network "curl exit $rc on ${1%%\?*}" ;; esac
    echo "KREATORLAB TOOLS FAILED: download of $1 failed (curl exit $rc)"; exit 3
  fi
}
command -v curl >/dev/null 2>&1 || { echo "KREATORLAB TOOLS FAILED: curl is not installed"; exit 3; }

# ---------------------------------------------------------------- micromamba
case "$(uname -s)-$(uname -m)" in
  Darwin-arm64) PLAT=osx-arm64 ;; Darwin-x86_64) PLAT=osx-64 ;;
  Linux-x86_64) PLAT=linux-64 ;; Linux-aarch64|Linux-arm64) PLAT=linux-aarch64 ;;
  *) echo "KREATORLAB TOOLS FAILED: unsupported system $(uname -s) $(uname -m)"; exit 3 ;;
esac
if [ ! -x "$MM" ]; then
  mkdir -p "$VH/bin"
  BASE="https://github.com/mamba-org/micromamba-releases/releases/latest/download/micromamba-$PLAT"
  say "downloading micromamba ($PLAT, ~15 MB) ..."
  fetch "$BASE" "$MM.part"; fetch "$BASE.sha256" "$MM.sha256"
  want=$(tr -d ' \n\r' < "$MM.sha256" | cut -c1-64)
  got=$( (shasum -a 256 "$MM.part" 2>/dev/null || sha256sum "$MM.part") | cut -d' ' -f1)
  if [ "$want" != "$got" ]; then rm -f "$MM.part"; echo "KREATORLAB TOOLS FAILED: micromamba checksum mismatch"; exit 3; fi
  chmod +x "$MM.part" && mv "$MM.part" "$MM"; rm -f "$MM.sha256"
fi

# ---------------------------------------------------------------- install the missing packages
ACTION=create; [ -d "$ENV/conda-meta" ] && ACTION=install
say "micromamba $ACTION ${PKGS[*]} (first time ~2-5 min) ..."
if ! "$MM" "$ACTION" -y -q --no-rc -r "$VH/mamba" -p "$ENV" -c conda-forge --override-channels "${PKGS[@]}" >>"$LOG" 2>&1; then
  netish && need_network "conda-forge download failed"
  echo "KREATORLAB TOOLS FAILED: micromamba $ACTION failed: $(tail -3 "$LOG" | tr '\n' ' ' | cut -c1-300)"; exit 3
fi
"$MM" clean -y -q --no-rc -r "$VH/mamba" --all >/dev/null 2>&1   # drop the download cache (~half the size)
export PATH="$ENV/bin:$PATH"

# ---------------------------------------------------------------- verify
FAILED=(); KREATORLAB_FORCE=""
for w in "${MISSING[@]}"; do
  eval "has_$w" || FAILED+=("$w")
done
if [ ${#FAILED[@]} -gt 0 ]; then echo "KREATORLAB TOOLS FAILED: still not working after install: ${FAILED[*]} (see $LOG)"; exit 3; fi
for w in "${MISSING[@]}"; do
  case "$w" in
    node) say "installed node $(node -v) + npm $(npm -v)" ;; python) say "installed $(python3 --version 2>&1)" ;;
    ffmpeg) say "installed ffmpeg + ffprobe" ;; whisper) say "installed whisper-cli" ;;
  esac
done

# ---------------------------------------------------------------- new terminals find the tools too
echo "export PATH=\"$ENV/bin:\$PATH\"" > "$VH/env.sh"
case "$VH" in "$HOME"/*)
  if [ "${KREATORLAB_NO_PROFILE:-}" != 1 ]; then
    LINE="[ -f \"$VH/env.sh\" ] && . \"$VH/env.sh\"  # Kreatorlab tools"
    for rc in "$HOME/.zshenv" "$HOME/.bashrc" "$HOME/.bash_profile" "$HOME/.profile"; do
      { [ "$rc" = "$HOME/.zshenv" ] || [ -f "$rc" ]; } || continue
      grep -qF "# Kreatorlab tools" "$rc" 2>/dev/null || { printf '\n%s\n' "$LINE" >> "$rc" && say "added tools to PATH in ${rc/#$HOME/~}"; }
    done
  fi ;;
esac

prefix_line
echo "KREATORLAB TOOLS READY"
exit 0
