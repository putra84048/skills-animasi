# Detail: Setup agen, kontrak produksi, QA, format, set builder, HD, profil render, variasi — Kreatorlab Motion 3D

Dari SKILL-original.md. Buka dengan muse.read sebelum menulis kode, sebelum render pertama di mesin baru, dan saat menjalankan QA/format/variasi. File buyer-facing untuk instalasi ada di detail/setup-dan-produksi.md.

## Setup and the production kit

Read [references/production-kit.md](references/production-kit.md) before writing code, and its last section (Environment setup and troubleshooting) before the first render on a machine. In short:

0. **Missing tools are installed for the buyer (local computer only — skip in a claude.ai chat).** First command on a machine, before `new-project.mjs`: macOS/Linux `bash SKILL_DIR/scripts/setup-tools.sh node=22.18 ffmpeg`, Windows `powershell -NoProfile -ExecutionPolicy Bypass -File SKILL_DIR\scripts\setup-tools.ps1 node=22.18 ffmpeg`. When everything is already there it only checks (under a second, changes nothing — the usual case in Claude Code). When something is missing it installs exactly that (Node 22 + npm, FFmpeg + ffprobe; `whisper` and `python` are accepted too) into `~/.kreatorlab` from conda-forge through micromamba: no admin rights, no password, no Homebrew or winget, about 1–3 minutes and 150–600 MB. Before that first install tell the buyer in one plain sentence what is installed and ask once; never send the buyer to a terminal, nodejs.org or Homebrew. Last line: `KREATORLAB TOOLS READY` → if a `PATH PREFIX` line was printed, start **every** later shell command of this session with it (new terminals get it automatically); `KREATORLAB TOOLS NEED NETWORK PERMISSION` (exit 11) → re-run once with network permission and `KREATORLAB_ESCALATED=1` (see **Other coding agents**); `KREATORLAB TOOLS FAILED: …` → tell the buyer the reason in plain words and stop. A sandbox exit 11 means: re-run setup-tools itself with permission **before any other step** — do not move on because some system Node/FFmpeg seems to work. `new-project.mjs` repeats this check (exit 11 with the same agent instructions, and with `KREATORLAB_ESCALATED=1` it installs what is missing), so a skipped Step 0 is caught there.
1. Inspect the current folder. If there is no suitable Kreatorlab project, ask permission (CHARACTER FLOW, CINÉSTORY, PANELVERSE, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK, PALUNG: no question, see their references; every style with a VO in Door B: no question either; in Door A the look check is where this happens), then `node SKILL_DIR/new-project.mjs <folder> --kit=<style>` — it copies `SKILL_DIR/starter/` plus the style's kit (`kits/<style>/src/` into `src/`, `scripts/` into `scripts/`, `public/` into `public/`) with Node only, so no shell copy permissions are needed. The starter's and kits' source ships packed (`PACKED_SOURCE*.txt`, to stay under the app's 200-file skill upload limit): never copy those folders by hand. PRECISION and INNERWORKS have no kit folder: `--kit=precision` / `--kit=innerworks` set up the starter alone (their films are built on `src/core`). CINÉSTORY, STORYBOOK, CHRONICLE, BEDAH, CERDIK, NEGERI, TIPIKAL, NEKAT, BONGKAR, KOTAK and PALUNG are different: `--kit=cinestory|storybook|chronicle|bedah|cerdik|negeri|tipikal|nekat|bongkar|kotak|palung` copies `kits/<style>/project/` instead of the starter (marked with `kreatorlab-kit.json`), and such a project never takes another style's kit (use a new folder per style). Read that kit's `KIT.md`; on the first project on a machine, register the kit's example as a composition and check its stills once before building the buyer's film. `SKILL_DIR` is the folder containing this file.
2. `npm ci`, `npm run check-env`, then `npm run smoke`. **Word timing (every style that uses a VO):** when `check-env` reports whisper.cpp missing, run `node SKILL_DIR/scripts/setup-whisper.mjs` yourself before transcribing — it installs `whisper-cli` (through `setup-tools`, on macOS, Windows and Linux, no admin; an existing Homebrew `whisper-cpp` is reused) and downloads the ≈550 MB model once, then prints `WHISPER READY`. Never send the buyer to a terminal for it and never ask for the script text before trying it. `WHISPER NEEDS NETWORK PERMISSION` (exit 4) → re-run it once with network permission (see Other coding agents in `detail/mode-studio-hp.md`). `WHISPER NOT AVAILABLE` (exit 3) → then ask once for the VO text. Then and **look at** `out/smoke/_sheet.jpg`. Do not plan or promise renders until the smoke stills are correct. First setup downloads ≈370 MB of packages and ≈170 MB headless Chrome (≈1.2 GB on disk per project after the first render, plus a bundler cache in `node_modules/.cache` that can grow past 1 GB and is safe to delete) — tell the buyer once, in plain words: in Door B and the zero-prompt styles as a one-line notice (no question); in Door A the ✅ on the script is the go-ahead, so it is a one-line notice too; only an otherwise unprompted setup (the classic styles' production contract) asks first.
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

