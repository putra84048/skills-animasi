# Style: PIJAR · `pijar`

> Neon at night: a dark, cool, contrasty picture, 1-3 glowing words at a time on the speaker's chest, and the key word as a neon tube that flickers on and hums. Cutaways are dark pages where a neon line icon ignites with a ring around it and the line glows under it.

**Use for** late-night talks, galau and heartbreak, ambition and grind, a dramatic statement, a confession.
**Not for** bright lifestyle or product talk (→ CLEAN / INTERFACE), calm teaching (→ TINTA).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Inter Tight 700 white with a soft glow · Playfair Display *Italic* neon key (red `#FF2D46`, or
  `"keyLook": "yellow"`: Archivo 900 with an amber glow).
- **Colour**: cool blue shadows, deep top and bottom darkening, grain 0.06, heavy vignette.
- **Footage**: graded dark (`"colour": "original"` drops the grade's wash).
- **Cuts**: cutaways flicker on like a neon tube (`pod.cut` `flicker`, a crackle and a pop); montage shots whip.

## Captions - `pijar`
1-3 words per page: the words before the key on one line, the key as a neon tube (ignition stutter ≈ 0.2 s, then a slow
hum), the words after it under it. Keep pages short; mark the one word in `emphasize`.

## Elements (packs `src/styles/plates.jsx`, `podkit.jsx`; props `references/podcast-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The idea of the clip as a symbol | `NeonPage` (`icon` from the line-icon set igniting, a neon ring, 1-2 lines with a `*neon*` word) | 2.5-4 s, 1-3 |
| The low point, a story in events | `Plate` (night) with the scene of what is said; several things in a row → a montage: `shots` that change with the script, each on its own word | 2.2-4 s, 0-2 |
| A heavy sentence | `Mono` | 2-3 s, 0-1 |

## Beat recipe (30-45 s)
HOOK talking (pijar, a neon key on the first page) → NEON PAGE on the idea → talking → Mono or Plate on the low point →
talking → NEON PAGE on the answer → close on the speaker.

## Never
Neon on more than one word per page · warm colours on the footage · bright pages · emoji.

```json style-config
{
  "id": "pijar",
  "fit": "crop",
  "colors": {
    "bg": "#0B0C0E",
    "paper": "#FFFFFF",
    "ink": "#141414",
    "muted": "#9A958C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#FF2D46",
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
    "key": "#FF2D46",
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
    "variant": "pijar",
    "size": 60,
    "hookSize": 66,
    "small": 44,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 3,
    "maxChars": 20,
    "hookMaxWords": 3,
    "hookMaxChars": 24,
    "maxPageDur": 2.0,
    "text": "#FFFFFF",
    "glow": 0.0,
    "shade": 0.8,
    "keyScale": 1.85,
    "keyLook": "red",
    "chest": 1.5
  },
  "grade": {
    "sat": 0.74,
    "con": 1.16,
    "bri": 0.88,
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
    "bed": "night",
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
    "grain": 0.06,
    "vignette": 0.45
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
        "bg": "#1A2244",
        "blend": "soft-light",
        "op": 0.55
      },
      {
        "bg": "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 48%, rgba(0,0,0,0.72) 100%)",
        "blend": "normal",
        "op": 1
      }
    ],
    "cut": "flicker",
    "shot": "whip",
    "photo": "neon"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠