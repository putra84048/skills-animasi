# Engine API — reference tables

Open this with `muse.read` when you need exact fx defaults, prop `userData` conventions, or camera framing percentages. The main engine_api.md keeps the condensed rules and pointers.

## S.fx kinds and defaults (§8)

Common options for every kind are listed in engine_api.md §8 (`at`, `area`, `count`, `size`, `color`, `seed`, `intensity`, `wind`, `t0`/`t1`, `t`, `times`/`every`, `sfx: false`).

| kind | options (defaults) |
|---|---|
| `dust` | motes drifting in light: `at, area, count 70, size .016, color, wind` |
| `rain` / `snow` | `at` (ground centre), `area [10,7,10]`, `count 700` / `380`, `speed`, `wind`, `splashes` |
| `leaves` / `petals` | tumbling, settling: `at, area [6,4,6], count 40, size .11, palette` ('autumn', 'green', 'petals') |
| `confetti` | a burst at `t` (with `dir`, `speed`) or falling (`area`); automatic `pop` |
| `smoke` / `steam` | `at, color 'grey' / 'white' / 'black', rate 7, life 2.8, size .3, grow, rise`; steam: `count 3, height .35` |
| `fire` / `campfire` / `embers` | `at, size .5, count 7, light, t0` (ignite) `t1` (die); campfire adds logs, stones, smoke |
| `sparks` | a burst of streaks at `t`: `count 26, dir, spread 75, speed 4, gravity, life .6` |
| `explosion` | flash light + fireball + debris + smoke ring at `t`: `size 1`; automatic `impact` |
| `splash` | water jet + drops + rings at `t` (`at` = the surface point); automatic `splash` |
| `bubbles` | `at, area [.8,1.6,.8], count 18, rise .45, size .045` |
| `sparkle` (= `glint`) | 4-point star glints for 10 frames: `at` or `on: object`, `t` or `times`, `count 1, size .16, sfx: true` (a ding) |
| `stars` | twinkling stars: `count 420, radius 120` |
| `lightCone` (= `bulb`, `cone`) | a hanging bulb + visible cone + floor pool + a real spot light: `at` (bulb), `length`, `radius`, `color`, `swing` (deg), `period 2.7`, `dust`, `shade`, `shadows: false`, `light: false` |
| `godrays` | window shafts: `at` (window centre), `size [w, h]`, `dir`, `length 5`, `count 4`, `dust` |
| `glow` | a halo on a light source: `at` or `on`, `size .5, color, flicker, pulse, streak` |
| `water` (= `sea`, `ocean`) | stylised water with waves and foam: `at, size [40,40], waves .06, color, shallow, foam` |
| `underwater` (= `caustics`) | caustics + motes + bubbles + rays + blue fog: `at, area [12,12], depth 6` |
| `clouds` | puffy drifting cloud groups: `at, area [140,12,50], count 7, size 7, speed .5`, `tone`: 'day' / 'dusk' / 'night' / 'storm' / 'pink' |
| `fog` (= `mist`) | low ground mist layers: `at, size 16, height .7, layers 6, color, opacity .5` |
| `lightning` | bolt + sky flash at `t` (`times` / `every`): `at` (strike point), `height 14`, `flash`; thunder `impact` 0.35 s later |
| `tornado`, `lava` | `at, height 6, radius 2, speed` / `at, size [6,6]` |
| `trail` (= `ghost`, `smear`) | copies along a moving object's path: `of` (an object or an actor) or `path(t)`, `t0, t1`, `style` 'ghost' / 'glow', `copies 3, gap 1.5` (frames), `minSpeed` |
| `speedLines` | streaks past a fast / falling thing: `of` or `at, dir [0,-1,0], count 28, radius [.45,1.3], speed 16` |
| `xrayScan` (= `xray`, `scan`) | a cyan line sweeps down in 10 frames at `t`; above it `of` turns into a translucent x-ray body and `inside` (your organs, a skeleton, a signal cord) appears; `back: t` sweeps it back. `dur`, `dir` 'down' / 'up', `xColor, xOpacity .6, rimColor, color, glowColor, thickness` |

## S.info kinds (§8)

`sign, poster, notice, document, screen, led, scoreboard, board, tag, price, mapTable, globe, satellite, bars, digits, grid, calendar, clock, gauge, thermometer, timer, speech, thought, checklist, newspaper, book, magnifier, label3d` — options per kind: catalog.md.

## Prop `userData` conventions you can read (§6)

- `top` (stand things on it), `seat` (sit on it), `grip` (`{ at, rot }` where a
  hand holds it), `footprint` / `solid` (the layout check), `screen` (a canvas texture: redraw it), `light` (its real
  light), `door` / `doors` / `lid` / `hands` / `pivot` / `wheels` (parts to animate in a tick), `setLit(on)`, `fireAt`
  / `lavaAt` / `exhaustAt` / `muzzleAt` (where an fx goes).

## Camera framings (§9)

Framings (`frame`): the head's size is measured against the frame WIDTH in 9:16, and the head centre always lands above
the caption band:

| frame | ecu | cu | mcu | ms | mws | ws | ews | aerial |
|---|---|---|---|---|---|---|---|---|
| head width / frame width | 128 % | 57 % | 40 % | 27 % | 19 % | 11 % | 4 % | 1.7 % |
| head centre (from the top) | 44 % | 40 % | 36 % | 32 % | 33 % | 40 % | 46 % | 50 % |
| default height angle | 6° | 6° | 6° | 6° | 6° | 6° | 18° | 70° |

- An object subject (`on: prop`): the frame width = 0.45 / 0.85 / 1.2 / 1.7 / 2.4 / 4.2 / 11 / 26 x the object's size for
  ecu ... aerial, centred at 45 %. A point subject (`on: [x, y, z]`): a 0.6 m object at that point. A number
  (`frame: 3.4`): the frame is that many metres tall at the subject (actors' heads at 38 %, objects centred).

## Camera kinds (§9, full table)

| kind | what (defaults) |
|---|---|
| `creep` | the default: framing `frame` ('ms'), creeping in ~6 %/s after a 0.4 s ease-in |
| `static` | no creep, no follow (a deliberate still: ≤ 2 per short, each < 1 s) |
| `push` | log-zoom from `from` ('ms') to `to` ('cu'), `at` (S.t0), `dur` (to shot end), `ease` ('inOutSine') |
| `move` | like push (to 'ws' by default), with creep on top: a reframe in any direction |
| `reveal` (= `pull`) | pull-out: `from` → `to` ('ws'), `at`, `dur 1.6`, ease-in for a few frames then a long settle, slight tilt up (`tilt`) |
| `pan` | re-aim from `on` to `toward` (actor / object / point) in 18 frames cubic-out at `at` (S.t0 + 0.4), `frame2` |
| `orbit` | `deg 30` around the subject over `dur` (the shot) from `at`, ease inOutSine |
| `crane` | rise from `height` to `height2` (40) over `dur`, `frame2` |
| `track` | alongside a walker, re-solved every frame: absolute `yaw` 90 (camera on +x: for a walker moving along z; `yaw: 0` for one moving along x) |
| `follow` | keep a moving thing in frame, look-at lagging `lag .12` s (`mix .85`) |
| `keys` | `keys: [{ t, p: [x,y,z], l: [x,y,z], fov, roll }]` (absolute times), `ease 'inOutCubic'`, `focus` |
| `fly` | `path: [[x,y,z], ...]` (camera), `look: [[x,y,z], ...]` (or one point), `from` / `to` (times: the shot), `ease 'inOutSine'`, `fov`, `focus` (fly-throughs, aerial sweeps) |

## Transitions (§3, full table)

| trans | frames | what it does | use it for |
|---|---|---|---|
| `dissolve` | 6 | cross-dissolve | every new sentence (the default) |
| `match` | 7 | a dissolve; YOU line the shapes up | round→round, face→face: same screen spot/size (render middle frame to compare) |
| `zoom` | 9 | A rushes past the lens, B lands from slightly big (+ automatic whoosh) | end of a fly-through, a dive into something, the zoom-through an eye |
| `whip` (= `whip-left`), `whip-right/up/down` | 12 | both slide with smear (+whoosh); `whip`: picture left (camera pans right) | next subject in SAME set, never across places |
| `push` | 10 | new shot slides down from the top, pushing the old one out | rare: a stacked list, a lift going down |
| `flash` | 4 | hard switch under a white flash | lightning, a camera flash, a shock |
| `black` | 16 | dip through black | a time skip (night falls), the one slow pause |
| `cut` | 0 | hard cut | only the five allowed cuts (storyboard.md §5) |
