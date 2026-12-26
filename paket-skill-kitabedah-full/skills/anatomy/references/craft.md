# Craft

How a figure comes to read as a crafted object rather than a diagram. Every rule here came from a figure that was rejected or approved by a demanding reviewer. Recipes and audit mechanics live in the detail files listed at the end; open them with `muse.read` when the task matches.

## 1. What "crafted" means

1. **A real object you could build.** Named at a glance — a test rig, a dial indicator, a chest of drawers, a gantry plotter, a lock. Invented for the subject, never traced from a reference.
2. **Many small, precise parts.** 30–60 solids and 300–500 paths inline; a hero subject can carry far more (desk computer ~85 solids, Raptor ~270 solids in 478 depth-sorted items). Every part rests on another, aligns to its neighbours and has a job. Density comes from structure (feet, rails, stops, bushings, knobs), not texture.
3. **Volume.** Real thickness, sides shaded in four tones, lighter tops, bevels that catch light, a soft halo underneath.
4. **Calm.** Thin 0.6 px lines, restrained palette, one lit accent, motion eased and slow enough to follow.
5. **Truth.** Live, correct numbers; motion follows the real model — springs with real stiffness, true sizes and thresholds.

## 2. Anti-patterns

- **Abstract stacks.** Floating plates/slabs/tiles standing for "layers" read as nothing. Make drawers, trays in a rack, plates on guide pillars, or cards in a holder.
- **One big plain slab.** Break a large surface into base, carriage and parts; add a groove, screws, a ruler, a label plate.
- **Blueprint furniture.** Leader lines, numbered balloons, dimension arrows, hatching, dashed hidden edges and floating labels belong in legend and caption, not the drawing.
- **Lines that stop in mid-air.** Guide fans, connectors ending short, a crease stopping before the silhouette corner. Every line lands on something — or ends on a real edge, or fades out. A texture that stops dead mid-surface (bolt rows, ribs short of their seams, ticks floating with no ruler) is broken at close-up; the owner's rule: "we'd rather fade them out at the end than an instant stop". `node scripts/lines.mjs page.html` fails every line end that touches nothing (`verify.md`, "Line ends"). See `craft-detail/clearance-and-shading.md`.
- **Wireframes.** See-through boxes where back edges show.
- **Colour everywhere.** Monochrome unless colour is the subject: one lit accent plus true RGB only for colour channels. A fluid is not colour by default — oil, water and coolant are tints of the figure's own inks, and the `--no-webgl` fallback draws the same tint as the shader.
- **Text in the drawing.** At most one tiny engraved label (`FaceText` on a face). Everything else goes in card corners, legend or caption.
- **Copying a reference.** Take mood and finish, then invent the object.
- **Raw pointer jumps.** Parts that snap to the cursor. Ease everything.
- **Pipes through pipes.** Every pipe and cable keeps clear of everything but its own connection; crossings are drawn in true depth order and `kit/audit.mjs` proves both (`craft-detail/clearance-and-shading.md`). At 1× it can look fine and still be wrong — the owner found cables through ducts only on zoom.
- **Stand-in shapes.** Record the true shape of what you draw. A stand-in that covers under 60% of its drawing fails the audit's stand-in check; overlapping rod copies notch the outline as they move. A sliding rod is one rod (recipe in `craft-detail/parts-recipes.md`).
- **Dark-theme glows pasted on white.** Light ships for every site figure. Darkening a dark glow gives "red ink smoke"; on paper, light reads through saturation and a darker physical ground (section 7).
- **Shaders that pop or are cut.** Every shader term rides an envelope and reaches zero before any bound (`webgl.md` section 7).
- **Fixing one close-up by eye.** Tuning a painter's key or nudging a waypoint until one screenshot looks right breaks another frame or theme (the Raptor's hand-set keys: 323 depth-order problems). Measure with the audit, then look.

## 3. Parts vocabulary

`P` is the projection, `k` is the kit (`import * as k from "./iso-kit"`), z is up. Full recipes — base plate on feet, ruler strip and label plate, seams/welds on a box, rod out of a gland, rails/stops/carriage, post/collar/clamp/thumb screw, knurled knob, split coil spring, dial gauge, drawer, turntable, dot grids, lamp/probe/finger stacks — are in `craft-detail/parts-recipes.md`. Three rules recur everywhere:

- **Ticks are rooted.** `topTicks` grows from `edge`, `sideTicks` hangs from `top`: put that edge on (or within 1 unit of) the strip's or face's edge. Marks floating on a bare plate are a texture that floats at both ends.
- **Seams run edge to edge.** A weld/band/lid line on a box wraps the visible corners and ends exactly on the vertical silhouette edges (`k.sideSeam`, passed as `inner`, with the slab's own `steps`); a one-face line runs the full face, never inset by a few units. Slots and vents are closed outlines with no ends. The label plate's rule lines are the one exception — pass `{ free: true }`.
- **A sliding rod is one rod.** Built once at full length (visible + stroke), clipped at the gland with a `data-hold` clip moved by `holdStill(el, [dx, dy])`, recorded with `A.slide`. Never overlapping copies.

## 4. Tones

| Element | Tone |
|---|---|
| Base, feet, floors | `lo` |
| Structure: posts, rails, frame, carriage, case | `mid` |
| The subject: the thing being explained | `hi` |
| The part the reader should watch now | `lit` (one only) |
| Grooves, inset outlines, floor grid | `faint` |
| Minor ticks | `lo` |
| Major ticks | `mid` |
| Zero mark, pointer line | `hi` |
| Screws and rivets | dots `mid` at 0.4–0.55 |
| Crease (top/side join) | `faint` (default), `lo` on hi parts |

A `Solid` with `lit` gets a white edge and a lighter top — use it for the moving subject, the plunger, a picked drawer.

## 5. Painter's order

- Base first, then everything resting on it. Within a level, sort by `depthOf(centre, P)` ascending: far before near.
- **Split wrapping parts:** back half → inner part → front half (spring/frame around a carriage: back bars → rods with back coil halves → carriage → glass → front coil halves → front bars → dial).
- **Moving parts** sit in a `<g transform>` at their slot in the order. If a part can pass in front of and behind the same neighbour, split the neighbour or bound the motion so order never changes.
- **Stepped surfaces:** taller steps further back, so a probe on a lower step is not hidden by a taller one in front.
- A vertical part through a horizontal one (post through clamp) is drawn in two segments, below and above.
- **A clip cut is an edge.** Make the clip section flush with the joint plane and stroke the cut edge (`data-clip`, moving with the clip); a cut ending bare reads as a line stopping in mid-air, and re-ordering keys cannot fix a genuinely-behind end face.
- **Dense figures settle keys from geometry.** Past a few dozen overlapping parts, hand-set biases fight: give every item its true shape, let `kit/audit.mjs` measure overlaps in every rest and explode frame, and `orderKeys` raises each key just enough (`kit.md` section 12). A pair it cannot satisfy interlocks and needs a split. Measured keys took the Raptor from 190 wrong pairs assembled / 133 apart to zero.
- **Crossings sort per chunk.** A pipe/cable is `tubePieces` chunks, each its own item at its own depth; break long chunks at a crossing (`breaks`) so the nearer chunk can draw later.

## 6. Camera and composition

- Default azimuth 45°, elevation 30°. Rotate azimuth (35–60°) so the face carrying the mechanism points at the viewer (test rig: 57° for the long side); raise elevation to look into something open (ripple tank: 44°).
- Fit with `fitProjection(boxCorners(...) ∪ tallest points, width, height, { pad: 24–34, azimuth })`. Typical viewBoxes 600 × 340–380.
- The object fills about 55–65% of the card, with air around it, not touching corner labels; sizes consistent across a set.
- On phones (390 px), if parts get too small scale the SVG to about 110–118% inside a card with `overflow: hidden` and a negative margin (`stretch.css`).

## 7. Themes

`ISO_CSS` tokens on `.iso`; dark is the default, `.iso[data-theme="light"]` is light. Every fill and stroke reads a token, so a theme is a token set:

- **Paper** (`--anatomy-paper`) equals the card colour, so fills hide what is behind without showing as patches.
- **Shades:** four steps, darkest (0, facing away from light) to lightest (3), kept close — about 3% apart in luminance.
- **Lines:** dark mode `hi` near-white, `faint` barely above paper; light inverts this.
- **Halo:** blurred dark fill under the base — strong in dark, about 30% in light.

**Light ships.** Every figure on the isometrics site is light, shaders included. Design light first; keep dark working where cheap.

- **Every colour is a token.** A colour typed into CSS or a shader is a theme bug waiting: give it a light value and a dark override, and have the shader read it from the token (`webgl.md` section 8.3).
- **Cavities get their own token set.** A furnace mouth, ladle, cutaway vessel, water column or duct window is darker for a reason (soot, refractory, depth). Redefine paper/face/top/shades/lines darker, warmer or bluer for that group, mixed toward the light's hue by a variable the live code writes, tokens set to `inherit` in dark. Glows then have a ground without a black box.
- **Mind nested themes.** `.iso:not([data-theme="dark"]) .x` also matches through a light page around a dark plate; order the dark rule after the light one, or key on the plate's own theme.
- **Opacity fades pale to grey.** Anything fading by opacity in light (fallback glow, lit accent) gets a saturated token; its tints are multiply-blended so lines underneath stay visible.

## 8. Round parts and pipes

Full detail — turned-part meridians, flanges/bosses/saddles, valves, volutes, tees, contacts, waypoint routing, harness lanes — is in `craft-detail/round-parts-and-pipes.md`; clearance proof and curved-surface shading are in `craft-detail/clearance-and-shading.md`. The load-bearing rules:

- **Turned parts are meridians:** half-sections `[s, r]` turned with `G.solidOf(profile, F, P)`. Radius jumps at one `s` make machining creases; smooth points (`[s, r, 1]`) shade smoothly (`smooth: "auto"`). A waisted (concave) body is never hulled — `fill: "auto"` switches to silhouette + end arcs. Seam/weld arcs are `G.arcOf(F, s, r, P, { slope })` passed as `inner`, ending exactly at the limb. Long bodies split into `G.bandsOf` bands so each depth-sorts against wrapping pipes; a ring splits its band (band, ring, band).
- **Nothing is sunk into anything.** Contacts are flat-on-flat, tangent, or rim-on-round (`sqrt(R² − a²)` from centre). A sunk part is both in front of and behind its host and no painter's order can draw it. Tee sphere: `R ≥ sqrt(a² + b²)`. Every solid connects through contacts to the stand — a clamp touching only its cable floats.
- **Pipes bend, they don't kink.** Straight legs between real ports, `fillet` bend ≈ 2.6 × pipe radius, every pipe ends on a port with a flange or a terminal dot. Few sizes, all tellable apart: main ducts r 5–8, feeds r 2–4, sense lines r 0.9–1.5, cables r 0.5–0.65. Add the real line's furniture: clamp/weld bands, a bellows where it must flex, a valve on a straight leg where flow is controlled.
- **Route big lines first** (ducts, downcomers, manifolds), then feeds, sense lines, cables. Start each route on the port's normal, long enough for the flange before the bend (`fillet` takes at most 0.48 of the shorter leg; give a turn next to a port at least `R + 3r` of straight). Follow structure, stay on your side of the subject, prefer legs across the screen, leave room for fittings, and **don't land on a rod**: a last leg running along a tie rod on screen reads as plugged into it — approach across the rods. Cross deliberately once, on straights, at a clear angle. Where something wraps a pipe, gap the pipe there (`tubePieces` `gaps`) instead of running through.
- **Clearance is proven, not eyeballed:** record a true shape for every item and route into one `A.recorder`, settle with `A.settle(R, P)`, end with `A.auditOrExit(R, P)` and run `node build.mjs --audit` until every failing line prints zero. Keep ≈1.5 radii between a centreline and anything but its own connection. An interlocked pair is a geometry bug (split, gap, tangent contact) — don't bias it away. First Raptor: 54 clearance problems and 323 depth-order problems, both taken to zero this way.
- **Curved shading is smooth and one-curve:** monotone Hermite interpolation shared by normals, tone sheets, silhouette and hull. Larger curved bodies need an analytic `r(s)` with `smooth: { slope }` at 20–30 knots (the Hermite is only C1 and its tone bands stall and lurch). Silhouettes are analytic ellipses sampled at ~1.5 px; facet counts are for tone fills only. Textures on pipes come from `tubePieces(…, { rings })`, never `stroke-dasharray` down a centreline; ribs end on seams at the same `s` (`ribsOf(…, { seams: true })`) or fade (`fade` + `fadedSvg`); tube stripes run continuously through chunk joints, overhanging 1 unit past each joint.
- **Harness cables run in lanes** on a ring around the body, entering and leaving in order so no drop crosses another, following structure, clamped with the cable gapped at each clamp, every end landing on a connector/plug/sensor. Count what you draw: build the readout from the route list (the first Raptor readout claimed 8 cables while 11 were drawn).

## 9. Exploded views

Worth it when the parts are the explanation (what feeds what, in what order):

- Choose the assemblies the real thing comes apart into (Raptor: 11), not single solids. Move each along its real disassembly direction far enough that its silhouette clears its neighbours: down the axis for stacked stages, out radially for side units.
- Every part keeps a home. Parts bridging two assemblies (actuators, cables) go with the one they stay attached to and still end on something of their own when apart (flange, coupling nut, connector shell). Saddle pads stay on their hosts. Mark each end that comes off its mount (`free: [true, false]`); the audit's `looseEnds` fails every other untouched end and lists the free ones as choices.
- Highlight and motion are separate: a sensor bolted to the chamber highlights with the plumbing but rides the chamber's spring (`ride`, emitted as `data-ride`) — moved with another assembly's vector it slides along and sinks into its mount mid-flight.
- Vectors and stagger must pass nothing through anything in any frame (`references/motion.md`, "Order the stagger so nothing has to pass through"); the audit replays the real springs, opening, closing and reversing halfway.
- List assemblies in the legend as numbered buttons (`01 Gimbal and thrust puck`…) that select, as hovering does. Springs, staggering and per-frame depth re-sorting: `references/motion.md`.

## 10. Screens and things on faces

A screen/dial/display is drawn in the plane of its face (`examples/desk-computer/`):

- **Face plane:** `sideMatrix([0, y], 0, P, "left")` maps local `(x, −z)` onto the vertical face at `y`. Draw glow, scanlines, marks, `<text>` and cursor in those flat coordinates inside that `<g transform>`.
- **Recess:** clip to the rounded outline in the same plane; inner sides are quads between face and face moved `depth` back, shaded by facing (tops `iso-top`, sides by shade); outline `lo` on the face, `faint` at the back.
- **Motion on the face** is a transform in face coordinates (CRT power-off: scale about screen centre to a line, then a dot, with beam line and fading dot).
- **Machine-displayed text** (typed line, counter digits) is part of the object, not a label. Keep the screen's type/size and fit it: cap height ≈ 0.55 of window height; the widest string ever shown (`8.88`, longest unit) must fit the width with ≈0.1 × height margin; clip to the window.
- **Content through an opening** (sight glass, gauge window) sits behind the face: draw the opening's inner walls shaded by facing, clip content to the opening in the face plane as well as its own. Bare face inside the opening reads as a hole drawn on the surface. Shader behind an opening: `webgl.md` section 5.

## 11. Shaders

Fire, exhaust, water, caustics, real lamp light and steam go in a WebGL layer *inside* the drawing, in world space and the same camera, between back and front SVG. `references/webgl.md` has the layer stack, camera contract, craft rules (nothing pops, no hard cut-offs, tonemap and dither, blending per theme) and verification; everything above still applies to the SVG around the effect. Its section 8 covers the light theme, which ships: inks solved from the colour the paper should show, ink that grows with the light, a dark physical ground for every glow, recipes for hot metal, glass, sparks, flame, steam, plasma and Cherenkov light, and a `--no-webgl` fallback that matches the shader.

## Detail Files

- `craft-detail/parts-recipes.md` — section 3 recipes verbatim: base plate/feet, ruler/label, box seams, rod out of a gland, rails/carriage, post/clamp, knob, coil spring, dial gauge, drawer, turntable, dot grids, lamp stacks. Open with `muse.read` when building any of those parts.
- `craft-detail/round-parts-and-pipes.md` — turned-part meridians, parts on a round body (flange, boss, saddle pad, valve, volute, tees), pipe sizes and furniture, waypoint routing, contacts and junctions, harness lanes. Open with `muse.read` for any engine/pump/valve/instrument figure or pipe run.
- `craft-detail/clearance-and-shading.md` — the 6-step clearance/crossing audit proof (recorder, settle, folds, crowding), smooth shading, texture endings and fades, monotone-Hermite limits, ellipse outlines, continuous tube stripes. Open with `muse.read` when pipes pass near anything, lines cross, or a curved surface/texture needs finishing.
- `references/kit.md` sections 10–12 — lathe/tube builders, `tubePieces` gaps/crossings, recorder shapes, `orderKeys`. Open with `muse.read` alongside the detail files above.
- `references/webgl.md` sections 7–8 — shader envelopes, light-theme ink solving and recipes. Open with `muse.read` for any WebGL effect.
- `references/motion.md` — explode stagger, springs, per-frame depth re-sorting. Open with `muse.read` for exploded views.
