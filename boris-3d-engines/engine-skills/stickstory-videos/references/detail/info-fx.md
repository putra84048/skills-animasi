# Catalog detail — provenance

Engine registries read 2026-10-23. When a name here and the engine disagree, the engine wins: `check_preview` warns about unknown places, props, moods, fx and info kinds. `catalog.md` keeps the rules and name indexes; open this file only for the per-item options, spots and timings below.


## 7. Information graphics (`S.info(kind, o)`)

- `terminal`: typed terminal (navy, JetBrains Mono caps 88, 1 char/frame, block cursor blinking 9 off / 14 on, centred block scrolling up in 6 frames): { lines: ['NICE WORK, LEO.', { text, at|word|pause }], at, cps, pause: .9 }
- `number`: big full-screen number / statement with a slow push: { value: '$1,000,000' | { from, to, at|word, preset: 'money'|'counter'|'attempts', frames }, style: 'cream'|'red'|'green'|'amber'|'white', label: 'UNTIL MIDNIGHT TOMORROW', prefix, suffix, box, push: .08|false }
- `title`: the 'What if you ...?' title over the shot's picture: { lines: ['WHAT IF YOU HAD', '500 IQ?'], style: 'glow'|'outline', pos: 'center'|'left'|[x, y], at|word } (also `S.title(lines, o)`)
- `endcard`: closing card: night, ring of light, cast, question, engagement row on words: { lines: ['WHAT WOULD YOU DO', 'WITH 500 IQ?'], cast: ['main', 'mom', 'leo'], comment: 'comments', subscribe: 'subscribe', like: 'like', part: 'part', partText: 'PART 2' } (also `S.endcard(o)`)
- `news`: broadcast graphics over the shot's picture: { style: 'blue'|'red', headline, sub, ticker, tab: 'BREAKING', strap, channel: 'NEWS', tv: true, at }
- `cctv`: security-camera look over the shot's picture: { style: 'iq' (grey, grain, REC, frame-counting timecode) | 'cam' (colour, CAM label, frame, face box), label, time: '23:41', face: actor }
- `document`: paper with handwritten lines (Kalam, ink #2f366b) fading in 6 frames each, 6 apart, 10 frames ahead of their words: { lines: [{ text, word|at, align, heart }], style: 'note' (lined landscape, desk) | 'page' (title + grey text bars + photo) | 'whiteboard', title, bars, photo, footer, stamp: { text, word, theme }, mark: { line, word } (red marker ring), pos, width, rot, backdrop }
- `note`: sticky note / handwritten note: { text | lines, color: 'yellow'|'pink'|'blue'|'paper', heart, pos, rot, board }
- `calendar`: month page: red header, days, marked days (red marker ring drawing on, crosses): { month: 'MARCH', start: 3 (weekday of the 1st, 0 = Monday), days: 31, ring: { day: 14, word }, cross: [1, 2, 3], note, pos, board }
- `card`: score / test card (aptitude style): { title: 'APTITUDE TEST', label: 'SCORE', value | { from, to, word }, curve: true, marker: .5, stamp: { text: 'EXACTLY AVERAGE', word }, board }
- `statbox`: in-world stat box that scales with the camera: { label: '7 DAYS', value | count spec, prefix: '$', theme, cap: 78, pos, states }
- `chart`: charts on a dark board: { type: 'bell' (bell curve of tiny figures, gold axis, labels: [{ value, text, word, marker }], highlight: { value, word }, mean, sd, min, max) | 'line' | 'bars' | 'vote' (header, question, from, to, yes) | 'gauge' (value) }
- `phone`: a phone with a flat UI screen (in a set or held): { screen: 'call'|'chat'|'notify'|'bank'|'alert'|'map'|'lock', name, sub, messages: [{ text, me, word }], balance, pos, scale, rot }
- `sign`: a card / sign with big words (NOVA WINS. style) on a board or in a set: { lines: ['NOVA', 'WINS.'], colors: ['#2a3f9a', '#b8333a'], paper, rot, board }
- `worldmap`: world map (Natural Earth outline): { style: 'gold'|'steel'|'dots', rect: [x, y, w], pins: [{ place: 'paris'|[lon, lat]|{ x, y }, word }], labels: [{ text, to: place, x, y, word }] (lines draw to the place in 12 f), routes: [{ from, to, word, frames: 9, bend }], nodes: [{ place, word }], stamps: [{ place, text, word }] (BANNED: no stamps), pills: [{ text, x, y, theme, word }], push: { to, word|at, zoom: 2.6, frames: 8 } }
- `citygrid`: street grid map (red on black, dots at crossings): { color, cell: 72, icons: [{ x, y (grid cells) | px: [x, y], label, shape: 'square'|'tower'|'van'|'cam'|'dot', color, word }], cams: { n, at, every }, route: { pts: [[gx, gy], ...], word, dashed }, pills: [{ text, x, y, theme, word }] }
- `floorplan`: office floor plan (amber on black): { outline: [x, y, w, h], walls, desks, exits: [{ x, y, label: 'LIFTS', word }] (red X), dots: [{ x, y, label, color, below }], boxes: [{ x, y, w, h, label: 'STAIRS' }], path: { pts, word }, pills, caption }
- `building`: wireframe tower: { floors: 40, style: 'orange'|'green', highlight: { floor, word }, xs: n, labels: [{ text, floor }], counter: { label, value } }
- `network`: network graph: { nodes: [{ id, x, y, label, icon: 'bank'|'phone'|'person' }], links: [[a, b, word]], tokens: [{ from, to, word }], tags: [{ text, x, y, word }] }
- `diagram`: blueprint line drawings drawing on in ~13 frames on navy: { items: [{ shape: 'head'|'brain'|'box'|'gift'|'arrow'|'circle'|'bulb'|'heart'|'path', x, y, s, word, accent }], glow: { at|word, x, y, r } }
- `split`: two panels with a torn divider, each its own little scene: { left: (S, p) => { ...; return camera spec }, right: ..., at: .46, slide: { word } } (also `S.split(left, right, o)`)

World-map places by name (`place: 'paris'`): the cities in lib/info/world.js PLACES (london, paris, berlin, madrid,
reykjavik, anchorage, honolulu, ... ) or `[lon, lat]`.

## 8. Effects (`S.fx(kind, o)`; times are numbers)

- `dust`: floating dust specks (the storybook motes): 40-60 soft cream dots 3-14 px drifting slowly, some big and blurred. { density, color, area | around, z }
- `rain`: straight streaks 1.5-2 px x 40-90 px leaning `angle` deg (12; storm 22), fast, 3 depths. { density, angle, speed, color, area | around, z, opacity }
- `drops`: rain on a window: ~80 round drops 14-46 px, a few sliding down leaving a trail; pair with bokeh behind. { area | around (the glass), density, scale, color, z }
- `snow`: soft white flakes 2-24 px falling slowly with a sway, 3 depths. { density, speed, wind, color, area | around, z }
- `confetti`: 9 x 4 px paper rects drifting down, spinning and fluttering; { from: point } = a burst that pops up and flutters down. { density, colors, area | around, from, z }
- `bokeh`: soft out-of-focus light discs 35-90 px for close-up backgrounds, nearly still. { density, colors, area | around, z, opacity }
- `streaks`: thin lines racing in `dir` (deg, 180 = to the left, -90 = down). { dir, speed, len: [min, max] px, width, count, density, color, alpha, add, glints, area | around, z }
- `speedLines`: thin white dashes 60-150 px racing past (a cockpit / car window, a fast move). Same options as streaks.
- `shower`: a gold shower (money / value pouring back). { at, until, from, dir (-52), spread (62), speed, count, color, opacity }
- `camFlashes`: press / crowd camera flashes, 3 frames each; { small: true } = tiny pops in far stands. { rate, area | around, z, seed }
- `bubbles`: thin rings rising and wobbling; { from: point } = a stream. { density, area | around, from, height, z }
- `water`: a water surface: short horizontal light dashes twinkling, optional glitter column. { area | around, glitter: x, density, color, z }
- `impact`: a 3-frame white lift + a white-hot disc, 10 rays and a ring at the point (+ burst: 'sparks' | 'shards' | 'dust'). { at, from, flash (.32, false = none), burst, color, scale } (also `S.impact(at, where, o)`)
- `sparks`: yellow-white streaks thrown from a point with gravity and a warm glow; a burst at `at`, or crackling until `until` with { rate }. { at, until, from, count, dir + spread, rate, color, scale }
- `shards`: 42 pale-blue glass slivers flying out, spinning, falling; white-hot the first 2 frames. { at, from, count, dir + spread, life (1.6 s), flash, color, scale }
- `crack`: white polylines radiating from the hit with cross links, drawn on in 3 frames, then static. { at, from | around, size (m), width (m), dur, color }
- `zap`: a stun dart: a white streak flies from A to B leaving thin rings, then the hit. { at, from, to, dur (4 frames), color, flash, scale }
- `electric`: 3 jagged cyan-white arcs around a point, re-drawn every 2 frames, a pulsing glow. { at, until, from, radius (.07), color, scale }
- `fireworks`: ray bursts and dot rings, a new one every `every` s (0.7), 3 alive at once, in the upper sky or inside an area / around a window. { every, colors, area | around, z, depth, scale }
- `smoke`: soft round puffs: one at `at`, or a rising plume with { rate }. { at, until, from, rate, size (.035), rise, wind, color, opacity, scale }
- `steam`: 3 white ribbons rising in slow S-curves from a cup / pot (2.1 s cycle); size it to the cup (height ~2.5x a mug in close-up). { from (the rim point), height (m, .3), width, count, sway, period, color, opacity }
- `ripple`: style 'genius' (one thin white ring + a follower 3 frames later, ~0.7 frame heights in 12 frames: "he sees it" / time stops), 'water' (flat ellipses every 8 frames), 'shock' (one small fast ring). { at, until, from, style, radius, flat, every, color, alpha, reverse }
- `glint`: a white 4-point star (~30 px) popping for 5 frames on an eye, a gem, a lens, an idea. { at, from, size (px), color }
- `sparkles`: tiny warm dots and 4-point stars rising and twinkling around a point / actor (the age-jump look). { at, until, from, radius (.12), count, color, rise }
- `aura`: a big soft glow behind + a faint one in front of an actor / object, slowly pulsing, a few rising specks. { at, until, around | from, color, strength (.35), size, specks }
- `lightShaft`: 'window' (2-3 parallel soft bands on the wall), 'fan' (god rays fanning down from a hot spot), 'cone' (spot / street lamp / flashlight with a glow at the source and a floor pool). { mode, from | around, angle, spread, len, width, bands, color, alpha, z, dust, pool }
- `flicker`: a light that changes: 'lamp' (rare 2-6 frame dips), 'fluorescent' (failing tube), 'screen' (shimmer), 'blink' (LED on/off, { period, duty }), 'candle'; { target } (an object) shows / hides with it. { mode, from | around, size, color, strength, target }
- `siren`: a red / blue bar glow swapping every 4 frames and the whole picture washing red / blue. { at, until, from | around (the car: bar on its roof), wash (.6), period (8 frames), scale }
- `screenGlow`: a screen lighting a face: a cool plume above the screen and a soft light on the face ({ phone: true } = brighter, from below). { from (the screen), face (actor), color, strength, shimmer }
- `reset`: the time-loop reset: a white light grows (20 frames), a white wall of light sweeps the frame (~30 frames) and holds white: cut the next shot with trans 'flash' or 'whiteout'. { at, from, dir ('right'), sweep (1.25 s), until }
- `freeze`: time stops: the picture goes flat and cool (eased in 3 frames), a thin ripple ring runs out from `from` when time stops and back when it restarts, specks hang in the air, every field effect stops. Returns fz: fz.frozen(t), fz.k(t), fz.time(t). { at, until, from, ring: false, dust: false, restart: 'in' | 'out', strength } (also `S.freeze(o)`; `S.char(id, { free: true })` keeps moving)
- `skill`: a skill flowing from A to B in a handshake: two warm threads + specks run from A's shoulder through the joined hands (a glow pops there) into B. { from: A, to: B, at (the contact), dur (1.2 s), sideA, sideB, color, strength } (also `S.skill(A, B, o)`)
