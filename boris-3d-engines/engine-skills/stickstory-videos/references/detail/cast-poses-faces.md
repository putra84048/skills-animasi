# Catalog detail — provenance

Engine registries read 2026-10-23. When a name here and the engine disagree, the engine wins: `check_preview` warns about unknown places, props, moods, fx and info kinds. `catalog.md` keeps the rules and name indexes; open this file only for the per-item options, spots and timings below.


## 2. Cast (`S.char(id)`; `'main'` = the project's main character)

| id | who |
|---|---|
| `you` | the blue-hoodie "you" hero (default main character) |
| `rae` | the red-hoodie hero (any age: rae@kid, rae@small) |
| `pip` | little sister: top-knot with a teal bow and hair clip, plain black body |
| `nora` | mother: round glasses and a cream knit scarf |
| `vera` | mother: teal coat-dress with a yellow belt, bun with long hair |
| `hal` | father: grey suit, blue tie, white cuffs, watch |
| `gus` | father: blue track jacket, yellow headband |
| `bree` | girl: pink hoodie, top bun |
| `krane` | villain: bald, brown moustache, lab coat over a brown vest |
| `sterling` | boss: navy suit, slicked hair, dark tie |
| `remy` | call-centre worker: curly hair, headset, ochre jacket with an ID card |
| `walt` | old man: fedora, round glasses, white moustache, tan trench coat |
| `edna` | old woman: grey hair with a bun, round glasses, cream scarf |
| `dale` | coach: green hoodie, navy flat cap, whistle |
| `kit` | small kid (about 5): red hoodie, a hair tuft |
| `teo` | kid (about 10): yellow t-shirt, red cap |
| `zed` | kid: green t-shirt, orange beanie |
| `lulu` | small girl: pigtail buns, purple dress |
| `ada` | doctor: teal scrubs, ponytail |
| `ivy` | scientist: lab coat, square glasses, bob hair |
| `tess` | teacher: yellow dress, top bun |
| `june` | young woman: white dress, long hair |
| `flynn` | builder: yellow hard hat, orange t-shirt |
| `cody` | rancher: cowboy hat, denim shirt |
| `sam` | graduate: gown and mortarboard |
| `ozzy` | prisoner: grey striped robe |
| `bo` | cook: white toque, red t-shirt, white apron |
| `max` | police officer: blue uniform, star badge, navy cap |
| `abe` | grandfather: white hair, glasses, brown sweater |
| `nell` | office worker: white shirt, red tie, ponytail |
| `jax` | teen: purple hoodie, headphones |
| `rook` | armoured guard: helmet with a green visor, no face (repeat for squads) |
| `extra`, `extra-warm`, `extra-grey`, `extra-night` | faceless background people (purple, warm crowds, grey memory, night) |

Ages: `adult`, `teen` (0.9x), `kid`, `small` (about 5), `elder` (adult body + the old person's props): `'id@kid'`.

A look object (`S.char({ ... })` or `{ base: 'id', ...changes }`): `name`, `age`, `outfit: { top, color, color2, pants,
shoes, watch: 'L' | 'R' | 'both', cuff, pocket, strings, hood, tie, belt, badge, lanyard, whistle, apron, hem, sleeves,
inner }`, `hair`, `hairColor`, `hairAcc`, `hat`, `hatColor`, `glasses: 'round' | 'square'`, `moustache: 'brown' |
'white'`, `clip` (colour), `scarf` (colour), `rim`, `face` (default expression), `handStyle: 'glove' | 'flat'`,
`cast: 'L' | 'R'` (a white plaster cast on that forearm: every framing, close-ups and that side's hand inserts),
`sling: true` (the cast arm in a pale-blue sling across the chest; holds and gestures use the other hand), `castColor`,
`slingColor`. Per shot: `S.char('abe', { cast: 'L', sling: true })`; for a whole stretch, one look in models.js
(`export const ABE_HURT = { base: 'abe', cast: 'L', sling: true }`).
- tops (`outfit.top`): none, hoodie, tee, tank, sweater, shirt, suit, jacket, track, coat, labcoat, dress, coatdress,
  skirt, robe, gown, scrubs, apron, uniform, armor, vest.
- hair: tuft, topknot, topbun, bun, bunlong, buns, ponytail, ponytail-top, bob, long, curls, afro, spikes, grey, greybun,
  white, bald, slick.
- hats: cap, beanie, hardhat, cowboy, fedora, flatcap, headband, gradcap, helmet, headset, headphones, toque, beret,
  crown, bandana, party.
- rim colours (`RIG.RIMS`, a place sets its own): warm #f8ba74, sunset #f5a85f, amber #e1995b, peach #e09a85, evening
  #de977c, salmon #dfa093, night #8dc6f2, cool #97cbf8, white #dfe6f5, grey #c9c6cf, pink #f0a0b8, green #9fe0b0.

## 3. Poses (`a.pose(name)`, `S.char(id, { pose })`) and gestures (`a.gesture(name)`)

Standing poses: `stand` (arms hanging), `armsCrossed`, `handsOnHips`, `thinking` (hand on the chin), `handsOnHead`
(panic), `cheer` (V), `armsUp` (surrender), `shrug`, `cower`, `facepalm`, `point`, `present` (open hand to the side),
`explain` (one hand, palm up), `fidget` (hands together, nervous), `handsBack`, `pockets`, `wave`, `fist` (one fist
raised), `bow`, `stretch`.
Seated poses (`posture` of `sit`): `upright` (hands on the thighs), `slumped`, `leanTable` (forearms on the table),
`headInHands`, `typing`, `eating`, `phoneLap`.

| gesture | in / hold / out (frames) | what |
|---|---|---|
| `wave` | 5 / 24 / 5 | arm up, forearm swings every 2-3 frames |
| `point` | 5 / 28 / 5 | accelerating in, hard stop, slow creep (`a.point(target)` aims it) |
| `reach` | 4 / 24 / 4 | toward someone, stops 0.3 heads short |
| `shrug` | 5 / 16 / 6 | |
| `crossArms` | 8 / 48 / 6 | |
| `thinking` (= `chin`) | 6 / 40 / 6 | hand to the chin |
| `facepalm` | 4 / 24 / 6 | |
| `handsOnHead` | 2 / 18 / 7 | snaps on in 2 frames, no in-betweens |
| `fistPump` | 3 / 14 / 5 | fist down 3 f, punch up 3 f |
| `cheer` | 6 / 28 / 5 | both arms up in a V, no anticipation |
| `celebrate` | 6 / 36 / 5 | arms up and bouncing |
| `clap` | 4 / 30 / 4 | one clap every 3 frames |
| `cower` | 4 / 30 / 8 | |
| `handsOnHips` | 6 / 40 / 6 | |
| `fidget` | 5 / 48 / 5 | hands rubbing (loop 12 f) |
| `talk` (= `explain`) | 5 / 20 / 5 | talking hand with small beats (loop 14 f) |
| `present` | 6 / 30 / 6 | open-hand presenting |
| `armsUp` | 3 / 30 / 6 | hands up |
| `stretch` | 10 / 20 / 8 | |
| `bow` | 8 / 10 / 8 | |
| `laugh` | 3 / 36 / 6 | snap forward 3 f, then a 6-frame bob (+ face `happy`) |
| `headScratch` | 6 / 30 / 6 | scratch the head (loop 5 f) |
| `fist` | 5 / 40 / 5 | one fist raised and held |

`hold` in the options is SECONDS (`{ hold: 1.2 }`), `until` an end time; `side: 'L' | 'R'` for one-handed ones.

## 4. Walks (`a.walk(to, at, { style })`)

| style | frames a step | what |
|---|---|---|
| `normal` | 8.7 | everyday walk, arms +-12 deg (the default) |
| `medium` | 7.5 | a bit quicker |
| `brisk` | 5 | quick purposeful walk, arms +35 / -23 |
| `slow` | 10 | slow, head a little down |
| `tired` | 8.7 | heavy, head down |
| `sad` | 10 | sad shuffle, head down |
| `sneak` | 9 | tiptoe, knees bent, arms up (not in the references) |
| `kid` | 5.8 | child walk (the default for kids) |
| `elderly` | 10 | bent forward (not in the references) |
| `jog` | 4.5 | |
| `run` | 3.5 | adult run, lean 15-20 deg, elbows 90 pumping |
| `kidRun` | 4.2 | child run, very bouncy |

## 5. Faces

Expressions (`a.face(name)`, `face:` option): `neutral` (the default half-lid + flat line, the most common), `bored`,
`oh` (half-lid + O), `talk`, `calm` (eyes closed), `sigh`, `sleepy`, `tired` (raised brows, purple under-eye arcs),
`smile` (dot eyes + smile), `content`, `happy` (^ ^ + smile), `laugh` (^ ^ + O), `ha` (laugh + the HA! sticker), `grin`,
`evil` (the mastermind's tilted grin), `smug`, `smirk`, `scheming` (smug + a sparkle), `wink`, `winkHappy`, `love`
(hearts), `surprised` (dot eyes + small o), `shock` (ring eyes + tall O: the big shock face), `shocked` (+ raised brows),
`scared` (ring eyes, worried brows, wavy mouth), `panic` (+ the head glint), `worried` (sad brows, grey dot eyes),
`nervous` (+ wavy mouth + sweat drop), `sad` (sad brows, teary under-arcs, frown), `teary` (moved: small smile), `cry`
(grimace, tear drop + stream), `sob`, `weep` (closed eyes, streams), `happyTears`, `joyTears`, `angry`, `mad` (angry +
shouting O), `determined`, `frustrated` (> <), `pained`, `sideEye`, `thinking` (looking up-side, one brow raised),
`confused`, `disgust`, `genius` (orange light streaks: the mastermind), `dazed` (| | eyes), `blank`, `none`.
Aliases: scheme, shocked2, joy, glad, upset, crying, fear, afraid, annoyed, proud, excited, laughing, terrified, thinking2,
idle, default.

Custom faces from parts (`a.face({ eyes, brows, mouth, extras, look, mouthX, mouthRot, eyeColor })`):
- eyes: half, dot, big, ring, happy, laugh, closed, closedDown, squeeze, bars, glow (or `[left, right]`)
- brows: sad, worried, angry, mild, raised, lifted, flat, up
- mouths: line, short, smile, smileSmall, smileBig, smirk, smirkSide, grin, o, O, oSmall, oTiny, frown, wavy, grimace,
  grimaceB
- extras: tears, tearL, tearR, streams, streamL, streamR, underTired, underTeary, underGrey, sweat, sparkle, glint, ha,
  hearts, glowEyes

Hand-insert poses (`RIG.Hand(look, { pose })`, `h.setPose(name)`): flat, open (= palm), fist, point, press, grip, pinch,
pen, hold-phone (= phone), phone-pov, phone-ear, hold-cup (= mug), sheet, clasp (thumb along the top), dangle, cup
(= open-palm), wave, shake + shakeWrap (the two hands of a handshake: build it with `S.hand(null, { shake: 'who' })` /
`S.handshake(a, b)`, never with two hand cards laid over each other), holdOpen (holding hands, before the fingers
close), pinky / pinkyHook / pinkyHookUp (a fist with the little finger out / hooked down / hooked up).

Two-hand close-ups (engine_api.md §13), one call each - never two hand cards on one spot: `S.handshake(a, b, { pump })`,
`S.handhold(a, b, { at, squeeze, up })` (holding hands: a's fingers curled over b's hand, arms in a V),
`S.fistBump(a, b, { at })` (knuckles meet + a small pop), `S.pinkyPromise(a, b, { at, pump })` (the little fingers hook).
