<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# Script → video engine

A voiceover goes in; a 1080x1920 short comes out. It has flat 2D cutout characters in a stylised 3D Blender (EEVEE) world, a camera that never stops, 4–8 frame dissolves and one-word Arial Black captions.
Everything for one video is described in **`videos/<slug>/plan.json`**. The engine builds each take in Blender from that plan. No shot is hand-keyed.

Run everything from the kit root with `PY=.venv/bin/python` (made by `./setup.sh`) as `$PY -I …`. Blender 5.2.3 LTS is called as `blender` (or `$BLENDER`), ffmpeg 9.0.2 and whisper.cpp `whisper-cli` are on PATH.

## Face styles: round (default), pebble or seeded
Round faces are the default; a plan with no `face_style` builds round faces. Set one style for the whole plan with `"face_style": "pebble"` or `"seeded"`; one character can differ: `"cast": {"boss": {"look": "boss", "face_style": "round"}}`. To revert, delete the line (or set `"round"`).

### Pebble faces (`engine/pebble/`)
**Add to the plan:** `"face_style": "pebble"` (or per cast entry). Per character: `"cast": {"dentist": {"look": "dentist", "pebble": {"hair": "brown", "hat": "bowler", "seed": 0.3}}}` (hair `brown grey black ginger`, a hex, or null; hat null or `bowler`; seed shapes the pebble; `"nose": false`; `"turn"` sets the resting turn). Plan-level `"pebble": {…}` sets defaults for every entry. `"facing": "left"/"right"` rests the head at turn -0.35/+0.35.
Faces: every preset and `"eyes/brows/mouth"` string works (mapped onto the pebble parts). Extra presets: `furious wink sceptical panic evil glare beam giggle aghast fret`. Strings may set each eye and brow: `"open,happy/-8:0.55,14:-0.1/smirk"`, `"half:8"` (lid tilt in degrees). Beat keys: `turn` (-1..1), `gaze` (`left right up down center up_left ...` or `[x, y]`), `tilt` (degrees), `blush` (0..1), `brows` / `brow_l` / `brow_r` (`[angle, lift]` or a name), `eye_l` / `eye_r`, `wink` (`"l"`/`"r"`, `wink_dur`), `bags` (0..1), `back` (true = the whole character turns away: back of the head, and the body too: clothes show their back side, arms go behind the torso, feet fold under, a `walk` becomes a walk-away; see `engine/pebble/body.py`. Torso decor factories in `actors.py` carry a `.back` builder; a look without one gets an automatic back: body colour, collar band, the belt round. A `back` on the same beat as a `turn` swaps at the turn's midpoint). Shapes snap; turn, gaze, brows, tilt and blush ease over 3–8 frames. Portraits stay round. Looks' hair callbacks are replaced by the hair cap; hats, beards, glasses stay as drawn (they don't slide with turn).

### Seeded faces (`engine/seeded/`, optional)
Generated, castable heads, drawn in headless Chrome. **Add:** `"face_style": "seeded"`. Main characters need a brief and a chosen seed; crowd and extra characters get random faces automatically:
```json
"face_style": "seeded",
"cast": {"boss": {"look": "boss", "brief": ["old", "pompous", "dumb"], "seed": 2009}}
```
Traits: young, middle, old, good, bad, pompous, smart, dumb, macho, thin. A cast entry may also carry `"identity": {…}`, which sets any generator field directly, and adds these options: `front` (`big` buck teeth, `gap` two front teeth missing, `rotten`; use with `"teeth": "none"`; `gap` and `rotten` only show on open mouths), `soot` (true: soft smudges and ash on normal skin, never a dark face), `hat` (`peaked` service cap, `helmet`, `head_mirror`), `stache_k` (below 1 = small moustache). The same person in a second state is a second cast entry with the same `brief` and `seed`, plus `"role": "<original id>"`. To pick a seed, run this and choose from the sheet (`heads/sheets/<role>.png`):
```sh
$PY -I engine/seeded_heads.py sheet videos/<slug>/plan.json --role boss
```
Head images are drawn automatically before `run.py stills/render/all` (or by hand: `$PY -I engine/seeded_heads.py videos/<slug>/plan.json`) and cached in `videos/<slug>/heads/`. Only the expressions a plan uses are drawn; `director.py board` does the same. A missing head stops the build by name.

Plan options for seeded characters: `"gaze"` on a beat or a take's actor (`camera`, `forward`, `back`, `up`, `down`); `"facing": "left"` or `"flip": true` on a cast entry or a take's actor (heads are three-quarter and face right by default; never animate turns); `"face": "manic"` for big moments only (one or two per short), plus `"sad"` and `"warm"`. Faces, mouth flaps, blinks, cigars, sipping and portraits all work. Hats (`hardhat`, `beanie`, `tricorn`, `bandana`, `sailor_cap`) are refitted. Looks with glasses, an eyepatch or earrings stop the build with a clear message: add `"drop_head_props": true` to that cast entry to leave them off, or keep that character round. Bodies and hats come from the look, hair and beards from the generator.

### Lit cards
`"char_light": "lit"` (any face style) shades each card like a rounded object in the scene's real light, with the key colour, a coloured shadow side, a bounce rim, and cast shadows from other things. Ink and painted shines stay flat. Tuning: `"char_light": {"mode": "lit", "floor": 0.72, "rim": "#ffbe80", "gain": ...}` (see `engine/charlight.py`). Interiors without a sun: set `gain`. Revert: delete the line.

## Frame format: 9:16 (default) or 16:9
Shorts are 1080x1920. **For a landscape video add:** `"format": "16:9"` (1920x1080). Camera `size` still means frame *height*, so a 16:9 MS shows the same subject height with more room either side (the camera sits ~1.78x farther back for the same size: re-board, don't reuse 9:16 camera keys). Captions, the R15 caption band (16:9: 64–80 % of height, middle 28–72 % of width), the look metrics (1080x608 in 16:9) and the board pages (3 columns) follow it.
**Grades:** `"look_grade": {"preset": "night"|"sunrise"|"day", "bloom": [0.75, 0.6], "to": {"preset": "sunrise", "keys": [[t, 0], [t2, 1]]}}` on the plan or a take (take wins) grades without a sky item; night and sunrise grade interiors too (`look.GRADES`).

## Pipeline
1. **VO + word timings.** Put `vo.mp3` (or `.wav`) in `videos/<slug>/`, convert to 16 kHz mono and transcribe it with whisper-cli:
   ```sh
   ffmpeg -i videos/<slug>/vo.mp3 -ar 16000 -ac 1 videos/<slug>/vo16k.wav
   whisper-cli -m <ggml-large-v3-turbo model> -ojf -of videos/<slug>/words videos/<slug>/vo16k.wav
   ```
   That gives `words.json`. Also add `transcript.txt` (the script text) for correct caption casing and punctuation. Voice IDs per role live in `voices.json` at the kit root.
2. **Director pass (Claude + user gate). Read [`DIRECTOR_RULES.md`](DIRECTOR_RULES.md).** Write `beats.json`, `world.json` and `board_plan.json`, then run `$PY -I engine/director.py videos/<slug> board`. That renders real engine stills with automatic checks into `board/storyboard_pN.jpg` plus `board/world_map.png`. Show these to the user and apply their panel notes (`board --panels 3,7`). After approval, `director.py videos/<slug> promote` writes `plan.json`.
   Other director commands: `words` (numbered word timings for beats.json), `map` (world map only).
2b. **Plan (Claude).** Read the word timings and refine `plan.json`; the schema is in [`plan_schema.md`](plan_schema.md). Rules of thumb:
   - cut a take about every 4 s on phrase boundaries, and give each take 2–3 camera moves;
   - add a beat (action or face change) about every 1.5 s;
   - character lines use `"say": [t0, t1]` for mouth flaps;
   - use set presets for recurring locations.
3. **Preview stills** (about 3 s per take): renders 30% stills at each camera key and writes a contact sheet to `renders/sheet.jpg`.
   ```sh
   $PY -I engine/run.py videos/<slug>/plan.json stills [--takes T03,T04] [--at beats|mid|11.2,12.0]
   ```
3b. **Scan gate (automatic).** `$PY -I engine/director.py videos/<slug> scan [--step 0.25] [--takes T04,T06]` checks every 0.25 s through every take without rendering (about 20 s per short). It reports the camera inside geometry, hidden heads or subjects, a wave blocking the view, ships buried in waves and dress pop-ins, in `renders/scan/scan.txt`. Fix these before the previs. After a fix, re-check only the touched takes with `--takes`.
3c. **Look check (automatic, STYLE_BIBLE 5).** `$PY -I engine/director.py videos/<slug> look [--panels 3,7]` renders the board panels at final quality (100%, 16 spp, real grade) into `board/renders/final/`, measures them with `engine/look_metrics.py` and writes PASS/FAIL against the richness targets to `board/look_checks.txt` (about 2 min per short). Run it before the storyboard gate on every new set.
4. **Greybox previs** (Workbench, fast; frames in `renders/previs/`):
   ```sh
   $PY -I engine/run.py videos/<slug>/plan.json all --previs --pct 50 --out out/<slug>_previs.mp4
   ```
5. **Animatic:** every frame at 30% (about 0.3 s per frame), then assembled with audio and captions.
   ```sh
   $PY -I engine/run.py videos/<slug>/plan.json all --pct 30 --out out/<slug>_animatic.mp4
   ```
6. **Final:** 100% with the locked preset (STYLE_BIBLE 9: 8 samples, haze 16 without haze shadows, reflections at resolution 4; the defaults of `build.py` / `run.py`). About 1 s per frame on an M1 Pro (a 68 s short ≈ 2,060 frames ≈ 33 min).
   ```sh
   $PY -I engine/run.py videos/<slug>/plan.json all --pct 100 --out out/<slug>_v1.mp4
   ```
   `render` and `edit` run the two halves of `all` separately (`render [--takes ..] [--pct 30] [--step 2] [--samples 8]`, `edit [--pct 30] [--out out/x.mp4]`). `edit --clips <folder>` assembles from per-take mp4 clips named `<take>_f<first frame>.mp4` instead of PNG frames.

Outputs:
- frames: `videos/<slug>/renders/<p30|final|previs>/<take>/####.png`, named by absolute frame, `round(t*30)`. Each take renders `pad_frames` extra at both ends for the dissolves.
- stills: `renders/stills/`
- logs: `renders/logs/`
- assembly instructions: `edit_<quality>.json`, consumed by `edit/assemble.py`
- the mp4: `out/`

## Modules
| file | role |
|---|---|
| `core.py` | `Ctx`: take times, absolute frames, storm level, anchor registry, actor registry. Also defines the world conventions (metres, Z up, sea z=0, az 0 = camera at −Y). |
| `camera.py` | **Auto-framing.** Each key is subject + size (EWS…ECU) + screen position + az/el + lens. Paths: `orbit` (push/pull/orbit/arc/crane around a moving subject), `linear` (fly-through), `pan` (whip/pan from a fixed spot, with a zoom so the new subject fills the frame). Always-on drift and impact shakes. Cards copy the camera's rotation, so the solver iterates each frame with the camera already aimed. |
| `actors.py` | Cast looks (original designs, listed in `plan_schema.md`) and the action vocabulary on `kit/cutout.py`: idle/blinks, talk/yell mouth flaps from VO words, point, grab (auto-aimed at the target's collar), pour (also over the side into the sea), hold/present props, walk/run, tied (also to a post), laugh, cheer, shock, blow, wheel, shrug, swing (also a true pendulum from a yard with rail-clearance check). |
| `poses.py` | Held body poses: sit, crouch, kneel, bend, stance, hand on hip, two-handed hold. Only runs for beats that ask for one; beat format is in `plan_schema.md`. |
| `props.py` | Hand props as 2D ink drawings: jug, hook, cannonball, rope coil, spyglass, spoon, bottle, cigar, coffee, wineglass, blueprint, mug, letter and more (`props.KINDS`). `rubber_duck` and `pillow` build their own stand-ins, or load `assets/models/<slot>.glb` when present (slots in `assets/models/MODELS.md`). Also `pour_stream`, `throw`, `tilt`. |
| `fx.py` | 2D FX cards: splash, sparkles, sweat, steam, motion_lines, impact (+ word), bolt, anger, exclaim, rope_tie, water_ripples. 3D inked ropes: `rope_curve`, `rope_between`, `tie_to`. |
| `fx_damage.py` | Damage FX for a machine in trouble: `smoke_trail` (puffs pouring from emitters on a moving object) and `steel_shockwave` (drawn ripple rings across a flat deck). Call after the moving thing is keyed. |
| `sets/` | Set library, per [`sets/CONTRACT.md`](sets/CONTRACT.md): `basic`, `world`, `sky`, `sea` (Ocean modifier, calm→storm, flat zones), `ship` (merchant/pirate, anchors, roll/bob/lift/ride, `spin_wheel`), `giant_wave` (rise/curl shape keys, splash), `capsize`, `canoe` (sunny lake, canoe, dock, cabin), `plane` (1940s twin-engine bomber), `fire` (fireball, flame wall, smoke, smoulder), `city` (stylised sunny city). Each module has a test in `tests/`. |
| `charlight.py` | Lit character cards (`char_light`). |
| `checks.py` | Storyboard and scan checks (visible, lands, screen order, rule checks marked [auto] in DIRECTOR_RULES). |
| `dress.py` | R0 (e) set dressing: `dress` keys show/hide/swap props or characters only while they are off screen; the pop-in check runs in the build log, the board and the scan. |
| `rhythm.py` | Camera rhythm check [auto] (R0 h) on a rendered mp4 via optical flow: moves per minute <= 24, median hold >= 1.1 s, holds under 1 s <= 10 per minute. `$PY -I engine/rhythm.py out/<slug>_previs.mp4` |
| `look_metrics.py` | Richness metrics for `director.py look` (STYLE_BIBLE 5 targets). |
| `director.py` | Director stage: words, map, board, promote, scan, look. |
| `build.py` | Blender entry. Builds one take (sets → actors → beats → idle fill → FX → camera solve) and renders frames or stills. |
| `run.py` | Orchestrator: stills plus contact sheet, render, edit (writes `edit_*.json` and runs `edit/assemble.py`, which handles dissolves, captions, loudness and optional SFX cues). |

## Adding things
- **New set:** write `sets/<name>.py` with `build(ctx, **params)` and register anchors with `ctx.anchor('<name>.<thing>', loc, size, parent=…)`. Put the test in `tests/`. Plans then use `{"use": "<name>", …}`.
- **New character look:** add an entry to `actors.look_spec`; it's a `Cutout` spec whose part callbacks draw hats, hair and clothes. For drawn characters, swap the callbacks (and the head/torso fills) for PNG-textured planes. The rig, face-swap and action API stay as they are.
- **New action:** add a branch to `actors.act()`. Arms are keyed in card space: `A.key_arm(side, angle_deg, t, reach, bend)` with 0° = out to that side and 90° = up.
- **New camera move:** add a shorthand to `camera.expand_move()`. It expands to keys, and keys never hold coordinates.

## Audio
- Add `"sfx": [{"t", "file", "gain_db"}]` to the plan. `assemble.py` mixes the cues under the VO before loudnorm (-14 LUFS, -2 dBTP).
- SFX files come from your own sound library; `file` paths are relative to `videos/<slug>/`.

## Limits
- Ships don't sail; they bob and roll in place, and the sea scrolls.
- Rain falls along the camera's down axis.
- Ships ride waves with `"ride": true` (lift and pitch follow the wave surface with lag; the deck never goes under). `lift` keys work when `ride` is absent. Don't give a ship that the wave should crash onto `ride`. Giant waves default to 400 m wide with tapered ends; narrower than 4× the height reads as a box, so `director.py` warns.
- The pour stream foreshortens from steep top-down views.
- Very low storm cameras can catch a pale near-field wave lip.

## Physical actions — `tests/test_physical.py`
- **Pour into the sea** (`pour` + `"into": "sea"`): the cook reaches the OPEN jug out past the rail (`ship.pour_clear_x` makes
  the stream clear the hull at every height) and the stream falls STRAIGHT DOWN to `<actor>.pour_tip`, offset only by the
  wind `drift` (default `[0, -0.7]` ship-local m, i.e. blown aft by a head wind). Stand points: `pour_bow_*` (windward,
  forward) and `pour_*` (midships). Framing: the hand ends ~0.9 m outboard, so frame pours with
  `"subject": ["cook", "cook.spout"]` (or include `cook.pour_tip`) rather than a plain MS on the cook. The cook is short,
  so from low outboard cameras only the head and arm show above the bulwark.
- **Rope swing** (`swing` + `pivot`): the swinger is keyed in world space for the whole take (riding its start anchor
  before, the landing anchor after), so don't give it `walk`/`run` beats in the same take. In storms the boarder may
  "haul up" the rope mid-swing (cartoon licence) to clear rails; read the `[swing]` line in the build log. The rope
  attaches to the hand empty, so it follows the card at render time (a few cm off the computed grip).
- **Tied** (`tied` + `to`): the loops are static in ship space; the character's idle rock moves inside them slightly.
  Without `to`, torso bands are drawn.
- **Grappling line** (`throw` + `rope_from`): sag is computed from the launch point at t0 (if the thrower moves, the
  rope end still follows, only the sag amount is from t0). A 2-point path is a straight flight unless `arc` is set.
- 3D ropes = flat rope colour + inverted-hull ink (`fx.rope_curve`). Ropes that follow moving things are Geometry
  Nodes (Object Info per point), not Hook modifiers: Hook modifiers on curves parented to camera-facing cards misbehave.
