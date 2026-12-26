# Animation tools and techniques — detail

Open when building/checking tools, or when you need a technique's exact rig parameters, impact and status. For what `check-motion` measures today, see Tools in `animation.md`.

## Tools

These are the tools worth building, none of which needs a new package, because `check-shots` already bundles stories for Node. When one exists, a row it covers cannot pass on the judge's eye alone, and if the frames and the tool disagree, the frames win and the tool is reported as broken.

| Tool | What it would do | Rows |
|---|---|---|
| `check-acting verbs` | Compile the story's acts through `compileActor` and `perform`. For each verb, print word offset, travel, end point against table line and frame | A1 |
| `check-acting groups` | Per pose key, the groups that move 3% HD or more, and the lean | A2 |
| `check-acting spacing` | Per hand key, travel, snap, per-frame steps, progress at 30% of the time, settle | A3 |
| `check-acting timing` | Head travel during hand keys, head onset against hand onset, launches and their preparation, body sweeps | A4 |
| `check-acting accents` | Hits per focus second, lift, dip sizes, nod shapes, tilt distribution | A5 |
| `check-acting faces` | Distinct mood keys per person per shot, bursts, one-sided faces | A6 |
| `check-acting pairs` | Reaction minus cause, big moves within 12 frames across actors | A7 |
| `check-acting silhouette` | Hand points against the torso on held keys, mirrored arms | A8 |
| `check-acting holds` | Quiet runs per on-screen figure, a job on holds of 45 frames or more | A9 |
| `check-acting contact` | For each contact verb, an answering key within 2 frames | A10 |
| `check-acting eyes` | Blink gaps, named looks per focus shot, mouth hold histogram | A11 |
| `check-acting walk` | Cycle, stance, bob | A12 |
| `anim-sheet` | Numbered consecutive-frame sheets for a window, native crops with a 100 px grid, a grey difference image of two frames | All |
| `anim-track` | Tracks a box on an MP4, removes the camera with background boxes, prints steps in % HD and progress at 30% of the time | A3, A4, A5 |
| `anim-holds` | Changed pixels in a figure box per frame with the camera removed, longest quiet run on pixels | A9 |
| `anim-foot` | Foot slip against the ground on consecutive frames | A12 |

What a tool could decide, and what a judge always must:

| Row | A tool could decide | A judge must decide |
|---|---|---|
| A1 | Word offset, travel, whether the end point is above the table line and inside the frame | Whether the action shown is the action named. Whether the contact can be seen as rendered |
| A2 | Groups per key, lean per key | Census share |
| A3, A4, A12 | Everything | Nothing, once the tool exists |
| A5 | Hit rate, lift, dip size and feet, nod shape, tilt | That a named nod is the one named |
| A6 | Mood keys per person per shot | Whether the drawings really differ on screen |
| A7 | Reaction minus cause, simultaneous big moves, spacing | That the bodies face each other |
| A8 | Hand against torso on held keys, mirrored arms | Census share. Limbs readable in the dark |
| A9 | Quiet runs, a job on long holds | That the job shows on screen |
| A10 | That a response key exists | That the response shows |
| A11 | Blink gaps, named looks, mouth histogram | An eye jump across a blink |

## Techniques for this rig

Everything is a pure function of the frame number: `random(seed)` from Remotion, never `Math.random` or a clock. **Impact** runs 1 to 5 and is an estimate. Rank is value for cost, with dependencies first. **Status** is the engine as it stands. "Author" means it is left to the person writing the story's acts.

| # | Technique | How, in this rig | Row | Impact | Status |
|---|---|---|---|---|---|
| 1 | A limb curve for hands | `limbCurve` in `world/acting.ts`, `1 - (1 - u^1.15)^2.15` on hand sweeps, 46% at 30% of the time. Exponents 1.3 and 2.25 fit the six measured sweeps to RMS 1.3% and give 41%, spacing a 10-frame move as 11, 15, 15, 15, 13, 11, 9, 6, 4, 1%. Worth trying if sweeps read as pops | A3 | 5 | Built |
| 2 | Hand length | The measured length is chosen by the gesture, 8 for a quick raise or point and 10-13 for a slower reach. The engine takes it from travel instead: `sweepBase + sweepPerHD x travel`, clamped 6-14, so 40% HD takes 8 frames and 160% takes 14. A `landOn` sweep starts 3 frames before its word | A3 | 4 | Built from travel. By gesture is open |
| 3 | Big verb rule and re-poses | The working end travels 60% HD or more and ends above the table line. `carry_up`, `count`, `knock_up` and `knock_down` are re-posed. Nothing checks a verb automatically | A1 | 5 | Partly |
| 4 | Body follows big moves | A hand reaching out 60% HD or more, or an act marked `big`, adds root shift, lean, spine, shoulder and head. The off arm goes 20% the other way, a frame late. Small comic gestures stay out | A2 | 5 | Built |
| 5 | Head share and head delay per act | `headShare`, default 0.25 on a calm arm gesture, and `headDelay` from -5 to +5 frames | A4 | 4 | Built |
| 6 | A spine | Channel `bow`, in rig px of sideways bend at neck height. Action poses lean 0.25-0.45 rad with bow 20-40 px, calm poses under 0.08 | A2 | 4 | Built |
| 7 | Reaction offsets | `react(cause, act, lag)`: +1 to +3 for a startle, +4 to +9 for a look or a turn, +6 to +10 for a blink, none for a deadpan foil. Nothing yet fails a reaction ahead of its cause if `react` was not used | A7 | 4 | Built, no lint |
| 8 | More faces | `burst` with per-mood steps, `flutter`, moods `side_eye`, `squint`, `one_open`, `one_open_r`, marks for vein, drops and ring. Author 3 faces per focus shot | A6 | 4 | Built |
| 9 | Dip and pop | Overlay pose `dip`: 121 rig px down in 5 frames, hold 3, up to about 105 past rest in 3, hold 4, back in 4, feet planted. `jump` is the version that leaves the floor. Once or twice a film, on the biggest word, never two within 3 s for one person. Check the head clears the caption | A5 | 4 | Built |
| 10 | Settle after arrival | On arm sweeps of 8 frames or more: past the end by 7-12% of the travel in the curve, back over 4-6 frames. Heads and bodies stay at 0 | A3 | 3 | Built |
| 11 | Hit lift and hit count | `ACT.hitLift` in % HD times strength: 0, -1.5, -4, -5, -4, -2.5, -0.5, +1, +2, +2, +1, 0. About 30% of hits stay pure squash. Land on gesture arrivals or stressed words | A5 | 3 | Built |
| 12 | Silhouette passes | Re-pose mirrored poses so hands differ by 60 px or more in y. Carry a box at one hip or at shoulder height, never covering both arms | A8 | 3 | Partly. `carry` and others remain |
| 13 | Two-shot staging | Head centres 1.2-1.6 head widths apart, overlap allowed, bodies turned to each other with `facing`. Check text clearance on every shot, since closer figures crowd the caption | A7 | 3 | Author. Not done in the Starter |
| 14 | Contact answers | Dust (6-10 puffs, 28 frames), pebbles (8-12 dots, 16 frames), an impact star and a 3 px hop of the nearest prop over 3 frames, all with velocities from `random(seed + kind)`. Cue on hop, recoil and knock contact | A10 | 3 | Partly: `fx` star and dust |
| 15 | A word-keyed room event | `gustAt(frame, [[at, hold, power]])` beside `flickerAt`: 1 frame in, 8-9 held, 2 out. A flame drops its idle lean, then leans about 0.7 rad and shrinks 25% with the gust. Drive steam and curtain sway from the same gust. The rig stays the same rig | A10 | 3 | Not done |
| 16 | Dark-rig limbs | A 3 px lighter edge on limbs from the rig's ink, and the last 20% of the forearm in the shirt-side colour. The room stays dark, only the outline reads | A8 | 2 | Partly: edge only |
| 17 | Named nods that rotate | `nod` of 0.6 or more: about 52 rig px down over 6 frames, a hold, back up by 20, rotating | A5 | 2 | Built |
| 18 | Head tilt habit | A resting tilt of 3-6 degrees per person, and tilt acts of 8-12 degrees | A5 | 2 | Built |
| 19 | Tasks with progress | A progress value `floor((frame - key) / loop)` that drives a prop (notes left, food level, a swept pile). Run loop phase from the film's clock so dissolves do not restart it | A9, A10 | 2 | Not done |
| 20 | One small mover per character | Hem and hair on a spring (row 35), a carried lamp (row 39), or a scripted finger tap | A9 | 2 | Partly: spring and finger taps built, no strap or strand |
| 21 | Anticipation for launches only | `antic` on an act, for standing, jumping or a pop: at most 55% of the action, 3-8 frames before. Off by default | A4 | 2 | Built |
| 22 | Body sweeps | One long reposition of 13-29 frames roughly every 30 s, with a body curve. Length `clamp(round(3.3 x sqrt(travel % HD)), 3, 30)` | A4 | 1 | Author: an act with `snap` of 15 or more |
| 23 | Blink cleanup and aimed eyes | No forced blink within 8 frames of the last, except a double at 6. Saccades biased to the look target. Eye jumps land across a blink about two times in three | A11 | 2 | Built |
| 24 | Speech holds | Vowels about 1.8 times a consonant's share, the stressed vowel held 3-6 frames, consonants as 1-frame transitions, a 1-2 frame line at word boundaries from `words.json` | A11 | 2 | Partly: vowel weight only |
| 25 | A real walk | `world/walk.ts`, wired through `Scene.tsx` and `people.ts` | A12 | 3 | Built. Stops at each mark |
| 26 | Trapezoid body curve | A flat-cruise curve for non-hand channels at snap 6 or more. The evidence for it was not like for like, so test on one shot first | A4 | 1 | Later |
| 27 | Whip turns | A `look` with `whip: true` for a turn of 0.8 or more: 2 frames with no face, the head jumps, a blink opens on the new drawing, +4% head for 2 frames | A6, A4 | 2 | Later |
| 28 | Lasting contact marks | A `mark` decal in `shot.build`, visible and growing from its contact frame | A10 | 2 | Later, for a 9 |
| 29 | Flying secondaries | A loose prop on a ballistic arc of about 33 frames, drawn separately. Use something the story already has | A10 | 1 | Later |
| 30 | Hand budget | A palm and real fingers on every hand. A hand gripping a tool shows only the fingers closed over it | A8 | 2 | Built, the creator's decision |
| 31 | Shadow performs the verb | A shape-true shadow updated per frame that does the verb too | A1, for a 10 | 2 | Later |
| 32 | A foot catches the weight | One step or pivot on a big whole-body verb | A2, for a 10 | 2 | Later |
| 33 | Curved hand paths | `arcDelay` in `world/acting.ts` | A3 | 5 | Built |
| 34 | Moving holds | `ACT.creep` | A9 | 5 | Built |
| 35 | Cloth and hair spring, wind | `trailX`, `setWind` | A9 | 4 | Built |
| 36 | Knees that bend, hem that follows the hips | Leg length from the standing pose. `HEM_FOLLOW` 0.55 | A2 | 4 | Built |
| 37 | Hits taken by the chest | `ACT.hitShoulder`, `ACT.hitHip` | A2, A5 | 3 | Built |
| 38 | Fear in the body | Mood-driven breath, hand tremble | A9 | 3 | Built |
| 39 | Pendulum on a carried lamp | `lampSwing` | A9, A10 | 3 | Built |
| 40 | Wrist trails the forearm | `velL`, `velR` | A3 | 2 | Built |
| 41 | Leaves and grass in the wind | `aSway` and `leafWind` on a set | Picture row 16 | 3 | Built |

**The three fixes the last judge said are worth most.** Give sweeps 8-14 frames that read as such, with a settle, and make a wave really wag. Add a torso curve and more leaning moments, with preparation on a recoil. Stage two-shots closer and keep limbs readable in night rigs.

