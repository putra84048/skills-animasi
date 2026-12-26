# Style: TINTA · `tinta`

> An ink editorial for opinion and education clips: natural colour, bold white words on the speaker's chest with the key phrase written in a big crimson serif italic in the same line, and cutaways to cream ink pages - the line set like a printed pull quote, a crimson disc around one word, or a word struck out and rewritten - and photo prints of drawn scenes dropped on the page, one per thing the speaker names.

**Use for** opinions, "ternyata...", business and money takes, education, a myth corrected, a podcast host making a point.
**Not for** slow emotional stories (→ RENUNG / KENANG), hype (→ BOLD), data (→ GRAPHITE).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Inter Tight 700 (words) · Playfair Display *Italic* 600 crimson `#C3122F` (the key run, ×1.9).
- **Colour**: natural footage, a soft dark floor for legibility; pages cream `#F1EDE4` with ink `#151413` and crimson.
- **Footage**: original colour with a light contrast lift.
- **Cuts**: pages slide up over the speaker and away (`pod.cut` `slide`, a swish landing on a pop); prints change with a
  hard cut (`pod.shot` `cut`); the name card fades.

## Captions - `tinta`
The words flow centred on the chest on one baseline; the key run (emphasised words, else the longest content word) is a
big crimson serif italic that inks in left to right. 1 key per page; ≤ 6 words.

## Elements (packs `src/styles/plates.jsx`; props `references/podcast-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The thesis, said in one or two lines | `InkPage` mode `words` (lines with a `*key*` in crimson italic) | 2.5-4 s, 1-2 |
| The one word of the clip | `InkPage` mode `disc` (a crimson disc grows with the word, `lead` / `tail` around it) | 2-3 s, 0-1 |
| A belief corrected ("bukan X, tapi Y") | `InkPage` mode `strike` (`was` struck out at `strikeAt`, `now` written under it) | 2.5-3.5 s, 0-1 |
| A person or a claim named | `Statement` (black and white, tracked-in title, byline) | 2-3 s, 0-1 |
| Two things against each other | `DuoPage` `tone: "light"` | 2.5-3.5 s, 0-1 |
| A story told in events ("bangkrut, ngutang, ...") | `Plate` with `shots` = black-and-white prints on the cream page (`frame: "print"` is the style default), the word under each in crimson serif | 2-4 s, 0-1 |

## Beat recipe (30-45 s)
HOOK talking (tinta) → INK PAGE on the thesis → talking → STRIKE or DISC at the turn → talking → Statement / Duo → close
on the speaker. Pages ≈ 25-35 % of the runtime.

## Never
More than one crimson key per page · a page word nobody said · texture or grain on the pages · emoji.

```json style-config
{
  "id": "tinta",
  "fit": "crop",
  "colors": {
    "bg": "#0B0C0E",
    "paper": "#FFFFFF",
    "ink": "#141414",
    "muted": "#9A958C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#C3122F",
    "accent2": "#C3122F",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F1EDE4",
    "pageInk": "#151413",
    "dark": "#08090A",
    "darkInk": "#F2EFE9",
    "key": "#C3122F",
    "key2": "#FFD21F",
    "box": "#141414",
    "boxInk": "#F2EFE9",
    "pageKey": "#141414",
    "crimson": "#C3122F",
    "neon": "#FF2D46",
    "label": "#E3152B",
    "sepia": "#4E3520",
    "parch": "#D9C49C"
  },
  "fonts": {
    "head": "InterTight",
    "body": "InterTight",
    "bodyWeight": 700,
    "ui": "InterTight",
    "display": "InterTight",
    "displayWeight": 800,
    "serif": "PlayfairDisplay",
    "serifWeight": 500,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "InterTight",
    "tagWeight": 700,
    "headWeight": 800,
    "slab": "Fraunces",
    "script": "MsMadi"
  },
  "captions": {
    "variant": "tinta",
    "size": 64,
    "hookSize": 70,
    "small": 44,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 34,
    "hookMaxWords": 4,
    "hookMaxChars": 24,
    "maxPageDur": 2.6,
    "text": "#FFFFFF",
    "glow": 0.0,
    "shade": 0.85,
    "keyScale": 1.9,
    "key": "#C3122F",
    "chest": 1.5
  },
  "grade": {
    "sat": 1.0,
    "con": 1.05,
    "bri": 1.02,
    "warm": 0.0,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.12,
    "jumpZoom": 1.0,
    "punch": 0.03,
    "punchDur": 1.2,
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
    "bed": "essay",
    "music_db": -17,
    "sfx_db": -9,
    "punch_sfx": "air",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "swish",
      "gain_db": -21,
      "min_gap": 2.2
    }
  },
  "cuts": {
    "fx": [],
    "minGap": 5.0,
    "dur": 0.22,
    "pre": 0.1
  },
  "rhythm": {
    "maxStatic": 3.6,
    "maxGraphicsPerMin": 16,
    "maxSfxPerSec": 1.2,
    "maxWipes": 1
  },
  "endcard": {
    "variant": "title"
  },
  "textFx": "rise",
  "colour_overlays": [
    "Mono"
  ],
  "overlay_layers": {
    "Plate": "top",
    "Wide": "top",
    "Statement": "top",
    "InkPage": "top",
    "NeonPage": "top",
    "ParchPage": "top",
    "DuoPage": "top",
    "Signature": "top",
    "Mono": "below"
  },
  "hide_captions": [
    "Plate",
    "Wide",
    "Statement",
    "InkPage",
    "NeonPage",
    "ParchPage",
    "DuoPage",
    "Signature"
  ],
  "lint": {
    "items": [
      "Plate",
      "Wide",
      "Statement",
      "InkPage",
      "NeonPage",
      "ParchPage",
      "DuoPage"
    ],
    "silent": [
      "Mono"
    ],
    "takeover": {
      "Plate": {},
      "Wide": {},
      "Statement": {},
      "InkPage": {},
      "NeonPage": {},
      "ParchPage": {},
      "DuoPage": {}
    }
  },
  "overlay_sfx": {
    "Plate": [
      {
        "at": "wordAt",
        "kind": "sub",
        "gain_db": -9
      }
    ],
    "Wide": [
      {
        "at": "wordAt",
        "kind": "sub",
        "gain_db": -11
      }
    ],
    "Mono": [
      {
        "at": "start",
        "kind": "swell",
        "gain_db": -11,
        "dur": 0.5
      }
    ],
    "Statement": [
      {
        "at": "titleAt",
        "kind": "impact",
        "gain_db": -9
      },
      {
        "at": "bylineAt",
        "kind": "swish",
        "gain_db": -12
      }
    ],
    "InkPage": [
      {
        "at": "wordAt",
        "kind": "pop",
        "gain_db": -8
      },
      {
        "at": "strikeAt",
        "kind": "scribble",
        "gain_db": -8
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "swish",
        "gain_db": -11,
        "offset": 0.04
      }
    ],
    "NeonPage": [
      {
        "each": "lines",
        "at": "at",
        "kind": "crackle",
        "gain_db": -12
      }
    ],
    "ParchPage": [
      {
        "at": "wordAt",
        "kind": "sub",
        "gain_db": -10
      },
      {
        "each": "ring",
        "at": "at",
        "kind": "scribble",
        "gain_db": -12
      }
    ],
    "DuoPage": [
      {
        "at": "cutAt",
        "kind": "snap",
        "gain_db": -8
      }
    ],
    "Signature": [
      {
        "at": "at",
        "kind": "scribble",
        "gain_db": -9
      }
    ]
  },
  "finish": {
    "grain": 0.0,
    "vignette": 0.12
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "plate": "night",
    "wash": [
      {
        "bg": "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)",
        "blend": "normal",
        "op": 1
      }
    ],
    "cut": "slide",
    "shot": "cut",
    "frame": "print",
    "paper": "ink",
    "print": "mono",
    "photo": "mono"
  }
}
```
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠