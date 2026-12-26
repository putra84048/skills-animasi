# Tech, lab, machine and modern props

Prop catalog entries. Use `S.prop(name, ...)`; see the main props doc for placement conventions and reserved option names.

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

## medical (7)
- `bandage_roll`: gauze bandage roll with an unrolled tail
- `first_aid_kit`: first-aid case with a cross (o.color "red")
- `hospital_bed`: hospital bed with raised back, rails, blanket (userData.back)
- `iv_stand`: IV drip stand with saline bag and tube
- `pill`: two-tone capsule lying down (o.color, o.color2, o.kind "tablet")
- `pill_bottle`: amber pill bottle with child cap and label (o.text, o.sub, o.lying, o.pills n scattered)
- `stethoscope`: stethoscope lying flat

## modern (11)
- `drone`: quadcopter drone (36 cm across): white body, four arms with rotors, camera gimbal, green/red arm LEDs. o.spin: true shows spinning rotor discs (rotors turn every frame). userData.rotors
- `earbuds`: wireless earbuds: white pill charging case with a status light and two buds lying in front (6 cm case)
- `flat_tv`: flat screen TV on its stand (1.12 m wide, on a cabinet). o.show: news | cartoon | bars | static | off. userData.screen/draw(fn)/show(name)
- `game_controller`: modern twin-grip game controller lying face up (16 cm): two thumbsticks, d-pad, four pastel face buttons, light bar. o.color
- `laptop`: open laptop (34 cm wide, on a desk): silver body, dark keyboard, glowing screen. o.app: chart | code | video, o.open degrees (105). userData.lid (hinge), open(deg), screen/draw(fn)/app(name)
- `robot_small`: small cute helper robot (0.6 m tall): rounded white body on treads, screen face with glowing eyes, antenna light, short arms. o.color accent, o.mood: happy | neutral | sad | surprised | love | error | sleep. userData.head, arms [L, R], face(mood), screen/draw(fn)
- `router`: wifi router (24 cm): white box, three antennas, a row of blinking status LEDs
- `smartphone`: smartphone (17 cm, stands upright; o.flat lies screen up): round-cornered glowing screen. o.app: home | chat | call | stocks | notify | map | video | off (+ o.name, o.msgs, o.title, o.body, o.change). userData.screen/draw(fn)/app(name, o)
- `smartwatch`: smartwatch standing on its strap, face toward +z (8 cm): glowing face with time, activity ring, heart rate. o.color strap, o.time, o.bpm. userData.screen/draw(fn)/set({time, bpm, ring})
- `tablet`: tablet (26 cm, stands upright; o.flat lies screen up). o.app as smartphone (default video). userData.screen/draw(fn)/app(name, o)
- `vr_headset`: VR headset (20 cm): white visor with a black glossy front, face foam, head strap loop. o.color

## money (4)
- `coins_pile`: gold coin stacks with loose coins (o.count stacks)
- `money_stack`: banded banknote bundles (o.count bundles, piled)
- `piggy_bank`: pink piggy bank with a coin slot
- `wallet`: leather wallet with a note and a card peeking out

## office (12)
- `briefcase`: leather briefcase with gold latches
- `calendar`: wall calendar with a circled day (o.text month, o.day)
- `cheque`: bank cheque (o.to, o.amount, o.words, o.date, o.signed); userData.screen to write it live
- `clipboard`: clipboard with a checklist (o.text title); userData.screen
- `envelope`: envelope: back with flap and seal, or front with stamp + address (o.text e.g. "FINAL NOTICE")
- `filing_cabinet`: metal filing cabinet (o.count drawers, o.open = drawer index pulled out with folders)
- `notebook`: spiral notebook (o.text label, o.open)
- `paper_stack`: stack of printed paper (o.count sheets, o.text heading)
- `pen`: ballpoint pen lying down (o.color)
- `sticky_note`: sticky note with curled corner (o.text, o.stick: upright against a surface)
- `trash_can`: waste bin with crumpled paper (o.spill false)
- `whiteboard`: whiteboard with marker tray (o.text lines with \n, o.stand: on wheels); userData.screen

## retro (22)
- `arcade_cabinet`: upright arcade cabinet "COSMO CRUSH" (1.78 m, 0.66 m wide): lit marquee, tilted screen, joystick and buttons, coin door, side art. o.color sides, o.title. userData.screen/draw(fn)
- `boombox`: big 80s boombox (0.62 m wide): two speakers with chrome rings, tape deck, glowing tuner, carry handle, antenna. o.color body
- `brick_phone`: chunky 80s brick mobile phone (22 cm, stands upright): pull antenna, green LCD, big keypad. userData.screen/draw(fn)/set(text)
- `calculator`: desktop calculator (16 cm; lies flat, o.upright stands it): LCD with segment digits, grey and orange keys, solar strip. o.value. userData.screen/draw(fn)/set(value)
- `cassette_tape`: audio cassette (10 cm; lies flat, o.upright stands it): label with handwriting, window with two white hubs. o.color shell, o.text
- `crt_tv`: chunky 80s CRT television (0.6 m wide, sits on a table or the floor): bulging glass screen, knobs, rabbit-ear antennas. o.color, o.show: cartoon | bars | news | static | off. userData.screen/draw(fn)/show(name)
- `film_camera`: 35 mm film SLR camera (15 cm): black body, chrome top plate and prism, big lens. grip in the right hand
- `floppy_disk`: 3.5 inch floppy disk (9.4 cm; lies flat, o.upright stands it): metal shutter, handwritten label. o.color, o.text
- `game_cartridge`: retro game cartridge with an original game label (12 cm; lies flat, o.upright stands it). o.title, o.color
- `game_console`: original 90s home console "PIXO 16" (30 cm) with a cartridge in the slot and a corded gamepad in front. o.color
- `gamepad_retro`: retro dog-bone gamepad (19 cm, original design): cream body, navy pads, d-pad, three coloured buttons (lies flat, o.upright to hold it up to camera). o.color
- `headphones`: retro foam headphones (17 cm): metal band, orange foam pads; stands on its pads, band up. o.color pads
- `instant_camera`: chunky instant camera (14 cm): white body, big lens, flash, a colour stripe; o.photo: true pushes a fresh photo out of the slot. o.color, o.stripe
- `joystick`: retro arcade-style joystick: black base, chrome stick with a red ball top, red fire button (17 cm base). userData.stick = the stick pivot (rotate it to tilt)
- `pager`: 90s pager (6 cm, stands upright): dot-matrix LED message window, two buttons, belt clip. o.text. userData.screen/draw(fn)/set(text)
- `radio`: vintage wooden tabletop radio (0.38 m wide): cloth grille with slats, glowing round tuning dial, two knobs. o.color wood
- `record_player`: record player (0.44 m wide): wooden base, chrome platter with a spinning record (o.spin false stops it), tonearm on the record. o.label colour. userData.platter
- `retro_computer`: beige 80s desktop computer: case with floppy drive, CRT monitor with green text, keyboard and mouse (0.5 m wide, sits on a desk). o.lines: screen text lines. userData.screen/draw(fn)/type(lines)
- `rotary_phone`: classic rotary telephone (22 cm): dome body, finger-wheel dial, handset on the cradle, coiled cord. o.color. userData.handset (lift it off)
- `tape_player`: portable cassette player with a tape in its window, play buttons on top and foam headphones lying beside it (player 14 cm tall). o.color
- `typewriter`: manual typewriter (0.4 m wide, sits on a desk): stepped round keys, platen with a typed sheet, return lever. o.color, o.text (sheet text)
- `vhs_tape`: VHS video tape (19 cm; lies flat, o.upright stands it): black shell, window with reels, handwritten label + spine label. o.text
