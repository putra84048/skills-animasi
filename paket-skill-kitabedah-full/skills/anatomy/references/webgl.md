# WebGL inside the drawing

How to put a shader effect (fire, water, light, glow) inside an isometric figure so it reads as part of the same object, seen through the same camera. Shipped examples: `examples/raptor-engine/` (plume, shock, splash, steam under a rocket engine) and `examples/ripple-tank/` (caustics, shadows, rippled water). Read their `live.js` beside this page.

The user loved the first shader figure but noticed its colour changed instantly between phases, as if the effect had been cut. The bar from that: **nothing pops, nothing is cut, everything sits in the drawing's perspective.** Every rule below came from a bug that broke that bar. This page is the working core; bug-by-bug detail is in the detail files listed at the end.

## 1. When a shader earns its place

Use one for continuous fields lines can't draw: emitted light/glow, fire/exhaust, water, caustics, soft lamp shadows, smoke/steam — the subject, or what it does. Not for solids (parts, edges, ticks, screws stay SVG), decoration (shimmer, gradients, bloom everywhere, noise to look "rich" — if deleting it leaves the explanation intact, delete it), or what SVG shows well (a glowing LED is a `lit` dot).

The SVG must read alone without WebGL: the Raptor still shows its engine with rim light and CSS deck glow; the ripple tank draws crests/nodal lines as SVG (`patternOf`), clipped to the drawn tank shadow, hidden by `.rt-stage[data-gl] .rt-fallback { display: none }` once WebGL runs.

## 2. The layer stack

A shader can't be depth-tested against SVG, so order layers: back SVG (what the effect covers) / canvas (the effect) / front SVG (what covers it), in one `position: relative` stage, same viewBox; canvas `position:absolute; inset:0; pointer-events:none`.

Ask per part: covered by the effect, or covering it? Covered → back, covering → front. Both: **split the art** (ripple motor cable = three `tubePieces` groups in three places), **model it in the shader** as an occluder if simple and in back SVG (Raptor columns are opaque boxes, air integrals start at `max(tGround, tColumn)`; deluge ring is a torus in `groundHit`), or **split the effect** over a second canvas above the front SVG, sending each sample back (weight `1 − f`) or front (`f`) by an analytic proxy — drawn exactly once, no seam; make the proxy generous.

Worked stacks (full inventories + CSS in `webgl-detail/layers-camera-registration.md`): Raptor — back deck/cone/ring/columns, `.rp-plume` canvas, front engine items, screen-blended `.rp-glow` lip rims, `.rp-veil` canvas (steam/shock in front of engine), CSS flash div; proxy `engineR(z)`, `inFront(p, V)`. Ripple — two canvases at two depths (`.rt-paper-gl`: light/caustics/shadows/refraction under legs; `.rt-water-gl`: reflections, meniscus, dipper rings, water band behind near glass, glass tint, beam) with a middle SVG between (post, lamp, control box, far glass…) and front SVG (near glass, caps, motor, near pillar, beam).

Blending: screen only brightens — dark light-only canvases use `mix-blend-mode: screen`, premultiplied, alpha = largest channel; a canvas that also darkens (ripple water tinting paper through it) stays normal premultiplied in dark too (only `.rt-paper-gl` is screen there). Light: every canvas normal (§8). Front SVG needing hover: `pointer-events: none` on it, `visiblePainted` on items.

## 3. The camera contract

`kit/gl.mjs` prepends `GLSL_ISO`: `uCanvas`, `uView`, `uOrigin`/`uK`, `uCam` `(sinA, cosA, sinE, cosE)`, `uTime`, `viewOf()`, `project()` (= kit `iso()`), GLSL `towardViewer()` (3D view direction — not the kit JS 2D floor direction), `rayOf(vb)`, `pixelOf()`, `lightDir()` (= `lightOf(P)`), `onFloor/onWallX/onWallY`, `hash12/13`, `noise2/3`, `fbm2/3`, `window(x,a,b,soft)`, `tonemap(c,e)` = `1 − exp(−c·e)` (never `clamp`). Full table: detail file. `project(onFloor(vb, z)) == vb` exactly — that round-trip registers shader to SVG.

**World space, always.** Screen-space effects float, pierce the deck, or ignore camera changes. Build from world points/sizes; screen sizes only as world × `uK`. AA: `pixelOf()` ÷ sinE on the floor in depth, ÷ cosE up a wall; soften registered edges ~`0.7 * px`. Under refraction stretching, enable `GL_OES_standard_derivatives` and widen penumbra by `length(fwidth(q.xy)) / length(fwidth(rest))` (1 at rest), `#ifdef` fallback.

## 4. Ray-marching in the iso camera

Orthographic, uniform scale. Every pixel is a ray `p0 + t·V`, `V = towardViewer()`, `p0` = `onFloor(vb, h)` or `rayOf(vb)`; larger `t` nearer. Screen distance ÷ `uK` = exact perpendicular distance to a world point; closest approach `tc = dot(C − p0, V)`. Visible fraction behind an occluder hit at `tLow` (Gaussian centre `tc`, width `sigma`): `1/(1 + exp(2.41·(tLow − tc)/sigma))`.

March: (1) first opaque hit (Raptor: 28 steps + 7 bisections on `ground(r)` from the SVG lathe numbers; only `t > tLow` is air); (2) bound with a simple shape (radius-132 cylinder), every term windowed to zero before it; (3) dither `t = ta + (i + hash12(gl_FragCoord.xy))·dt`; (4) normalise by chord (vertical axis: `dt·cosE/(σ·1.772)`); (5) a uniform cylinder looks soft (sqrt profile) — dark: add a limb shell (Raptor at `0.9·Re`); light: weight to the axis (§8). Analytic: thin disc along a ray = exact ellipse `u² + ((s0 − sc)/tanE)² < rm²`; thin spherical shell limb ∝ `rs·w / sqrt(rs² − d² + 2·rs·w)` — square it or it reads as a milky bubble.

## 5. Registering to the SVG

- **Same numbers:** SVG plans/heights via `DATA` → `fixed` uniforms (ripple `inside/outside/paper/base/round/z` + shadow plans); test with the same rounded rects (`sdRect`).
- **Same plane:** `onFloor/onWallX/Y` at real heights. Never screen offsets.
- **Through an opening, mask twice** — own plane × opening's plane. Back-plane-only masking spilled a sight glass ~0.4 px past its rim. Recess inner walls go in front SVG shaded by facing (`craft.md` §10).
- **Only the deviation moves:** refraction applies rippled-minus-flat only (rest = SVG paper exactly), faded to zero near legs (`legClear`).
- **Heightfields match the lathe** (`ground(r)` = SVG `solidOf` radii/heights); hard edges only at real SVG silhouettes. Check at 4× (§10).

## 6. API in one paragraph

`import { GLSL_ISO, glCamera, glLayer, smooth, burst, settle } from "../../kit/gl.mjs"` (+ `kitScript, glScript` from `scripts/inline-kit.mjs`). `glCamera(P)` → `{origin, k, cam}`. `glLayer({canvas, fragment, view, camera, uniforms=[], fixed={}, extensions=[], maxRatio=1.5, onError})` compiles `GLSL_ISO + fragment` (premultiplied WebGL1) → `{gl, extensions, set, draw(values, time), clear}` or `null` (missing WebGL / compile fail; `onError` defaults to `console.error`). `draw` sizes canvas to CSS × `min(maxRatio, dpr)`, sets camera + `uTime`, one full-screen triangle. `glScript()` inlines `kit/gl.mjs` (exports stripped) after `kitScript()`; live code uses `glLayer/smooth/burst/settle` directly, never redeclares them. Uniforms: number, vec2–4, or longer array/`Float32Array` → `uniform1fv` (`uniform float uH[24]`); no ints/matrices/samplers here — more data goes in a texture on unit 0 via `layer.gl` (ripple: 32×2 RGBA8, 16 bits/value, one per layer). Fragment writes **premultiplied** `gl_FragColor`; canvas box/aspect must equal the SVGs'. Complete minimal hot-plate page: `webgl-detail/api-and-minimal-page.md` — copy that shape (settle loop + IntersectionObserver, stops when settled).

## 7. Craft rules (core checklist)

Full bug-by-bug text: `webgl-detail/craft-rules.md`; light specifics: `webgl-detail/light-theme.md`.

**Nothing pops.** Every uniform rides a smooth envelope; never set 1 in a frame. One-shots: `burst(age, rise, fall)`, 50–90 ms attack, zero slope at onset; whole-card veil ≤ `flash × 0.32`. Phase changes crossfade via the physical quantity (pressure on a critically damped spring, k=20, drag 2√20), colour on its *own* slower `settle` (0.32 s lit / 0.5 s unlit) + monotonic `uGlow` 1.15→1.0 — pressure-driven colour alone crossed in ~0.23 s and hid a cut in the flash. Fade-out brightness only falls (freeze glow at shutdown; `mix(a,b,hue)`, `b<a`, re-flares). Recheck neighbours after spring changes (preburner needed k=64). Event flags belong to the event (per-burn `popped`). Changes travel through the medium: record source history (phase, ω, k, damping/mm, 1/group-speed; ripple 32 samples @50 ms in a 32×2 texture), read k/damping at age `r/groupSpeed`; keep phase continuous `θ = kE·r − uPhase + Ψ(age)` or sweeps alias. First light fades in (0.9 s) and in light only brightens (paper drawn from lamp 0 at unlit grey via `uLight`; plain-water fill hidden when WebGL runs).

**No hard cut-offs.** Every term reaches zero before any boundary; `if` only where provably ~0. (A screen glow column once ended as a straight line under the deck at alpha 11–19/255; now world-bounded, last 10 rows/cols exactly 0.) Cell noise: `offset + wobble + radius + tail` < half cell, or test 3×3. No `atan` radial noise — `noise3(vec3(dir, r·k − t))`. CSS: `circle closest-side`.

**World space.** Real spheres, two roots, soft-hidden below ground, limb-weighted, split by proxy (2D shock painted over both columns). Torus occluder lit `max(dot(n, toPlume), 0.)`. Opaque box columns stop haze overpainting front faces.

**Blending.** Dark light-only: screen, premultiplied, alpha = max channel; darkening canvases normal. Glow rims over a shader: own screen-blended overlay SVG at the exact lip (`.rp-glow`) — normal-blend read as brown collar/double arc. Light rims are ink (§8).

**Tonemap/dither.** `tonemap()` never `clamp`; dither ~±1 LSB animated triangular noise after tonemap, gated so empty pixels stay 0 (`inkOf`). Fade waves under ~2.5–5 device px projected wavelength or 28 Hz becomes moiré.

**Render only while it matters.** `maxRatio` 1.5; clear + stop below 1e-3 envelopes; IntersectionObserver (120px margin); redraw on resize. Never-resting effects: shader keeps drawing, SVG work only while changing (one bench ticked 60 fps forever on a 0.54 envelope). Gate terms on uniforms.

**Reduced motion.** Jump to steady state (Raptor main stage, ripple current f/d), freeze `uTime` (0.8), zero event envelopes, redraw only on uniform-JSON change; still respond to input.

**Fallback.** Guard every `glLayer` call (`null` when absent), mark stage `data-gl` when running, test by stubbing WebGL (§10).

## 8. Light theme — ink on paper (core)

Light ships; design for paper, don't convert dark glows. (Seven converted figures took three rounds each. Don't copy the Raptor light `inkOf`: hue × `vec3(.62,.34,.3)`, alpha = brightness → "red ink smoke", hottest darkest.) All constants/recipes: `webgl-detail/light-theme.md`.

- **Normal premultiplied, never screen** over white. Light reads via saturation/contrast: glow = saturated body + pale core + coloured rim; lit surfaces take capped-alpha tint, not brightness; the holding volume is darker for a physical reason (soot, refractory, deep water), never a black box.
- **Design the seen colour, then solve ink:** invert over-white compositing `rgb + (1 − a)` — `inkFor(seen, cover)`: `absorbed = 1 − seen`, `a = max(max(absorbed), cover)`, `vec4(vec3(a) − absorbed, a)` composites to exactly `seen`. Reactor ramp white → `TINT (.85,.93,1)` → `BODY (.2,.46,.94)` → `RIM (.2,.68,1)` → `ICE (.9,.98,1)`; `cover` floors alpha at the hot end (`WASH .52`, afterburner `COVER .94`) or the pale core is transparent and reads as a hole. Alternative `vec4(colour·a, a)` (tokamak `glowInk`) also works.
- **One ink per kind, composited in-shader** back-to-front via `over(top, under) = top + under·(1 − top.a)`: emission (body + pale core, α ≤ .96–.97), surface light (α capped .5–.8), haze (`1 − exp(−density·k)`), sparks on top. Summing energy first loses the core (plasma cutter `lightInkOf` is the model). Finish: clamp `rgb ≤ a` after sums, dither final premultiplied rgb+α gated `smoothstep(0., 1.5/255., a)`, edges exactly 0, tonemap before ramps.
- **Ink grows with light.** Fade the *finished* ink once (`ink *= uFirst`); fading terms first makes the pale core precede its body — pale-then-dark first light, the commonest fault. Fade glow by energy + alpha together or it goes milky. Hue at steady brightness (`burn/lit`, energy-share blends, α `cap·(1 − exp(−1.6·e/cap))`, ember match) or fade-out *gains* ink (afterburner cavity +55% going out; fixed: 1894 → 155 monotonic). Hand-offs: premultiplied `mix`, copies gated. Freeze first-light growth while falling.
- **Ground the light.** Cavities get darker SVG token sets (four shades stay; dark = `inherit`); ground tints live via `color-mix` loop variables; shader ground = SVG token, read/probed (`getComputedStyle` → `fixed`, foundry `paintOf`), never retyped. Long-range wash where short tint fails (tokamak `#6e6c76` → `#786778` at .17; .1 still grey). No bloom in air in light. Light only where the source sees: true occluder geometry (reactor `RIMZ`, cutter per-bay `bayLight`).
- **Recipes** (detail §8.4 has every number): hot bodies dull red → orange → yellow → near-white only, one stop table → GLSL + fallback (foundry `INK_STOPS`, forge `STEEL_INK` 560–1260 °C), indexed by brightness temperature, rim cooler, cream core hottest centre only, dark skin as metal cools. Glass: luminance-gated α (~600–710 °C), core where emission peaks, no salmon (red→white is salmon; no temperature is). Sparks: saturated head, darker/cooler tail (0.62×), ≥ ~1.25 px, drowned over hotter emitters, depth-faded behind jets. Flame: axis-weighted in light, limb mantle cut (outlines hollow on paper), pale core at nozzle; dry jet faint blue, diamonds pale cream/faint. Smoke: light greys, never glow ink over cloud (salmon blob) — warm toward pale amber near heat. Tokamak magenta plasma, reactor cyan Cherenkov + pulse compression, cutter violet arc: detail file.
- **Fallback:** theme read once at build (`pageHtml({theme})`/`LivePlate`), live reads nearest `[data-theme]`, `uLight` as `fixed`, all light changes gated on it. Tokens, not literals (dark overrides); token-matching shader constants from a probe. Nested-theme trap: `.iso:not([data-theme="dark"])` matches through a light page around a dark plate (reactor fallback → black) — dark rule last or key on plate (forge `[data-plate="light"]`). Tints multiply, pale cores normal-blend, same ramp as shader, saturated tokens. Shape fallbacks crossfade weights summing to 1 (tokamak 11 rings). Nothing gapped under translucent ink — fill faces. Exact handover opacity `(1 − u)/(1 − u·α)` (furnace `--gf-gather-fade`) or hold until shader nearly in. Every shader body needs a fallback (foundry tap stream: SVG outline rebuilt per frame).
- **Ink meets line:** end face ink at the stroke's inner edge (0.3 vb for 0.6 px strokes; reactor `cutFade`, forge `strokeMeet`; pad tints likewise). Draw unstroked creases in ink (×0.72, ≥ 0.8 px) instead of clearing. Supersample where rays disagree (reactor 4 sub-rays/16 samples). Out-of-frame entrants may fade screen-space from the edge (foundry stream 11 vb).

## 9. Shaders on a turning group (summary)

3D figures (`references/3d.md`) move parts as rigid groups. Anchor to a part: `controller.anchor(group, restPoint, restDir)` → `{world, screen, direction}` uniforms (LED on fingertip, flame on ruptured line). Anchor to a surface: `glslPose("Dial")`/`GLSL_TURN` + `TURN.poseUniforms(controller, "dial", "uDial")`; `toDial(onFloor(vb, z))` is rest-world. World stays world: smoke/departed sparks/bench oil take no group transform — emit at anchor world, integrate in world. Front canvas over a live layer: mask with `TURN.cover(controller, [parts])` → `uCoverEdge/uCoverCount`, `ink *= 1 − coverOf(vb, .7 * px)` (convex silhouettes +0.3 vb; check `MAX_FRAGMENT_UNIFORM_VECTORS`, SVG fallback < 128); back canvas between live layers needs no masks. `vec3` arrays via `Float32Array`. Billboard fallback `T.billboard({part, at, normal, svg})` is in viewBox px: scale world sizes by `G.scaleOf(P)`, never `r="1.1"`. Detail: `webgl-detail/turning-groups.md`.

## 10. Verify + performance (summary)

`scripts/drive.mjs` for anything moving (`capture.mjs` ok for stills); `references/verify.md` has usage. Contact sheet across every transition (start, phases, steady, stop): slow clock first (`["slow", 0.05]`; `--preload` `window.__driveSpeed=0.04` for first-frame effects; `["until", …'[data-readout]'…]` to wait on phase; hold/stub the idle tour's wall-clock timer). Numbers: read uniforms + `readPixels` in the *same task* as draw (`preserveDrawingBuffer` off — cross-task zeros are artefacts); hue + mean luminance monotonic per phase apart from bursts. Last 10 rows/cols exactly 0 every phase. Light: log ink `1 − lum(rgb + 1 − a)` per region (no hump/dip; afterburner window 1894→155 out, 154→1959→1914 in), probe centre/rim along the temperature ramp (no salmon/grey, rim cooler, cross-section peaks on axis), dark baseline + dark-plate-in-light-page ±WebGL. 2×/4× crops at every SVG meeting (8–16× ink-meets-stroke in light), front-hidden vs canvas-hidden. `--no-webgl` both themes (`data-gl` absent, SVG reads, no first-light dip), `--reduced` one still, console clean. Full procedure: `webgl-detail/verify-and-performance.md`.

Cost ≈ pixels × samples. Raptor: 28 volume samples (×4 shock terms) + 28-step/7-bisect ground + 8 halo + 10 splash + 6 steam per canvas @ ≤1.5× — SwiftShader-run, real-GPU time unmeasured; cut samples, then `maxRatio`. Ripple paper: field 4×/pixel, 6 texture reads/source vs 24-step loop, ~1 ms laptop GPU, phone unmeasured. Log `gl.getParameter(gl.RENDERER)` before trusting times. Bound marches, gate terms, clear idle canvases (veil only when steam/vapour/shock present), don't animate `uTime` needlessly (ripple `draw(values, 0)`), stop the loop idle — 60 fps doing nothing is a bug.

## Detail Files

- `webgl-detail/layers-camera-registration.md` — §§2–5: worked stacks + CSS, full `GLSL_ISO` table, ray-march derivation, registration cases. Open with `muse.read` when building a stack, writing camera GLSL, marching, or registering.
- `webgl-detail/api-and-minimal-page.md` — §6: `glLayer/glCamera/settle/burst/glScript` semantics, uniform/texture rules, complete minimal hot-plate page. Open when wiring a new shader page.
- `webgl-detail/craft-rules.md` — §7: every craft rule with its bug. Open when something pops, seams, bands, or misregisters.
- `webgl-detail/light-theme.md` — §8: ink solving, fades, cavity tokens, all phenomenon recipes/constants, fallback/handover, ink-meets-line, reviewer table §8.7. Open for any light-theme work.
- `webgl-detail/turning-groups.md` — §8b: anchors, pose uniforms, cover masks, billboard scaling. Open when a shader follows a moving group.
- `webgl-detail/verify-and-performance.md` — §§9–10: drive/capture procedure, numeric readback, ink logging, crops, fallback/reduced tests, performance budgets. Open when verifying or tuning cost.
