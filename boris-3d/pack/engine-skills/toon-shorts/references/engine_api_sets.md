# Engine API — Sets, props and performance detail

Detail for `engine_api.md` §§5-6 and §11 performance, verbatim full option lists and examples. Open with `muse.read` when building a set, placing a prop, or checking performance.

## 5. Sets: room, floor, sky, light, fog, places

- `S.room({ w: 7, d: 6, h: 3, front: 2, wall: '#7d8f8a', wallKind, floorKind: 'wood', floor: colour, ceiling: true, ceilingColor, skirt, dado: true, sides: [-1, 1], ext: 6 })`: floor + back wall at z = `front - d` + two side walls + a ceiling + skirting. Floor, side walls and ceiling run `ext` metres past the front so a pulled-back 9:16 camera never sees the void. `wallKind` / `floorKind`: `wood | tiles | checker | carpet | concrete | plaster | wallpaper | grass | sand | asphalt | metal`. Sets `S.bounds` (camera clamp).
- `S.floor({ size: [30, 30] | r (disc), kind, color, repeat, at: [x, z], y, rough })`: a ground plane (exteriors, a sand disc on the sea).
- `S.sky('day' | 'dusk' | 'dawn' | 'night' | 'storm' | 'space' | 'underwater' | 'interior' | 'neon' | ['#top', '#horizon'], { sun: [x, y, z], sunGlow, stars, starCount })`: a sky dome (night and space add stars).
- `S.light(rig, o)`: `studio | interior | day | sunset | night | bulb | neon | underwater | space | alarm` (moods: style.md §4). o: `{ key: '#hex', ki, fill, fi, rim, ri, sky, gnd, hi, kd: [x, y, z] (key direction), at: [x, z] (centre of the shadowed area), shadowSize: 6 (half-width of the shadow box: raise it for big exteriors), shadows: false }`. A shot without a light gets `studio`. Calling it twice adds a second rig (avoid: double light).
- `S.fog(color, near, far)`: distance haze (exteriors: `S.fog('#cfe8f6', 40, 160)`).
- `S.place(name, o)`: a whole dressed place in one call (floor or terrain, walls or sky, the light rig and practicals, 12-30 props in three depth layers, something always moving: no extra `S.room` / `S.light` on top). Options on every place: `seed` (layout, props, colours), `mood` (`day | night | warm | cold | alarm | storm` where it fits), `era` (`modern | 80s | 90s | 60s | 1919 | medieval` where it fits), `density` (.5-1.5), wall / floor colours, `name` / `signs` (texts), `maxLights` (real lights, 4), plus each place's own. Returns `{ spots: { name: [x, z, ry] }, cams: { name: camera options }, props: { name: Object3D }, seats: { name: { at: [x, z], ry, y, prop } }, tops: { name: prop }, bounds, mood, era }` and merges the spots into `S.spots`. The places, their aliases, options and spots: catalog.md § Places (or the header and `def(...)` lines of `lib/places.js`).

```js
const P = S.place('living-room', { seed: 2, mood: 'night', era: '90s' });
const you = S.char('main', { at: P.spots.center.slice(0, 2), ry: P.spots.center[2] });
S.prop('mug', { on: P.tops.table, at: [.2, 0], rel: true });
S.camera('creep', P.cams.wide);
```

A place is a start, not the shot: add the story's own props, a joke sign, the light beat, and check what each camera sees. Re-aiming a place cam at a character with a tighter frame (`{ ...P.cams.center, on: you, frame: 'ms' }`) keeps its angle, and the place's foreground pieces (a TV cabinet, a counter) can end up in front of the face: check_layout does not see that, look at the still.

## 6. Props: `S.prop`, `S.scatter`

```js
const desk = S.prop('desk', { at: [0, -2.6], ry: 0 });
const mug  = S.prop('mug', { on: desk, at: [.3, -2.5], fill: 'coffee' });
const lamp = S.prop('desk_lamp', { on: desk, at: [-.3, 0], rel: true });
S.scatter(['rocks', 'bush', 'grass'], [x0, z0, x1, z1], 12, { seed: 4, gap: .6, avoid: [[x, z, r]], scale: 1, vary: .3, ry });
```

- Placement options (reserved names, never a prop's own setting): `at: [x, z] | [x, y, z]`, `y`, `ry`, `on`, `rel`, `scale`, `seed`, `shadow: false`. `on: prop` puts it at that prop's `userData.top` height; WITHOUT `rel: true` the `at` x, z are world coordinates (the default `[0, 0]` drops it at the world origin, not on the table). The table's rotation is ignored: give the x, z yourself.
- Everything else in the options is the prop's own (`fill`, `text`, `open`, `lit`, `kind`, `w` ...): props.md lists them per prop. Search props.md by tag before building anything by hand (317 props).
- `userData` conventions you can read: `top` (stand things on it), `seat` (sit on it), `grip` (`{ at, rot }` where a hand holds it), `footprint` / `solid` (the layout check), `screen` (a canvas texture: redraw it), `light` (its real light), `door` / `doors` / `lid` / `hands` / `pivot` / `wheels` (parts to animate in a tick), `setLit(on)`, `fireAt` / `lavaAt` / `exhaustAt` / `muzzleAt` (where an fx goes). Wall pieces (door, window, picture_frame, mirror, calendar, wall_cabinet, towel) have their back at z = 0: put them at the wall's z + 0.01 (`wall_clock` is centred on z = 0: + 0.03).
- Props that open or move have the part ready: `fridge.userData.door.rotation.y = -1.85 * k` (open 0..1), `door` prop `userData.door.rotation.y = -1.75 * k`, `wall_clock.userData.hands.minute.rotation.z`. Build them with `open: .001` when the inside should exist (the shelves, the lit plane behind a door) but look shut.
- Your own prop (when the kit lacks it): a Group of rounded meshes with `toonMat(color, { rough, metal, emissive, ei })`, then `outlineAll(group, '#2a1d17', w, 1.2)` (w = ~0.8 % of its size), `group.userData.kind = 'ball'`, `S.add(group)`. Add `userData.grip`, `top`, `seat` when hands or other props use it.


## Performance

Every shot is built when first shown; a heavy build stalls the preview and the export:
- A character is a few dozen meshes, each with an outline; 10-15 extras in a crowd shot are fine, 40 are slow: far extras can be fewer and simpler.
- Big machines and buildings (`slot_machine`, `galleon`, `oil-rig`, `skyscraper`, `control_panel`) are hundreds of meshes: one or two per shot, not rows of them. `S.scatter` 10-20 things, not 200.
- `tree` is ~65k triangles at `detail: 1`: use `detail: .3-.5` for every tree that is not close.
- Real lights cost on every surface: lamps with a point light (`floor_lamp`, `desk_lamp`, `pendant_lamp`, `bulb`, `lightbulb`, `candle`, `camp-lantern`, `street-lamp` lit, `wall-torch`), `fire`, `lightCone` (a shadowed spot) and `explosion` all add one. Keep ~6 real lights in a shot; far practicals can glow without lighting (`lit: false` where the prop offers it, or `prop.userData.light.intensity = 0`).
- Shadows come from the key light (a 2048 map over `shadowSize` x 2 metres; `lightCone` and `fire` with `shadows` add their own): big exteriors need `shadowSize` 12-20 or the shadows stop at the edge of a small box.

