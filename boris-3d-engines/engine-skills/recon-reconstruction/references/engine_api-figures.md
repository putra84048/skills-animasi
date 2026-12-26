# engine_api.md detail — Figures: sequences and contact

Detail for `engine_api.md` §Figures (lib/figures.js, engine v17). The source of truth for people is references/characters.md (the two bodies, finishes, roles, `settings.figures`, groups, the user's own uploaded characters, the whole `f.` API), with references/animations.md (the clip catalog, lib/anims.js: `findAnims(tag)`, `f.play('<clip>')`) and references/hands.md (when present: objects in the hands, lib/hands.js `hold()`). This file holds only what those files do not cover. Open it (`muse.read`) when scheduling a figure's actions over time or putting an object in its hands.

## Scheduling actions: never snap

Never switch actions with a ternary on t (it snaps): every change of action crossfades. Preferred, the whole schedule of a figure called every frame with the time only (stateless: any frame rendered alone = the frame played):

```js
f.sequence([{ act: 'stand', t0: 0, x, z, ry }, { act: 'walk', t0: 3, to: V(2, 0, 1) }, { act: 'stand', t0: 5.5 }, { act: 'sit', t0: 6, seat: .45 }], t)
```

Step keys: `act` (an act or any catalog clip name), `t0`, `blend` (s; default `blendFor(prev, act)`: sit<->stand 0.5, seated<->seated 0.45, gestures 0.25, walk starts/stops 0.35, else 0.3), `loop`, `rate`, `start` (clip time at t0), `seat`, `x/y/z/ry` (a step without them stands where the step before ends; yaw changes turn smoothly). Walk steps (walk, walkCarry, jog, run, sneak + `dir` or `to`): from `from` (default: where the step before stands) at `speed` (default the clip's, `f.speed(clip)` m/s) or reaching `to` exactly by the next step's t0; the clip time follows the distance (no foot slide). `f.timeline([{ t, act, opts }], t)` is the same written as switches.

## Contact: hands on objects

Contact rule: move the object FIRST, then call act; contact is re-solved inside every `act()` / `walkAt()`.

```js
const h = f.holdTwoHand(painting, { leftAt: [-.31, -.04, 0], rightAt: [.31, -.04, 0], curl: .5, weight: 0 });   // obj-local edge points
h.weight = ramp(.1, .8, u);            // fade the hands onto the frame (ramp is exported); f.release(painting) lets go
f.holdTwoHand(p, { leftAt: [-.31, -.04, 0], rightAt: [.31, -.04, 0], attach: 'chest', at: [0, -.16, .24], rot: [0, Math.PI, 0] });   // carried while walking
f.contactReport();   // [{ hands: { l: { dist, forearmIn, handIn }, r: {...} } }]: dist <= 0.02 m, forearmIn 0
```
