# FAILURES detail — pipeline, edit, audio, lighting & text

Detail behind `FAILURES.md`. Open when touching engine order, VO/captions, edit timing, grade/lighting, overlays, or tooling edits. IDs match the main index.

## F-003 Non-deterministic frames
- Symptom: preview and render differ; QA passes, render fails.
- Cause: `Math.random()` or wall-clock time in scene code.
- Fix: `engine/core/prng.js` (`RNG`, `noise`, `fbm`, `poisson`); all animation pure function of `t`.
- Prevention: [rule] scenes may only read `t`. Grep `Math.random` and `Date.now` before rendering.

## F-005 Coloured light muddies saturated props
- Symptom: red chairs brown under green fluorescent light (red × green-tinted light).
- Fix: practical lights near-white, slight tint only; colour cast into ambient/hemi, fog, grade (`gain`/`lift`).
- Prevention: [rule] key light saturation <0.15. Colour identity from grade + fog + emissives. See F-029.

## F-007 Flat surfaces under lights clip to white
- Symptom: tabletop under troffer pure white, texture lost (Gouraud sums >1 + bloom).
- Fix: highlight shoulder in composite (`post.shoulder`, default 0.72) rolls highlights off exponentially.
- Prevention: [enforced] default on; V-HOT flags >25% clipped pixels.

## F-008 Live screen shows previous state (update order)
- Symptom: CRT still showed "PRESS START" instead of final message.
- Cause: engine ran `set.update` (repaints live screens) BEFORE video `hooks.update` (picks screen content) — one state behind.
- Fix: `engine.renderAt` calls `hooks.update` first, then `set.update`.
- Prevention: [enforced] engine order — hooks decide state, sets render state. Texture-side counterpart: F-054.

## F-027 Final render shipped with open QA errors
- Symptom: 4K render went out with a V-CROP error after late FOV tweak.
- Fix: `render.mjs video` runs validator first, aborts on any error unless `--force`.

## F-029 Monochrome grade from coloured walls + coloured light
- Symptom: bedroom entirely blue (blue wallpaper × blue moonlight × blue ambient × blue TV light).
- Fix: neutral/warm surfaces; one cool key (CRT) against one warm practical (desk lamp) — contrast from opposing light temperatures.
- Prevention: [rule] two-temperature rule. See F-005.

## F-030 Music bed dropouts at bar lines (synth)
- Symptom: spectrogram energy holes at every bar line; waveform dips at chord changes.
- Cause: per-bar bass envelopes, linear pad crossfades.
- Fix: one continuous gliding bass oscillator + equal-power (sine) crossfades. Verified visually with `showspectrumpic` (audio can't be auditioned).

## F-031 Captions desync after shot split/reorder
- Symptom: "Memory is far away" played over cache shot and vice versa.
- Cause: captions on absolute time; shots defined opposite order to narration.
- Fix: reorder shots to follow narration. Rule: whenever shots split/reordered, re-render `stills mid` and read each caption against its image. (Planned, not built: caption entries carry `shot:`, QA warns on mismatch.)

## F-036 Whisper mishears script words in captions
- Symptom: "Now we build it on Pertus", "1,995".
- Fix: `videos/<slug>/vo.txt` = exact script; `ingest-vo` aligns to whisper timed words (Needleman-Wunsch), interpolates unmatched. Captions show script with whisper timing (142/142 matched on video 1).

## F-038 Outlined captions unreadable over bright/busy frames
- Symptom: 1 px outline disappeared into white-lit grid floors behind caption.
- Fix: `drawCaptions` draws solid black subtitle box (PS1-era style) by default (`box:false` disables).

## F-039 Visual beats authored on guessed timeline drift from real VO
- Symptom: visuals on hand-typed caption times; real TTS 45–60 s, fixed times (gate at 3 s, table every 2.5 s) miss words.
- Fix: `E.retime([anchor phrases])` sets each shot start to moment VO says anchor. In-shot events: `E.at('phrase') − shot.t0` or fractions of shot duration, never absolute seconds.
- Rule: write VO script first, anchor every shot to phrase, derive in-shot timings from VO.

## F-050 v1 copy: topic-syllabus scripts, slow delivery, summary outros
- Bad example: syllabus instead of one story, 2.4–2.7 words/s, spec lists, summary outros. Diagnosis: `docs/COPYWRITING.md` §5.
- Prevention: [rule] `tools/lint-script.mjs` gate + TTS 1.2x. v2 measured 3.23–3.61 words/s (reference median 3.44).

## F-051 v1 edit: 4–8 s shots + black dips; dark moody grade
- Bad example: long shots, black dips/fades every cut, dark vignette-heavy grade, big boxed VT323 captions.
- Prevention: [rule] `E.beats()` (VO-anchored hard cuts), `LOOKS.*` presets, `captionsShort`. See `docs/VISUAL_STANDARD.md`.

## F-054 Live texture redrawn before beat logic → stale frame after each cut
- Symptom: first frame after cut showed previous beat's UI/trace; mid-beat still showed wrong screen entirely.
- Cause: texture redrawn in video `update()`, which runs BEFORE beat `do()` sets state (order: hooks.update → beat.do → set.update).
- Fix: redraw state-driven textures in `set.onUpdate(...)`, after beat logic (v2_phones slabUI, v2_scope tube).
- Rule: `update()` resets state; `do()` sets state; `set.onUpdate()` consumes state. Engine-order sibling: F-008.

## F-055 Pop-in overshoot pushes wide overlay text past frame edge
- Symptom: wide overlays ("WHO SAT? THE CAT") lost first/last letters for first frames.
- Cause: `bigText` 1.15x overshoot — fits at 1.0x, overflows mid-pop. First fix wrongly used 1.15 (end-of-pop scale, not mid-animation peak); finals still clipped.
- Fix: `bigText` auto-fits so `(width + outline) × PEAK` fits 96% of space to nearer edge, PEAK = 0.6 + 0.55/sin(0.75π) ≈ 1.38. Verified at actual peak frame.
- Rules: fit to animated value's true maximum, not endpoint. Validator can't see 2D overlays — check every overlay on FIRST frames in review strip, not just mid-beat.

## F-056 In-world screen text wrapped mid-word
- Symptom: chatbot screen "the cat sat o / n the" — cut at fixed 15 chars.
- Fix: wrap full string on word boundaries first, then reveal N chars across lines, so words never break/jump while typing (`wrap()` in v2_llm).

## F-057 Scripted edit put inline // comment before existing code on same line
- Symptom: swallowed statements silently removed night look/ambient/sky (scene loaded fine) — or threw on load when definitions swallowed.
- Cause: edit appended `...; // comment` mid one-line statement chain; rest of line commented out.
- Fix: comments on own lines; settings restored; affected videos re-rendered. `render.mjs` now runs `swallowLint()` on scene + `v2kit.js` before every stills/qa/video run, exits 1 unless `--force` (tested: catches buggy line, 0 false positives on 8 scenes).
- Rule: comments on OWN line, never inline before existing code. After any scripted edit grep `//[^'"]*;.*(set(|= )` over scenes.

## F-064 Unescaped apostrophe broke compare viewer's whole script
- Symptom: `out/_COMPARE/index.html` rendered title, no videos — `couldn't` in single-quoted JS string failed parse.
- Fix: typographic apostrophe (’) in display text; `tools/compare.mjs` syntax-checks viewer script every run.
- Rule: any hand-edited HTML/JS deliverable gets syntax check after every edit (same idea as F-057 swallowLint).

## F-069 VO densify: self-check stricter than detector
- Symptom: first densify failed own check ("removed-audio peak −45.8 dBFS > −49").
- Cause: check limit (thr+6 dB peak) ≠ detector silence definition (RMS < thr AND peak < thr+12). Flagged audio was single 10 ms tick in −60 dBFS room tone, not speech.
- Fix: check enforces detector definition exactly on every removed 10 ms window + "voiced duration unchanged". All three VOs pass (voiced time Δ ≤15 ms; whisper recovers every script word).
- Open TODO: whisper writes "120" for "a hundred and twenty" → alignment interpolated non-monotonic word times; hand-set from real token span in words.json. `ingest-vo.mjs` should enforce monotonic times for single-token-matched words.

## F-071 Clear colour ≠ fog colour = black hole at corridor end
- Symptom: unfinished Backrooms showed black rectangle at vanishing point.
- Cause: black background + yellow fog; beyond level bounds un-fogged clear colour showed.
- Fix/Rule: background = fog colour for any set whose geometry ends in view. Intended-black voids get darkness from geometry (missing-tile planes) or beat-level fog changes (`voidState`/`dollState`).

## F-072 "Predicted person" appeared at faintest moment
- Symptom: expected person barely visible — faded in/out with sin(πk), only cleared corner wall at k≈0.75 when opacity already falling.
- Fix: ghost path starts at corner edge; opacity 0.62 for middle 65% of walk, short fades at ends. Checked in 5 fps strip, not mid-beat still.
