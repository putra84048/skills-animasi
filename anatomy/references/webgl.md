# WebGL inside the drawing

Put a shader effect (fire, water, light, glow) inside an isometric figure so it reads as part of the same object, through the same camera. Examples: `examples/raptor-engine/` (plume, shock, splash, steam), `examples/ripple-tank/` (caustics, shadows, rippled water) — read their `live.js` beside this page.

Bar, from the first shader figure whose colour changed instantly between phases: **nothing pops, nothing is cut, everything sits in the drawing's perspective.**

## 1. When a shader earns its place

Use for continuous fields lines can't draw: emitted light/glow, fire/exhaust, water, caustics, soft shadows from a real lamp, smoke/steam — subject or what subject does.

Not for solids (parts/edges/ticks/screws stay SVG; shader never draws what SVG could), decoration (shimmer, gradients, bloom everywhere — if deleting it leaves the explanation intact, delete it), or what SVG shows well (glowing LED = `lit` dot).

SVG must read alone without WebGL (Raptor: engine + rim light + CSS deck glow; ripple: SVG crests/nodal lines `patternOf`, hidden when `data-gl` set).

## 2. Layer stack

Shader can't be depth-tested against SVG, so order layers. In one `position:relative` stage, same viewBox: back SVG (what effect covers, `k.figureSvg` with label) → canvas (effect, `position:absolute;inset:0;pointer-events:none`) → front SVG (what covers effect, `aria-hidden`).

Per part ask: **covered by effect, or covers it?** Covered→back, covering→front. Both: split the art (each piece to its layer/slot; ripple motor cable = three `tubePieces`), model it in shader as occluder (simple shape staying in back SVG: Raptor `columnNear` boxes start air integrals at `max(tGround,tColumn)`, deluge torus lit inside/dark outside), or split the effect (second canvas above front SVG; analytic proxy sends each sample once to back weight `1−f` / front `f`, no seam; generous proxy — outside silhouette both layers look same). Worked Raptor/ripple stacks, proxies `engineR/inFront/side`: Detail Files.

```css
.fx-stage{position:relative;touch-action:pan-y}
.fx-stage>svg,.fx-stage>canvas{display:block;width:100%;height:auto}
.fx-stage>.fx-layer{position:absolute;inset:0;height:100%!important;pointer-events:none}
.iso:not([data-theme="light"]) .fx-gl{mix-blend-mode:screen}
```

Screen only brightens: dark, light-only canvases only. A canvas that also darkens (ripple water tinting paper) stays normal premultiplied even in dark (only `.rt-paper-gl` screen). Front SVG needing hover: `pointer-events:none` on SVG, `visiblePainted` on items.

## 3. Camera contract

`kit/gl.mjs` prepends `GLSL_ISO` (same camera as `iso()`):

`uCanvas` device px · `uView` `[W,H]` · `uTime` · `uOrigin,uK` (`glCamera(P).k`=`scaleOf(P)`) · `uCam=(sinA,cosA,sinE,cosE)` · `viewOf(fragCoord)` device→viewBox (flips y) · `project(p)` world→viewBox = `iso()` · `towardViewer()` unit 3D `(cosA·cosE,sinA·cosE,sinE)`, `p+t·towardViewer()` = one pixel ray (≠ kit JS `towardViewer(P)`, 2D floor) · `rayOf(vb)` point under `vb` on vertical plane through origin facing camera · `pixelOf()`=`(uView.x/uCanvas.x)/uK` world units/px across screen · `lightDir()` = `lightOf(P)` · `onFloor(vb,z)`, `onWallX(vb,x)`, `onWallY(vb,y)` point under pixel on that plane · `hash12/13,noise2/3,fbm2/3` · `window(x,a,b,soft)` 1 inside, 0 outside, 0.5 at bounds · `tonemap(c,e)=1−exp(−c·e)` (never `clamp`).

Round-trip exact: `project(onFloor(vb,z))==vb` — this registers shader to SVG.

**World space, not screen space.** Screen-sized effects float above floor, run through deck, ignore camera changes. Build from world points/sizes; screen sizes = world × `uK` only.

AA in world units: floor depth ÷`uCam.z` (sinE), wall ÷`uCam.w` (cosE); soften edges ~`0.7*px`. Refraction-stretched edges need footprint-widened penumbra via derivatives (ripple formula in Detail Files).

## 4. Ray-marching in the iso camera

Orthographic uniform scale ⇒ every pixel a straight ray `p0+t·V`, `V=towardViewer()`, `p0=onFloor(vb,h)` or `rayOf(vb)`; larger `t` nearer viewer.

- Screen distance ÷`uK` = exact perpendicular distance ray→world point (spherical flash/shock/glow stays world-correct). Closest approach `tc=dot(C−p0,V)`.
- Visible fraction behind occluder first hit at `tLow` (Gaussian at `tc`, width σ): `1/(1+exp(2.41·(tLow−tc)/sigma))` — soft but geometric.

March: (1) first opaque hit (floor+heightfield SVG draws; Raptor 28 steps + 7 bisections on `ground(r)` from same numbers as SVG lathe; only `t>tLow` is air); (2) bound with simple shape, window every term to exactly 0 before bound (bound = optimisation only); (3) dither `t=ta+(i+hash12(fragCoord))·dt`; (4) chord-normalise (vertical Gaussian σ integrates `σ√π/cosE`: weight `dt·cosE/(σ·1.772)`); (5) uniform cylinder looks softer (sqrt profile) — dark: limb shell (Raptor `0.9·Re`); light: weight to axis (§8). No marching needed: thin disc = exact ellipse (Mach disks); thin spherical shell limb-brightened ∝`rs·w/sqrt(rs²−d²+2·rs·w)` — square normalised profile or milky bubble.

## 5. Registering to SVG

Anything on a plane lines up exactly with that plane's SVG lines.

- **Same numbers:** SVG plans/heights via `DATA`→`fixed` uniforms; test same rounded rects with `sdRect` so lit corners end on drawn radius.
- **Same plane:** `onFloor/onWallX/onWallY` for content's plane; never screen offsets.
- **Through an opening, masked twice:** by own plane × opening tested in opening's plane. Recess inner walls in front SVG (facing-shaded, `craft.md`§10) so offset reads as wall.
- **Only deviation moves:** refraction = bent minus flat sight line (rest state = SVG exactly; fade near legs middle SVG covers).
- **Heightfields match lathe:** same radii/heights as `G.solidOf`; hard edges only at real SVG silhouettes. Check at 4× (§9).

## 6. API

```js
import{GLSL_ISO,glCamera,glLayer,smooth,burst,settle}from"../../kit/gl.mjs";
import{kitScript,glScript}from"../../scripts/inline-kit.mjs";
```

- `glCamera(P)`→`{origin,k,cam}` (Node+browser; in page `DATA`).
- `glLayer({canvas,fragment,view,camera,uniforms=[],fixed={},extensions=[],maxRatio=1.5,onError})` compiles `GLSL_ISO+fragment` premultiplied WebGL1; `extensions` enabled prepended `#extension`. Returns `{gl,extensions,set,draw,clear}` or `null` (missing/compile fail; `onError` default `console.error`).
- `set(values)` uniforms only · `draw(values,time)` resize CSS×`min(maxRatio,dpr)`, camera+`uTime`, full-screen triangle · `clear()` transparent if drawn.
- `smooth/burst/settle` JS envelopes (§7); `settle` true while moving. `glScript()` = `gl.mjs` export-stripped for inlining after `kitScript()`; live page uses those four directly, never redeclares.

Uniforms: number, len2–4 arrays (`vec2–4`), longer array/`Float32Array`→`float name[N]`. No int/matrix/sampler via calls — texture on `layer.gl` for more (ripple 32×2 RGBA8 16-bit, one/context). Unknown/optimised-away skipped. Fragment: own uniforms, `main()` writes **premultiplied** `gl_FragColor`; canvas exactly SVG box/aspect. Full minimal page: Detail Files.

## 7. Craft rules

**Nothing pops.** Every uniform on smooth envelope (attack+decay), never 1 in a frame. One-shots use `burst(age,rise,fall)` (50–90 ms smoothstep attack, exponential decay; first flash whited card in 1 frame; veil now `flash×0.32`). Phase changes = crossfades driven by physical quantity (pressure spring: colour/brightness/raggedness/splash all functions of it; critically damped stiffness20/drag2√20, no 318-bar overshoot — recheck neighbours: preburner tongue needed own stiffness64). Hue own `settle` envelope + separate monotonic JS `uGlow` (1.15→1.0). Fade-out brightness only falls (freeze at shutdown; `mix(a,b,hue),b<a` re-flares). One-shot flags per event (`popped`). Changes travel through medium + phase continuous (ripple history/group-speed/`Ψ` phase — Detail Files). First light fades in 0.9 s and in light only brightens (§8.2).

**No hard cut-offs.** Every term →0 before boundary (if/shape/plane/canvas edge); `if` only where provably ~0. Taught by: bead cut at range ends, plume `if` box/`step` halo seams, screen glow column ending as straight line under deck (now world halo, edges exactly 0), flash/steam at canvas edges. Cell noise: `offset+wobble+radius+tail`<half cell or test 3×3. `atan` radial seam: use `noise3(vec3(dir,r·k−t))`. CSS radial: `circle closest-side`.

**World space.** Shock = real sphere (two roots, soft below-ground hide, limb-weighted, proxy-split), not 2D circle over columns. Splash respects torus occluder. Haze behind column hidden by opaque boxes.

**Blending/tonemap/dither.** Dark screen only for light-only canvases (alpha=max channel); darkening canvases normal. Light: all normal, ink solved (§8). Glow rim over shader: own overlay SVG screen-blended in dark at exact lip (normal-blend rim = brown collar/double arc); in light rim = saturated band round pale core. Tonemap never clamp. Dither ±1 LSB triangular animated, gated empty=0, else 18–34 px staircases. Band-limit: fade wavelengths <2.5–5 device px.

**Render only while it matters.** Ratio cap 1.5; clear+stop when envelopes <1e-3; `IntersectionObserver` offscreen stop, resize redraw. Never-resting effect: shader idle ok but split loop (SVG work only while changing; effect alone/reduced rate) — one envelope at 0.54 once kept bench at 60 fps forever. Gate costly terms on uniforms. Reduced motion: jump steady state, freeze `uTime` (0.8), zero events, redraw on uniform-JSON change, still responsive. Fallback: guard `null`, mark `data-gl`, stub-test (§9).

## 8. Light theme

Shipping theme: design for paper, don't convert dark glows. (7 converted figures × 3 rounds; anti-example Raptor `inkOf`: hue×dark-red `vec3(.62,.34,.3)`, alpha=brightness = "red ink smoke". Good non-glow model: ripple `uPale`.) Constants/recipes/table: Detail Files.

### 8.1 Ink on paper
Normal premultiplied over white, never `screen` (white over white). Light reads by saturation+contrast: glow = saturated body + pale core + coloured rim; lit surfaces take capped-alpha tint, never brighten; holding volume darker for physical reason (soot/refractory/deep water), never black box.

**Design seen colour, solve ink.** Invert over white (`rgb+(1−a)`):

```glsl
vec4 inkFor(vec3 seen,float cover){
  vec3 absorbed=1.-seen;
  float a=max(max(absorbed.r,max(absorbed.g,absorbed.b)),cover);
  return vec4(vec3(a)-absorbed,a);
}
```

(composites to `seen` over white). `cover` alpha floor at hot end (reactor WASH .52, afterburner COVER .94) or near-white core is transparent hole. Alternative `vec4(colour·a,a)` ramp+saturating alpha also works.

**One ink per kind, stacked in shader** `over(top,under)=top+under*(1.-top.a)`: emission (body+pale core ≤.97α) / surface tint (.5–.8α) / haze (`1−exp(−density·k)`) / sparks on top. Summing energies first loses pale core. Finish: clamp `rgb≤a`, dither premult rgb+α gated, edges 0, tonemap before ramp.

### 8.2 Ink grows with light
More light = more ink on paper; careless formulas invert that.

- Fade **finished ink once** by `u` (exact monotonic crossfade). Fading terms pre-ink brings pale core before body → pale-then-dark first light. Build unfaded (`litOf()=1` in light).
- Fade glow **energy+alpha together** (alpha-only = milky grey; energy-only = runs down ramp).
- Hue at **steady brightness**: divide by lit strength, blend by energy share, α=`cap·(1−exp(−1.6·e/cap))`, ember-match low end — else cavity darkens as flame dies (afterburner +55%; fix: monotonic 1894→155).
- Hand-offs plain premult `mix`, copies gated vs each other's terms. Freeze first-light growth while effect falls (envelopes multiply upward).

### 8.3 Ground for light
Bare glow on white = stain. Cavities: darker SVG token sets (group redefines tokens; keep 4 shades; dark=`inherit`). Ground tinted live by loop var (`color-mix`: `--ab-flame`, `--tk-cold-mix`). Shader ground = SVG token (probe+`getComputedStyle`→`fixed`, foundry `paintOf`), never retyped. Long-tail wash round source (tokamak .17 lit vs .1 grey). No halo in empty air in light. Light only where source sees — true occluder geometry (reactor `RIMZ`, cutter `bayLight`).

### 8.4 Recipes
Blackbody order only: dull red→orange→yellow→near-white; one stop table shared shader+SVG fallback. Molten/steel: temperature-indexed (rim cooler, cream core hottest only, dark skin under). Glass: luminance-gated α ~600–710 °C, core where emission peaks, never salmon (red→white direct). Sparks: saturated head/cooler tail, ≥1.25 px, drown over hotter emitter, depth-fade behind jet. Flame: axis-weighted in light, cut limb mantle (dark shell = hollow outline on paper), pale core at nozzle. Smoke/steam: light greys, warm amber near hot source, never glow ink over. Plasma/Cherenkov/arc constants: Detail Files.

### 8.5 Fallback in light
Theme once at build (`data-theme`, `uLight` fixed, gate `mix(dark,light,uLight)`). Tokens not literals; token-matching shader constants via probe. Nested-theme trap: `:not([data-theme="dark"])` matches through light page round dark plate — order dark last or key on plate. Fallback: multiply saturated tints, normal pale cores, same ramp, saturated tokens. Shape crossfades weights sum 1. Fill faces (gaps print through translucent ink). Exact handover opacity `(1−u)/(1−u·α)`. Every shader body has fallback.

### 8.6 Ink meets line
Over 0.6 px strokes, misregistration = pale gap/coloured line in light. End ink at stroke inner edge (0.3 vb; measure width, don't guess). Pad tints same half-stroke. Unstroked creases: draw in ink ×0.72 ≥0.8 px, don't clear. Supersample where rays disagree (reactor 4 rays/16 samples). Out-of-frame entry may fade at canvas edge.

### 8b. Turning group
(3D: `references/3d.md`.) Anchor to part: `controller.anchor(group,restPoint,restDir)`→`{world,screen,direction}` uniforms. Anchor to surface: `glslPose("Dial")`/`GLSL_TURN` + `TURN.poseUniforms(...)`; `toDial(onFloor(vb,z))` = rest-world surface point. World stays world after emit (smoke/sparks/bench oil never group-transformed). Front-canvas occlusion: `TURN.cover(...)`→`uCoverEdge/uCoverCount`, `ink*=1.-coverOf(vb,.7*px)`, masks +0.3 vb; mind `MAX_FRAGMENT_UNIFORM_VECTORS` (fallback <128). Back canvas between live layers: no masks, receiver in own layer under coverers. Billboard fallback markup is viewBox px: scale world by `G.scaleOf(P)` (`r="1.1"` = pin-dot ⅓ lens).

## 9. Verify

`scripts/drive.mjs` moving, `capture.mjs` stills; usage `references/verify.md`.

- Contact sheet every transition, slowed (`["slow",0.05]`, `--preload window.__driveSpeed=0.04` first-frame, `["until",...]` waits, idle tour held/stubbed).
- Numbers: read uniforms+`readPixels` **same task** as draw (separate task = all-zero artefact); hue/luminance monotonic per phase. Edges: last 10 rows/cols = 0 every phase.
- Light: log ink `1−lum(rgb+1−a)` per region (no hump/dip); probe centre/rim along ramp (rim cooler, no salmon/grey); dark path = baseline; dark plate in light page ±WebGL.
- 2×/4× crops at every SVG meeting (light 8–16× at strokes); hide front vs canvas compare. Fallback `--no-webgl` both themes, first-light sheet no dip. `--reduced`: one still. Console clean (`onError`).

Procedures/numbers: Detail Files.

## 10. Performance

Pixels×samples. Bound march, gate terms, clear unused canvas, don't animate `uTime` if unused (ripple `draw(values,0)`), stop loop idle. Log `gl.RENDERER` (headless may be SwiftShader). Shipped costs + measuring rules: Detail Files. Cut samples first, then `maxRatio`.

## Detail Files

- `~/workspace/custom-skills/anatomy/references/webgl-detail/light-theme.md` — full §8 recipes/constants/tokens/reviewer table. Open with `muse.read` for any light-theme ink, recipe, ground or fallback work.
- `~/workspace/custom-skills/anatomy/references/webgl-detail/cases-and-examples.md` — §2 worked stacks, §4–5 registration/marching cases, §7 bug cases. Open when layering/registration/pop matches a shipped case.
- `~/workspace/custom-skills/anatomy/references/webgl-detail/minimal-page.md` — full §6 minimal page code + texture packing. Open starting a new shader page.
- `~/workspace/custom-skills/anatomy/references/webgl-detail/verify-and-performance.md` — full §9–10 procedures, probe numbers, costs. Open verifying/measuring.
