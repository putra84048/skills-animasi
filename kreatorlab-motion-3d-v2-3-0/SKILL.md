---
name: kreatorlab-motion-3d-v2-3-0
description: "Kreatorlab Motion 3D: cinematic 3D/stylized videos rendered on the buyer's own computer, needs Claude Code, not claude.ai chat. Two ways in: an idea or topic (writes the Indonesian script, a look check, the voice) or a VO + script (zero-prompt to the final). 29 styles: CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE (pop-art comic), STORYBOOK, CHRONICLE (history), BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK, PALUNG, SKALA (size comparisons), ULIK (tech cut open), INFRASTRUKTUR, RANCANG (problem-then-fix builds), PUSAKA (historic places), LIDI (stickman), RINTIS (a small business built and counted: modal, omzet, balik modal), TARKAM (football vs 11 absurd objects), PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE. 9:16 1080x1920 60fps (16:9 on request), auto QA. Use for 'video animasi 3D', 'bikin video dari VO ini', any style name or /kreatorlab-motion-3d. Flat 2D explainers, charts: Kreatorlab Motion Graphics. Own footage: Kreatorlab Video Editor."
---

# Kreatorlab Motion 3D — Master Director

Version: `2.3.0`. Twenty-nine signature styles (01 PIXELSTORY, 02 VOXELVERSE, 03 PRECISION, 04 PAPERWORLD, 05 INNERWORKS, 06 WORLDFORGE, 07 TIMEFORGE, 08 BUILDFORGE, 09 CINÉSTORY 3D, 10 CHARACTER FLOW, 11 PANELVERSE, 12 STORYBOOK, 13 CHRONICLE, 14 BEDAH, 15 CERDIK, 16 NEGERI, 17 TIPIKAL, 18 NEKAT, 19 BONGKAR, 20 KOTAK, 21 PALUNG, 22 SKALA, 23 ULIK, 24 INFRASTRUKTUR, 25 RANCANG, 26 PUSAKA, 27 LIDI, 28 RINTIS, 29 TARKAM). The skill ships a production kit: a Remotion + React Three Fiber project starter with a shared core library and render/QA scripts (`starter/`), plus reusable style engines, each with a technical example and a `KIT.md`, for PIXELSTORY, VOXELVERSE, PAPERWORLD, WORLDFORGE, TIMEFORGE, BUILDFORGE, CHARACTER FLOW and PANELVERSE (`kits/<style>/`; CHARACTER FLOW adds an automatic story director, PANELVERSE a comic engine directed per script), and eleven styles as complete projects of their own — CINÉSTORY 3D (`kits/cinestory/project/`: automatic director, world and object builder), STORYBOOK (`kits/storybook/project/`: picture-book director, paper engine, cast and page library), CHRONICLE (`kits/chronicle/project/`: history-script director, silhouette cast, sets, 3D relief maps), BEDAH (`kits/bedah/project/`: story director, realistic building site with the ground cut open, worker, parts for roofs and foundations, a pattern for adding parts), CERDIK (`kits/cerdik/project/`: story director with an automatic line-of-sight camera, round-head cast library, a set builder plus six ready worlds, CC0 photo-textured PRO look, vehicles, props, effects, crowds), NEGERI (`kits/negeri/project/`: daily-series director with a country remembered between episodes, chibi host + citizens, 19 buildings rising in stages and a parts language for new ones, counter and comment cards), TIPIKAL (`kits/tipikal/project/`: "tipe-tipe" sketch director, toon cast with real hands, six Indonesian sets, driving vehicles, type cards and reaction pops), NEKAT (`kits/nekat/project/`: escalating-challenge director, toy-clay duo, multiplying animal crowds, 13 tools, counter and PART series), BONGKAR (`kits/bongkar/project/`: teardown director that works out from an object.json how the object comes apart, mesh-checked exploded view, push-in to the core, reassembly loop, narration in disassembly order), KOTAK (`kits/kotak/project/`: "di kota ini…" rule stories with blocky avatars, any place built automatically) and PALUNG (`kits/palung/project/`: deep-sea dives with depth, scale props, creatures, a map globe and ice); PRECISION, INNERWORKS, SKALA and ULIK are built on the core (whose studio and post chain come from PRECISION) following their references; INFRASTRUKTUR is a kit added to the starter (`kits/infrastruktur/`: a script clock that keys the whole film from the narration, an outdoor stage, sites, vehicles, an overlay skin, and four structures — toll road, railway, lattice tower, girder bridge — each with a film); RANCANG is a kit added to the starter too (`kits/rancang/`: the script clock, a cut camera with one shot per beat, an overlay skin, low-poly people with poses, a building that opens in section with slabs, footings, furniture and plumbing, and one reference film). PUSAKA is a kit added to the starter too (`kits/pusaka/`: the script clock, a camera that reads a place like working drawings, the land — slope, forest, mist, a volcano —, two historic structures and two narrated reference films). RINTIS and TARKAM are added to the starter as well, as one kit (`kits/rintis/`, `--kit=rintis` or `--kit=tarkam`: a pastel toy diorama, a smooth toy cast, purchases that arrive in boxes, calculation cards, and a counting act — omzet, costs, payback, twist — driven by one numbers object, with two reference films; in the same kit, `src/kits/tarkam/`: a lit stadium with a confetti crowd, numbered players, a broadcast skin of score bug, two-line titles, pills and a statistics card, with one reference film). Recommended hardware: a Mac with Apple Silicon or a PC with a GPU. On every new machine run `npm run check-env` and `npm run smoke` before promising renders; without a usable GPU the render scripts switch to software rendering automatically (`.gl-mode` = `swangle`, very slow), so tell the buyer once that renders on this computer will take much longer. Treat references as art direction plus proven technique, never as a guarantee of a specific result. (Internal status — do not recite to buyers; see Door B › "Talking to the buyer".) Buyer-facing files next to this one: README.md (one page), PANDUAN.md (the full guide; it ends with the troubleshooting table "Kalau ada masalah" — read it when the buyer reports a problem), CHANGELOG.md, LICENSE.md, CREDITS.md (third-party licences), PRESET_KREATOR.md (the buyer's saved style and brand identity).

## KREATORLAB FLOW — two doors (v2.2.0, highest priority)

This section decides how every conversation runs. It comes before every other rule in this file and in the references.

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

**2 · Look check** (cheap, before any voice; skipped when a Preset Kreator holds this skill's style, see above). Set the project up as usual (Setup steps 0–2 below; on a machine's first
project this is where the one-line notice about the first download is said), build **only the opening beat** (the hook
+ the first 1–2 sentences) with provisional timing (≈ 2.5 spoken words per second), render 3 stills or the style's
contact sheet, check them yourself against the style's QA and fix what you see, then show the buyer the sheet with one
sentence on what the picture shows + "Udah sreg? Balas **gas**, atau bilang aja yang mau diganti." Changes here are cheap (no voice yet): apply
them and show again. "Gas", "lanjut", "oke", "sip" → step 3. Never render a full video at this step. Put the approved script in the story files with every
`[lowercase]` emotion tag removed (step 4 explains why). Per style:

| Style | Look check of the opening beat |
|---|---|
| STORYBOOK | The whole naskah → `stories/<id>/naskah.txt`; `node scripts/book-make.mjs <id> --plan`, then `--stills <the cover + the first page or two>` (no voice needed). |
| CHRONICLE | The whole naskah → `stories/<id>/naskah.txt`; `node scripts/make.mjs <id> --plan`, then `--stills <seconds in the first scene and the first map>` (no voice needed). |
| BEDAH | Parts the opening needs + `story.json` for the opening lines; `--plan` without warnings, then `node scripts/make.mjs <id> --stills <one time inside each opening shot>`. |
| CERDIK, NEGERI | `story.json` for the opening lines; `--plan` without warnings, `node scripts/make.mjs <id> --stills auto` and `--cast` (`out/<id>/tokoh.jpg`) — show the cast card with the stills, as their references already ask. |
| TIPIKAL, NEKAT | `story.json` for the header + the first type / the title + level 1; `--plan`, `--stills auto`, `--cast`. |
| BONGKAR | Model the object; `node scripts/make.ts <id> --look` (four sides) is the check, plus `--plan` and `--stills` for the assembled object and the first parts lifting. |
| KOTAK, PALUNG | `story.json` with `"naskah"` = the opening lines; `node scripts/make.mjs <id> --cek`, then `--stills` → `out/<id>/stills.jpg`. |
| CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE | These directors time everything from a voice. Under a throwaway id `<id>-cek`, make a **provisional offline voice of the opening lines only** with the project's `scripts/tts.mjs <opening.txt> public/audio/<id>-cek.mp3 --words=<story folder>/words.json`, direct that opening (CINÉSTORY: build only the places and objects it needs), then `make.mjs <story.json> --stills=…` (PANELVERSE: `pv-make.mjs <story.ts> --lint`, then `--stills=…`). |
| PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK, INFRASTRUKTUR, RANCANG, PUSAKA, LIDI, RINTIS, TARKAM | Their **look development** (production contract step 6: a 3–5 s render of the highest-risk element, stills against `references/quality-bar/`) is the look check: do it now, on the opening beat, before the voice. |

The provisional voice exists only to place the stills: it is never delivered, never reused in production (the real
film uses the real id and the real recording) and never explained technically to the buyer. It needs the offline macOS
voice (`check-env` reports it); without it, skip the look check for those three styles and say in one line that the
first pictures come with the video.

**3 · Voice.** One message, three choices, one recommendation (ElevenLabs when the script carries expression cues —
NASKAH's default —, own recording when the buyer removed them):
- **Rekam sendiri:** HP ±20 cm dari mulut, ruangan sepi, seluruh naskah sekali ambil → kirim filenya di chat ini.
- **ElevenLabs.** Connection, in this order: the **ElevenLabs connector** in this session (tools that list voices, turn
  text into speech and report a generation's status; pick them by what they do) = connected, no key; otherwise
  `node scripts/suara.mjs cek` in the project (a key on this computer, for Codex / Antigravity / no connectors).
  `node scripts/suara.mjs rencana <naskah> --tulis input/suara.json` lists the speakers (narrator + every `NAMA:` line,
  described by the naskah's `SUARA:` lines) and the credits (≈ 1 per character, model Eleven v4).
  Connected → "Aku buatkan langsung di ElevenLabs: ±<N> kredit dari akunmu", one proposed voice per speaker under the
  choices (`Narator → Sari · Pak Darto → …`, Preset Kreator voice first, speakers clearly different) + "Mau ganti suara?
  Sebut aja namanya."; generate only after that yes (the credits are the buyer's). Connector (tools like `creative_list_voices`
  with `languages: ["id"]`, `creative_generate_speech` with `estimate_only: true` first for the exact price, then model
  eleven_v4 and `generations_count: 1` — its default 2 doubles the cost —, one `flow_id` per film, results via
  `creative_get_generations` → `full_res_url`): one voice → the whole script at once, several speakers → one clip per turn of `suara.mjs rencana
  <naskah> --json` named `input/klip/NN-<speaker>.mp3`; read a background generation's status until done (never start
  it again meanwhile), download each audio link at once (links expire), check it is audio, then `node
  scripts/suara.mjs gabung <story folder>/vo.wav input/klip --naskah <naskah>`. Key: ids into `input/suara.json`, `node
  scripts/suara.mjs buat <naskah> <story folder>/vo.mp3 --suara input/suara.json --ya`. Then step 4.
  Not connected → "Sambungkan ElevenLabs sekali, cukup login (tanpa kunci)"; if picked: "Di aplikasi Claude buka
  **Customize → Connectors**, cari **ElevenLabs**, Connect, login, lalu balas **sudah** (kalau belum terbaca, mulai chat
  baru)." Never ask for a key while the connector route exists; only without connectors: "elevenlabs.io → Developers →
  API Keys → Create key (izin Text to Speech + Voices (Read), boleh User (Read), pasang batas kredit), tempel di sini" →
  `node scripts/suara.mjs kunci <key>` (kept only on this computer; never repeat it or write it into project files).
  No network to ElevenLabs here → a block headed `👉 Tempel ke ElevenLabs:` with the spoken lines and their expression
  cues only (no direction lines, headers or labels) + "pilih model Eleven v4 (atau v3), unduh MP3-nya, kirim ke sini" (several
  speakers: "pakai ElevenLabs Studio, satu suara per tokoh, export satu MP3").
- **Another voice site** (not ElevenLabs): give the spoken lines without expression cues and labels (other sites
  read brackets aloud); several speakers → one numbered block per turn (`01 · Narator`, `02 · Pak Darto`, …), each
  saved under its number.
- **Numbered pieces per speaker** (01-narator, 02-pak-darto, …) are fine as a recording: `node scripts/suara.mjs gabung
  <story folder>/vo.wav <files…> --naskah <naskah>` joins them (silence trimmed, voices levelled); check the printed
  order against the script's turns, then step 4.
- "Lepas ElevenLabs" / "hapus kunci" at any time → `node scripts/suara.mjs lepas`, then one line confirming it.
- **The third choice depends on the style:** CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE, STORYBOOK and CHRONICLE on a Mac →
  the offline voice for a draft (say a recorded voice sounds better; choosing it is the approval of text and voice their
  references require). BEDAH, CERDIK, NEGERI, KOTAK and PALUNG → "tanpa narator dulu" (captions + music + SFX paced from
  the text, as their references describe; when a recording comes later, run `--final` again). TIPIKAL, NEKAT, BONGKAR →
  no voice step (see above). Classic styles → a VO or music/SFX only (production contract step 3).
- Mark the recommended choice with ` (saran aku)` at the end of its line.
- **The buyer picks "rekam sendiri":** reply with exactly one line, "Siap, aku tunggu rekamannya ya. Kirim file suaranya
  ke sini kalau sudah." If the script has expression cues, put the spoken lines once more under it without them (one
  code block), so it reads cleanly aloud.
- One take for the whole script, never per scene (the intonation must flow). The recording's words must be the script's
  words — say so once.
- When the file arrives → step 4 without another question, with the approved script and look.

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

## Door B — ready material (zero-prompt, exactly as before)

Make the experience feel like a helpful creative assistant speaking to a buyer, never a developer-facing QA report. [references/guided-brief.md](references/guided-brief.md) keeps the onboarding principles, the friendly style table and the music-only path.

- **Use friendly Indonesian by default**, even when the user's short prompt is in English. Switch only when the user explicitly asks. No jargon, prompt templates or command-line details in conversational replies.
- Ask **one useful question at a time** and skip questions already answered. When a style obviously fits, select it quietly. Ask about style only when genuinely different directions fit or the user wants options. Use defaults for duration, format and mood.
- **Keep internal development notes internal.** Never volunteer registry entries, demo approvals, release gates, test results, version numbers or file names in normal onboarding. Answer honestly when asked about reliability or a missing capability; never guarantee results. Explain concrete blockers before committing time/resources.
- Classic styles (PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE, SKALA, ULIK, INFRASTRUKTUR, RANCANG, PUSAKA, LIDI, RINTIS, TARKAM) resolve the **voice-over checkpoint** before storyboard, look development or animation: supplied VO, or music/SFX-only. If VO is chosen, get and measure the real file before locking shot lengths. Before substantial work, recap the brief in 3–5 short lines and ask one confirmation (in Door A the approved script and look check are that confirmation; in Door B the VO is: say in one line what the film will show, taken from the VO's words, and keep going without a question). Do not install software or change files because of initial interest alone.
- If the user asks to see all styles, describe all twenty-nine briefly with the friendly table in guided-brief.md (all have a demo; none is promised as one-click).
- **CINÉSTORY 3D:** a voice-over plus a request for a CINÉSTORY / cinematic story film (e.g. "Buatkan video CINÉSTORY 3D dari VO ini: …") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/cinestory.md](references/cinestory.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, build the location, direct, check, render the final and deliver, then offer revisions. Without a VO → Door A.
- **CHARACTER FLOW:** a voice-over plus a request for a character video (e.g. "Buatkan video CHARACTER FLOW dari VO ini: …") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/characterflow.md](references/characterflow.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, direct, check, render the final and deliver, then offer revisions. Without a VO → Door A.
- **PANELVERSE:** a voice-over plus a request for a comic video (e.g. "Buatkan video PANELVERSE dari VO ini: …", "video komik pop dari VO ini") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/panelverse.md](references/panelverse.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, direct a film designed for this script (beat sheet, cast, sets, devices and at least one element of its own), check, render the final and deliver, then offer revisions. Without a VO → Door A.
- **STORYBOOK:** a narration (VO) with or without its picture-book script, plus a request for a storybook (e.g. "Buatkan video STORYBOOK dari naskah ini: … (VO: …)", "jadikan VO ini buku cerita anak / dongeng bergambar") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/storybook.md](references/storybook.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, write the naskah (pages, cast, what each page shows), check stills, render the final and deliver, then offer revisions. A script or an idea without a narration → Door A (its voice step offers the offline voice).
- **CHRONICLE:** a voice-over (with or without its history script) plus a request for a history documentary (e.g. "Buatkan video CHRONICLE dari VO ini: …", "video sejarah siluet tentang …") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/chronicle.md](references/chronicle.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, write the naskah (scenes, maps, cast, dates, sources), check stills, render the final and deliver, then offer revisions. A script without a VO, or only a topic → Door A: research it, write the naskah with its sources (NASKAH), and make a narration only after approval. Never invent facts.
- **BEDAH:** a voice-over (with or without its script) plus a request for a "how it's built" explainer (e.g. "Buatkan video BEDAH dari VO ini: …", "video bedah tentang pondasi rumah", a script in the "Kalau kamu… Tapi… Jadi…" pattern) is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/bedah.md](references/bedah.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, write the parts the topic needs and the story, check stills, render the final, read the flicker map and deliver, then offer revisions. A script without a VO, or only a topic → Door A; when the buyer picks "tanpa narator dulu", build without a narrator until they bring a voice.
- **CERDIK:** a voice-over (with or without its script) plus a request for a clever-trick story short (e.g. "Buatkan video CERDIK dari VO ini: …", "video tokoh kepala bulat tentang …", "cerita 'diketawain dulu, terbukti benar' tentang …") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/cerdik.md](references/cerdik.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, pick the world (or write one), write the story, check stills, run the preview QA, render the final and deliver, then offer revisions. A script without a VO, or only a topic → Door A (the cast card goes with the look check); when the buyer picks "tanpa narator dulu", build without a narrator until they bring a voice. Buyers can choose, change and save the characters (kartu tokoh, `tokoh-*.json`) — cerdik.md › Tokoh.
- **NEGERI:** today's inputs (day, follower count, top comments, what wins) and/or a voice-over plus a request for the participatory country series (e.g. "Buatkan video NEGERI hari 4: follower 31.200, komen teratas …", "lanjut negara netizen hari berikutnya", "video bikin negara dari nol dari VO ini") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/negeri.md](references/negeri.md): no recap, no confirmation, no setup-permission or preview-approval stop; continue the series' world, map the winning comment to a building (or design one), write the episode, check stills, run the preview QA, render the final (it writes the day into the series) and deliver with tomorrow's hook. With inputs but no VO → Door A: the script (NASKAH) and the cast card + opening stills (look check) are shown before the build, as negeri.md already requires. The leader is saved for the series (kartu tokoh, `tokoh-*.json`) — negeri.md › Tokoh.
- **TIPIKAL:** a request for a "tipe-tipe …" comedy short (e.g. "Buatkan video TIPIKAL tentang tipe-tipe orang di kondangan", "video tipe-tipe penumpang angkot", with or without the buyer's own types or VO) is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/tipikal.md](references/tipikal.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, write the types (topic only), pick the set (or write one), cast, write the story, check stills, run the preview QA, render the final and deliver, then offer revisions. Wordless by default — never add a synthetic narrator. Buyers can choose, change and save the characters (kartu tokoh, `tokoh-*.json`) — tipikal.md › Tokoh.
- **NEKAT:** a premise and/or voice-over plus a request for an escalating-challenge short (e.g. "Buatkan video NEKAT: Bisa gak Bu Sri ngusir ayam tetangga dari jemuran? Tiap diusir ayamnya nambah.", "video tantangan bersambung …", "bikin part 2-nya") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/nekat.md](references/nekat.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, write the title question, levels and ending, cast the duo, check stills, run the preview QA, render the final and deliver. A premise alone is enough: build straight away (no script stop). Wordless by default (captions, music, SFX); a buyer VO is used as given. The duo can be chosen, changed and saved (kartu tokoh, `tokoh-*.json`); a later part continues the counter — nekat.md › Tokoh.
- **BONGKAR:** a request to take an object apart (e.g. "Buatkan video BONGKAR setrika", "video bongkar kipas angin, isinya ada berapa part?", "exploded view blender"), with or without a VO, is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/bongkar.md](references/bongkar.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, model the object's parts (four-side look check), plan the disassembly until the tembus check passes, check stills, run the preview QA, render the final and deliver. Wordless by default; offer the generated narration at delivery, and lock a buyer's VO to the part names.
- **PALUNG:** a deep-sea / ocean mystery voice-over (with or without its script) plus a request for that style (e.g. "Buatkan video PALUNG dari VO ini: …", "video misteri laut dalam tentang suara Bloop", "video kedalaman laut dari VO ini") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [kits/palung/KIT.md](kits/palung/KIT.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, write the story, check stills, render the final and deliver. A script without a VO, or only a topic → Door A (true facts only; NASKAH checks them); when the buyer picks "tanpa narator dulu", the film runs on captions + music + SFX as KIT.md says.
- **KOTAK:** a 'Di kota ini…' rule-story voice-over (with or without its script) plus a request for that blocky-avatar style (e.g. "jadikan VO ini video KOTAK: …", "video gaya game kotak-kotak 'di kota ini…' dari VO ini") is a complete brief and the go-ahead. Follow the zero-prompt workflow in [references/kotak.md](references/kotak.md): no recap, no confirmation, no setup-permission or preview-approval stop; set up, write the story (any place is built automatically), check stills, render the final and deliver. A script without a VO, or only an idea ("Buatkan video KOTAK: di kota ini semua orang wajib tersenyum") → Door A; when the buyer picks "tanpa narator dulu", the film runs on captions + music + SFX as kotak.md says.
- A complete brief goes straight to the production contract; continue through preview and revisions in chat.

## Style selection

Read [references/style-registry.md](references/style-registry.md) first, then **only** the selected style reference plus [references/quality-gates.md](references/quality-gates.md), to avoid blending aesthetics.

| Style | Reference | Kit in this skill |
| --- | --- | --- |
| PIXELSTORY | [pixelstory.md](references/pixelstory.md) | `kits/pixelstory` (+ fonts in `public/`) |
| VOXELVERSE | [voxelverse.md](references/voxelverse.md) | `kits/voxelverse` |
| PRECISION | [precision.md](references/precision.md) | core (studio, post, slab, materials were extracted from PRECISION) |
| PAPERWORLD | [paperworld.md](references/paperworld.md) | `kits/paperworld` |
| INNERWORKS | [innerworks.md](references/innerworks.md) | core only |
| WORLDFORGE | [worldforge.md](references/worldforge.md) | `kits/worldforge` |
| TIMEFORGE | [timeforge.md](references/timeforge.md) | `kits/timeforge` |
| BUILDFORGE | [buildforge.md](references/buildforge.md) | `kits/buildforge` (+ `scripts/buildforge-check.ts`) |
| CINÉSTORY 3D (09) | [cinestory.md](references/cinestory.md) (+ [cinestory/](references/cinestory/)) | `kits/cinestory` (a project of its own: `--kit=cinestory`) |
| CHARACTER FLOW (10) | [characterflow.md](references/characterflow.md) (+ [characterflow/](references/characterflow/)) | `kits/characterflow` (+ automatic director, `scripts/make.mjs`) |
| PANELVERSE (11) | [panelverse.md](references/panelverse.md) (+ [panelverse/](references/panelverse/)) | `kits/panelverse` (+ story kit, lint, `scripts/pv-make.mjs`) |
| STORYBOOK (12) | [storybook.md](references/storybook.md) (+ [storybook/](references/storybook/)) | `kits/storybook` (a project of its own: `--kit=storybook`, `scripts/book-make.mjs`) |
| CHRONICLE (13) | [chronicle.md](references/chronicle.md) (+ [chronicle/](references/chronicle/)) | `kits/chronicle` (a project of its own: `--kit=chronicle`, `scripts/make.mjs`) |
| BEDAH (14) | [bedah.md](references/bedah.md) | `kits/bedah` (a project of its own: `--kit=bedah`, `scripts/make.mjs`) |
| CERDIK (15) | [cerdik.md](references/cerdik.md) | `kits/cerdik` (a project of its own: `--kit=cerdik`, `scripts/make.mjs`) |
| NEGERI (16) | [negeri.md](references/negeri.md) | `kits/negeri` (a project of its own: `--kit=negeri`, `scripts/make.mjs`, `series/<name>/world.json`) |
| TIPIKAL (17) | [tipikal.md](references/tipikal.md) | `kits/tipikal` (a project of its own: `--kit=tipikal`, `scripts/make.mjs`) |
| NEKAT (18) | [nekat.md](references/nekat.md) | `kits/nekat` (a project of its own: `--kit=nekat`, `scripts/make.mjs`, `series/<name>/state.json`) |
| BONGKAR (19) | [bongkar.md](references/bongkar.md) | `kits/bongkar` (a project of its own: `--kit=bongkar`, `scripts/make.ts`, `stories/<id>/object.json`) |
| KOTAK (20) | [kotak.md](references/kotak.md) | `kits/kotak` (a project of its own: `--kit=kotak`, `scripts/make.mjs`, `stories/<id>/story.json`) |
| PALUNG (21) | [KIT.md](kits/palung/KIT.md) | `kits/palung` (a project of its own: `--kit=palung`, `scripts/make.mjs`, `stories/<id>/story.json`) |
| SKALA (22) | [skala.md](references/skala.md) | core only, light style (pilot film: `references/skala-example.tsx`; `--kit=skala`) |
| ULIK (23) | [ulik.md](references/ulik.md) | core only, light style (pilot films: `references/ulik-example.tsx` termos, `references/ulik-helm-example.tsx` helmet with VO; `--kit=ulik` adds its fonts) |
| INFRASTRUKTUR (24) | [infrastruktur.md](references/infrastruktur.md) | `kits/infrastruktur` (added to the starter by `--kit=infrastruktur`: script clock, outdoor stage, sites, vehicles, skin, four structures with example films `TolPreview` / `RelPreview` / `MenaraPreview` / `JembatanPreview`; read its `KIT.md`) |
| RANCANG (25) | [rancang.md](references/rancang.md) | `kits/rancang` (added to the starter by `--kit=rancang`: script clock, cut camera, skin, low-poly people, a building that opens, basements and pits, places, plumbing, two reference films `TorenPreview` / `BasementPreview` (+ `…Final`) made from unrelated scripts; read its `KIT.md` › What the script decides; scene QA with `--concurrency=1`) |
| PUSAKA (26) | [pusaka.md](references/pusaka.md) | `kits/pusaka` (added to the starter by `--kit=pusaka`: script clock, working-drawing views with motivated moves and "ganti lembar" handovers, time rail, engineer's measure, the land, a terraced temple and a colonial office with a water basement, two narrated reference films `BesakihPreview` / `LawangSewuPreview` (+ `…Final`); pass the film's cuts to `render-final --cuts=`; read its `KIT.md`) |
| LIDI (27) | [KIT.md](kits/lidi/KIT.md) (its second half is the style reference) | `kits/lidi` (added to the starter by `--kit=lidi`: the drawn figure with hands that reach and hold, the painted 3D set, the flowing camera `alur`, the finishing chain `Pasca` (ink, lens, grade), two reference films `WarungPreview` / `RondaPreview` (+ `…Final`, `…Blur`); `scripts/lidi-blur.mjs` for the final with motion blur; pass the film's `potong` times to `render-final --cuts=`) |
| RINTIS (28) | [KIT.md](kits/rintis/KIT.md) (its first half: kit map + style reference) | `kits/rintis` (added to the starter by `--kit=rintis`: the muted toy diorama, the cast, `DariDus`, cards and captions, the shared counting act `hitung.tsx`, two reference films `EsTehPreview` / `LaundryPreview` (+ `…Final`, `…FinalHD`), `scripts/potong.mts` for cut and still times; scene QA with `--concurrency=1`) |
| TARKAM (29) | [KIT.md](kits/rintis/KIT.md) (its second half) | `kits/rintis`, the kit it shares with RINTIS (added to the starter by `--kit=tarkam` or `--kit=rintis`, into `src/kits/tarkam/`: the stadium, players, ball and goals, the example opponent, the broadcast skin, one reference film `KipasPreview` (+ `KipasFinal`, `KipasFinalHD`), `scripts/potong.mts`) |

Infer the style from the idea and describe the look in one sentence; do not make the buyer learn style names. PIXELSTORY = 2.5D pixel-art characters; VOXELVERSE = voxel miniature worlds; PRECISION = one product's premium CGI/exploded view; PAPERWORLD = handcrafted paper diorama stories; INNERWORKS = opening a machine to show how it works; WORLDFORGE = exploring a whole 3D environment/world; TIMEFORGE = **one object physically evolving through dated eras**; BUILDFORGE = **a structure assembled piece by piece**; CINÉSTORY 3D = **a voice-over told as a cinematic 3D short film**: people acting in a place built for the story (an office at night, a shop, a street, a coast), film-like cameras, mood light, captions; CHARACTER FLOW = **expressive 3D characters acting out a relatable voice-over** (everyday life, psychology, school, work, friends, family, habits, night thoughts, "what if" situations) in a campus walkway, a bedroom, a classroom, an office, a café or a living room — several of them in one video — with 1–2 people per place; PANELVERSE = **a voice-over told as a living retro pop-art comic**: thick ink, halftone dots, flat pop colours, panels that slam, split, expand into 3D scenes and shatter, comic lettering and sound effects — for relatable stories, twists and jokes told in beats ("pernah ga…", overthinking, ekspektasi vs realita, "padahal…"); STORYBOOK = **a children's story told as a real paper picture book** on a table under a reading lamp: cover, page turns, painted cut-paper pictures with paper puppets and animals, the text printed under each picture — for dongeng, bedtime stories, fables, moral tales; CHRONICLE = **a history told as a 3D silhouette documentary**: warm 3D places lit from behind, people as black silhouettes with coloured contours for the named roles, a 3D relief map with routes and pins, big dates, counters and sources — for historical figures, kingdoms, wars, exiles, disasters, origins of places; BEDAH = **an everyday built thing explained as a chain of problems and fixes** ("Kalau kamu… Tapi… Jadi kamu…"): a real-looking sunny building site in a village, the ground cut open so the soil and foundations show in section, a worker in a caping doing the job, each new part arriving on its sentence and named with a pinned label, white marker arrows — for roofs, foundations, walls, floors, wells, roads; CERDIK = **a clever trick or a hidden reason told as a quick little story** in the 'laughed at, then proven right' pattern: big round white heads with drawn faces and thin stick limbs, in saturated detailed 3D worlds (a stilt-house village, a market, a fishing beach, a home, a palace), one fast narrator, a cut every ~2 s, one-word captions, a glow on the thing that matters, cutaways inside objects — for science and engineering tricks, folk wisdom, inventions, history anecdotes with a twist; NEGERI = **"bikin negara dari nol": a daily numbered series where followers become citizens and the top comment becomes the next building** — a chibi leader (president, queen, village head…) in a clean low-poly game world, a population counter rolling while tents and houses spread, comment cards read out, the requested building rising stage by stage, commenters' names on new houses, a small comic drama with the citizens, "Besok bangun apa? Komen!"; the country is remembered between episodes; TIPIKAL = **"tipe-tipe orang …" relatable comedy sketches**: a topic everyone knows (riding a motorbike, an exam, a wedding, the office, breaking the fast) split into 3–5 numbered types, each a 3–6 s vignette with a visual punchline — chunky toon people with drawn faces in detailed Indonesian 3D sets (street + traffic light, kampung alley + warung, classroom, office, wedding tent, living room), scooters, bikes and cars, reaction faces, "?" / "!" pops, comic sound words, a persistent header and themed type cards, ending on "Kamu tipe yang mana?" — wordless by default; NEKAT = **a recurring duo vs. an animal that multiplies every try**: one absurd challenge that escalates level by level ("Bisa gak Pak Darto ngusir Si Oren? Tiap diusir… kucingnya nambah") with an on-screen counter (×N), sillier and sillier tools, a twist ending and PART cliffhangers, in soft toy-clay 3D (alley, garden + coop, school yard), wordless by default, the series' counter carried to the next part; BONGKAR = **an everyday object takes itself apart into labelled parts** ("bongkar rice cooker, isinya ada berapa part?"): a clean studio, screws spinning out, parts lifting away outer to inner into an exploded view with a rolling "n / N part" counter and label chips, a push-in on the part that makes it work, then everything flies back together and loops — for appliances, tools, gadgets, toys; PALUNG = **a deep-sea mystery told as one continuous dive**: a yellow bathyscaphe going down past a depth ruler, familiar things hung upside-down for scale (Monas, Burj Khalifa, Everest), whales, a giant anglerfish, squid and glowing jellyfish in the lamp light, a stylised globe with map points and spreading sound rings, an iceberg cracking from below, big titles for numbers and a question at the end — for ocean depths, trenches, mysterious sea sounds, sea creatures, icebergs; ULIK = **an everyday thing opened up in one continuous take** ("kok bisa…", "kenapa…", "A vs B, beda di mana?"): a warm lived-in 3D place (kitchen, bedroom, garage, street), the camera never cuts and flies from the situation into the object, A-vs-B number cards with a DIPERCEPAT clock, the object cut open on its line (a wedge peels away, a block lifts out, a casing slides off, a zoom down to a grid), layers named one per sentence with yellow pills, the mechanism drawn as glowing arrows on the cut, a header re-titled every beat, word captions with the spoken word highlighted, ILUSTRASI and dated source tags, and a summary checklist card — for how household things, gadgets and appliances work, buying questions, and myths checked by cutting the thing open; INFRASTRUKTUR = **something huge and built explained where it stands** ("jalan tol kok nggak ambles?", "kenapa rel ada celahnya?", "menara segini tinggi kok nggak roboh?"): a clean daylight diorama of Indonesia at real proportions, a drone that finds the place and drops beside the vehicle that loads it, the ground cut open in front of you (the near block sinks away), layers named one per sentence with dimension brackets, the load drawn spreading down the section, one construction detail lifted out, slate cards with one orange accent and a sourced summary — for roads and toll roads, railways, bridges and viaducts, towers and pylons, dams, tunnels, embankments, ports; RANCANG = **something the viewer wants to build, designed in front of them one problem at a time** ("kalau kamu punya rumah, terus kamu pasang toren di atap…", "kalau kamu mau bikin kolam di atap gedung…"): a bright low-poly neighbourhood, low-poly people who react, the building opened from the front like a doll's house so rooms, slabs, beams, columns and footings show in section, a header that names every beat MASALAH / KENAPA? / SOLUSI with one keyword on a colour block, a hard cut on every beat, the failure shown (it sags, leaks, overflows, turns green) and the part that fixes it popping in with a label, a ×N zoom into the material, card-less word captions, ending on "Selamat, kamu punya …" — for rooftop tanks and pools, basements, ponds, septic tanks, wells, houses on slopes, kost plumbing, roofs that leak. PUSAKA = **one historic place that still stands, and the one thing that happened to it** ("kenapa pura ini selamat?", "gedung seribu pintu kok sejuk tanpa AC?"): built to scale from countable parts, found from far away on a long lens, then read like a set of working drawings (elevation, section, plan) with a time rail of its years, gold measuring lines with sourced numbers, the ground or the building cut open on the sentence that explains the cause, and views that hand over under a sweeping sheet — for temples, candi, forts, palaces, old offices and stations, ships, old bridges. Prefer PUSAKA over CHRONICLE when the story stays at one fully modelled place (CHRONICLE is silhouettes, maps and many scenes), over INFRASTRUKTUR when the subject is a heritage building and its history rather than how a modern structure carries load, and over TIMEFORGE / BUILDFORGE when the film is not a construction time-lapse. Prefer RANCANG over BEDAH when the story is the owner's chain of failures and fixes on a finished building with people reacting and a MASALAH / KENAPA? / SOLUSI header (BEDAH is a realistic site where a worker places parts), and over INFRASTRUKTUR when it is a private building or installation designed step by step rather than public infrastructure explained by one section. Prefer INFRASTRUKTUR over ULIK when the subject is bigger than a table (a structure on a site, at metre scale) and over BEDAH when it is public infrastructure explained by section and loads rather than a house built step by step by a worker; over BUILDFORGE when the point is why it holds, not the order it is assembled in. Prefer BONGKAR over INNERWORKS when the point is what the object is made of (parts, count, exploded view) rather than how it works while running, and over PRECISION when it is an everyday object taken apart rather than a premium product ad. Prefer BEDAH over BUILDFORGE when the script explains why each step exists (BUILDFORGE assembles a whole building in sequence), and over INNERWORKS when the subject is built on a site rather than a machine opened up. Prefer CERDIK over CHARACTER FLOW when the story is a trick with a twist (mocked, then proven right) rather than relatable feelings, and over BEDAH when it is told as a story with characters rather than as building steps. Prefer NEGERI over WORLDFORGE / BUILDFORGE when the audience decides what gets built and the video is one day of a numbered series (counter, comment cards, host). Prefer TIPIKAL over CHARACTER FLOW when the idea is a list of recognisable types ("tipe-tipe …", "jenis-jenis …", "kamu tipe yang mana") rather than one voice-over about a feeling, and over PANELVERSE when the joke is a set of types shown as little 3D scenes. Prefer NEKAT over CERDIK when the joke is a rule that gets worse every try ("tiap diusir malah nambah") with a counter, levels or PART n rather than a clever trick proven right. Prefer STORYBOOK over PAPERWORLD when the buyer wants a book read aloud (pages, printed text) rather than a standing pop-up world, and CHRONICLE over CINÉSTORY when the story is real history moving between dated events and places. Prefer CINÉSTORY when the VO tells a story or an event in a specific place (mystery, horror night, a "what if" through someone's day) and CHARACTER FLOW for relatable character acting in those everyday places (it needs no world to be built). Prefer TIMEFORGE over PRECISION when changes between historical designs are the story; WORLDFORGE for inhabited environments; BUILDFORGE when construction itself is the subject; INNERWORKS for how a finished machine works inside (ULIK when it is an everyday thing explained in its real place with captions, tags and a verdict, rather than a studio miniature); SKALA for "seberapa besar / kalau ditumpuk / kalau dijajarkan" size comparisons (PALUNG when the size is a depth dive); LIDI = **flat drawn stick people acting inside a built 3D world** (ink on every edge, bold colour, a camera that keeps travelling, word captions) for a true-story hook, a scam, a small history or a comedy skit — choose it when the buyer says "stickman", "orang lidi", "2D di dunia 3D" or shows that look. RINTIS = **a small business built in front of the viewer and then counted** ("kalau kamu beli gerobak…, terus kamu jual…, kamu udah berhasil bikin…"): a pastel toy diorama on a wooden deck, each purchase falling in as a box and coming out of it, three "Tapi… Jadi…" rounds where a visible problem gets a fix that raises the day's income, coins stacking, calculation cards at the top, then a cream studio where the month's omzet is a yellow block that every cost is cut from, a tray of months for balik modal, a balance for the twist, ending on "Mau bikin bisnis apa lagi?" — for kedai, warung, laundry, kos, rental, fotokopi, bengkel, any "hitung-hitungan usaha". TARKAM = **a football-broadcast parody where a big club loses to eleven things that cannot play** ("MU vs 11 kipas angin"): a stadium with a confetti crowd, numbered toy players, a score bug, big two-line titles, the opponent's three traits, its formation from above, incidents minute by minute that each come from what the object really does, a statistics card where the losers had 100 % possession, and "Setuju?" — for absurd match episodes and series. Prefer RINTIS over RANCANG when the story is money (what it costs, what it earns, when the capital is back) rather than why a structure fails and how it is fixed, and over ULIK / SKALA when numbers are the subject of a business rather than of an object. Prefer TARKAM over TIPIKAL / NEKAT when the joke is a match with a score, minutes and commentary.

**Outside the product's scope:** flat 2D explainers, infographics/data charts, kinetic-typography-only videos, slideshow edits of photos, live-action editing, talking heads. Say kindly that Kreatorlab Motion 3D makes cinematic 3D/stylized scenes; offer the closest style if one genuinely fits (e.g. an explainer about a machine → INNERWORKS), otherwise say it is not the right tool rather than forcing a style.

**Preview rounds (the one expectation you do set).** CHARACTER FLOW, CINÉSTORY, PANELVERSE, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK and PALUNG are the exception: their directors check stills themselves and deliver the final directly; revisions come after. For the other styles: every new idea is an original film, so say once, in one plain Indonesian sentence, that the first preview usually gets one or two rounds of refinement before the final (buyers read the same in PANDUAN.md); for PRECISION and INNERWORKS, which have no dedicated engine, plan for the second round from the start. Do not repeat it or turn it into a technical report.

Never promise features a reference lists as unsupported (e.g. WORLDFORGE has no water/forest/animal/crowd systems; BUILDFORGE rules fit simple orthogonal buildings; construction animation is not engineering instruction; future designs are speculative). "Unsupported" means there is no ready system — it is not a reason to steer the buyer to another topic: when the script needs it, build what can be built for this film, say plainly what is simplified, and budget the extra stills round.

## Setup and the production kit

Read [references/production-kit.md](references/production-kit.md) before writing code, and its last section (Environment setup and troubleshooting) before the first render on a machine. In short:

0. **Missing tools are installed for the buyer (local computer only — skip in a claude.ai chat).** First command on a machine, before `new-project.mjs`: macOS/Linux `bash SKILL_DIR/scripts/setup-tools.sh node=22.18 ffmpeg`, Windows `powershell -NoProfile -ExecutionPolicy Bypass -File SKILL_DIR\scripts\setup-tools.ps1 node=22.18 ffmpeg`. When everything is already there it only checks (under a second, changes nothing — the usual case in Claude Code). When something is missing it installs exactly that (Node 22 + npm, FFmpeg + ffprobe; `whisper` and `python` are accepted too) into `~/.kreatorlab` from conda-forge through micromamba: no admin rights, no password, no Homebrew or winget, about 1–3 minutes and 150–600 MB. Before that first install tell the buyer in one plain sentence what is installed and ask once; never send the buyer to a terminal, nodejs.org or Homebrew. Last line: `KREATORLAB TOOLS READY` → if a `PATH PREFIX` line was printed, start **every** later shell command of this session with it (new terminals get it automatically); `KREATORLAB TOOLS NEED NETWORK PERMISSION` (exit 11) → re-run once with network permission and `KREATORLAB_ESCALATED=1` (see **Other coding agents**); `KREATORLAB TOOLS FAILED: …` → tell the buyer the reason in plain words and stop. A sandbox exit 11 means: re-run setup-tools itself with permission **before any other step** — do not move on because some system Node/FFmpeg seems to work. `new-project.mjs` repeats this check (exit 11 with the same agent instructions, and with `KREATORLAB_ESCALATED=1` it installs what is missing), so a skipped Step 0 is caught there.
1. Inspect the current folder. If there is no suitable Kreatorlab project, ask permission (CHARACTER FLOW, CINÉSTORY, PANELVERSE, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK, PALUNG: no question, see their references; every style with a VO in Door B: no question either; in Door A the look check is where this happens), then `node SKILL_DIR/new-project.mjs <folder> --kit=<style>` — it copies `SKILL_DIR/starter/` plus the style's kit (`kits/<style>/src/` into `src/`, `scripts/` into `scripts/`, `public/` into `public/`) with Node only, so no shell copy permissions are needed. The starter's and kits' source ships packed (`PACKED_SOURCE*.txt`, to stay under the app's 200-file skill upload limit): never copy those folders by hand. PRECISION and INNERWORKS have no kit folder: `--kit=precision` / `--kit=innerworks` set up the starter alone (their films are built on `src/core`). CINÉSTORY, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK and PALUNG are different: `--kit=cinestory|storybook|chronicle|bedah|cerdik|negeri|tipikal|nekat|bongkar|kotak|palung` copies `kits/<style>/project/` instead of the starter (marked with `kreatorlab-kit.json`), and such a project never takes another style's kit (use a new folder per style). Read that kit's `KIT.md`; on the first project on a machine, register the kit's example as a composition and check its stills once before building the buyer's film. `SKILL_DIR` is the folder containing this file.
2. `npm ci`, `npm run check-env`, then `npm run smoke`. **Word timing (every style that uses a VO):** when `check-env` reports whisper.cpp missing, run `node SKILL_DIR/scripts/setup-whisper.mjs` yourself before transcribing — it installs `whisper-cli` (through `setup-tools`, on macOS, Windows and Linux, no admin; an existing Homebrew `whisper-cpp` is reused) and downloads the ≈550 MB model once, then prints `WHISPER READY`. Never send the buyer to a terminal for it and never ask for the script text before trying it. `WHISPER NEEDS NETWORK PERMISSION` (exit 4) → re-run it once with network permission (see **Other coding agents** below). `WHISPER NOT AVAILABLE` (exit 3) → then ask once for the VO text. Then and **look at** `out/smoke/_sheet.jpg`. Do not plan or promise renders until the smoke stills are correct. First setup downloads ≈370 MB of packages and ≈170 MB headless Chrome (≈1.2 GB on disk per project after the first render, plus a bundler cache in `node_modules/.cache` that can grow past 1 GB and is safe to delete) — tell the buyer once, in plain words: in Door B and the zero-prompt styles as a one-line notice (no question); in Door A the ✅ on the script is the go-ahead, so it is a one-line notice too; only an otherwise unprompted setup (the classic styles' production contract) asks first.
3. Build the film on `src/core` (camera tracks, rig, post chain, studio or outdoor stage, materials, slab/lathe geometry, overlay + projector, VO). Reuse kit engines; never copy a demo's story, cast, product, geometry, set, numbers or timings — also when the buyer's topic is the same as an example's: the buyer gets their own film, not the demo with new words.
4. Use `npm run vo -- <audio>` for real VO timing and key the film from the script clock: `voice(SCRIPT, vo.words)` in `src/core/film/naskah.ts` → `const T = { … S.at("a phrase") … }`, then every cut key, event, label, caption (`S.caps()`) and sound cue is written from `T`, never as a bare second — a re-recording or an edited script then moves the whole film (films made before v2.2.0 with typed seconds: move them to the clock when they are next revised). The creator's own seed is in `src/ciri.json` (written by `new-project.mjs`, read through `src/core/film/ciri.ts`): styles that draw their look from it (ULIK, SKALA, INFRASTRUKTUR, RANCANG, the set builders) keep the project's look — never reset it to 0 or to an example's. (CHARACTER FLOW and CINÉSTORY: `node scripts/transcribe.mjs <audio> --id=<id>` + `scripts/make.mjs`; PANELVERSE: `pv-align.mjs … --out=src/pv-stories/<id>/words.json` + `scripts/pv-make.mjs`; STORYBOOK: `scripts/book-make.mjs <id>` and CHRONICLE: `scripts/make.mjs <id>` read `stories/<id>/naskah.txt` + `vo.*`; BEDAH, CERDIK, NEGERI, TIPIKAL and NEKAT: `scripts/make.mjs <id>` reads `stories/<id>/story.json` + `vo.*`; BONGKAR: `node scripts/make.ts <id>` reads `stories/<id>/object.json` + `naskah.txt` + `vo.*` — see their `KIT.md`.)
5. Previews: `npx remotion render <Preview> …`; finals: `npm run render:final -- --comp=<Final> --out=… --vo=… --offset=… --cuts=<planned cut seconds>` (segmented, restartable, −14 LUFS master; it runs the QA gate first — see below).

## Production contract

CHARACTER FLOW, CINÉSTORY, PANELVERSE, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK and PALUNG follow their own zero-prompt contracts in [references/characterflow.md](references/characterflow.md), [references/cinestory.md](references/cinestory.md), [references/panelverse.md](references/panelverse.md), [references/storybook.md](references/storybook.md), [references/chronicle.md](references/chronicle.md), [references/bedah.md](references/bedah.md), [references/cerdik.md](references/cerdik.md), [references/negeri.md](references/negeri.md), [references/tipikal.md](references/tipikal.md), [references/nekat.md](references/nekat.md), [references/bongkar.md](references/bongkar.md), [references/kotak.md](references/kotak.md) and [kits/palung/KIT.md](kits/palung/KIT.md) (story data, direction, stills QA, final, automated + visual QA); the steps below apply to the other styles.

1. **Inspect** the project and inputs; preserve unrelated files. Scaffold from the starter only with permission.
2. **Brief:** message, audience, duration, style, one visual idea — with a VO, all of it is read from the VO's words (transcribe first), never asked. Defaults: 9:16; preview 540×960 @ 30 FPS; final 1080×1920 @ 60 FPS; bright, readable art direction. Landscape only on request (see Format below).
3. **VO decision (required):** (a) VO chosen and a readable file received, or (b) music/SFX-only explicitly chosen. Never add a synthetic narrator by default.
4. **Audio-led timing:** use the measured duration, pauses and phrases; choose the VO offset per recording (never reuse a demo's offset). If the desired length conflicts with the audio, explain and ask; never speed up, pitch-shift or trim narration silently.
5. **Direct:** concise treatment, object/character sheet, palette, shot list, transitions, strongest final image, cause and effect.
6. **Look development:** after confirmation, a 3–5 s render of the highest-risk element. Inspect stills against the style's row in `references/quality-bar/` (sheet-classic.jpg / sheet-story.jpg, rows listed in `references/quality-gates.md` › Quality bar sheets); iterate until the same quality class.
7. **Preview:** the whole film when it is 20 s or shorter, otherwise a representative 15–20 s section (or the full VO length when requested), at 540×960 @ 30. Inspect stills at every important beat and transition midpoint; run the QA gate on the preview composition (tag the solids first) and fix every FAIL before showing it. Ask for approval before the final.
8. **Final:** 1080×1920 @ 60 MP4 (landscape on request: 1920×1080 @ 60), VO muxed at its offset, audio −14 LUFS integrated, true peak below −1 dBFS — through `render:final` with `--cuts` **and `--sound`**, so the QA gate runs before and after and the film's own sound plan (music + room + SFX, `src/core/sound/plan.ts`, [production-kit.md › Sound](references/production-kit.md)) sits under the VO. Never deliver a classic or light style with the voice alone unless the buyer asked for that (`--no-sound`). Verify with ffprobe, silencedetect sync against the source, and frames extracted from the MP4.
9. **Determinism:** everything from `useCurrentFrame()`/`useVideoConfig()`; `ThreeCanvas` from `@remotion/three`; no independent `useFrame` animation, wall clocks, unseeded randomness or CSS autoplay.
10. **Report** honestly what was verified, what was not, and how to reproduce; never claim a file exists without checking.

## QA gate: no tembus, no kedip, no loncat (every style)

Buyers look frame by frame: a hand through a cup, a limb that snaps for one frame, a part that pops, a z-fight that
shimmers or a camera that wobbles reads as cheap even in an otherwise good film. Every style runs the same gate
([references/quality-gates.md](references/quality-gates.md) › QA gate, `starter/scripts/qa-gate.mjs`):

- **Tag what acts** with `<Solid>` (`src/core/qa/scene-qa.tsx`): every character (`kind="body"`), everything a hand holds
  or that moves past a body (`"prop"`, `touch={[holderId]}`), and furniture people sit on, lean on or walk past (`"set"`,
  `touch={["*"]}`). CHARACTER FLOW, CINÉSTORY, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL and NEKAT tag their people, props and furniture already, BONGKAR every part
  (STORYBOOK's paper puppets and PANELVERSE's panels move in designed steps: there the clean-frame scan is the check);
  in the other styles tag them yourself. The probe (`<QaProbe />`) is mounted by `Stage3D`; a kit with its own `ThreeCanvas` mounts it last inside.
- **Before showing a preview and before every final:** `node scripts/qa-scene.mjs --comp=<Preview> --cuts=<planned cuts>`
  (the auto-directors and `render:final` run it themselves). It renders the preview without images and checks
  TEMBUS (tagged solids inside each other where the camera sees it), LONCAT (a part / the camera snapping or flicking for
  one frame), KEDIP (a solid vanishing for one or two frames), then scans small frames of the 3D alone (captions left
  out) for blinks, pops and flicker anywhere in the picture.
- **FAIL** = fix the cause (grip at the rim, arc around, sit on the seat edge, separate coplanar faces, ease the branch
  switch) and run again; never show or deliver it. **CHECK** = open each `qa-video_*.jpg` strip; an instant change that is
  designed (a cartoon blink, typewriter letters, a counter, a fast gesture) gets `"ok: <why>"` in `qa-video.review.json`,
  anything else is fixed. Never write "ok" for something you did not look at.
- After the final render the delivered file gets a hard scan (`qa-video.mjs --hard-only`): black / white runs, full-frame
  blinks, cuts that are not in the plan.
- Tell the buyer only the outcome in plain words ("sudah dicek: tidak ada yang tembus atau berkedip"), never the tool names.

## Format: portrait by default, landscape on request

Every style delivers **portrait 9:16** (1080×1920 @ 60, preview 540×960 @ 30) unless the buyer asks for another format in their own words. Do not ask which format they want, do not suggest landscape, and never infer it from the topic, the length or the platform you imagine.

- **Landscape 16:9** (1920×1080 @ 60, preview 960×540 @ 30) is made in **every style except PALUNG** (portrait only for now) when the buyer asks: "landscape", "16:9", "horizontal", "mendatar", "layar lebar", "versi YouTube" / "untuk YouTube" (a "YouTube Short" is still portrait). The request can come with the first message or later ("buatkan juga versi landscape-nya").
- Landscape is **directed for the wide frame**: cameras, staging and text are laid out again. Never crop, pad, letterbox, stretch or re-encode a portrait render into 16:9 (or the reverse).
- **How:** CINÉSTORY `"format": "landscape"` in story.json; CHARACTER FLOW `scripts/make.mjs … --wide`; PANELVERSE `scripts/pv-make.mjs … --wide`; STORYBOOK `scripts/book-make.mjs … --wide`; CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL and NEKAT `scripts/make.mjs … --wide`; BONGKAR `scripts/make.ts … --wide`; KOTAK `scripts/make.mjs … --wide` — each explained in the style's reference (KOTAK: its `KIT.md`). The other eight styles: a second pair of compositions from `PRESETS_WIDE` (plus the `<Name>FinalWideHD` twin, or the wide final renders at 1×), per [references/production-kit.md](references/production-kit.md) › Landscape and the note at the end of the style's reference.
- **Both formats** ("vertikal dan landscape"): finish portrait first (stills, preview / approval where the style has one, final), then make the landscape film from the same story and voice-over; review its stills separately — a wide frame shows set edges, empty sides and text positions the portrait never showed. Deliver two files (`…_1080x1920_60fps.mp4`, `…_1920x1080_60fps.mp4`).
- Square 1:1 and 4:5 are not offered: say so kindly and offer portrait or landscape.

## Set builder: a place made for every script
Buyers complained that every script landed in the same few ready sets, so films looked like a template. In CERDIK,
TIPIKAL, NEKAT, CHRONICLE, CHARACTER FLOW, PANELVERSE and STORYBOOK, **build the set from the script** instead of
picking a ready one: describe the place (layout `jalan` / `gang` / `lapangan` / `halaman` / `tepi-air` / `ruangan`,
what lies around it, the buildings the story needs with names, a room's furniture, nature, extra dressing, a `seed`)
and the builder lays it out in that style's own look, names the places (`--places`), fills the background, gives every
film its own arrangement and opens on the action instead of a scenery shot. CHRONICLE adds `era` (kuno / kolonial /
modern) so historical sets stay period-true. Syntax per style: its KIT.md › "Set builder" and `references/<style>.md`.
Use a ready set only when the script truly happens there. CINÉSTORY already builds its worlds per story; BEDAH,
BONGKAR and NEGERI keep their fixed stage by design. CERDIK's PRO look downloads CC0 textures / sky photos / props
once (`node scripts/setup-assets.mjs` in the project, ≈ 180 MB, into `~/.kreatorlab/assets`; exit 11 → rerun with network
permission and `KREATORLAB_ESCALATED=1`, like setup-tools).

**The script owns the places; the style owns the look.** Read the places off the script scene by scene (rumah, sekolah,
pasar, sawah, pantai, kantor…) and put each scene where its words say: when the script moves, the film moves (every
style with more than one place per film: CERDIK, KOTAK, CHARACTER FLOW, STORYBOOK, CHRONICLE, CINÉSTORY…). Never keep a
whole film in one place the script has left, and never import a place from a reference example. **The script decides, not the kit (every style).** A place, object, creature or action the style's library does not
have is not a reason to change the story: **build it first** — the style's set builder, `props.json` / parts language,
a new part or world file, or new geometry on the core, whatever its reference offers; the libraries and ready worlds
are accelerators, not a menu. Never bend the script to what exists, never propose a "supported" topic instead, never
drop a sentence because nothing is ready for it, and never let a kit substitute silently. Only when the style truly
cannot make it (its reference names an engine limit: a body that cannot run, a creature its cast cannot be) → keep the
sentence, show it the closest honest way (off screen, as a still prop built for this film, by its effect), and say in
one line what stands in and why; when another style would do it properly, offer that style instead. A buyer asking to move a scene is a revision
([references/revisi.md](references/revisi.md) › places).

## HD look (every style)

Every style renders its **HD look by default** — nothing to ask or switch on. It keeps each style's identity and
adds: a film-grade light preset (BEDAH, NEGERI, CHRONICLE: golden hour; studio styles: softbox studio), light from the
style's own sky or studio (real reflections on glass, metal, water, paint), a soft rim light, slow camera drift on every
shot (overlays follow it), richer assets where the old ones read as "game" (leaf-card trees, distant hazy ranges,
textured ground, planks, plaster, window glass), keyword-tinted captions and a serif title where the style's type allows.
- **Old look** only when the buyer asks for it, or to match episodes of a series made before v1.13.0 (NEGERI, NEKAT, a
  CHARACTER FLOW / CINÉSTORY series): each style's reference › "HD look" names its switch (`"look": "klasik"`,
  `TAMPILAN: klasik`, `"studio": "klasik"`, `"look": "toy"`, `"look": "siang"` …).

## Render profile: fast on every computer, same quality on a phone (v2.0.0)

A buyer's MacBook Air rendered for hours: the old final drew every frame at 1.5× and downscaled it. Now every style's
final script picks a **render profile** for the computer it runs on (`scripts/perangkat.mjs`, copied into every project):

| profile | what it renders | when |
|---|---|---|
| **standar** (default) | the delivery size (1080×1920 @ 60) with SMAA edge smoothing as the last pass and a high-quality encode — about 2× faster than the old HD final and practically identical on a phone | normal computers |
| **hemat** | standar without the heaviest optional passes (ambient occlusion, depth of field); one browser tab on 8 GB machines | chosen automatically on ≤ 8 GB RAM, or when the estimate for standar is over 20 minutes |
| **maks** | the old supersampled HD final (1.5× + downscale) | only when the buyer asks for "kualitas maksimal" (`--hd`, or `KREATORLAB_QUALITY=maks`) |

- Before the final the script renders the first second, prints `PROFIL RENDER: …` and `PERKIRAAN RENDER: …`. Tell the
  buyer once, in one plain sentence: "Render videonya sekitar 8 menit." (on a light computer add: "laptop kamu agak
  ringan, jadi aku pakai mode hemat supaya cepat selesai"). Never name profiles, passes or tools.
- The QA gate remembers a PASS: a final right after a passing preview of the same story does not render the preview
  again. A CHECK verdict ("ok: …") written for a designed change carries over when its time shifts a few frames.
- SMAA works only at delivery size (≥ 1080 px): previews — which the QA gate scans — render exactly as before.
  PIXELSTORY keeps pixel-sharp frames (no smoothing).
- Per-style details (what hemat turns off, the exact flags): the style's reference.

## Variety: no two films of a style look alike

Buyers make many films in one style; the places, light and colours must not repeat. For every style that chooses a
world, set or location (all but a running series):
1. Before choosing it: `node SKILL_DIR/scripts/variasi.mjs lihat <gaya>` (the last films of this style on this
   computer and what to avoid; a fresh seed).
2. Plan it so it differs from **each of the last 3** films in at least 3 of: world/set · layout · time of day · weather ·
   palette/costume colours · camera signature, and give it **one original element** built only for this story (a hero
   prop, a landmark, a creature, a set piece — each style's reference says how). Check: `variasi.mjs cek <gaya> '<json>'`
   (exit 3 = too similar: change what it names).
3. After delivery: `variasi.mjs catat <gaya> '<json>'`.
- A series (NEGERI days, NEKAT parts, "part 2" of any style) stays consistent on purpose: pass `"seri": "<name>"`.
- A Preset Kreator: variety works only inside its `boleh_beda`; what the preset fixes (a recurring character or set in
  `ciri_khas`, the opening and closing) is not repetition. When the preset fixes the world itself, pass
  `"seri": "preset-<nama>"`.
- The ledger is a small file in the buyer's home folder; it never leaves the computer. Never mention it to the buyer.

## How users invoke the skill

`/kreatorlab-motion-3d` followed by an ordinary request.

**Door A** (an idea or a topic without a voice; the script is written first):

> `/kreatorlab-motion-3d` (nothing else: ask only the topic, as NASKAH says)

> `/kreatorlab-motion-3d Bikin video tentang kenapa kucing suka tidur di kardus.`

> `/kreatorlab-motion-3d Kasih ide konten sejarah dong.`

> `/kreatorlab-motion-3d Aku mau bikin video evolusi televisi dari TV tabung sampai TV tipis sekarang.`

> `/kreatorlab-motion-3d Buat dunia 3D kota pertama di bulan yang bisa dijelajahi kamera. VO-nya menyusul.`

> `/kreatorlab-motion-3d Bikin iklan 3D premium untuk botol minum fiktif, close-up material dan bagian-bagiannya terpisah lalu menyatu lagi.`

> `/kreatorlab-motion-3d Buatkan video CHRONICLE tentang perjalanan Cut Nyak Dien sampai diasingkan ke Sumedang.`

> `/kreatorlab-motion-3d Buatkan video CERDIK tentang kenapa lumbung padi dibangun di atas tiang.`

> `/kreatorlab-motion-3d Buatkan video NEGERI hari 1: follower 12.480, komen teratas @budi.santuy "bikin pos ronda dong pak pres".`

> `/kreatorlab-motion-3d Buatkan video CHRONICLE tentang letusan Krakatau 1883, versi landscape 16:9 untuk YouTube.`

**Door B** (a voice-over, or a wordless style with its subject):

> `/kreatorlab-motion-3d Aku mau video yang memperlihatkan cara kerja kipas angin, bagian dalamnya kelihatan. Ini VO-nya: /Users/kamu/Downloads/vo.mp3`

> `/kreatorlab-motion-3d Buatkan video CINÉSTORY 3D dari VO ini: /Users/kamu/Downloads/vo.mp3 (naskahnya: /Users/kamu/Downloads/naskah.txt)`

> `/kreatorlab-motion-3d Buatkan video CHARACTER FLOW dari VO ini: /Users/kamu/Downloads/vo.mp3`

> `/kreatorlab-motion-3d Buatkan video PANELVERSE dari VO ini: /Users/kamu/Downloads/vo.mp3`

> `/kreatorlab-motion-3d Buatkan video STORYBOOK dari naskah ini: /Users/kamu/Downloads/naskah-buku.txt (VO: /Users/kamu/Downloads/vo.mp3)`

> `/kreatorlab-motion-3d Buatkan video BEDAH dari VO ini: /Users/kamu/Downloads/vo.mp3 (naskahnya: /Users/kamu/Downloads/naskah.txt)`

> `/kreatorlab-motion-3d Buatkan video TIPIKAL tentang tipe-tipe orang di kondangan.`

> `/kreatorlab-motion-3d Buatkan video NEKAT: Bisa gak Bu Sri ngusir ayam tetangga dari jemuran? Tiap diusir ayamnya nambah.`

> `/kreatorlab-motion-3d Buatkan video BONGKAR setrika, isinya ada berapa part?`

**Music only** (a classic style, no narration wanted — guided-brief.md › Music-only films):

> `/kreatorlab-motion-3d Cerita pendek kertas tentang tukang kebun kecil yang mengembalikan warna ke kota kertas. Musik saja.`

Never require the buyer to understand internal files or paste a template prompt. Experience: install once; then either tell an idea (script → look check → voice → video) or send a voice-over (straight to the video); ask for changes in plain words afterwards.

## Brand kit

A Preset Kreator carries the same identity: first `node SKILL_DIR/scripts/preset.mjs brand <preset> <project>/kreatorlab-brand.json
--skill motion-3d` (the logo is copied next to it), then treat that file exactly like a brand kit below (CINÉSTORY's
`make.mjs` also finds it there by itself).
If the buyer attaches or keeps a `kreatorlab-brand.json` (format: `PRESET_KREATOR.md` › Identitas), copy it into the project as `src/brand.json`
(and any logo into `public/brand/`) and use `src/core/type/brand.ts`: `brandName()` for title/kicker/end-card text, the
handle and CTA in the closing overlay, and `brandAccent(background, styleColour)` for overlay labels and highlights (it
falls back to the style colour when contrast is too low). Keep the 3D world in the style's art direction unless the buyer
asks for brand colours in the scene; never extrude or animate a logo in 3D unless asked. Without a kit, stay brand-neutral.
If the buyer asks you to create a kit, save a Preset Kreator with their identity (hex colours) in the working folder
(references/preset-kreator.md §4).

## Output expectations

- Original Remotion project source (organised, configurable text/duration/palette where sensible).
- Preview and final MP4 when rendering succeeds, with their locations.
- A short note of what was verified, what remains unverified and how to reproduce.
- No downloads from untrusted URLs; ask permission for installs and large downloads; original or licensed assets only (fonts, music, VO, models).

## Never edit the installed skill

Do not modify, add or delete files inside `SKILL_DIR` during a buyer session: the installed skill may be read-only or synced from the buyer's Claude account, and it must stay identical for every project. Keep project-specific learnings (what worked, failure modes, chosen VO offsets) in the buyer's project folder, for example `NOTES.md`, never in the style references or the registry.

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
