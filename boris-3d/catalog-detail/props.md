# Catalog detail — Props

Every prop by tag with options, grips and origins. Open when placing or holding a prop.

Dumped from the engine registries on 2026-10-23; this detail was split out of the catalog index. When this detail and the engine disagree, the engine wins.

---

## 5. Props (`S.prop(name, o)`, `a.hold(name)`), by tag

Every prop also takes `scale`, `facing`, `mood`, `style` ('flat' | 'outline' | 'silhouette'), `tint`, `color`, `seed`,
`detail`. ORIGIN = where `at: [x, y, z]` puts a wall thing (default: its bottom centre on the floor).
Friendly names: kitchenChair, diningChair, swivelChair, barStool, parkBench, lockerBench, couch, hospitalBed, singleBed,
kitchenTable, diningTable, coffeeTable, officeDesk, schoolDesk, bar, bookshelf, lamp (tableLamp), smartphone, cellphone,
computer, screen (monitor), notepad, document (paper), letter (envelope), note (stickyNote), coffee (mug with steam),
police (policeCar), bicycle, streetLight, trash, gift, cash, photo, drawing, blueprint, frame, wallClock, deskClock,
cabinet, fireHydrant, trafficCone, teddyBear, sedan, motorcycle.

**furniture**
- `chair` wooden kitchen / dining chair. view side (default, sitter faces right) | front | back; color, legColor, facing
- `officeChair` office swivel chair. view side | back | front; color
- `schoolChair` school chair. view side | front; color, frame
- `stool` variant kitchen (.62) | bar (.76 padded) | low (.45, a grown-up's flat-foot height) | lab; h, color. No back: the
  sitter's own `facing` wins; a sitter whose feet can't reach the floor flat puts them on its rung (`S.char(id, { sit:
  stool, feet })`, engine_api §6.3)
- `bench` frontal. variant park | locker | bus | stadium; w, back, color; seats[] along it
- `sofa` frontal. seats 1-3, color, cushions, pillows: false; seats[] + lie
- `armchair` frontal, one seat; color
- `bed` along its long side, headboard left. variant double | single | hospital; duvet flat | body | folded | false, duvetColor, color; lie + seat (edge)
- `table` variant kitchen (check cloth) | dining | coffee | side | cafe (round); cloth check | plain | false, w, h, color
- `desk` variant office | home | school | reception; w, h, color
- `counter` variant kitchen | bar | lab | shop; w, h, sink, oven, hob, color, top
- `nightstand` with a drawer; color
- `shelf` variant metal | book | wall (one board, origin at the board); items boxes | books | binders | mixed | none | [per level]; levels, seed
- `wardrobe` two doors; w, h, color
- `rug` lying on the floor. variant oval | rect; w, d, color
- `floorLamp` drum shade; lit (default), glow, glowR
- `tableLamp` table / bedside lamp; lit, color, glow
- `deskLamp` angled, aiming right (facing -1: left); lit, color
- `pendant` ORIGIN AT THE CEILING; cord (m), shade cone | dome | bulb, lit, cone (light cone), color
- `cot` kindergarten cot; color (blanket), w; lie + front (blanket)

**handheld**
- `mug` color, label (text | false), labelColor, steam / hot, drink, detail; grips hand, handle, two; points rim
- `cup` takeaway cup with lid + sleeve; brand (invented), steam
- `glass` variant water | juice | wine | flute | whisky; fill 0..1, drink
- `bottle` variant water | wine | soda | beer | milk | sauce; label, color; grips hand, neck
- `jar` small jar with lid and label (hand-off prop)
- `book` closed (cover; title) | open: true | view 'spine'; color, w, h; grips hand, left, right
- `notebook` variant spiral | school; open (lined pages, handwritten text); title, color
- `paper` A4 sheet. title, text (handwritten unless font 'print'), lines n, check, signature, stamp, pin, wall, color; grips left, right
- `envelope` view front | back; heart (red seal)
- `pen` upright, tip down. variant pen | pencil | marker | crayon | chalk; lying; grips hand, pinch; points tip
- `pencil`, `marker` (= pen variants)
- `keys` key ring with 2-3 keys and a fob; grips hand
- `wallet` card peeking out; card: false
- `card` credit / ID card (invented); color, text
- `money` variant notes (n, value) | stack | coins (n)
- `coins` (= money variant coins); n, seed
- `watch` wrist watch (close-up size). time 'HH:MM', run, seconds, smart, color, strap; grips wrist
- `glasses` variant round | square; color
- `bag` variant handbag | backpack | school | shopping (items, label) | duffel; color; grips hand (+ strap, back)
- `backpack` (= bag variant backpack)
- `suitcase` variant rolling (handle: true) | briefcase; color
- `briefcase` (= suitcase variant briefcase); grips hand
- `box` variant cardboard | gift | shoe | pizza | crate; open, w, h, color; top
- `giftBox` (= box variant gift); color, ribbon
- `umbrella` open (default; r) | closed; color; grips hand
- `toy` variant teddy | car | blocks | robot | duck; color
- `teddy` sitting teddy bear; color, bow
- `ball` variant football | basketball | tennis | baseball | beach; r
- `guitar` upright (lying: true for playing); grips neck, body, strum
- `flashlight` lens up; lit (lens glow + beam cone), beam: false, beamL, beamW
- `lighter` lit (flame + glow); points flame
- `stunGun` non-lethal, yellow tip; grips hand
- `baton` tonfa style; grips hand, far
- `phone` smartphone. screen: spec | 'text' | fn (ui: lock | home | call {name, status, timer} | chat {name, msgs: [{text, me}]} | signal | battery {level} | bank {amount} | map | video | notify {title, text} | timer | alarm | text | off | photo), view front | back, detail high, glow; grips hand, thumb, ear, top, two
- `tablet` portrait (landscape: true). screen spec, glow, detail; grips hand, left, right
- `camera` variant dslr | compact | video; grips hand, left
- `microphone` variant handheld | stand (h) | desk; grips hand

**kitchen**
- `plate` front ellipse (view 'top' for top-down inserts). food toast | eggs | cake | steak | pasta | salad | cookies | pizza; r
- `bowl` food soup | cereal | salad | rice | empty, steam
- `pot` two handles; lid: false shows food; steam
- `pan` frying pan; food, steam
- `kettle` variant stove | electric; steam; points spout
- `knife`, `spoon`, `fork` (handle down)
- `rollingPin` grips left, right
- `cuttingBoard` top band to put food on
- `wallCabinet` upper cabinets, ORIGIN = BOTTOM CENTRE (hang ~1.33 m). n doors, doorW, h, color
- `hood` cooker hood, ORIGIN = canopy bottom centre (~1.5 m over the hob); chimney
- `spiceRack` wall shelf with spice jars, ORIGIN = the board; jars [colours], w
- `dishRack` plates on edge (stands on the counter)
- `tiles` backsplash panel, ORIGIN = BOTTOM CENTRE; w, h, tile, color, grout
- `fridge` open (lit inside), note (sticky note text), drawing, magnets n, w, h; grips door
- `stove` oven window, knobs, burners; lit; top

**food**
- `food` kind apple | banana | toast | sandwich | pizza | donut | burger | croissant | cookie | egg | cakeSlice | cake (candles n, lit, view 'top')
- `cake` birthday cake: candles n, lit, view 'top', color, icing, fill

**office**
- `stickyNote` handwritten line (text), color
- `waterCooler`, `filingCabinet` (drawers n; open index), `trashCan` (variant office | kitchen | recycling; full)

**tech**
- `chip` microchip, ORIGIN = CENTRE; led, ledAt
- `laptop` view front | back | side; closed; screen spec (default 'windows'), glow; grips left, right
- `keyboard` (view 'top' for top-down); color
- `mouse`
- `monitor` (.56 wide). screen spec (default 'windows'; 'lines' | code | doc | chart | email | desktop | login), view back, glow, w
- `tv` (1.1 wide). screen spec (default news { headline, tag, ticker }; sport | static | text | off), stand (else origin = its bottom edge for the wall), glow, w
- `printer` paper: false
- `router` two antennas, green LEDs

**home**
- `candle` lit (default), h, holder: false
- `sink` variant pedestal | vanity; points tap, basin
- `wheel` bicycle wheel; r
- `washer` front loader; spin, clothes colour
- `fan` variant desk | standing; on, speed
- `alarmClock` time 'HH:MM', run, t0, wedge [h0, h1], bells, d, color
- `plant` variant small | tall | cactus | flower | hanging (origin = hook); color, pot, seed
- `door` in its frame, origin = bottom centre of the opening (1.85 m). variant panel | flush | glass | steel; open 0..1, lit, gap, handle 'bar' (+ sign PUSH), color, frame, w, h; grips handle

**wall** (ORIGIN = CENTRE unless said)
- `ledClock` red digits. text | time 'HH:MM' + run | countdown { from (s), t0 }; w, color
- `lightSwitch` (~1.1 m)
- `curtains` ORIGIN = THE ROD (anchor top); w, h, open 0..1, color
- `clock` white face, black ring, red second hand. time 'HH:MM' | hours, run (1 = real time; 60 = a minute a second), t0, d, color, seconds: false
- `calendar` red header, grey squares. month, day (red circle), crossed (n days X-ed), w
- `pictureFrame` (standing: true = on a table, origin bottom). picture family | landscape | blueprint | portrait | drawing | abstract | cert | text; people, frame: false, pin, w, h, color
- `mirror` variant oval | rect; w, h
- `whiteboard` (stand: true = on legs, origin bottom). title, type: true | { t0, cps } (types the title on), lines n, text, ink, w, h; points write
- `blackboard` chalkboard; text, math, w, h
- `coatRack` ORIGIN = THE BAR; coats n | [colours], w
- `bunting`, `stringLights` ORIGIN = LEFT ATTACH POINT; w, sag, colors

**medical**: `stethoscope` (grips hand, neck), `syringe` (liquid), `pillBottle` (pills), `heartMonitor` (on a pole,
animated ECG; bpm, spo2, flat (flatline), glow; stand: false = the box only), `aed`, `ivStand` (liquid).
**cleaning**: `bucket` (water; grips hand), `mop` (variant broom; grips hand, low), `broom`.
**sports**: `trophy` (color), `medal` (text, color, ribbon), `stopwatch` (run, speed, t0), `whistle`, `racket`.
**tools**: `wrench`, `screwdriver` (color), `hammer`, `tweezers` (grips pinch; points tip), `toolbox` (open).
**stage**: `flag` (color, emblem, wave, w, h), `piano` (grand piano side view with its bench; seat; points keys),
`podium` (variant podium | lectern; seal, mic, text, color), `lectern`.
**lab**: `microscope`, `testTubes` (n, colors). **school**: `lockers` (n, h, colors), `globe`.

**vehicle** (side views facing right)
- `car` sedan (4.3 m). color, driver / passenger (silhouettes), open 'driver' | 'rear', hood, headlights, lightBar, glass; wheels turn with x; seats driver / rear; grips door, trunk, hood
- `policeCar` lights: true (red / blue swap every 4 frames) + car options; `taxi`; `van` (driver, text, lightBar; seat driver); `ambulance` (lights, driver, text)
- `bus` city bus (10 m): lit windows with passengers (0..1, seed), route, dest, lit, headlights, stripe; points door
- `bike` color; seat + grips handlebar + points pedal; `scooter` variant kick | moped; `motorbike` (= scooter moped)

**street**
- `lampPost` lit (glow + a light cone on the ground), cone: false, h, glow
- `trafficLight` state red | yellow | green, or cycle { t0, red, green, yellow }
- `sign` kind street (text) | stop | bus | arrow | warning | parking | exit (wall, origin centre) | shop (text, lit) | level
- `hydrant`, `mailbox` (text), `bin`, `cone`, `barrier` (w, colors), `atm` (text), `tree` (variant round | tall | pine; h, color), `hedge` (w, h)

**animal** (side views facing right; `facing: -1` = left)
- `dog` a small terrier (~0.4 m). pose stand | run | jump (legs stretched: lift it with `at: [x, y, z]`) | sit | bark (head up, mouth open, bark lines; `lines: false`), color, collar, `frisbee: true` (in the mouth), size; grips body (carry it like a parcel: `a.hold(dog, { grip: 'box' })`) / collar / leash
- `bird` (= `pigeon`) 0.2 m. pose stand | fly (wings up) | flap (wings down); a frozen bird hangs in the air with `at: [x, y, z]`

Grips a hand uses by default (`a.hold(prop, { grip })` to choose): phone / smartphone / remote / card / ticket ->
`phone-look`; mug / cup / coffee / tea -> `mug`; glass / flute / wine / bottle -> `glass`; book -> `book`; notebook /
paper / sheet / letter / drawing / photo -> `sheet`; box / parcel / package -> `box`; gift / present -> `gift`; bag /
briefcase / suitcase / handbag -> `bag`; jar / can -> `jar`; marker -> `marker`; pen / pencil -> `pen`; tool / wrench /
hammer / torch / flashlight / gun -> `tool`; sign / placard -> `sign`; apple / sandwich / burger / key(s) / money /
cash / wallet -> `food`; ball -> `ball`. Others: `phone-ear`, `phone-show` (screen to the camera), `phone-text` (both
hands), `sip`, `rifle` (both hands, diagonal), `hang` (arm down, the prop dangles). Anything else: `mug`.

