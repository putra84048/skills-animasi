# Pieces on the desk (the free set)

The look is a case file on a dark desk under one warm lamp: sepia prints in cream borders, each pinned with a red pin;
small typewriter tapes that type on their word with an underscore cursor (black tape = a name, place or date; red tape =
the fact that matters); a red pen that circles, underlines and strikes; red rubber stamps that slam; red strings pulled
pin to pin between people; calendar leaves; serif years with a red full stop; parchment maps with red dashed routes.
Every piece **hits the desk on its keyword**: the engine starts each entrance early by its own fall time, from the real
word times of the voice. Pieces collect on the chapter's board: the newest one fills the frame, the earlier ones shrink
around it. Each chapter opens on a manila case folder with its title that slides away. Living props
([props.md](props.md)) keep moving after they land.

**Every beat has a board label** (`headline` on the beat, 2–5 words, typed on a tape; see [doc-format.md](doc-format.md)).

| Type | Keys | Use it for |
|---|---|---|
| `print` | `img`, `title`, `sub`, `key` + `keyAt`, `size` (`small`/`normal`/`large`), `pos` (e.g. `"50% 30%"`), `ring`, `stamp` + `stampAt`, `string` + `stringAt` | Every photo, engraving, painting or scan, as a sepia print. `title` = black tape over its corner (≤ 24 characters), `sub` = a smaller tape under it (≤ 40). `key` = a red tape with the fact that matters, typed on `keyAt` ("TRAPPED", "EVERY ONE CAME HOME"). `stamp` = a red rubber stamp that slams on `stampAt` ("LOST", "CAPTURED", "ALL SAVED"; 1–2 words). `string: "prev"` = a red string from this print's pin to the print before it on the board (or a block id like `"c2b1.1"`), pulled on `stringAt` or as it lands. |
| `date` | `text`, `kicker` | A date that matters. "5 December 1914" = a calendar leaf whose day rolls onto 5; "April 1916" = the month on a leaf; "1915" = a big serif year that rolls up to it with a red full stop. `kicker` = a black tape above. |
| `plate` | `title`, `sub`, `key` + `keyAt`, `string` | A typed index card: a person with no picture, a place, a ship. Takes strings like a print. |
| `quote` | `text`, `by`, `mark`, `markAt` | A short line from a document or diary (under ~40 words), typed on aged paper; `mark` = the words the red pen underlines when the narrator says `markAt`. |
| `counter` | `value`, `from`, `prefix`, `suffix`, `label` | A big serif number that rolls to its value with a red full stop: "28 men", "497 days". `label` = a red tape under it. |
| `map` | `title`, `sub`, `places`, `route`, `size`, `span` | A parchment map on its own station beside the board: your places pulse in red, the route draws as a red dashed line. The camera flies to it on its word. |
| `prop` | `kind`, options | A living prop: candle, clock, ship, train, gunshot, snow, compass, hourglass, fire, coins. See [props.md](props.md). |
| `stamp` | `text`, `rot`, `fs` | A verdict stamp on its own, straight on the desk: springs from 2.2× to full size with overshoot, double red rule, mottled ink, frame shake, stamp + boom. "CASE CLOSED", "GUILTY", "UNSOLVED", "WAR DECLARED". |
| `myth` | `text`, `truth`, `strikeAt`, `truthAt` | "NOT X. Y.": the claim types on a card, the red pen strikes it on `strikeAt`, NOT stamps above it, and the truth types on red tape on `truthAt`. |
| `timeline` | `items: [{img, date, at, pos}]` | A red string drawn across the desk with small dated prints dropping onto it, each on its own word. Three to five items. |

`"colour": true` on a print (or a timeline item or map person) keeps its colour, faded and warm, for colour or colorized pictures (1970s–90s); every other print is sepia.
Extra keys on any `print` (and `plate`): `zoom: {x, y, s, at}` = a close-up inside the photo (0–1 position, scale, default 1.8); `strike: {x0, y0, x1, y1, at}` = the red pen crosses out a line; `trace: {x, y, w, h, at}` = the pen traces a box round a region; `pen: {points: [[x, y], …], dur, at}` = a free pen stroke; `titleRoll` / `subRoll: {from, at}` = the first number in the title or sub tape is typed as `from` and rolls to its value on `at`. On a `quote`: `strike` + `strikeAt` crosses out words. On any piece: `hit: true` (or `hitAt`) shakes the frame on its landing.
A `date` with a year alone (or `"card": "hero"`) is the **hero date card**: the day and month typed over a 190 px year that rolls up 0.8 s, lands with a bump, a red full stop and a stamp thump.
A beat with `"board": "evidence"` is an **evidence board**: its first piece sits in the centre, the others round it, a red string from the centre to each.
A chapter's `"transition"` is the cut into it: `folder` (default, the case folder slides over), `whip`, `slide`, `flash` or `shutter`.

## Map
```json
{"type": "map", "title": "THE JAMES CAIRD", "sub": "Elephant Island to South Georgia, 1916", "at": "On",
 "places": [{"name": "Elephant Island", "lon": -55.1, "lat": -61.1, "tag": true},
            {"name": "Scotia Sea", "lon": -46, "lat": -59.2, "kind": "sea"},
            {"name": "South Georgia", "lon": -37.3, "lat": -54.17, "at": "Georgia"}],
 "route": {"points": [[-54.9, -60.95], [-47.5, -56.8], [-37.6, -54.2]], "at": "sailed", "to": "away"},
 "size": "normal"}
```
- `places`: `lon`/`lat` in degrees; `at` = the word that pins it and sends out red rings (none: it comes in with the sheet). `tag: true` = a red tape for the place that matters; `kind: "sea"` = an italic name with no pin; `side` puts the label on that side: `r`, `l`, `u`, `d`, `ru`, `lu`, `rd` or `ld`.
- `route`: `points` in `[lon, lat]`, drawn from the word `at` to the word `to` (2.2 s if `to` is left out).
- `size`: `small`, `normal` (default) or `large`. `span`: the narrowest width of the map in km (default 420), for a small area.
- One map per chapter is plenty; give it its own sentence.

## Ring
```json
"ring": {"at": "crushed", "x": 0.46, "y": 0.42, "r": 0.32}
```
On a `print`: at the word, a red pen ring draws itself around (`x`, `y`) (0–1 across and down the photo), radius `r`
(share of the photo's width). Look at the picture and put it on the thing the narration names.

## How to build a beat (the shot-list rules)
1. **Faces first.** The first time a person is named, their portrait lands on their name, alone or as the board's first piece, so it fills the frame. Later, people who are linked meet on one board joined by strings.
2. **One keyword per piece.** Each piece's `at` is the noun, name, number or date it shows, never a filler word ("the", "In", "By"). The word decides the moment; the engine makes the impact land on it.
3. **A living thing in every beat**: a prop, a ring, a stamp, a string, a route, a counter, a `key` tape. `node tools/props.mjs suggest projects/<slug>` lists the cues it finds in each beat's words.
4. **Red means it matters**: `key` tapes, stamps and rings go on the turn of the story (the verdict, the loss, the number that shocks), about one beat in two.
5. Pieces in one beat on words at least 1 s apart, so each one lands on its own.

Four pieces is the most a beat takes. A board holds 3; the fourth piece of a chapter starts the next board. Use the same picture in two beats on purpose (a face that returns).

The community version adds fancier maps (arrows, moving fronts, terrain), a timeline strip, side-by-side compare, a zoom inside a photo and a before/after reveal.

## Recipes (shot lists for common stories)
Each recipe is a sequence of beats; anchor every piece on its word as usual. Mix them: a war story can end with a
case-closed stamp, a disaster can open with a hero date.

**War origin** (how a war began)
1. Hero date (`date`, year alone) on the first year said.
2. The trigger as a big `print` with name/role/date tapes; a `ring` on the detail the narrator names; a `gunshot` prop if a shot was fired.
3. The reaction: a second print on the same board (the first shrinks aside), a `string: "prev"` between them.
4. The era map (`map` with `borders: <year>`, `sides`, `focus` on the aggressor's name): the camera lands wide and pushes in as it glows; `arrows` + `tank` / `plane` actions on the attack words; the defender's `focus` on its name; `burst` on the cities hit.
5. The leaders as `people` round the map, strings to their capitals.
6. A `stamp` "WAR DECLARED" on the declaration word.

**Crime case** (a murder, a theft, a disappearance)
1. The case header: a `plate` with `title` "CASE No. 1911-04", `sub` "PARIS · 21 AUGUST 1911" and a red `key` with the crime; or a hero date.
2. The people as tape-labelled `print`s on an evidence board (`"board": "evidence"`): the victim or the stolen thing in the centre, suspects round it.
3. The escape or the route: a city `map` with a `route`, `places` pulsing where things happened.
4. The document that cracks it: a `quote` with `mark` (red underline) or `strike` (a lie crossed out).
5. The verdict: a `stamp` "GUILTY", "UNSOLVED" or "CASE CLOSED"; `transition: "shutter"` into the last chapter.

**Colonial** (an empire, a territory, a border drawn)
1. The era `map` with `borders: <year>`, the territory as `subject` (lighter) and `focus` on its name; the others stay as faint areas.
2. Each event as a map `place` pulsing on its word, or a `fire` / `burst` action for a revolt or a battle.
3. The documents (treaties, letters) as `quote`s with the key clause underlined; portraits as `print`s with dates.
4. A `date` card at each turning year; a `timeline` across the decades to close.

**Incident / disaster** (a sinking, a fire, a crash)
1. The toll first: a `counter` rolling to the number ("1,517 lost"), `label` on red tape.
2. Where: a `map` with the spot as a `tag` place and a `fire` or `burst` action on it.
3. How it unfolded: prints on one board (each shrinks aside as the next lands), then a `timeline` string of small dated prints.
4. The myth people believe: a `myth` piece ("NOT THE ICEBERG. THE RIVETS.").
5. A `stamp` or a hero date to close.

**1970s–90s** (a hijacking, a cold-war spy, a band, a scandal)
1. Prints with `"colour": true` (faded colour), exact dates on their `sub` tapes ("14 JULY 1985") and calendar leaves.
2. Era maps (`borders: 1985` from a year file, `sides` for the blocs), places pulsing on their words.
3. Typed documents as `quote`s with a red underline; a `timeline` of the decade's moments; a stamp to close ("DECLASSIFIED").

**A new story prop** (anything the ten props don't cover: a lantern, a flag, a telegraph)
1. Check `node tools/props.mjs kinds` first: a close prop with a different label often does.
2. Draw it in [`src/blocks/props.jsx`](../src/blocks/props.jsx) as a small SVG component of its own (flat shapes in the case-file palette, one warm highlight, a soft shadow), with an `IMPACT` time in [`src/engine/props.js`](../src/engine/props.js) and its size in `propSize`.
3. Give it life: one slow loop (sway, flicker, spin, drip) that never stops, and one moment on its word (lands, lights, rings).
4. Give it a sound in `tools/sfx.mjs` `cuesFromChapter` (`case 'yourkind':`), code-made, or a file in `sounds/sounds.json`.
5. Add its cue words to the table in [props.md](props.md) so `props.mjs suggest` finds it, and check it in the `PropsTest` composition (no still half-second).

