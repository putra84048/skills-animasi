# Living props

Small code-drawn objects on the desk that act on the narrator's word and keep moving: a candle that is struck and
burns, a clock whose hands sweep, a ship rocking on its card, a train rolling through, a bullet hole with a flash and a
jolt, snow over the frame, a compass needle that swings and settles, an hourglass that flips and drains, flames,
coins dropping onto a stack. They are lit like everything else on the desk: one warm lamp from above, sepia, one red.

A prop is a block in a beat:

```json
{"type": "prop", "kind": "candle", "at": "night", "outAt": "hanged"}
```

- `at`: the cue word itself, as written in the beat. The prop is timed so its landing or action falls on that word
  (the engine starts it `IMPACT` seconds earlier).
- Options whose name ends in `At` are words too (`outAt`, `untilAt`), said in the same beat.
- `size`: `small` (0.75), `normal` (default) or `large` (1.3); or `scale` as a number.

## The ten kinds

| Kind | Size (w x h) | Impact | What it does | Options |
|---|---|---|---|---|
| `candle` | 260 x 420 | 0.4 s | Wax candle in a brass holder. Set down, then a match strike: the flame grows in 0.25 s and flickers; a warm glow on the desk breathes with it. | `outAt`: the flame shrinks and goes out on that word, a smoke curl rises, the wick ember glows on. |
| `clock` | 360 x 360 | 0.4 s | Cream face in brass, black hands, red second hand ticking each second. On the word the minute hand sweeps over 0.7 s and a pale red wedge fills the swept span. | `time`: `"10:15"`, the time it sweeps to. `from`: the start (default 15 minutes before; `mins` sets the span). `spin: true`: the hands keep turning (time passing). |
| `ship` | 640 x 400 | 0.45 s | A three-master in dark ink on an aged card, rocking 3 degrees on scrolling waves; sails billow, a red pennant flies. | |
| `train` | 640 x 400 | 0.4 s | An engine and two carriages roll across the card on rails; wheels and coupling rods turn, smoke puffs rise, grow and fade; lit windows. | |
| `gunshot` | 260 x 260 | 0 s | A bullet hole on its spot: dark centre, torn ring, 6-10 cracks that draw out in 0.1 s, chips flying; a 3-frame warm flash over the frame and a 0.18 s camera jolt; then a thread of smoke and a cooling rim. | The hole tears whatever lies under its spot (a print reads best). `"cannon": true` makes the sound a cannon (a long falling boom). |
| `snow` | 60 x 60 | 0.4 s | Falling snow over the whole frame (three depth layers, drift and sway), fading in on the word. Nothing on the desk. | `for`: seconds (default 8). `untilAt`: the word it stops on. `flakes`: 80-150 (default 120). |
| `compass` | 380 x 380 | 0.4 s | Brass compass with a rose card; the needle swings, overshoots, settles on the bearing and trembles. | `bearing`: degrees (default 200). |
| `hourglass` | 240 x 420 | 0.4 s | Wood and glass; flips on the word (0.4 s), the sand drains in a falling stream, and it flips again when the top is empty. | `drain`: seconds per glass (default 9). |
| `fire` | 520 x 420 | 0.3 s | Flames on glowing coals: 5 layered tongues from yellow to deep red, licks breaking off, sparks rising, an orange glow on the desk. | |
| `coins` | 320 x 260 | 0.3 s | Gold coins drop one by one onto a stack (the first lands on the word), bounce and settle; a glint sweeps the stack. | `count`: 3-6 (default 5). |

A print is about 700 x 500 on the same scale, so a candle or a clock sits beside a print like an object on the desk.

## Examples

```json
{"type": "prop", "kind": "train", "at": "railway"}
{"type": "prop", "kind": "clock", "at": "minutes", "time": "10:15"}
{"type": "prop", "kind": "clock", "at": "months", "spin": true}
{"type": "prop", "kind": "candle", "at": "night", "outAt": "hanged"}
{"type": "prop", "kind": "snow", "at": "winter", "for": 10}
{"type": "prop", "kind": "compass", "at": "course", "bearing": 140}
{"type": "prop", "kind": "coins", "at": "rupees", "count": 4}
```

## Rules for the shot list (any story)

1. **Every beat gets at least one living thing**: a prop, a red pen ring, a stamp, a red string, a route, a counter or
   a typed label. The beat headline does not count; it is always there.
2. **A prop comes only from the beat's own words.** Pick it from the cue table below; never add a prop the narration
   does not name or imply.
3. **`at` is the cue word itself**, so the prop lands on it. A candle that goes out takes `outAt` on the death word.
4. **At most one prop per beat**, and **never the same kind twice in a row** (the next beat takes its second choice,
   or a ring, stamp or label instead).
5. When a beat names several things, the most specific wins: gunshot, train, ship, compass, coins, fire, snow, clock,
   hourglass, candle.

| The beat says | Prop |
|---|---|
| train, railway, railroad, locomotive, steam engine, carriage, express | `train` |
| ship, boat, sail / sailed, voyage, sea, ocean, vessel, fleet | `ship` |
| shot, gun, pistol, rifle, revolver, musket, bullet, fired, killed by, assassinated | `gunshot` |
| died, death, dead, hanged, executed, vigil, night, prayer, mourning, funeral, buried, grave | `candle` (`outAt` on the death word when a vigil or night comes first) |
| snow, ice, icy, frozen, freezing, winter, blizzard, frost | `snow` |
| minutes, hours, deadline, countdown, clock, o'clock, midnight, dawn, time | `clock` (`time` when the story gives one) |
| days, weeks, months passed, waited | `hourglass`, or `clock` with `spin: true` |
| navigate, bearing, course, compass, lost at sea, heading north | `compass` |
| burned, fire, flames, blaze, battle, explosion, siege | `fire` |
| money, gold, silver, coins, rupees, pounds, dollars, paid, stole, robbed, treasure, fortune, ransom, bribe | `coins` |

## The helper

```
node tools/props.mjs suggest projects/<slug>    per beat: what already lives, the suggested prop and its block
node tools/props.mjs kinds                       the kinds with size, impact and cue words
```

`suggest` reads `doc.json`, applies the rules above (one per beat, no repeats, the cue word as `at`), marks every beat
with no living thing and prints a ready-to-paste block for each suggestion. It also lists rule problems in props that
are already set (two in a beat, the same kind twice in a row, an `at` the beat does not say).

## How the engine plays them

- The engine gives each prop a world box from `propSize`, `tWord` (the start of its `at` word), `tIn = tWord - IMPACT`,
  and turns every `...At` word into a `...T` time.
- `Prop` (src/blocks/props.jsx) draws the prop in its box; nothing on it is still for more than a moment once it lands.
- `ScreenFx` draws the screen-wide effects (snow, the gunshot flash) above the desk; `shakeAt(items, t)` gives the
  camera jolt after a shot (0.18 s, at most 8 px).
- The `PropsTest` composition shows all ten on the desk, landing at 0.5 s, for a quick look in the Studio.
