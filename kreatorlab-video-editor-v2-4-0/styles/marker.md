# Style: MARKER · `marker`

> A dark, direct opinion edit: heavy white captions, the words that matter run over with a highlighter; the room falls away to a near-black page where the spoken lines are marked one by one; huge serif-italic words drift across the lower frame; and the camera dives INTO a word until the letter is the frame.

**Use for** opinions and strong hooks: "kenapa X?", kritik, mitos vs fakta, kreator & bisnis yang bicara lugas.
**Not for** numbers and budgets (→ GRAPHITE), app / tool stories (→ INTERFACE), quiet reflection (→ PRESS / CALM).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Inter Tight 800 (captions, page lines) · Inter Tight 900 uppercase (the word the camera dives into) ·
  Playfair Display *Italic* (the drifting words, the quiet line on a page).
- **Colour**: near-black `#0B0B0C`, paper white `#F4F2EC`, ONE highlighter `#FFE14A` with ink `#111111` on it. Flat
  fills only; the one softness is a dark legibility shade under captions.
- **Footage**: original colour, slow sine zooms, no cut effects.

## Captions - `mark`
Heavy sentence-case words; the page's emphasis run (`emphasize`) is swept by a flat highlighter bar and turns to ink
on it. Pick 1 key run per sentence (1-3 words). Give each phrase its own page with `captions.breaks`.

## Elements (packs `src/styles/marker.jsx`, `zoomfx.jsx`; props `references/zoom-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The claim, a list of reasons, the closing line | `VoidPage`: the room falls away to a near-black page, spoken lines set left, each swept by the highlighter on its word, one line icon | 2.5-5 s, 2-4 lines, ≤ 4 words a line |
| The question / the one word everything turns on | `TextZoom`: the word lands big over the softened frame, then the camera dives into its fattest stroke until the letter is the frame | 2.2-3 s, 1-2 per video |
| A page that ends on its key word | `VoidPage` with `dive` (the "zoom into the text") | the dive word is the last thing said on the page |
| A feeling, a contrast ("tetap sepi") | `SerifDrift`: one or two huge serif-italic words drifting across the lower frame, over the speaker | 1.8-3 s, 2-3 per video |
Every word on screen is spoken in the video.

## Beat recipe (30-45 s)
HOOK talking + mark captions → CONTRAST SerifDrift → QUESTION TextZoom (dive) → ANSWER VoidPage ending in a dive →
talking → LIST VoidPage → FEELING SerifDrift → CLOSE VoidPage held to the end. Pages + zooms ≈ 40-55 % of the runtime;
never two dives within 6 s.

## Never
A second highlight colour · gradients or glow · highlighter on more than one run per caption page · a dive into a
word that was not just said · type over the eyes · recolouring the footage.

```json style-config
{
  "id": "marker",
  "colors": {
    "bg": "#0B0B0C",
    "paper": "#F4F2EC",
    "ink": "#111111",
    "muted": "#8C8C8C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#FFE14A",
    "accent2": "#FFE14A",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F4F2EC",
    "pageInk": "#141414",
    "dark": "#0B0B0C",
    "darkInk": "#F4F2EC",
    "key": "#FFE14A",
    "box": "#FFE14A",
    "boxInk": "#111111",
    "pageKey": "#141414",
    "hi": "#FFE14A",
    "hiInk": "#111111"
  },
  "fonts": {
    "head": "InterTight",
    "body": "InterTight",
    "bodyWeight": 800,
    "ui": "InterTight",
    "display": "InterTight",
    "displayWeight": 900,
    "serif": "PlayfairDisplay",
    "serifWeight": 500,
    "accent": "PlayfairDisplay",
    "mono": "GeistMono",
    "tag": "InterTight",
    "tagWeight": 800
  },
  "captions": {
    "variant": "mark",
    "size": 68,
    "hookSize": 80,
    "small": 46,
    "plain": 50,
    "weight": 800,
    "radius": 10,
    "maxWords": 5,
    "maxChars": 30,
    "hookMaxWords": 4,
    "hookMaxChars": 24,
    "maxPageDur": 2.4,
    "text": "#FFFFFF",
    "keyCase": "upper",
    "glow": 0.0,
    "smallWeight": 700,
    "shade": 0.9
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
    "close": 1.2,
    "jumpZoom": 1.0,
    "punch": 0.04,
    "punchDur": 1.0,
    "relaxDur": 1.5,
    "breathe": 0.01,
    "drift": 0,
    "push": 0.03,
    "smooth": true,
    "ease": "sine",
    "pushEase": "sine"
  },
  "wipe": {
    "band": 120,
    "skew": 130
  },
  "sound": {
    "bed": "impact",
    "music_db": -16,
    "sfx_db": -8,
    "punch_sfx": "air",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "swish",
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
  "colour_overlays": [],
  "zoom": {
    "shade": 0.9,
    "glow": 0
  },
  "overlay_layers": {
    "VoidPage": "top",
    "SerifDrift": "above",
    "TextZoom": "top"
  },
  "hide_captions": [
    "VoidPage",
    "SerifDrift",
    "TextZoom"
  ],
  "lint": {
    "items": [
      "VoidPage"
    ],
    "takeover": {
      "VoidPage": {},
      "TextZoom": {},
      "SerifDrift": {}
    }
  },
  "overlay_sfx": {
    "TextZoom": [
      {
        "at": "start",
        "kind": "swell",
        "gain_db": -14,
        "dur": 0.6,
        "offset": 0.3
      },
      {
        "at": "at",
        "kind": "sub",
        "gain_db": -13
      },
      {
        "at": "end",
        "kind": "air",
        "gain_db": -9,
        "dur": 0.95,
        "offset": -0.5
      },
      {
        "at": "end",
        "kind": "sub",
        "gain_db": -11,
        "offset": -0.52
      }
    ],
    "VoidPage": [
      {
        "at": "start",
        "kind": "air",
        "gain_db": -11,
        "dur": 0.7,
        "offset": 0.36
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "swish",
        "gain_db": -15,
        "offset": 0.05
      },
      {
        "at": "end",
        "kind": "air",
        "gain_db": -13,
        "dur": 0.7,
        "dir": -1,
        "offset": -0.36
      }
    ],
    "SerifDrift": [
      {
        "each": "lines",
        "at": "at",
        "kind": "swell",
        "gain_db": -16,
        "dur": 0.6,
        "offset": 0.25
      }
    ]
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠