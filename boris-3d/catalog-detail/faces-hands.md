# Catalog detail — Faces and hands

Full expression list, custom-face parts, hand-insert poses and two-hand close-ups. Open when setting a face or a hand close-up.

Dumped from the engine registries on 2026-10-23; this detail was split out of the catalog index. When this detail and the engine disagree, the engine wins.

---

## 4. Faces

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

