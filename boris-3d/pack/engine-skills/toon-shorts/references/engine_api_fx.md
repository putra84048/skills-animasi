# Engine API — Effects (`S.fx`) detail

Detail for `engine_api.md` §8. Open with `muse.read` when choosing an effect kind or its options.
Common options for every kind live in the main file (§8): `at`, `area`, `count`, `size`, `color`, `seed`, `intensity`, `wind`, `t0`/`t1`, `t`, `times`/`every`, `sfx: false`.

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
