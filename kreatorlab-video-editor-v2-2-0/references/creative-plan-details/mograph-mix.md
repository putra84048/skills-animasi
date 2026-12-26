# creative.json — MOGRAPH MIX scenes & titles (detail)

Detail for `creative-plan.md`. Open when using look aurora/flat, Scene* overlays, HeroTitle, Accents, or ShapeWipe.

## MOGRAPH MIX: scenes, hero titles, accents

Looks: top-level `"look": "aurora"` (default: dark aurora light, glass, gradients) or `"look": "flat"` (warm paper grid,
solid ink / orange / cobalt, word blocks, no gradients or glows). Same elements and motion; the look only changes surfaces.

A **scene** is a full-screen motion-graphic beat while the face is off screen: a layout `{"preset": "none",
"transition": "orb"}` at the scene start, one `Scene*` overlay for exactly that window, and a layout
`{"preset": "full", "transition": "bars"}` when the face returns. Scene → scene without the face: no layout change;
`"exit": "slide"` on the outgoing scene and `"enter": "slide"` on the incoming one (eased push with motion blur).
Scenes default to `layer: "below"` (captions stay on top), float on the aurora backdrop, and get a slow 3.5 % camera
push (`push` to change). Content lives between y ≈ 330 and 1150 so the caption pill (bottom 1244) stays free. Every text
in a scene must be spoken (or user copy) and appear on its word. All motion is eased (quint in/out, blur-to-sharp).

| type | What it shows | Key params |
|---|---|---|
| `ScenePhones` | 1–2 phone mockups turning in 3D, playing the live footage (raw grade 0 / edited grade 1), label chips, a light arc between them | `phones: [{label, at, grade, tone, icon, zoom}]`, `y` (centre, 760), `w`, `arrow` |
| `ScenePrompt` | generic AI window (glass, gradient rim): the clip arcs in and lands in the input (`attach`), prompt typed with caret, send button pulses, optional checklist | `prompt`, `at` (typing start), `typing` s, `attach`, `attachAt`, `clipLabel`, `steps: [{text, at}]`, `label`, `y`, `w` |
| `SceneFeatures` | a spoken list: chips row (current = gradient, done = ✓) + big gradient word rolling item to item + an animated illustration per item | `items: [{text, word?, at, art, caption?, chip?, accent?}]` with `art` = `cut` `caption` `motion` `zoom` `broll` `sound` or an icon name; `size`, `chipSize`, `artScale`, `y` |
| `SceneStack` | glass cards flipping up from the floor and stacking (orders, messages, what you get); `repeat` for "so many" | `items: [{title, sub?, icon, tone, badge?, at}]` (`tone` accent / accent2 / cool / mint / amber), `repeat`, `stagger`, `y`, `w`, `cardH` |
| `SceneChat` | glass (left) and gradient (right) bubbles: `media: "clip"` video bubble, `typed` message typed in an input bar then sent, typing dots, `progress` bar + check | `messages: [{text | media, side: left/right, at, typed, typing, progress: {at, dur}, grade}]`, `y`, `w`, `fontSize` |

All scenes accept `tag` (glass chip top-left, `tagTone`, `tagX`, `tagY`), `enter` `pop`/`slide`/`cut`, `exit`
`fade`/`slide`/`cut`, `push`.

| type | Use | Key params |
|---|---|---|
| `HeroTitle` | kinetic display title (any style): words enter one by one, the `accent` word highlighted (gradient on aurora, solid accent block on flat/light styles), `kicker` chip above, `tag` pill below (expo clip-wipe). Exits are faster than entrances. **Variants - never use the same combination twice in a video:** `layout` `center`/`left`/`right` (`x` = centre / left edge / right edge), `stack: true` (one word per line, poster), `sizes: [0.6, 1]` (per-word scale: small lead word + huge key word), `fx` `rise` (masked rise / block wipe) · `slam` (scales in from 1.6× with motion blur) · `slide` (pushes in sideways with directional blur, `from` left/right) · `type` (letters typed with a caret, `cps`), `layer: "behind"` (huge word behind the head, size 200–260, `y` just above the hair so the head covers its lower part). Off the eyes/mouth (lint checks the face) | `text` (1–2 words), `accent`, `at`, `kicker`, `kickerAt`, `tag`, `tagAt`, `tagIcon`, `x`, `y` (centre of the block), `size` (120–260), `layout`, `stack`, `sizes`, `fx`, `from`, `cps`, `kickerX`, `tagX` |
| `Accents` | subtle face-tracked accents, hidden automatically while the face is off screen: `glints` (lens glints), `brackets` (focus corners around the face, great on the hook), `orbit` (tilted ring with a travelling light) | `items: [...]` |
| `ShapeWipe` | the cover transition itself (normally generated from layout `transition: "orb"/"bars"/"bloom"/"iris"`) | `at`, `shape` orb/bars/bloom/iris, `hold` (iris), `x`/`y` (orb origin, fractions), `color`, `color2`, `color3`, `inDur`, `outDur`, `bars` |

`EndCard` variant `hero` (MOGRAPH MIX default): optional glass kicker, `word1` white + `word2` gradient display words rising
out of masks with a light sweep, optional gradient `button`, chevrons, on the aurora backdrop (layout `none`).

Honesty rules for all overlays live in `creative-plan.md` (## overlays — common rules).
