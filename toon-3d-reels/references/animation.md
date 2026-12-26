# Animation standard

This page says how good character animation has to be and how to judge it. `references/acting.md` says how to write it. The numbers were measured frame by frame on professional vertical 2D cartoons, for technique only, never their characters, designs, gags or stories. "The reference" means that private set. No reference frames ship with this skill and none should be added.

**The bar is 8.** A finished story scores a weighted total of at least 8 here and at least 8 on the picture rubric in `references/qa-and-judging.md`, with no row below 6. An 8 means a viewer comparing the two side by side would not call either one stronger on that row, style differences aside. The first test of this engine scored 6.65 (`references/known-gaps.md`), so the bar has not been reached. Techniques marked Later are not needed for an 8.

**The short version.** When a character acts was already right: verbs landed on the word, head moves per second matched (0.92 against 0.87-0.99), and small moves took the right number of frames. How much and how was not. Only 1 of 4 narrated verbs read, because the others moved a hand 13-27% of a head diameter where the reference moves 120-330%. Bodies did not join in: 1 of 13 gestures moved four or more body parts, against 7 of 13. Every arm was a symmetric sine tween, 21% of the way after 30% of the time, against about 41% (37-48 across six sweeps). Faces sat on 1.8 drawings per shot, against about 2 to 4. A reaction could land before its cause. There was no big sink or pop on a stressed word, and the room never answered a contact. The direction is bigger, not more: keep the number of acts, and change their size, their spacing and what answers them.

## Terms

- **HD**: head diameter in pixels, widest horizontal span of the head on the first frame of a window. Sizes as % HD hold at any shot size. **%W**: percent of frame width at 1080x1920.
- **Word frame**: first frame of the caption card plus 3 (a card shows 3 frames before its word). On a card joining a leading word to the verb, take the verb's frame from `W` in `timing.ts`; the rule gives the leading word and the verb starts up to 7 frames later.
- **Group**: head, torso, hips, lead arm, off arm, or legs. Moved = 3% HD or more, or 3 degrees or more, between the frame before a move starts and the frame after contact.
- **Move start**: first frame the moving part is 1% HD or more from its position on the frame before. **Contact**: frame it touches something or reaches its furthest point.
- **Verb**: a narrated word naming a physical action by a person on screen. **Sweep**: hand/prop moving 40% HD or more over 6 frames or more; a deliberate pop is a `snap` of 3 or less (body in that time, hands in 5). **Snap**: frames a pose key takes.
- **Quiet run**: consecutive frames on one figure where nothing visibly changes. A change is 1% HD or more, head size change 0.5% or more, a new face drawing, a blink, a lid/mouth change, or a pupil jump.
- **Census**: one frame per second (every 30th from frame 15), keeping frames where head and torso are visible, leaving out dissolves and lying figures. **Focus character**: the person the shot is about — named on the caption, or largest head if none named.

## What was already right — leave it alone

Verb timing through `landOn`. Pose changes per second (1.5-2.5; reference 0.5-4). Head moves per second. Small move lengths (2-5% HD median 6 frames, 5-10% 7, 10-25% 14 or 15). Head hit shape (peak width +7.0 against +7.4%). The 3-frame blink, and face swaps hidden by blinks. Head speed in holds (median 0.09% HD per frame). Exact loops.

The reference shows no breathing, no cloth physics and no drift in a hold. **This style overrules that on purpose**, after watching it and calling it stiff, so the engine now has them (see stiffness pass). "Never idle" is still met first by jobs and by acting on the words. Do not answer stiffness with a loop that runs regardless of the moment.

## The 8-line targets, row by row

Full scorecard (weights, reference numbers, engine-now, last scores), 6/8/9/10 anchors, and the worked judging example are in the detail files below. Weights sum to 26; an N/A row drops out of numerator and denominator. Rate checks ("per 15 s" etc.) need at least that much film, else mark N/A and say so.

- **A1 Verbs read (wt 3).** 80% of verbs pass: start -3 to +6 frames from word frame or contact within 3 frames; moving end travels at least 60% HD and 5 %W (head verb 15% HD, body verb 10 degrees torso, leg verb 30% HD at foot); at contact in frame, above table line, readable as rendered. At least one verb of 100% HD or more per 15 s.
- **A2 Whole body (wt 3).** At least 45% of gestures move 4+ groups. Census torso 10 degrees or more on 12-25% of frames, not more. At least one lean of 15 degrees or more per 20 s.
- **A3 Arm sweeps (wt 3).** On at least 80% of sweeps: 35-55% of path done at 30% of the time, length 8-14 frames. At least a third of sweeps of 8+ frames fall back 5-9% over 4-6 frames, arm still up. Pops of 3 or fewer excluded.
- **A4 Who leads (wt 2).** Head under 3% HD on at least 40% of arm-only gestures. Head starts 3+ frames from hand on at least 1 in 3 gestures. No counter-move over 10% of travel on arm gestures. Every launch (whole body 60% HD or more in 6 or fewer frames) has preparation 3-8 frames before. At least one body sweep of 13+ frames per 30 s.
- **A5 Accents (wt 2).** Hits at least 0.4/s of focus head time; at least 50% lift 4% HD or more. At least one dip/pop of 30% HD or more per 20 s, feet fixed within 2 px or one clear hop with shadow staying down, head clear of caption. Every named nod 15% HD or more, 4-6 frame hold at bottom, 6+ degrees rotation. Median eye-line tilt 4+ degrees, a third at 7+.
- **A6 Faces (wt 3).** Focus character on screen 2 s or more: at least 3 distinct face drawings on 70% of shots. Listeners at least 2. At least one burst of 3+ drawings in under 1 s per 15 s. At least one one-sided face or mark other than sweat per 20 s.
- **A7 Two people (wt 2).** No reaction ahead of its cause, ever. Startle +1 to +3 frames, look/turn +4 to +9, blink-only +6 to +10. Within any 12 frames at most one big move (hand travel over 40% HD). On 60% of two-shots head centres 1.7 head widths apart or closer, bodies facing each other.
- **A8 Silhouette/hands (wt 2).** Hand/prop breaks torso outline on at least 45% of census frames. On 70% of poses held 12+ frames, lead hand/prop at least 25% HD outside torso with air between arm and body. At most 25% of held poses mirrored. Limbs readable as rendered in every rig, from limb edge and staging, never from brightening the room.
- **A9 Holds with a job (wt 2).** Longest quiet run on focus figure 14 frames or fewer. Every hold of 45+ frames on a focus figure has a job: task loop with visible progress, scheduled accent, or small scripted mover. At least one task with visible progress per 30 s. A non-focus figure on screen changes something at least once per 45 frames.
- **A10 World answers (wt 2).** At least 70% of contact verbs (hit, knock, drop, land, slam, throw) get a visible answer within 2 frames. At least one change that stays to end of shot, or one word-keyed room event, per 20 s.
- **A11 Eyes/mouths (wt 1).** No two blinks closer than 8 frames, except deliberate double at 6. Each focus shot of 2 s or more has a named look/eyes key. At least once per 20 s pupils jump to a named target across a blink. Where someone speaks on screen: mouth holds within 10 points of 40/20/20/15/5 for 1/2/3/4/6 frames, 1-2 frame line at word boundaries.
- **A12 Walking (wt 1, N/A if nobody walks).** Cycle 20-24 frames, stance 60-70%, bob 18-24% HD, slip 2 px/frame or less.

**The three fixes the last judge said are worth most:** give sweeps 8-14 frames that read as such, with a settle, and make a wave really wag; add a torso curve and more leaning moments, with preparation on a recoil; stage two-shots closer and keep limbs readable in night rigs.

## The stiffness pass

Goal: motion that is not stiff. Independent judges stepped real footage frame by frame; a numeric replay found the hand-path number (`node scripts/check-motion.mjs` still reports it), the other rows came from code and stepped frames.

| What was wrong | Before | After |
|---|---|---|
| Hand paths, arc as share of travel, median | 0.7%: dead straight | 12-17% on big sweeps |
| Body between poses | Stopped dead | Last 10% of every move creeps in over the hold |
| Knees when hips drop | Never bent (leg length from current distance) | Leg keeps standing length, so a knee can bend. A dip of about 16 rig px barely shows: a real crouch needs a bigger `rootY` |
| Hem and hair | 3-frame delta offset, no swing back | Spring with overshoot and settle, plus wind |
| Lantern | Glued under hand | Pendulum on the hand, with gait and wind |
| Frightened person holding still | About 1 px of breath | Head, shoulders and chest breathe hard, hands shake |
| Leaves and grass | Frozen | Tips sway after the stem, leaflets flutter, gusts come and go |

Judges flag these first on any story, and the engine cannot solve them for you: bodies that do not answer the head (a hit with a lift now reaches chest and hips, and you still choose hits), poses with no direction (pick a pose that says what it wants, such as `shove`), hands that land on the wrong place (check a crop), and a fist closed on air (stage people close enough to touch). The last two were still weak on the approved footage. See Later footage in `references/known-gaps.md`.

**How it works, all as pure functions of the frame.** A spring or pendulum is integrated over the last 40-60 frames each time, starting from rest, so any frame renders alone.

- `arcDelay`: a hand's second axis starts a few frames late — out from the body it moves sideways first, back it lifts or drops first, so the path bows outward round the shoulder. Only on a move with `snap` 6 or more travelling at least a quarter of a head. Shorter moves and overlays go straight; a straight fast move is not a bug.
- `ACT.creep`: last 10% of a move eases in across the hold, at most 72 frames. A move with a settle is left alone.
- `ACT.handMinSnap`: on a pose move a hand never takes fewer than 5 frames, even when the body snaps in 3 — body leads, hands follow. Overlay tracks keep their own timing.
- `trailX`/`trailY`: spring on the neck driving hems and hair; sleeves move only with the arm. `ACT.trailOmega`, `ACT.trailDamp`.
- `setWind(px)`: wind on cloth and hair. Off by default; an outdoor story calls it once in its `index.ts`. 12 suits a night breeze.
- `lampSwing`: pendulum for a carried `petromaks`. `velL`/`velR`: a free hand trails its forearm when it moves.
- `hitShoulder`/`hitHip`: a hit with a lift also lifts shoulders and drops hips a little. A pure-squash hit (about 30% of automatic hits) moves only the head.
- Breath is mood-driven: moods in `FEARFUL` breathe faster and bigger, moods in `SHAKING` also shake the hands. Everything eases in with the face.
- `yawShown`: shoulders turn a little with the head, capped so an arm never swaps from front to behind.

**A held stillness can still be the point.** A freeze on a beat of dread is a choice. `check-motion` will list it as a quiet run, and that is fine if you can name the reason.

**Do not use sampled motion blur on figures.** Tried at 4 samples per frame, it read as stacked copies: a tool became a fan of handles, fingers doubled, eyes smeared, and judges flagged it on every fast frame. Clean in-betweens read smoother.

## Settled decisions (do not reopen without new measurements)

- Anticipation is launches only (1 of 8 arm gestures, 2 of 7 whole-body, 3 of 16 larger head moves in the reference), off by default.
- Body follows big moves and acts marked `big` only; small comic gestures stay arm-only.
- Held hands do not drift in the reference; **this style overrules it** — poses creep in over the hold (`ACT.creep`). Rigid attachments have no lag in the reference; **this style overrules it** — cloth, hair and hanging props spring.
- Verb size floor: 60% HD with a floor of 5 %W. No narrated hand/prop verb measured in the reference is under about 120% HD.
- Torso lean: band of 12-25% of census frames, big leans at contact — one key per shot would over-act. Slow body sweep: about one per 30 s (3 sweeps of 13-29 frames in 101 s tracked head time).
- Travel does not predict sweep length (142-150% HD takes 8 frames twice, 147-158% takes 13, 72% takes 10); target is a plain 8-14 frame band chosen by the gesture.
- A hold is not dead when only blinks and pupils move; the row scores the job, not the wobble. Faces: the 4.0 mean is probably high (spot check 2 to 4); the 8 line stays at 3.

Full settled table and evidence limits ("still unknown") are in the detail files below.

## Tools in brief

Only `check-motion` measures any of these rows, and only from the acting tracks. It reports quiet runs, hand arcs, pops, torso lean and hip movement — but its quiet run is not the Quiet run defined above (it counts frames where no hand, hip or head moves 0.4% HD, ignoring faces and blinks), so do not score A9 from it; its pop is a hand moving over 25% HD in one frame. Use it to find places to look. Everything else is judged by stepping frames. `check-text-clear`, `check-shots frames` and `check-smooth` exist and cover the gates and A7 spacing. If a future tool and the frames disagree, the frames win and the tool is reported as broken.

## Judging in brief

The judge gets the film as MP4 or PNG run at 1080x1920 with captions and no build notes — a judge scores what is in the frame; give it to a fresh agent if you can. Scale: 10 better than reference with target met; 8 side-by-side parity with target met; 6 clearly on the way but smaller or on some shots only; 4 barely there; 2 absent; 7/9 between. A row with a measured number cannot score above 7 if the number misses the 8 line. On a boundary by 1 frame or 5 px, take the lower score; round needed counts up (80% of 4 verbs means all 4). Total is weight-times-score over scored weights; bar is at least 8 with no row below 6. "Beats the reference" (at least 9 with at least three rows at 10) is not the goal yet.

Gates — a failed gate fails the film whatever its scores: no orbit or camera shake, camera gates in `qa-and-judging.md` hold, accents move characters never the camera; no hard cuts, every picture change a dissolve; acting on the words (pick three narrated verbs, named character does the action on the word); text never covers a character (`check-text-clear`, no word box plus 16 px touches a character in any frame); never idle, never busy (head moves 0.7-1.5/s, no loop regardless of moment, moving holds/breath/cloth are part of the style); light follows the story (dark stays dark, readability from staging and limb edge); nothing copied; deterministic (two stills of same frame identical); local hints subtle (at most one or two readable hints per shot).

Full procedure — census and windows V/G/T/F/H/S/W, ffmpeg sheet/grid/diff recipes, per-window tables, worked knock example — is in the detail files below.

## Detail Files

- `references/detail/animation-evidence.md` — gap-by-gap reference measurements (verbs, bodies, spacing, faces, accents, pairs, silhouette, room answers, head/hand timing, holds, eyes/mouths, walking) with before-numbers. Open with `muse.read` when scoring or asking what the reference actually did.
- `references/detail/animation-scorecard.md` — full A1-A12 scorecard (weights, targets, engine-now, last scores, measured-by) and 6/8/9/10 anchors. Open with `muse.read` when scoring a film row by row.
- `references/detail/animation-techniques.md` — full techniques table 1-41 (how in this rig, row, impact, status) including Later techniques not needed for an 8. Open with `muse.read` when implementing or auditing a technique.
- `references/detail/animation-tools.md` — existing `check-motion` limits, tools worth building (`check-acting *`, `anim-*`) and what a tool could decide vs what a judge must decide per row. Open with `muse.read` when building a checker or disputing a score with a tool.
- `references/detail/animation-judging.md` — full judging procedure: scale/total rules, gates table, window definitions, ffmpeg sheet/grid/diff recipes, per-window tables, worked knock example. Open with `muse.read` when running a stepped-frame judging pass.
- `references/detail/animation-settled.md` — settled-questions table in full and still-unknown evidence limits. Open with `muse.read` before reopening a settled decision or quoting evidence limits.
