# School, space, tools and vehicle props

Prop catalog entries. Use `S.prop(name, ...)`; see the main props doc for placement conventions and reserved option names.

## school (5)
- `book`: hardback book lying flat (o.text title, o.color)
- `book_stack`: stack of books (o.count)
- `chalkboard`: green chalkboard with wooden frame and chalk tray (o.text); userData.screen
- `school_chair`: plastic school chair on a tube frame, seat .46 m
- `school_desk`: school desk with book tray, top .75 m

## space (17)
- `airlock-door`: an airlock: a wall piece with a rounded hatch door, hazard-striped frame, wheel handle, status lamp and keypad (state: "locked" | "open"; open: 0..1). userData.door, lamp, setOpen(k) slides the door into the wall
- `asteroid`: a tumbling potato-shaped asteroid with craters (size: length m, default 3; spin rad/s, default .25; seed). Centre at origin
- `comet`: a comet: icy nucleus in a glowing coma with a long blue-white tail streaming toward -z (size: nucleus m, default 1.2; tail length = 14 x size). Centre at origin
- `crater`: a crater: a raised rim around a shallow bowl on flat ground (r: rim radius, default 3; color matches the ground). Walkable (solid: false)
- `crew-capsule`: a cone-shaped crew capsule on its heat shield (d: base diameter, default 4; chutes: three parachutes above it, for splashdowns). userData.hatch
- `gas-giant`: a banded gas giant with a storm spot and a tilted ring (r default 5; ring: false to drop it; colors: band palette; spin). Centre at origin
- `lunar-lander`: a lunar lander on four legs: gold-foil descent stage, silver crew cabin with windows, ladder on the front leg (size: scale, default 1 = 6.6 m tall). userData.cabin (the ascent stage)
- `moon-rocks`: a small cluster of rounded grey moon rocks (color, n, seed; ~1.3 m wide)
- `planet-earth`: an Earth-like planet with oceans, green and tan continents, ice caps, a cloud layer and a blue atmosphere glow (r default 3; spin rad/s; seed: other continents). Centre at origin
- `planet-red`: a rusty red desert planet with dark plains, craters and a white polar cap, thin pink haze (r default 3; spin; seed). Centre at origin
- `rocket`: a rocket standing on its launch pad with a service tower (h: height of the rocket in m, default 30; pad, tower, color accent, body colour, name: side text). userData.ship lifts off (move it), exhaustAt
- `rover`: a six-wheeled planetary rover with a camera mast that has two lens eyes, dish antenna and power unit (scale; 3 m long). userData.wheels (spin on x), head (the mast camera, turn it)
- `satellite`: a satellite floating (centre at origin): gold-foil body, two solar wings facing +z, dish on top (size scale; 12 m span; spin: roll speed rad/s)
- `small-moon`: a small grey moon covered in craters (r default 1.5; userData.spin rad/s, default .15; seed). Centre at origin
- `space-flag`: an expedition flag on a pole with a top bar (no wind needed; colors: [field, emblem], text: a word under the emblem, wind: true to ripple). 2.6 m
- `space-helmet`: a white space helmet with a gold reflective visor on a display stand (1.4 m). Without the stand: stand: false (helmet sits on y = 0, 0.45 m)
- `station-module`: a space-station module floating (centre at origin), long along x, windows on its +z side, docking ring at +x, solar panels above and below (len default 9; panels)

## tools (6)
- `broom`: broom standing on its bristles (grip at 1.0 m)
- `bucket`: plastic bucket with wire handle (o.water)
- `hammer`: claw hammer lying on its side
- `ladder`: A-frame step ladder 1.5 m
- `toolbox`: metal toolbox with carry handle
- `wrench`: open-end / ring spanner lying flat

## travel (1)
- `suitcase`: hard-shell rolling suitcase (o.handle: telescopic handle up)

## vehicle (16)
- `ambulance`: ambulance van 5.4 m: white box, red stripe, plus emblem, light bar (o.flash)
- `bicycle`: bicycle 1.75 m along z (o.color frame), seat .96, grip on the bar
- `bus`: city bus 10 m: window band, doors on -x, destination sign (o.text, o.lit), o.color, o.color2
- `car`: chunky car 3.9 m (o.color, o.lit headlights), top = roof
- `fire-truck`: fire engine 8 m: lockers, ladder, hose reel, light bar (o.flash)
- `helicopter`: helicopter: bubble cabin, tail boom, skids, 8.6 m rotor (o.color, o.spin); userData.rotor
- `hot-air-balloon`: hot-air balloon ~10 m: striped envelope, wicker basket (top = basket floor), burner flame (o.lit, o.color, o.color2)
- `motorbike`: motorbike 2 m along z: tank, seat .86, chrome pipe (o.color, o.lit)
- `motorboat`: motorboat 5 m: windscreen, seats, outboard motor (o.color); waterline
- `plane`: small high-wing propeller plane 6.5 m, wings 8.6 m, on its wheels (o.color, o.accent, o.spin); userData.prop
- `police-car`: navy and white police car with light bar (o.flash animates it, o.text)
- `rowboat`: hollow wooden rowboat 3 m with seats and oars; keel at y 0, userData.waterline (sink it to that in water)
- `sailboat`: sailboat 5.5 m, mast ~7.4 m, mainsail + jib, cabin (o.color hull, o.sail); waterline
- `taxi`: yellow taxi with checker band and roof sign (o.text, o.lit)
- `train-carriage`: train carriage 12 m on two bogies: window row (o.lit), doors, roof (o.color, o.color2)
- `truck`: delivery truck 7.2 m: cab + cargo box with an invented name (o.text, o.color cab, o.box)
