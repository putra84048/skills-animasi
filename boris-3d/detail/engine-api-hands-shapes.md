# Engine API detail — Hand inserts and shape kit (§13–§14)

## 13. Hand inserts (32 % of the references' shots are inserts)

**ONE call: `S.hand(prop | null, o)`** builds the whole insert (the glove hand in the character's sleeve, the prop in the
hand or on a surface, the blurred backdrop or a top-down tabletop, the framing at the references' size, the 4-frame
ease-out entry / 10-frame exit) and returns `{ hand, prop, frameH, rest }`. Use it for every insert (video 01's builders
wrote their own from the low-level card below: the hands came out at ~25 % of the picture, the references' at ~55-60 %,
with sleeves running across the whole frame).

```js
shot({ say: 'You close your', build(S) {                      // the "close your fist" insert: the hand ~57 % of the picture
  S.hand(null, { pose: 'flat', backdrop: 'busstop', mood: 'night', close: 'fist' });
  S.freeze({ at: S.at('fist') });                            // the hand insert keeps its colour in the frozen minute
} });
shot({ say: 'Then you open', build(S) { S.hand(null, { pose: 'fist', open: 'hand' }); } });
shot({ say: 'Mum is calling', build(S) { S.hand('phone', { screen: { ui: 'call', name: 'MUM' } }); } });   // held, street blurred
shot({ say: 'You tap', build(S) { S.hand('phone', { surface: 'wood', from: 'right', screen: { ui: 'bank', amount: '$0.00' } }); } });
shot({ say: 'Her hand', build(S) { S.hand(null, { who: POPPY, pose: 'open', from: 'left', enter: true }); } });   // another's sleeve
```

Options: `pose` (a hand pose, below; default by prop: phone 'hold-phone' / 'point' top-down, mug 'hold-cup', pen 'pen',
tweezers 'pinch'), `side` 'R' | 'L', `who` (whose sleeve: 'main', a cast id, a look), `from` (bottom | bottom-right |
bottom-left | left | right | top | top-right | top-left: where the arm comes from), `enter` (true | an edge: slides in 4
f at `at`), `leave` (a time / word: out in 10 f), `close` / `open` (a word or time: the hand closes to a fist / opens 1
frame before it), `poses: [[word | time, pose], ...]`, `top: true` | `surface: 'wood' | 'desk' | 'tiles' | 'cloth' |
'sheet' | 'marble'` (top-down), `screen` (phone UI), `prop: { ...make options }`, `size` (palm width, .08), `fill` (the
prop's share of the picture height), `x`, `y`, `pos: [dx, dy]` (a second hand, offset in m), `backdrop` (a place name),
`like`, `mood`, `cast: true` (+ `sling: true`: the plaster cast on this arm; a look with `cast` on this side gets it by
itself), `camera: false` (frame it yourself). Two hands meeting are ONE call each (below): never two `S.hand` cards laid
on one spot (video 01: one hand with ~10 fingers, two fists bumping, a pinky promise drawn as two index fingers).

**A handshake close-up is ONE call** (video 02's builders laid a 'flat' and a 'clasp' card over each other: both thumbs
stood up in a V):

```js
shot({ say: 'You shake it', build(S) {
  const h = S.handshake('main', 'hal', { backdrop: 'stage', mood: 'day', pump: 'shake' });   // = S.hand(null, { who: 'main', shake: 'hal', ... })
  S.fx('glint', { at: S.at('shake'), from: h.rest });                                         // (optional) a glint on the clasp
} });
```

`who`'s hand comes from the left (its back to the camera, the fingers curled down over the other hand, the thumb along the
top), the other's from the right (behind it, its thumb across the near knuckles); `from: 'right'` swaps the sides; `pump`
(word / time: 3 pumps of 8 f, `pumps: n`), `at` + `enter: true` (both slide in over 4 f), `leave`, `size`, `frameH`.
Returns `{ near, far, hands, frameH, rest }`.

**Holding hands, a fist bump, a pinky promise: ONE call each**, in the same shape (= `S.handshake(a, b, { kind: 'hold' |
'bump' | 'pinky' })`, or `S.hand(null, { who: a, shake: b, kind })`):

```js
shot({ say: "Poppy's small hand slides into yours", build(S) {
  S.handhold('main', POPPY, { at: 'yours', backdrop: 'street', mood: 'night' });     // hers slides in, your fingers close on "yours"
} });
shot({ say: 'Mum takes your hand', build(S) { S.handhold(MUM, 'main', { squeeze: 'takes' }); } });        // already held, one squeeze
shot({ say: 'Bump it', build(S) { S.fistBump('main', 'hal', { at: 'bump', backdrop: 'field', mood: 'day' }); } });
shot({ say: 'You promise', build(S) { S.pinkyPromise(MUM, POPPY, { at: 'promise', pump: 'swear' }); } });
```

| call | what |
|---|---|
| `S.handhold(a, b, o)` | side by side, both arms from above in a V (`up: true`: both from below - raised joined hands, across a table): a's hand in front, its fingers curled over b's; b's behind, only its thumb over a's knuckles (the handshake's one clasp, no pump). `at`: b's hand slides in (10 f) and a's fingers close round it (4 f) landing on `at`; without `at` they are holding at the cut. `squeeze: word / time` = one 9 f squeeze |
| `S.fistBump(a, b, o)` | two fists from the left and right, thumbs on top, knuckles meeting on `at` (6 f accelerating in, 9 f from off the frame with `enter`), a 3 f recoil and a small white pop (`pop: false`, `popSize`) with a soft pop sound (`sound: false`); without `at` the bump lands 8 f into the shot |
| `S.pinkyPromise(a, b, o)` | two fists from the left and right, the little fingers straight out of the bottom of the fists; on `at` they come together (6 f) and hook: a's curls down over b's, b's up behind a's with its tip showing; without `at` hooked at the cut. `pump: word / time` = shaken twice (8 f each) |

Common options (as `S.handshake`): `at`, `enter: true` (both come in from the frame edges first), `leave` (out in 10 f),
`from: 'right'` (the mirror image: a on the right), `backdrop` / `like` / `mood`, `size` (an adult's palm width, .08: a
child's hand is drawn smaller by its look's age), `frameH`, `x`, `y`, `camera: false`, `rim`, `farTone: false` (b's hand
is drawn in the figures' far-limb tone so two gloves never merge into one black blob), `layout: { a: { ang, x, y }, b:
{...} }` (deg / palm widths from the join: moves one hand). Returns `{ near, far, hands, frameH, rest }`. Who is `a`:
holding hands, `a` is the hand on top (the one that takes the other); for a promise or a bump it is just the left hand.

The low-level card (only when S.hand can't do it):

- `RIG.Hand(look, { pose, side: 'R' | 'L', style: 'glove' (default) | 'flat' (the storybook mitten) | 'light', size,
  sleeve: true | '#hex' | false, sleeveLen (palm widths), watch, rim, light: [x, y] })` -> `h` with `h.root` (wrist at the
  origin, fingers up +y), `h.setPose(name)` (catalog.md §5: flat open fist point press grip pinch pen hold-phone
  phone-pov phone-ear hold-cup sheet clasp dangle cup wave shake shakeWrap holdOpen pinky pinkyHook pinkyHookUp), `h.setAngle(rad)`, `h.hold(obj, { front, at: 'hold' |
  'pinch' | 'palm' | [x, y] })`, `h.grip(name)` (a point in the hand's space).
- The hand is drawn over what it grips; a phone shown to the camera goes in front (`front: true` / pose `hold-phone`).
- On a top-down surface (frame the THING, not the table: `P.cam.top` shows the whole table and a phone is a speck):
  `S.tabletop('wood', { mood: 'night' }); const ph = S.prop('phone', { at: 'center', screen: { ui: 'bank', amount:
  '$0.00' }, detail: 'high' }); S.camera('static', { on: ph, frame: { h: .3 } });`
- Wide and medium shots keep the plain nub hand; the glove is only for inserts and the phone-at-the-ear close-up
  (style.md §5).

## 14. The shape kit (your own cards)

From `../engine.js`: `rrect(w, h, r, color, o)`, `rect`, `ellipse(rx, ry, color, o)`, `circle`, `ring(r0, r1, color)`,
`capsule(len, w, color)`, `poly([[x, y], ...], color)`, `stroke(pts, w, color, { closed })`, `bez(P, n)`, `path('M .. L
.. Q .. C .. Z', color, { scale, svg })`, `gradient(w, h, [[0, '#hex', alpha], [1, '#hex']], { dir: 'v' | 'h' |
'radial' })`, `glow(r, color, { opacity, add })`, `softShadow(rx, ry)`, `text(str, { size, font, weight, color, bg,
border, align })`, `stack(...)` (children stacked front to back by `Z.step` = 1.5 mm), `group(...)`, `recolor(obj, map)`,
`box2(obj)`, `mat(color, o)`. Options of shapes: `{ at: [x, y, z], rot, anchor: 'bottom' | 'center' | 'top-left' ...,
opacity, order, name }`. Shared geometry and materials: never dispose them, never change a shared material's colour
(`mat(color, { unique: true })` for one you animate). Flat fills, a second face at 0.84x, edge lines at 0.77x, tiny
highlights, no black outlines (style.md §4). Add to the shot with `S.add(obj)`; animate with `S.tick(t => ...)` or
`obj.userData.update = (t, S) => ...`.

