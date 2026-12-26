# Style: SAYUP · `sayup`

> Soft and dreamy: faded pastel footage with lifted blacks and a pink haze, a small serif-italic line over ONE heavy sans line and a tiny serif footnote, every word drifting in out of a slow blur; cutaways to the whole wide frame, gentle two-line pages and soft drawn scenes of what is said.

**Use for** healing and self-love, gentle advice, quotes, "it's okay", relationships, slow podcast moments.
**Not for** debates and hype (→ KUPAS / BOLD), data (→ GRAPHITE).
**Recommended settings** editing_intensity low · sound_effects subtle · visual_overlays light-moderate.

## Look
- **Type**: Instrument Serif *Italic* (the line before, the footnote) · Inter Tight 800 (the key line).
- **Colour**: lifted blacks, pink soft light, a white haze top left, grain 0.06; light pages `#F4ECEA`, rose `#B9466A`.
- **Footage**: graded soft (low contrast).
- **Cuts**: everything dissolves in and out through a soft blur (`pod.cut` and `pod.shot` `dissolve`, air and a soft pop).

## Captions - `sayup`
Three tiers centred low on the chest: the words before the key small in serif italic, the key run in a heavy sans, the
words after it as a tiny serif footnote. Slow (0.5 s) blur fades.

## Elements (packs `src/styles/plates.jsx`; props `references/podcast-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| A breath, the room | `Wide` (`bg` may be `#120D10`) | 2.5-4 s, 1-2 |
| Two feelings side by side | `DuoPage` `tone: "light"` | 2.5-3.5 s, 0-1 |
| The softest line, a story in events | `Plate` with the scene of what is said; several things in a row → a montage: `shots` that change with the script, each on its own word | 2.2-4 s, 0-3 |

## Beat recipe (30-45 s)
HOOK talking (sayup) → WIDE → talking → DUO or PLATE on the turn → talking → WIDE on the last line → close on the speaker.

## Never
Hard cuts · bright pages without a dissolve · neon · heavy shadows · cutaways closer than 1.5 s · emoji.

```json style-config
{
  "id": "sayup",
  "fit": "crop",
  "colors": {
    "bg": "#0B0C0E",
    "paper": "#FFFFFF",
    "ink": "#141414",
    "muted": "#9A958C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#FFE3EA",
    "accent2": "#C3122F",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F4ECEA",
    "pageInk": "#2A2226",
    "dark": "#08090A",
    "darkInk": "#F2EFE9",
    "key": "#FFFFFF",
    "key2": "#F6B9C6",
    "box": "#141414",
    "boxInk": "#F2EFE9",
    "pageKey": "#141414",
    "crimson": "#B9466A",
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
    "variant": "sayup",
    "size": 112,
    "hookSize": 123,
    "small": 56,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 32,
    "hookMaxWords": 4,
    "hookMaxChars": 24,
    "maxPageDur": 2.8,
    "text": "#FFFFFF",
    "glow": 0.0,
    "shade": 0.65,
    "foot": 36,
    "chest": 1.6
  },
  "grade": {
    "sat": 0.8,
    "con": 0.92,
    "bri": 1.04,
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
    "bed": "lumen",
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
    "grain": 0.06,
    "vignette": 0.18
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
        "bg": "#2B2329",
        "blend": "lighten",
        "op": 1
      },
      {
        "bg": "#F0A8B8",
        "blend": "soft-light",
        "op": 0.28
      },
      {
        "bg": "radial-gradient(ellipse at 22% 12%, rgba(255,240,235,0.55) 0%, rgba(0,0,0,0) 50%)",
        "blend": "soft-light",
        "op": 1
      },
      {
        "bg": "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(20,10,16,0.45) 100%)",
        "blend": "normal",
        "op": 1
      }
    ],
    "cut": "dissolve",
    "shot": "dissolve",
    "photo": "soft"
  }
}
```
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠