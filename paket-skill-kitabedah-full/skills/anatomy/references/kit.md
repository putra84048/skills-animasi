# Kit API

Everything is in `kit/iso-kit.ts` (same API in `kit/iso-kit.mjs`). World `[x, y, z]`: x/y on the floor, z up, ~1 px units. Screen `[sx, sy]` in the SVG viewBox. Paths are SVG `d` strings, rounded to 0.1.


## 1. Types
```ts
type Flat = [number, number];            // screen point
type Point3 = [number, number, number];  // world point
type Plane = [number, number];           // floor point (x, y)
interface Plan { x: number; y: number; w: number; d: number; r: number }   // rounded rectangle on the floor
interface Projection { origin: Flat; scale: number; azimuth?: number; elevation?: number }
interface SolidPaths { fill; outline; crease; top; shades: string[4]; bevel?; seamless? }
type Tone = "hi" | "mid" | "lo" | "faint";
type LineTone = Tone | "lit" | "red" | "green" | "blue";
```

## 2. Camera
| Function | What it does |
|---|---|
| `fitProjection(points: Point3[], width, height, { pad = 24, headroom = 0, azimuth = 45, elevation = 30 })` | A projection that centres and fits these points in the viewBox. Pass every extreme point, such as `boxCorners(plan, z0, z1)` and the tallest tip. |
| `iso(point, P)` | World to screen. |
| `depthOf(point, P)` | Larger means nearer the viewer. Sort ascending to paint back to front. |
| `towardViewer(P)` | The floor direction pointing at the viewer, `[cos a, sin a]`. Faces whose normal points this way are visible. |
| `screenRise(h, P)` | How many screen px a height of `h` covers. |
| `cameraOf(P)` | The raw sines and cosines. |

## 3. Solids
All solids are prisms extruded straight up from a floor outline.

| Function | What it does |
|---|---|
| `slabOf(plan, z, h, P, steps = 8, bevel = 0)` | A rounded box. `steps` is the points per corner (2–4 for small parts, 8–10 for large rounded ones). `bevel` (0.3–1.6) adds a highlight line inset on the top along the visible edges, running into the silhouette corners. |
| `cylinder(cx, cy, r, z, h, P, steps = 32, bevel = 0)` | A round post, puck, foot, knob or pad. Use 16–20 steps for small ones and 56–72 for big discs. |
| `extrude(ring: Plane[], z, h, P, { convex = true, bevel })` | Any floor outline. For concave outlines pass `convex: false` (the fill becomes faces rather than a hull). |
| `ringOf(plan, steps)` / `roundedPlan(plan, steps)` | A rounded-rectangle outline as points. |
| `circleRing(cx, cy, r, steps)` | A circle outline as points. |
| `insetPlan(plan, by)` | Shrinks a plan (use a negative `by` to grow it). Keeps the radius sensible. |
| `corners(plan, inset)` | Four floor points inset from the corners, for feet and screws. |
| `boxCorners(plan, z0, z1)` | The eight corners, for `fitProjection`. |
| `haloOf(plan, z, h, P)` | A fill path for a soft shadow: `<path class="iso-halo" d=…>`. |

`SolidPaths`: `fill` (paper-coloured, hides what's behind), `shades[0..3]`, `top`, `crease`, `bevel?`, `outline` — painted in that order by `solidSvg`/`<Solid>`.

## 4. Lines on faces
| Function | What it draws |
|---|---|
| `onTop(points: Plane[], z, P, closed?)` | A polyline on a horizontal face. |
| `lineOnTop(a, b, z, P)` | One segment on a horizontal face. |
| `planOutline(plan, z, P, steps)` | A rounded-rectangle outline on a face, used for grooves and inlays (`insetPlan`). |
| `ring(cx, cy, r, z, P, steps)` | A circle on a face, used for screw rings, bezels and seats. |
| `segment(a, b, P)` | Any 3D segment. |
| `rise(at, z0, z1, P)` | A vertical segment. |
| `pointsAt(points, P)` | Projects a list of points, for screw and rivet dots. |
| `dotGrid(x, y, cols, rows, gap, z, P)` | Projected perforations. |
| `topMatrix(at, z, P, along = "x")` | A transform that lays text flat on a top face, for `faceTextSvg`/`FaceText`. |
| `sideMatrix(at, z, P, "left" \| "right")` | The same, on a vertical face. |

## 5. Parts library
| Function | Returns |
|---|---|
| `knurl(cx, cy, r, z0, z1, count, P, inset = 0.4)` | Vertical lines on the visible half of a cylinder. |
| `sideArc(cx, cy, r, z, P, steps)` | The visible front half of a horizontal circle on a cylinder side: seams and bands. |
| `sideSeam(plan, z, P, steps = 8)` | The visible near half of the rounded plan at height `z`, wrapping its corners and ending exactly on the slab's vertical silhouette edges. Pass the slab's own `steps`, and draw it as the slab's `inner`. It is the way to draw a weld bead, a band, a lid seam or a trim line on a box: never a `segment` inset from the corners. |
| `ringSeam(ring, z, P)` | `sideSeam` for any floor outline (the ring you gave `extrude`). |
| `sideRing(center: Point3, r, "x" \| "y", P)` | A circle on a vertical face: bores, rod ends, lenses. |
| `coil(from, to, [cy, cz], r, turns, "x" \| "y", P)` | `{ back, front }` spring halves, so you can paint back → rod → front. |
| `topTicks(from, to, step, every, edge, z, [minor, major], P, axis)` | `{ minor, major }` ruler ticks on a top face, growing from the line `edge` in +y (or +x). |
| `sideTicks(from, to, step, every, face, top, [minor, major], P, axis)` | Ticks hanging down a vertical face. |
| `radialTicks(cx, cy, r, count, every, z, [minor, major], P, from = 0, span = 2π)` | Dial and turntable ticks. Angle 0 points to −y, increasing clockwise as seen from above. |

## 6. Moving things
| Function | What it does |
|---|---|
| `translateAlong(P, [dx, dy, dz])` | A `"translate(x y)"` string that moves a pre-built group by a world offset. Use it for carriages, drawers, plungers and lifts. |
| `holdStill(element, [dx, dy])` | Gives every `[data-hold]` element inside `element` the opposite translate, so a clip stays where it is while the group it sits in moves by `[dx, dy]` screen units. Call it with the same offset whenever you move an item that holds a `G.rodOut` clip. |
| `axisVector(P, [1, 0, 0])` | The screen vector of one world unit. Use it to turn pointer movement into world movement. |

Rotations about z can't use a screen transform: rebuild the rotating paths each frame/step (cheap for a needle or small part).

## 7. SVG strings (framework-free)
`solidSvg(paths, { tone, crease, halo, lit, flat, className, inner })` — paints a solid; with `paths.seamless` the group gets `data-seamless` so tone sheets show no hairlines. `inner` is line markup placed just before the outline, for seams/weld/band lines under the silhouette stroke. `lineSvg(d, { tone, dotted, dashed, flow, className, free })` — `flow` animates dashes; `free` marks an end meant to stop on a bare face (every other line end must land on something). `dotsSvg(points, { size, tone, pulse })` — a point may carry opacity as a third value. `fadedSvg(list, style)` draws opacity-carrying lines (e.g. from `ribsOf(..., { fade })`); `fadeLineSvg(points, { fade, tone, className, stops })` fades one line's ends instead of stopping it (keep a ramp shorter than a quarter turn). `wireSvg(from, to, { via, tone, dotted, dashed, flow, ends, size })` — a connector with terminal dots. `faceTextSvg(transform, text, { size, tone, anchor })`, `groupSvg(children, { class, transform, "data-part" })`, `figureSvg({ width, height, label, body, standalone, className })` (label = accessible description of what the object shows).

Full mechanics (seamless stroking, gradient ramps, opacity grouping): `kit-detail/svg-strings.md`.

## 8. Card and page
`plateHtml({ fig, title, hint, readout, keys, caption, body })` — the card (`keys[].mark`: `raised/flat/lit/edge/dim/dotted/dashed/red/green/blue`; readout carries `data-readout`). `pageHtml({ title, theme = "dark", body, script, width = 650 })` — standalone document with `ISO_CSS` inlined.

Inlining (from `scripts/inline-kit.mjs`): prepend `kitScript()` so live code can call kit functions; add `glScript()` after it on a shader page (`kitScript() + glScript() + live`). Never redeclare `smooth`/`burst`/`settle` in live code — a second `const smooth` kills the page. `turnScript()` inlines the 3D runtime: `turnScript() + glScript() + live`. Full notes: `kit-detail/card-react-tools.md`.

## 9. React components
`kit/react/draw.tsx` (server-safe): `Solid`, `Line`, `Wire`, `Dots`, `FaceText`, `IsoFigure`, `Plate` (props mirror the SVG-string functions; `Solid` takes `inner`, `Dots` points may carry opacity). `kit/react/live.tsx` (`"use client"`): `useReadout()` → `{ anchor, say }`; `useLoop(tick, running)` → `kick()`; `follow(...)` easing; `spring(...)` (true when settled); `useEased`, `useInView`, `useStillness`, `asksForStillness`, `Stage`. Full component/hook list: `kit-detail/card-react-tools.md`.

## 10. Round parts on any axis (`kit/lathe.mjs`)
`kit/lathe.mjs` turns a profile around **any** axis (bells, chambers, flanges, valve bodies, volutes, fittings, angled actuators, vertical-face connectors) and returns the same `SolidPaths` as `slabOf`. Import as `import * as G from "../../kit/lathe.mjs"`. A frame is `{ o, a, u, v }` (origin, unit axis, two unit radial directions); a point is `(s, r, angle)`. `frameAlong(o, a)` chooses `u`/`v`; `frameOf(o, a, u, v)` makes angles mean something. Also `pointOf`, `radialOf`, `tangentOf`, `angleToward`.

A meridian is `[s, r]` points; `[s, r, 1]` marks a smooth ring (no crease there). Entry points: `lathe(meridian, F, P, options)`, `solidOf(profile, F, P, options)` (the usual turned part), `bandsOf(profile, cuts, F, P, { slope, radius, … })` (one body cut into depth-sortable bands sharing one normal field/surface; returns `{ bands, sidesOf, radius, slope, steps, s0, s1 }`), `disc`, `ringBand`, `sphereOf` (exact smooth tones, `seamless`, under 3 KB — use for balls instead of a ~9 KB smoothed profile), `prismOf`/`stadium`, `saddleOf` (seat flanges on it where a flat flange on a curved body would leave a rim gap), `silhouetteOf`/`silhouettePoints`, `profileCurve`, `outlineOf`, `softOf`, `stepsFor`.

**Smooth shading — the rule that bites.** Without it a curved profile shows a staircase of tone blocks. `smooth: "auto"` (default) turns on with any `[s, r, 1]` vertex. **Hand-typed knots are not a curve:** the monotone Hermite is only C1, so tone bands stall and lurch. Any curved body larger than a fitting gets an analytic profile and `smooth: { slope }` (or `{ slope, radius }`, which `bandsOf` passes to every band); sample `r(s)` densely. Don't build bands by hand from separate `bandOfProfile` two-knot chords: tones step at every joint and the outline kinks.

Lines/dots on round surfaces (visible side only; `slope` is `dr/ds`): `arcOf` (draw seams *under* the outline via `inner`), `circleOf`, `ribsOf` (`fade` + `seams`, draw with `fadedSvg`), `rodOut` (`{ paths, clip, from, to, stroke, reach }`; clip with `data-hold`, move, `holdStill`, record `A.slide`), `spokesOf`, `dotsOf`, `fadeOf`, `facingOf`. Paths in 3D: `fillet` (with `{ P, tube }`, a bend seen edge-on projects to `R·f²` and folds below the tube radius — needs long legs or an elbow), `resample`, `pathLength`, `cut`, `pointAlong`, `tangentAlong`, `spiral`, `arcPoints`. Vectors: `viewOf`, `lightOf`, `scaleOf`, `toneOf`, `bandOf`, `dot3`/`add3`/`sub3`/`mul3`/`len3`/`unit3`/`cross3`/`lerp3` (full list in detail).

**Trap:** four-tone quantisation follows each facet row's slope when unsmoothed — mark curved knots smooth or pass `smooth: true`; use `bandsOf` on a banded body.

Full signatures and the Raptor bell example: `kit-detail/lathe-and-bands.md`.

## 11. Pipes, tubes and cables (`kit/tube.mjs`)
```js
import { tubePieces, tubeSvg, runsOf, crossingsOf } from "../../kit/tube.mjs";
```
`tubePieces(points3, radius, P, { maxLength = 30, spacing = 2.2, closed = false, breaks = [], gaps = [], caps = true, stripes = "auto", rings })` splits a route into ribbon chunks (paper body, shine toward the light, shade away, two edge lines; neighbours overlap 0.5 units so no seam shows). `radius` may be a number or a function of `t`. `gaps` are undrawn `[from, to]` spans a collar/clamp/valve covers; gap ends get elliptical caps. Returns `[{ mid, body, shine, shade, edges, wide, points, radii, ends, from, to }]` — record `points`/`radii` for the audit. `tubeSvg(piece, { tone = "hi" })` draws one piece; `rings` adds a fading cross-section texture (braid, corrugation, tape) via `ringsSvg`. `runsOf(total, gaps)` gives drawn spans; `crossingsOf(points, centre, axis, radius)` gives where a route crosses a clamp disc, to turn into gaps. The `.tb-*` fills are in `ISO_CSS`.

Depth-sort each piece at key `G.dot3(piece.mid, G.viewOf(P))` (short pieces where a pipe weaves, long ones for a flat ring; in a dense figure let `orderKeys` §12 settle keys). **Anything that wraps a pipe splits it:** gap the pipe at the collar, or no key can order the chunk. Copy the Raptor `pipe()`/`cable()` patterns (detail).

Full contract: `kit-detail/tubes.md`.

## 12. The audit (`kit/audit.mjs`)
```js
import * as A from "../../kit/audit.mjs";
```
**Hook:** record everything, settle keys, end with `auditOrExit`:
```js
const R = A.recorder(P, { order: STAGGER, spring: SPRING });
R.put({ piece: "base", at: centre, bias: 0.1, svg, shapes: [R.solid(A.slab(plan, 0, 6, { name: "base.plate" }))] });
R.route("base.cable", route, 0.6, { piece: "base", gaps, limp: true });
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
A.auditOrExit(R, P, { crowd: [] });
```
`node build.mjs --audit` prints the report and exits non-zero on any failing line; without the flag it returns at once. No `order` ⇒ every explode check reduces to the rest pose.

Core API: `recorder(P, { order, spring, ground })` (`put`/`solid`/`route`/`nameFor`), `explodeStates`, `settle(R, P, …)` (runs `overlapsOf` + `orderKeys`; run on every build), `audit(R, P, { allow, crowd, cover, ground, frames, apart })`, `auditOrExit(R, P, { flag = "--audit", … })`, `sameRun`, `grounded`, `keyAt`, `labelOf`, `cameraBasis`. Record a shape for everything drawn, in world units: `solid`, `lathe`, `body`, `disc`, `ring`, `box`, `orientedBox`, `slab`, `extruded`, `cylinder`, `prism`, `traced`, `ball` (optional `meta.flats`), `tube`, `slide` (rod stretching from its gland, posed per state), `moved`, `sdf`, `boundsOf`. `meta` fields (`name`, `owner`, `touch`, `bundle`, `limp`, `seated`, `cut`, …) and tube-run fields (`tips`, `tipRims`, `free`, …) are listed in full in `kit-detail/audit.md`. Shapes carry the drawing item's `move`/`ride`/`piece`.

States: `uniformStates(10)` (0, 0.1 … 1, solver only); `springStates(order, { stagger, stiffness, damping, substeps, fps = 60, settle, stride, reversals })` replays the page's springs; `reversalsOf(order, stagger)` puts a reversal 8 ms either side of every stagger boundary — where the bad windows are; `prefixStates(order, { shares })`; `shareOf`/`offsetOf`.

**Checks:** clearance (`clearances`), solid clearance (`solidClearances`), crowding incl. slender solids (`crowding`, `slenderOf`), stand-in shapes (`coverage`), terminals (`mountsOf`/`terminals`), loose ends apart (`looseEnds`), folds (`folds`), self-overlaps (`selfOverlaps`), wobble (`wobble`), seats (`seats`), supports (`supports`), depth order (`overlapsOf`, `orderKeys`, `depthOrder`). `report`/`failures` format/count. It never sees line markup — run `scripts/lines.mjs`. On the Raptor (478 items, 1,119 states) keys take ~1 min/build, full `--audit` ~3 min.

Full semantics: `kit-detail/audit.md`.

## 13. The WebGL layer (`kit/gl.mjs`)
`GLSL_ISO` (prepended by `glLayer`): camera uniforms `uCanvas/uView/uOrigin/uK/uCam/uTime` and GLSL `viewOf`, `project`, `towardViewer`, `rayOf`, `pixelOf`, `lightDir`, `onFloor/onWallX/onWallY`, `hash12/13`, `noise2/3`, `fbm2/3`, `window`, `tonemap`. Don't redefine any of them — GLSL rejects a second `rayOf`. `rayOf(vb) + t·towardViewer()` is a pixel's ray; `pixelOf()` is world units per canvas pixel.

`glCamera(P)` → `{ origin, k, cam }` (works in Node). `glLayer({ canvas, fragment, view, camera, uniforms, fixed, extensions, maxRatio, onError })` → `{ gl, extensions, set, draw, clear }` or `null` without WebGL/on compile error; `uniforms` are per-frame, `fixed` set once. Values: number, 2–4 array, or longer array/`Float32Array` for a uniform array; no ints, matrices or samplers (a `sampler2D` defaults to unit 0). JS helpers: `smooth(a, b, x)`, `burst(age, rise, fall)`, `settle(state, target, dt, seconds, calm)` (critically damped spring on `{ x, v }`).

3D figures: `GLSL_TURN` (`toGroup`/`toWorld`/`dirToGroup`/`dirToWorld`, cover masks `uCoverEdge[60]`, `uCoverCount[6]`, `coverOf`; it defines `toWorld` — don't prepend it to a fragment declaring its own) and `glslPose(Name, prefix)` fed by `TURN.poseUniforms`. Full contract: `references/webgl.md`; full tables: `kit-detail/webgl-and-turning.md`.

## 14. Tools
`scripts/capture.mjs` — one-shot screenshots (WebGL on; `--times`, `--key`). `scripts/drive.mjs` — scripted headless sessions (`--no-webgl`, `--preload`; actions `["lines"]`, `["turn", …]`, `["orbit", …]`). `scripts/lines.mjs` — line-end check, exits 1 on failure. `scripts/inline-kit.mjs` — `kitScript()`/`glScript()`/`turnScript()` as plain script. `scripts/turn-check.mjs` — 3D fidelity/order/pops/lines/perf/states checks. `scripts/turn-bench.mjs` — emit/order CPU time over 360 angles. Flags and details: `kit-detail/card-react-tools.md`; see `references/verify.md` and `references/3d.md` §14.

## 15. Turning groups (`kit/turn.mjs`, `turn-build.mjs`, `turn-audit.mjs`)
The optional 3D mode; `references/3d.md` is the guide.
```js
import { turning, separate, gjk } from "../../kit/turn-build.mjs";
import { TURN, TURN_CSS } from "../../kit/turn.mjs";
import * as TA from "../../kit/turn-audit.mjs";
```
`turning(P, { recorder, scale = 1 })` → `T`: `T.group(name, { parent?, turn | slide | hinge | free })` (degrees for turn/hinge, world units for slide, `{ R | q | axis+angle, t, world? }` or `null` for free); `T.layer`/`T.stack`; parts `T.prism`, `T.round`, `T.lathe`, `T.ball`, `T.tube`, `T.fixed`, `T.plane`, `T.billboard`, `T.split` at rest in world coordinates (common options `{ name, group, layer, tone, crease, lit, material, owner, details }`; signatures in `3d.md` §4); `T.build({ statics, poses, verify, strict })`; `T.parts/groups/layers/routes/data/built`. `details`: `seams`, `ribs`, `bolts`, `dots`, `rings`, `rules`, `bevel` (each constructor takes its own subset). Materials: `gold`, `chrome`, `steel`, `gunmetal`, `rubber`, `brass`, `copper`. `separate`/`gjk(A, B, …)` → `{ n, d, margin }`.

`TURN.mount(stage, data, { onHold, onFrame, follow })` is the controller (`set`/`render`/`pose`/`anchor`/`cover`/`order`/`destroy`; installs `window.__isoTurn`); also `TURN.cover`, `TURN.poseUniforms`, `TURN.anchor`, `TURN.floorOf`, `TURN.rotation/quat/compose`, materials/CSS, and the tools pipeline (`camera/poses/cams/prepare/emit/order/frame/gjk/…`).

Orbit audit: `orbitOrExit(T, R, P, { flag = "--audit", … })` runs `orbit` with the flag, exits 1 on failure, ends `turn audit passed` only for a full run (`partial`/`quick` otherwise); also `orbit`, `orbitReport`, `orbitFailures`, `posed`, `eventsOf`.

Full member tables: `kit-detail/webgl-and-turning.md`.

## Detail Files
- `kit-detail/svg-strings.md` — full §7 (`solidSvg` seamless/inner, `lineSvg` free/flow, fading). Open with `muse.read` when a line must fade/end free or seamless hairlines appear.
- `kit-detail/lathe-and-bands.md` — full §10 (frames, lathe solids/lines/paths, smooth modes, `bandsOf` example, traps). Open when building/shading any turned part.
- `kit-detail/tubes.md` — full §11 (`tubePieces` contract, depth-sorting, gap-at-collar, `pipe()`/`cable()`). Open when routing a pipe/cable.
- `kit-detail/audit.md` — full §12 (recorder, shapes/meta, states, every check with options). Open when recording shapes or diagnosing an audit failure.
- `kit-detail/card-react-tools.md` — full §8/§9/§14 tables (card/page/inlining, React, tool scripts/flags). Open when inlining a page, using React, or choosing a tool.
- `kit-detail/webgl-and-turning.md` — full §13/§15 (`glLayer` values, `GLSL_TURN`/`glslPose`, `turning`/`TURN` tables, orbit audit). Open for a shader page or 3D figure; see also `references/webgl.md`, `references/3d.md`.
