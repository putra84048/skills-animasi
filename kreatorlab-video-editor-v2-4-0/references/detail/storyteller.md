# STORYTELLER — creative.json

Detail for `creative-plan.md`. Open when directing by emotion: MoodGrade, SearchStack, Floaters, Shout, StoryTitle, SceneLens.

## STORYTELLER: moods, search bars, floaters, shouts, the lens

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
