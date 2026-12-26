# creative-plan — SceneBuild & custom components
Detail for `creative-plan.md`. Open when composing a scene from JSON or writing a custom component.

## SceneBuild: the scene kit (compose any picture from JSON)

The default way to show the script's own images. One `SceneBuild` overlay = one composed scene (or a set of things
around the face). What to compose for which kind of line: `references/visual-ideas.md`.

```jsonc
{"type": "SceneBuild", "scene": true, "start": "w:15-0.05", "end": "w:27-0.08",   // full-screen: layout none + orb/bars
 "items": [ {item}, ... ],
 "camera": [{"at": "w:22", "zoom": 1.3, "x": 690, "y": 800, "dur": 0.8}]}         // optional push into a point
{"type": "SceneBuild", "anchor": "face", "start": "w:10", "end": "w:14e", "items": [{..., "slot": "above"}]}  // around the head
```

**Every item:** `kind`, `at` (the word that brings it; default: the scene start), `until` (leaves), `move`
(`rise` default · `pop` · `drop` · `slide` + `from` left/right · `grow` · `slam` · `fade` · `none`), `idle` (`float` ·
`swing` · `pulse` · `spin`), `x`, `y` (centre, canvas px) - or `slot` + `dx`/`dy` in face mode (`above`, `above-left`,
`above-right`, `left`, `right`, `chest`, `chest-left`, `chest-right`; never on the face), `size`, `tone` (`main` ·
`accent` · `accent2` · `soft` · `faint` · `paper` · `danger` · `#hex`), `rot`, `z`, `label` (chip under it, spoken
words), `sfx: "none"`, `copy: "user"`, `hide_captions` / `keep_captions`.

| kind | What it draws | Own params |
|---|---|---|
| `figure` | a person (flat silhouette); `y` = centre of the figure | `pose` stand/wave/point/cheer/shrug/hold, `holds` (a thing name, held at the chest), `flip`, `label` (on the chest), `above: {kind: bar/bubble/thing/text, text, typeAt, typing, name, at}` (something over the head: a typed search bar, a thought, a bulb) |
| `crowd` | rows of people drifting sideways, full width | `n` (7), `y` (front row feet), `size` (scale), `bars: true` + `barsAt` (blank search bars over every head), `highlight` (index in accent), `dimAt` (the crowd steps back, dims and blurs - when one person steps forward), `walk: false` |
| `thing` | one of 48 flat objects: house store building money coin wallet clock hourglass calendar phone laptop chart scale lock key bag box cart truck car chat doc bulb target trophy heart star magnifier gear globe pin camera mic play cup rocket eye bell warning check cross question book door plant fire battery gift | `name`, `size` (220), `tone` (main fill), `tone2` (plant leaves / cross), `trend: "down"` (chart), `tilt` (scale, degrees), `open` (lock, door), `level` (battery 0–1), `spin: false` (gear) |
| `icon` | a line icon (Icons list) | `name`, `size`, `stroke` |
| `chip` | pill label | `text`, `tone`, `icon` |
| `text` | display words | `text`, `size` (120), `accent` (word in the accent colour), `font: "ui"`, `fx: "type"`, `align`, `maxW` |
| `bubble` | speech / thought bubble | `text`, `style: "thought"`, `tail` left/right/down, `size`, `w` |
| `card` | panel with an object or icon + title + sub | `text`, `sub`, `thing` or `icon`, `w` |
| `tag` | price tag; can hang on a string and swing; a stamp slams on | `text`, `sub`, `hang`, `string` (px), `stamp`, `stampAt`, `stampIcon`, `w` (`y` = top of the tag when hanging) |
| `bar` | search / prompt bar; shimmer, then the spoken words typed | `text`, `typeAt`, `typing`, `icon` search/send/sparkle, `size`, `w` (captions hide while it types) |
| `counter` | a number counting up | `value`, `from`, `prefix`, `suffix`, `decimals`, `countAt`, `countDur`, `size` (Indonesian number format) |
| `bars` | bar chart growing bar by bar | `values`, `labels`, `ats` (one time ref per bar), `w`, `h`, `show` (numbers), `highlight`, `max` |
| `meter` | progress bar filling | `value` (0–1), `text`, `dur`, `w` |
| `arrow` | a curved arrow drawn on, full canvas | `from: [x, y]`, `to: [x, y]`, `bend`, `dur`, `width`, `dashed` |
| `steps` | numbered process, each step lights up on its word (block ~760 px wide when vertical) | `items: [{text, at}]`, `dir` down/right, `gap`, `size` |
| `frame` | the speaker's own footage in a frame or phone | `device: "phone"`, `w`, `h`, `grade` (0 raw, 1 edited), `zoom` |
| `rect` / `circle` | panels, spotlights, rings | `w`, `h`, `radius`, `stroke` / `r`, `ring`, `width` |

The planner checks kinds, poses, thing names, face slots, item reading time (labels need 1 s + 0.3 s/word), text in the
caption band, and grounding (all item text must be spoken or user copy). Sounds come from the moves (drop, slam, slide,
pop, typing, counting, stamps) - quiet rises stay silent. Captions hide automatically while a text, chip, card, tag or
bubble shows the words being said, and while a bar types a spoken quote.

## Custom components (creative mode)

For the video's signature image when no library element shows it: write a component in the work folder, list it in
`custom_components`, and use its export name as `type`. Rules, contract and examples: `references/custom-components.md`
(worked: `assets/custom-examples/SceneCrowd.jsx` - crowd or pair of silhouettes with search bars above their heads,
`ScenePriceTag.jsx` - a price tag that drops and swings with a stamp). Time refs in any `...At` key and in `items[].at`
are resolved; `prompt` + `typeAt` hides captions while the quote types.

```json
{"type": "SceneCrowd", "scene": true, "mode": "pair", "start": "w:40-0.05", "end": "w:58-0.1",
 "items": [{"role": "you", "text": "kamu", "at": "w:41"}, {"role": "other", "text": "orang yang kamu suka", "at": "w:43"}],
 "heartAt": "w:46", "barAt": "w:49", "prompt": "cara tahu dia suka kita balik", "typeAt": "w:52", "typing": 1.05,
 "cues": [{"at": "w:46", "kind": "pop"}, {"at": "w:52", "kind": "typing", "until": "w:52+1.05"}]}
```
