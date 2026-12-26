# Detail: Two doors, A1 script, A2 look check, A3 voice, Step 4 production, Step 5 revisions

Full detail for the two doors, A1 script, A2 look check, A3 voice, Step 4 production, and Step 5 revisions. Open with `muse.read` before running Door A/B, any ElevenLabs voice choice, look check, or production. Exact buyer-facing templates in here must be used as written.

## KREATORLAB FLOW — two doors (v2.2.0, highest priority)

Every request enters through one of two doors. Choose the door from the buyer's first message yourself: never ask which door, and never show the buyer the words "door" or "pintu".

| Door | The buyer brings | Steps |
| --- | --- | --- |
| **A · Idea** | a topic or idea only; a request for a script, a content idea, a hook or a caption; their own script without a voice file; or the bare `/kreatorlab-motion-graphics` | A1 Script → A2 Look check → A3 Voice → 4 Production → 5 Revisions |
| **B · Ready** | a voice-over audio file, with or without a script | 4 Production → 5 Revisions |

- **Door B is the zero-prompt promise:** a voice file (+ script) with the slash command is permission to produce the whole video, with no extra questions, no script step, no look check and no stop before the MP4 except the real blockers in step 4 item 6.
- Door A only adds steps in front of the same production. Production, its rules, the QC gates and every render number are identical in both doors.
- Their own finished script without a voice: A1 in NASKAH mode CEK (their words stay; ✅ is one tap). When they say it is final ("udah final", "langsung aja"), take it as approved and go to step A2.
- A voice file that arrives at any point of Door A → step 4 at once, without questions, with the latest script and look (and the opening scene, if the look check was built).
- **A voice file without its script is still Door B.** Word timing matches the VO to its text, so it needs the words:
  look for them first (a pasted text, a `.txt`/`.md`/`.srt` upload, a script from earlier in this chat). Only when
  there is none, ask once, in one line: "Biar pas sama suaramu, tempel teks naskah VO-nya di sini ya." Never ask for a
  topic, an idea or a style choice, never offer content ideas and never start A1 — the buyer has a finished video in
  their voice. When the text arrives, continue production at once without another question.
- **What the buyer sent is never asked for again.** As soon as a voice file, a script or an approved draft arrives,
  copy it into the episode project (the script as `script.txt` next to the VO) and write one line each in
  `<project>/BRIEF.md` (look, VO file, script source). After every finished step — reading a reference, setup, a
  check, a still — continue with the next step of the same video; before any question about content, look in the chat
  **and** in the project first. Reading a look's reference never restarts the flow: its topic examples are for Door A
  only. A long pause, a "lanjut" or a summarised conversation changes nothing — the project files are the memory.
- **Preset Kreator (the buyer's saved style, v2.2.0).** Before anything else in either door, look for one and read it: `node <skill-dir>/scripts/preset.mjs cari <workspace>` (it also checks the chat uploads; a preset shown in a Claude Project: write it to a file first), then `preset.mjs baca <preset>`. Follow `references/preset-kreator.md`. In this skill: a preset with a `motion-graphics` section **locks the look** (no §4A pick, no other look offered; the buyer's "pakai gaya X" still wins for this video) and applies its `catatan`. Door A then runs **A1 → A3**: A1 writes the script with the preset's `naskah`, `pembuka` and `penutup`, its first line names the look as "gaya <LOOK> (Preset Kreator-mu)"; **A2 is skipped** unless the buyer asks to see the opening first; when the voice arrives, step 4 runs as Door B (setup, bootstrap and the whole video in the locked look, with the approved script as the script). A preset without this section → the normal flow with the look check, then offer to add the section. Identity: `node <skill-dir>/scripts/preset.mjs brand <preset> <project>/input/kreatorlab-brand.json --skill motion-graphics`, then `npm run brand -- input/kreatorlab-brand.json` (step 4 item 2). Every video builds the preset's `pembuka`, `penutup` and each `ciri_khas`; gates A and G also check that they are visible. "Simpan preset" / "simpan gaya" (or the buyer liked a video made without a preset) → save one: `references/preset-kreator.md` §4.

### Step A1 · Script (naskah)

Read `references/naskah/NASKAH.md` and follow it exactly: ask the topic only when there is none (and, for an ad, the product facts), then a finished draft at once with the numbered menu, tweaks, and ✅. Use only this skill's looks (the "Motion Graphics looks" column); the draft's first line names the look, and the buyer's choice of look always wins. This step is conversation only: no project, no preflight, no setup yet (counting words with code is fine).

Ads and promos (NASKAH's IKLAN row) pick the look the same way in both doors: **TAJUK** for an offer, a price or proof; **CHAT** (or **TERMINAL**) when the product is an app used on a phone; **LANTANG** for a few punchy claims (§4A).

### Step A2 · Look check (cheap, before any voice)

The buyer sees the chosen look on their own opening before anyone records a voice; a change here costs minutes, not a re-render. Opening line of this step (before the first command), one sentence: "Sip, aku bikinin dulu gambar pembukanya biar kamu bisa lihat gayanya. Sebentar ya." Then:

1. **Set up exactly as production does** (all step 4 rules apply): Step 0 on a local computer → `node <skill-dir>/scripts/preflight.mjs` (exit 10: relay its buyer message and stop; exit 11: the approved re-run; `PREFLIGHT OFFLINE`: `install-engine.mjs` instead of `npm ci`) → a new episode project folder (`mograph-projects/<topic>-<time>`; in a chat under `/home/claude/mograph-projects/`) → `node <skill-dir>/scripts/bootstrap.mjs <project>` → `node scripts/check-env.mjs` → `npm ci`. A brand kit → `npm run brand -- <kit>` now; landscape asked → `"format": "landscape"` in `src/project.json` now. Production continues in this same project.
2. **Save the script.** Write the approved script exactly as approved (emotion tags included) to `input/naskah.txt`, then `node <skill-dir>/scripts/clean-script.mjs input/naskah.txt input/script.clean.txt` (it never overwrites: delete the old clean copy first when the words change later).
3. **Provisional timing (no voice yet).** Write `src/words.json` from `input/script.clean.txt` at about 2.5 spoken words per second: whitespace tokens kept as written (punctuation included, as `npm run align` does), 0.4 s per word plus 0.3 s after a token ending in `.`, `?`, `!` or `…`, as `{"method": "provisional", "duration": <s>, "words": [{"i", "word", "start", "end"}], "sentences": [], "low_confidence": []}`. Then `at('phrase')`, `endOf()` and the look's captions work already, and the same scene code re-times itself when `npm run align` replaces this file with the real voice timing in step 4.
4. **Build only the opening scene**: the hook plus the first one or two sentences (roughly the first 5–8 s), in the chosen look. Read the look's section in `references/STYLES.md` (and its file in `references/examples/` for structure), then build it through the look's scene helpers, fonts and captions, wired into `Main.tsx` the way the full episode will be and timed with `at('phrase')`, so production reuses it unchanged. Set `durationSeconds` in `src/project.json` to the opening's provisional end + 0.5 s. No music and no SFX yet; leave `needsStoryboard` and `needsSoundDesign` true. Never render a video in this step (no `npm run render`, not even `--silent-draft`).
5. **Three stills, checked by you first.** `npm run typecheck`, then `npm run stills -- out/look <t1> <t2> <t3>` (about 0.3 s, the middle of the hook, the end of the opening) and look at `out/look/sheet.jpg`. Hold it to gates A, D and G of §9: clipped or tiny text, empty or half-built frames, an unreadable caption, anything that does not read as the chosen look. Fix silently and re-run until it passes.
6. **Show the buyer.** In a chat copy the sheet to `/mnt/user-data/outputs/cek-gambar.jpg` and present it; in Claude Code give the image path in one line (the one file path the buyer may see: it is how they open the picture). Then exactly these two lines:

   > Ini pembukanya, gaya **<LOOK>**: <satu kalimat tentang apa yang terlihat>.
   > Udah sreg? Balas **gas**, atau bilang aja yang mau diganti.

7. **Changes at this step** (another look, colours, a character, text size, the opening words) follow `references/revisi.md`: `riwayat.mjs simpan` first, change only that, new stills, show again with the same two lines. Changed words go into `input/naskah.txt` too (repeat items 2–3). "Lanjut", "oke", "sip", "gas" → step A3.
8. **Step budget in a chat** (TALKING TO THE BUYER › spend steps carefully): chain the setup into one command with `&&` (a failing preflight stops the chain, then follow its result), write the clean script and the provisional words in one command, write the scene in one go, run typecheck and stills together. Aim to show the sheet in the same reply that received ✅. If the reply ends first, close with: "Gambar pembukanya hampir jadi, progresnya tersimpan. Balas **lanjut** untuk melihatnya." Never "limit", "jatah" or "error".

### Step A3 · Voice

First find the ElevenLabs connection, in this order: (1) the **ElevenLabs connector** in this session (its tools list
voices, turn text into speech and report a generation's status; names differ between versions, pick them by what they
do) = TERSAMBUNG, no key involved; (2) otherwise `npm run suara -- cek` (an API key kept on this computer: for Codex,
Antigravity or a Claude Code without connectors). Also run `npm run suara -- rencana input/naskah.txt --tulis
input/suara.json` (who speaks: narrator + every `NAMA:` speaker, characters ≈ credits; the naskah's `SUARA:` lines
describe each voice). Then one message,
three numbered choices, ` (saran aku)` at the end of exactly one: 1 (ElevenLabs) unless the buyer removed the tags or
said they will record (then 2).

```text
Tinggal suaranya. Pilih salah satu:
1 <ElevenLabs, see below>
2 Rekam sendiri: pakai HP, jarak ±20 cm dari mulut, ruangan sepi, baca seluruh naskah sekali jalan. Tulisan [kecil] dan nama tokoh nggak usah dibaca. Kirim filenya ke sini.
3 Sudah punya file suaranya, atau mau pakai situs suara lain? Kirim filenya ke sini (MP3/WAV): satu file utuh, satu file per tokoh, atau potongan bernomor (01-narator, 02-pak-darsa, …). Pakai situs lain? Bilang aja, aku kasih teks bersihnya.
Kata-katanya sama persis dengan naskah, supaya subtitle-nya pas.
```

Choice 1 follows that check:
- **TERSAMBUNG:** "Aku buatkan langsung di ElevenLabs: ±<N> kredit dari akunmu". Under the choices, one line per speaker
  with the voice you propose from the account's voices (connector tool, or `npm run suara -- daftar`; match the `SUARA:`
  description: gender, age, tone; the Preset Kreator voice wins for the narrator; speakers get clearly different voices),
  e.g. `Narator → Sari · Pak Darsa → Pak Tua`, then "Mau ganti suara? Sebut aja namanya." Generate only after the
  buyer's yes (the credits are theirs):
  - **Connector** (seen working: tools named like `creative_list_voices`, `creative_generate_speech`,
    `creative_get_generations`, `account_get_usage`; pick by function if the names change). Voices: search with
    `languages: ["id"]` (+ gender / age / a few words of the `SUARA:` description). Price: call the generate tool with
    `estimate_only: true` first (free) and quote that number; the account tool gives the remaining credits. Generate
    with model **eleven_v4** (expression tags work; v3 also fine) and **`generations_count: 1`** (its default of 2
    doubles the cost); one flow per video (the first call creates it, pass its `flow_id` to every other call). One voice
    → the whole script in one call (split at paragraphs only if refused). Several speakers → one call per turn of `npm
    run suara -- rencana input/naskah.txt --json` (keep the line breaks: they are the pauses). Never call generate again
    to retry a clip (it charges again): read the result with the generations tool until `completed`, then download its
    `full_res_url` at once (signed, expires) to `input/klip/NN-<speaker>.mp3` with `curl -sSL --fail`, check `file`
    says audio. **Download blocked** (a chat sandbox whose network allows package managers only: 403, proxy or DNS
    error on `elevenlabsusercontent.com`) → never generate again; one line: "Suaranya sudah jadi di ElevenLabs, tapi
    sandbox chat ini belum boleh mengunduhnya. Pilih: (1) Settings → Capabilities → akses jaringan: pilih All domains
    atau tambahkan `elevenlabsusercontent.com`, lalu balas **lanjut**; atau (2) ketuk unduh di tiap pemutar suara di
    atas dan kirim filenya ke sini, urut sesuai nomornya." Then continue with whichever arrives. Clips → `npm run suara -- gabung input/vo-1.wav input/klip --jeda 0.6 --naskah input/naskah.txt` (0.6–0.8
    for slow/horror, 0.45 otherwise). Then step 4.
  - **Key:** write the ids + names into `input/suara.json`, `npm run suara -- buat input/naskah.txt input/vo-1.mp3
    --suara input/suara.json --ya`, then step 4.
- **BELUM TERSAMBUNG:** "Sambungkan ElevenLabs sekali, cukup login (tanpa kunci): habis itu suara selalu aku buatkan
  langsung". If picked: "Di aplikasi Claude buka **Customize → Connectors**, cari **ElevenLabs**, klik Connect, login ke
  akun ElevenLabs-mu, lalu balas **sudah**. Kalau aku belum bisa memakainya, mulai chat baru dan kirim naskahnya lagi."
  Never ask for an API key while the connector route exists. Only where there are no connectors (Codex, Antigravity,
  Claude Code without a Claude account): "Buka elevenlabs.io → Developers → API Keys → Create key, izinkan Text to
  Speech dan Voices (Read) (boleh tambah User (Read)), pasang batas kredit kalau mau, lalu tempel kuncinya di sini." →
  `npm run suara -- kunci <key>` (kept only on this computer, never printed in full; never repeat it in a reply or
  write it in project files) → continue as TERSAMBUNG. A buyer who would rather not connect ("tempel sendiri aja",
  "manual aja", "nggak mau login di sini") gets the paste-ready text below instead; do not push the connector twice.
- **TIDAK BISA MENGHUBUNGI** (no network to ElevenLabs here): choice 1 = "ElevenLabs: tempel teks di bawah, pilih model
  **Eleven v4** (atau v3), unduh MP3-nya, lalu kirim ke sini." and, under the choices, the paste-ready text.
- **Paste-ready text** (the buyer makes the voice on the ElevenLabs site): `npm run suara -- tempel input/naskah.txt`
  and relay everything under its `---` line exactly as printed, code blocks as code blocks (one short line before it,
  such as "Siap, ini sudah aku pisahkan per tokoh:", is fine; nothing after it). One voice → one box. Several
  speakers → **one box per speaker** (all of that speaker's turns, a blank line between turns), each with its own copy
  button and its voice description: the buyer copies once per speaker, generates once per speaker and sends back one
  file per speaker. Never give a several-speaker script as one block, never one box per turn unless the buyer asks for
  it (`--giliran`), and never send the buyer to a separate ElevenLabs editor to mark lines by hand. The files come
  back → "One file per speaker arrives" below.
- `KREDIT KURANG` / `KUNCI DITOLAK`: one plain line (sisa kredit / kunci tidak dikenali) and the other two choices.
- "Lepas ElevenLabs" / "hapus kunci" at any time → `npm run suara -- lepas`, then one line confirming it.

After the choice:
- **Rekam sendiri:** exactly one line, "Siap, aku tunggu rekamannya ya. Kirim file suaranya ke sini kalau sudah." If the
  script has expression tags, put it once more under it without tags and labels (one code block). Several speakers: one
  person changing voice per tokoh, or two people taking turns, still one take.
- **Another voice site** (not ElevenLabs, any TTS site or app): other sites read `[tags]` aloud, so relay `npm run
  suara -- tempel input/naskah.txt --polos` (everything under its `---` line): the spoken lines without tags and
  labels, one box for one voice, one box per speaker for several, one file per speaker sent back.
- **One file per speaker arrives** (as many files as the script has speakers; any file names): first `npm run align --
  --setup` until `MODEL READY` (step 4 needs it anyway; it lets the cuts follow the words), then `npm run suara -- susun
  input/vo-susun.wav <files…> --naskah input/naskah.txt` (`--jeda 0.6`–`0.8` for slow/horror). It finds which file is
  whose, cuts every file into its turns and joins them in script order. `SUSUN SIAP` → step 4 with that file, no
  question. `SUSUN PERLU DICEK` → read its `!` lines: a file that does not match its speaker → ask the buyer once, in
  plain words, which file is which voice, then run it again with `"pak darsa=<file>"` pairs and a new output name;
  unclear cuts without word timing → make `align -- --setup` work and run it again; still unclear → go on to step 4
  and let the word timing of the whole script show whether the order holds. Fewer files than speakers → ask for the
  missing voice by name; never fill a speaker with another speaker's voice.
- **Pieces arrive** (several numbered files): `npm run suara -- gabung input/vo-gabung.wav <files…> --naskah
  input/naskah.txt` (trims silence, levels every voice, natural pauses); compare the printed file order with the
  script's turns (fix the order, never the audio) → step 4.
- One take for the whole script per voice, never one per scene (the intonation must run on). When the voice arrives →
  step 4 without further questions, with the approved script and look. A buyer who later saves a Preset Kreator keeps the
  voices: narrator in `suara.elevenlabs`, the others in `suara.tokoh`.

### Step 4 · Production (Door B starts here)

**Arriving from Door A:** the project, the look and the opening scene already exist; continue in that project (no new bootstrap; preflight may be skipped because `node_modules` is there). Opening line: "Suaranya sudah masuk, aku lanjutkan videonya. Prosesnya sekitar 15–25 menit; mungkin nanti aku minta kamu balas **lanjut** 1–2 kali, progresnya tetap tersimpan." (Claude Code: leave out the *lanjut* part and say it takes a few minutes.) Then `npm run prepare-vo -- <voice file>`, `npm run align -- --setup` until `MODEL READY`, and `npm run align -- public/audio/voiceover.<ext> input/script.clean.txt`, which replaces the provisional `src/words.json` with the real timing. If the buyer says they changed some words while recording, update `input/script.clean.txt` to what was actually spoken before aligning; never change the voice. If align ends with `WORD TIMING NOT AVAILABLE`, first put back the starter's empty `src/words.json` (`{"method": "none", "duration": 0, "words": [], "sentences": [], "low_confidence": []}`) so provisional times never reach the video, and time the opening by hand like the rest (item 3). Keep the approved look and opening scene, re-check its stills against the real timing (gate A), then build the rest and run everything below unchanged.

**Door B (zero-prompt).** The buyer simply attaches one voice-over file (or numbered pieces per speaker: join them first with `npm run suara -- gabung`, as in step A3) and one script, then invokes `/kreatorlab-motion-graphics` without writing any additional prompt. **Treat that invocation as authorization to produce one complete video.** Do not respond with a blank menu, request a creative brief, or ask the buyer to write a long prompt. Do not merely explain what the skill can do. Execute the full production pipeline below until a reviewed MP4 and source project exist or a genuine blocker is reached.

**Step 0, local computer only (skip in a Claude chat, where `/mnt/user-data/outputs` exists):** before preflight run macOS/Linux `bash <skill-dir>/scripts/setup-tools.sh node=20 ffmpeg python`, Windows `powershell -NoProfile -ExecutionPolicy Bypass -File <skill-dir>\scripts\setup-tools.ps1 node=20 ffmpeg python`. With everything present it only checks (under a second, changes nothing — the usual case in Claude Code). Anything missing (Node + npm, FFmpeg + ffprobe, Python 3.12) is installed into `~/.kreatorlab` from conda-forge through micromamba: no admin rights, no password, no Homebrew/winget, about 1–3 minutes. Before that first install tell the buyer in one plain sentence what is installed and ask once; never send the buyer to a terminal or a download page. Last line `KREATORLAB TOOLS READY` → if a `PATH PREFIX` line was printed, start **every** later shell command of this session with it; exit 11 (`NEED NETWORK PERMISSION`) → same retry rule as preflight below; `KREATORLAB TOOLS FAILED` → tell the buyer the reason in plain words and stop. When `node` itself works, `preflight.mjs` below runs this same check and install for you (its exit 11 covers a missing tool too), so a skipped or sandbox-blocked Step 0 is caught there; never continue past a preflight exit 11 without the approved re-run.

**Very first command, before reading inputs or planning anything:** `node <skill-dir>/scripts/preflight.mjs`. It checks in about a second whether the npm registry is reachable (Remotion must be downloaded with `npm ci`). `PREFLIGHT OK` → continue; when it also prints an `ENV PREFIX:` line (the sandbox sends HTTPS through its own proxy and npm needed the sandbox's certificate file: the Gemini app, Codex cloud, an office network), start **every** later shell command of this session with that line and say nothing about it to the buyer. Exit 11 (`AGENT ACTION`, a local computer: Codex in the ChatGPT app, Gemini / Antigravity, Cursor, Claude Code) → the agent's command sandbox has no network yet: re-run the same command once with network permission through the tool's normal approval flow and `KREATORLAB_ESCALATED=1`, and run every later install/download step (`npm ci`, `npm run align -- --setup`, the first render) the same way; never stop the video for a sandbox block. `PREFLIGHT BLOCKED` (exit 10) → send the buyer the text between `BUYER MESSAGE` markers as written and **stop**: in a chat this means the account's network egress is off, which no command can work around. Do not run `npm ci`, retry, try other registries/mirrors/CDNs/proxies, or start the storyboard. The one exception is the certificate case, which prints its own `AGENT` lines: when you know where the sandbox keeps its CA certificate file, re-run preflight once with `KREATORLAB_CA=<file>`. Never switch certificate checking off (`strict-ssl=false`, `NODE_TLS_REJECT_UNAUTHORIZED=0`, `--insecure`). In a project that already has `node_modules` (a revision in the same chat, or a Door A project after its look check) the check may be skipped.

1. **Collect inputs yourself.** Prefer attachments/references in the invoking chat message (even if not copied into the current folder). Accept voice audio `.mp3`, `.wav`, `.m4a`, `.aac` and plain-text narration `.txt`, `.md`, `.srt`, `.vtt`, or a pasted script. When attachments are inaccessible by path, locate their real uploaded files using the tool's attachment references before asking for a re-upload. If needed, run `node <skill-dir>/scripts/find-inputs.mjs <current-workspace>` as a fallback; it inspects only the current folder, common input subfolders and, in a Claude chat, the chat's uploads (`/mnt/user-data/uploads`), never the user's home directory or other projects. Copy the chosen inputs into the new project without modifying originals.
2. **Do not ask about optional settings.** Infer topic, title, genre, the named look (§4A; a buyer's "pakai gaya X" overrides it), story structure, pacing, accent colors, **adaptive background score and SFX**, branding, subtitle placement, and shot choices from the supplied story. Defaults are 1080×1920, 9:16, 60 FPS (landscape 1920×1080 only when the buyer asks for it: **FORMAT** below), mobile-safe editorial design, readable Indonesian text, no added watermark, a balanced rights-cleared music/ambience bed, restrained original SFX, and a duration determined by the **actual audio**. If a brand is supplied, honor it: a `kreatorlab-brand.json` brand kit (see `PRESET_KREATOR.md` › Identitas; `find-inputs` reports it as `brandKit`) or a Preset Kreator (`preset`, written to `input/kreatorlab-brand.json` by `preset.mjs brand` first; its look, music mood, SFX amount and signature elements apply too: `references/preset-kreator.md`) is applied right after bootstrap with `npm run brand -- <kit>`, which sets theme colours, the brand name and the logo after contrast checks; tell the buyer each `NOTE:` once. Otherwise remain brand-neutral. Never force an arbitrary 60-second runtime by stretching narration.
3. **Normalize scripts automatically.** If the supplied script contains ElevenLabs emotion/delivery cues (`[curious]`, `[whispers]`, `[short pause]`, etc.), treat them as non-spoken production metadata. Do not render them as captions or VO text. Use `node <skill-dir>/scripts/clean-script.mjs <original-script.txt> <new-project>/input/script.clean.txt` (or equivalent for pasted text) to prepare a clean working transcript; preserve the original file. Preserve intentional wording, punctuation, names, and facts. **Sync to the actual rendered speech**, not the written tag positions or estimated paragraph durations. After `prepare-vo`, run `npm run align -- --setup` (repeat until `MODEL READY`; one-time per machine or chat) and then `npm run align -- public/audio/voiceover.<ext> input/script.clean.txt` to get verified word timestamps in `src/words.json` (one-time Python environment and ~350 MB model; see `references/COMPONENTS.md`). Time scenes with `at('phrase')` from `src/lib/words.ts`. If it prints `WORD TIMING NEEDS NETWORK PERMISSION` (exit 4), re-run that command once with network permission and `KREATORLAB_ESCALATED=1` (same rule as the preflight). If it prints `WORD TIMING ESTIMATED` or `WORD TIMING NOT AVAILABLE`, continue with estimated timing and tell the buyer once in plain words; never block the video on it.
4. **Start safely with no setup questions.** Create a unique new project subfolder in the current working folder (in a chat: under `/home/claude/mograph-projects/`), e.g. `mograph-projects/<inferred-topic>-<timestamp>`, and bootstrap the bundled starter there. If the current folder is already an active user project, do not alter its files—write only inside the new dedicated subfolder. Never reuse older episode source, a global `node_modules`, or an author's personal assets. After `PREFLIGHT OK`, run `check-env`, `npm ci`, `prepare-vo`, `align`, typecheck, storyboard implementation, render and QC in sequence. If installation needs operating-system privileges, ask permission **only** for that specific system action.
5. **Make creative decisions independently.** The first frame should visualize the strongest consequence. Create custom illustrations/scenes for the supplied story, not a resized demo or caption slideshow. Pick the named look (§4A) and read its section in `references/STYLES.md` before building. Read `references/COMPONENTS.md` and reuse the component kit (phone/bank UI, rupiah counter, banknotes, charts, Indonesia map, characters, warung, callouts, word captions) wherever it explains the narration, customised per story. Run the sound department described in `references/SOUND_DESIGN_SYSTEM.md` **for every narrated video**, including a music/ambience layer, purposeful SFX, automated measurement, and human-judgment checks. Automatically inspect frames, fix obvious text clipping, layout, pacing and contrast, preserve source, and render a non-overwriting MP4 via the bundled safe renderer. Avoid copyright-infringing media acquisition or fabricated factual claims.
6. **Only stop for real blockers.** A `PREFLIGHT BLOCKED` result is a real blocker: relay its buyer message and stop. Ask one concise question if there are multiple indistinguishable voice/script candidates, missing/inaccessible required files, an unapproved external/privileged install, or a rights/accuracy issue that materially changes production. Otherwise proceed autonomously, including routine choices a human motion designer would make. Never ask “which style?”: pick the named look from the script (§4A).
7. **Deliver results, not instructions.** In a chat, present the MP4 from `/mnt/user-data/outputs/` (the source project stays in the sandbox; offer a zip of `src/` and `public/` only if asked). The buyer gets the short delivery message from **TALKING TO THE BUYER** below; the technical report (final MP4 path, source folder, resolution, FPS, audio duration, music source/mood arc, unresolved QC limitations) goes into the production notes file. The process may take time and still needs a supported computer; zero-prompt means **zero repeated creative briefing**, not zero software prerequisites or guaranteed rendering on every machine.

### Step 5 · Revisions

Any change the buyer asks for after the delivery (or during the look check): read `references/revisi.md` first. In short: `node <skill-dir>/scripts/riwayat.mjs simpan <project> "<the buyer's sentence>"` before changing anything; change only what was asked; check stills of what changed; render again (`npm run render -- --redo A-B` for a small local change); answer in 1–2 plain lines with the new MP4. "Balikin yang tadi" / "yang sebelumnya lebih bagus" → `riwayat.mjs pulihkan <project>` (or `daftar`, then `pulihkan <nomor>`), then render again. A visual revision never changes the buyer's voice. A taste revision (colours, pace, captions, music/SFX level, opening/closing) of a video made with a Preset Kreator → after delivering it, offer once to add it to the preset (`references/preset-kreator.md` §4 and §6); content revisions never touch the preset.

