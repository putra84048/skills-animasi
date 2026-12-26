# Animation tools — existing check and tools worth building

Detail file for `references/animation.md`. Open with `muse.read` when deciding what a tool may decide vs what a judge must see, or when building a checker.

## Tools

**Only `check-motion` measures any of these rows, and only from the acting tracks.** It reports quiet runs, hand arcs, pops, torso lean and hip movement. Its quiet run is not the Quiet run defined above: it counts frames where no hand, hip or head moves 0.4% HD, and ignores faces and blinks. Its pop is a hand moving over 25% HD in one frame. Use it to find places to look, and do not score A9 from it. Everything else is judged by stepping frames, using the recipes in `animation-judging.md`, and a report says so. The frame trackers used for the numbers on this page were one-off and do not ship. `check-text-clear`, `check-shots frames` and `check-smooth` exist and cover the gates and A7's spacing.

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
