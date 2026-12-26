# Style: KENANG · `kenang`

> A warm memory: amber footage with lifted blacks and film grain, one big lowercase word on the chest with the words after it in a soft serif italic, and amber drawn scenes for the lines about the past, showing what is said and changing on the words (a dusk road, stairs to a lit door, a podium, rain).

**Use for** the past, family, a fall and a comeback ("pernah bangkrut"), journeys, gratitude, "dulu aku...".
**Not for** news and opinions (→ TINTA), hype (→ BOLD), tech (→ INTERFACE).
**Recommended settings** editing_intensity low-medium · sound_effects subtle · visual_overlays moderate.

## Look
- **Type**: Inter Tight 800 lowercase (the big word) · Inter Tight 500 (the words before) · Instrument Serif *Italic*
  (the words after).
- **Colour**: amber soft light, lifted blacks, a warm flare top right, grain 0.1 (the most the finish allows), vignette; plates amber.
- **Footage**: graded warm (`"colour": "original"` drops the wash).
- **Cuts**: a short warm burst of light (`pod.cut` and `pod.shot` `flash`, a whoosh and a soft pop).

## Captions - `rasi` with `postSerif`
As RENUNG, but cream and warm, and the tail words are a serif italic that leans on the big word.

## Elements (packs `src/styles/plates.jsx`; props `references/podcast-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| A memory, a turning point | `Plate` with the scene of what is said (`tone: "amber"` is the style default); several things in a row → a montage: `shots` that change with the script, each on its own word | 2.2-4 s (a montage up to ~4 s), 2-3 |
| The whole room, a long breath | `Wide` | 2.5-4 s, 0-1 |
| The hardest line | `Mono` | 2-3 s, 0-1 |
| A sign-off with the creator's own name | `Signature` (`text` = the user's name, `"copy": "user"`) | 2-3 s at the end, 0-1 |

## Beat recipe (30-45 s)
HOOK talking (rasi) → PLATE on the first memory → talking → Mono on the fall → talking → PLATE / Wide on the lesson →
close on the speaker (+ Signature if the user gave a name).

## Never
Cool or neon colours · bright white pages · fast cuts · a plate word nobody said · emoji.

```json style-config
{
  "id": "kenang",
  "fit": "crop",
  "colors": {
    "bg": "#0B0C0E",
    "paper": "#FFFFFF",
    "ink": "#141414",
    "muted": "#9A958C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#F6E7C8",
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
    "key": "#F6E7C8",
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
    "variant": "rasi",
    "size": 140,
    "hookSize": 154,
    "small": 40,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 30,
    "hookMaxWords": 4,
    "hookMaxChars": 24,
    "maxPageDur": 2.6,
    "text": "#FFFFFF",
    "glow": 0.0,
    "shade": 0.8,
    "keyCase": "lower",
    "keyColor": "#F6E7C8",
    "keyOpacity": 0.95,
    "postSerif": true,
    "postColor": "#F6E7C8",
    "chest": 1.45
  },
  "grade": {
    "sat": 0.86,
    "con": 1.04,
    "bri": 0.98,
    "warm": 0.16,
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
    "bed": "analog",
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
    "grain": 0.1,
    "vignette": 0.42
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "plate": "amber",
    "wash": [
      {
        "bg": "#C77A2E",
        "blend": "soft-light",
        "op": 0.42
      },
      {
        "bg": "#1C130B",
        "blend": "lighten",
        "op": 1
      },
      {
        "bg": "radial-gradient(ellipse at 70% 20%, rgba(255,200,130,0.35) 0%, rgba(0,0,0,0) 55%)",
        "blend": "screen",
        "op": 0.6
      },
      {
        "bg": "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)",
        "blend": "normal",
        "op": 1
      }
    ],
    "cut": "flash",
    "shot": "flash",
    "photo": "warm"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠