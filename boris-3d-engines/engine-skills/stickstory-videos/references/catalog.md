# Catalog: every name a scene can use

Read from the engine's own registries on 2026-10-23 (the lab's `--dump` of PROP_REG, FX, INFO, PLACES, POSES, GESTURES,
WALKS and a dump scene for spots, camera hints, cast, faces, overlays). When a name here and the engine disagree, the
engine wins: `check_preview` warns about unknown places, props, moods, fx and info kinds
(`unknown place "x": known ...`).

This file keeps the rules and the name indexes. Per-place spots/cameras/options, per-prop options, gesture timings and
info/fx option specs live in the detail files listed at the end — open one only when you need that level of detail.

## Places (`S.place(name, { mood, seed, colors, ...options })`)

Format in the detail file: name (family, default mood): what it is, its options, spots (name:kind/facing), camera
hints (`P.cam.<name>`) and doors (`P.doors.<name>.open(t, dur)`). Every room place also has the stand spots `center`,
`left`, `right` (and most `entry`); every place has `P.cam.wide` and `P.cam.full`, stage places also `P.cam.close`.

Moods (any place; each has its own default): `day` `dusk` `evening` `night` `candle` `alarm` (red) `violet` `blue`
`memory` (grey flashback) `dim`. Friendly names: dining room, living room, home office, office floor, call center,
hideout, laboratory, hall, entrance, school, school corridor, hospital room, shop, store, coffee shop, car, bus stop,
roof, city, parking garage, parking, school yard, police station, interview, prison, tv studio, talkshow, nap room,
table, macro, plain; sports field, pitch, football pitch / field, soccer field / pitch, town field, playing field,
sports ground, running track (all = `field`, the eye-level pitch with a horizon).

**Every outdoor place needs its horizon** (a sky + a far layer) at the framing you use: `stadium` is a high-angle
painted card with NO sky — a medium or close-up in front of it is a flat green wall (video 02's town field). Sports at
eye level = `field`.

Place names by family:

- Homes and work (room): `bedroom` `hallway` `homeoffice` `kitchen` `livingroom` `callcenter` `lab` `office` `workshop`
- Storybook stages (stage: one strong hue, near-black furniture, dust motes): `apartment` `bakery` `bathroom`
  `classroom` `gym` `inauguration` `kindergarten` `stage` `studio` `study` `theatre` `whiteroom` `stadium` `schoolyard`
- Outside (room, `shadows: true`): `busstop` `field` `garage` `house` `park` `rooftop` `skyline` `street`
- Special rooms (room): `backdrop` `cafe` `carInterior` `cell` `corridor` `elevator` `hospital` `interrogation`
  `library` `lobby` `police` `stairwell` `tabletop`

Notes that change framing choices: `field` has `view: 'side'` (default) and `view: 'goal'`; `kitchen` cam `wide` is
the back wall, NOT the table — use `full` for the whole room incl. the table; `hospital` patient goes on spot `bed`
(`S.char(id, { lie: 'bed' })`).

## Cast (`S.char(id)`; `'main'` = the project's main character)

Ids: `you` (blue-hoodie hero, default main), `rae`, `pip`, `nora`, `vera`, `hal`, `gus`, `bree`, `krane`, `sterling`,
`remy`, `walt`, `edna`, `dale`, `kit`, `teo`, `zed`, `lulu`, `ada`, `ivy`, `tess`, `june`, `flynn`, `cody`, `sam`,
`ozzy`, `bo`, `max`, `abe`, `nell`, `jax`, `rook`, and faceless `extra`, `extra-warm`, `extra-grey`, `extra-night`.
Who each one is, ages (`adult`, `teen` 0.9x, `kid`, `small` ~5, `elder`; `'id@kid'`), the full look object
(outfit/hair/hat/glasses/cast/sling fields), tops/hair/hats lists and rim colours are in the cast detail file.

Identity rule: one saturated signature colour on the top + at most 1–2 accessories; the same look in every shot.

## Poses, gestures, walks, faces

Poses (`a.pose(name)`, `S.char(id, { pose })`): standing `stand` `armsCrossed` `handsOnHips` `thinking` `handsOnHead`
`cheer` `armsUp` `shrug` `cower` `facepalm` `point` `present` `explain` `fidget` `handsBack` `pockets` `wave` `fist`
`bow` `stretch`; seated (posture of `sit`) `upright` `slumped` `leanTable` `headInHands` `typing` `eating` `phoneLap`.

Gestures (`a.gesture(name)`): `wave` `point` `reach` `shrug` `crossArms` `thinking` (= `chin`) `facepalm`
`handsOnHead` `fistPump` `cheer` `celebrate` `clap` `cower` `handsOnHips` `fidget` `talk` (= `explain`) `present`
`armsUp` `stretch` `bow` `laugh` `headScratch` `fist`. In/hold/out frame timings are in the detail file. `hold` in the
options is SECONDS (`{ hold: 1.2 }`), `until` an end time; `side: 'L' | 'R'` for one-handed ones; `a.point(target)`
aims `point`.

Walks (`a.walk(to, at, { style })`): `normal` (default) `medium` `brisk` `slow` `tired` `sad` `sneak` `kid` (default
for kids) `elderly` `jog` `run` `kidRun`. Frames-per-step and what each style looks like: detail file.

Faces (`a.face(name)`, `face:` option): `neutral` (default) `bored` `oh` `talk` `calm` `sigh` `sleepy` `tired` `smile`
`content` `happy` `laugh` `ha` `grin` `evil` `smug` `smirk` `scheming` `wink` `winkHappy` `love` `surprised` `shock`
`shocked` `scared` `panic` `worried` `nervous` `sad` `teary` `cry` `sob` `weep` `happyTears` `joyTears` `angry` `mad`
`determined` `frustrated` `pained` `sideEye` `thinking` `confused` `disgust` `genius` `dazed` `blank` `none`, plus
aliases (scheme, shocked2, joy, glad, upset, crying, fear, afraid, annoyed, proud, excited, laughing, terrified,
thinking2, idle, default). Custom faces from parts (eyes/brows/mouths/extras) and hand-insert poses: detail file.

Two-hand close-ups (engine_api.md §13), one call each — never two hand cards on one spot: `S.handshake(a, b, { pump })`,
`S.handhold(a, b, { at, squeeze, up })`, `S.fistBump(a, b, { at })`, `S.pinkyPromise(a, b, { at, pump })`.

## Props (`S.prop(name, o)`, `a.hold(name)`), by tag

Every prop also takes `scale`, `facing`, `mood`, `style` ('flat' | 'outline' | 'silhouette'), `tint`, `color`, `seed`,
`detail`. ORIGIN = where `at: [x, y, z]` puts a wall thing (default: its bottom centre on the floor); some props
state a different origin in the detail file (e.g. `pendant` at the ceiling, `wallCabinet`/`tiles` bottom centre).

Friendly names: kitchenChair, diningChair, swivelChair, barStool, parkBench, lockerBench, couch, hospitalBed,
singleBed, kitchenTable, diningTable, coffeeTable, officeDesk, schoolDesk, bar, bookshelf, lamp (tableLamp),
smartphone, cellphone, computer, screen (monitor), notepad, document (paper), letter (envelope), note (stickyNote),
coffee (mug with steam), police (policeCar), bicycle, streetLight, trash, gift, cash, photo, drawing, blueprint,
frame, wallClock, deskClock, cabinet, fireHydrant, trafficCone, teddyBear, sedan, motorcycle.

Tags (per-prop options in the props detail file): furniture (chair, officeChair, schoolChair, stool, bench, sofa,
armchair, bed, table, desk, counter, nightstand, shelf, wardrobe, rug, floorLamp, tableLamp, deskLamp, pendant, cot);
handheld (mug, cup, glass, bottle, jar, book, notebook, paper, envelope, pen/pencil/marker, keys, wallet, card, money,
coins, watch, glasses, bag/backpack, suitcase/briefcase, box/giftBox, umbrella, toy/teddy, ball, guitar, flashlight,
lighter, stunGun, baton, phone, tablet, camera, microphone); kitchen (plate, bowl, pot, pan, kettle, knife/spoon/fork,
rollingPin, cuttingBoard, wallCabinet, hood, spiceRack, dishRack, tiles, fridge, stove); food (`food`, `cake`);
office (stickyNote, waterCooler, filingCabinet, trashCan); tech (chip, laptop, keyboard, mouse, monitor, tv, printer,
router); home (candle, sink, wheel, washer, fan, alarmClock, plant, door); wall (ledClock, lightSwitch, curtains,
clock, calendar, pictureFrame, mirror, whiteboard, blackboard, coatRack, bunting, stringLights); medical (stethoscope,
syringe, pillBottle, heartMonitor, aed, ivStand); cleaning (bucket, mop, broom); sports (trophy, medal, stopwatch,
whistle, racket); tools (wrench, screwdriver, hammer, tweezers, toolbox); stage (flag, piano, podium/lectern);
lab (microscope, testTubes); school (lockers, globe); vehicle (car, policeCar, taxi, van, ambulance, bus, bike,
scooter/motorbike); street (lampPost, trafficLight, sign, hydrant, mailbox, bin, cone, barrier, atm, tree, hedge);
animal (`dog`, `bird` = `pigeon`).

Default grips (`a.hold(prop, { grip })` to choose): phone/smartphone/remote/card/ticket → `phone-look`;
mug/cup/coffee/tea → `mug`; glass/flute/wine/bottle → `glass`; book → `book`; notebook/paper/sheet/letter/drawing/
photo → `sheet`; box/parcel/package → `box`; gift/present → `gift`; bag/briefcase/suitcase/handbag → `bag`;
jar/can → `jar`; marker → `marker`; pen/pencil → `pen`; tool/wrench/hammer/torch/flashlight/gun → `tool`;
sign/placard → `sign`; apple/sandwich/burger/key(s)/money/cash/wallet → `food`; ball → `ball`. Others: `phone-ear`,
`phone-show` (screen to the camera), `phone-text` (both hands), `sip`, `rifle` (both hands, diagonal), `hang` (arm
down, the prop dangles). Anything else: `mug`.

## Information graphics (`S.info(kind, o)`)

Kinds: `terminal` `number` `title` `endcard` `news` `cctv` `document` `note` `calendar` `card` `statbox` `chart`
`phone` `sign` `worldmap` `citygrid` `floorplan` `building` `network` `diagram` `split`. Option specs per kind (and
world-map place names / `[lon, lat]`) are in the info/fx detail file. `S.title(lines, o)`, `S.endcard(o)` and
`S.split(left, right, o)` are the direct-call forms.

## Effects (`S.fx(kind, o)`; times are numbers)

Kinds: `dust` `rain` `drops` `snow` `confetti` `bokeh` `streaks` `speedLines` `shower` `camFlashes` `bubbles`
`water` `impact` `sparks` `shards` `crack` `zap` `electric` `fireworks` `smoke` `steam` `ripple` `glint` `sparkles`
`aura` `lightShaft` `flicker` `siren` `screenGlow` `reset` `freeze` `skill`. Option specs per kind: info/fx detail
file. `freeze` returns `fz: fz.frozen(t), fz.k(t), fz.time(t)` and `S.char(id, { free: true })` keeps moving;
`reset` pairs with a `flash`/`whiteout` transition cut.

## Overlays, themes, HUD kinds

Overlays (`S.<name>`): pill, options, label, counter, plusminus (= icon), tag, stat, timer, ring, clock, elapsed,
checklist, stamp (banned), warning, typed: engine_api.md §9. Pill / tag themes: `fact` (gold, default), `danger`
(red), `success` (green), `gadget` (blue), `predict` (violet), `neutral` (white), `chosen` (amber fill), `navy`,
`amber`, `money`, `muted`. HUD kinds (models.js `UI.hud([...])`): counter, label, icon, checklist, timer, ring,
clock. Pills, tags and the other overlays are kept inside the picture (never over the letterbox bars);
`pos: 'bottom'` rows stack upward.

## Camera kinds and framings

Kinds: auto (= creep), static, nudge, nudgeOut, push, pull, pushBig, threat, stepPush, punch, crash, pullReveal,
pushInto, zoomThrough, truck, follow, pan, linearPan, tilt, keys. Framings: ecu, cu, mcu, ms, mls, ls (= full), ws,
vws, ews, `{ h }`. Transitions: cut, dissolve, quick, flash, whiteout, black, match (whip / zoom / push exist but are
not in the style).

## Detail Files

- `detail/places.md` — §1 in full: every place's description, options, spots, camera hints and doors. Open with
  `muse.read` when placing a scene in a specific room/stage/outside/special place, or when you need exact spot names.
- `detail/cast-poses-faces.md` — §2–5 in full: cast table (who each id is), look-object fields, tops/hair/hats lists,
  rim colours, gesture timing table, walk styles table, face expressions/aliases, custom-face parts, hand-insert
  poses. Open with `muse.read` when casting, dressing a character, or timing a gesture/walk.
- `detail/props.md` — §6 in full: every prop by tag with its options, variants, grips and origin notes. Open with
  `muse.read` when dressing a set or choosing how a prop is held.
- `detail/info-fx.md` — §7–8 in full: every `S.info` kind and `S.fx` kind with its option spec. Open with
  `muse.read` when building a graphic overlay or an effect.
