# Engine API detail — Places, Props, Camera (§5, §7, §8)

Open with `muse.read` when choosing a place/spot/camera hint, placing props/screens, or picking a framing/camera kind. Per-place/per-prop options: `catalog.md` and `references/detail/places.md` / `props.md`. (§6 People is in `people.md`.)

## 5. Places

```js
const P = S.place('kitchen', { mood: 'night' });   // -> { spots, cam, doors, bounds, rim, rimDir, bg, shadows, group, family, mood }
S.camera('static', P.cam.wide);                   // the references' whole-room wide
```

- `S.place(name, o)` builds a whole dressed set into the shot (44 places: catalog.md §1 with their options, spots and
  camera hints). Outdoors, pick a place whose horizon (sky + a far layer) shows at the framing you use: a sports ground at
  eye level is `field` (`S.place('field', { mood: 'night', view: 'goal' })`), never `stadium` (a high-angle card: a medium
  in front of it is a flat green wall - video 02). Every place takes `mood` (catalog.md §1: day | dusk | evening | night | candle | alarm | violet | blue |
  memory | dim; each place has its own default), `seed` (another arrangement of the small dressing), `colors: { key:
  '#hex' }` (override a palette key). Friendly names work too (`'living room'`, `'call center'`, `'bus stop'`, `'school'`).
- The place hands its **rim light** colour and direction to every person built after it (`S.rim`, `S.rimDir`) and sets the
  background colour. Props placed later take the set's mood (`S.mood`).
- `P.spots` (also `S.spots`, `S.spot(name)`): named marks `{ x, y, z, kind: 'stand' | 'seat' | 'bed' | 'door' | 'counter'
  | 'table' | 'surface', facing, seatY, topY }`. Use the NAME: `S.char('main', { at: 'door' })`, `a.walk('chair1')`,
  `S.prop('mug', { at: 'table' })` (a table / counter spot puts the prop on its top).
- `P.cam.wide` (a whole-room wide: a standing figure's feet at ~82 % of the frame, the floor line ~73 %), `P.cam.full`
  (wider, establishing: shows a room's table and side furniture), plus a place's own (`P.cam.table`, `P.cam.bed`,
  `P.cam.desk`, `P.cam.board` ...: catalog.md §1). Stage places (the storybook family) also have `P.cam.close`. Each is a
  camera spec `{ on: [x, y, z], frame: { h } }`: `S.camera('static', P.cam.table)`, `S.camera('auto', P.cam.wide)`.
- `P.doors.door.open(t, dur)` / `.close(t)` swings a door leaf (rooms with doors: catalog.md §1).
- Two families: **room** (frontal box rooms, ceiling band, plank floor, muted palettes, no contact shadows; exteriors
  return `shadows: true` and draw soft shadows under feet) and **stage** (flat side-on rooms, one strong hue, near-black
  furniture, dust motes). style.md §3.
- Plain backgrounds: `S.backdrop('#3a4152')` or `S.backdrop({ like: 'kitchen', mood: 'night', bokeh: true, window: true,
  dark: true })` (a soft wall in a set's colour: close-ups where the set itself is not needed). `S.tabletop('wood' |
  'tiles' | 'desk' | 'sheet' | 'cloth' | 'marble' | 'concrete', { mood, light: 'left' | 'right' | 'top' })` = a top-down
  surface for inserts (spots `center`, `left`, `right`, `top`, `bottom`, `topLeft` ...; frame it with `P.cam.top` /
  `P.cam.close`).
- A place used by several shots or parts with THIS story's changes = a function in models.js (§15).

 (§6 People: see `people.md`.)

## 7. Props

```js
const table = S.prop('table', { at: [0, -.4], variant: 'kitchen' });
S.prop('mug', { on: table, x: .3, steam: true });
S.prop('clock', { at: [-1.6, 2.1, -3.45], time: '7:02' });
S.dress([['plant', { at: [2.2, -3.2] }], ['lamp', { on: table, x: -.5 }]]);
```

- `S.prop(name, o)` (156 props + friendly aliases: catalog.md §6, by tag): `at: [x, z]` (on the floor), `[x, y, z]` (wall
  things hang by their origin: their catalog line says ORIGIN), or a spot name (a table / counter spot puts it on the
  top); `on: prop | 'propName', x | u (0..1 across), dy, dz` = standing on another prop's top; `scale`, `facing: -1`
  (mirror; text stays readable), `mood` (default the set's), `style: 'flat' | 'outline' | 'silhouette'` (stage sets use
  silhouette), `color`, `seed`, `detail: 'high'` (close-ups), `rot`, `lying: true` + every option in its catalog line.
- `S.dress([[name, o], ...])` places several. World values of a placed prop: `S.topOf(table)` `{ y, x0, x1, z }`,
  `S.seatOf(chair)`, `S.lieOf(bed)`, `S.gripOf(prop, 'hand')` (Vector3).
- A seat prop is a seat: `S.char('main', { sit: chair })`. A bed prop is a bed: `{ lie: bed }`.
- Screens on props (`phone`, `tablet`, `laptop`, `monitor`, `tv`): `screen: 'text' | { ui: 'call' | 'chat' | 'bank' |
  'notify' | 'alert' | 'map' | 'lock' | 'home' | 'timer' | 'alarm' | 'battery' | 'signal' | 'video' | 'photo' | 'off',
  ... }` (props: catalog.md §6 lines).

## 8. Camera

```js
S.camera('auto', { on: you, frame: 'ms' });          // the default: static for close-ups, the 3 % nudge for wider shots
S.camera('static', { on: pip, frame: 'cu' });        // close-ups never move
S.camera('static', { on: [0, 1.15, .3], frame: { h: 2.2 } });   // a two-shot on a point, picture 2.2 m tall
S.camera('truck', { on: you, frame: 'ls' });         // keep a walker centred
```

Framings (`frame`), by the head's size in the 2.0:1 picture (the references' measures; style.md §2):

| frame | picture height | head top at | use |
|---|---|---|---|
| `ecu` | 1.22 heads | 9 % | the eyes, a big emotion |
| `cu` | 2.7 heads (head = 0.37 of the picture) | 26 % | speakers, reactions, feelings |
| `mcu` | 3.6 heads | 28 % | a speaker with a prop at the chest |
| `ms` | 4.76 heads (0.21) | 31 % | one person acting, a two-shot |
| `mls` / `ls` (`full`) | 6.3 / 7.6 heads | 34 / 36 % | a walk, the whole body |
| `ws` / `vws` / `ews` | 10 / 14 / 22 heads | | a room, a street, a skyline |
| `{ h: metres }` | that many metres tall at the subject | | two-shots and things |

The lens follows the framing (a wider field of view on close shots so the room behind stays at its wide-shot size, just
blurred), and close-ups draw the head 1.3x (`headScale`). Background blur grows by itself as the shot gets closer.

Options of every kind: `on` (actor / prop / `[x, y, z]` / spot coords), `frame`, `x` (where the subject sits across the
picture, -.5 .. .5: `x: -.18` = left of centre), `y` (+ = the subject higher), `zoom`, `side`, `height`, `at` (start),
`dur`, `amount`, `ease`.

| kind | what (24 fps) | when |
|---|---|---|
| `auto` (= `creep`) | `static` for `ecu cu mcu` and shots under ~2 s; else `nudge` | the default |
| `static` | parked | close-ups, inserts, ~half of the wides |
| `nudge` | 4 f after the cut, zoom 1.00 -> 1.03 over 40 f, then a full stop (ends 8 f before the cut) | wides / mediums |
| `nudgeOut` | 1.00 -> 0.975 over 16 f | rare |
| `push` / `pull` | from one framing to another `{ from: 'ms', to: 'cu', dur }`; `push` without from/to = +18 % in 3 s | emotion |
| `pushBig` / `threat` | +18 % / +42 % over ~3 s, sine | an emotional hold / a threat reveal |
| `stepPush` | +4.5 % in 34 f at each time of `steps: [t1, t2, ...]` | emotional dialogue, one step per line |
| `punch` | +32 % over 18 f at `at` | a word that hits |
| `crash` | x1.5 in 10 f from `at` | a shock cut |
| `pullReveal` | hold `detail` (or `on`) at `from: 'cu'`, then out to `to: 'ws'` in 11 f | a reveal |
| `pushInto` / `zoomThrough` | into `target` (a window, eye, screen): x4 over 85 f / x2.7 in 10 f ending at the cut | into the next place |
| `truck` | the camera's x locked to the walker (`on`), layers slide by depth | walks |
| `follow` | like truck, lagging behind smoothly (`lag` s) | a slower walk |
| `pan` | `{ from, to, dur: 1.2 }` from one subject / point to another, holds at both ends | |
| `linearPan` | constant drift `speed` (px a frame at 960, 3), `dir` | the stage-set look |
| `tilt` | the frame slides by `amount` pictures over 32 f | a tilt reveal |
| `keys` | `{ keys: [{ t, on, frame, x, y, zoom, ease }] }` | anything else (tours: `S.tour`, §10) |

`'crane'`, `'rack'`, `'whip'` do not exist here: an unknown kind prints a warning and uses `auto`. Never roll, never
shake (an impact is a flash, §11).

**Focus.** The subject is in focus automatically. `S.focus(target, { at, dur, aperture })` moves the focus to another
actor / prop / distance at `at` over `dur` (rack focus: not in the references, keep it rare). `S.dof({ aperture, amount,
on: false })` overrides the blur. Foreground pieces (a blurred head, a table edge) are cards at z +1 .. +3.
