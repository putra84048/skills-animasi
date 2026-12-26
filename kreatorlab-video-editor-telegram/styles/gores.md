# Style: GORES · `gores`

> One line tells the story. A darker, quieter picture, and a single chalk line that is never lifted from the board:
> it draws a small pictogram beside the speaker, then turns into the next one as they speak (a heart becomes a flame,
> the flame shrinks, a drop of water falls on it, an arrow climbs). The line glows in the colour of what it is:
> ember for fire, blue for water, chalk for the rest. The full page is a black board with the speaker in a circle the
> line drew and the one line changing shape under them. Wrong ideas get crossed out; proof gets a tick in a box. A slow
> heartbeat bed with glass notes, chalk strokes and soft morphs. The one-line pictograms come from our PIKTO look.

**Use for** inner-life talk: feelings, fear, motivation that fades, "api di dalam hati", proving things to yourself,
quiet reflective monologues, late-night talks, stories that change state (small → big, lost → found).
**Not for** cheerful lists (→ MANIS), numbers and business structure (→ UBIN), street documentary (→ LIPUTAN).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Inter Tight 700 (captions) · Instrument Serif italic (labels and handwritten words) · Geist Mono (small
  tags).
- **Colour**: board black `#0B0B0C`, chalk `#F4F1EA`, ember `#FF8A3D` (fire, key words, crossing out), water blue
  `#7CC4FF`. The footage darker and less saturated, a deep vignette.
- **Motion**: the line is drawn on with a bright pen tip, then each shape blends smoothly into the next; a flame
  licks, a scared flame trembles. Nothing pops.
- **Cuts**: full pages are swept in by the pen, row by row (`pod.cut` `scan`).

## Captions - `gores`
Inter Tight 700 in chalk white with a soft shadow; a chalk line runs under the words as they are said. Emphasised
words (`emphasize`) turn ember with a faint glow: 2-4 per 30 s.

## Elements (pack `src/styles/gores.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| A feeling that changes over a few sentences (api kecil → gede → disiram) | `GarisPage` {items [{shape, text, at, tremble}]} | 5-10 s, 0-1; 2-5 shapes, each label spoken |
| One image for one idea, or a change (hati → api, kecil → gede) | `Gores` {shape, at, text, textAt, shape2, shape2At, text2, text2At, layout} | 2.5-5 s, 0-3; spoken labels; vary `layout` center / left / right |
| Something that is not the answer (bukan motivasi) | `Coret` {kicker, kickerAt, text, at, strikeAt} | 2-4 s, 0-1; spoken word, crossed out on the next phrase |
| Proof, a promise kept (bukti, buktiin) | `Bukti` {text, at, text2, text2At} | 2.5-5 s, 0-1; spoken |

Shapes: `api apiKecil apiBesar hati tetes naik orang bintang buku centang rumah garis` (one stroke each; any two can
blend). `tremble: true` makes a shape shiver (fear, cold).

## Beat recipe (25-40 s)
GORES on the first image (hati → api) → GARIS PAGE on the change (small, scared, big, doused) → CORET on the wrong
answer → BUKTI on the right one → GORES on the way forward (naik).

## Never
Emoji or clip-art icons (only the one line) · more than one line on screen at a time · religious symbols · bright
colours other than the three line colours.

```json style-config
{
  "id": "gores",
  "fit": "crop",
  "colors": {
    "bg": "#0B0B0C",
    "paper": "#0B0B0C",
    "ink": "#F4F1EA",
    "muted": "#8E8A82",
    "soft": "#1A1A1C",
    "line": "#F4F1EA",
    "accent": "#FF8A3D",
    "accent2": "#7CC4FF",
    "danger": "#FF8A3D",
    "tag": "#0B0B0C",
    "tagEdge": "#F4F1EA",
    "board": "#0B0B0C",
    "grid": "rgba(244,241,234,0.04)",
    "glow1": "rgba(255,138,61,0.12)",
    "glow2": "rgba(124,196,255,0.10)",
    "page": "#0B0B0C",
    "pageInk": "#F4F1EA",
    "dark": "#0B0B0C",
    "darkInk": "#F4F1EA",
    "key": "#FF8A3D",
    "key2": "#7CC4FF",
    "box": "#0B0B0C",
    "boxInk": "#F4F1EA",
    "pageKey": "#FF8A3D",
    "crimson": "#FF8A3D",
    "neon": "#FF8A3D",
    "label": "#0B0B0C"
  },
  "fonts": {
    "head": "InstrumentSerif",
    "body": "InterTight",
    "bodyWeight": 700,
    "ui": "InterTight",
    "display": "InstrumentSerif",
    "displayWeight": 400,
    "serif": "InstrumentSerif",
    "serifWeight": 400,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "GeistMono",
    "tagWeight": 500,
    "headWeight": 400
  },
  "captions": {
    "variant": "gores",
    "size": 64,
    "hookSize": 68,
    "small": 40,
    "plain": 48,
    "weight": 700,
    "radius": 0,
    "maxWords": 5,
    "maxChars": 28,
    "hookMaxWords": 4,
    "hookMaxChars": 22,
    "maxPageDur": 2.4,
    "text": "#F4F1EA",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#FF8A3D"
  },
  "grade": {
    "sat": 0.78,
    "con": 1.06,
    "bri": 0.9,
    "warm": 0.02,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.03,
    "punchDur": 0.7,
    "relaxDur": 1.4,
    "breathe": 0.012,
    "drift": 0,
    "push": 0.025,
    "smooth": true,
    "ease": "sine",
    "pushEase": "sine"
  },
  "wipe": {
    "band": 120,
    "skew": 0
  },
  "sound": {
    "bed": "garis",
    "music_db": -19,
    "sfx_db": -10,
    "punch_sfx": "morph",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "gores",
      "gain_db": -22,
      "min_gap": 2.5,
      "dur": 0.25
    },
    "start_sfx": [
      {
        "t": 0.05,
        "kind": "gores",
        "gain_db": -15,
        "dur": 0.5
      }
    ]
  },
  "cuts": {
    "fx": [],
    "minGap": 5.0,
    "dur": 0.22,
    "pre": 0.1
  },
  "rhythm": {
    "maxStatic": 3.8,
    "maxGraphicsPerMin": 14,
    "maxSfxPerSec": 1.4,
    "maxWipes": 1
  },
  "endcard": {
    "variant": "title"
  },
  "textFx": "rise",
  "colour_overlays": [],
  "overlay_layers": {
    "CaseTag": "above",
    "Stamp": "above",
    "BoardPage": "top",
    "FilePage": "top",
    "GarisPage": "top",
    "Gores": "above",
    "Coret": "above",
    "Bukti": "above"
  },
  "hide_captions": [
    "GarisPage",
    "Coret",
    "Bukti"
  ],
  "lint": {
    "items": [
      "GarisPage"
    ],
    "silent": [],
    "takeover": {
      "GarisPage": {}
    }
  },
  "overlay_sfx": {
    "CaseTag": [
      {
        "at": "start",
        "kind": "paper",
        "gain_db": -10
      },
      {
        "at": "titleAt",
        "kind": "typekey",
        "gain_db": -14
      },
      {
        "at": "stampAt",
        "kind": "stamp",
        "gain_db": -7
      }
    ],
    "Stamp": [
      {
        "at": "at",
        "kind": "stamp",
        "gain_db": -5
      }
    ],
    "BoardPage": [
      {
        "at": "titleAt",
        "kind": "scribble",
        "gain_db": -15,
        "dur": 0.5
      },
      {
        "each": "items",
        "at": "at",
        "kind": "pin",
        "gain_db": -8
      },
      {
        "each": "items",
        "at": "at",
        "kind": "string",
        "gain_db": -12,
        "offset": 0.12,
        "dur": 0.38
      }
    ],
    "FilePage": [
      {
        "at": "titleAt",
        "kind": "typekey",
        "gain_db": -12
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "typekey",
        "gain_db": -12
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "typekey",
        "gain_db": -15,
        "offset": 0.11,
        "pitch": 1.08
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "typekey",
        "gain_db": -15,
        "offset": 0.2,
        "pitch": 0.94
      },
      {
        "at": "circleAt",
        "kind": "scribble",
        "gain_db": -11,
        "dur": 0.42
      },
      {
        "at": "stampAt",
        "kind": "stamp",
        "gain_db": -6
      }
    ],
    "GarisPage": [
      {
        "at": "start",
        "kind": "gores",
        "gain_db": -13,
        "dur": 0.7,
        "offset": 0.05
      },
      {
        "each": "items",
        "at": "at",
        "kind": "morph",
        "gain_db": -13
      }
    ],
    "Gores": [
      {
        "at": "at",
        "kind": "gores",
        "gain_db": -12,
        "dur": 0.7
      },
      {
        "at": "shape2At",
        "kind": "morph",
        "gain_db": -12
      }
    ],
    "Coret": [
      {
        "at": "at",
        "kind": "scribble",
        "gain_db": -16,
        "dur": 0.5
      },
      {
        "at": "strikeAt",
        "kind": "gores",
        "gain_db": -9,
        "dur": 0.4
      }
    ],
    "Bukti": [
      {
        "at": "start",
        "kind": "gores",
        "gain_db": -14,
        "dur": 0.7
      },
      {
        "at": "at",
        "kind": "gores",
        "gain_db": -9,
        "dur": 0.35
      },
      {
        "at": "at",
        "kind": "confirm",
        "gain_db": -18,
        "offset": 0.3
      }
    ]
  },
  "finish": {
    "grain": 0.04,
    "vignette": 0.0
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "scan",
    "shot": "cut",
    "flash": "#0B0B0C"
  }
}
```
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠