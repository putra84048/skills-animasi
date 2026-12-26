# Style: KUPAS · `kupas`

> The podcast highlight: warm punchy footage, words in a heavy soft serif in Title Case stacked like a staircase low on one side (the key words yellow), the punchline on a red label, and cutaways to old parchment pages - an icon with the ideas around it in a ring, or one big word - plus black-and-white name cards for the people being talked about.

**Use for** podcast clips with a strong claim, business and success stories, stories that name people ("Ray Dalio pernah bangkrut"), lists of reasons.
**Not for** quiet emotional pieces (→ RENUNG / SAYUP), technical explainers (→ INTERFACE).
**Recommended settings** editing_intensity high · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Fraunces 900 Title Case (captions, parchment words) · Inter Tight 700 italic (the label).
- **Colour**: warm punchy footage, yellow keys `#FFD21F`, a red label `#E3152B`, parchment `#D9C49C` with sepia ink.
- **Footage**: graded warm; small punch-ins on emphasis.
- **Cuts**: cutaways whip in from the side and out (`pod.cut` `whip`, a whoosh and a pop); prints whip; the name card fades.

## Captions - `kupas` (+ zone variant `label`)
2-3 short lines (≤ 12 letters) stacked low beside the speaker, each line stepping in; words pop in on their own time;
the block changes side every two pages. For the punchline, add a caption zone `{"from", "to", "variant": "label"}`:
the whole line in white italic on a red label that wipes open (1-2 per video).

## Elements (packs `src/styles/plates.jsx`; props `references/podcast-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| A list of ideas, causes, steps | `ParchPage` mode `ring` (an icon in a circle, 2-4 words around it, each on its spoken word) | 3-4.5 s, 0-1 |
| The one word of the clip | `ParchPage` mode `title` (icon, one big word, a serif tail) | 2-3 s, 0-2 |
| A person named | `Statement` (title = the name, byline = what they did, both spoken) | 2-3 s, 0-2 |
| Before vs after, them vs us | `DuoPage` | 2.5-3.5 s, 0-1 |
| A story told in events | `Plate` with `shots` = sepia prints on parchment (`frame: "print"` is the style default), the word under each in a sepia slab, Title Case | 2.5-4 s, 0-1 |

## Beat recipe (30-45 s)
HOOK talking (kupas) → PARCH PAGE on the key word → talking → STATEMENT on a name → talking → LABEL zone on the punchline →
PARCH ring or DUO on the lesson → close on the speaker.

## Never
All caps · more than 3 lines per page · two parchment pages in a row · a name card for someone not named · emoji.

```json style-config
{
  "id": "kupas",
  "fit": "crop",
  "colors": {
    "bg": "#0B0C0E",
    "paper": "#FFFFFF",
    "ink": "#141414",
    "muted": "#9A958C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#FFD21F",
    "accent2": "#C3122F",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F2EFE9",
    "pageInk": "#141414",
    "dark": "#08090A",
    "darkInk": "#F2EFE9",
    "key": "#FFD21F",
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
    "bodyWeight": 600,
    "ui": "InterTight",
    "display": "InterTight",
    "displayWeight": 900,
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
    "variant": "kupas",
    "size": 84,
    "hookSize": 92,
    "small": 44,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 5,
    "maxChars": 28,
    "hookMaxWords": 4,
    "hookMaxChars": 24,
    "maxPageDur": 2.6,
    "text": "#FFFFFF",
    "glow": 0.0,
    "shade": 0.9,
    "key": "#FFD21F",
    "lineChars": 12,
    "chest": 1.25,
    "side": "auto"
  },
  "grade": {
    "sat": 1.08,
    "con": 1.08,
    "bri": 1.02,
    "warm": 0.04,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.12,
    "jumpZoom": 1.1,
    "punch": 0.06,
    "punchDur": 0.8,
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
    "bed": "depth",
    "music_db": -18,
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
    "grain": 0.04,
    "vignette": 0.2
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "high",
    "visual_overlays": "moderate"
  },
  "pod": {
    "plate": "amber",
    "wash": [
      {
        "bg": "#E8A050",
        "blend": "soft-light",
        "op": 0.16
      },
      {
        "bg": "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)",
        "blend": "normal",
        "op": 1
      }
    ],
    "cut": "whip",
    "shot": "whip",
    "frame": "print",
    "paper": "parch",
    "print": "sepia",
    "printFont": "slab",
    "printCase": "title",
    "photo": "warm"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠