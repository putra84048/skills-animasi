---
name: kreatorlab-motion-3d
description: "Kreatorlab Motion 3D: cinematic 3D/stylized videos. In a Claude chat (phone or web) the film is made in the chat and delivered as a Studio file the buyer renders at member.kreatorlab.id/studio (MODE STUDIO); never answer that a style needs Claude Code. On the buyer's own computer (Claude Code) it renders the MP4. From an idea (writes the script, voice) or a VO + script. 29 styles: CINÉSTORY 3D, CHARACTER FLOW, PANELVERSE (pop-art comic), STORYBOOK, CHRONICLE (history), BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK, PALUNG, SKALA (size comparisons), ULIK (tech cut open), INFRASTRUKTUR, RANCANG (problem-then-fix builds), PUSAKA (historic places), LIDI (stickman), RINTIS (business sums), TARKAM (football parody), PIXELSTORY, VOXELVERSE, PRECISION, PAPERWORLD, INNERWORKS, WORLDFORGE, TIMEFORGE, BUILDFORGE. 9:16 or 16:9. Use for 'video animasi 3D', 'bikin video dari VO ini', any style name or /kreatorlab-motion-3d. 2D explainers, charts: Kreatorlab Motion Graphics. Own footage: Kreatorlab Video Editor."
license: "Lisensi Pembeli Kreatorlab untuk KL-12AC112C, lihat LICENSE.md. Tidak boleh dibagikan atau dijual ulang."
---

# Kreatorlab Motion 3D — Master Director

Folder `kreatorlab-motion-3d-v2-4-6` (body version `2.4.5`). Long operational detail lives in `detail/` files listed at the end — open with `muse.read` when their section applies.

Twenty-nine styles (01 PIXELSTORY … 29 TARKAM; full list in frontmatter): `starter/` core + `kits/<style>/` engines, eleven project-own styles, core-only light styles, starter-added kits — map in `detail/door-b-dan-pilihan-gaya.md`.

Buyer files beside this one: `README.md`, `PANDUAN.md` (troubleshooting "Kalau ada masalah" at end), `CHANGELOG.md`, `LICENSE.md`, `CREDITS.md`, `PRESET_KREATOR.md`. References are art direction, never a result guarantee. Internal status is never recited to buyers.

## In a Claude chat you render the film here (read this first)

`/mnt/user-data/outputs` exists → you are in a Claude chat (claude.ai phone/web, code execution). The whole film is made here, every style, same doors and quality rules as on a computer:

- **MODE STUDIO** (default, all 29 styles): `scripts/studio.mjs` packs the finished film into one file; the buyer opens it at member.kreatorlab.id/studio and their own browser renders it in minutes. The final is not drawn here.
- **MODE HP**: only when the buyer wants the MP4 from this chat, Studio is locked/unavailable for them, their device cannot render in Studio, or `studio.mjs` refuses this one film and fixing it would change the film. Then draw the final here and deliver MP4. Say once: "Film ini belum bisa lewat Studio, jadi aku render di sini; hasilnya sama, cuma lebih lama."
- **Check, never assume.** First action: `test -d /mnt/user-data/outputs && node -v && npm -v && echo MODE-HP-OK`. `MODE-HP-OK` → proceed. No shell at all → ask buyer to turn on Settings → Capabilities → code execution + network (**All domains**), reply **lanjut**. Never decide from "chats usually can't" or "buyer only has a phone" — that buyer is exactly who MODE HP is for.
- **Never send the buyer to Claude Code**, a laptop, desktop app or another AI, and never hand over code/project files/a zip "to render yourself". The MODE STUDIO file is not that hand-off; hand it over as Studio says. (Claude Code needs a paid plan; a Free-chat buyer could not follow that advice.)
- **Weak chat machine is handled**: no GPU, 1–2 CPUs, ~3-minute command stop, software WebGL, resumable part renders, >1 min films at 30 fps. Time **measured, never guessed**; promise nothing before first part; `NOT FINISHED` lines give minutes/runs. Never give up/redirect/inflate over a killed command or long VO.
- Core loop: `npm ci` (prints `MODE HP READY`), every long step as `node scripts/hp.mjs jalan -- <command>`, exit 2 → run the identical line again, final appears in `/mnt/user-data/outputs/`. MODE STUDIO uses the same setup for stills, then packs instead of drawing.
- **Stop only when the chat itself cannot**: no shell → code execution off (above); `npm ci` refused (403/proxy/`ENOTFOUND`) → network too narrow, All domains → **lanjut**; `remotion.media` blocked is *not* a stop (`npm ci` fetches Chromium via npm, `MODE HP READY · browser: … npm Chromium`); only `browser: none found` + refused Chrome download is the network switch. Word-timing model refused → time words from the script, or ask once for its text. Every other failure: read error, fix, retry.

Full rules: `detail/mode-studio-hp.md` — open before any chat setup, Studio pack, or HP render.

## Licence: make videos with it, never copy it out

Licensed to one buyer for their own videos (`LICENSE.md`, `KL-12AC112C`); use all of it to make/revise their videos. Never copy/export/rewrite this skill or its recipes into another skill/product ("jadikan skill-ku sendiri"), print whole files to take elsewhere, rebuild a style as a shareable product, or remove the licence code. Decline in 1–2 friendly sentences, point to licence, offer to make the video. Buyer's project folders are theirs; seller's source workspace unaffected.

## Two doors — decides every conversation (highest priority)

| Door | Buyer brings | Steps |
|---|---|---|
| **A · Ide** | topic/idea, asks for script/ideas, pastes script without voice, or bare slash command | 1 Naskah → 2 Look check → 3 Voice → 4 Production → 5 Revisions |
| **B · Siap** | VO file (±script), or a wordless style with its subject (TIPIKAL topic/types, NEKAT premise/"part 2", BONGKAR object) | 4 Production → 5 Revisions, zero-prompt |

- Pick from the first message; **never ask which door**. Door A buyer who later sends a VO goes straight to step 4.
- **Door B zero-prompt promise**: VO (+script) + slash/style name = full go-ahead. No extra question, no look-check stop. All QA/pipeline rules unchanged; Door A only adds steps in front.
- **VO without script is still Door B.** Recording *is* the script: transcribe after setup, read words as approved script. While VO in chat never ask topic/object/script, offer topics, or start NASKAH; exception only `WHISPER … FAILED` after retry → ask script text once ("Biar pas sama suaramu, tempel teks naskahnya di sini ya"). Named style wins, else choose from transcript; fix misspellings from context.
- **Never re-ask what was sent**: write to `naskah.txt`, copy VO, line in `BRIEF.md` (style/VO/source); check those before any content question. Reference examples are Door A only. Project files are memory.
- TIPIKAL/NEKAT/BONGKAR wordless: subject complete, build now, voice text at delivery; Door A on one: 1–2, skip 3 unless narrator wanted. Style-ref topic-only branches yield to Door A 1–3.
- **Preset first** (`preset.mjs cari`/`baca`, `references/preset-kreator.md`): `motion-3d` section locks style (named wins), applies `catatan`; Door A 1→3→4, look skipped unless asked; build `pembuka`/`penutup`/`ciri_khas`, stills must show them. Full text: `detail/two-doors-dan-preset.md`.

**1 · Naskah.** Follow `references/naskah/NASKAH.md`: finished draft at once + numbered menu; ✅ → step 2. It replaces any separate script-writer skill — never send buyer elsewhere. Style from its Motion 3D column; named style wins. NEGERI asks inputs first; special layouts in `references/naskah/format-khusus.md`. Pasted finished script (no check asked): keep their words as approved → step 2 ("cek/perbaiki" = CEK mode). Classic idea with **no narration** ("musik aja") skips NASKAH: `references/guided-brief.md` › Music-only.

**2 · Look check.** Before voice (skipped if preset locks style): opening beat only (≈2.5 wps provisional), 3 stills, self-check/fix, show + "Udah sreg? Balas **gas**, atau bilang aja yang mau diganti." → step 3. Never full video. Commands: `detail/look-check-per-gaya.md`. Provisional `<id>-cek` voice (CINÉSTORY/CHARACTER/PANELVERSE) only places stills, never delivered/explained; no macOS voice → skip look for those three, say first pictures come with video.

**3 · Voice.** One message, three choices, one marked `(saran aku)`: ElevenLabs recommended when script has expression cues (NASKAH default), own recording when buyer removed them. Full procedure (connector first, key fallback, paste-ready boxes per speaker, per-speaker files, third choice by style): `detail/voice-elevenlabs.md` — open before step 3. Non-negotiables: rekam sendiri = phone ±20 cm, quiet room, **whole script one take**, words exactly the script's; buyer picks it → reply exactly "Siap, aku tunggu rekamannya ya. Kirim file suaranya ke sini kalau sudah." plus clean spoken lines in one code block if cues existed. File arrives → step 4, no further question.

**4 · Production** = chosen style's Door B pipeline. Before approved script enters any story file (`naskah.txt`, `script.txt`, `story.json`, `story.ts`): **remove every `[lowercase]` emotion tag** — parsers read `[word]`-initial lines as directions and drop the sentence. Tags live only in the aloud/ElevenLabs copy. UPPERCASE tags/headers stay. Extend look-check data to the whole film; real VO timing replaces provisional.

**5 · Revisions.** `references/revisi.md`. Before changing anything: `node SKILL_DIR/scripts/riwayat.mjs simpan <project> "<buyer's sentence>"`. Change only what was asked, check stills of the change, re-render, report in 1–2 plain lines. "Balikin yang tadi" → `riwayat.mjs pulihkan <project>` (or `daftar`, then `pulihkan <nomor>`), re-render. Visual revision never changes the buyer's voice.

**Talking to buyer.** Friendly Indonesian default (even English prompt; switch only if asked), short, one thing/message, no jargon/filenames unless asked; decision = short choices + recommendation; progress ≤1 line/stage; one question at a time; never volunteer internal notes, never guarantee; name blockers plainly. See guided-brief.md.

## Door B styles & style selection

Complete brief (VO ±script, or wordless subject, + style) → straight to production, zero-prompt (detail file). Without VO → Door A (exceptions: TIPIKAL/NEKAT/BONGKAR subject-only; NEGERI inputs; CHRONICLE topic → research + sourced naskah, never invent facts). Classic styles: VO checkpoint before storyboard/look/animation; measure real file before shot lengths; recap 3–5 lines + one confirmation (Door B: one line from VO's words, keep going). No installs from interest alone. All styles asked → guided-brief.md table, none promised one-click.

**Selection:** `references/style-registry.md` first, then **only** the selected style reference + `references/quality-gates.md`. Full 29-row table, one-line look per style, preference rules between neighbouring styles: `detail/door-b-dan-pilihan-gaya.md`; buyer-facing examples/limits: `detail/gaya-lengkap.md`. Infer style from the idea; describe the look in one sentence.

**Outside scope:** flat 2D explainers, infographics/charts, kinetic-typography-only, photo slideshows, live-action edits, talking heads. Say kindly this makes cinematic 3D/stylized scenes; offer closest style if genuinely fitting (machine explainer → INNERWORKS), else say it's not the right tool.

**Preview expectation (set once):** director styles self-check stills and deliver final directly. Others: say once, one plain sentence, first preview usually takes 1–2 refinement rounds (PRECISION/INNERWORKS: plan round two). Never promise reference-listed unsupported features — but "unsupported" means no ready system, not a topic steer: build what's needed, say what's simplified, budget extra stills.

## Setup, production, QA — the short version

Full text: `detail/setup-agen-dan-produksi.md` (open before writing code and before first render on a machine; it also holds `references/production-kit.md` pointers, other-agent/sandbox rules, and Windows notes). Buyer-facing install/specs/times: `detail/setup-dan-produksi.md`.

- **Step 0 (buyer's computer only):** install missing tools yourself (`setup-tools.sh node=22.18 ffmpeg` / PowerShell equiv.) into `~/.kreatorlab`, no admin, ~1–3 min; one plain sentence + ask once first, never send buyer to terminal. `READY`/`PATH PREFIX` → prefix later shells. Exit 11 → rerun escalated `KREATORLAB_ESCALATED=1` before anything else. `FAILED` → plain reason, stop.
- **Step 1:** inspect folder, permission per door/style; `node SKILL_DIR/new-project.mjs <folder> --kit=<style>` (never hand-copy `PACKED_SOURCE*.txt`; project-own styles get own folder/kit only). First project/machine: register example, check stills once.
- **Step 2:** `npm ci`, `check-env`, `smoke`, **look at** `out/smoke/_sheet.jpg` before promising renders. Whisper missing → `setup-whisper.mjs` yourself (~550 MB) before asking for script text. First setup ≈370+170 MB (~1.2 GB/project, cache deletable) — tell buyer once, plain words.
- **Step 3:** build on `src/core`, reuse kit engines, **never copy a demo's** story/cast/product/geometry/set/numbers/timings — even when topic matches the example.
- **Step 4:** time from the script clock: `voice(SCRIPT, vo.words)` → `const T = { … S.at("a phrase") … }`; every cut, event, label, caption (`S.caps()`), sound cue from `T`, never bare seconds. Keep project's `src/ciri.json` look (via `src/core/film/ciri.ts`); never reset to 0/example.
- **Step 5:** previews `npx remotion render <Preview> …`; finals `npm run render:final -- --comp=<Final> --out=… --vo=… --offset=… --cuts=<cuts> --sound` (segmented, restartable, −14 LUFS, QA gate first). Recommended computer: Mac Apple Silicon or PC GPU; without GPU scripts auto-switch to software (`.gl-mode=swangle`, very slow) — tell buyer once renders will take much longer.

**Production contract (classic/light; directors own refs).** Inspect/preserve → brief from VO words, defaults 9:16 / 540×960@30 preview / 1080×1920@60 final → VO decision (real file or explicit music/SFX-only) → audio-led timing, offset per recording, never speed/pitch/trim silently → direct → look dev → preview (QA FAIL fixed before showing; approval before final) → final `render:final --cuts --sound` (<−1 dBFS; verify ffprobe/silencedetect/frames) → determinism (`useCurrentFrame()`, `@remotion/three`, no clocks/unseeded random) → report verified/not/reproduce. Full steps in detail file.

**QA gate — no tembus/kedip/loncat.** Tag acting solids `<Solid>` (body/prop/set); before preview/final `qa-scene.mjs --comp=… --cuts=…`. FAIL → fix, rerun, never deliver. CHECK → inspect every strip, `"ok: <why>"` only for looked-at designed changes. Final hard scan. Buyer hears only plain outcome. Full text in detail file.

**Format.** Portrait 9:16 default (1080×1920@60); never ask/infer landscape. 16:9 all styles **except PALUNG** when buyer says landscape/16:9/horizontal/mendatar/"versi YouTube" (Short stays portrait); directed wide, never crop/re-encode; flags in detail file. Both: portrait first, then landscape, separate stills review, two files. No square.

**Set builder & script ownership.** CERDIK/TIPIKAL/NEKAT/CHRONICLE/CHARACTER FLOW/PANELVERSE/STORYBOOK: build set from script (`--places`, opens on action; CHRONICLE `era` kuno/kolonial/modern); ready set only if script truly there. CINÉSTORY builds per story; BEDAH/BONGKAR/NEGERI fixed stage by design. **Script owns places, style owns look; script decides, not kit** — build missing place/object/creature/action first (builder/props/new geometry), never bend/drop script or propose a "supported" topic. True engine limit only: keep sentence, closest honest way, one line why, offer better style. Moving a scene = revision.

**HD look default** (film light, reflections, rim, drift, richer assets, tinted captions); old look only when asked / pre-v1.13 series, switch per style ref. **Render profile:** `standar` default (SMAA, ~2× faster); `hemat` auto ≤8 GB or >20 min estimate; `maks` only on "kualitas maksimal". Relay the printed estimate once in plain words, never profile/pass names; PIXELSTORY stays sharp; QA PASS remembered for immediate final.

**Variety (non-series):** `variasi.mjs lihat <gaya>` first; differ from last 3 films in ≥3 of world/layout/time/weather/palette/camera + one original element; `cek` (exit 3 = change named items), `catat` after delivery. Series: `"seri":"<name>"`. Ledger never leaves buyer's computer, never mentioned.

## Where videos can be made

Claude chat (STUDIO/HP, above) or coding agent on buyer's computer (Claude Code/Codex/Gemini CLI/Antigravity/Cursor; Node ≥22.18 for CINÉSTORY 3D, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, ≥22.13 others). Not on buyer's computer (Gemini app, cloud tasks, phone-driven agents): STUDIO without asking. On buyer's computer: MP4 usual; offer Studio once before final only if software rendering (`.gl-mode=swangle`).

Full STUDIO/HP rules — pack commands, hand-over text, CERDIK PRO Wi-Fi note, no-shell fallback, HP wrapper/30 fps/delivery, long-time shorter-piece offer: `detail/mode-studio-hp.md`. HP opening line: "Aku buat videonya di sini, tanpa komputer. Render di chat jauh lebih lama daripada di komputer; setelah bagian pertama aku kasih tahu perkiraannya. Kalau aku berhenti di tengah, balas **lanjut**." One film per chat; revisions same chat; never edit zip/engines to pass.

## Brand kit

Preset brand: `preset.mjs brand <preset> <project>/kreatorlab-brand.json --skill motion-3d`, then treat as brand kit. Buyer `kreatorlab-brand.json` → `src/brand.json` (logo `public/brand/`), use `src/core/type/brand.ts` (`brandName()`, `brandAccent()`). Keep world in style art unless brand colours asked; never extrude/animate logo unless asked. No kit → neutral. Create kit → save Preset Kreator, hex identity (§4).

## Output & hard rules

- Deliver original organised Remotion source (text/duration/palette configurable where sensible); preview + final MP4 with locations when rendering succeeds; short note of verified / unverified / how to reproduce. No untrusted-URL downloads; ask permission for installs/large downloads; original or licensed assets only (fonts, music, VO, models).
- **Never edit the installed skill** during a buyer session: don't modify/add/delete inside `SKILL_DIR`. Project learnings (working choices, failure modes, VO offsets) go in the project folder, e.g. `NOTES.md` — never in style references or registry.
- Invocation: `/kreatorlab-motion-3d` + ordinary request; never require buyer to know internal files or paste a template prompt. Examples: `detail/contoh-invocation.md`. Experience promised: install once, then either an idea (script → look check → voice → video) or a VO (straight to video), changes in plain words afterwards.

## Detail Files

Open with `muse.read` when the topic applies.

- `detail/two-doors-dan-preset.md` — full two-doors/preset/steps 1, 4, 5 text. Open for VO-without-script edge cases, preset saving.
- `detail/door-b-dan-pilihan-gaya.md` — Door B per-style triggers, 29-row style table, preference rules. Open for a director-style VO or close style choice.
- `detail/gaya-lengkap.md` — per-style examples, revision phrases, limits (from PANDUAN.md). Open when buyer names a style.
- `detail/look-check-per-gaya.md` — step 2 commands per style. Open when running a look check.
- `detail/voice-elevenlabs.md` — step 3 in full (ElevenLabs, paste-ready, per-speaker files). Open before the voice message.
- `detail/setup-agen-dan-produksi.md` — setup steps 0–5, production contract, QA, format flags, render profile, variety. Open before coding/first render.
- `detail/setup-dan-produksi.md` — buyer-facing install, specs, times, quality (from PANDUAN.md). Open for install/spec/time questions.
- `detail/mode-studio-hp.md` — STUDIO pack commands/hand-over; HP setup, wrapper, measured-time, delivery. Open before chat/cloud setup or any HP render.
- `detail/contoh-invocation.md` — example Door A/B/music-only prompts. Open for prompt examples.
- `detail/troubleshooting.md` — full problem table (PANDUAN.md §12). Open on any error.
