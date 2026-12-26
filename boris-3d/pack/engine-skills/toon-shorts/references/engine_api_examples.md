# Engine API — Worked examples detail

Detail for `engine_api.md`. Open with `muse.read` when building a shot by pattern. Copy, then change the set and the words. Rules stated in the main file (sit `back`, thrower-first order, x-ray face timing, match-dissolve check) govern these examples.

## 12. Worked examples (each rendered in the lab and passed check_layout as written, ENGINE_VERSION 1)

The kitchen helper used by 12.1 and 12.7 (put it in models.js):

```js
export function kitchen(S, o = {}) {
  S.room({ w: 7, d: 6, h: 3, wall: '#e9d8b4', wallKind: 'wallpaper', floorKind: 'tiles', floor: '#d9cbb0' });   // back wall at z = -4
  S.light('interior');
  const K = {};
  K.counter = S.prop('kitchen_counter', { at: [-1.6, -3.68], w: 1.8 });
  K.stove = S.prop('stove', { at: [.05, -3.67], lit: true });
  K.fridge = S.prop('fridge', { at: [1.25, -3.64], open: o.fridgeOpen ?? 0 });
  S.prop('window', { at: [-1.6, -3.99], mount: 1.2, view: 'day' });
  S.prop('wall_clock', { at: [.05, -3.97], mount: 2.25, time: '7:45' });
  S.prop('wall_cabinet', { at: [-2.2, -3.99], w: .9 });
  S.prop('pendant_lamp', { at: [-.4, -1.6], ceiling: 3 });
  S.prop('toaster', { on: K.counter, at: [-2.2, -3.7] });
  S.prop('cereal_box', { on: K.counter, at: [-1.05, -3.75], ry: .3 });
  S.prop('kettle', { on: K.stove, at: [.15, -3.6] });
  K.table = S.prop('dining_table', { at: [-.2, -1.7], w: 1.3 });
  S.prop('chair', { at: [-.2, -2.35] });
  S.prop('fruit_bowl', { on: K.table, at: [-.4, -1.75] });
  S.prop('mug', { on: K.table, at: [.15, -1.55], fill: 'coffee' });
  S.prop('potted_plant', { at: [2.9, -3.6], kind: 'leafy' });
  S.prop('rug', { at: [-.2, -1.5], shape: 'round', w: 2.4 });
  K.mess = S.prop('pizza_box', { at: [1.3, -1.2], open: .8, ry: -.4 });
  S.prop('bowl', { at: [1.75, -.9], fill: 'cereal' });
  S.prop('trash_can', { at: [2.6, -2.9] });
  S.fx('dust', { at: [-.4, 1.6, -2], area: [4, 2.4, 3], count: 60 });
  return K;
}
```

### 12.1 Walk into a dressed place, react on a word

```js
// ---- 1: you walk into the kitchen and spot the mess ----
shot({ say: 'You walk into the kitchen', build(S) {
  const K = kitchen(S);
  const you = S.char('main', { at: [-2.6, -.2], ry: Math.PI / 2, face: 'happy' });
  you.walk([[-.9, -.5]], S.t0 - .3, { style: 'brisk', face: 'camera' });     // started before the shot: mid-stride on frame 1
  const tMess = S.at('mess');
  you.headTo(K.mess, S.at('spot'));                                          // the head turns to the mess on "spot"
  you.look(K.mess, S.at('spot') - 2 * F);                                    // the pupils lead by 2 frames
  you.face('shocked', tMess);                                                // fully on at the word (it pops)
  you.gesture('head', tMess);                                                // both hands on the head, landing 4 frames early
  S.camera('creep', { on: you, frame: 'ms', yaw: 15, react: [{ at: tMess + 5 * F, amt: .1 }], into: true });   // yaw 15: toward the dressed back wall
  S.sfx('swish', tMess - 4 * F, { gain: -4 });
  return { you, mess: K.mess };
} });
```

### 12.2 Reach and take

```js
// ---- 2: you grab your coffee from the desk ----
shot({ say: 'You grab your coffee', build(S) {
  S.room({ w: 6, d: 5, h: 2.8, wall: '#6f8fa0', floorKind: 'wood' });        // back wall at z = -3
  S.light('interior');
  const desk = S.prop('desk', { at: [0, -2.6] });
  const mug = S.prop('mug', { on: desk, at: [.3, -2.5], fill: 'coffee', print: 'smile' });
  S.prop('laptop', { on: desk, at: [-.25, -2.65], ry: .25, app: 'chart' });
  S.prop('desk_lamp', { on: desk, at: [-.5, -2.75], ry: .6 });
  S.prop('sticky_note', { on: desk, at: [.05, -2.45], text: 'CALL MOM', ry: -.2 });
  S.prop('potted_plant', { on: desk, at: [.55, -2.8], kind: 'snake', small: true });
  S.prop('bookshelf', { at: [-1.9, -2.75] });
  S.prop('window', { at: [1.2, -2.99], mount: 1.0, view: 'day', blinds: true });
  S.prop('office_chair', { at: [-1.05, -1.95], ry: .4 });
  S.prop('trash_can', { at: [.9, -2.6] });
  S.prop('calendar', { at: [-.9, -2.99], text: 'MAY', day: 12 });
  S.prop('floor_lamp', { at: [2.4, -2.6] });
  const you = S.char('main', { at: [.95, -2.4], ry: -Math.PI / 2, face: 'sleepy' });   // beside the desk, facing it
  const tGrab = S.at('coffee') - 2 * F;
  you.take(mug, tGrab, { side: 'L' });                                       // the hand ARRIVES on the mug at tGrab and holds it from then on
  you.pose('holdL', tGrab + 2 * F, { dur: 8 * F });                          // and brings it up in front of the chest
  you.face('blissful', S.at('coffee'));
  S.fx('sparkle', { on: mug, t: tGrab + 3 * F });
  S.camera('creep', { on: you, frame: 'ms', side: 35, into: true });         // across the desk at the face: the reach comes toward us
  S.sfx('click', tGrab, { gain: -6 });
  return { you, mug, desk };
} });
```

The hand: a character's LEFT hand is on its +x side (on screen right when it faces the camera). Pick the hand on the
prop's side and the one the camera sees.

### 12.3 Walk to a seat and sit on the word

```js
// ---- 3: then you sit down with a sigh ----
shot({ say: 'Then you sit down', build(S) {
  S.room({ w: 7, d: 6, h: 3, wall: '#b06a5a', wallKind: 'wallpaper', floorKind: 'wood' });
  S.light('interior');
  const chair = S.prop('armchair', { at: [.5, -2.2] });
  S.prop('side_table', { at: [1.35, -2.4] });
  S.prop('floor_lamp', { at: [-.6, -3.2] });
  S.prop('bookshelf', { at: [-2.2, -3.75] });
  S.prop('picture_frame', { at: [.5, -3.98], w: .9, h: .6, art: 'landscape' });
  S.prop('rug', { at: [.2, -1.5], w: 2.6, d: 1.8 });
  S.prop('coffee_table', { at: [.3, -.9] });
  S.prop('book_stack', { at: [-2.6, -1.6], count: 6 });
  S.prop('potted_plant', { at: [2.8, -3.4] });
  S.prop('radiator', { at: [2.2, -3.95] });
  const tSit = S.at('down');                                                 // the CONTACT frame
  const you = S.char('main', { face: 'sad' });
  you.sit(chair, tSit, { face: 'blissful', back: .45 });                     // sets the spot in front of the seat (deep seat: back .45)
  const spot = [you.home.x, you.home.z];                                     // read that spot back ...
  you.place(-.6, -.6, Math.PI / 2);                                          // ... start somewhere else
  you.walk([spot], tSit - 2.4, { style: 'walk', until: tSit - 24 * F, endYaw: chair.rotation.y });   // arrive 24 frames before the contact
  you.nod(S.at('sigh'));
  S.camera('creep', { on: you, frame: 'mws', side: -25, lockAt: tSit, into: true });   // framed where it sits
  S.sfx('thud', tSit, { gain: -6 });
  return { you, chair };
} });
```

`sit()` moves the character's home to the seat front, so call it first and walk to `you.home` afterwards. The sit
itself starts 19 frames before the contact (dip, rise, descent; `quick: true`: 11 frames, no dip): the walk must end
before that, so start it early (before the shot when the clause is short). Chairs and stools use
the default `back`; armchairs and sofas (0.86 m deep) need `back: .45`.

### 12.4 Throw and catch

```js
// ---- 4: Rex throws you the ball and you catch it ----
shot({ say: 'Rex throws you the ball', build(S) {
  S.floor({ kind: 'grass', size: [40, 40] }); S.sky('day'); S.light('day');
  S.prop('fence', { at: [0, -3.5], length: 9 });
  S.prop('tree', { at: [-3.2, -5], detail: .6 }); S.prop('tree', { at: [3.4, -6], seed: 3, detail: .6 });
  S.prop('bush', { at: [-1.6, -3.2] }); S.prop('bush', { at: [2, -3.1], flowers: true });
  S.prop('park-bench', { at: [1.2, -2.6] });
  S.scatter(['flowers', 'grass'], [-4, -3, 4, 1.5], 14, { seed: 4, avoid: [[-1, -.6, .8], [1, -.6, .8]] });
  S.fx('clouds', { tone: 'day' });
  const ball = new THREE.Group(); ball.name = 'ball'; ball.userData.kind = 'ball';
  ball.add(new THREE.Mesh(new THREE.SphereGeometry(.075, 24, 16), toonMat('#e2432f', { rough: .4 })));
  outlineAll(ball, '#2a1d17', .004, 1.2);
  S.add(ball);
  const rex = S.char('rex', { at: [-.6, -1.2], ry: Math.PI / 2 - .5, face: 'smug' });       // the thrower is created FIRST
  const you = S.char('main', { at: [.4, -.2], ry: -Math.PI / 2 + .5, face: 'neutral' });    // close, staggered in depth, both 3/4 to the lens
  rex.stand('holdR'); rex.hold(ball, 'R');                                   // in his hand from the start
  const tThrow = S.at('ball'), tCatch = S.at('catch');                       // ~0.75 s of flight reads best (11 frames up, 11 down)
  rex.throw(ball, tThrow, { to: you });                                      // the flight ends in your hand at your catch time
  you.catch(ball, tCatch);
  you.face('surprised', tThrow + 4 * F).face('happy', tCatch + 2 * F);
  S.camera('creep', { on: [-.1, 1.15, -.7], frame: 3.4, height: 8, into: true });   // a point between them, a 3.4 m tall frame
  S.sfx('swish', tThrow); S.sfx('pop', tCatch, { gain: -2 });
  return { rex, you, ball };
} });
```

### 12.5 A counter landing on the spoken number

```js
// ---- 5: the meter rolls all the way to ninety ----
shot({ say: 'The meter rolls', build(S) {
  S.room({ w: 6, d: 5, h: 3, wall: '#5f7f7a', floorKind: 'tiles', floor: '#cfd6d2' });   // back wall at z = -3
  S.light('interior');
  const meter = S.info('led', { at: [-.05, -2.99], mount: 'wall', height: 1.75, from: 0, to: 90,
    t0: S.at('rolls'), t1: S.at('ninety'), suf: ' L', header: 'TAP METER', sfx: true });   // shows 90 exactly from "ninety"
  S.prop('bathroom_sink', { at: [.9, -2.75] });
  S.prop('mirror', { at: [.9, -2.99] });
  S.prop('towel', { at: [1.75, -2.99] });
  S.prop('bucket', { at: [-1.4, -2.6], water: true });
  S.prop('toilet_paper', { at: [-1.9, -2.7] });
  S.prop('towel_stack', { at: [-2.3, -2.6], count: 4 });
  const you = S.char('main', { at: [.75, -1.7], ry: -.35, face: 'skeptical' });   // faces the camera; only the eyes go to the meter
  you.look(meter, S.at('rolls') - 2 * F);
  you.gesture('present', S.at('way'));                                       // the RIGHT hand: on screen left, toward the meter
  you.face('shocked', S.at('ninety'));
  S.camera('push', { on: you, from: 'mws', to: 'ms', side: 10, offset: [-.4, .15, 0], into: true });   // offset: the meter shares the frame
  S.sfx('tick', S.at('rolls'), { dur: S.at('ninety') - S.at('rolls'), gain: -4 });
  return { you, meter };
} });
```

### 12.6 The reveal pull-out

```js
// ---- 6: but the whole kitchen is on an island ----
shot({ say: 'But the whole kitchen', build(S) {
  S.sky('day'); S.light('day', { shadowSize: 14 }); S.fog('#cfe8f6', 40, 160);
  S.fx('water', { size: [220, 220] });
  S.floor({ r: 9, kind: 'sand', y: .02 });
  S.prop('kitchen_counter', { at: [-1.4, -1.2], w: 1.8 });
  S.prop('fridge', { at: [.4, -1.15] });
  S.prop('stove', { at: [-.25, -1.2] });
  S.prop('dining_table', { at: [-.4, .4], w: 1.3 });
  for (const [x, z, s] of [[-5.5, -3, 1], [5.2, -2.2, 3], [3.6, 4.4, 5], [-4.2, 4.8, 7]]) S.prop('palm', { at: [x, z], seed: s, ry: s });
  S.prop('beach-umbrella', { at: [4.6, 1.2] }); S.prop('sandcastle', { at: [-2.8, 3.4] });
  S.fx('clouds', { tone: 'day', count: 9 });
  const you = S.char('main', { at: [1.6, .2], ry: -.3, face: 'neutral' });
  you.face('gape', S.at('island'));
  // fast start, long settle; half done ~0.5 s in: start it ~0.55 s before the word that names the place
  S.camera('reveal', { on: you, from: 'cu', to: 'ews', at: S.at('island') - .55, dur: 1.6, end: { height: 30 } });
  return { you };
} });
```

### 12.7 A fly-through into an object, and the shot that comes out of it

```js
// ---- 7: so you fly straight inside the fridge ----
shot({ say: 'So you fly', build(S) {
  const K = kitchen(S, { fridgeOpen: .001 });                                // .001: the inside is built, the door looks shut
  const door = K.fridge.userData.door, c = K.fridge.position;
  const tOpen = S.at('inside') - 12 * F;
  // the door swings open AHEAD of the camera in 6 frames; the camera rushes in (cubic in) and the next shot zooms through
  S.tick(t => { door.rotation.y = -1.85 * E.outCubic(seg(t, tOpen, tOpen + 6 * F)); });
  S.camera('fly', { path: [[-1.2, 1.5, 1.6], [.2, 1.25, -1.2], [c.x, 1.0, c.z + .55]], look: [[-.2, 1.1, -2.4], [c.x, 1.0, c.z]],
    ease: 'inCubic', to: S.t1 + .1 });
  S.sfx('whoosh', S.t1 - .3, { gain: -3 });
  return { fridge: K.fridge };
} });

// ---- 8: the next shot comes in with trans: 'zoom' and its camera already moving ----
shot({ say: 'Inside your head', trans: 'zoom', build(S) { /* 12.8 */ } });
```

The thing passed through is a real object of the scene that opens before the camera reaches it. The outgoing camera
peaks in speed on the cut (`ease: 'inCubic'`, ending just after `S.t1`); the incoming shot decelerates (a `pull` /
`reveal` from a closer framing, or `push` with `at: S.t0 - .1`).

### 12.8 An x-ray / inside view (xrayScan)

```js
// ---- 8: inside your head the alarm goes off ----
shot({ say: 'Inside your head', trans: 'zoom', build(S) {
  S.room({ w: 6, d: 5, h: 2.8, wall: '#56648e', floorKind: 'carpet', floor: '#6a4a5a' });
  S.light('night', { ki: 3.2, hi: 1.2 });                                     // a phone-bright night: blue, but the subject reads (check_layout `dim`)
  S.prop('bed', { at: [0, -2.1] });
  S.prop('side_table', { at: [1.25, -2.6] });
  const nightstand = S.prop('side_table', { at: [-1.25, -2.6] });
  S.prop('desk_lamp', { on: nightstand, at: [-1.25, -2.6], ry: .5 });       // a practical beside the subject lights the face
  S.prop('wall_clock', { at: [0, -2.99], mount: 2.1, time: '3:12' });
  S.prop('window', { at: [1.6, -2.99], view: 'night', mount: 1.1 });
  const you = S.char('main', { at: [.2, -.9], ry: 0, face: 'calm' });
  // what the x-ray shows: a brain with an alarm bell, hung on the head group so it moves with the head
  const brain = new THREE.Group();
  const lobe = new THREE.Mesh(new THREE.SphereGeometry(.15, 32, 24), toonMat('#f29ab0', { rough: .5, emissive: '#f29ab0', ei: .35 }));
  lobe.scale.set(1.15, .9, 1); brain.add(lobe);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(.04, 20, 14), toonMat('#ff3b2f', { emissive: '#ff3b2f', ei: 0 }));
  bell.position.set(.06, .12, .06); brain.add(bell);
  outlineAll(brain, '#2a1d17', .004, 1.2);
  brain.position.set(0, .03, -.02); you.toon.head.add(brain);
  const tScan = S.at('head'), tAlarm = S.at('alarm'), tOff = S.at('off');
  S.fx('xrayScan', { of: you, inside: brain, t: tScan, back: tOff + .35, xOpacity: .35 });   // lighter shell: the inside reads
  S.tick(t => { bell.material.emissiveIntensity = t >= tAlarm - F ? 3 : 0; });             // the bell lights ON its word
  you.jolt(tAlarm + 4 * F, { face: 'shocked', sweat: true });                               // the face shows once the scan is back
  S.grade(t => { const k = seg(t, tAlarm - 2 * F, tAlarm + 2 * F) * (1 - seg(t, tOff + .2, tOff + .4));
    return { tint: [1 + .35 * k, 1 - .25 * k, 1 - .25 * k] }; });                           // a red wash in on "alarm", out after "off"
  S.camera('creep', { on: you, frame: 'mcu', react: [{ at: tAlarm + 6 * F, amt: .12 }] });
  S.sfx('alarm', tAlarm, { dur: .9, gain: -6 });
  return { you, brain };
} });
```

While the scan is on, the subject is a translucent shell: its face is not drawn. Put face beats before the scan or after
it sweeps `back`. Inside objects read best slightly emissive.

### 12.9 A match dissolve between two shots

```js
// ---- 9: your eye looks like a clock ----
shot({ say: 'Your eye looks', build(S) {
  S.room({ w: 6, d: 5, h: 2.8, wall: '#7d8f8a', floorKind: 'wood' }); S.light('interior');
  S.prop('bookshelf', { at: [-1.4, -2.75] }); S.prop('floor_lamp', { at: [1.3, -2.5] }); S.prop('potted_plant', { at: [.4, -2.6] });
  const you = S.char('main', { at: [0, -.6], ry: 0, face: 'thinking' });
  you.look(-.6, .5, S.at('looks'));                                          // pupils up-left
  S.camera('push', { on: you, from: 'mcu', to: 'cu', into: true });          // ends on a big round head, centred
  return { you };
} });

// ---- 10: a clock that never stops ticking ----
shot({ say: 'A clock that', trans: 'match', build(S) {
  S.room({ w: 6, d: 5, h: 3, wall: '#c9b48a', wallKind: 'wallpaper', floorKind: 'wood' });   // back wall at z = -3
  S.light('interior');
  const clock = S.prop('wall_clock', { at: [0, -2.97], mount: 1.6, r: .2 });
  const cab = S.prop('cabinet', { at: [0, -2.7] }); S.prop('vase_flowers', { on: cab, at: [.3, -2.7] });
  S.prop('picture_frame', { at: [-1.1, -2.99], art: 'portrait' }); S.prop('picture_frame', { at: [1.1, -2.99], art: 'sunset' });
  const hands = clock.userData.hands;
  S.tick(t => { hands.minute.rotation.z = -Math.floor(t * 2) * .1; });      // the hand ticks twice a second
  S.camera('creep', { on: clock, frame: .8, place: [0, .25] });              // the clock lands where the head was, at its size
  S.sfx('tick', S.at('ticking'), { dur: .6, gain: -8 });
  return { clock };
} });
```

Check a match with render_frames at the new shot's `t0` (the middle of the dissolve) and adjust `frame` / `place` until
the two round shapes sit on each other.

### 12.10 A crowd with a cascade

```js
// ---- 11: and the whole town lines up to watch ----
shot({ say: 'And the whole town', build(S) {
  S.floor({ kind: 'asphalt', size: [60, 60] }); S.sky('day'); S.light('day', { shadowSize: 10 });
  S.prop('road', { at: [0, 2.5], length: 30 });
  S.prop('shop', { at: [-3.2, -5], text: 'BUNS & CO', color: '#e9c46a' }); S.prop('shop', { at: [2.4, -5], text: 'FIX-IT', color: '#9fc4b8', seed: 2 });
  S.prop('street-lamp', { at: [-.5, -2.8] }); S.prop('bus-stop', { at: [5.6, -2.6] }); S.prop('hydrant', { at: [1.2, -2.4] });
  S.info('sign', { at: [-5.2, -2.2], text: 'LINE\nSTARTS\nHERE', style: 'wood', arrow: 'right', mount: 'posts', height: 1.1 });
  const ids = ['juno', 'dex', 'otis', 'rose', 'walt', 'priya', 'sam', 'lola', 'viktor', 'mei', 'hugo', 'ada'];
  const line = ids.map((id, i) => S.char(id, { at: [-3.2 + i * .62, -1.3 - (i % 2) * .12], ry: -.25, face: i === 7 ? 'bored' : 'neutral' }));
  const you = S.char('main', { at: [.9, .3], ry: -.5, face: 'smug' });
  const tWatch = S.at('watch');
  line.forEach((a, i) => { if (i !== 7) a.headTo(you, tWatch - 6 * F + i * 3 * F).face('happy', tWatch - 2 * F + i * 3 * F); });   // 3 frames apart; one never turns
  you.gesture('wave', S.at('lines'), { until: tWatch + .6 });
  S.camera('creep', { on: you, frame: 'ws', side: -35, place: [.15, 0], into: true });
  return { you, line };
} });
```

Extras never blink (no `blinks()`), stay calm and still, and never act unless the beat is theirs.

### 12.11 The loop back to the opening

```js
// ---- 12: then it all starts again ----
loopShot({ say: 'Then it all starts' });          // replays shot 1's set and camera, ending on its first frame
```
