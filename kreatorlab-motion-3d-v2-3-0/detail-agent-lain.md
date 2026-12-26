# Detail: agen coding lain & batasan lingkungan — Kreatorlab Motion 3D

Buka dengan `muse.read` saat sesi jalan di Codex/Gemini/Antigravity/Cursor, sandbox tanpa jaringan, Windows/PowerShell, atau error unduhan saat setup/render pertama.

## Where videos can be made

Rendering needs a local coding agent on the buyer's own computer — Claude Code (the Code tab of the Claude desktop app, or the `claude` terminal), Codex in the ChatGPT desktop app, or Gemini / Antigravity — with Node.js (step 0 `setup-tools` installs it when missing; ≥ 22.18 for CINÉSTORY 3D, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT and BONGKAR, ≥ 22.13 for the other styles; each project's `npm run check-env` checks its own minimum). A plain claude.ai chat cannot install packages or render these videos; if the buyer is there, explain kindly and point to PANDUAN.md (how to install and open Claude Code).

**Other coding agents** on the buyer's computer (Codex in the ChatGPT desktop app, Gemini CLI / Antigravity, Cursor) run the same kit with these rules:
- Their commands run in a sandbox that usually has **no network and can write only inside the workspace** until a command is approved. A failed `npm ci`, `brew`, `curl` or model download with `ENOTFOUND`, `EAI_AGAIN`, `Could not resolve host`, `Operation not permitted` or a sandbox notice is that sandbox, not the buyer's internet: re-run the identical command once with network permission (Codex: escalated permissions; Antigravity: `BypassSandbox`) and `KREATORLAB_ESCALATED=1`, telling the buyer in one sentence why. Do the same for the first render (Remotion downloads its headless Chrome).
- Step 0 (`setup-tools.sh` / `setup-tools.ps1`) is the answer to "Node / FFmpeg / whisper is not installed": run it yourself instead of asking the buyer to install anything. It needs network permission the first time like any download, and writes outside the workspace (`~/.kreatorlab`), so request full permission for that one command; when the home folder is not writable it falls back to `./.kreatorlab` in the workspace.
- On Windows run shell steps in PowerShell, put the printed `PATH PREFIX (PowerShell)` in front of each command, and use `python` (or `py -3`) where these docs write `python3`.
- Keep the project inside the agent's workspace; `setup-whisper.mjs` keeps the model in the project's `models/` when `~/.cache` is not writable.
- Never run commands that wait for an answer (`y/n`); use `npm ci`, `NONINTERACTIVE=1`, `--yes` flags.
- Avoid an iCloud-synced `Documents`/`Desktop` folder when files stall or read as placeholders; use a local folder.
- Deliver the final MP4 with its full path.
