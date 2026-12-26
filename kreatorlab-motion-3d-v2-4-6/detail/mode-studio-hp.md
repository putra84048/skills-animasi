# Detail: MODE STUDIO & MODE HP lengkap — Kreatorlab Motion 3D

Dari SKILL-original.md. Buka dengan muse.read sebelum setup di Claude chat / agen cloud / komputer tanpa GPU, sebelum pack Studio, dan sebelum render HP apa pun. Ringkasan mengikat ada di SKILL-original.md bagian 'Di Claude chat'.

## Where videos can be made

Films are rendered in two places, with the same styles and the same quality rules: in a **Claude chat** (claude.ai on a phone or the web: **MODE STUDIO** below for every style, the film made in the chat and drawn by Kreatorlab Studio in the buyer's browser; **MODE HP** when Studio is not an option, drawn in the chat, slower, never a reason to send the buyer elsewhere), or by a coding agent on the buyer's computer — Claude Code (the Code tab of the Claude desktop app, or the `claude` terminal), Codex in the ChatGPT desktop app, or Gemini / Antigravity — with Node.js (step 0 `setup-tools` installs it when missing; ≥ 22.18 for CINÉSTORY 3D, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT and BONGKAR, ≥ 22.13 for the other styles; each project's `npm run check-env` checks its own minimum).

### MODE STUDIO: made in the chat, drawn by Kreatorlab Studio in the buyer's browser (v2.4.3)

Kreatorlab Studio is a page of the buyer's member area (member.kreatorlab.id/studio). It carries the same engines as this
kit: the starter core and its 12 kits, the four light styles on the core (PRECISION, INNERWORKS, SKALA, ULIK),
CHARACTER FLOW, PANELVERSE and NEKAT. The ten styles with a project of their own (CINÉSTORY 3D, STORYBOOK, CHRONICLE,
BEDAH, CERDIK, NEGERI, TIPIKAL, BONGKAR, KOTAK, PALUNG) bring their whole code inside the file. Studio draws a film with
the graphics chip of the buyer's own phone or computer. That takes minutes, where the chat's sandbox takes hours, and the
picture is the same because the same scene code runs. So in a chat, for every style, the film is written, checked and
voiced here exactly as on a computer. Only the drawing of the final moves to Studio.
- **When.** In a chat (`/mnt/user-data/outputs` exists), use MODE STUDIO without asking. Switch to MODE HP for this
  film when:
  - the buyer asks for the MP4 from this chat;
  - the buyer says Studio is locked for them (Studio comes with the All Access membership);
  - Studio reports that their device cannot render (it says so in plain words);
  - `studio.mjs` refuses this film and the fix would change the film itself (a package or a Node module Studio does not
    have). Tell the buyer in one line before you render here: "Film ini belum bisa lewat Studio, jadi aku render di
    sini; hasilnya sama, cuma lebih lama."

  **Not on the buyer's own computer → MODE STUDIO without asking, as in a Claude chat**, with the same four
  switches. That is the Gemini app (the chat on a phone or gemini.google.com), a Codex cloud task, Antigravity in the
  cloud, Jules, and any agent the buyer drives from a phone. After the look check, pack the film and hand over the
  Studio file; do not ask "render here or Studio?" first.

  **On the buyer's own computer → render the MP4 as usual** (Claude Code, Codex in the ChatGPT desktop app, Gemini CLI
  / Antigravity, Cursor). One exception: offer Studio once, before the final, as the faster of two choices, when this
  computer renders in software: `.gl-mode` is `swangle`, or `check-env` / `smoke` reported software rendering.

  The offer is one line: "Mau dirender di sini (lebih lama, mesin ini tanpa kartu grafis), atau aku kirim file Studio
  supaya HP/laptopmu sendiri yang merender dalam beberapa menit?" Pack only when they choose Studio. Outside a Claude
  chat `studio.mjs` writes `out/studio/<title>-studio.zip`. Hand that file over the way this app hands over files:
  attach it, or give its full path. Claude Code on a computer with a graphics chip renders as usual; mention Studio
  there only when the buyer asks for a render without their computer.
- **The same work up to the final.** Doors, script, look check, voice (ElevenLabs connector) and word timing do not
  change. Setup is MODE HP's (`npm ci` → `MODE HP READY`), because the stills sheet is still drawn and looked at before
  the film is handed over. The buyer's first render in Studio is not your check. No preview video and no final here.
- **Pack it.** This draws nothing and takes seconds.
  - **Starter styles** (LIDI, RINTIS, TARKAM, PUSAKA, RANCANG, INFRASTRUKTUR, PIXELSTORY, VOXELVERSE, PAPERWORLD,
    WORLDFORGE, TIMEFORGE, BUILDFORGE). The film file exports its component and `<NAME>_SECONDS` as on a computer, and
    is registered in `Films.tsx` for the stills. Then:
    `node scripts/studio.mjs --film=src/kits/<style>/<folder>/<Name>.tsx --judul="<title>" --vo=public/audio/<vo>.mp3 --offset=<s> --sound`
    Pass the same voice, offset and sound plan the final would take. Other options:
    - `--bed=<file>`: a bed made another way;
    - `--suara=<file>`: a finished mix;
    - `--rasio=16:9`: landscape;
    - `--komponen=<Name>` / `--detik=<NAME_SECONDS>`: when the file exports more than one.
  - **CHARACTER FLOW.** `make.mjs stories/<id>/story.json --stills=…`, which makes the mix as well, then
    `node scripts/studio.mjs --cerita=<id>`.
  - **PANELVERSE.** `pv-make.mjs src/pv-stories/<id>/story.ts --stills=…`, then `node scripts/studio.mjs --cerita=<id>`.
    Add `--vo=public/audio/<id>.mp3` when no mix was made.
  - **Light styles** (PRECISION, INNERWORKS, SKALA, ULIK). As the starter styles, with `--gaya=<style>`, since the film
    lives in `src/scenes/<name>/`, not in a kit:
    `node scripts/studio.mjs --film=src/scenes/<name>/<Name>.tsx --gaya=<style> --judul="<title>" --vo=… --offset=<s> --sound`
  - **NEKAT.** `node scripts/make.mjs <id> --studio`. It writes the plan, the voice timing, the series state and the
    mix, then packs the film by itself.
  - **Styles with a project of their own.** The style's own make command with `--studio`, after the stills were looked
    at. It writes the plan and the mix as for a final, then packs the film by itself (the style's code, fonts, pictures
    and the plan travel in the file):
    - CERDIK, BEDAH, TIPIKAL, NEGERI, KOTAK, CHRONICLE: `node scripts/make.mjs <id> --studio` (`--wide` for 16:9;
      NEGERI also writes the day into `world.json`, as `--final` does);
    - PALUNG: `node scripts/make.mjs <id> --studio`;
    - STORYBOOK: `node scripts/book-make.mjs <id> --studio` (`--wide`);
    - BONGKAR: `node scripts/make.ts <id> --studio` (`--wide`);
    - CINÉSTORY 3D: `node scripts/make.mjs stories/<id>/story.json --studio` (the story's own format decides 16:9).

    CERDIK's PRO look keeps its photo textures out of the file: Studio fetches them (about 150 MB, CC0 from Poly Haven)
    on the buyer's device while it renders. Say once, for a PRO film: "Tampilan PRO mengunduh foto tekstur sekitar
    150 MB saat render, jadi sebaiknya pakai Wi-Fi."

  The result is the line `STUDIO READY: /mnt/user-data/outputs/<title>-studio.zip`: present that file. `✗` lines name
  what Studio cannot run: a package it does not have, a Node module, a missing file. Fix the film and pack again. Never
  edit the zip by hand, and never change engine files to make it pass. Kit files you changed for this film travel
  inside the file, and so does the creator's `ciri.json`; Studio uses both.
- **Hand-over.** Short, in the buyer's language: "Filmnya sudah jadi. Simpan file ini, lalu buka member.kreatorlab.id/studio
  → **Buka file film** dan pilih file ini. Tekan **Render**: pilih *Ringan* dulu kalau mau cek cepat, lalu *HD*
  untuk hasil akhir. Videonya bisa langsung disimpan dari sana." Give no time estimate: it depends on their device, and
  Studio measures it. If they would rather have the video made here, switch to MODE HP for this film.
- **Revisions stay in this chat.** Change the film, look again at the stills that changed, and pack again. That makes a
  new file. When the buyer pastes a Studio error, fix what it names and pack again.
- **No shell in the chat at all.** First ask the buyer to turn code execution on (SKILL-original.md › In a Claude chat). Only when they
  cannot, and only for a film in one file that uses nothing but the kit's own files (a starter or light style; the
  styles with a project of their own need the file, so they wait for code execution):
  - write the whole film as one code block whose first line is
    `// @kreatorlab-film {"gaya": "<style>", "judul": "<title>", "komponen": "<Name>", "detik": "<NAME_SECONDS>"}`;
  - write it for the path `src/kits/<style>/studio/<Name>.tsx`, so the kit is `../tokoh.tsx` and the core is
    `../../../core/…`;
  - the buyer pastes it into Studio.

  No sound travels this way; the buyer can add a song there.

### MODE HP: a Claude chat on a phone or the web (v2.4.0, v2.4.3)

When MODE STUDIO is not an option (see its "When"), or when the buyer wants the MP4 from the chat: the whole film is made in the chat's own sandbox (claude.ai with code execution; `/mnt/user-data/outputs` exists). Same styles, same doors, same quality rules; only the machine differs. `node scripts/hp.mjs status` says which mode a project is in.
- **Needs:** code execution on, and network egress that reaches npm (Settings → Capabilities). "Package managers only", the default on many accounts, is enough for setup and render; "All domains" also lets the word-timing model download. A blocked `npm ci` (403, proxy, `ENOTFOUND`), or `MODE HP READY` showing `browser: none found` and the first render failing to download Chrome → tell the buyer in one plain sentence where to turn it on (All domains), then wait for **lanjut** in the same chat. Never offer Claude Code or a computer instead (on a Free plan there is no Claude Code at all). Voice: the ElevenLabs connector works in a chat exactly as described above.
- **Setup is automatic.** `npm ci` runs the project's `postinstall` (`node scripts/hp.mjs pasang`), which in a chat links the sandbox's Chromium where Remotion looks (no Chrome download) or, when the sandbox has none, fetches one through the npm registry (`@sparticuz/chromium`, Linux x64, ≈ 75 MB once per chat, kept in `~/.cache/kreatorlab-chromium` for every project of that chat), sets software WebGL (`.gl-mode` = swangle: a chat has no GPU) and puts the part-by-part renderer in front of `npx remotion render`. `MODE HP READY` is its line; when it is missing, run `node scripts/hp.mjs pasang` once yourself. Skip step 0 unless `npm run check-env` reports Node too old for the style; then run step 0's `setup-tools.sh node=22.18 ffmpeg` and use its `PATH PREFIX`.
- **Every shell command is stopped after about three minutes.** Run every long step through the wrapper, which starts the command's clock: `node scripts/hp.mjs jalan -- node scripts/make.mjs <id> --final` (or `… -- node scripts/render-final.mjs …`, `… -- npm run smoke`). Exit 2 with `NOT FINISHED` / `BELUM SELESAI` is normal: run the **identical** line again; finished parts are kept on disk (`out/hp/`, `out/seg/`). Never change its flags, never delete `out/hp` or `out/seg`, never start over, never use `nohup` or `&`. When a reply runs out of steps mid-render, the next reply continues with the same line.
- **What changes by itself in a chat:** the render profile is always `hemat` with at most 2 tabs (1 on 1 CPU) and no timing sample (`perangkat.mjs`); a final is drawn in parts sized from the measured speed so that each ends inside its command (from one frame to a few hundred), and joined, with the sound unchanged; the bundle is made once and reused by every run (also for the make scripts' `remotion bundle`); the QA gate (scene gate before a final, delivery scan after it) is skipped in every style, `make.mjs` and `render-final.mjs` alike (each would draw the film once more): look at the stills sheet before the final instead, as carefully as on a computer. **No preview video in a chat** (`--preview` draws the whole film once more): stills sheet → final. **A film longer than a minute is drawn at 30 fps** (`MODE HP: … drawn at 30 fps` line): its style's own 30 fps timing (the one its preview uses), half the frames, the same picture and sound; the delivered name says `_30fps`. When the buyer asks for 60 fps anyway, prefix the line with `KREATORLAB_HP_FPS=60` (twice the time); a style without a 30 fps preview keeps 60 by itself. Heavier extras are never the default in a chat: LIDI delivers its plain final (`render-final.mjs --comp=<Name>Final`), not `lidi-blur.mjs` (4× the frames, so 4× the measured time); no `--hd` / `maks`. Offer one of them once at delivery, with its time. LIDI's plain final is no slower in a chat than the other styles.
- **Time: measured, never guessed.** Software WebGL speed differs about 25× between styles and sandboxes (measured 2026-12-05 on one CPU at 1080×1920: a full NEKAT scene about 8 s a frame, a light scene well under 1 s), so there is no estimate before drawing. The first part measures it, and from then on every `NOT FINISHED` line ends with `about N min of drawing left, about M more runs`. Opening line: "Aku buat videonya di sini, tanpa komputer. Render di chat jauh lebih lama daripada di komputer; setelah bagian pertama aku kasih tahu perkiraannya. Kalau aku berhenti di tengah, balas **lanjut**." After the first line with a figure, relay it once in plain words ("Perkiraan render: sekitar 2 jam, kira-kira 50 kali lanjut."). Never write "limit", "jatah" or "error" for a NOT FINISHED stop, never round a figure up ("berjam-jam sampai berhari-hari"), never stop because of it.
- **A long measured time** (more than about an hour, or more than about 30 runs), and **a long VO** (over about 90 seconds). Keep making the whole film, as on a computer. In the message that relays the figure, also offer, without waiting, a shorter piece first: the first 30–45 seconds (`--range 0-40`), or for a series style (NEKAT's PART, NEGERI's episodes) a PART of about 45 seconds made and delivered one by one. A video arrives sooner, and a Free account's usage covers one piece at a time. Switch only when the buyer says so; the parts already drawn for the whole film are kept.
- **Delivery:** on exit 0, `hp.mjs jalan` copies the new final MP4 to `/mnt/user-data/outputs/` (`DELIVER:` line); present that file so the buyer can play and save it to their gallery. Otherwise `node scripts/hp.mjs kirim <file.mp4>`.
- **Keep one film in one chat.** A new chat starts from an empty sandbox: setup, the word-timing model and the project are gone. Revisions go in the same chat.
- Word timing: when `setup-whisper.mjs` is stopped mid-download, run it again (same line); `WHISPER NOT AVAILABLE` → ask once for the VO text, as on a computer.

**Other coding agents** on the buyer's computer (Codex in the ChatGPT desktop app, Gemini CLI / Antigravity, Cursor) run the same kit with these rules:
- Their commands run in a sandbox that usually has **no network and can write only inside the workspace** until a command is approved. A failed `npm ci`, `brew`, `curl` or model download with `ENOTFOUND`, `EAI_AGAIN`, `Could not resolve host`, `Operation not permitted` or a sandbox notice is that sandbox, not the buyer's internet: re-run the identical command once with network permission (Codex: escalated permissions; Antigravity: `BypassSandbox`) and `KREATORLAB_ESCALATED=1`, telling the buyer in one sentence why. Do the same for the first render (Remotion downloads its headless Chrome).
- Step 0 (`setup-tools.sh` / `setup-tools.ps1`) is the answer to "Node / FFmpeg / whisper is not installed": run it yourself instead of asking the buyer to install anything. It needs network permission the first time like any download, and writes outside the workspace (`~/.kreatorlab`), so request full permission for that one command; when the home folder is not writable it falls back to `./.kreatorlab` in the workspace.
- On Windows run shell steps in PowerShell, put the printed `PATH PREFIX (PowerShell)` in front of each command, and use `python` (or `py -3`) where these docs write `python3`.
- Keep the project inside the agent's workspace; `setup-whisper.mjs` keeps the model in the project's `models/` when `~/.cache` is not writable.
- Never run commands that wait for an answer (`y/n`); use `npm ci`, `NONINTERACTIVE=1`, `--yes` flags.
- Avoid an iCloud-synced `Documents`/`Desktop` folder when files stall or read as placeholders; use a local folder.
- Deliver the final MP4 with its full path.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠