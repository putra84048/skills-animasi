# Maps

A map is an aged parchment sheet pinned to the desk with a red pin: tan sea, darker land, an inked coastline, a faint
grid of latitude and longitude, a red dashed route that draws itself with a red dot at its head, and places that pin in red
and send out red rings on their word, named on small typewriter tapes. The title and sub are tapes on the sheet's corner.

Every chapter gets at least one map station: where it happened and the way they went.

```json
{"type": "map", "title": "THE JAMES CAIRD", "sub": "Elephant Island to South Georgia, 1916", "at": "On",
 "places": [
   {"name": "Elephant Island", "lon": -55.1, "lat": -61.1},
   {"name": "Scotia Sea", "lon": -46, "lat": -59.2, "kind": "sea"},
   {"name": "South Georgia", "lon": -37.3, "lat": -54.17, "at": "Georgia"}
 ],
 "route": {"points": [[-54.9, -60.95], [-51.8, -58.3], [-42.5, -55.5], [-37.6, -54.2]], "at": "sailed", "to": "away"},
 "size": "normal"}
```

| Key | What it does |
|---|---|
| `title`, `sub` | The tapes on the sheet's corner. Title ≤ 24 characters, sub ≤ 50. |
| `at` | The word the map slaps down on. |
| `places` | Each `{name, lon, lat}` gets a red pin, red rings and its name on a tape. `at` = the word it pops on (none: it shows with the sheet). |
| `"tag": true` | The key place: a black tag with white type ("SANK HERE", "STROMNESS"). One per map. |
| `"kind": "sea"` | A sea or strait name in wide blue letters, no marker ("WEDDELL SEA"). The name finds open water near the point you give. |
| `side` | Optional label side for a place: `r`, `l`, `ru`, `lu`, `rd`, `ld`, `u`, `d`. Labels pick a clear spot by themselves. |
| `route.points` | `[lon, lat]` pairs in order. Each leg follows the curve of the globe. Add a point wherever the real way bends round a coast. |
| `route.at`, `route.to` | The route draws from the first word to the second (at least one second). |
| `span` | Optional width of the map in km. The map frames all places and route points with room around them, and is never narrower than 420 km, so a lone island still shows its neighbours. Use `span` for a close-up, e.g. `150` to `250` for a crossing of one island. |
| `size` | `small`, `normal` or `large`, like a print. |

## Countries, sides and focus

Name countries on any map and each one gets its own shape with a 2.2 px dark border. The keys:

| Key | What it does |
|---|---|
| `borders` | Which borders to draw. `true` = today's countries (`maps/countries.json`). A year such as `1914` = that year's borders from `projects/<name>/maps/world_1914.json` (made with `import`, below). A path to a borders file also works. `sides`, `focus` and `subject` turn borders on by themselves. |
| `sides` | `{"Germany": "aggressor", "France": "defender", "Belgium": "ally", "Switzerland": "neutral"}`. Each named country is tinted: aggressor deep red, defender blue, ally green, neutral ochre. The aggressor is also hatched (dark 45° lines). Names match the borders file, in any case; a wrong name stops the build and lists the nearest names. |
| `focus` | `[{"name": "Belgium", "at": "Belgium", "side": "defender"}]`. On its word the country washes in its side colour, glows and gets a crisp outline. Use it when the narration names the country. The camera lands on the whole sheet, drifts toward the country, and on its word pushes in to it (up to 1.45×) while the wash and glow come up; the sheet's edges may leave the frame while it is pushed in. |
| `subject` | The country (or list) the story is about: a lighter fill. Without it, the focused countries are the subject. |

Modern country names are the short English ones: `United Kingdom`, `Germany`, `Czechia`, `Russia`, `United States of America`. The full name (`Russian Federation`) and the three-letter code (`DEU`) also match.

### Borders of another year
Get a GeoJSON file of that year's borders (a FeatureCollection of Polygon / MultiPolygon features with a name on
each, e.g. from the historical-basemaps project; check its licence), then:
```bash
node tools/mapcut.mjs import borders_1914.geojson --year 1914 --project projects/<name> [--name-field NAME]
```
It checks the file (nothing is downloaded), prints the country names to use in `sides` and `focus`, and saves
`projects/<name>/maps/world_1914.json`. Then `"borders": 1914` on a map uses it.

## Action icons

`actions` acts out a movement or a battle on the map. Each icon pops in with a bouncy spring on its word and then
keeps moving.

```json
{"type": "map", "title": "THE SCHLIEFFEN PLAN", "sub": "August 1914", "at": "August",
 "places": [{"name": "Paris", "lon": 2.35, "lat": 48.86}, {"name": "Liège", "lon": 5.57, "lat": 50.63}],
 "sides": {"Germany": "aggressor", "France": "defender", "Belgium": "defender"},
 "focus": [{"name": "Belgium", "at": "Belgium", "side": "defender"}],
 "actions": [
   {"kind": "arrow", "from": [7.2, 51.3], "to": [3.6, 50.2], "at": "swept"},
   {"kind": "arrow", "from": [7.4, 49.9], "to": [4.4, 49.0], "at": "swept", "bend": -0.25},
   {"kind": "tank", "from": [9.8, 50.6], "to": "Liège", "count": 3, "at": "armour"},
   {"kind": "plane", "from": [11.5, 52.2], "to": [4.8, 51.4], "count": 2, "at": "bombers"},
   {"kind": "fire", "on": "Liège", "at": "burned"}
 ]}
```

| `kind` | What it draws | Needs |
|---|---|---|
| `arrow` | A red curved arrow that draws itself in 0.55 s, its head following the tip. Arrows on one word follow each other 0.14 s apart. | `from`, `to` |
| `tank` | A tank rolling along a gentle curve, facing its way. | `from`, `to` |
| `plane` | A bomber flying straight from `from` to `to` with its shadow on the ground; it fades out as it arrives. | `from`, `to` |
| `ship` | A warship sailing from `from` to `to`, or riding at anchor on `from`. | `from` |
| `missile` | A missile on a high arc, speeding up, with a smoke trail. | `from`, `to` |
| `burst` | An explosion: red and amber star, white core, smoke; a scorch and a thin smoke wisp stay. | `on`, or `after` |
| `fire` | A city on fire (two-layer flame and smoke). | `on` |
| `troops` | Three helmets marching. | `from`, `to` |

`from`, `to` and `on` are a place name from `places`, a country name, or `[lon, lat]`. Other keys:

| Key | What it does |
|---|---|
| `at` | The word the icon starts on (none: they come in one after another after the sheet lands). |
| `untilAt` | The word the move ends on (a fire goes out on it). Or `for`: seconds. Without either, each kind takes its own time (tank 2.6 s, plane 2.4 s, ship 2.4 s, missile 1.4 s, troops 3 s; fire stays). |
| `count` | Several of the same: tanks 0.14 s apart, side by side, all arriving together; planes 0.25 s apart (the second a little smaller); bursts 0.14 s apart round the spot. |
| `after` | The index (from 0) of another action: start 0.08 s after it ends, e.g. a `burst` with `"after": 4` lands on the ship of action 4, at the spot where it ends. |
| `side` | Colours the icon's marking (the tank's dot, the plane's roundels) and the arrow by side. |
| `bend` | How far an arrow or a tank's path curves (0.22 by default; minus bends the other way). |
| `size` | The icon's size in px (arrow: line `width`). |

Bursts and missile impacts shake the camera: their times are on the resolved block as `hits`. Each action sounds:
a whip per arrow, a flyover per plane, tank rumble with track clanks, a pop and crackle per burst.

## People on the map

`"people": [{"img": "joffre.jpg", "title": "Joffre", "place": "Paris", "at": "Joffre"}]` pins a small sepia print of
each person beside the sheet (a column on the side of the sheet where the place is). Each print lands on its word
(prints on one word 0.15 s apart), then a red string runs from its pin to the place's dot. The map block grows to hold
the prints. `img` is a picture in `pictures/`; `place` names one of the map's places (or a country).

## How countries.json was made
From Natural Earth 1:10m admin-0 countries 5.1.1 (public domain): `node tools/mapcut.mjs countries <folder>` reads
`ne_10m_admin_0_countries.shp` and `.dbf`, keeps NAME, the ISO code and other names, rounds to 0.01°, simplifies
each border once to 0.015° so neighbours share exactly the same line, drops islets under 0.08° beside a bigger
shape, and writes the rings as steps (0.8 MB).

Longitude is negative west of Greenwich, latitude negative south of the equator. Take coordinates from the research
(two sources, like every other fact on screen). Maps that cross the 180° line work as they are.

## Look at a map before you build
```bash
node tools/mapcut.mjs preview projects/<name>
```
writes one SVG per map block to `projects/<name>/out/maps/` and prints the countries each map shows. Check that the
land is the right shape, the markers sit on the right places, the route stays in the water and the icons start and
end where they should.

## Good map stations
- The opening of each chapter: where we are, the route ahead.
- A journey beat: the route draws while the narrator says it ("sailed … away").
- A big moment at a place: the place as a tag on its word ("sank", "Stromness").
- A war or a battle: sides tinted, the country named gets the focus, arrows and icons act out the moves on their words.
- The people in the story: `people` prints round the sheet with red strings to where they were.
- A map + one `print` or `date`: the headline on top, the map beside the picture. A map counts as one of the four pieces.
