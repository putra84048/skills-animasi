<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# 2D Stickman 3D Background: instructions for an AI coding agent

You drive a pipeline that turns a script into a vertical Short rendered in Blender. You write the judgement files (script, beats, world, storyboard plan, sound cues); the code does every mechanical step. Never place coordinates by hand: camera keys name a subject, a shot size and an angle, and `engine/camera.py` solves the shot every frame. Actions come from a vocabulary (`point`, `grab`, `walk`, `pour`, `hold2`, `sit`, …); sets are Python modules with named anchors.

## Read first, every new video
1. `README.md`: setup, commands, folder layout.
2. `engine/DIRECTOR_RULES.md`: staging rules R0–R17 (continuity first, rhythm, framing, physics, props).
3. `STYLE_BIBLE.md`: the look, captions, sound and the locked render preset.
4. `engine/plan_schema.md` and `engine/README.md`: every plan key, action, prop and FX call.
5. Writing a script: `scripts/SCRIPT_RULES.md`.

Run everything from the kit folder with `PY=.venv/bin/python` and `$PY -I …`. If `.venv` is missing, run `./setup.sh`.

## Pipeline and gates
Stop at every **user gate**, show the result, and wait for approval before the next step.

| # | Step | You write | You run | Gate |
|---|---|---|---|---|
| 1 | Script | `scripts/drafts/<slug>.md` (table: one row per sentence, beat tag, picture) | `$PY -I scripts/check_script.py scripts/drafts/<slug>.md` until 0 FAIL | **user** |
| 2 | Voiceover | `videos/<slug>/vo_lines.json` (role + text with audio tags per line) | `$PY -I scripts/make_vo.py videos/<slug>` | **user** listens |
| 3 | Beats | `videos/<slug>/beats.json`, one beat per clause (1.5–3 s) | `$PY -I engine/director.py videos/<slug> words` first, for timings | — |
| 4 | World | `videos/<slug>/world.json` (top-down layout, conventions, the 180° rule) | `$PY -I engine/director.py videos/<slug> map` | — |
| 5 | Storyboard | `videos/<slug>/board_plan.json` (cast, takes, sets, actors, beats, camera keys, FX, joins) | `… board --jobs 4`, then `… look` | **user** (panel notes → re-board) |
| 6 | Plan | — | `… promote` (only after the board is approved) | — |
| 7 | Scan | fixes in `board_plan.json`, then promote again | `… scan`; after fixes `… scan --takes T04,T06` | automatic: fix everything it reports |
| 8 | Previs | — | `$PY -I engine/run.py videos/<slug>/plan.json all --previs --pct 50 --out out/previs_v1.mp4` then `$PY -I engine/rhythm.py videos/<slug>/out/previs_v1.mp4` | **user** |
| 9 | Final | — | `… stills --takes T03 --at beats` to spot-check, then `… all --pct 100 --out out/<slug>_v1.mp4` | — |
| 10 | Sound | `"sfx"` cues in `plan.json` from the user's own sound library | `… edit --pct 100 --out out/<slug>_v2.mp4`, then the ebur128 check in README | **user** |

Previs and final renders use the graphics chip: run one render at a time.

## Self-learning loop (always on)
When the user gives a note on any deliverable (script, panels, previs, render, captions, sound, pacing):
1. Apply it to the current video.
2. If it generalises (most notes about story, staging, physics, timing or look do):
   - staging → upgrade or add the rule in `engine/DIRECTOR_RULES.md` and add a line to its Learning log;
   - look → `STYLE_BIBLE.md`;
   - writing → the W-rules and Learning log in `scripts/SCRIPT_RULES.md`;
   - add an `[auto]` check in `engine/checks.py` or `scripts/check_script.py` where the problem can be detected in code.
3. Tell the user in one line what became a rule.
4. Skip notes that only concern this one video. If a note contradicts an earlier rule, ask which wins.

## Standing rules
- **Continuity first (R0):** the camera floats from one thing to the next; the next subject waits just off frame. Takes span several script lines, never one take per line. Dissolves off by default (`dissolve_frames: 0`); hide place changes with a close-up reset, a zoom-out–whip–zoom-in, a match-zoom or `"join": "white"`. A hard cut only when it is earned.
- **Rhythm:** 15–20 camera moves a minute, each 0.4–0.7 s, holds of at least about 1.1 s with a slow drift. `rhythm.py` must PASS.
- **Faces never sit in the caption band** (64–77 % of frame height).
- **Original characters only.** Never stereotyped features.
- **Scan efficiently:** every take is built once per scan; after a fix, re-check only the takes you touched. Run the full scan once after changing a check and once before the previs gate.
- **Props:** hero props at about 10k–15k faces. Check every imported or heavy prop at its closest framing at full detail and at 1/10, 1/20 and 1/100 of its faces; use the lowest count that still looks right. Close-up copies may go to 25–30k. Your own models go in `assets/models/` (see `assets/models/MODELS.md`).
- **Render preset:** the locked EEVEE preset in `kit/look.py` (`FINAL`, 8 samples) is the default; never pass `--samples 16`. A take may ask for `"samples": 32` for see-through close-ups.
- **No loop endings, no intro, no call to action.** The Short ends on the payoff.
- **Downloads** (models, sounds, fonts) only with the user's OK, and only under a licence that allows use in their videos.
- **New sets** follow `engine/sets/CONTRACT.md` and get a test script in `engine/tests/`.
- **Keep it simple:** the simplest route that gets the look right, 80/20.
