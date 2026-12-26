# Prop detail — home, kitchen, lab, light, machine

Prop lines for the categories below. Use `S.prop(name, {...})`; see `props.md` for conventions and reserved option names.

## home (4)
- `fan`: pedestal fan with wire cage (o.desk: small desk fan; userData.spin rotates z)
- `light_switch`: wall light switch at 1.15 m (o.lit false = switched off)
- `radiator`: column radiator against the wall (o.count sections)
- `smoke_alarm`: smoke alarm with red LED on the wall at 2.3 m (o.ceiling: on the ceiling, o.lit false)

## kitchen (16)
- `bottle`: labelled bottle (o.kind water|soda|wine|juice, o.text)
- `bowl`: ceramic bowl (o.fill soup|cereal|none)
- `cereal_box`: printed cereal box with an invented brand (o.text, o.color)
- `fridge`: two-door fridge with a note and magnets (o.open 0..1 shows lit shelves with food)
- `fruit_bowl`: bowl of apples, orange, grapes and bananas
- `glass`: drinking glass (o.fill water|milk|juice|soda|empty)
- `jar`: glass jar with lid and label (o.kind jam|honey|pickles, o.text)
- `kettle`: stovetop kettle with arched handle and spout
- `microwave`: microwave with a green clock display (o.text, o.lit: running)
- `mug`: ceramic mug of coffee (o.fill coffee|tea|cocoa|milk|none, o.print smile|heart|none, o.text)
- `pan`: frying pan with long handle (o.food "egg")
- `plate`: white dinner plate with a coloured rim line
- `pot`: cooking pot with handles and lid (o.lid false)
- `sink`: kitchen sink unit: cabinet, worktop with a steel basin, gooseneck tap
- `stove`: cooker with four burners and an oven (o.lit: glowing burner + oven light)
- `toaster`: retro toaster with two slices popping up (o.toast false)

## lab (16)
- `battery`: battery cell standing on its minus end (AA 5 cm; o.big: true is a fat D cell 6 cm): black body, copper top band with a +, metal nub. o.color band
- `battery_big`: car battery (26 cm): black box, red + and black - terminals, carry handle, yellow "12V" label, charge-eye light
- `battery_meter`: big battery charge indicator as a 3D object (0.5 m wide, stands upright): white rounded casing, five glowing segments red -> amber -> green with the level. o.level 0..1 (.8), o.charging: true adds a lightning bolt. userData.level(k), fill(k0, k1, t0, t1) animates deterministically
- `beaker`: glass lab beaker (12 cm) with coloured liquid and white measuring marks. o.liquid colour, o.fill 0..1, o.glow: true makes the liquid glow
- `bunsen_burner`: Bunsen burner (15 cm) with a flickering blue flame and an orange gas hose; o.flame: false turns it off
- `circuit_board`: green circuit board lying flat (22 cm): gold traces, a big chip, small chips, capacitors, resistors, header pins and a lit LED
- `flask`: conical lab flask (18 cm) half full of coloured liquid; o.bubbles: true makes bubbles rise, o.glow: true makes the liquid glow. o.liquid colour, o.fill 0..1
- `gear`: a single chunky gear standing on its teeth, facing +z (o.r radius .12, o.teeth 16, o.color, o.spin rad/s)
- `gears`: three meshing gears (brass, steel, copper) on a wooden backboard (0.5 m wide, stands upright); they turn together with correct ratios (o.spin rad/s of the big gear, 0 stops them). userData.gears [{ mesh, n }]
- `lightbulb`: classic light bulb (13 cm, stands on its screw cap; scale it up for a big "idea" bulb). o.lit (default true): warm glowing glass + a point light (userData.light); off: clear glass showing the filament. o.intensity, o.range. userData.set(on)
- `magnet`: red horseshoe magnet with steel tips (17 cm), standing on its tips (U opening down). o.color
- `magnifying_glass`: magnifying glass (24 cm): wooden handle, brass rim, clear lens with a glint; stands on its handle end (origin) with the lens up, o.flat lays it on a table. userData.lens
- `microscope`: lab microscope (40 cm), its side profile toward +z (arm on the left, eyepiece tube leaning right): cream body, black tube, objective turret, stage with a slide, lit lamp, focus knobs
- `petri_dish`: petri dish (9 cm) with amber agar and coloured bacteria colonies; o.lid: true adds the clear lid
- `test_tube_rack`: wooden test-tube rack with five glass tubes of coloured liquids (26 cm). o.colors [5], o.n
- `wrist_gadget`: chunky wrist gadget with a 2-line amber LED dot-matrix display, three buttons and a dial, on a thick black strap (stands on its strap, display toward +z). o.lines [2]. userData.screen/draw(fn)/set(line1, line2)

## light (4)
- `bulb`: bare bulb on a cord from the ceiling (o.ceiling 3, o.drop 1); userData.pivot swings it, userData.light
- `desk_lamp`: articulated desk lamp with a lit head + point light
- `floor_lamp`: floor lamp with a glowing drum shade + point light (o.lit false = off, o.intensity)
- `pendant_lamp`: pendant lamp with a dome shade glowing underneath (o.color, o.ceiling, o.drop); userData.pivot swings

## machine (15)
- `antenna_tower`: radio / cell antenna lattice tower (o.h, default 6 m): three red and white legs, cross bracing, panel antennas, a small dish and a blinking red beacon on top
- `atm`: cash machine kiosk "CASH 24" (1.72 m): lit header, recessed screen with side keys, sloped keypad, glowing card slot, cash slot with a bill stack. o.page: welcome | pin | amount | cash. userData.screen/draw(fn)/page(name, o), cash (bill stack mesh: animate its position.z to dispense)
- `ball_machine`: vertical pin-board ball machine "BALL RUSH" (original, 1.86 m on its stand): round glass playfield with brass pins, silver balls launched up a rail and bouncing down through the pins, centre slot display, chasing border lights, ball tray. o.balls (moving balls, 10), o.color. userData.feature(text) sets the centre display
- `cash_register`: shop cash register (0.42 m wide, on a counter): cream body, sloped keys, glowing green amount display on a post, drawer with bills and coins. o.amount. userData.drawer, open(k 0..1), set(amount), screen/draw(fn)
- `cctv_camera`: security camera on a wall bracket (origin on the floor at the wall, back at z = 0, mounted at o.h = 2.4 m): white housing with a sun hood, lens, blinking red light. o.sweep: true pans it slowly. userData.head (pivot: aim it)
- `claw_machine`: claw crane machine "GRAB-O" (1.95 m, 0.82 m wide): glass case full of round plush prizes, a claw on a gantry, lit marquee, joystick and button. o.color. userData.setClaw(x, z, drop, open): x, z -1..1 across the case, drop 0..1, open 0..1; userData.claw (group)
- `control_panel`: control room console desk (1.3 m wide, 1.4 m tall at the back): sloped panel with knobs, toggles, sliders, blinking lamps, a big red button, an oscilloscope and a radar, upright back panel with a status map screen. userData.screen/draw(fn) (the big screen), redButton (mesh), lamps (materials)
- `elevator_panel`: elevator button panel, wall-mounted (origin on the floor at the wall, back at z = 0, panel centre ~1.25 m): floor display with arrow, two columns of round numbered buttons that light up one by one, alarm bell. o.floors (12), o.style: steel | brass, o.lit colour or o.rainbow, o.pressed [floors lit at start], o.h (panel centre). userData.light(n, on, colour) (n = floor number or "bell"), press(n, on), lightAll(on), floor(n, dir), buttons
- `led_counter`: LED number board with red seven-segment digits (data as a physical object: jackpots, prices, counters). o.digits (8), o.value, o.prefix ("$"), o.color, o.label (title band above, e.g. "JACKPOT"), o.pole: true puts it on a 2.2 m pole sign. Origin on the floor. userData.set(v), count(from, to, t0, t1, ease) animates deterministically, screen/draw(fn)
- `satellite_dish`: satellite dish on a pole (1.45 m, dish 0.9 m across): white parabolic dish tilted to the sky, feed arm with the receiver. o.tilt (radians up), o.color. userData.dish (pivot: aim it)
- `server_rack`: data-centre server rack (2 m tall): twelve servers with drive bays and blinking green / amber / blue LEDs, vented top. o.color
- `signal_box`: roadside traffic-signal controller cabinet (1.4 m): grey-green metal box on a concrete plinth, door with handle and lock, vents, warning sticker, ID plate
- `slot_machine`: casino slot machine "SUPER SPIN" (2.07 m with its arched topper, 0.74 m wide; a stool in front makes it playable): three real spinning reels behind glass with a payline, chasing topper bulbs, pull lever, button deck, credit LEDs, pay table. o.color, o.text (topper), o.symbols (rest), o.credits. userData.reels, symbols, spin(at, result[3], {dur, stagger, turns}) -> stop time, show(names), setReels(t), credits(n), pull(at), lever
- `slot_reel_unit`: the inside of a slot machine: three reels on a steel bracket with motors, an axle and a part label (0.7 m wide, 0.4 m tall; put it on a shelf or inside a cut-open cabinet). Same reel API as slot_machine: reels, spin(at, result), show(names), setReels(t)
- `vending_machine`: drinks vending machine "FIZZO" (1.85 m, 0.95 m wide): lit glass front with five shelves of cans and bottles, keypad and price LEDs, coin and bill slots, pickup flap. o.color
