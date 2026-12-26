# Craft

How a figure reads as a crafted object rather than a diagram. Every rule here came from a figure a demanding reviewer rejected or approved. Detail that is only needed while building a specific part lives in the detail files listed at the end; this page keeps the rules that apply to every figure.

## What "crafted" means

1. **A real object you could build.** Name it at a glance — test rig, dial indicator, chest of drawers, gantry plotter, lock. Invent it for the subject, never trace a reference; take mood and finish from a reference, then invent.
2. **Many small, precise parts.** A good inline figure has 30–60 solids and 300–500 paths; a hero subject can carry far more (desk computer ~85 solids, Raptor ~270 solids in 478 depth-sorted items). Every part rests on another, aligns to neighbours, and has a job. Density comes from structure — feet, rails, stops, bushings, knobs — not texture.
3. **Volume.** Real thickness, sides in four tones, lighter tops, bevels that catch light, soft halo underneath.
4. **Calm.** Thin 0.6 px lines, restrained palette, one lit accent where the eye should go, motion eased and slow enough to follow.
5. **Truth.** Live, correct numbers; motion follows the real model — real spring stiffness, true sizes and thresholds.

## Anti-patterns — do not do these

- **Abstract stacks.** Floating plates/slabs/tiles for "layers" read as nothing. Make drawers, trays in a rack, plates on guide pillars, or cards in a holder.
- **One big plain slab.** Break a large surface into base, carriage and parts; add groove, screws, ruler, label plate.
- **Blueprint furniture.** Leader lines, numbered balloons, dimension arrows, hatching, dashed hidden edges, floating labels belong in legend/caption, not the drawing.
- **Lines that stop in mid-air.** Guide fans, connectors ending short, creases stopping before the silhouette corner. Every line lands on something. `node scripts/lines.mjs page.html` fails ends that touch nothing.
- **Wireframes.** See-through boxes with back edges showing.
- **Colour everywhere.** Monochrome unless colour is the subject: one lit accent plus true RGB only for colour channels. A fluid is not colour by default — oil, water, coolant are tints of the figure's own inks, and the `--no-webgl` fallback draws the same tint as the shader.
- **Text in the drawing.** At most one tiny engraved label (`FaceText` on a face). Everything else in card corners, legend or caption. Machine-displayed text on a screen is part of the object, not a label.
- **Raw pointer jumps.** Parts that snap to the cursor. Ease everything.
- **Pipes through pipes.** Every pipe/cable keeps clear of everything but its own connection; crossings drawn in true depth order. The first Raptor looked fine at 1× and had pipes passing through ducts at close-up — "which makes no sense". Measure, don't eyeball (detail: clearance).
- **Textures that stop.** Bolt dots, ribs, seams, ticks, braid ending dead mid-surface read as broken. Owner's rule: "we'd rather fade them out at the end than an instant stop." End a texture on a real edge or fade it — on curved *and* flat faces. Shade curved surfaces smoothly, never as a staircase of flat tone blocks.
- **Shaders that pop or are cut.** Colour changing instantly between phases, or a glow ending in a straight line at the canvas edge. Every shader term rides an envelope and reaches zero before any bound (`webgl.md` §7).
- **Stand-in shapes.** Recording a disc/sliver instead of the true shape to quiet the audit passes the audit and lies. Record what you draw; the audit fails items whose recorded shapes cover <60% of their drawing. A sliding rod is one rod (detail: parts recipes).
- **Dark-theme glows pasted on white.** Light is the shipping theme for every site figure. Darkening a dark glow gives "red ink smoke"; on paper, light reads through saturation and a darker physical ground (detail: themes; `webgl.md` §8).
- **Fixing one close-up by eye.** Tuning a painter's key or nudging a waypoint until one screenshot looks right breaks other frames/themes. The Raptor's hand-set keys had 323 depth-order problems. Measure with the audit, then look.

## Tones

| Element | Tone |
|---|---|
| Base, feet, floors | `lo` |
| Structure: posts, rails, frame, carriage, case | `mid` |
| The subject being explained | `hi` |
| The part to watch now | `lit` — one only; white edge, lighter top |
| Grooves, inset outlines, floor grid | `faint` |
| Minor ticks / major ticks | `lo` / `mid` |
| Zero mark, pointer line | `hi` |
| Screws and rivets | dots `mid`, 0.4–0.55 |
| Crease (top/side join) | `faint` default, `lo` on `hi` parts |

## Painter's order

- Base first, then everything resting on it. Within a level sort by `depthOf(centre, P)` ascending: far before near.
- **Split wrapping parts:** back half → inner part → front half (spring/frame around a carriage: back bars → rods + back coil → carriage → glass → front coil → front bars → dial).
- **Moving parts** sit in their order slot inside a moving `<g>`. If a part can pass both in front of and behind one neighbour, split the neighbour or bound the motion so order never changes.
- **Stepped surfaces:** taller steps further back, so a probe on a lower step is not hidden by a taller one in front. Vertical parts through a horizontal one are drawn in two segments around it.
- **A clip cut is an edge:** clip section flush with the joint plane, stroked edge along the cut moving with the clip (`data-clip`). A cut ending bare reads as a line stopping in mid-air.
- **Dense figures settle keys from geometry.** Past a few dozen overlapping parts hand biases fight. Record true shapes, let `kit/audit.mjs` measure nearer surfaces and `orderKeys` satisfy every pair (`kit.md` §12). What it cannot satisfy is an interlock — that needs a split, not a bias. Hand-set Raptor keys: 190 pairs wrong assembled, 133 apart; measured keys took both to zero.
- **Crossings sort per chunk.** Pipes/cables are `tubePieces` chunks, each at its own depth; break long chunks at a screen crossing (`breaks`) so the nearer chunk draws later.

## Camera and composition

- Default azimuth 45°, elevation 30°. Rotate azimuth 35–60° so the mechanism face points at the viewer (test rig 57° for its long side); raise elevation to look into open things (ripple tank 44°).
- Fit with `fitProjection(boxCorners(...) ∪ tallest points, width, height, { pad: 24–34, azimuth })`. Typical viewBoxes 600 × 340–380.
- Object fills ~55–65% of the card, with air around it, not touching corner labels; keep sizes consistent across a set. On phones (390 px) check it still reads; if parts shrink, scale SVG to ~110–118% inside `overflow: hidden` with negative margin (`stretch.css`).

## Themes — light ships

`ISO_CSS` defines tokens on `.iso` (dark default, `.iso[data-theme="light"]` for light); every fill/stroke reads a token, so a theme is a token set. Paper (`--anatomy-paper`) equals card colour so fills hide what is behind.

- **Every colour is a token** — a colour typed into CSS or a shader is a theme bug. Give it a light value and dark override; where the shader needs it, read it from the token (`webgl.md` §8.3).
- **Cavities get their own token set** (furnace mouth, vessel interior, duct window): redefine paper/face/top/shades/lines darker, warmer or bluer so glows have a ground without a black box; inherit in dark.
- **Mind nested themes** — a rule like `.iso:not([data-theme="dark"]) .x` also matches through the page. Order dark after light, or key on the plate's own theme.
- **Opacity fades pale colour to grey** in light. Fading elements (fallback glow, lit accent) get a saturated token; tints multiply-blend so lines underneath stay visible.
- Four shade steps ~3% apart in luminance; halo blurred dark under base, ~30% in light. Detail: themes file.

## Round parts, pipes, exploded, screens, shaders — pointers

- **Turned parts** are meridians `[s, r]` turned with `G.solidOf`; steps make creases, smooth knots shade smoothly, a waisted body is never hulled, bands split at rings, seams are `arcOf` under the outline. **Pipes** route big-first from ports along their normals, fillet ~2.6×radius, end on flanges/terminals, gap where fittings wrap them. **Contacts** are flush, tangent, or rim-on-round-body — nothing sunk. **Harness** cables run in ordered parallel lanes with clamps, never scribbled across the subject's face. Full recipes: round-parts detail file.
- **Clearance is proven, not eyeballed:** record every shape, `A.settle`, then `A.auditOrExit` until zero — clearance, folds (screen cusps/pinches), crowding (ends landing on other lines), wobble. First Raptor: 54 clearance problems (39 pass-throughs) and 323 depth problems, both taken to zero. Shading/texture rules for curved surfaces (smooth analytic profiles, ellipse outlines, continuous tube stripes, fade-or-end textures) are in the clearance-and-shading detail file.
- **Exploded views** use real assemblies (Raptor: 11) moving along real disassembly directions, every part keeping a home end; highlight and riding motion are separate (`ride`/`data-ride`); stagger must never pass parts through each other in any frame; legend lists numbered assembly buttons. Detail: themes-exploded-screens file.
- **Screens/faces** are drawn in the face plane (`sideMatrix`), recessed with shaded inner walls and clipped content; machine text must fit its window (cap height ~0.55 window height, longest string fits with margin). Detail: themes-exploded-screens file.
- **Shaders** (fire, water, light, steam) go in a WebGL layer in world space, same camera, between back and front SVG; everything on this page still applies around them. Layer stack, envelopes, tonemap/dither, light-theme recipes and matching no-WebGL fallback: `webgl.md`, especially §8.

## Detail Files

- `detail-craft/parts-recipes.md` — parts vocabulary with code recipes: base plate on feet, ruler strip/label plate, box seams, rod out of a gland, rails/carriage, post/clamp/thumb screw, knurled knob, coil spring, dial gauge, drawer, turntable, dot grids, lamp/probe stacks. Open with `muse.read` when building any of these parts.
- `detail-craft/round-parts-pipes-harness.md` — meridians, bands, rings, open ends, flanges, bosses, saddle pads, valves, volutes, pipe routing/waypoints, contacts/junctions, harness routing. Open for turned parts, pipes, or cables.
- `detail-craft/clearance-and-shading.md` — clearance/crossings audit steps 1–6 and shading/textures on curved surfaces. Open to run the audit to zero or when a curved surface shades/textures wrongly.
- `detail-craft/themes-exploded-screens.md` — theme token tuning, exploded views, screens and face content. Open for token values, explode design, or drawing on a face/screen.
