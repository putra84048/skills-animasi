# Detail: Two doors, preset, langkah 1-5 lengkap — Kreatorlab Motion 3D

Teks asli SKILL-original.md. Buka dengan muse.read bila ringkasan di SKILL-original.md tidak cukup: aturan VO-tanpa-naskah, preset, naskah, revisi, dan cara bicara ke buyer.

## KREATORLAB FLOW — two doors (v2.2.0, highest priority)

This section decides how every conversation runs. It comes before every other rule in this file and in the references (the chat section above only decides where the film is rendered, and does not change the doors).

| Door | The buyer brings | Steps |
|---|---|---|
| **A · Ide** | only a topic or an idea; asks for a script, an idea or content ideas; pastes a script but has no voice yet; or sends the bare slash command | 1 Naskah → 2 Look check → 3 Voice → 4 Production → 5 Revisions |
| **B · Siap** | a VO file (with or without the script) — or a request for one of the wordless styles with its subject: TIPIKAL (a topic or their own types), NEKAT (a premise, "part 2"), BONGKAR (an object) | 4 Production → 5 Revisions (zero-prompt, exactly as before) |

- Pick the door from the first message; **never ask which door**. A buyer in Door A who sends a VO file at any point
  goes straight to step 4 with the script and look approved so far.
- **Door B is the zero-prompt promise:** a VO (+ script) and the slash command or a style name = the full go-ahead. No
  extra question, no look-check stop. Every rule, QA gate and pipeline in this file and in the style references is
  unchanged; Door A only adds steps in front of them.
- **A VO without its script is still Door B, in every style (light and classic ones included: ULIK, SKALA,
  INFRASTRUKTUR, PRECISION…).** The recording *is* the script: right after setup, get its words (Setup step 2 word
  timing → `npm run vo -- <audio>`, or the style's own transcribe step) and read them as the approved script. The
  topic, the object, the place, the numbers and the beats all come from those words. **While a VO is in the chat, never
  ask for a topic, an object, an idea or a script, never offer topic suggestions and never start NASKAH** — that is
  Door A, and the buyer has already finished it. The only exception: word timing really failed after its permitted
  retry (`WHISPER … FAILED`, not a sandbox block) → ask once for the script text to paste ("Biar pas sama suaramu,
  tempel teks naskahnya di sini ya"), never for a topic. A style named in the message wins; with none, choose it from
  the transcript. Words the transcriber misspells are corrected from context (brand names, numbers), not asked about.
- **What the buyer sent is never asked for again.** As soon as a VO, a script or an approved draft arrives, write it
  into the project: the script (or the VO's cleaned words) to `<project>/naskah.txt`, the VO copied into the project,
  and one line each in `<project>/BRIEF.md` (style, VO file, script source). After every finished step — reading a
  reference, setup, a check, a still — continue with the next step of the same film; before any question about
  content, look in the chat **and** in `naskah.txt` / `BRIEF.md` first. Reading a style reference or its examples
  never restarts the flow: its topic examples and "good topics" lists are for Door A only. A long pause or a summarised
  conversation changes nothing — the project files are the memory.
- TIPIKAL, NEKAT and BONGKAR are wordless by design (cards, captions, music, SFX), so their subject alone is complete:
  build straight away as their references say and offer a voice text at delivery. When Door A lands on one of them
  (NASKAH picked its formula), do steps 1–2, skip step 3 unless the buyer wants a narrator, then step 4.
- Where a style reference has its own topic-only / idea-only branch (write the script, show it, offer a TTS voice or a
  voice text, build without a narrator first), **Door A steps 1–3 replace that branch**; the reference's production
  steps stay as written.
- **Preset Kreator (the buyer's saved style, v2.2.0).** Before anything else in either door, look for one and read it:
  `node SKILL_DIR/scripts/preset.mjs cari <working folder>` (a preset shown in a Claude Project: write it to a file
  first), then `preset.mjs baca <preset>`. Follow [references/preset-kreator.md](references/preset-kreator.md). In this skill:
  a preset with a `motion-3d` section **locks the style** (NASKAH does not pick one, no other style is offered; a style
  the buyer names in this message still wins for this film) and applies its `catatan` (camera habit, pace, a
  recurring character or set). Door A then runs **1 → 3 → 4**: step 1 writes the script with the preset's `naskah`,
  `pembuka` and `penutup`; **step 2 (look check) is skipped** unless the buyer asks to see the opening first; step 3
  recommends the preset's voice; step 4 sets up and builds the whole film in the locked style. A preset without this
  section → the normal flow with the look check, then offer to add the section. Identity: **Brand kit** below. Every
  film builds the preset's `pembuka`, `penutup` and each `ciri_khas`; the stills you check before the final must show
  them. "Simpan preset" / "simpan gaya" (or the buyer liked a film made without a preset) → save one: references/preset-kreator.md §4; in
  the delivery name the preset once ("gaya CERDIK · Preset Kreator v2") and, without one, offer it in one last line.

**1 · Naskah.** Read [references/naskah/NASKAH.md](references/naskah/NASKAH.md) and follow it: the finished draft at
once + the numbered menu; ✅ → step 2. It replaces the separate script-writer skill (merged into this one — never send
the buyer to another skill) and the question chain of the old guided brief. NASKAH chooses the style from its Motion 3D
column; a style the buyer names always wins. NEGERI asks its inputs first (NASKAH says how); the special layouts
(CHRONICLE, STORYBOOK, NEKAT, NEGERI, TIPIKAL) are in [references/naskah/format-khusus.md](references/naskah/format-khusus.md).
A buyer who pastes a finished script without asking for a check: keep their words, take it as the approved draft and go
to step 2 (asking "cek / perbaiki" = NASKAH mode CEK). A classic-style idea where the buyer wants **no narration at all**
("musik aja") skips NASKAH: [references/guided-brief.md](references/guided-brief.md) › Music-only films.

**2 · Look check** — perintah per gaya: `detail/look-check-per-gaya.md`.

**3 · Voice** — prosedur lengkap (ElevenLabs, paste-ready, file per speaker): `detail/voice-elevenlabs.md`.

**4 · Production** = the Door B pipeline of the chosen style (below and in its reference). Before the approved script
goes into a story file (`naskah.txt`, `script.txt`, `story.json` lines / `"naskah"` / `"say"`, `story.ts`), **remove
every `[lowercase]` emotion tag** — the parsers read a line that starts with `[word]` as a direction line and would drop
the sentence; the tags belong only in the copy that is read aloud or pasted into ElevenLabs. UPPERCASE direction tags and
headers of the special layouts stay. Reuse the look-check data and extend it to the whole film; the real VO's timing
replaces the provisional one.

**5 · Revisions.** Read [references/revisi.md](references/revisi.md). Before changing anything, always
`node SKILL_DIR/scripts/riwayat.mjs simpan <project> "<the buyer's sentence>"`. Change only what was asked, check stills
of what changed, render again, report in one or two plain lines. "Balikin yang tadi" → `riwayat.mjs pulihkan <project>`
(or `daftar`, then `pulihkan <nomor>`) and render again. A visual revision never changes the buyer's voice.

**Talking to the buyer (both doors).** Casual Indonesian, short sentences, one thing per message. No file names,
commands or technical terms unless the buyer asks. A decision = short choices + one recommendation. Progress: at most one
line per change of stage.

