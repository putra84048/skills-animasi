# Catalog detail — Effects

Every S.fx kind with options and timing notes. Open when adding an effect.

Dumped from the engine registries on 2026-10-23; this detail was split out of the catalog index. When this detail and the engine disagree, the engine wins.

---

## 7. Effects (`S.fx(kind, o)`; times are numbers)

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

