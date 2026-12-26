# story.json for the Crackpot look

The second look: bean-bodied cartoon people with big lit heads and rubber-hose limbs, layered 2.5D sets with depth, a camera that never stops, one big word of caption at a time, no music. Same engine, same command (`node tools/make.mjs projects/<name>`) and same rules as `story-format.md` (times cue to spoken words, one shot per sentence, re-render only what changed). This file lists only what is different. The finished example is `examples/giant-ball/story.json`; copy its shape. The rules for writing and directing in this look are in `crackpot-rules.md`.

Turn the look on with `"look": "crackpot"` at the top, a `"set"` in every shot's `scene` and a `"look"` on every cast member.

## Top level
| Field | Meaning |
|---|---|
| `look` | `"crackpot"` |
| `music` | `"none"` (the look has no music bed); sound effects play at `sfxVolume` 0.35 |
| `words` | Optional: a word-timing file (`[{"w": "ball", "t0": 1.2, "t1": 1.5}, ...]`) for a voice with no pauses. Without it the engine times sentences from the pauses in the voice |
| `cast` | `{"engineer": {"look": "engineer", "size": 64}}`. `size` = head radius in px: 64 for the lead, 70 for a boss, 58 for extras, 46 for a back row |
| `lufs` | Loudness target, default -14 (true peak is kept under -2 dB) |

## Cast looks
`engineer` (hard hat, hi-vis), `boss` (pinstripe suit, cigar, grey puffs), `rival` (purple suit), `diner1`-`diner4`, `hero`, `scientist`, `worker`, `chef`, `kid`, `official`.
Change one in a shot or in `cast`: `"hat": "bowler" | "tophat" | "helmet" | "chef" | null`, `"hair"`, `"body": "#hex"` (torso colour), `"outfit": {"kind": "suit" | "hivis" | "dress" | "open" | "coat" | "tee", "tie": "#hex", "stripes": "#hex", ...}`.

## Actors in a shot
`{"id": "boss", "x": 1500, "y": 1440, "dir": -1, "face": "smug", "pose": "crossed", "hold": {"kind": "glass"}, "acts": [...]}`
- `x` across the set; `y` only to stand someone further back (a smaller `y` = further away) or in a boat.
- `dir`: 1 faces right, -1 faces left. `face` as a word is the expression; `face` as 1 or -1 is the facing.
- `hold`: `glass`, `cup`, `phone`, `sign` (`{"kind": "sign", "text": "..."}`).
- `ride`: the id of a `canoe` prop; the character tips with it.
- `tiltBody`: keyed degrees, the whole body leans from the feet (e.g. leaning right against a canoe tipping left: `[["lean", 0], ["right", 24], ["settles", 0]]`).

**acts** (each has `at`, a spoken word or seconds): `pose`, `face` (expression), `gaze` (`center camera left right up down up_left up_right down_left down_right`), `turn` (-1 to 1, head turns away), `tilt`, `blush` (0-1), `brows`, `dir`, `to` (slide or walk to an x, with `dur`, `"walk": false` to slide), `say` (a talking window: `["Enjoy", "view+0.3"]`, add `"shout"` as a third item to shout).

**Poses:** stand, point, wave, cheer, shock, proud, shrug, hold2, crossed, fist, toast, smoke, sip, think, facepalm, sit, sit-rest, kneel, lift, grab, hold, lean, brace, slide, run, tiptoe, arms-up, angry, laugh, slump.

**Faces:** calm, smug, angry, yell, shock, happy, laugh, worried, neutral, closed, blow, scared, determined, oh, puffed, sip, proud, furious, wink, sceptical, panic, evil, glare, beam, giggle, aghast, fret, scream.

## Sets: `scene`
`{"set": "atrium", "mode": "day" | "dusk" | "night" | "storm"}`. Every set has far layers (sky, city) that move slower than the floor, haze and softness on the far layers, and dark foreground pieces at the frame corners in wide shots (`"fg": false` to drop them, `"haze": false` or a number 0-0.4).
| Set | What's in it | Its own fields |
|---|---|---|
| `atrium` | The top floors of a tower: sky and city through tall windows, balcony rings, a teal floor, the boss's desk, plants and the giant ball hanging over a floor marker | `ball` (false to hide), `ballX`, `ballY`, `ballR`, `swing` (degrees), `lean`, `desk` (false), `deskX`, `plantX` |
| `skyline` | Two towers across a street: the hero tower (teal glass, stepped top) and the rival tower (violet with a glass dome) | `lean`, `rivalLean`, `heroX`, `rivalX`, `heroTop`, `rivalTop` (keyed: a tower can rise), `cutaway` (true opens the hero tower's top floors to show the ball inside), `ballSwing` |
| `street` | The foot of the tower: road sign, tree, lobby, lamp posts, bench | `signText`, `signSub`, `sign` (false), `signX`, `treeX` |
| `restaurant` | A sky restaurant under a violet glass dome: neon, SKY sign, bar with bottles, star floor, chandeliers | `chandeliers` (x list), `chandelierY`, `signY` (the SKY sign hangs in front of the chandeliers), `swing`, `tilt` (the whole room slides) |
| `lake` | Pines, a cabin, a dock, water. **Its floor is water**: people stand on it only in a canoe, or with `"shore": true` (a sand bank across the front with the water's edge at y 1440; people stand on the sand) | `shore` (true, or the bank's top y, 1300-1480) |

**Only these five sets exist.** For a story set somewhere else, use the closest one (a beach or riverbank → `lake` with `shore`; an office or lobby → `atrium`; a town → `street`; a cafe → `restaurant`), tell the user in one line which set stands in for which place, and never place people where the floor makes no sense.

Scene values that change during the shot are **keyed**: `"swing": [["start", 0], ["swinging", 30], ["ropes", -34], ["end", 0]]` eases between the keys (word cues or seconds). Weather: `"rain": 0-1`, `"flash": ["hits"]` (lightning on those words; never more than half white). Any set: `"tilt"` keyed in degrees leans the floor and everyone on it.

## Props
Kinds for this look: `table` (`cloth`, `glass`, `cup`, `ripple` keyed), `chandelier`, `ball` (`r`, `swing`, `label`, `dark`), `roadsign` (`text`, `sub`), `canoe` (`tip` keyed in degrees, `size`; always `"front": true`, and stand the rider 20 px below the canoe's `y`), `board` (an easel with a sketch: `lines`, `sketch: "dome"`), plus `text` from `story-format.md` for a number or name on screen. `size` scales any prop.

## Camera
The same `start` and `moves` as `story-format.md`. On top of that the Crackpot camera always drifts (slow sway and a gentle push-in), and fast moves get motion blur automatically. `"camera": {"drift": 0}` stops the drift for one shot. `shiftY` is written by `--fix` to lift a face out of the caption band; leave it alone.

**What the camera sees.** The frame is 1080 x 1920. A camera at `x`, `y` with `zoom` z shows the set from x − 540/z to x + 540/z across and y − 960/z to y + 960/z down. Keep the shot's main character at least 1.5 x their head `size` inside that, for the whole shot (the drift moves it about 16 px). A push to zoom 2 on one face shows only about 540 px of set, so neighbours get cut: that's fine. Three or four people read in a wide shot (zoom 0.7-1); one or two in a close one.

**Cues at the end of a shot.** With the tight voice a shot ends the moment its last word ends, so never cue anything on the last word plus seconds; use `end-0.3` or an earlier word.

## Joining shots
- A plain cut is the default. Start the new shot with a fast push (`"sfx": "whoosh"`) and it reads as a whip.
- `"join": "white"` on a shot: a quick white dip into it (place or time changes).
- `"join": "zoom"` on a shot: a punch-zoom through the cut (the old shot rushes in, the new one lands).
- Mix the three across a Short. Never the same join for every place change.
- **Cut inside a sentence**: `"cutAt": "his"` on a shot ends it on that spoken word, and the next shot is `{"say": [], "cont": true, ...}` carrying on the same sentence somewhere else.

## Captions
One word at a time, big, white with a black outline, fixed at 70 % of the frame height. Faces must stay out of the band from 64 % to 77 %: the check flags it and `--fix` raises the camera. Signs and boards should sit above it too.

## Sound effects
On top of the stickman set: `clang, bell, rattle, rumble, thunder, creak, gulp, clink, wind, rain, splash, crash`. All synthesised in code.
