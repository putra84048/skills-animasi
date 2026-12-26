# Engine API detail — Overlays, HUD, Info, FX, Grade (§9–§12)

Open with `muse.read` when adding labels/pills/counters/HUD, full-frame graphics/split screens, effects/freeze, or grade/flash/scope. Per-kind options: `catalog.md` §7–§8 and `references/detail/info-fx.md`.

## 9. Overlays: labels, pills, counters (2D, crisp, on top of the picture)

All take `at` (a number, or a word string: starts 2 frames before the word), `word`, `until`, and a place `pos: 'top' |
'bottom' | 'center' | [x, y]` (design px of a 1920 x 1080 frame) | an actor (above its head) | a thing | `[x, y, z]`, with
`dx`, `dy`. Without `at` / `word` an element is there from the cut. Exits are hard cuts unless the element fades.

```js
S.label('7:02 A.M. · HOME');                                      // top-left chapter / time label, fades in 4 f
S.label('TWENTY YEARS LATER', { style: 'later' });                // the quiet lower-left "later" caption
S.pill('MUM · CALLING', { word: 'rings', theme: 'danger' });      // statement capsule, 3-frame pop
S.options([{ text: 'STEAL IT BACK', word: 'steal', strike: 'tell' }, { text: 'TELL THE TRUTH', word: 'truth', chosen: 'truth' }], { pos: [1400, 420] });
S.stat('GUARDS', 50, { corner: 'bl', theme: 'danger', word: 'Lives' });
S.checklist([['CHESS', 'Lives'], ['PIANO', 'sixty'], ['12 LANGUAGES', 'four']]);
```

| overlay | call |
|---|---|
| statement pill | `S.pill(text, { theme, word, pos, row, h: 100, small, strike: word, chosen: word, until })`; themes: `fact` (gold, default), `danger`, `success`, `gadget`, `predict`, `neutral`, `chosen` (amber fill), `navy`, `amber`, `money`, `muted`; `row` stacks (pitch 1.35 h) |
| option list | `S.options([{ text, word, strike, chosen, theme, h }], { pos, h: 60 })` |
| chapter / time label | `S.label(text, { sub, corner: 'tl' | 'tr' | 'bl' | 'br', style: 'later', until, fade })` |
| lives counter | `S.counter('LIVES', { value: 64 | { from, to, preset } | [[time, v], ...], big, pos, prefix, suffix })` (bottom-right; a change dips 8 f, swaps, fades back 5 f; `big` = the centred count-up) |
| pro / con icon | `S.plusminus('+' | '-', { born: actor | [x, y], word, fly: word, corner, pop: false })` (= `S.icon`) |
| object tag | `S.tag('MUG · 60.0°C', { pos: thing | [x, y, z], dx, dy: -110, style: 'amber' | 'navy' | theme, word, line: false })` (a prediction tag: `'SOCKS · 99%'`) |
| stat box | `S.stat(label, value | { from, to, preset }, { corner, pos, theme, prefix, suffix, states: [[word, { theme, value, label }]] })` |
| countdown | `S.timer({ from: '31:47:59' | seconds, dir: -1, at, format: 'hms' | 'ms' | 'hm', prefix })` (top-right, ticks every 24 f) |
| countdown ring | `S.ring({ from: 48 })` (counts down one a second from the cut / `at`; `stop: 'hand'` holds it there) or `S.ring({ value: 48 })` (story time: held) or `{ value: [[S.t0, 48], ['seconds', 47]] }`; `max: 60`, `corner: 'tr'`, `warn: 5` (red from there), `big: true` (centred: "the ring big in frame", label 'SECONDS'). A dark disc, a blue arc shrinking with the value, the number in the middle, a pulse on every change. For a budget of seconds (a frozen minute, a bomb, a breath) |
| clock stamp | `S.clock('3:52 P.M.', { style: 'box' | 'mint' | 'pill' })` |
| elapsed tab | `S.elapsed('+1 YEAR', { at, x })` (a torn tab from the top bar) |
| checklist | `S.checklist(['CHESS', ['PIANO', 'piano'], ...])` (top-right, items pop on their words) |
| PSA bar | `S.warning(['A REAL BANK NEVER ASKS YOU TO MOVE MONEY.', 'HANG UP. CALL THE NUMBER ON YOUR CARD.'])` |
| typed text | `S.typed('LEO · 26', { pos, cap: 40, fam: 'sans' | 'mono' | 'hand', color, cursor, cps: 24, align, word })` |
| stamp | `S.stamp(...)` exists but is BANNED (SKILL.md "Banned in every style") |

**One element per corner** (they collide otherwise): top-left = the chapter label OR the `+` icon; top-right = the
checklist OR the countdown (timer / ring) OR the `-` icon; bottom-right = the lives counter OR the clock stamp;
bottom-left = the "later" caption OR a stat box. Pills go top-centre (default) or bottom-centre, never over a face
(check_layout `covered`). Overlays are kept inside the picture (a pill or tag pushed past a letterbox bar is moved back
in); `row` stacks pills DOWN from the top and UP from the bottom.

**One look per running device.** A counter the whole video keeps (the seconds left, the lives, the money) has ONE kind
for the whole video, decided in the storyboard's SHARED decisions and drawn by the HUD in models.js (§9.1) - never a
`S.timer` in one part, a `S.stat` in the next and a home-made ring in a third (video 01: the frozen-minute countdown
changed its look three times between crew parts).

**Counts start at their time.** `{ from, to, word }` STARTS counting on the word (preset `money` 20 f ease-out,
`counter` 37 f, `attempts` 73 f). To LAND on the spoken number, start it its length earlier:
`{ from: 0, to: 70, at: S.at('seventy', { which: 'e' }) - 20 / 24, preset: 'money' }`.

### 9.1 The persistent HUD (the whole video): models.js

```js
// models.js
import { THREE, UI } from './engine.js';
UI.hud([
  { kind: 'counter', label: 'LIVES', value: [[20, 63], ['four', 64]], from: 20, to: 26, near: 22 },
  { kind: 'icon', sign: '+', from: 15.92, to: 19.92 },
]);
```

Kinds: `counter` `{ label, value: n | [[time | word, v], ...] | t => v, corner: 'br', from, to }`, `label` `{ text, sub,
from, to, fade, corner }`, `icon` `{ sign, from, to }`, `checklist` `{ items: [[text, time | word], ...], from, to }`,
`timer` `{ start: '31:47:59', at, dir: -1, from, to }`, `ring` `{ start: 48, at (the time it shows start), stop, value:
[[time, v], ...] (instead of start), max: 60, corner, warn, from, to }`, `clock` `{ text, style, from, to }`. Words
resolve near `near` (default `from`). A shot with `hud: false` hides it. Scene files that need it import `'../models.js'`.

```js
// the frozen minute's ring: real time (one a second) where the action runs, a held value list where the narration thinks
// (ranges never overlap: one ring on screen)
UI.hud([
  { kind: 'ring', start: 48, at: 274.4, from: 274.4, to: 283.3 },                                       // 48, 47, 46 ...
  { kind: 'ring', value: [[283.3, 48], [285.6, 47], [299.6, 42], [301.0, 41]], from: 283.3, to: 305.7 }, // story time
  { kind: 'ring', start: 38, at: 340.9, stop: 376.9, from: 305.7, to: 380.6 },                           // the rescue, held at 1
]);
```

## 10. Full-frame graphics and screens: `S.info(kind, o)`

Three sorts (catalog.md §7 has every kind with its options):
- **boards** (a whole shot's picture, laid out in design px of 1920 x 1080, framed by a static camera unless the shot sets
  one): `number`, `terminal`, `chart`, `worldmap`, `citygrid`, `floorplan`, `building`, `network`, `diagram`, and the
  paper kinds without `pos` (`document`, `note`, `calendar`, `card`, `phone`, `sign`: on a desk / wall / dark backdrop);
- **in the set** (`pos: [x, y, z]`, `width` m, `rot` deg; a hand can hold them): `document`, `note`, `calendar`, `card`,
  `statbox`, `phone`, `sign`;
- **over the shot's picture**: `title`, `news`, `cctv` (+ `endcard`, its own picture).

```js
S.info('number', { value: { from: 0, to: 70, at: S.at('seventy', { which: 'e' }) - 20 / 24, preset: 'money' }, style: 'red', label: 'BEATS A MINUTE' });
S.info('chart', { type: 'bell', labels: [{ value: 100, text: 'MOST PEOPLE', word: 'hundred' }] });
S.info('terminal', { lines: ['NICE WORK, LEO.'] });
S.info('news', { style: 'red', headline: 'CALL-CENTRE GANG ARRESTED', sub: 'THREE HUNDRED REFUNDS', tab: 'BREAKING', word: 'news', tv: true });
S.title(['WHAT IF YOU COULD', 'PAUSE THE WORLD?'], { word: 'pause' });    // over the shot's place
S.endcard({ lines: ['WHAT WOULD YOU DO', 'WITH 60 SECONDS?'], cast: ['main', 'pip', 'nora'] });
```

- Board timing: elements take `at` / `word` like overlays; text fades in 4-5 f, lines draw on in 8-12 f, counters count.
- `S.tour(board, [{ at, x, y, h, ease }, ...])`: a camera tour over a board (x, y = design px of the board, h = how many
  px tall the view is): `const B = S.info('chart', {...}); S.tour(B, [{ at: S.t0, x: 960, y: 540, h: 1080 }, { at:
  S.at('rare'), x: 1500, y: 600, h: 500 }])`. A `number` board pushes in slowly by itself (`push: false` to stop it).
- `S.split(left, right, { at: .46, slide: { word, keep: 'right' | 'left', frames: 8 } })`: two panels with a torn divider,
  each `(S2) => { ...build a little scene...; return { kind: 'static', on, frame } }`. Stand the two panels' people at
  different `x` (check_layout sees them in one scene). Corner icons: `S.plusminus('+')`, `S.plusminus('-')`.

```js
S.split(S2 => { S2.place('kitchen', { mood: 'day' }); const a = S2.char('main', { at: [0, 0], facing: '3q-right', face: 'happy' }); return { kind: 'static', on: a, frame: 'ms' }; },
        S2 => { S2.place('office', { mood: 'night' }); const b = S2.char('main', { at: [1.6, 0], facing: '3q-left', face: 'tired' }); return { kind: 'static', on: b, frame: 'ms' }; });
```

## 11. Effects: `S.fx(kind, o)`

```js
S.freeze({ at: S.at('stopped'), from: you });            // the world stops; S.char(..., { free: true }) keeps moving
S.impact(S.at('breaks'), [.8, 1.6, -2.9], { burst: 'shards' });
S.skill(ivy, you, { at: S.at('hand') });                  // the skill flows through a handshake
S.fx('confetti', { at: S.at('cheers') });
S.fx('ripple', { at: tf, from: [0, 1.1, .55] });
```

- 32 kinds (catalog.md §8): fields (`dust rain drops snow confetti bokeh streaks speedLines shower camFlashes bubbles
  water`), bursts (`impact sparks shards crack zap electric fireworks smoke steam ripple glint sparkles aura`), light
  (`lightShaft flicker siren screenGlow reset`), story (`freeze skill`).
- Common options: `at`, `until` | `dur` (NUMBERS: `S.at('word')`), `area: [x0, y0, x1, y1]` | `around: obj` (a field
  inside a window / a cone), `from` / `to` (a point `[x, y, z]`, an actor (its chest; `{ actor, part: 'head' | 'hand' |
  'chest', side }`), an object, or `t => [x, y, z]`), `z`, `density`, `color`, `seed`. Defaults: from the shot start to
  its end. Fields fill the view at 3 depths and stay put when the camera moves.
- `S.impact(at, where, { burst: 'sparks' | 'shards' | 'dust', flash: .32 | false })`: a 3-frame white lift + a white-hot
  disc, rays, a ring. `S.freeze({ at, until, from, ring, restart, keep })` returns `fz` with `fz.frozen(t)`, `fz.time(t)`
  (the world clock: holds while frozen: drive your own frozen things with it). `S.skill(A, B, { at, dur: 1.2 })`.
- **Who is inside the frozen minute keeps FULL colour**: every `S.char(..., { free: true })` (and what they hold) and every
  hand insert (`S.hand`, or any object with `userData.kind = 'hand'`) stays in its real colours while the world greys -
  the hero, then the sister who held his hand, the grey-coat man who is not frozen. `keep: [actors / objects]` names them
  yourself, `keep: false` greys everything. So a character who joins the minute must be `free: true` in EVERY shot of it.
- Restraint: no glitch, no RGB split, no lens flare, no camera shake (style.md §6).

## 12. Grade, flashes, scope bars

- `S.grade({ sat, bright, contrast, grey, tint: [r, g, b], lift: [r, g, b], vignette, fade, bloom, threshold })` or
  `S.grade(t => ({ ... }))`; `shot({ grade: {...} })`. The flashback / memory look is the place mood `'memory'`, not a
  grade.
- `S.flash(at, dur = 10 / 24)`: the picture lifts ~1.9x and decays (an impact, a realisation) without a cut.
- `S.scope(from, until)` inside a shot, or `shot({ scope: true })`: the 2.33:1 bars for an action / "the genius sees it"
  stretch (budget 0-12 stretches of 1-7 s a video).
