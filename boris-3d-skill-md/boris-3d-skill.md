---
name: boris-3d
description: Makes finished animated videos and single shots in 15 code-built styles from one sentence, using the shipped style engines, plain three.js pages rendered headless, or Blender through a Blender MCP connection. Styles - pixel art explainer, newspaper collage, flat explainer, MS Paint stick figures, 3D reconstruction (bright clay or dark investigation), low poly shorts, 3D cartoon shorts (three.js or Blender), stick-figure "what if" stories, editorial paper collage, PS1-style low-poly film, PS1-style shorts, hand-drawn ink and watercolour, monochrome kinetic type reel, Roblox-style block character story shorts; plus two editing kits (talking-head recut, intro edit). Use when the user types /boris-3d or asks for an animated short, explainer, story short, 3D shot, cartoon, low poly, pixel art, collage, stick figure, block character or kinetic type video made with code, three.js or Blender, with voiceover, word-timed captions and sound. Not for editing photos, writing scripts alone, or live-action video generation.
---

# Boris x Claude: 3D Animation Skill

Make a finished animated video/shot from one or two sentences: pick style/route, build in code, prove with one test frame, render, hand over mp4 with voice, captions, sound.

```
/boris-3d make a 45 s low poly short about why casinos have no clocks
/boris-3d a 6 s newspaper collage shot: the headline "HARBOUR LAMP BURNS AGAIN" gets circled in red
/boris-3d 60 s flat explainer, 16:9, how a lighthouse lens works, use my voice file narration.wav
```

`TOOLS` = `${CLAUDE_SKILL_DIR}/tools` (folder next to this file). Node 18+ and ffmpeg required; tools print `--help`. Tool source: `details/appendix-t-tools.md` — save scripts into `tools/` before first run. Shipped engines come with the plugin zip, not this document; without them use Route A/B from the chapter.

## Decide, don't ask

The user gives a topic or shot idea, and sometimes length, format, a voice file, pictures, or a style name. Decide everything else from the style chapter's defaults. Ask one short question only when a wrong guess wastes the whole build: no topic at all, a real person or brand to be shown, a missing file they mentioned. Otherwise state choices in one line and start.

Defaults: 9:16 at 1080x1920 for shorts/stories, 16:9 at 1920x1080 for explainers/films, 30 fps, local text-to-speech when no recording is given, burned captions on 9:16, no music unless asked. Lengths: shorts 30–45 s, explainers 60–120 s, single shots 4–8 s; obey a given length within 5%. A style chapter overrides these defaults (for example S01 pixel ships no burned captions, only `.srt`).

Setup, silent, once/session: `node --version`, `ffmpeg -version`, `node TOOLS/engine.mjs where`, look for a Blender Python tool (usually `execute_blender_code`). No shell: write brief/script/shot list/code as files, say rendering needs Claude Code/desktop Code tab. No Node/ffmpeg: give install lines, continue with what you can. Say once which route; never nag about Blender.

## Pick the style

If named, use it. If not, match the words:

| Request sounds like | Style | Chapter |
|---|---|---|
| retro game look, pixels, tech/history explainer 16:9 | Pixel art explainer | S01 |
| front page, headlines, cut-out engravings, ransom letters, scandal, history | Newspaper collage | S02 |
| bright science short, flat vector shapes, friendly mascot, "how X works" | Flat explainer | S03 |
| scribbly paint drawings, big-head stick people, deadpan history | MS Paint stick figures | S04 |
| true event re-staged, crime/disaster timeline, maps, mannequins, evidence | 3D reconstruction | S05 |
| game-capture people, weird facts, money/casino stories, one shot per clause | Low poly shorts | S06 |
| big-headed cartoon characters acting a story, fast/funny | 3D cartoon shorts (three.js) | S07 |
| same cartoon, soft film light, depth of field, "cinematic" | 3D cartoon shorts (Blender) | S08 |
| "what if you...", second-person survival/thought experiment, silhouettes | Stick stories | S09 |
| paper boards, halftone photos, pins and tape, documentary essay | Editorial paper collage | S10 |
| first-gen console film, wobbly polygons, 16:9, eerie/nostalgic | PS1-style low-poly film | S11 |
| same console look as vertical hard-cut short | PS1-style shorts | S12 |
| ink lines and watercolour washes drawing themselves, calm essay | Hand-drawn ink and watercolour | S13 |
| big moving type, black-and-white print, quotes, mindset, 9:16 reel | Editorial mind reel | S14 |
| block characters with face decals, "in this town..." rule stories, kid drama | Roblox-style story shorts | S15 |
| user's own talking-head footage, tighten + overlays | Talking-head recut | B1 |
| first 10–30 s of user's video, polished with motion graphics | Intro edit | B2 |

Nothing matches: nearest look, say so in one line. Plain "3D animation of X": low poly (people), flat (how-it-works), reconstruction (real events).

## Pick the route

1. **Shipped engine** — when `engine.mjs where` finds engines. The style's engine with characters, sets, faces, fonts and finishing passes built. Fastest and closest; default for whole videos. Read its engine skill folder first.
2. **three.js page from scratch** — the chapter's Route A. Always available; use when engines are absent, for a custom single shot, or for plain editable code.
3. **Blender MCP** — the chapter's Route B, when connected and the chapter says Blender wins (film light, depth of field, soft shadows, rigged hands), or the user asks for Blender.

| Style | Engine id | Engine skill folder | Blender worth it? |
|---|---|---|---|
| S01 Pixel | `pixel` | `engine-skills/pixel-explainer-video` | rarely |
| S02 Newspaper | `newspaper-collage` | `engine-skills/newspaper-collage-video` | no |
| S03 Flat | `flat` | `engine-skills/flat-explainer-video` | no |
| S04 MS Paint | `stickman` | `engine-skills/stickman-explainer` | no |
| S05 Reconstruction | `recon` | `engine-skills/recon-reconstruction` | yes — mannequins, clay light |
| S06 Low poly | `lowpoly` | `engine-skills/lowpoly-shorts` | sometimes |
| S07 Cartoon three.js | `toon` | `engine-skills/toon-shorts` | see S08 |
| S08 Cartoon Blender | `toon-blender` (optional pack) | `engine-skills/blender-toon-shorts` | it is the Blender route |
| S09 Stick stories | `stickstory` | `engine-skills/stickstory-videos` | no |
| S10 Paper collage | `paper-editorial` | `engine-skills/paper-editorial-video` | slow 16:9 pieces |
| S11 PS1 film | pack `packs/ps1-lowpoly-video` | inside pack | no |
| S12 PS1 shorts | pack `packs/ps1-shorts` | inside pack | no |
| S13 Ink/watercolour | pack `packs/handdrawn-animator` | inside pack | no |
| S14 Mind reel | pack `packs/editorial-mind-reel` | inside pack | no |
| S15 Roblox-style | `roblox` | `engine-skills/roblox-story-shorts` | sometimes |
| B1 Talking-head | `engine-skills/talking-head-edit`, pack `packs/smooth-recut` | same | no |
| B2 Intro edit | `engine-skills/intro-edit` | same | no |

Paths relative to engines folder. Full loop/translations: `details/part3-engines.md`.

## Read, in this order

1. The one style chapter (S01–S15/B1–B2 in Detail Files) — fully. Do not read other style chapters.
2. `details/part1-production-line.md` — steps L1–L9 and gates.
3. `details/part2-toolkit.md` — K1 page harness, K2 Blender rules, K3 voice/timing, K4 captions, K5 sound, K6 mix, K7 encode, K8 self-review.
4. `details/part3-engines.md` when using a shipped engine.
5. `details/part6-ground-rules-lessons.md` before the first build of a session.

Prompts P01–P68 sit in each chapter under "Shot cards"; index in `details/part7-prompt-index.md`. "Use P23" means load that shot card as the request.

## Production line

Lock the words, agree on one picture, build to it, prove it with one frame, then render. Never skip a step. Full gates/templates: `details/part1-production-line.md`.

- **L1 Brief** — style, route, format/fps/seconds, topic, angle, voice, captions, music, `out/final.mp4`.
- **L2 Reference stills** — user pictures: style only, never specifics. None: chapter Fingerprint; describe hero frame in four lines before building.
- **L3 Script/voice/words** — hook ≤2 s, one idea/sentence, one picture/clause, payoff/loop end, nothing after last word. Voice final before pictures. Outputs: `script.txt`, `audio/voice.wav`, `words.json`, `captions.json`.
- **L4 Shot list** — from `words.json`; start 0.08 s before first word; vary size (never 3 same in a row); mark hero. → `shots.md`.
- **L5 Build** — sets, characters/props, light, camera, acting, text, finishing. Hero shot first, completely.
- **L6 One test frame** — final size, compare vs Fingerprint/reference, fix, then show (one line). Two-state shots: one frame each.
- **L7 Fix loop** — whole-film sheet; fix order: content, framing, timing, look, polish. Re-render only changes; check chapter traps first; 2 non-converging rounds → simplify + say so.
- **L8 Render** — cues, mix, full render, verify file (duration/size/fps/audio/first-last frames), Ship check on real mp4.
- **L9 Report** — path/size/fps/duration/MB; style/route; contents; checked; not perfect; credits or "none, everything was made here"; re-render command. Never claim "tested" unseen.

## Toolkit essentials

Full: `details/part2-toolkit.md`.

- **K1 three.js harness:** one folder per video; `shots.js` sets `window.FILM={width,height,fps,duration}` and `window.renderAt(t)`; loads go in `FILM.ready`. Everything is a pure function of `t` — no `requestAnimationFrame`, `Date.now()`, `performance.now()` or unseeded `Math.random()`. Picture on `#film`, text/captions on `#overlay`. Nothing loads from the internet at render time. First `new.mjs` run installs three+puppeteer once into `~/.boris-3d` (or `BORIS_HOME`) plus a ~200 MB headless browser; tools never open a visible window and mute the browser.
- **K2 Blender:** ask the scene first (version, file, objects); small blocks, screenshot after each; name everything, one collection per shot; save early and often; all motion on the timeline. No long render inside one MCP call — test frame via MCP, full range headless or 20–40 frame chunks. `frame=1+round(t*fps)`. `Standard` keeps hex exact (flat); `AgX`/`Filmic` for lit looks — never mix. Engine `BLENDER_EEVEE_NEXT` (4.2–4.x) / `BLENDER_EEVEE` (5.x, pre-4.2); on `AttributeError` use `dir()`. Time one frame first, tell user total.
- **K3 Voice/timing:** `script.txt` exactly as spoken (numbers as said). Pace: shorts 180–210 wpm, explainers 150–170, essays 140–160 (chapter may differ). Voice preference: user's recording, then local TTS, then online only if theirs and asked. `captions.mjs` aligns script spelling over a local Whisper timing; under 80% script words matched means wrong script/audio. `--estimate` (no transcriber) is draft-only — say so in the report. Sanity-check `words.json` start/middle/end; ~0.12 s per syllable, 0.02 s is an error.
- **K4 Captions:** drawing (font/colour/position) is the chapter's; shared rules here. 1–3 words fast shorts, 2–5 calmer; one line, shrink to 90% width; hard swaps, no fades; clears after ~0.7 s pause. Safe band 62–78% of height in 9:16, ~82–88% in 16:9 — reframe the shot, never move captions. Minimum 26 px on a 1080-wide frame. Numbers shown as digits. Blender captions: keyed text objects, or a green-background caption page keyed over with ffmpeg `colorkey`.
- **K5 Sound:** plan from the shot list into `cues.json`. Built-ins: `pop click tick blip ding thud whoosh riser`. Every effect belongs to a visible event; never on a plain cut or caption. Density: 3–5 in the first 5–8 s, then ~1 per 3–5 s; never same sound twice within 1.5 s (tick series excepted). Levels vs voice: impacts ~−10 dB, pops/whooshes ~−15, ticks ~−20. Music only if asked or chapter says so; one bed, no vocals. You cannot hear the mix — check numbers and a spectrogram (`showspectrumpic`).
- **K6 Mix:** `mix.mjs` leaves voice untouched, levels/ducks/fades music (default −14 dB, duck 4:1), places cues, loudness-normalises in two passes. Shorts −14 LUFS / TP −1.5; long-form −16 / −1.5. Voice ≥12 dB over bed while speaking (16 dB calm explainers); lower `--music-gain`, never touch voice.
- **K7 Encode:** page route `render.mjs --audio out/mix.m4a` → H.264 High, yuv420p, CRF 16, AAC 192 kb/s 48 kHz, fast start. Blender: PNG sequence → ffmpeg libx264 CRF 16 → `mix.mjs --mux`. Keep width/height even. Verify with `ffmpeg -i out/final.mp4`. Deliver mp4, `captions.srt`, `assets/credits.csv` if third-party, and project path.
- **K8 Self-review:** one hero frame vs Fingerprint; 12/24-frame sheet; first and last frames alone; motion triples around fast moves; read every on-screen word; fix order as L7; Ship check on the real file.

Tools:

```
node TOOLS/new.mjs <folder> --size 1080x1920 --fps 30 --dur 40
node TOOLS/preview.mjs <folder> --t 2.0 | --times 1,2,3 | --sheet 12
node TOOLS/captions.mjs <folder> --audio audio/voice.wav --script script.txt --max-words 3
node TOOLS/mix.mjs <folder> --voice audio/voice.wav [--music f] [--cues cues.json] [--dur s] [--mux video.mp4]
node TOOLS/render.mjs <folder> [--audio out/mix.m4a] [--from s --to s] [--scale 0.5] [--fps 30|60] [--size WxH]
node TOOLS/engine.mjs where|list|setup <folder>
node TOOLS/engine.mjs new <engine> <folder> | timeline <folder> | frame <folder> --t 1.5 | sheet <folder> --n 12 | check <folder> | render <folder>
node TOOLS/blender-engine.mjs frame <folder> --t 1.0 | render <folder>
```

## Shipped engines essentials

`engine.mjs where` searches: `BORIS_ENGINES`, `setup`-remembered folder, plugin `pack`, then `boris-3d-engines` in home/Downloads/Documents/Desktop. Elsewhere: ask once, `engine.mjs setup <folder>`. Not wanted: Route A/B (say once engine is faster/closer).

Engines folder: `host/`, `engines/<id>/`, `engine-skills/<name>/`, `samples/<id>/` (4–6 s, renders as-is — copy it), `library/`, `packs/`, optional `voice-tools/`. Loop: `new` → voice (K3) → `captions.mjs` → `timeline` → `scenes/*.js` (read engine skill first) → `project.json "scenes"` + `"end"` (last word +0.3–0.6 s) → `frame`/`sheet`/`check` → `events` → `mix.mjs` → `render`. Engine files served, never copied. Times via engine `cue`/`at` from spoken words; engine draws own captions when enabled — no second layer. 9:16 = `vertical` (most) / `portrait` (`flat`); `landscape`=16:9. `roblox`: own page, no `check`. `toon-blender`: optional pack, Blender 5.x + Pillow — test half-scale, time it, state cost first.

Engine docs name a desktop app; translate its steps to `engine.mjs` commands, K3/`captions.mjs`/`timeline`, `events`+`mix.mjs`, free pictures (tables in `details/part3-engines.md`). Source honesty note: page engines rendered samples pre-release (Mac, no app); Blender runner/packs were not re-run through these tools — expect an extra fix round first run.

## Ground rules

Full list + "Lessons paid for" table: `details/part6-ground-rules-lessons.md`.

- **Words first:** voice locked before pictures; changes land 2–3 frames before the word; one clause, one picture; first frame is a finished picture of the strongest moment; nothing after the last word.
- **Picture:** one idea per shot, reveal sequentially; three depths in 3D frames; subject never hidden, cut, or under the caption band; stack in depth/height in 9:16 (two people barely fit side by side); real scale (person 1.6–1.9 m, seat 0.45 m, table 0.75 m) unless the chapter says otherwise; dark looks stay readable by relighting, never by brightening in post; colours only from the chapter palette.
- **Motion:** something moves every frame; camera always moves slowly (a push needs ~2.5 s to read); people act on words (~1.2 s), no idle bob; ease everything (overshoot for pops only); loops close with sine/cosine; feet planted, hands hold props, no interpenetration.
- **Text:** one animation at a time; inside frame for the whole camera move; spelled right, ≥26 px on 1080, held ≥1.5 s after settling; on-screen numbers equal spoken numbers on the word; pixel/handwritten/counter fonts match their kind.
- **Sound:** effects only on visible events; voice never processed beyond level; music only if asked or chapter says so.
- **Originality:** every logo, masthead, sign, name and character is invented. "PS1-style"/"Roblox-style" name a look only — original geometry/drawings, no platform logos or catalogue items, no affiliation. Real events/places/public figures may be shown with public-domain/openly-licensed pictures, credited (author, licence, source) in `assets/credits.csv` and the report. Third-party models/sounds/fonts: CC0, public domain or permissive only.
- **Method:** test frame before full render; deterministic; re-render only changes; time one frame first; one render at a time, muted, no visible browser; report exact path + shortfalls.

## Detail Files

Detail files preserve pre-curation text verbatim (2026-12-16 split). Open with `muse.read` on task.

- `details/part0-start-here.md` — Part 0 in full (unabridged start-here wording). Open when you want original Part 0.
- `details/part1-production-line.md` — Part 1, L1–L9 gates/templates. Open for any build, before L1.
- `details/part2-toolkit.md` — Part 2, K1–K8 mechanics, harness contract, recipes, troubleshooting, Blender baseline. Open for building/timing/captions/mix/encode.
- `details/part3-engines.md` — Part 3, engine discovery/loop/project shape, app-tool translations, packs. Open when a shipped engine/pack is present or named.
- `details/s01-pixel-art-explainer.md` — S01 pixel: palettes, ramp/dither/HUD, Routes 0/A/B code, P01–P04, traps, Ship check. Open for pixel-art builds.
- `details/s02-newspaper-collage.md` — S02 newspaper: themes/fonts, camera/post, Commons cut-outs, Routes 0/A/B, P05–P08, traps, Ship check. Open for collage builds.
- `details/s03-flat-explainer.md` — S03 flat explainer full chapter. Open for flat/vector explainers.
- `details/s04-ms-paint-stick-figures.md` — S04 MS Paint stick figures full chapter. Open for paint-program builds.
- `details/s05-3d-reconstruction.md` — S05 reconstruction (clay + investigation) full chapter. Open for real-event restagings.
- `details/s06-low-poly-shorts.md` — S06 low-poly shorts full chapter. Open for game-capture shorts.
- `details/s07-3d-cartoon-shorts-threejs.md` — S07 cartoon shorts (three.js) full chapter. Open for three.js cartoons.
- `details/s08-3d-cartoon-shorts-blender.md` — S08 cartoon shorts (Blender) full chapter. Open for Blender cartoons.
- `details/s09-stick-stories.md` — S09 stick stories ("what if you...") full chapter. Open for silhouette stories.
- `details/s10-editorial-paper-collage.md` — S10 editorial paper collage full chapter. Open for paper-collage essays.
- `details/s11-ps1-lowpoly-film.md` — S11 PS1 film full chapter. Open for PS1-style 16:9 films.
- `details/s12-ps1-shorts.md` — S12 PS1 shorts full chapter. Open for PS1-style vertical shorts.
- `details/s13-hand-drawn-ink-watercolour.md` — S13 ink/watercolour full chapter. Open for hand-drawn essays.
- `details/s14-editorial-mind-reel.md` — S14 editorial mind reel full chapter. Open for kinetic type reels.
- `details/s15-roblox-style-story-shorts.md` — S15 block-character story shorts full chapter. Open for Roblox-style builds.
- `details/part5-bonus-editing-kits.md` — Part 5, B1 recut + B2 intro edit, P65–P68. Open for editing user's footage.
- `details/part6-ground-rules-lessons.md` — Part 6 ground rules + "Lessons paid for" table. Open before first build / when a frame looks wrong.
- `details/part7-prompt-index.md` — Part 7, P01–P68 index. Open to find a numbered prompt.
- `details/appendix-t-tools.md` — Appendix T tool scripts. Open before first run (save into `tools/`) or to debug a tool.
