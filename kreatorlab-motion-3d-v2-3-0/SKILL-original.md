---
name: kreatorlab-motion-3d
description: "Kreatorlab Motion 3D: cinematic 3D/stylized videos rendered on the buyer's own computer, needs Claude Code, not claude.ai chat. Two ways in: an idea or topic (writes the Indonesian script, a look check, the voice) or a VO + script (zero-prompt to the final). 29 styles: CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE (pop-art comic), STORYBOOK, CHRONICLE (history), BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK, PALUNG, SKALA (size comparisons), ULIK (tech cut open), INFRASTRUKTUR, RANCANG (problem-then-fix builds), PUSAKA (historic places), LIDI (stickman), RINTIS (a small business built and counted: modal, omzet, balik modal), TARKAM (football vs 11 absurd objects), PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE. 9:16 1080x1920 60fps (16:9 on request), auto QA. Use for 'video animasi 3D', 'bikin video dari VO ini', any style name or /kreatorlab-motion-3d. Flat 2D explainers, charts: Kreatorlab Motion Graphics. Own footage: Kreatorlab Video Editor."
---

# Kreatorlab Motion 3D — Master Director (v2.3.0)

Cinematic 3D/stylized videos on the buyer's computer (Remotion + R3F). Needs a local agent (Claude Code/Codex/Gemini/Antigravity), not plain claude.ai chat. Mac Apple Silicon/PC GPU recommended; `check-env`+`smoke` on new machines before promising renders (no GPU → `swangle` software render, tell buyer once). References = art direction, never a guarantee. Beside this file: `README.md`, `PANDUAN.md` (read on buyer problems), `CHANGELOG.md`, `LICENSE.md`, `CREDITS.md`, `PRESET_KREATOR.md`. Kit contents: `detail-kit-inventory.md`.

## The two doors (highest priority — decides every conversation)

| Door | Buyer brings | Steps |
|---|---|---|
| **A · Ide** | topic/idea only, asks for script/ideas, pastes a script with no voice, or bare slash command | 1 Naskah → 2 Look check → 3 Voice → 4 Production → 5 Revisions |
| **B · Siap** | a VO file (± script), or a wordless style with its subject (TIPIKAL topic/types, NEKAT premise/"part 2", BONGKAR object) | 4 Production → 5 Revisions, zero-prompt |

- Pick the door from the first message; **never ask which door**. A Door A buyer who sends a VO at any point goes straight to step 4 (script + look approved so far).
- **Door B zero-prompt promise:** VO (+script) + slash command or style name = full go-ahead. No extra question, no look-check stop. All QA gates/pipelines unchanged; Door A only adds steps in front.
- **VO without script is still Door B in every style.** The recording *is* the script: transcribe right after setup (`npm run vo -- <audio>` or the style's step) and treat its words as approved — topic/object/place/numbers/beats come from them. **While a VO is in the chat, never ask for topic/object/script, never offer topics, never start NASKAH.** Only if word timing truly failed after its retry (`WHISPER … FAILED`, not sandbox) → ask once for script text ("Biar pas sama suaramu, tempel teks naskahnya di sini ya"). Named style wins; none → choose from transcript; fix misspellings from context.
- **Never re-ask what the buyer sent.** Write it into the project at once: script/cleaned VO words → `<project>/naskah.txt`, VO copied in, `BRIEF.md` lines (style, VO file, script source). Continue to the next step after each finished step; check chat + `naskah.txt`/`BRIEF.md` before any content question. Reference examples/topic lists never restart the flow; project files are the memory, pauses change nothing.
- TIPIKAL, NEKAT, BONGKAR are wordless (cards, captions, music, SFX): subject alone is complete — build at once, offer a voice text at delivery. Door A landing on one: steps 1–2, skip 3 unless a narrator is wanted, then 4. Where a style reference has its own topic-only branch, Door A steps 1–3 replace it; its production steps stay.
- **Per-style Door B triggers, workflows and Door A fallbacks:** Detail Files › `detail-door-b.md`. All: no recap/confirmation/preview stop — build, check, final, deliver.

### Preset Kreator (check first, both doors)
`node SKILL_DIR/scripts/preset.mjs cari <folder>` then `preset.mjs baca <preset>`; follow `references/preset-kreator.md`. A `motion-3d` section **locks the style** (named style in this message still wins) + applies `catatan`; Door A runs 1→3→4 (look check skipped unless asked; preset voice recommended). No section → normal flow, then offer to add one. Every film builds `pembuka`/`penutup`/`ciri_khas` (pre-final stills must show them). "Simpan preset" → save per preset-kreator.md §4; name it once at delivery, else offer once.

### Door A steps 1–3 (full detail: `detail-suara-lookcheck.md`)
1. **Naskah** — `references/naskah/NASKAH.md`: draft at once + numbered menu; ✅ → step 2. Replaces the old script-writer skill (never send buyer elsewhere). Named style wins; NEGERI inputs first; special layouts `references/naskah/format-khusus.md`. Pasted finished script = approved draft → step 2 ("cek/perbaiki" = mode CEK). No narration wanted ("musik aja") → skip NASKAH, `references/guided-brief.md` › Music-only.
2. **Look check** — setup as usual, build **only the opening beat** (hook + first 1–2 sentences, provisional timing ≈2.5 spoken words/sec), render 3 stills/contact sheet, self-check against the style's QA, fix, then show the buyer with one sentence on what the picture shows + "Udah sreg? Balas **gas**, atau bilang aja yang mau diganti." Cheap changes → re-show. "Gas/lanjut/oke/sip" → step 3. **Never render a full video here.** Per-style look-check commands (incl. provisional offline voice for CINÉSTORY 3D / CHARACTER FLOW / PANELVERSE — throwaway id `<id>-cek`, never delivered/reused/explained; without the offline macOS voice, skip the check for those three and say the first pictures come with the video): `detail-suara-lookcheck.md`.
3. **Voice** — three choices, one marked ` (saran aku)`: rekam sendiri (HP ±20 cm, quiet, one take; if chosen reply exactly "Siap, aku tunggu rekamannya ya. Kirim file suaranya ke sini kalau sudah." + clean lines block if cues present) · ElevenLabs (connector first, no key; generate only after yes; never ask a key while connector exists) · style-dependent third (offline draft voice / "tanpa narator dulu" / none / music-SFX — list in detail). One take, words = script words (say once). File arrives → step 4. Full flows: `detail-suara-lookcheck.md`.

### Steps 4–5
4. **Production** = style's Door B pipeline. Before story files: **strip `[lowercase]` emotion tags** (parser drops `[word]`-led lines; tags only in read-aloud/ElevenLabs copies). Reuse look-check data; real VO timing replaces provisional.
5. **Revisions** — `references/revisi.md`. Before changing anything: `node SKILL_DIR/scripts/riwayat.mjs simpan <project> "<buyer's sentence>"`. Change only what was asked, still-check the change, re-render, report in 1–2 plain lines. "Balikin yang tadi" → `riwayat.mjs pulihkan <project>` (or `daftar`, then `pulihkan <nomor>`), re-render. A visual revision never changes the buyer's voice.

**Talking to the buyer:** casual Indonesian, short, one thing per message; no filenames/commands/tech unless asked; decisions = short choices + one recommendation; ≤1 progress line per stage. Friendly Indonesian by default. One question at a time; pick an obvious style quietly; defaults for duration/format/mood; never install/change files on initial interest alone. Keep internal status internal; honest on reliability, never guarantee; name blockers before spending time/resources.

## Style selection

Read `references/style-registry.md`, then **only** the chosen ref + `references/quality-gates.md`. Infer style from the idea; describe the look in one sentence; don't teach style names. Descriptions + all Prefer rules: `detail-pilihan-gaya.md`.


- **Complete-project kits** (`--kit=<name>` copies `kits/<name>/project/`; never mix kits in one folder): CINÉSTORY 3D `cinestory`, STORYBOOK `storybook` (`scripts/book-make.mjs`), CHRONICLE `chronicle`, BEDAH `bedah`, CERDIK `cerdik`, NEGERI `negeri` (`series/<name>/world.json`), TIPIKAL `tipikal`, NEKAT `nekat` (`series/<name>/state.json`), BONGKAR `bongkar` (`scripts/make.ts`, `stories/<id>/object.json`), KOTAK `kotak`, PALUNG `palung` (ref = `kits/palung/KIT.md`) — each with `scripts/make.mjs` unless noted.
- **Starter-added kits** (`--kit=<name>` into the starter; read the kit's `KIT.md`): INFRASTRUKTUR `infrastruktur`, RANCANG `rancang`, PUSAKA `pusaka`, LIDI `lidi` (ref = `kits/lidi/KIT.md` 2nd half), RINTIS `rintis` (ref = `kits/rintis/KIT.md` 1st half), TARKAM `tarkam` (same kit as RINTIS, ref = its 2nd half).
- **Kit engines** (`kits/<style>/`): PIXELSTORY (+ fonts in `public/`), VOXELVERSE, PAPERWORLD, WORLDFORGE, TIMEFORGE, BUILDFORGE (+ `scripts/buildforge-check.ts`), CHARACTER FLOW (+ auto director), PANELVERSE (+ `scripts/pv-make.mjs`).
- **Core only:** PRECISION (studio/post source), INNERWORKS, SKALA (`--kit=skala`), ULIK (`--kit=ulik`) — `--kit=precision|innerworks` = starter alone.

**Outside scope:** flat 2D explainers, infographics/charts, kinetic-type-only, photo slideshows, live-action editing, talking heads — say kindly this skill makes cinematic 3D; offer closest style if genuine (machine explainer → INNERWORKS), else say not the right tool.

**Preview expectation (once):** 13 director styles self-check stills, deliver final directly. Others: one plain sentence that preview one gets 1–2 refinement rounds (PRECISION/INNERWORKS: plan round two). Never promise reference-listed unsupported features (e.g. WORLDFORGE no water/forest/animal/crowd systems; BUILDFORGE fits simple orthogonal buildings; construction animation ≠ engineering instruction) — but unsupported ≠ steer topic: build what's needed, say what's simplified, budget a stills round.

## Setup (condensed — unabridged: `detail-setup-produksi.md`)

Read `references/production-kit.md` before code, its last section before first render. Local only (skip in chat):

0. **Install missing tools for the buyer:** `bash SKILL_DIR/scripts/setup-tools.sh node=22.18 ffmpeg` (macOS/Linux) or the PowerShell equivalent in detail — installs into `~/.kreatorlab` via micromamba, no admin/Homebrew; tell buyer once + ask once before first install; never send them to a terminal. `KREATORLAB TOOLS READY` → prefix later shells with printed `PATH PREFIX`. Exit 11 (network permission) → rerun once escalated (`KREATORLAB_ESCALATED=1`) before any other step. `FAILED` → plain-words reason, stop.
1. `node SKILL_DIR/new-project.mjs <folder> --kit=<style>` (permission rules: director styles + Door B VO = no question; Door A = at look check; classic = ask). Never copy `PACKED_SOURCE*.txt` by hand; project-style kits never take another kit. Read kit `KIT.md`; first project on a machine: register example + check stills once.
2. `npm ci`, `npm run check-env`, `npm run smoke`, **look at** `out/smoke/_sheet.jpg` — promise nothing until smoke is correct. Whisper missing → run `node SKILL_DIR/scripts/setup-whisper.mjs` yourself (≈550 MB model; exit 4 → rerun escalated; exit 3 → ask once for VO text). Tell buyer once about first-setup downloads (≈370 MB + ≈170 MB Chrome).
3. Build on `src/core`; reuse engines; **never copy a demo's story/cast/product/geometry/set/numbers/timings**.
4. Timing: `npm run vo -- <audio>`; key all cuts/events/captions/sounds from the script clock (`voice(SCRIPT, vo.words)` → `S.at(...)`/`S.caps()` in `src/core/film/naskah.ts`), never bare seconds; keep project `src/ciri.json` seed, never reset it.
5. Preview `npx remotion render <Preview> …`; final `npm run render:final -- --comp=<Final> --out=… --vo=… --offset=… --cuts=…` (segmented/restartable, −14 LUFS, QA first).

## Production contract (classic/light styles; full text in `detail-setup-produksi.md`)

The 13 director styles use their own zero-prompt contracts in their references. For the rest: inspect + preserve files, scaffold with permission · brief from the VO's transcribed words when a VO exists (never ask) · defaults 9:16, preview 540×960@30, final 1080×1920@60 · **VO decision required** (VO file received, or music/SFX-only explicitly chosen; never a synthetic narrator by default) · timing from measured VO, offset per recording, never speed/pitch/trim silently · look-dev: 3–5 s highest-risk render vs `references/quality-bar/` · preview ≤20 s whole else 15–20 s section, stills at every beat, QA FAILs fixed before showing, approval before final · final via `render:final --cuts --sound` (−14 LUFS, peak <−1 dBFS; `--no-sound` only if buyer asked), verify ffprobe/silencedetect/frames · determinism only (`useCurrentFrame`/`useVideoConfig`, `ThreeCanvas`; no `useFrame`/clocks/unseeded random/CSS autoplay) · report verified/unverified honestly.

## QA gate: no tembus, no kedip, no loncat (every style)

Same gate everywhere (`references/quality-gates.md` › QA gate, `starter/scripts/qa-gate.mjs`). Tag acting things with `<Solid>` (`src/core/qa/scene-qa.tsx`): characters `kind="body"`, held/moving props `"prop"` + `touch={[holderId]}`, sat/leaned/walked-past furniture `"set"` + `touch={["*"]}` (director styles + BONGKAR parts pre-tagged; STORYBOOK/PANELVERSE use the clean-frame scan). Before every preview shown and every final: `node scripts/qa-scene.mjs --comp=<Preview> --cuts=<cuts>` — checks TEMBUS/LONCAT/KEDIP + blinks/pops/flicker in 3D-only frames. **FAIL** = fix cause, rerun, never show/deliver. **CHECK** = inspect each `qa-video_*.jpg`; designed changes get `"ok: <why>"` in `qa-video.review.json` (never for unchecked frames). Post-final hard scan `qa-video.mjs --hard-only`. Buyer hears only the plain outcome, never tool names. Full gate text: `detail-qa-hd.md`.

## Format, set builder, HD look, render profile, variety

**Format.** Portrait 9:16 default everywhere (1080×1920@60, preview 540×960@30); never ask/suggest/infer it. Landscape 16:9 (1920×1080@60) in all styles **except PALUNG**, only on the buyer's words ("landscape/16:9/horizontal/mendatar/layar lebar/versi YouTube" — "YouTube Short" stays portrait); directed wide, never cropped/padded/re-encoded. Both formats: portrait final first, then landscape from same story/VO, stills re-checked, two files delivered. Square not offered. Flags: `detail-setup-produksi.md`.

**The script owns the places; the style owns the look.** Read places off the script scene by scene and move the film when the script moves; never import a place from an example. **Build what's missing first** (set builder, `props.json`/parts, new geometry) — never bend the script to existing assets, propose a "supported" topic, drop a sentence, or silently substitute. True engine limit only → keep the sentence, show the closest honest stand-in, say one line why, offer the fitting style. In CERDIK/TIPIKAL/NEKAT/CHRONICLE/CHARACTER FLOW/PANELVERSE/STORYBOOK build sets from the script (`--places`, layouts per each `KIT.md` › "Set builder"; CHRONICLE `era` kuno/kolonial/modern); ready set only when the script truly happens there; CINÉSTORY builds per story; BEDAH/BONGKAR/NEGERI fixed stage. CERDIK PRO assets: `node scripts/setup-assets.mjs` once (≈180 MB; exit 11 → rerun escalated). Moving a scene = revision.

**HD look (default):** film-grade light, reflections, rim light, slow drift, richer assets, keyword-tinted captions. Old look only on request/pre-v1.13 series match (switches: `detail-qa-hd.md`).

**Render profile (v2.0.0).** Final script picks per computer (`scripts/perangkat.mjs`): **standar** (default; delivery size + SMAA, ~2× faster than old HD, identical on phones) · **hemat** (auto ≤8 GB RAM or standar est. >20 min; drops AO/DoF) · **maks** (old 1.5× supersample, only on buyer request `--hd`). It test-renders 1 s and prints `PROFIL RENDER:`/`PERKIRAAN RENDER:` — tell the buyer once in one plain sentence ("Render videonya sekitar 8 menit."), never name profiles/passes/tools. QA PASS is remembered across preview→final. Full rules: `detail-render-variasi.md`.

**Variety.** Before choosing a world/set/location (non-series): `node SKILL_DIR/scripts/variasi.mjs lihat <gaya>`; differ from each of the last 3 films in ≥3 of world/set · layout · time · weather · palette/costume · camera, plus one original element for this story; verify `variasi.mjs cek <gaya> '<json>'` (exit 3 = change), record `variasi.mjs catat …` after delivery. Series: `"seri": "<name>"`; preset-fixed world: `"seri": "preset-<nama>"`, variety only inside `boleh_beda`. Ledger never leaves the buyer's computer; never mention it. Full rules: `detail-render-variasi.md`.

## Invocation, brand kit, output, hard rules

**Invocation:** `/kreatorlab-motion-3d` + ordinary request (examples: `detail-contoh-invokasi.md`). No template prompt needed: install once, then idea (script→look→voice→video) or VO (straight to video), revisions in plain words.

**Brand kit:** preset → `preset.mjs brand <preset> <project>/kreatorlab-brand.json --skill motion-3d` (CINÉSTORY's `make.mjs` finds it there by itself); buyer kit → copy to `src/brand.json` (+logo `public/brand/`), use `src/core/type/brand.ts` (`brandName()`, `brandAccent()` fallback to style colour). World stays in style art unless asked; never 3D-extrude/animate logos unless asked; no kit → neutral. Create-kit request → save Preset Kreator (hex colours, preset-kreator.md §4).

**Output:** organised source; preview+final MP4 locations; verified/unverified/reproduce note. No untrusted downloads; permission for installs/large downloads; licensed assets only.

**Never edit the installed skill** (`SKILL_DIR`) in a buyer session; learnings go in project `NOTES.md`, never references/registry.

**Where made:** local agent + Node ≥22.18 (CINÉSTORY 3D, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR) / ≥22.13 (others), step 0 installs it, `check-env` verifies. Plain claude.ai chat can't render → explain kindly, point to `PANDUAN.md`. Sandbox/Windows/other-agent rules: `detail-agent-lain.md`.

## Detail Files

- `detail-kit-inventory.md` — full starter/kit contents, reference films per kit, Node minimums. Open with `muse.read` when you need what's inside a kit or which example film proves a style.
- `detail-door-b.md` — per-style Door B triggers, zero-prompt workflows, Door A fallbacks (13 director styles). Open when a ready VO/subject brief arrives for one of those styles.
- `detail-pilihan-gaya.md` — one-line description of all 29 styles + every "Prefer X over Y" rule. Open when choosing between styles or when the buyer names a style.
- `detail-suara-lookcheck.md` — look-check commands per style (incl. provisional voice) + full Voice step (ElevenLabs connector/key/other-site flows, exact buyer sentences). Open for Door A steps 2–3.
- `detail-setup-produksi.md` — unabridged setup steps 0–5, production contract, per-style transcribe commands, landscape flags. Open before first code/render on a machine and before finals in classic/light styles.
- `detail-contoh-invokasi.md` — Door A / Door B / music-only example requests verbatim. Open when showing the buyer how to invoke the skill.
- `detail-render-variasi.md` — render profiles (standar/hemat/maks), QA-pass memory, variety ledger rules. Open before finals and when choosing a new set/world.
- `detail-qa-hd.md` — QA gate full text (Solid tagging, FAIL/CHECK handling, hard scan) + HD look / old-look switches. Open before previews/finals and when setting the look.
- `detail-agent-lain.md` — other coding agents: sandbox escalation, Windows/PowerShell, non-interactive rules. Open when a session runs outside Claude Code or downloads fail.
- `gaya-detail.md` (pre-existing) — buyer-facing per-style examples/limits in Indonesian. Open when the buyer asks what a style can do.
- `troubleshooting.md` (pre-existing) — problem → cause → fix table (buyer-facing). Open when the buyer reports an error or a wrong result.
- `waktu-render.md` (pre-existing) — locked library versions, render-time estimates, standar/hemat/maks explained for buyers. Open when asked how long rendering takes or about quality modes.
