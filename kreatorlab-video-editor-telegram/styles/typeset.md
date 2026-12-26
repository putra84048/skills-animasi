# Style: TYPESET · `typeset`

> A typography-led talking-head edit. Three type voices and nothing else: a quiet grotesk for the running words, one
> serif italic word set big for the word that carries each line, a heavy grotesk for the rare shout. Between the
> talking shots, clean lilac pages: the speaker folds into a rounded card with spoken words around it, a row of their
> own frames, a numbered list set like a type specimen. One light, one dark, one accent. The footage keeps its colour.

**Use for** creators and educators who want a designed, editorial "type" look: tips, lessons, opinions, series intros,
"kombinasi font", "serif italic", "kayak editan tipografi", personal brand. **Not for** loud promos (→ BOLD/IMPACT),
data-heavy explainers (→ SPOTLIGHT), cinematic stories (→ STORYTELLER).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Geist 500 (running words, labels) · Playfair Display 600 *Italic* (the key word, page titles) · Inter Tight
  800 (a single shouted word on a page) · Ms Madi script only for the speaker's own name (user copy).
- **Colour**: page `#F6F4FB`, ink `#111111`, accent `#7C5CFF` (on pages), soft accent `#A894FF` (key words over
  footage). Flat fills; the only softness is a dark legibility halo and a faint accent bloom on the big key words.
- **Footage**: original colour, slow sine zooms, no cut effects.

## Captions - `stack`
Per page: the small words before the key sit above its left half, the key word is set big in serif italic (soft
accent), the words after it tuck under its right half - the three lines overlap like set type. Pages without a key
are one quiet line. Pick 1 key per sentence with `emphasize` (the word that carries it). Small words rise out of a
blur on their word; the key word slides in from a blur.

## Elements (style pack `src/styles/typeset.jsx`)
| Moment | Element | Rule |
|---|---|---|
| A question, a definition, "aku / kamu" moment | `TypePage` with a `face` row (card fold) + `tags` (spoken words over the card corners) + a `text` row | 1.6-4 s, the card fold needs ≥ 1.6 s |
| A shout / one-word idea | `TypePage` text rows only (`fade`): small sans line + one `heavy` or `serif` word | 1.2-2 s |
| Examples, "video yang…" | `TypePage` `frames` row: 3 of the speaker's own frames (`frame`: source seconds) + a text row | 1.5-3 s |
| A list | `TypePage` `spec` row (dark or light): a spoken label + items that replace each other, numbered 01 02 03 | one item per spoken item |
| A turn ("tapi…") | `TypeBlur`: the frame softens under the light wash, one line of mixed type | 1.2-2 s |
| Payoff / CTA | `WordScatter`: the closing words placed around the speaker | last 2-4 s |
| The hook, a claim, the turn (the "field" beat) | `Cutout` field + `DepthText` stack behind the speaker (see below) | 2-3 per video, 3-5 s each |
Every page/scatter word is spoken in the video (`*accent*`, `_serif italic_`, `~muted~` markup inside text rows).

## Field beats (background cut out)
The room disappears behind the speaker: a deep violet field opens from the head, the speaker steps back a little and
a two-voice title sits behind them - a serif italic line in the soft accent over one heavy word with ghost echoes.
```json
{"type": "Cutout", "start": "w:2", "end": "w:12", "bg": "poster", "color": "#5B33E6", "color2": "#170A45",
 "outline": 0, "rings": false, "shrink": 0.8, "pop": 1.0, "openDur": 0.6, "closeDur": 0.5, "ease": "sine"},
{"type": "DepthText", "mode": "stack", "start": "w:2", "end": "w:12", "y": 300, "lines": [
  {"text": "kamera", "at": "w:3", "size": 210, "font": "serif", "italic": true, "tone": "accentSoft", "look": "bloom", "case": "none"},
  {"text": "juta", "at": "w:5", "size": 260, "tone": "paper", "look": "lift", "echo": 3}]}
```
- `shrink` 0.8 lets the title fit above a head that sits high in the frame; the step back starts after the field
  covers the frame and is undone before it closes. Let the heavy line land ≥ 1.2 s before `end - 1.1 s`, or end the
  field under the next page so the step forward is hidden.
- Vary `align` (center / left / right) between field beats. `BadgeOrbit` (white badges, `tone: "accent"`) can follow
  a title inside the same field window. Captions over the field turn their key word white automatically; move them
  above the head with a caption zone (`{"from", "to", "y": 560}`) when the title has left.

## Beat recipe (30-45 s)
HOOK field + title → TURN TypeBlur → QUESTION card page → talking + stack → CLAIM field + title (+ badges) → EXAMPLES
frames page → LIST spec page → TURN field + title → PAYOFF WordScatter. Pages + fields ≈ 45-60 % of the runtime, never
two pages back to back without a talking shot unless they share one sentence.

## Never
Gradients as decoration · more than one accent · boxes behind captions · glow on small words · type over the eyes ·
graphic text that was not said · recolouring the footage.

```json style-config
{
  "id": "typeset",
  "colors": {
    "bg": "#F6F4FB",
    "paper": "#FFFFFF",
    "ink": "#111111",
    "muted": "#8A8696",
    "mutedDark": "#8E8A9C",
    "soft": "#ECE8F7",
    "line": "#DAD4EC",
    "accent": "#7C5CFF",
    "accentSoft": "#A894FF",
    "accent2": "#A894FF",
    "danger": "#E5484D",
    "deep": "#111111",
    "grid": "rgba(17,17,17,0.03)",
    "glow1": "rgba(124,92,255,0.06)",
    "glow2": "rgba(124,92,255,0.03)",
    "page": "#F6F4FB",
    "pageInk": "#111111",
    "dark": "#111111",
    "darkInk": "#F6F4FB",
    "key": "#A894FF",
    "pageKey": "#7C5CFF",
    "box": "#7C5CFF",
    "boxInk": "#FFFFFF"
  },
  "fonts": {
    "head": "InterTight",
    "body": "Geist",
    "bodyWeight": 500,
    "ui": "Geist",
    "display": "InterTight",
    "displayWeight": 800,
    "serif": "PlayfairDisplay",
    "serifWeight": 600,
    "accent": "PlayfairDisplay",
    "script": "MsMadi",
    "mono": "GeistMono",
    "tag": "Geist",
    "tagWeight": 600
  },
  "captions": {
    "variant": "stack",
    "size": 150,
    "hookSize": 162,
    "small": 50,
    "plain": 54,
    "weight": 500,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 38,
    "hookMaxWords": 5,
    "hookMaxChars": 30,
    "maxPageDur": 2.4,
    "text": "#FFFFFF",
    "key": "#A894FF",
    "glow": 0.3,
    "shade": 0.8
  },
  "typeset": {
    "shade": 0.8,
    "glow": 0.3
  },
  "grade": {
    "sat": 1.0,
    "con": 1.0,
    "bri": 1.0,
    "warm": 0.0,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.08,
    "close": 1.18,
    "jumpZoom": 1.0,
    "punch": 0.035,
    "punchDur": 1.0,
    "relaxDur": 1.5,
    "breathe": 0.008,
    "drift": 0,
    "push": 0.025,
    "smooth": true,
    "ease": "sine",
    "pushEase": "sine"
  },
  "wipe": {
    "band": 120,
    "skew": 130
  },
  "sound": {
    "bed": "essay",
    "music_db": -16,
    "sfx_db": -8,
    "punch_sfx": "air",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "tap",
      "gain_db": -20,
      "min_gap": 1.8
    }
  },
  "cuts": {
    "fx": [],
    "minGap": 5.0,
    "dur": 0.22,
    "pre": 0.1
  },
  "rhythm": {
    "maxStatic": 3.4,
    "maxGraphicsPerMin": 18,
    "maxSfxPerSec": 1.2,
    "maxWipes": 1
  },
  "finish": {
    "grain": 0.0,
    "vignette": 0.0
  },
  "endcard": {
    "variant": "title"
  },
  "textFx": "rise",
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "reels": {
    "page": "light",
    "glow": 0.0,
    "shade": 0.8,
    "iconStroke": 1.5,
    "iconTone": "key",
    "beatDim": 0.0
  },
  "overlay_layers": {
    "TypePage": "top",
    "TypeBlur": "above",
    "WordScatter": "above"
  },
  "hide_captions": [
    "TypePage",
    "TypeBlur",
    "WordScatter"
  ],
  "lint": {
    "takeover": {
      "TypePage": {},
      "TypeBlur": {}
    }
  },
  "overlay_sfx": {
    "TypePage": [
      {"at": "start", "kind": "air", "gain_db": -11, "dur": 0.7, "offset": 0.36},
      {"at": "end", "kind": "air", "gain_db": -13, "dur": 0.7, "dir": -1, "offset": -0.36}
    ],
    "TypeBlur": [
      {"at": "start", "kind": "swell", "gain_db": -14, "dur": 0.6, "offset": 0.3}
    ],
    "WordScatter": [
      {"each": "items", "at": "at", "kind": "swish", "gain_db": -18}
    ]
  },
  "colour_overlays": []
}
```
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠