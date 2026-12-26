# Engine API detail — People (§6)

Open with `muse.read` when building/moving people, postures, gestures, faces, holds, two-person contact, casts/slings, or crowds. Names/options indexes: `catalog.md`; motion rules: `motion.md`.

## 6. People: `S.char(id, o)` -> an Actor

```js
const you = S.char('main', { at: 'door', facing: '3q-right', face: 'tired' });
const pip = S.char('pip', { sit: 'chair2', face: 'happy' });
const mum = S.char('nora', { at: [-.6, .3], facing: 'right' });
```

| id | who |
|---|---|
| `'main'` (= `'hero'`) | "you": the project's main character (settings.characters.main; default the blue-hoodie `you`) |
| a project character | an id in project.json `settings.characters.custom` (a look the user made) |
| a cast id | `'pip'`, `'nora'`, `'hal'`, `'krane'`, ... (catalog.md §2: 32 people + 4 extra tints) |
| `'id@age'` | the same look at another age: `'rae@kid'`, `'you@kid'` (ages adult, teen, kid, small, elder) |
| a look object | `{ base: 'hal', outfit: { color: '#7a4fc0' } }` (a variation), or a whole look `{ name, age, outfit: { top, color, tie, watch ... }, hair, hat, hatColor, glasses, moustache, scarf, clip }` (catalog.md §2) |
| any other name | a stable random look for that name |

Options `o`:

| option | meaning |
|---|---|
| `at` | a spot name, `[x, z]` or `[x, y, z]` (feet on y) |
| `facing` | `'right'` `'left'` `'3q-right'` (default) `'3q-left'` `'front'` `'back'` `'3q-back-right'` `'3q-back-left'` |
| `sit` | start SEATED on a seat spot or a seat prop (the references never show a sit-down: cut in seated) |
| `posture` | the seated pose with `sit`: `'upright'` (default) `'slumped'` `'leanTable'` `'headInHands'` `'typing'` `'eating'` `'phoneLap'` |
| `feet` | where a sitter's feet go: `'auto'` (default: flat on the floor; on a stool's rung when the seat is too high for flat feet; a stool at the right height tucks the far foot back) `'floor'` `'rung'` `'tuck'` `'dangle'` (§6.3) |
| `cast`, `sling` | `cast: 'L'` / `'R'`: a white plaster cast on that forearm in every framing (close-ups and that side's hand inserts too); `sling: true`: the cast arm rests in a sling across the chest all shot, holds and gestures use the other hand (§6.8) |
| `lie` | start lying on a bed spot / bed prop (`{ head: 'right' }` / `prone` options go in `o`) |
| `pose` | a held pose from the first frame (catalog.md §3) |
| `face` | the starting expression (default `'neutral'`) |
| `idle` | `'still'` (frozen + blinks, the most common), `'sway'` (60-80 f, 1-2 % of the height), `'breathe'` (close-ups); default: a seeded pick (35 % sway); extras default `'still'` |
| `free: true` | keeps moving while `S.freeze` holds the world |
| `scale` | size (1 = as drawn; a perspective walk toward the camera is a walk in z, not a scale) |
| `rim` | the rim light: a colour, `null` (none) or `{ color, dir: [x, y] }` (default: the place's) |
| `headScale` | the head size (default 1.3 in close-ups `ecu cu mcu`, 1 otherwise: the references' close-up head) |
| `extra: true` | a faceless background silhouette |
| `name`, `seed` | the name in the editor / the seed of its idle and blinks |

### 6.1 How an Actor's timeline works

- Every call SCHEDULES something at an absolute time; nothing happens "now". Calls chain and return the actor.
- `at` omitted = right after this actor's previous BODY action (walk, sit, gesture ...): `you.walk('door').wave()` waves
  when the walk ends. `a.wait(.5)` moves that cursor, `a.then(t)` sets it.
- Arm actions are layers applied in time order: **the later-starting one wins**. A hold that starts at the shot start
  and a sip that starts BEFORE it shows no sip. Start every action at or after `S.t0`.
- Times inside a shot that fall before `S.t0` or after `S.t1` are simply off screen.

### 6.2 Moving

```js
you.walk('door', S.at('walk') - 6 * F, { style: 'brisk' });     // planted feet, ease in 5-6 f, stop with a dip
S.camera('truck', { on: you, frame: 'ls' });                     // the camera keeps the walker centred
```

| call | what |
|---|---|
| `a.walk(to, at, { style, until, speed, face, stop, tempo })` | walk to a spot / `[x, z]` / an actor (stops `stop` m short, default 2.4 heads) / a prop. `style` = catalog.md §4 (`normal` default, `kid` for children). `until` = arrive at that time; `speed` m/s; `face` = the view at the end. Walking in depth (mostly z) turns the body front / back. |
| `a.run(to, at, o)` | the run gait (`kidRun` for children) |
| `a.step(dx | spot, at)` | a small reposition, keeps the view |
| `a.enter('door' | 'left' | 'right', { to, at, from })` | hidden until `at`, then walks in from the door spot / from off screen to `to` |
| `a.exit('door' | 'left' | 'right', { at, dist })` | walks out (through a door: hidden there) |
| `a.turn(view | actor | [x, z], at, { via: '3q' })` | a ONE-FRAME view swap (the references' turn); `via` adds a 2-frame 3/4 between |
| `a.faceEachOther(b, at)` | both turn to face each other |
| `a.jump(at, { to, height })` | 5 f crouch, arc, land 2 f, recover |
| `a.fall(at, { dir: 'back' | 'forward' })` | topples in ~9 f, small bounce, lies |
| `a.at(t)` | `{ x, z }` where it is at t |
| `a.hide(at)` / `a.show(at)` | visibility |

### 6.3 Postures

| call | what (frames at 24 fps) |
|---|---|
| `a.sit(seat, at, { posture, instant, flop })` | walks to the seat if needed, sits (12 f). On screen sit-downs are NOT in the references: prefer `S.char(..., { sit })`. EXCEPT when the clause IS the sitting ("she drops onto the sofa", "he collapses into the chair"): `a.sit('sofa2', S.at('drops') - 2 * F, { flop: true })` = a 6-frame accelerating drop + a bounce, slumped, from where they stand (in front of the seat; a front sofa stays a front view) |
| `a.stand(at)` | the measured 11-frame rise from a seat; from kneel / floor a 10-frame tween |
| stools | a `stool` has no back: the sitter's own `facing` wins (even over a spot that names one), it leans forward a little, and its feet go where a person's would: on a stool too high for flat feet (kitchen / lab .62, bar .76 against a grown-up's .456) both feet on the rung; on a `low` stool (.45) the near foot on the floor, the far one tucked onto the rung. `feet: 'floor' \| 'rung' \| 'tuck' \| 'dangle'` overrides (`S.char` and `a.sit`). Video 02's Grandpa read "perched" on the clock-shop stool: legs straight down from the seat's front edge, an upright trunk, an empty lap |
| `a.kneel(at, { one, low, slow })` | 8 f (`slow`: the 30-frame emotional kneel); `one: true` = on one knee; `low: true` = sitting back on the heels (to hug a small child) |
| `a.crouch(at)` | quick drop, 5 f |
| `a.floor(at)` / `a.slideDown(at)` | slide down a wall to sit on the floor, knees up, 22 f |
| `a.bend(at, { angle })` | bend over (70 deg), 14 f |
| `a.lieDown(bed, at)` / `a.getUp(at, { sit })` | lie back over 18 f / sit up 16 f then stand 11 f |
| `a.idleAs('still' | 'sway' | 'breathe', at)` | change the idle |

### 6.4 Arms: poses and gestures

```js
you.pose('leanTable', S.at('lean') - 4 * F).face('smile', S.at('smile'));    // a seated pose, the face on the word
mum.gesture('point', S.at('there') - 3 * F, { hold: 1.2 });
you.cheer(S.at('cheers') - 2 * F);
```

- `a.gesture(name, at, { until, hold (seconds), side: 'L' | 'R', face })`: a pose reached and left with the measured
  timing (in 2-10 f, hold, out 3-8 f; catalog.md §3). Shortcuts: `a.wave / shrug / cheer / celebrate / clap / facepalm /
  thinking / crossArms / handsOnHips / handsOnHead / fistPump / cower / fidget / laugh / explain (at, o)`.
  `a.gesture('headScratch')`, `a.gesture('talk')` (= `explain`: talking hand beats).
- `a.pose(name, at, { until, in, out, instant, side })`: hold a named pose until `until` (or the end of the shot).
- `a.point(target, at, { hold, until, side })`: arm straight at an actor / spot / prop / `[x, y, z]`, 5 f accelerating
  in, hard stop. `a.reach(target, at)`: reach toward it, stopping 0.3 heads short (no contact).
  `a.press(target, at, { frames })`: the hand touches it exactly (a button, a screen, a bell).
- Land the gesture 2-5 frames BEFORE the stressed word (`S.at('word') - 3 * F`); the face swaps ON the word.
- A gesture (or pose, hug, point ...) whose release would START in the last 6 frames of the shot is held through the cut
  by the engine (video 01: a cheer's arms swept down through a T-pose 4 frames before the cut). Release it earlier (at
  least 7 frames before `S.t1`) or let it run to the cut; a clip with `toCut: false` keeps its late release.

### 6.5 Head and face

| call | what |
|---|---|
| `a.face(expr, at, { blend })` | change the expression at `at`: inside a shot a 3-frame crossfade of the parts that change (default), at the shot's start instant; `blend: 0` = a hard swap, `blend: 3-8` frames = the slow mood shift. `tired` (purple under-eye arcs) is rare in the references (~5 in 29 min): only for real exhaustion, never as a default face. `expr`: catalog.md §5, or a custom `{ eyes, brows, mouth, extras, look: [x, y], mouthX, mouthRot, eyeColor: 'worried' }` from the parts list |
| `a.look(target | 'camera' | 'down' | 'up' | [eyeX, eyeY], at, { until, frames })` | eyes + a small head turn in 3-5 f |
| `a.nod(at, { n })` / `a.headShake(at, { n })` | yes (8 f each) / no (6 f swings) |
| `a.tilt(deg, at, { until })` / `a.nudge(at)` | a head tilt held / the 3-frame close-up head nudge |
| `a.doubleTake(target, at)` | glance, away, snap back with `shock` |
| `a.talk(t0, t1)` | lip-sync (the O ring, one peak per syllable) from t0 to t1 |
| `a.say('Do the magic', { from })` | lip-sync a character's own line: finds each word in the narration (for `[Name]` lines) |
| `a.sob('cry', 'sad', t0, t1)` | the emotional-silence toggle between two faces (holds 16, 12, 10, 4 f) |
| `a.blink(at)` / `a.blinks(false)` | an extra blink / no automatic blinks (they come every 3.5-4 s, 3 frames closed, never on a face change) |

**Only in-story dialogue moves a mouth.** The narrator ("you" told by the narrator) never lip-syncs: the hero's mouth
moves only on `[You]` lines.

### 6.6 Holding things

```js
mum.hold('mug', { at: S.t0, props: { steam: true } }).give(you, S.at('coffee'));   // the prop jumps hands in 2 f
you.hold('mug').sip(Math.max(S.t0 + F, S.at('sip') - 9 * F));                     // at the mouth on "sip"
you.phone(S.t0, null).face('worried', S.at('rings'));                             // looking at a phone
```

| call | what |
|---|---|
| `a.hold(prop, at, { hand: 'R' | 'L' | 'both', grip, until, props: {...} })` | `prop` = a prop name (made for you, `props` = its options) or a prop object. The grip comes from the prop's kind (catalog.md §6: phone-look, mug, glass, book, sheet, box, gift, bag, jar, marker, pen, tool, rifle, food, sign ...); `grip: 'phone-ear'`, `'phone-show'`, `'phone-text'`, `'sip'`, `'hang'` choose another. The prop is rigid in the hand (0 px drift). |
| `a.sip(at, { hold, face })` | the held mug / cup / glass to the mouth: up 9 f, `hold` 20 f, down 4 f; eyes ^ ^ |
| `a.drop(at)` | the held prop falls (constant acceleration, slight spin) and stays |
| `a.put(obj | null, surface, at)` | reach 6 f, let go on a table / counter spot or a prop's top, back 5 f |
| `a.pick(obj, at, { hand })` | reach a prop where it is, take it, hold it |
| `a.give(obj?, other, at, { hand, until })` | both reach, the prop jumps hands in 2 frames at `at`, receiver over prop over giver; the giver steps closer if needed |
| `a.phone(at, until, { ear, prop })` | look at a phone (or `ear: true`: at the ear with the 21-frame head nod loop) |
| `a.read(at, until)` / `a.write(at, until, { board })` / `a.type(at, until)` / `a.eat(at, until, { every })` | book at the face / pen on a desk or marker on a board / seated typing bursts / fork to the mouth every 2 s |

Phone and screen pictures: `a.hold('phone', { props: { screen: { ui: 'call', name: 'MUM' } } })` (screen UIs:
catalog.md §6). A phone FULL SCREEN is `S.info('phone', ...)` (§10).

### 6.7 Two people (contact is exact; layering is handled)

```js
you.hug(mum, S.at('hug'), { until: S.t1 - .2, face: 'teary' });   // walks in, wraps in 5 f, leans in 16 f, holds
you.shake(hal, S.at('shake')).face('smile', S.at('shake'));      // hands meet halfway, 3 pumps of 8 f
```

| call | what |
|---|---|
| `a.hug(b, at, { until, mutual: false, face })` | a steps to b, both hug (the smaller one in front, the hugger's near arm over the back). The two heads stay side by side: each steps aside until they overlap by at most a rim (12 % of a head), measured at the shot's own head size, so wides, mediums and close-ups all show two faces (video 01: a hug close-up was one black blob with four eyes) |
| `a.hug([b, c], at, { until, face })` | a GROUP hug ("Mum hugs you both", a family hug): a turns to the front in the middle, b and c step in on either side, lean in, cheek to cheek; a's arms round both backs, theirs round a's waist; b and c step out until the heads only touch |
| `a.shake(b, at, { pumps, until })` / `a.handshake` | the near hands meet EXACTLY halfway (a wide / medium). Its CLOSE-UP is one call: `S.handshake(a, b, { pump })` (§13) |
| `a.highFive(b, at)` | both hands up, contact 2 f |
| `a.holdHands(b, at, { until })` | side by side, same facing. Its CLOSE-UP is one call: `S.handhold(a, b, { at })`; a fist bump / pinky promise close-up: `S.fistBump` / `S.pinkyPromise` (§13) |
| `a.handOnShoulder(b, at, { until })` | from beside / behind |
| `a.push(b, at, { dist })` | b staggers back 0.3 m |
| `a.catch(b, at, { until })` | b tips back, a's arms take the upper back; a steps back as needed so b's head lands beside a's, not in it |
| `a.carry(b, at, { until, to, sit, style })` | a walks up to b and lifts them in 8 f. An adult (b taller than ~70 % of a) goes over a's shoulder (`style: 'shoulder'`: a fireman's carry, legs hanging in front, torso down a's back, drawn behind a); a child in a's arms at the chest (`style: 'arms'`). `to`: a walks there carrying (arrives at `until`); at `until` b is put down standing beside a, or seated: `sit: 'seat5'` (a seat spot or seat prop) |
| `a.drag(b, to, at, { until, sit })` | a takes b's wrist and walks to `to` (arriving at `until`), leaning forward; b slides behind half-lying, face up, arm raised to a's hand; then b sits on the floor where left (or `sit: seat`) |

Frozen people (S.freeze) carried or dragged by a free hero move with the hero and stay exactly where they are put
(`kit.carry(man, S.at('feet'), { to: 'back', until: S.t1 - .2, sit: 'seat8' })`). Never carry an adult with a hold or a
pose: the old chest carry lifted adults above the carrier's head (video 01).

### 6.8 A plaster cast and a sling (a broken wrist / arm)

```js
const abe = S.char('abe', { sit: 'bench', facing: 'left', cast: 'L', sling: true });   // every shot from the break on
abe.hold('mug', S.at('tea'));                                                           // the free (right) hand takes it
S.hand(null, { who: 'abe', side: 'L', cast: true, sling: true, pose: 'open' });        // the cast hand in an insert
```

The cast is part of the arm (rig.js): it shows in wides, mediums and close-ups, follows every pose, and lying in bed the
cast arm rests on top of the body. With `sling: true` the forearm stays across the chest all shot and every hold or
one-handed gesture without a `side` goes to the other hand. For a whole stretch of the story put the look in models.js
once (`export const ABE_HURT = { base: 'abe', cast: 'L', sling: true }`, `S.char(ABE_HURT, ...)`) and name it in the
storyboard's cast table with its time range. Never lay a white card over an arm from models.js (video 02: it went missing
in close-ups and inserts).

### 6.9 Crowds

```js
S.crowd({ n: 9, x: [-3.2, 3.2], z: [-1.4, -.5], mood: 'cheer', at: 'cheers', look: 'extra-warm' });
```

`S.crowd({ n, x: [x0, x1], z: [z0, z1], mood: 'still' | 'sway' | 'bob' | 'cheer' | 'laugh' | 'clap' | 'walk' | 'run',
facing: 'front' | 'mixed' | ... | actor, at, to, look | looks: [...], faceless: false, scale, vary, seed })` -> Actor[].
Faceless silhouettes by default (`look: 'extra' | 'extra-warm' | 'extra-grey' | 'extra-night'`; `looks: ['bree', 'teo']`
for coloured people). Each gets its own period and phase; group laughs start within 0-1 frame. Leave a gap in `x` where
the hero stands, or put the crowd behind (`z` < the hero's).
