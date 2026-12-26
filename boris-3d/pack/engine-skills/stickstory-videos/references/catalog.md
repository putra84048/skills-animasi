# Catalog: every name a scene can use

Read from the engine's own registries on 2026-10-23 (the lab's `--dump` of PROP_REG, FX, INFO, PLACES, POSES, GESTURES,
WALKS and a dump scene for spots, camera hints, cast, faces, overlays). When a name here and the engine disagree, the
engine wins: `check_preview` warns about unknown places, props, moods, fx and info kinds (`unknown place "x": known ...`).

This file is the every-turn index: names, defaults and hard rules. Full per-item options, spots, cameras, grips and
timings live in the detail files listed under Detail Files at the end — open them with `muse.read` when you need the
exact options for one item.

## 1. Places (`S.place(name, { mood, seed, colors, ...options })`)

Spots are written `name:kind/facing`. Camera hints are `P.cam.<name>`. Doors are `P.doors.<name>.open(t, dur)`.
Every room place also has the stand spots `center`, `left`, `right` (and most `entry`); every place has `P.cam.wide`
and `P.cam.full`, stage places also `P.cam.close`.

Moods (any place; each place has its own default): `day` `dusk` `evening` `night` `candle` `alarm` (red) `violet` `blue`
`memory` (grey flashback) `dim`.

Friendly names: dining room, living room, home office, office floor, call center, hideout, laboratory, hall, entrance,
school, school corridor, hospital room, shop, store, coffee shop, car, bus stop, roof, city, parking garage, parking,
school yard, police station, interview, prison, tv studio, talkshow, nap room, table, macro, plain; sports field, pitch,
football pitch / field, soccer field / pitch, town field, playing field, sports ground, running track (all = `field`).

**Every outdoor place needs its horizon** (a sky + a far layer) at the framing you use. `stadium` is a high-angle painted
card with NO sky — a medium or close-up in front of it is a flat green wall. Sports at eye level = `field`.

Places by family (name — default mood — distinguishing feature; full options/spots/cams in Detail Files → places.md):

- Homes and work (room): `bedroom` (night, rain window, purple duvet), `hallway` (day, front + room doors),
  `homeoffice` (day, desk/monitor, blueprints), `kitchen` (day, check-cloth table, green cabinets), `livingroom`
  (evening, sofa, wall TV option), `callcenter` (night, violet windows, headset workers), `lab` (day, whiteboard,
  16-binder shelf, lab counter), `office` (night, open-plan floor, elevators, LED clock), `workshop` (night, hideout,
  pinned papers, cone lamp).
- Storybook stages (stage: one strong hue, near-black furniture, dust motes): `apartment` (night, skyline window),
  `bakery` (day, brick oven), `bathroom` (day, mint tiles, sinks), `classroom` (day, chalkboard, desk silhouettes),
  `gym` (day, lockers), `inauguration` (day, capitol, crowd with phones), `kindergarten` (day, nap room, cots),
  `stage` (day, template room — set `hue`/`colors`), `studio` (night, TV talk/debate set), `study` (day, child's study),
  `theatre` (night, red curtains, spotlight), `whiteroom` (day, bare white room), `stadium` (day, HIGH wide only —
  see horizon rule), `schoolyard` (day, red-brick school).
- Outside (room, `shadows: true`): `busstop` (night, glass shelter, bus), `field` (day, eye-level pitch WITH horizon;
  `view: 'side' | 'goal'`), `garage` (day, underground parking), `house` (dusk, gabled house), `park` (night, bench,
  lamps), `rooftop` (night, ledge + skyline), `skyline` (night, establishing view, no ground), `street` (day, shopfronts,
  bank, ATM, billboard).
- Special rooms (room): `backdrop` (plain close-up background; also `S.backdrop(...)`), `cafe` (day, counter + chalk menu;
  `kind: 'cafe' | 'shop'`), `carInterior` (day, side view or `view: 'front'`), `cell` (day, barred window, bunk),
  `corridor` (day, one-point corridor; `kind` school/hospital/office/vault/prison), `elevator` (day, cabin through open
  doors), `hospital` (day, bed on spot `bed`), `interrogation` (night, one-way mirror, hard cone lamp), `library` (day,
  tall shelves, reading table), `lobby` (night, glass wall, reception desk), `police` (day, front desk, wanted posters),
  `stairwell` (night, stairs + painted floor number), `tabletop` (day, top-down insert surface; also `S.tabletop(...)`).

## 2. Cast (`S.char(id)`; `'main'` = the project's main character)

- `you` blue-hoodie hero (default main), `rae` red-hoodie hero, `pip` little sister (top-knot, teal bow), `nora` mother
  (round glasses, cream scarf), `vera` mother (teal coat-dress, yellow belt), `hal` father (grey suit, blue tie),
  `gus` father (blue track jacket, yellow headband), `bree` girl (pink hoodie, top bun), `krane` villain (bald,
  moustache, lab coat), `sterling` boss (navy suit), `remy` call-centre worker (headset), `walt` old man (fedora,
  trench), `edna` old woman (grey bun, cream scarf), `dale` coach (green hoodie, whistle), `kit` small kid ~5 (red
  hoodie), `teo` kid ~10 (yellow tee, red cap), `zed` kid (green tee, orange beanie), `lulu` small girl (pigtail buns,
  purple dress), `ada` doctor (teal scrubs), `ivy` scientist (lab coat, square glasses), `tess` teacher (yellow dress),
  `june` young woman (white dress), `flynn` builder (hard hat), `cody` rancher (cowboy hat), `sam` graduate (gown),
  `ozzy` prisoner (striped robe), `bo` cook (toque, apron), `max` police officer, `abe` grandfather, `nell` office
  worker (red tie), `jax` teen (purple hoodie, headphones), `rook` armoured guard (helmet, no face — repeat for squads),
  `extra` / `extra-warm` / `extra-grey` / `extra-night` faceless background people.

Ages: `adult`, `teen` (0.9x), `kid`, `small` (~5), `elder` (adult body + old props): `'id@kid'`, e.g. `rae@kid`, `rae@small`.

Look object (`S.char({ ... })` or `{ base: 'id', ...changes }`): `name`, `age`, `outfit: { top, color, color2, pants,
shoes, watch, cuff, pocket, strings, hood, tie, belt, badge, lanyard, whistle, apron, hem, sleeves, inner }`, `hair`,
`hairColor`, `hairAcc`, `hat`, `hatColor`, `glasses: 'round' | 'square'`, `moustache`, `clip`, `scarf`, `rim`, `face`,
`handStyle: 'glove' | 'flat'`, `cast: 'L' | 'R'` (plaster cast on that forearm in every framing), `sling: true` (cast arm
in sling; other hand does holds/gestures), `castColor`, `slingColor`. Per shot: `S.char('abe', { cast: 'L', sling: true })`;
for a whole stretch, one look in models.js. Full tops/hair/hats lists and rim hex colours: Detail Files → cast.md.

Identity rule: one saturated signature colour on the top + at most 1-2 accessories; the same look in every shot.

## 3. Poses, gestures and walks

Standing poses (`a.pose(name)`, `S.char(id, { pose })`): `stand`, `armsCrossed`, `handsOnHips`, `thinking`, `handsOnHead`,
`cheer`, `armsUp`, `shrug`, `cower`, `facepalm`, `point`, `present`, `explain`, `fidget`, `handsBack`, `pockets`, `wave`,
`fist`, `bow`, `stretch`. Seated poses (`posture` of `sit`): `upright`, `slumped`, `leanTable`, `headInHands`, `typing`,
`eating`, `phoneLap`.

Gestures (`a.gesture(name)`): `wave`, `point` (aim with `a.point(target)`), `reach`, `shrug`, `crossArms`, `thinking`
(= `chin`), `facepalm`, `handsOnHead` (snaps on in 2 frames), `fistPump`, `cheer`, `celebrate`, `clap`, `cower`,
`handsOnHips`, `fidget`, `talk` (= `explain`), `present`, `armsUp`, `stretch`, `bow`, `laugh`, `headScratch`, `fist`.
`hold` in the options is SECONDS (`{ hold: 1.2 }`), `until` is an end time; `side: 'L' | 'R'` for one-handed ones.
In/hold/out frame counts per gesture: Detail Files → poses-gestures-walks.md.

Walks (`a.walk(to, at, { style })`) — frames a step: `normal` 8.7 (default), `medium` 7.5, `brisk` 5, `slow` 10,
`tired` 8.7, `sad` 10, `sneak` 9, `kid` 5.8 (kid default), `elderly` 10, `jog` 4.5, `run` 3.5, `kidRun` 4.2.

## 4. Faces and hands

Expressions (`a.face(name)`, `face:` option): `neutral` (default), `bored`, `oh`, `talk`, `calm`, `sigh`, `sleepy`,
`tired`, `smile`, `content`, `happy`, `laugh`, `ha`, `grin`, `evil`, `smug`, `smirk`, `scheming`, `wink`, `winkHappy`,
`love`, `surprised`, `shock`, `shocked`, `scared`, `panic`, `worried`, `nervous`, `sad`, `teary`, `cry`, `sob`, `weep`,
`happyTears`, `joyTears`, `angry`, `mad`, `determined`, `frustrated`, `pained`, `sideEye`, `thinking`, `confused`,
`disgust`, `genius`, `dazed`, `blank`, `none`. Aliases: scheme, shocked2, joy, glad, upset, crying, fear, afraid,
annoyed, proud, excited, laughing, terrified, thinking2, idle, default. What each face looks like, and custom faces
from parts (`eyes`/`brows`/`mouth`/`extras`): Detail Files → faces-hands.md.

Hand-insert poses (`RIG.Hand(look, { pose })`, `h.setPose(name)`): flat, open, fist, point, press, grip, pinch, pen,
hold-phone, phone-pov, phone-ear, hold-cup, sheet, clasp, dangle, cup, wave, shake / shakeWrap, holdOpen, pinky /
pinkyHook / pinkyHookUp. Two-hand close-ups — one call each, never two hand cards on one spot: `S.handshake(a, b)`,
`S.handhold(a, b)`, `S.fistBump(a, b)`, `S.pinkyPromise(a, b)` (build shakes with `S.hand(null, { shake: 'who' })` / `S.handshake(a, b)`).

## 5. Props (`S.prop(name, o)`, `a.hold(name)`)

Every prop also takes `scale`, `facing`, `mood`, `style` ('flat' | 'outline' | 'silhouette'), `tint`, `color`, `seed`,
`detail`. ORIGIN = where `at: [x, y, z]` puts a wall thing (default: its bottom centre on the floor); per-prop origins
(ceiling, rod, board, centre…) are in Detail Files → props.md.

Friendly names: kitchenChair, diningChair, swivelChair, barStool, parkBench, lockerBench, couch, hospitalBed, singleBed,
kitchenTable, diningTable, coffeeTable, officeDesk, schoolDesk, bar, bookshelf, lamp (tableLamp), smartphone, cellphone,
computer, screen (monitor), notepad, document (paper), letter (envelope), note (stickyNote), coffee (mug with steam),
police (policeCar), bicycle, streetLight, trash, gift, cash, photo, drawing, blueprint, frame, wallClock, deskClock,
cabinet, fireHydrant, trafficCone, teddyBear, sedan, motorcycle.

Tags (full prop-by-prop options, grips and points in Detail Files → props.md): furniture (chair, stool, bench, sofa,
armchair, bed, table, desk, counter, shelf, wardrobe, rug, floorLamp, tableLamp, deskLamp, pendant, cot), handheld (mug, cup, glass, bottle,
jar, book, notebook, paper, envelope, pen/pencil/marker, keys, wallet, card, money/coins, watch, glasses, bag/backpack,
suitcase/briefcase, box/giftBox, umbrella, toy/teddy, ball, guitar, flashlight, lighter, stunGun, baton, phone, tablet,
camera, microphone), kitchen (plate, bowl, pot, pan, kettle, cutlery, fridge, stove, wallCabinet, hood, spiceRack,
dishRack, tiles…), food (`food`, `cake`), office (stickyNote, waterCooler, filingCabinet, trashCan), tech (chip, laptop,
keyboard, mouse, monitor, tv, printer, router), home (candle, sink, wheel, washer, fan, alarmClock, plant, door), wall
(ledClock, lightSwitch, curtains, clock, calendar, pictureFrame, mirror, whiteboard, blackboard, coatRack, bunting,
stringLights), medical / cleaning / sports / tools / stage / lab / school (stethoscope, heartMonitor, bucket, mop,
trophy, wrench, flag, piano, podium, microscope, lockers, globe…), vehicle (car, policeCar, taxi, van, ambulance, bus,
bike, scooter/motorbike), street (lampPost, trafficLight, sign, hydrant, mailbox, bin, cone, barrier, atm, tree, hedge),
animal (`dog` — poses stand/run/jump/sit/bark, grips body/collar/leash; `bird` = `pigeon`).

Default grips (`a.hold(prop, { grip })` to choose): phone/smartphone/remote/card/ticket → `phone-look`; mug/cup/coffee/tea
→ `mug`; glass/flute/wine/bottle → `glass`; book → `book`; notebook/paper/sheet/letter/drawing/photo → `sheet`; box/parcel/
package → `box`; gift/present → `gift`; bag/briefcase/suitcase/handbag → `bag`; jar/can → `jar`; marker → `marker`;
pen/pencil → `pen`; tool/wrench/hammer/torch/flashlight/gun → `tool`; sign/placard → `sign`; apple/sandwich/burger/key(s)/
money/cash/wallet → `food`; ball → `ball`. Others: `phone-ear`, `phone-show`, `phone-text`, `sip`, `rifle`, `hang`.
Anything else: `mug`.

## 6. Information graphics (`S.info(kind, o)`)

Kinds: `terminal` (typed terminal), `number` (big number/statement), `title` ('What if you…?' over the shot; also
`S.title`), `endcard` (closing card; also `S.endcard`), `news` (broadcast graphics), `cctv` (`iq` grey grain or `cam`
colour), `document` (handwritten paper fading in ahead of words), `note` (sticky/handwritten note), `calendar` (month
page, marked days), `card` (score/test card), `statbox` (in-world stat box), `chart` (bell/line/bars/vote/gauge),
`phone` (flat UI screen), `sign` (big-words card), `worldmap` (Natural Earth; places by name from
`lib/info/world.js` PLACES or `[lon, lat]`), `citygrid` (red-on-black street grid), `floorplan` (amber office plan),
`building` (wireframe tower), `network` (graph), `diagram` (blueprint drawings), `split` (two panels, torn divider;
also `S.split`). Options per kind: Detail Files → info-graphics.md.

## 7. Effects (`S.fx(kind, o)`; times are numbers)

Kinds: `dust`, `rain`, `drops` (on window glass), `snow`, `confetti`, `bokeh`, `streaks`, `speedLines`, `shower` (gold),
`camFlashes`, `bubbles`, `water`, `impact`, `sparks`, `shards`, `crack`, `zap`, `electric`, `fireworks`, `smoke`, `steam`
(size ~2.5x a mug in close-up), `ripple` (genius/water/shock), `glint`, `sparkles`, `aura`, `lightShaft` (window/fan/
cone), `flicker` (lamp/fluorescent/screen/blink/candle), `siren`, `screenGlow`, `reset` (time-loop reset — cut next shot
with trans `flash`/`whiteout`), `freeze` (time stops; also `S.freeze(o)`, `S.char(id, { free: true })` keeps moving),
`skill` (handshake flow A→B; also `S.skill(A, B, o)`). Options per kind: Detail Files → effects.md.

## 8. Overlays, themes, HUD kinds

Overlays (`S.<name>`): pill, options, label, counter, plusminus (= icon), tag, stat, timer, ring, clock, elapsed,
checklist, stamp (banned), warning, typed: engine_api.md §9. Pill / tag themes: `fact` (gold, default), `danger` (red),
`success` (green), `gadget` (blue), `predict` (violet), `neutral` (white), `chosen` (amber fill), `navy`, `amber`,
`money`, `muted`. HUD kinds (models.js `UI.hud([...])`): counter, label, icon, checklist, timer, ring, clock. Pills, tags
and the other overlays are kept inside the picture (never over the letterbox bars); `pos: 'bottom'` rows stack upward.

## 9. Camera kinds and framings

Kinds: auto (= creep), static, nudge, nudgeOut, push, pull, pushBig, threat, stepPush, punch, crash, pullReveal,
pushInto, zoomThrough, truck, follow, pan, linearPan, tilt, keys. Framings: ecu, cu, mcu, ms, mls, ls (= full), ws, vws,
ews, `{ h }`. Transitions: cut, dissolve, quick, flash, whiteout, black, match (whip / zoom / push exist but are not in
the style).

## Detail Files

- `~/workspace/custom-skills/boris-3d/catalog-detail/places.md` — every place with full description, mood/custom options, spots, cameras, doors. Open with `muse.read` when placing a scene in a named place or checking its spots/cams.
- `~/workspace/custom-skills/boris-3d/catalog-detail/cast.md` — full cast table (`id` → who), look-object fields, tops/hair/hats lists, rim colours. Open when choosing a character id or building a custom look.
- `~/workspace/custom-skills/boris-3d/catalog-detail/poses-gestures-walks.md` — pose names, gesture in/hold/out frame table, walk-style notes. Open when timing a gesture or choosing a walk style.
- `~/workspace/custom-skills/boris-3d/catalog-detail/faces-hands.md` — full expression list with visuals, custom-face parts, hand-insert poses, two-hand close-up calls. Open when setting a face or a hand close-up.
- `~/workspace/custom-skills/boris-3d/catalog-detail/props.md` — every prop by tag with options, origins, grips and points. Open when placing or holding a prop.
- `~/workspace/custom-skills/boris-3d/catalog-detail/info-graphics.md` — every `S.info` kind with its options. Open when building an info graphic.
- `~/workspace/custom-skills/boris-3d/catalog-detail/effects.md` — every `S.fx` kind with options and timing notes. Open when adding an effect.
