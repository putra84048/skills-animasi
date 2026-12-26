# CINÉSTORY 3D — cinematic 3D story films from a voice-over, style 09

**In this package:** the complete CINÉSTORY engine as a project of its own in `kits/cinestory/project/` (characters
and acting, a world builder and an object builder from data, an automatic director with portrait and landscape
cameras, light and grade for phones, word captions, synthesized music + SFX, geometry preflight, automated QA and a
visual review gate); see `kits/cinestory/KIT.md`. Per film only data is written: `stories/<id>/story.json`, usually a
`stories/<id>/<world>.world.json`, and new objects in `assets/objects/<id>.json`. Detailed references:
[cinestory/](cinestory/).

## Identity

A voice-over becomes a short cinematic 3D film: stylized people act the story in a place built for it (an office at
night, a minimarket, a city street in smoke, a coast, a boarding house…), the camera moves like a film, the light
carries the mood (night, dusk, dawn, a lamp switching off), and explanation passages are shown with the story's own
places and objects. Portrait 9:16 1080×1920 @ 60 by default (directed for the vertical frame, never a crop); landscape
16:9 1920×1080 on request.

Choose CINÉSTORY when the VO **tells a story in a place** — a mystery, a horror night, a "what if" told through
someone's day, a documentary-like narration of an event — and needs its own location, objects and light. Prefer
CHARACTER FLOW for relatable 1–2-person acting in an everyday place (campus, bedroom, classroom, office, café,
living room), WORLDFORGE for exploring an environment
without a story cast, PAPERWORLD / PIXELSTORY for those looks.

## Workflow — zero-prompt (overrides the general guided flow for this style)

A request like **"Buatkan video CINÉSTORY 3D dari VO ini: <file>"** (with or without the script) is the complete brief
**and** the go-ahead for project setup, look development and the final. Do not recap, ask for confirmation or stop
for preview approval; set up, build, direct, check, render and deliver, then offer revisions. Ask only when truly
blocked (no VO; no whisper.cpp and no script text). Friendly Indonesian, short, no jargon; say once what you are doing
and roughly how long it takes.

Defaults (never ask): portrait 9:16 1080×1920, 60 FPS, H.264 + AAC, −14 LUFS, light readable on a phone, word captions
burned in inside the TikTok/Reels safe area + an `.srt`, original synthesized music + SFX, VO untouched, no branding.
Landscape only when asked: `"format": "landscape"` in story.json (letterbox, no burned captions). Branding only from the
buyer's `kreatorlab-brand.json` (outro, optional watermark / intro); never write a channel name into story text, title or
end cards unless asked.

1. **Project.** In a CINÉSTORY project (`src/director/compile.ts` and `src/gen/` exist) continue there. Otherwise
   `node SKILL_DIR/new-project.mjs --kit=cinestory` sets one up in the current folder (allowed when it holds only hidden
   files and the buyer's VO / script); if it refuses, `node SKILL_DIR/new-project.mjs cinestory-project --kit=cinestory`
   and work inside that folder. Then `npm ci`, `npm run check-env` (✗ → `PANDUAN.md` › "Kalau ada masalah"); on a machine's first
   project also `npm run smoke` and look at `out/smoke/*/_sheet.jpg`.
2. **VO → words.** `node scripts/transcribe.mjs <VO> --id=<id> --script=<script.txt>` → `public/audio/<id>.*` +
   `stories/<id>/words.json`; copy the script to `stories/<id>/script.txt`. Never retime words.json by hand; fix only
   misspelled words. A ⚠ line → look at that sentence on the stills. **No VO:** offer (a) the buyer sends one or (b) a
   narration you write + an offline macOS voice (`scripts/tts.mjs`), only after the buyer approves text and voice.
3. **Analyse.** `node scripts/analyze.mjs stories/<id>` → `analysis.json` + `REQUIREMENTS.md` (time and clock, places,
   characters, who does what to which object and whether it is acted, said, written, hypothetical or negated, state
   changes, sounds, dialogue, explanation passages, implied set dressing, unknown words). Read the script yourself
   too. Decide the **world** (first § Variasi: `variasi.mjs lihat cinestory`, then `cek`) — the script's own place first: a new `<name>.world.json` written for it ([cinestory/worlds.md › Dynamic worlds](cinestory/worlds.md)); a built-in (`coast` / `kos`), a ready-made one (`rumah`, `sekolah`, `kantor`,
   `minimarket`, `perpustakaan` — `node scripts/worlds.mjs [<id>]`, [cinestory/worlds.md › Worlds](cinestory/worlds.md)) or an
   existing `*.world.json` only when the script really is in that kind of place, and then adapted (a copy with the script's own rooms, objects, materials) so it is not the same world twice —, the **objects** (the library's when it is that object, else built from primitives —
   [cinestory/worlds.md › Objects](cinestory/worlds.md)) and the **actions** ([cinestory/worlds.md › Acting library](cinestory/worlds.md),
   [cinestory/worlds.md › Interacting with objects](cinestory/worlds.md)). Anything `complex` / `unsupported`
   ([cinestory/worlds.md › Limits](cinestory/worlds.md)) → tell the buyer in one line how it is handled (off screen, by sound,
   by its effects, a stylised stand-in). Story first: explanations use the story's own places and objects; the `mind`
   studio only where the script is about the brain / thoughts.
4. **Build what is missing, one piece at a time, and look at each.** Objects → `node scripts/objects.mjs --sheet <ids>`
   → `out/look/objects/_sheet.jpg`. The world → a minimal test story (one scene per place) → `make.mjs --stills=…`.
   Portrait cameras need room: ≥ 1 m free around marks where people handle things, corridors ≥ 1.4 m.
5. **Direct.** Read [cinestory/directing.md › Directing](cinestory/directing.md), [cinestory/directing.md › story.json](cinestory/directing.md)
   and [cinestory/directing.md › Portrait (9:16)](cinestory/directing.md); write `stories/<id>/story.json` — scenes on sentence boundaries
   (keep the VO pauses), cast and looks ([cinestory/directing.md › Characters](cinestory/directing.md)), a visual beat every 2–4 s,
   interactions on their words. Cameras, light, grade, sound and captions are automatic; force a shot
   ([cinestory/directing.md › Camera library](cinestory/directing.md)) only to fix something seen. Never copy an example story's beats.
6. **Preflight + stills.** `node scripts/make.mjs stories/<id>/story.json --stills=<8–12 key seconds>` — the plan or every
   story problem in plain words; the geometry preflight ([cinestory/qa.md › QA](cinestory/qa.md) gate 1) stops on errors
   (`camera-crowded`, `subject-out-of-frame`, `face-turned-away`, people inside objects…); read the `⚠ pacing` lines. Look at
   `out/<id>/stills/_sheet.jpg` next to the CINÉSTORY row of `references/quality-bar/sheet-story.jpg` (seven frames of a CINÉSTORY film that
   passed QA and review: the class to reach, not a look to copy); fix by editing data. Up to 3 rounds.
7. **Final.** `node scripts/make.mjs stories/<id>/story.json --final` in the **foreground** with the longest command
   timeout (re-run if interrupted; finished segments are reused). Relay the `PROFIL RENDER` line as one plain sentence
   ("Render sekitar 6 menit."); `--hd` only when the buyer asks for "kualitas maksimal" (§ HD look). Then gate 3: open `out/<id>/qa/REVIEW.md`, look at
   `shots_start_mid_end.jpg` and **every page** of the 1-fps contact sheet, tick each page, fill every row, set STATUS.
   Never call it PASS while a visual problem is unfixed.
8. **Deliver.** MP4 path (`out/<id>/<id>_1080x1920_60fps.mp4`; landscape `…_1920x1080_60fps.mp4`), `.srt`, length, one line
   on what happens, what was built new (world, objects), what is limited and how it was handled, 3 example revisions.
   Revisions = edit the data → `--final` again.

## HD look
- **Default look = HD**, in built-in and generated worlds: per-time skies with low cumulus lit toward the sun / moon,
  light from that sky outdoors (interiors keep the room light), haze matching the sky (no grey band at the horizon), a
  shadowless rim behind the subject, split-tone grade (inserts of paper / hands exposed for the sheet, 0.8×; phone
  inserts unchanged), a slow seeded camera drift on every shot except map / POV,
  curved-blade grass, painted terrain, leaf-card tree / bush crowns, and title + end cards in DM Serif Display.
- **Final render — three profiles** (`scripts/perangkat.mjs`; `make.mjs --final` picks one and prints
  `PROFIL RENDER: …`, plus `PERKIRAAN RENDER: …` when it switches — tell the buyer in one plain sentence, e.g. "Render
  sekitar 6 menit."; never ask which profile):
  - **standar** — the default, "kualitas standar": drawn at 1× (`<id>-final`) with SMAA after the tone map (final
    sizes only; the 540-px preview the QA gate scans is unchanged), x264 crf 14, AAC 320k, −14 LUFS as before. On a
    phone it reads like the old HD final (SSIM ≈ 0.94 to the HD frame) at about half of its render time (the HD final:
    ≈ 9–13 s of render per film-second on an M4 Pro).
  - **hemat** — "mode hemat", chosen by itself on a computer with ≤ 8 GB RAM (one render tab) or when the standar
    estimate is > 20 min: standar without ambient occlusion (GTAO) and depth of field; bloom, grade, fog stay. Say once
    that the light mode is used for this computer.
  - **maks** — "kualitas maksimal", only when the buyer asks for it (≈ 2× the standar render time):
    `--final --hd` (or `KREATORLAB_QUALITY=maks`) = the old HD path, drawn at 1.5× (`<id>-finalHD`, 1620×2880;
    landscape 2880×1620), lanczos down to 1080×1920, x264 slow crf 14.
  - `--fast` still works (= standar). `KREATORLAB_QUALITY=hemat|standar|maks` forces a profile,
    `KREATORLAB_CONCURRENCY=<n>` the number of render tabs. An interrupted final keeps the profile of its finished
    segments.
- **Old look:** `"look": "klasik"` in story.json = the v1.12 picture (no drift, room light, no rim, no split tone).
  Use it only when the buyer asks for the earlier look.

## Variasi (wajib)
CINÉSTORY builds a world per story ([cinestory/worlds.md › Dynamic worlds](cinestory/worlds.md),
[cinestory/worlds.md › Adding a world](cinestory/worlds.md)); push it so no two films of a buyer look alike: every film gets a
new or re-dressed location, its own time of day, weather and palette, and one original object.
- **Before choosing the world:** `node SKILL_DIR/scripts/variasi.mjs lihat cinestory` (the last films, what to avoid).
- **Ledger keys → CINÉSTORY knobs:**
  - `dunia` — the location: a new `stories/<id>/<name>.world.json`, or a ready world (`rumah`, `sekolah`, `kantor`,
    `minimarket`, `perpustakaan`, `coast`, `kos`) **re-dressed** (other rooms / objects / materials) — name it
    ("warung tepi rel", "rumah — dapur sempit"). The same ready world as is counts as the same `dunia`.
  - `tata` — the layout in the world.json: interior / exterior mix and the main spaces (`rooms`, `paths`, `buildings`,
    `scatter`, `ground.hills` + `seed`): "1 ruang + teras", "gang + 2 fasad", "hutan scatter + jalan setapak".
  - `waktu` — the scenes' main `time`: `day` · `dusk` · `dawn` · `night` (+ lamps switched by set props).
  - `cuaca` — the air: world / scene `fog` (0 clear · 0.2 thin haze · 0.4 fog), the `coast` storm, wind / thunder / rain
    by sound only (rain is not drawn): "cerah", "kabut malam", "badai (suara)".
  - `palet` — 2–3 main colours from the world's materials (`paint:#…`, floors, walls, building `color`, light-fixture
    `color`) and the cast's `topColor` / `hijab` / `legs` ([cinestory/directing.md › Characters](cinestory/directing.md)).
  - `kamera` — the film's camera signature: scene `mood` (grade + hand-held amount: `tense`, `mystery`, `calm`, `cctv`…),
    the shot types it leans on (inserts, `ots`, `pov`, drone / establish exteriors), landscape or portrait.
- **Rule:** a new film differs from **each** of the last 3 in ≥ 3 keys — check before building:
  `node SKILL_DIR/scripts/variasi.mjs cek cinestory '{"judul":"…","dunia":"…","tata":"…","waktu":"…","cuaca":"…","palet":"…","kamera":"…","elemen":"…"}'`
  (exit 3 = too similar: change the keys it names).
- **One original element per film (`elemen`):** an object built only for this story from primitives —
  `assets/objects/<id>.json` ([cinestory/worlds.md › Objects](cinestory/worlds.md)), looked at with
  `node scripts/objects.mjs --sheet <id>`, placed in the world's `objects` (placed objects of a generated world are
  tagged `<Solid>` automatically): a station bell, a fish-seller's cart, a radio on a shelf. Mind the two traps in
  [cinestory/qa.md › QA](cinestory/qa.md): a wall-mounted piece needs a part reaching the floor (or belongs to its wall
  object), and a child cast gets `custom.scale` ≈ 0.78.
- **After delivery:** `node SKILL_DIR/scripts/variasi.mjs catat cinestory '<the same json>'`.

## Rules

- Per film write only `stories/<id>/…`, `assets/objects/…`, `worlds/…` (reusable worlds) and the VO copy. Never edit
  `src/` or `scripts/` for one film; a real engine bug → work around it and say what is limited.
- Use only names from the references and your own world / objects — the validator rejects anything else and lists
  the valid names.
- Never speed up, trim or re-voice the VO; fiction stays fiction (`disclaimer`); never add facts the VO does not say.
- **The script decides, not the kit.** A place the script names is written as its world, an object as an object.json
  from primitives; the ready worlds and the library are accelerators, not a menu. Never bend the script to what
  exists, never drop a sentence, never substitute silently, never offer a "supported" topic instead. Only for a real
  engine limit ([cinestory/worlds.md › Limits](cinestory/worlds.md): big fires, explosions, crowds, vehicles driving,
  animals moving, lip-sync, real people) keep the sentence, show it the closest honest way that section gives (off
  screen with sound and light, a still stand-in built for this film, by its effect on the people) and say in one line
  what stands in and why.

## Quality gates

- **QA gate** ([quality-gates.md](quality-gates.md) › QA gate): the make script runs it — after `--preview` as a report (fix every FAIL before the preview is shown), before `--final` as a stop (`--force-qa` only when the user explicitly accepts a known issue), then a hard scan of the delivered file. CHECK strips need an `ok: <why>` verdict in `out/<id>/qa-gate/qa-video.review.json` after you looked at them. People, props and furniture of the kit are tagged with `<Solid>` already; tag anything you add (a new prop, a new set piece).
- Gate 1 preflight 0 errors; gate 2 all automated checks PASS (1080×1920 @ 60, durations, no white / black / frozen
  frames, no blown-out highlights, loudness, VO sync and not cut, contact sheet covers the video, readable on a phone);
  gate 3 the visual review filled honestly.
- Faces read; text never over a face and inside the safe area; nothing at the lens; the story reads with the sound off.

## Hard bans

- Rebuilding the engine or writing a scene by hand for a single film.
- Copying the examples (`perpustakaan`, the coast story) or a ready world's own test scenes into the buyer's film — also when the buyer's topic is the same as an example's: write the buyer's own story, cast and places.
- Claiming QA passed without running it and looking at every contact-sheet page.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠