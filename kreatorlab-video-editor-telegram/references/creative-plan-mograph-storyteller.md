# creative-plan — MOGRAPH MIX & STORYTELLER packs
Detail for `creative-plan.md`. Open for Scene*/HeroTitle/Accents, or MoodGrade/SearchStack/Floaters/Shout/StoryTitle/SceneLens.

### MOGRAPH MIX: scenes, hero titles, accents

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

### STORYTELLER: moods, search bars, floaters, shouts, the lens

The picture follows the emotion of each line. Read the script's markers ([shocked], [whispers], [serious]…) or the
delivery, and give every beat one `MoodGrade`. Everything here is eased (quint/expo); nothing bounces.

| type | Use | Key params |
|---|---|---|
| `MoodGrade` | colour mood for one beat, layered over the footage (auto-sorted under the other graphics). `warm` setup / wonder · `dream` "bayangin…" · `amused` jokes · `excited` · `shock` (white flash + red punch) · `whisper` (rose, desaturated, heavy vignette) · `serious` (cold blue, desaturated) · `dark` (near-black drama) · `mono` (black & white; `start: "t:-0.05"`, `in: 0.01`, `out: 0.6-0.9` makes colour bloom in - a flashback or "before" moment). Back-to-back moods may overlap ~0.2 s; never stack two for longer | `mood`, `start`, `end`, `in` / `out` (ease seconds, default 0.6), `amount` (0–1), `tint` (override colour) |
| `SearchStack` | generic search bars floating above the head (face-tracked): each item rises out of blur, its query typed with a caret; newer bars push older ones up. Items without `text` are shimmer placeholders (the premise: "searches above everyone's head"). Captions hide while a bar types a spoken quote. Leave room above the head (camera `s` ≈ 1.0–1.12, or a pull-back on the reveal) | `items: [{text?, at, typing}]`, `max` (bars visible; `1` = each new bar replaces the last), `size` (46–50), `lift` (1.08 × face height above the face centre), `gap`, `dx`, `surface` `glass`/`ink`/`paper` (default follows the style); `lift` 1.15–1.25 for big hair |
| `Floaters` | 3D objects drifting around the head with depth of field: extruded glyphs (`?`, `!`) or icons (`eye`, `search`, `heart`, `lock`…), each pops in on its word, bobs and turns | `around: "head"`, `items: [{glyph | icon, at, slot 0–3 (around the head), size (90–150), depth 0–1 (blur/scale), accent}]` |
| `Shout` | the shock word: Unbounded Black with a coloured 3D extrusion, slams in (scale 1.55 → 1 with motion blur), creeps 4 %, fast exit. With `layer: "behind"` the speaker covers its lower part. 1–2 per video | `lines: [{text, size (110–150), at}]`, `at`, `tone` red / gold / ice / white, `y` (top, ≥ 275), `x`, `case`, `layer` |
| `StoryTitle` | the thesis: tracked gold kicker + a big display word rising out of a mask, a light arc drawn over it with a flare head | `text`, `at`, `kicker`, `kickerAt`, `kickerSize`, `y` (baseline area, 380–520), `size` (160–220), `color`, `arc: false` |
| `SceneLens` | full-screen scene (layout `none`, `bloom`/`orb` in and out): a cloud of spoken words, a magnifier glides to each `focus` word on its cue and reads it sharp in the accent colour. Dark on dark styles, paper + ink on solid ones | `words: [{text, x, y, size}]` (all spoken), `focus: [{word, at}]`, `radius` (190–240), `zoom` (1.3–1.75: the zoomed focus word must fit inside the lens), `bg`, `surface` `solid`/`dark` |

Captions look `type` (STORYTELLER default): no box, characters type in as each word is spoken, a gold caret on the last
word, emphasised words in the accent colour.

Honesty: search bars and floaters are generic shapes - never a real search engine's colours, logo or layout.
Queries shown are the spoken words (light spelling normalisation is fine, no new content).
