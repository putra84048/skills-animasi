# Animation standard

This page says how good character animation has to be and how to judge it. `references/acting.md` says how to write it.

The numbers were measured frame by frame on professional vertical 2D cartoons, for technique only, never their characters, designs, gags or stories. "The reference" means that private set. No reference frames ship with this skill; none should be added.

**The bar is 8.** A finished story scores a weighted total of at least 8 on this page and at least 8 on the picture rubric in `references/qa-and-judging.md`, with no row below 6. An 8 means a viewer comparing the two side by side would not call either one stronger on that row, style differences aside. The first test of this engine scored 6.65 (`references/known-gaps.md`), so the bar has not been reached. Techniques marked Later are not needed for an 8.

**Short version.** Timing was already right (verbs landed on the word; head moves/sec 0.92 vs 0.87-0.99; small moves right-sized). Size and spacing were not: only 1 of 4 narrated verbs read (hands moved 13-27% HD where the reference moves 120-330%), only 1 of 13 gestures moved 4+ body parts (reference 7 of 13), arms were symmetric sine tweens (21% of the way at 30% of the time vs about 41%), faces held 1.8 drawings per shot (vs about 2-4), a reaction could precede its cause, stressed words had no big sink/pop, and contacts got no answer from the room. Direction: bigger, not more — keep the number of acts, change their size, spacing and what answers them. Evidence: `detail/animation-reference-evidence.md`.

## Terms

| Term | Meaning |
|---|---|
| HD | Head diameter in pixels: widest horizontal span of the head on the first frame of a window. Sizes as % HD hold at any shot size |
| %W | Percent of frame width at 1080x1920 |
| Word frame | Caption card's first frame + 3 (a card shows 3 frames before its word). If a leading word is joined to the verb, take the verb frame from `W` in `timing.ts` |
| Group | One of six body parts: head, torso, hips, lead arm, off arm, legs. Moved if 3% HD or more, or 3 degrees or more, between the frame before a move starts and the frame after contact |
| Move start / contact | Start: first frame where the part is 1% HD or more from its position on the frame before. Contact: frame where it touches something or reaches its furthest point |
| Verb | A narrated word naming a physical action by a person on screen |
| Sweep | Hand or held prop moving 40% HD or more over 6 frames or more. A deliberate pop is a `snap` of 3 or less: body in that time, hands in 5 |
| Quiet run | Consecutive frames on one figure with no visible change (change = move at least 1% HD, head-size change at least 0.5%, new face, blink, lid/mouth change, pupil jump) |
| Census | One frame per second (every 30th from frame 15), head+torso visible, no dissolves or lying figures |
| Focus character | The person the shot is about: the one named on the caption, or the largest head if none is named |
| Snap | Number of frames a pose key takes |

## What was already right — leave it alone

Verb timing through `landOn`; pose changes/sec 1.5-2.5 (reference 0.5-4); head moves/sec; small-move lengths (2-5% HD median 6f, 5-10% 7f, 10-25% 14-15f); head-hit shape (+7.0 vs +7.4% peak width); the 3f blink and face swaps hidden by blinks; head speed in holds (median 0.09% HD/f); exact loops.

The reference shows no breathing, cloth physics or hold drift. **This style overrules that on purpose** (watched, called stiff), so the engine now has them. "Never idle" is met first by jobs and acting on the words; do not answer stiffness with a moment-independent loop.

## The stiffness pass

Goal: motion that is not stiff. Independent judges stepped real footage frame by frame; a numeric replay found the hand-path number (`node scripts/check-motion.mjs` still reports it).

What changed: hand paths from dead straight (median arc 0.7% of travel) to 12-17% on big sweeps; last 10% of every move creeps in over the hold instead of stopping dead; knees bend because leg length keeps its standing length (a dip of about 16 rig px barely shows — a real crouch needs a bigger `rootY`); hem/hair became a spring with overshoot, settle and wind; a carried lantern became a pendulum on the hand; a frightened still figure now breathes hard (head, shoulders, chest) and shakes the hands; leaves/grass sway, leaflets flutter, gusts come and go. Full before/after table: `detail/animation-reference-evidence.md`.

How it works, all as pure functions of the frame: a spring or pendulum is integrated over the last 40-60 frames each time, starting from rest, so any frame renders alone. Rig pieces: `arcDelay`, `ACT.creep`, `ACT.handMinSnap` (hand at least 5 frames on a pose move; overlays keep their own timing), `trailX`/`trailY` with `ACT.trailOmega`/`ACT.trailDamp`, `setWind(px)` (off by default; outdoor stories call it once in `index.ts`; 12 suits a night breeze), `lampSwing`, `hitShoulder`/`hitHip`, mood-driven breath (`FEARFUL`, `SHAKING`), `velL`/`velR`, `yawShown`. Exact conditions and caps are in the stiffness table detail in `detail/animation-reference-evidence.md` and technique rows 33-41 in `detail/animation-techniques-detail.md`.

Judges flag these first, and the engine cannot solve them for you: bodies not answering the head (you still choose hits), directionless poses (pick one that says what it wants, e.g. `shove`), hands landing on the wrong place (check a crop), a fist closed on air (stage people close enough to touch). The last two were still weak on approved footage (`references/known-gaps.md`).

**A held stillness can still be the point.** A freeze on a beat of dread is a choice. `check-motion` will list it as a quiet run, and that is fine if you can name the reason.

**Do not use sampled motion blur on figures.** Tried at 4 samples per frame it read as stacked copies: a tool became a fan of handles, fingers doubled and eyes smeared. Judges flagged it on every fast frame. Clean in-betweens read smoother.

## Scorecard

"Target" is the 8 line. "Last" is the one judge's score on the first test of this engine, by eye. Weights sum to 26. An N/A row drops out of both numerator and denominator. Full reference/target/engine-now wording and the 6/8/9/10 anchors: `detail/animation-scorecard-detail.md`. Windows are defined under Judging below.

| ID | Criterion | Wt | Target (the 8 line), short form | Last |
|---|---|---|---|---|
| A1 | Narrated verbs read | 3 | 80% pass (start -3..+6f or contact within 3f; end at least 60% HD and 5 %W, readable above table line as rendered); one verb at least 100% HD per 15 s | 7 |
| A2 | Whole body and line of action | 3 | At least 45% of gestures move 4+ groups; census torso at least 10 degrees on 12-25% of frames; one lean at least 15 degrees per 20 s | 6 |
| A3 | Arm sweeps: spacing, length, settle | 3 | At least 80% of sweeps: 35-55% of path at 30% of the time, 8-14 frames; a third of long sweeps settle 5-9% over 4-6f; pops of 3f or fewer excluded | 6 |
| A4 | Who leads and how moves start | 2 | Head still (under 3% HD) on at least 40% of arm-only gestures; head/hand offset on at least 1 in 3; every launch prepared 3-8f before; one body sweep of 13+f per 30 s | 6 |
| A5 | Accents on stress | 2 | Hits at least 0.4/s of focus head time, at least half lift at least 4% HD; one dip/pop at least 30% HD per 20 s (feet fixed or one clear hop, shadow down, head clear of caption); named nods at least 15% HD with hold and rotation; median tilt at least 4 degrees | 7 |
| A6 | Faces | 3 | Focus on screen at least 2 s: at least 3 face drawings on 70% of shots, listeners at least 2; one burst of 3+ in under 1 s per 15 s; one one-sided face or non-sweat mark per 20 s | 8 |
| A7 | Two people | 2 | No reaction ahead of cause, ever (startle +1..+3f, look/turn +4..+9, blink-only +6..+10); at most one big move in any 12f; 60% of two-shots at 1.7 head widths or closer, bodies facing | 6 |
| A8 | Silhouette and readable hands | 2 | Hand/prop breaks torso outline on at least 45% of census frames; lead hand/prop at least 25% HD outside torso on 70% of held poses; at most 25% mirrored; limbs readable as rendered, never by brightening | 6 |
| A9 | Holds with a job | 2 | Longest quiet run at most 14f; every focus hold of 45+f has a job (progress task, scheduled accent, scripted mover); one progress task per 30 s; non-focus figures change at least once per 45f | 7 |
| A10 | The world answers | 2 | At least 70% of contact verbs answered within 2f; one lasting change or word-keyed room event per 20 s | 7 |
| A11 | Eyes and mouths | 1 | No blinks closer than 8f (deliberate double at 6 allowed); named look per focus shot of at least 2 s; one pupil jump across a blink per 20 s; mouth holds within 10 points of 40/20/20/15/5 where someone speaks | 7 |
| A12 | Walking (N/A if nobody walks) | 1 | Cycle 20-24f, stance 60-70%, bob 18-24% HD, slip at most 2 px/f | 7 |

Full target wording (pass definitions, exceptions, feet/shadow conditions): `detail/animation-scorecard-detail.md`.

Engine-now notes: A1 has no automatic verb-size check; the wave wags only about 5% HD. A2 replay: 67% of sweeps move 4 groups; census 9% last measured, not re-measured. A3 replay (43-53% at 30% of the time, settle 6-10%) conflicts with the judge's stepped-frame reading (mostly 3-6f pops) — unreconciled. A7: `react()` prevents ahead-of-cause; one-big-mover/spacing are the author's job (Starter two-shot about 2.9 head widths apart). A8: `carry` remains mirrored; limbs nearly vanish in night beats. A9: longest quiet run 17f by replay; no task shows progress. A10: star/dust only; no lasting mark, prop hop or flame gust.

**Rate checks need a long enough sample.** Checks written "per 15 s", "per 20 s" or "per 30 s" require at least that much film. Below that, mark that check N/A and say so.

## Tools

**Only `check-motion` measures any of these rows, and only from the acting tracks.** It reports quiet runs, hand arcs, pops, torso lean and hip movement. Its quiet run counts frames where no hand, hip or head moves 0.4% HD and ignores faces/blinks — not the Quiet run defined above; its pop is a hand moving over 25% HD in one frame. Use it to find places to look; do not score A9 from it. Everything else is judged by stepping frames (recipes under Judging, or `detail/animation-judging-detail.md`), and a report says so. The one-off frame trackers behind this page's numbers do not ship. `check-text-clear`, `check-shots frames` and `check-smooth` exist and cover the gates and A7's spacing.

Tools worth building (none needs a new package; `check-shots` already bundles stories for Node) and the tool-vs-judge split: `detail/animation-techniques-detail.md`. Once a tool exists, its row cannot pass on the judge's eye alone; if frames and tool disagree, frames win and the tool is reported broken.

## Techniques for this rig — status summary

Everything is a pure function of the frame number: `random(seed)` from Remotion, never `Math.random` or a clock. Full parameters, impact and row mapping for all 41 techniques: `detail/animation-techniques-detail.md`.

Built: `limbCurve`/`arcDelay`; hand length from travel (6-14f); body follows big/`big` moves, spine `bow`, `headShare`/`headDelay`, launch-only `antic`; `react()` offsets (no lint if unused); faces (`burst`, `flutter`, side-eye/squint/one-open moods, vein/drops/ring marks); `dip`/`jump` (once or twice a film, never two within 3 s per person); settle; hit lift (`ACT.hitLift`, `hitShoulder`, `hitHip`); rotating named nods; resting tilt; blink cleanup/aimed eyes; walk in `world/walk.ts` (stops at each mark); hand budget; `ACT.creep`; cloth/hair spring and wind; bending knees (`HEM_FOLLOW` 0.55); fear breath/tremble; `lampSwing`; `velL`/`velR`; leaves/grass wind. Exact parameters: `detail/animation-techniques-detail.md`.

Partly built: big-verb re-poses (no automatic size check); silhouette passes (`carry` remains); contact answers (star/dust only); dark-rig limb edge (no forearm colour split); one small mover per character (spring/finger taps, no strap/strand); speech holds (vowel weight only). Author's job: two-shot staging at 1.2-1.6 head widths with `facing` (not in Starter; check text clearance); body sweeps of 13-29f about every 30 s (act with `snap` at least 15). Not done: word-keyed room event (`gustAt`); tasks with progress. Later (not needed for an 8): trapezoid body curve; whip turns; lasting marks (for a 9); flying secondaries; shadow performing the verb and foot catching weight (for a 10).

**The three fixes the last judge said are worth most.** Give sweeps 8-14 frames that read as such, with a settle, and make a wave really wag. Add a torso curve and more leaning moments, with preparation on a recoil. Stage two-shots closer and keep limbs readable in night rigs.

## Judging

The judge gets the film (MP4/PNG at 1080x1920, with captions) and no build notes — it scores what is in the frame; use a fresh agent if you can. Recipes: `detail/animation-judging-detail.md`.

### Scale and total

10 = better than the reference in a way it does not attempt, target met. 8 = side-by-side neither stronger, target met. 6 = clearly on the way, smaller or on some shots only. 4 = barely there. 2 = absent. 7 or 9 sits between. Full table: `detail/animation-judging-detail.md`. A measured row missing the 8 line cannot score above 7. Boundary by 1f or 5 px: take the lower score. Percentages on small counts round the needed count up (80% of 4 verbs = all 4). Absent window type = N/A, and say so.

**Total** is the sum of weight times score, divided by the sum of the weights of the rows scored. **The bar is a total of at least 8 with no row below 6.** "Beats the reference" means a total of at least 9 with at least three rows at 10, and is not the goal yet.

### Gates

A failed gate fails the film whatever its scores are: small camera only (no orbit, no screen shake; camera gates in `references/qa-and-judging.md`; accents move characters, never the camera); no hard cuts (every picture change a dissolve); acting on the words (pick three narrated verbs, named character does the action on the word); text never covers a character (no word box plus 16 px touches a character in any frame, including dip/pop/lean/closer two-shot; `check-text-clear`); never idle/busy (head moves 0.7-1.5/s, no moment-independent loop; moving holds, mood breath, cloth/hair wind are style, not failures; every hold has a job, listeners keep changing); light follows the story (dark stays dark, readability from staging and limb edge, not a brighter rig); nothing copied (technique only); deterministic (two stills of same frame identical, everything from frame number); local hints stay subtle (at most one or two readable hints per shot). Full gate table: `detail/animation-judging-detail.md`.

### Step through it — workflow summary

No agent can watch video play, so all motion is judged by stepping consecutive frames.

1. Pull a census and list windows by rule (full census-sheet recipe in `detail/animation-judging-detail.md`): V = first 6 verbs (word frame -14 to +16); G = V verbs, then hand moves of at least 40% HD found stepping every 3rd frame, up to 13 gestures (start -4 to contact +8); T = first 2 two-person shots with an event between them (cause -10 to +20); F = up to first 6 shots of at least 2 s with a focus character (whole shot, every 2nd frame, head at least 120 px in a tile); H = 2 longest no-group-moving runs on the focus figure (run plus 4f each side); S = first on-screen speech of at least 1 s (every frame); W = first walk of at least 1 s (every frame). Drop a window whose camera moves over 2 px/f, use the next by rule, and note it; subtract shared background motion before measuring.
2. Build numbered sheets (film's own frame numbers, burned in before `select`; tiles at least 240 px for V/G, crop small heads; 32 tiles per sheet).
3. Read native crops on a 100 px grid to about 5 px; travel in % HD from the window's first frame. Difference image for groups moved; borderline groups checked against 3% HD.
4. Fill one table per window (word frame, start, contact, travel % HD, visible at contact, groups moved; for A7 also cause and reaction frames). Judge frames as rendered, no gamma lift, no brightness change: a hand that cannot be seen that way is not visible. A dark place stays dark; a limb there reads from its edge and the staging.
5. Use the tools if they exist, and write their number beside the row.
6. Compare like with like (close-up with close-up, two-shot with two-shot) against the numbers on this page; to track change over time, use your own earlier approved film beside the new one.
7. Score each row with a whole number 1 to 10, one sentence per row naming the frames judged and what was seen. Mark N/A only if the film cannot show it (for example A12 with nobody walking, A7 with no two-shot).
8. Report rows, gates, weighted total, and the three fixes that would raise the total most. Fixes go into the style and the skill, never into a posted episode.

## Settled questions

Argued over and measured — do not reopen without new measurements. Full table: `detail/animation-scorecard-detail.md`. In short: anticipation is launches-only, off by default; the body follows big moves and `big` acts only (small comic gestures stay arm-only); held-hand drift (`ACT.creep`) and follow-through springs on cloth/hair/props are deliberate overrules of the reference; the reference head does not move much more once measured the same way; a verb needs 60% HD with a 5 %W floor (no measured reference hand/prop verb under about 120% HD); torso lean sits in a 12-25% census band with big leans at contact; a slow body sweep runs about one per 30 s; travel does not predict sweep length (plain 8-14f band by gesture); a hold with only blinks/pupils moving is not dead — the row scores the job; the face 8-line stays at 3 drawings despite the probably-high 4.0 mean.

## Still unknown

- Arm spacing rests on six sweeps; windows not fully camera-locked (about 39% of reference frames near-still), so moving-camera shots were not measured.
- One dip and pop, one flame gust, one named nod and one walk passage were measured. Each is one case, and its numbers are starting values.
- Census/face counts are by eye (±10 points, ±1 drawing); only 13 gestures and 14 character-shots counted.
- Hit rate/lift, group counts, tilt, foot slip, blink and mouth numbers were measured once, not re-derived.
- "On the word" was checked against captions and word tables. Audio was checked once only.
- Whether a pop or a whole-body sweep is comfortable for a viewer who gets dizzy is untested. It is character motion, not camera motion.
- No agent has watched any of this in motion. A human reviewer has watched later footage, and the stiffness pass came from that.

## Detail Files

- `detail/animation-reference-evidence.md` — the measured reference-versus-before evidence for gaps 1-12 ("before" = the engine before its animation pass) and the stiffness-pass table with exact rig conditions/caps. Open with `muse.read` when you need a reference number behind a target, or to check a claim about the before-engine gap.
- `detail/animation-scorecard-detail.md` — full A1-A12 scorecard (reference, target, engine-now, last score, measured-by) the 6/8/9/10 anchors, and the settled-questions table. Open with `muse.read` when scoring a row or writing a judging report.
- `detail/animation-techniques-detail.md` — tools worth building, the tool-versus-judge split per row, and all 41 techniques with rig parameters, row, impact and status. Open with `muse.read` when implementing a technique or building a checker.
- `detail/animation-judging-detail.md` — judging scale/gates in full and the step-through recipes: census/window rules, ffmpeg sheet, native-crop grid and difference-image commands, and the worked knock example (word frame 287). Open with `muse.read` when running a judging pass.
