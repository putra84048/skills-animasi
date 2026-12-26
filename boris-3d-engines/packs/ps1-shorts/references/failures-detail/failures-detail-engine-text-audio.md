# Failure detail — Engine order, edit timing, captions/text, audio and tooling failures (F-003, F-008, F-027, F-030, F-031, F-036, F-038, F-039, F-042, F-054–F-057, F-064, F-069)

Full symptom / cause / fix narratives. IDs are permanent; `../FAILURES.md` keeps the index and the distilled prevention rule for each ID.

## F-003 Non-deterministic frames
- **Symptom:** preview and render differ, and QA passes but the render fails.
- **Cause:** `Math.random()` or wall-clock time in scene code.
- **Fix:** `engine/core/prng.js` (`RNG`, `noise`, `fbm`, `poisson`). All animation is a pure function of `t`.
- **Prevention:** [rule] Scenes may only read `t`. Grep for `Math.random` and `Date.now` before rendering.

## F-008 Live screen shows previous state
- **Symptom:** in B10 the CRT still showed "PRESS START" instead of the final message.
- **Cause:** the engine ran `set.update` (which repaints live screens) BEFORE the video's `hooks.update` (which picks what the screen shows), so the screen always lagged one state behind.
- **Fix:** `engine.renderAt` now calls `hooks.update` first, then `set.update`.
- **Prevention:** [enforced] engine order. Rule: hooks decide state, sets render state.

## F-027 Final render shipped with open QA errors
- **Symptom:** a 4K render went out with a B4 V-CROP error after a late FOV tweak.
- **Fix:** `render.mjs video` runs the validator first and aborts on any error unless `--force`.

## F-030 Music bed dropouts (synth)
- **Symptom:** the spectrogram showed energy holes at every bar line, and the waveform dipped at chord changes.
- **Cause:** per-bar bass envelopes and linear pad crossfades.
- **Fix:** one continuous gliding bass oscillator and equal-power (sine) crossfades. Verified visually with `showspectrumpic`, since audio can't be auditioned.

## F-031 Captions desync after a shot split / reorder
- **Symptom:** after splitting C8 into cache + memory shots, "Memory is far away" played over the cache and vice versa.
- **Cause:** captions are authored on absolute time, and the shots were defined in the opposite order to the narration.
- **Fix:** reorder shots to follow the narration. **Rule:** whenever shots are split or reordered, re-render `stills mid` and read each caption against its image.
- **Prevention:** [rule] (planned: caption entries carry `shot:` and QA warns on mismatch).

## F-036 Whisper mishears script words
- **Symptom:** "Now we build it on Pertus", "Silent Hill hit its…", "1,995".
- **Fix:** `videos/<slug>/vo.txt` holds the exact script. `ingest-vo` aligns it to whisper's timed words (Needleman-Wunsch) and interpolates unmatched words. Captions show the script with whisper timing (142/142 matched on video 1).

## F-038 Captions unreadable over bright frames
- **Symptom:** the LLM "layers" shot had white-lit grid floors behind the caption, and the 1 px outline disappeared into them.
- **Fix:** `drawCaptions` draws a solid black subtitle box (PS1-era style) by default (`box:false` to disable).

## F-039 Beats timed on a guessed timeline
- **Symptom:** visuals were designed on hand-typed caption times. Real TTS runs 45-60 s, and fixed times (gate opens at 3 s, truth table every 2.5 s) no longer land on the words.
- **Fix:** `E.retime([anchor phrases])` sets every shot's start to the moment the VO says its anchor. In-shot events use `E.at('phrase') - shot.t0` or fractions of the shot's duration, never absolute seconds.
- **Rule:** [rule] write the VO script first, anchor every shot to a phrase, and derive all in-shot timings from the VO.

## F-042 Scene init errors waited out the full timeout
- **Symptom:** a typo in `people.js` (assigning to a read-only `position`) made every render hang for 120 s before a generic "Waiting failed" error.
- **Fix:** `render.mjs open()` polls READY and aborts immediately on the first `pageerror`, printing the real message.

## F-054 One-frame stale texture at every cut
- **Symptom:** the first frame after a cut showed the previous beat's phone UI / scope trace. A stills render at mid-beat even showed the wrong screen entirely (the "no app store" beat showed the Messages screen).
- **Cause:** the live texture was redrawn in the video's `update()`, which runs **before** the beat's `do()` sets the state (order: hooks.update → beat.do → set.update).
- **Fix:** redraw state-driven textures in `set.onUpdate(...)`, which runs after the beat logic (v2_phones slabUI, v2_scope tube).
- **Rule:** `update()` resets state; `do()` sets state; `set.onUpdate()` consumes state.

## F-055 Overlay text clipped by the frame edge during its pop-in
- **Symptom:** wide overlays ("WHO SAT? THE CAT", "EVERYTHING ELSE: ON DISC") lost their first/last letters for the first few frames.
- **Cause:** `bigText` pops in with a 1.15x overshoot. A string that fits at 1.0x overflows at 1.15x.
- **Fix:** `bigText` auto-fits the font size so `(width + outline) × PEAK` fits within 96% of the space to the nearer frame edge, where PEAK = 0.6 + 0.55/sin(0.75π) ≈ 1.38.
- **First attempt was wrong (caught in the final review strip):** I used 1.15, which is the scale at the *end* of the pop, not its mid-animation peak. Stills at mid-beat looked fine, but the finals still clipped on the pop-in frames. Verified at the actual peak frame after the correction.
- **Rule:** when fitting to an animated value, compute its true maximum over the animation, not its endpoint.
- **Rule:** the validator can't see 2D overlays, so check every overlay on its **first** frames in the review strip, not just at mid-beat.

## F-056 Screen text wrapped mid-word
- **Symptom:** the chatbot screen read "the cat sat o / n the". Lines were cut at a fixed 15 characters.
- **Fix:** wrap the full string on word boundaries first, then reveal N characters across those lines, so words never break or jump lines while typing (`wrap()` in v2_llm).

## F-057 Inline `//` comment swallowed the rest of a scripted edit's line
- **Symptom:** after a scripted edit, the v2_scope tube set lost its night look, ambient and glass opacity, and the v2_cpu chip city lost its ambient and sky colour. The scene still loaded without errors, so nothing flagged it.
- **Cause:** the edit appended `...; // comment` in the MIDDLE of a one-line statement chain. Everything after `//` on that line became a comment.
- **Fix:** comments moved to their own lines, settings restored, both videos re-rendered.
- **Rule:** scripted edits put comments on their **own line**, never inline before existing code. After any scripted edit, run `grep -n "//[^'\"]*;.*(set(\|= )"` over the scenes to catch swallowed statements.
- **Recurrence (same night, by me):** minutes after writing this rule I did it again in v2_scope (`knob.scale.setScalar(1.6); // enlarged…` swallowed the `sc`/`sL` definitions). This time the scene threw on load, so it was caught immediately. The first occurrence failed **silently**, which is the dangerous case. Care alone clearly isn't enough, so `render.mjs` now runs `swallowLint()` on the scene and `v2kit.js` before every stills/qa/video run and exits 1 unless `--force`. It was tested against the exact buggy line (caught, exit 1) and all 8 current scenes (0 false positives).

## F-064 The compare viewer silently broke
- **Symptom:** `out/_COMPARE/index.html` rendered a title and no videos. One of my scripted note edits inserted `couldn't` into a single-quoted JS string, and the whole script failed to parse.
- **Found by:** reloading the viewer in a browser after edits (0 sections).
- **Fix:** typographic apostrophe (’) in display text. `tools/compare.mjs` now syntax-checks the viewer script on every run (verified: passes the fixed file, catches the broken line).
- **Rule:** any hand-edited HTML/JS deliverable gets a syntax check after every edit, the same idea as F-057's swallowLint.

## F-069 VO densify: my own self-check was stricter than the detector
- **Symptom:** the first densify run failed its own check ("removed-audio peak −45.8 dBFS > −49").
- **Cause:** the check limit (thr + 6 dB peak) didn't match the detector's definition of silence (RMS < thr AND peak < thr + 12). The flagged audio was a single 10 ms tick inside a −60 dBFS room-tone bed, not speech.
- **Fix:** the check now enforces exactly the detector's definition on every removed 10 ms window, plus the "voiced duration unchanged" check. All three VOs pass: voiced time changed by at most 15 ms, and whisper recovers every script word.
- **Related:** for "a hundred and twenty", whisper wrote "120", so the script alignment interpolated non-monotonic word times (25.12, 25.68, 25.67, 25.66…). These were hand-set from whisper's real token span in words.json. `ingest-vo.mjs` should enforce monotonic times for words matched to a single token (TODO).
