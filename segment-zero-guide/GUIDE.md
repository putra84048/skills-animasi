# Segment Zero style — guide

Condensed from v1.2.0 pack (README, CHANGELOG, seven `sz-*` skills; originally replacing the €69 PDF guide). Detail not needed every turn: see [Detail Files](#detail-files).

## What this pack makes

A finished vertical Short: a **true story with a twist**, one AI narrator, a stylised 3D world in code (three.js), 1–2-word captions, music cut to the story, ~one real sound/sec — 1080×1920 MP4. Code frames: consistent characters, exact camera, fix by editing a file. User is director; Claude writes/builds/checks/reports, stops at three gates.

> "This is a living pack. I'll keep adding to it: more ready characters and worlds, more assets, and more guides, so every new Short gets faster to make. Updates within version 1.x are free for you, and you'll get an email each time something new is ready."

**Help line** (first session, failure twice, every error): email **hello@codedshorts.com** with (1) doctor report (`qc/doctor_report.md`), (2) screenshot, (3) one sentence on what you tried.

## Needs, install, start

- **Claude Code**; **Max** recommended, **Pro** lighter. **macOS 15+** or **Windows 10/11** 64-bit, ~**20 GB** disk. Pack installs Node, ffmpeg, Python, Chrome, three.js + engine with your OK each step; Apple silicon / dedicated GPU fastest. Optional: ElevenLabs, Epidemic Sound — can start without.
- Plugin install: unzip, move `segment-zero-style` permanent (not Downloads), `/plugin marketplace add /path/to/segment-zero-style`, `/plugin install segment-zero-style@segment-zero-style`, restart. Fallback: copy seven `plugin/skills/` folders to `~/.claude/skills/` (macOS) or `C:\Users\<you>\.claude\skills\` (Windows), restart, `/sz-start`.
- Start: empty channel folder, open in Claude Code, `/sz-start`. Flow: **setup → niche/brand → story/voice → picture → sound → publish**. Setup installs the engine (renderer/light/grade, rig + acting, 12 characters, 4 worlds, camera, captions, example); within 15 min you render a finished 4.6 s shot — the quality bar.

## Updates (from 1.1.0+, ~5 minutes)

Only additions: engine, channel and episodes keep working; a started episode renders the same frames. Replace `segment-zero-style` folder with new zip in same place → `/plugin marketplace update segment-zero-style` → `/plugin manage` → **Update now** (or uninstall + install) → `/reload-plugins` or new session → tell Claude in channel folder: **"Add the new extras from sz-setup."** Nothing reinstalled; your changed files kept (new version as `<file>.new`). Fallback: copy seven folders over, restart, then that step. Existing channel: extras only (`setup-detail.md` §0). History: `changelog-history.md`.

## Pipeline and gates

| step | skill | leaves behind |
|---|---|---|
| setup | `sz-setup` | tools + **engine installed, example frame rendered**, connectors checked, `CHANNEL.md` skeleton |
| 0 niche | `sz-niche` | 3 scored proposals + choice, brand kit, narrator voice, `CHANNEL.md`, `topics.md` (20–30) |
| 1 story | `sz-story` | `design.md`, `script.md` → **Gate A** → `audio/vo.wav`, `timeline.json` |
| visual | `sz-visual` | **look targets first**; engine copy, cast, camera plan, look frame, animatic, hook → **Gate B** → full picture |
| sound | `sz-sound` | music plan, `events.json`, `audio/mix.wav` (−14 LUFS) |
| publish | `sz-publish` | final MP4 → **Gate C** → thumbnail, `UPLOAD.md`, upload |

**Gate A** text (nothing paid before). **Gate B** hook final quality w/ music+sound (locks camera/look/cast). **Gate C** whole video, then packaging. Expect 2–4 versions at A, rounds at B — normal. Picture stops **always: look frame → animatic → final**, never merged; owner-eye review (≤3 fix rounds) before each, checked list shown.

**First Short, three equal ways** (`Path:` in `STATUS.md`): **remix demo** (own story/voice, ready world, re-dressed characters, one new prop; beginner default), **example episode** (`golden-spike` / `town-square`; `node tools/new-episode.mjs --list-examples`), or **catalog build**. New world from zero later. Plan ~a week of evenings; rough early previews normal.

## Ground rules (say once at new workspace)

1. **Own niche, own work.** Never reuse another channel's topics/characters/frames/scripts/music/look or Segment Zero's videos/topics/name. Pack assets are licensed for your videos as-is/changed incl. monetised/client work — use freely. YouTube excludes mass-produced/repetitive content: each Short is a new story/script/shots; a ready world may return, never as swapped-words template.
2. **Facts true and sourced.** Dramatise freely (roles not names, present tense, invented small talk); never change what happened.
3. **Money: cap, estimate, yes.** Ask episode cap (credits/$) before first estimate (`Budget cap:` in `STATUS.md`); before every paid call state count, cost, remaining cap; wait for yes. Never repeat a paid call "to retry".
4. **No result promises.** "Results are not guaranteed."
5. **User owns accounts** (creates, signs in, pays, accepts terms, connects). Never ask for keys/passwords/tokens/codes in chat; if pasted, say revoke it, don't use it.
6. **Licensed files stay in the workspace.** Never bundle/share/upload them elsewhere. Licence: one person, no sharing/resale (`LICENSE.md`).

## Ten quality rules

1. First sentence: drawable object + deliberate strange act; frame 0 medium shot with place visible; first second pushes in fast.
2. Picture proves narration: what the voice names is on screen within ±0.1 s.
3. 1–2 actions per sentence; twist-critical detail readable on a phone ≥ ~1 s.
4. Plant the twist rule as a physical object in the first third, pay off with the same object; twist works sound-off.
5. Camera never stops, never passes through geometry; full quality = one continuous camera, DOF every shot (hard cut only with listed reason); important content in 10–90% width, outside caption band (62–76% height).
6. Rig-drawn characters, locked look (below), acting every sentence, smooth motion — no pose snaps.
7. Light from engine states, measured, never by eye; never a grey preview — first visual is a look frame.
8. ~1 real sound/sec: ambience, character sounds, hit on every visible event; downbeat on hook key word, final hit on last word.
9. Times are word indices, never seconds.
10. Fix weak spots before showing; ask notes actively. Cheap animatic beats rejected final.

## How to talk and work

Short, concrete, user's language; stills/sheets/previews, not code. One question at a time with a default. Before long work, say what happens and how long. Beginner mode (default if unsure): small steps, "**you should now see …**" checkpoint + stage image each step, terms in one sentence, no code unless asked. New `qc/<topic>/rN` per round, downscaled views; `LESSONS.md` after each gate. Renders fill the **system disk**. Guide-tier file `segment-zero-style_for-claude.md`, if present: note in `CHANNEL.md`, on-demand only (stuck twice/quality/"why") — `grep -n`, ~60 lines, never whole file. On failure: one sentence what + next step (`sz-setup` → `references/troubleshooting.md`); twice → doctor + help line + stop.

## Models, time, budget mode

Ask the user's plan (Claude can't read it); say at setup and before visual. **Max/Ultra:** visual = Fable 5.2 `/effort xhigh`, others Fable/Opus 5.5 high. **Pro:** visual = Opus 5.5 xhigh (Fable billed from credits), others Opus high. Short scene (1–3 shots) fine on Opus 5.5 xhigh any plan. `/effort ultracode` optional (Pro: Dynamic workflows first) — warn: ~200–300k tokens/builder, four at once can empty a 5-hour window in < 1 h; one session at a time. Reasons: `sz-start` → `references/models-and-usage.md`.

Time = user attention (renders run alone). First Short: setup+demo 30–60 min, niche/story/sound 1–2 h each, look targets 30–60 min, picture to Gate B 1–2 evenings, publish 30–60 min. Later: look targets 1–2 h, picture 2–4 evenings to B + 2–3 after, publish ~30 min. Pro picture spreads over days; say what was saved and where to continue.

`CHANNEL.md` budget mode: **full quality** or **cheaper path** (each step names both and what cheaper loses; engine/locked standard never cheaper).

## Step 0 — niche and brand (`sz-niche`)

Output: 3 scored proposals + recommendation, user's choice, brand kit in `brand/`, narrator voice, `CHANNEL.md`, `topics.md` 20–30 scored; 1–2 sessions. Niche must be the user's own. Interview small groups with defaults → `brand/interview.md`. Research 8–12 candidates (true stories + mechanism; trend/shelf/search; 5-line story-supply test each), score to top 3. Proposals: pitch, audience, 5 topics (object/act/twist), scores, difficulty, world/cast — **wait for choice**. Brand kit: names 8–12 (user checks handles), tagline, palette/look/type/captions, character style bible on rig, logo/avatar/banner/watermark/end card/thumbnail (code/SVG first; paid after estimate+yes), signature sound (owned/licensed), narrator (2–3 tests after estimate). Topics: object/act/twist/payoff/≥1 verified source/score/`idea`; 3–5 reusing one world; prefer catalog-fitting, note ids. Cheaper: favourite niche only, palette+style+voice, 10 topics. Full: `niche-story-detail.md`.

## Step 1 — story → Gate A → voice → timeline (`sz-story`)

Output: `design.md`, `script.md`, `lines.json`, `audio/vo.wav`, `timeline.json`; 1–3 h. (1) Topic: five questions all yes; episode + `STATUS.md`; first Short → three ways/`Path:`. (2) Design first: core, type, 3 openings, beats→length, world (catalog ids), shots, ending. (3) Script: third person, roles not names, 1–2 actions/sentence, plant/payoff object (≤3–5 s after payoff), 2 sources/fact, lint. (4) **Gate A**: five answers, openings, numbered script at 240 wpm, plant/payoff lines, lint, facts — stop (2–4 versions normal), approval only on explicit OK. (5) Budget cap once → voice estimate + image plan → one plain-text take (no tags) → voice test at film tempo before picture. (6) Timeline ~240 wpm, pauses, optional slower hook, transcript ≥ 0.99 every difference read, levels; pickups over retakes. Voice/timeline = film clock, all keys by word index. Cheaper: direct script + one-paragraph design (misread can reach final). Full: `niche-story-detail.md`.

## Visual (`sz-visual`)

The shipped engine (`engine/`) is the only renderer/light/post/character system — **never rebuild or simplify it**; add a module or copy of closest example in-style when missing. **Step 1 look targets first: without them you won't get this look.** Locked standard:

| part | locked to |
|---|---|
| renderer/post/light | `core/stage.js`, `core/post.js` (AO, haze, sun rays, DOF, bloom, grade); light states `core/layout.js` (`yard/summer/grey/drizzle/kitchen/hill…/moon/dawn/day/studio`) — new place copies closest |
| characters | `cast/figure.js` + `cast/costumes.js` (12 + 75 library; copy closest, change it): **flat 2D puppets, bold ink outline, like `look_pack/char_01_hero.jpg`** — round white head, flat body, thin black limbs, mittens/boots. Never 3D egg/capsule, incl. look targets |
| acting | `cast/acting.js` incl. 1.2 `strike/stance/stepInto/react/hop/shake`, prop acting, 18 expressions; crowd `cast/crowd.js` (off unless asked) |
| world | `CATALOG.md` first (~100 ready, previews + use-when); examples `sets/portal/depot/town/kitchen.js`; `kit/` materials, real metres, never bare grey |
| camera | `core/cam.js` splines on word times; continuous + focus pulls default; hook one take |
| quality | preview `s=1`; final `s=2&mb=6&mbmax=32&sh=.7` |
| order | look targets; `node tools/gate.mjs <slug>` passes before cast step and any animatic |
| first visuals | look targets → **look frame** (cast in lit, dressed set) — never grey blocking |

Picture-only (no voice yet): estimated timeline 230–250 wpm (+ optional `"film_dur"`); real voice later replaces it, no code change — re-render animatic before final.

**Order:** 1 look targets (routes: **A** hand Nano Banana in Gemini [default], **B** Gemini API own key — **only fully automatic**, **C** ElevenLabs/own tool; before C warn: drag 4 style images into ElevenLabs once per channel, 2 min, then reused; no-upload path exists. Fit plan to remaining cap before estimating. Style anchor: 3–4 hook frames, user picks → `Style anchor:`; then cast/asset sheets, key frames; check vs `char_01_hero`, no text, right light; 31 pack images included; no tool → `none (pack only)`, say less faithful, never skip silently) → 2 episode engine copy (`new-episode.mjs`; `--example/--with/--add/--full`), hook renders, timeline in → 3 cast → 4 camera plan + focus column with 3 focus stills, wait OK → 5 dressed world (3×3 test, 3 layers, ≥6 indoor/≥4 outdoor clusters, life in back, no bare surface, cloudy sky), light tuned → **look frame STOP** → 6 animatic + `--camcheck` + paint-overs **STOP** → 7 build hero assets/set in film cameras → 8 light/grade vs anchor → 9 hook final w/ sound → **Gate B** (OK → `Gate B: approved`, hook lock, pixel-identical unless asked) → 10 rest as takes, key frame per place, mute test → 11 sound/publish. One hook shot before width; Gate B day one. Previews always engine-lit, never sent alone as "placeholder" — with look frame + next-step line.

**Checks before user sees anything:** `render ok`; framing (heads ≤ ~18% except first second/deliberate detail, nothing important in caption band, `framecheck.mjs` pass); `lookcheck.mjs` vs anchor (flat grey fails); grid (no bare cell, one material ≤ 2/9 cells, day clouds, last-beat hero ≥ ¼ height); side-by-side anchor. Owner-eye: `framecheck` (doer 10–90% facing camera, hand↔tool ≤ 1 cm, contact ≤ 5 mm, no foot slide), `--camcheck` (no standing camera/unlisted cut, DOF on, barely-changing windows, camera ≥ 1 m from character), by-eye phone-size (acting, hit weight, depth, light, every sentence shown). Fix ≤ 3 rounds; "barely changes" WARN = failure before final; leftovers stated open. Show passed/fixed/n-a/open per section. Cheaper: clean cuts, fewer look rounds, hero/rival costumes only, final hook only (`s=1.5&mb=4&mbmax=16` rest). Full: `visual-detail.md`.

## Sound (`sz-sound`)

Output: `audio/KIT.md`, `audio/sfx/kit.json`, `audio/events.json`, `audio/mix.wav` **−14 LUFS, true peak ≤ −2 dBTP**, + report. Starts with hook (Gate B judged with sound). Layers: music cut to story; per-place ambience; character sounds; event hit on its word. **~1 cue/sec** (60 s ≈ 60–75); loudness-pass can sound empty — judge by ear; first 5 s SFX clearly audible. Order: hook music measured/chosen, events while building (`mix.py --hook`) → parts write events after Gate B → one download question (~8 tracks w/ stems + 40–70 SFX; previews free) → kit, mix, fixes, listen as viewer. Licences: own Epidemic plan (safelisted) or checked free libraries; files stay in workspace; generated SFX only for uncovered gaps with OK, never signature; never other channels' audio. Cheaper: music + 1 ambience/place + 15–25 key hits (empty between events).

## Publish (`sz-publish`)

Output: `out/final.mp4` (1080×1920, 30 fps, H.264+AAC, −14 LUFS), `preview_720p.mp4`, thumbnail, `UPLOAD.md`; after: `topics.md` line + `analytics.csv`. Order: final render+checks (s2, motion blur, post, loudness, black frames, glitch, hook growth, stills, 2 fps strip watched) → **Gate C** (final/preview + caption-free twist→end: *"Do you understand the trick without sound?"*; wait; OK → `Gate C: approved`) → post (watermark from 3 s, end card after last word + signature sound, thumbnail clean frame) → packaging (3 title/thumbnail/description angles, fact-checker winner, tags/hashtags/pinned/Reels-TikTok caption) → upload (default `UPLOAD.md` + user drags MP4 into YouTube Studio; optional API `upload-api.md`) → after: comments, 24/48 h, lessons, packs. Never publish/schedule/visibility without explicit OK per video; never accept YouTube/Google terms; never claim results.

## Setup (`sz-setup`)

One session to workspace + tools + engine + example frame on user's GPU + tested connectors (or manual fallback); 20–45 min mostly downloads. Order: interview → workspace → preflight doctor → install missing → project tools → GPU test → engine → demo shot → connectors → **READY**. Say first: "This takes 30–60 minutes, mostly downloads. At the end you will see a finished 5-second shot in our style, rendered on your own computer." User runs password/sign-in steps; ask before install groups; never skip test render.

Existing channel after update: extras only — "Your channel and your episodes keep working exactly as they are. The update only adds new things." (`install-engine.mjs --extras`; changed files kept as `.new`; never `--update` unless asked.) Doctor (`doctor.mjs`): OS, Node ≥ 20, git, ffmpeg/ffprobe, Python ≥ 3.11+venv, Chrome, npm, Remotion, disk (workspace + system), RAM → `qc/doctor_report.md`; one plain sentence per non-OK; rerun to no MISSING. Tools: `three@0.170.0` pinned + puppeteer-core; Python 3.12 venv (numpy/scipy/soundfile/pyloudnorm); whisper only if not ElevenLabs-transcribing; Remotion pinned 4.0.532/React 19.2.3 (free ≤ 3 employees; else engine draws post). GPU test: 1080×1920/30 fps/60 frames, real GPU not SwiftShader. Engine asks re Montserrat OFL font or user's TTF. Demo: 4.6 s final render (~1–3 min recent GPU); show 2.5 s still; record GPU + s/frame in `CHANNEL.md` (60 s film = s/frame × 1800). Connectors: ElevenLabs full MCP `https://api.elevenlabs.io/v1/mcp` (detect voice-only restricted version) and Epidemic Sound (own plan, safelisted); one free test each, no paid calls in setup; declined → manual fallback, plainly **not recommended**. Full: `setup-detail.md`.

## Router: what now

Read workspace first; answer 1–2 sentences (where, next, how long), load that skill. 0. Old/missing `engine/VERSION` or updated → `sz-setup` §0 extras. 1. No workspace/tools/`engine/`/demo → `sz-setup` (broken → §doctor). 1b. First Short no `Path:` → three ways at `sz-story` step 1. 2. No niche/narrator/style → `sz-niche`. 3. No Gate A → `sz-story`. 4. Script yes, no timeline → `sz-story` voice. 5. No `Style anchor:` → `sz-visual` Step 1; anchor yes, no Gate B → `sz-visual`. 6. Picture yes, no `mix.wav` → `sz-sound`. 7. Mix yes, no Gate C → `sz-publish`.

## Catalog (summary)

Read `CATALOG.md` at step 0, name modules in every design/brief. Each: `build(ctx, o)`, `demo(ctx)` (`?m=<demo>`); read header first; previews in `catalog/`. Licensed for your videos as-is/changed; never extract/share/sell alone. 1.2.0 adds 94 packs: castles/tunnels, newsroom/press, glass HQ/datacentre, snowy valleys, desert range, polder, town crossroads + traffic, sea/harbour, winter front, tanks/ships/planes/trains/vehicles, 75 characters + crowd, 76 materials, ~50 skies. `town` = 1.1.0 old episodes; new prefer `town_square`. Tables below.

## Detail Files

- `niche-story-detail.md` — full `sz-niche` + `sz-story`. Open with `muse.read` for niche/brand or topic → Gate A → voice → timeline.
- `visual-detail.md` — full `sz-visual`. Open with `muse.read` when building pictures or judging a preview.
- `setup-detail.md` — full `sz-setup`. Open with `muse.read` when installing, repairing, updating.
- `catalog-places.md` — places table. Open with `muse.read` when choosing a place.
- `catalog-props-characters.md` — props + characters tables. Open with `muse.read` when choosing a prop/character/action/crowd.
- `catalog-materials-skies.md` — materials + skies. Open with `muse.read` when picking material or sky/light.
- `changelog-history.md` — v1.0.0–1.2.0 changelog. Open with `muse.read` for version history; older update steps superseded above.
- `start-sound-publish-detail.md` — full `sz-start`, `sz-sound`, `sz-publish`. Open with `muse.read` when routing, mixing, or publishing.
