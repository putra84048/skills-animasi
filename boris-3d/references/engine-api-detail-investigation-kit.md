# Engine API detail — Investigation kit (lib/crime.js, lib/crimeover.js)

Full Investigation-kit signatures and examples, kept out of engine_api.md's every-turn text. Open when building a crimeBoard, networkGrid, sideView, evidence, set, or crimeover card.

## Investigation kit (lib/crime.js 3D, lib/crimeover.js 2D; engine v7+)
Reusable devices of the Investigation look, for ANY topic (the names are historical: crime.js and crimeBoard() came from the
crime-documentary references and stay so old projects load). The story's topic decides what they show: the board pins its
players, teams, companies or events; the network grid shows who connects to whom in that field; evidence() holds that
field's papers and screens; police sets, redact() and the crime roles only in a story about a crime. Everything is a pure function of the time, closed meshes standing on what holds
them (check_layout Clean), and coloured from the theme tokens (`C.text C.crimson C.dot C.hl C.hl2 C.paper C.paper2 C.type`).
They work in the studio theme too, but are tuned for Investigation. The 3D builders take `S` first. Sound events they add
(for the sound pass): pin, string, blip, marker, paper, typewriter, boom, stamp, glitch, whoosh, powerdown, cash.
```js
import { crimeBoard, networkGrid, sideView, evidence, darkSpace, setBedroom, setOffice, setLobby, setStreet, setVoid } from '../lib/crime.js';
import { placeTag, lowerThird, statFloater, notice, stamp, redact, chapterCard, titleCard, quoteCard, headlineCard, creditsPanel, makeDoc, decodeText } from '../lib/crimeover.js';
```
### 3D (crime.js)
- `crimeBoard(S, { w = 2.4, h = 1.4, pos = [0, 1.55, 0], rot, style: 'cork' | 'dark', frame = true, wall = true, lamp = true })` -> board.
  Board coordinates are metres from its centre on its face. Use it with `S.studio({ near: .03, far: 40, keyI: .5, rim: false })`.
  - `board.pin(photoKey | text, { x, y, rot (deg), size (m), kind: 'polaroid' | 'print' | 'note' | 'card' | 'clip', label, pin: 'red' | 'white' |
    'black' | false, t0, focus, lines })` -> item. Photos are IMG keys; text makes a sticky note (`kind: 'card'` an index card with `lines`).
    Items stand >= 1 cm proud of the cork (overlapping ones 6 mm more), a pin goes into the cork; with `t0` the item pops in.
  - `board.string(a, b, { color = C.dot, sag, t0, dur = .8, slack: { t0, dur, sag } })`: red string pin to pin, a hanging curve that
    rides over items between and draws on a -> b. `b` may be `[x, y]` (a string that stops short); `slack` lets it go loose.
  - `board.camTo(item, { t0, dur = 1.6, dist = .55, side, fov })` (chainable): eased camera travel item to item, along the string
    between them when there is one; the look point is the item (the default depth of field focuses on it).
    `board.view(item, o)` / `board.wide({ fov, side, at })` -> a key for `S.camera`. `board.highlight(item, t)`: push-focus.
  ```js
  const B = crimeBoard(S, { w: 2.4, h: 1.35 }); const a = B.pin('mona', { x: -.7, y: .25, label: 'La Joconde', t0: .4 });
  const q = B.pin('?', { kind: 'card', lines: ['WHO TOOK HER?'], t0: .7 }); B.string(a, q, { t0: 1.2 });
  B.camTo(a, { t0: 0, dur: .1 }).camTo(q, { t0: 2, dur: 1.6 });
  ```
- `networkGrid(S, { size = [24, 16], cell = .5, glow: [x, z], fog, bloom = .3 })` -> net (call it instead of `S.studio`; it sets the
  black room and `S.recon = false`). Grid coordinates `[x, z]` in metres.
  - `net.node(id, { icon, label, at: [x, z], t0, size = .8 })`. Icons (drawn, no files): pc hacker house wifi dish bitcoin phone server
    document money person building envelope globe; any other value is an IMG key (a photo square). Labels scramble in under it.
  - `net.link(a, b, { t0, dur = .7, kind: 'line' | 'arc' | 'dashed', color, height })` draws on a -> b (arcs crimson, with a bright head).
  - `net.packets(a, b, { t0, t1, every = .45, speed = 2.2, color })`; `net.state(id, 'infected' | 'locked' | 'money' | 'target', t)`
    (red skull, red padlock badge, green $$$, red target ring); `net.label(id, text, t)` scrambles to a new label (counters).
  - `net.camTo(id | [x, z], { t0, dur = 2, dist = 5, tilt (deg; first 70, then 38), yaw, fov })` (chainable): one continuous eased move.
  ```js
  const net = networkGrid(S); net.node('kid', { icon: 'hacker', label: 'D3f4ult', at: [-3, 1], t0: 8.1 }); net.node('isp', { icon: 'server', label: 'ISP', at: [0, 0], t0: 8.6 });
  net.link('kid', 'isp', { t0: 8.9 }); net.state('isp', 'infected', 10); net.camTo('kid', { t0: 8, dur: .1, tilt: 70 }).camTo('isp', { t0: 9, dur: 2.5 });
  ```
- `sideView(S, { floors: [{ name, h = 3, rooms: [{ name, w, kind: 'room' | 'stairs' | 'gallery' | 'well', door: 'left' | 'right', frames, empty,
  lamp }] }], depth = 3, slab = .25, wall = .16, fov = 11, labels = true })` -> sv. A locked side cutaway (bottom floor first; stairs
  climb left to right to the next floor, which is open above them: give that room `kind: 'well'`). No depth of field.
  - `sv.camera(t, { zoom, at: [x, y] })` -> key; `sv.spot(room, fx, fy)` -> Vector3 on a room's floor (or a stair tread);
    `sv.place(person, room, fx, ry)`; `sv.path([[room, fx, fy], ...], { t0, dur, color, dashed, dot })` a crimson route drawing on;
    `sv.solids` for `S.collide`.
  ```js
  const sv = sideView(S, { floors: [{ name: 'Ground floor', rooms: [{ name: 'Exit hall', w: 3.4, door: 'left' }, { name: 'Service stairs', w: 4, kind: 'stairs' }] },
    { name: 'First floor', rooms: [{ name: 'Gallery', w: 3.4, kind: 'gallery' }, { name: '', w: 4, kind: 'well' }] }] });
  S.camera([sv.camera(14)]); sv.path([['Gallery', .5], ['Service stairs', .98], ['Service stairs', .02], ['Exit hall', -.1]], { t0: 14.5, dur: 3 });
  ```
- `evidence(S, doc, { width = .42, yaw = -8, aperture = .32 })` -> ev: a page on a grey desk, filmed close with a tilt-shift focus band.
  `doc` is a `makeDoc` spec (below) or `evidence.fromCanvas((ctx, L) => { L.text('words', x, y, { font, color, maxW, lh }) }, { w, h })`.
  - `ev.highlight(phrase | [x, y, w, h], { t0, dur = .7 })` (yellow #E6D63A wiping L->R, rough edges; t0 = the word's cue);
    `ev.ellipse(phrase, t0)` (hand-drawn crimson); `ev.redact(phrase, t0)`.
  - `ev.key(t, phrase | null, { dist = .32, tilt = 48, turn, dx, fov })` -> key; `ev.zoomTo(phrase, { t0, dur, dist = .14, from })` -> 2 keys;
    `ev.drift(t0, t1, phrase)` -> 2 keys.
  ```js
  const ev = evidence(S, { kind: 'document', title: 'Police report', body: ['He worked on the glass cases of the Louvre.'] });
  ev.highlight('glass cases', { t0: cue('glass', 19) - .4 }); S.camera([ev.key(18, 'glass cases'), ...ev.zoomTo('glass cases', { t0: 20.5 })]);
  ```
- `darkSpace(S, { bokeh = 26, color })` -> ds; `ds.photo(key, { w = 1.1, at, t0, t1, slide = .04, dist, fov, focus })`: a borderless portrait
  standing in black space with blue bokeh, the camera sliding sideways (also `darkSpace.photo(S, key, o)`).
- Sets: `setBedroom(S, { screens: ['code' | 'game' | 'browser' | 'red' | fn(ctx, w, h), ...], rgb, bed, poster, clock })`, `setOffice(S, { screen, url,
  title, window, pendants })`, `setLobby(S, { seal: 'DEPARTMENT OF ...', glass, columns })` (seal inlaid in the floor texture),
  `setStreet(S, { houses, police: { x }, wet, night })`, `setVoid(S, { desk, chair, pool })`. Each calls `S.studio` itself and returns
  `{ group, solids, spots, lights, screens, lightsOut(t0, { dur = .35, red = true }) }`. `spots.chair` is where a seated person goes
  (`sitOn()`, facing -z); `solids` go in `S.collide` (leave out the chair a person sits on).
  ```js
  const R = setBedroom(S), p = figure('main', { parent: S.scene, name: 'the hacker' });
  sitOn(S, p, { at: [0, .42, -1.9], face: 180 }); R.lightsOut(cue('power', 27));   // the gaming chair's seat top (spots.chair, seat .42)
  S.collide = { bodies: () => [{ name: 'hacker', caps: p.caps() }], solids: R.solids.filter(m => !/seat|chair back/.test(m.name)) };
  ```
### 2D (crimeover.js), with `S.over(...)`
- `placeTag(text, { t0, hold = 2.8, x = 150, y = 690, roll: { from, to, at, dur }, frame, sub })`: place/date label, unscrambles ~0.4 s;
  `'{y}'` in the text is a rolling year (`placeTag('PARIS, {y}', { roll: { from: 1913, to: 1911 } })`). To carry it across a cut, add
  the same item to the next shot as well.
- `lowerThird(name, role, { t0, hold = 3, x = 130, y = 690 })`: name ~48 px with a soft neutral drop shadow over a faint grid plate, decodes in.
- `statFloater(value, label, { t0, hold, at: [x, y] | (S, t) => [x, y], count: { from, to, dur, fmt }, size })`.
- `notice('ARCHIVE FOOTAGE', { t0, t1 })` a neutral top-right label (never about the voice being AI: such text is dropped);
  `redact([x, y, w, h], { t0, dur })`. `stamp()` is BANNED (draws nothing): see engine_api.md "No slop".
- Full-frame cards (use them in `shot({ flat: true, ... })`; they cover the frame):
  `chapterCard(kicker, title, { t0, t1 })` (red grid, three dots, decodes, starts and ends on black; put it in a pause, after a
  'black' cut), `titleCard(title, { kicker, t0, t1, size })` (circuit lines, red block glitch out),
  `quoteCard({ speaker, words: [{ w, t0, t1, p }], text, photo, censor: [word | index], env: t => 0..1, t0, t1, size, lines })`
  (blurred red-duotone still or the red grid, words typing on their timings, `p: true` starts a new page, pixel-blur censor,
  crimson waveform that moves only with the voice, glitch exit), `headlineCard({ outlet, kicker, headline, standfirst, date,
  highlights: [{ text, t0, dur }], ellipses: [{ text, t0 }], punch: { t, to = 2.2, on: phrase }, t0, t1 })` (grey paper, italic heavy
  headline, highlighter on the spoken words, slow push + hard punch-in).
- `creditsPanel([['Script', 'Name'], ...], { t0, dur })`: the scrolling credits in a dashed grey panel on the left.
- `makeDoc({ kind: 'headline' | 'document' | 'tweet' | 'card' | 'letter' | 'canvas', ... })`: the documents behind evidence() and
  headlineCard (word boxes recorded: `doc.find(phrase)`); `decodeText(text, k, { t, seed })` / `scrambleAt(text, t, t0, dur)` for your own
  decoding text in `custom()`.
