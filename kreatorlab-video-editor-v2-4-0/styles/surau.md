# Style: SURAU · `surau`

> A quiet Nusantara-Islamic evening round the speaker: emerald, ivory and brass, eight-point star lattices, brass
> lanterns and pointed arches. Captions are ivory words that brighten as they are said, a key word set in glowing brass
> capitals; a pointed arch closes in round the speaker for the line that matters, a lantern drops in on its chain with
> a phrase on its plaque, a brass arc carries a sun into a crescent ("dari pagi sampai malam"), and full pages open an
> illuminated manuscript leaf or a star window with lanterns. Bedug, rebana and kentongan; a slow oud bed in Hijaz colour.
> The warmth is our own HIKAYAT look moved into a mosque courtyard at dusk.

**Use for** nasihat and reminders (orang tua, sabar, syukur, ikhlas), Ramadan and Lebaran content, kajian clips,
reflections on family, time and death, gratitude, stories with a moral.
**Not for** hype, money tips, comedy, anything loud (→ MISI, GULIR), quiet grief with no faith frame (→ SAYUP).
**Recommended settings** editing_intensity low · sound_effects low · visual_overlays moderate.

## Look
- **Type**: Cormorant Garamond bold (captions, written lines) · Cinzel bold capitals (key words, titles, plaques).
- **Colour**: the footage warm with a soft emerald vignette and a lantern glow from above, slow dust in the light.
  Emerald `#13573F` / night `#06221A`, ivory `#F6EEDC`, brass `#C9A45C`.
- **Motion**: slow and settled: things ease in and rest; lanterns swing and settle; lines are written in from the left.
  No shake, no bounce, no flashes.
- **Cuts**: full pages open through a pointed arch rising from the bottom (`pod.cut` `arch`).
- **Never drawn**: Arabic or Quranic text, mosque logos, any real organisation's marks. Ornament is geometry and light.

## Captions - `surau`
Ivory Cormorant words, dim until said, then they brighten and settle; a brass rule with a star draws out above each
page. Emphasised words (`emphasize`) are set in brass Cinzel capitals that glow: 3-6 per 30 s, the words the advice
turns on (ikhlas, orang tua, waktu).

## Elements (pack `src/styles/surau.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| Who or what the advice is about (orang tua lu, ibu, waktu) | `Mihrab` {title, titleAt} | 2.5-4 s, 0-1, early; the title 1-4 spoken words |
| A small thing to remember, a quality (hal-hal kecil, sabar) | `Pelita` {text, textAt, side} | 2-3.5 s, 0-2; the plaque 1-3 spoken words |
| A day, a span of time (dari pagi sampai malam, siang malam) | `Waktu` {at, toAt, from, to} | 2-4 s, 0-1; from / to the spoken words |
| What someone did, step by step, a list of sacrifices | `KitabPage` {title, titleAt, lines [{text, at}]} | 3.5-6 s, 0-1; 2-4 lines each on its words |
| The closing advice, the one thing to do | `BintangPage` {title, titleAt, sub, subAt} | 3-5 s, 0-1, last; the title the spoken advice |

## Beat recipe (30-45 s)
HOOK talking → MIHRAB on who it is about → KITAB of what they did → talking (a PELITA on the small thing, WAKTU on
"pagi sampai malam") → BINTANG on the advice → close on the speaker.

## Never
Arabic or Quranic text drawn as decoration · religious rulings put in the speaker's mouth (every word on screen is
spoken) · real mosque or organisation logos · more than 2 full pages in 30 s · two full pages in a row · loud drums or
fast cuts.

```json style-config
{
  "id": "surau",
  "fit": "crop",
  "colors": {
    "bg": "#06221A",
    "paper": "#F6EEDC",
    "ink": "#2B1F12",
    "muted": "#9FB8AA",
    "soft": "#0B3A2C",
    "line": "#C9A45C",
    "accent": "#C9A45C",
    "accent2": "#13573F",
    "danger": "#B3261E",
    "tag": "#C9A45C",
    "tagEdge": "#06221A",
    "board": "#13573F",
    "grid": "rgba(201,164,92,0.06)",
    "glow1": "rgba(255,197,110,0.12)",
    "glow2": "rgba(19,87,63,0.10)",
    "page": "#F6EEDC",
    "pageInk": "#2B1F12",
    "dark": "#06221A",
    "darkInk": "#F6EEDC",
    "key": "#E2BE72",
    "key2": "#E2BE72",
    "box": "#0B3A2C",
    "boxInk": "#F6EEDC",
    "pageKey": "#8A672C",
    "crimson": "#8A672C",
    "neon": "#EBCD8A",
    "label": "#C9A45C"
  },
  "fonts": {
    "head": "Cinzel",
    "body": "Cormorant",
    "bodyWeight": 700,
    "ui": "Cormorant",
    "display": "Cinzel",
    "displayWeight": 700,
    "serif": "Cormorant",
    "serifWeight": 700,
    "accent": "Cinzel",
    "mono": "Cormorant",
    "tag": "Cinzel",
    "tagWeight": 700,
    "headWeight": 700
  },
  "captions": {
    "variant": "surau",
    "size": 76,
    "hookSize": 76,
    "small": 40,
    "plain": 48,
    "weight": 700,
    "radius": 0,
    "maxWords": 6,
    "maxChars": 28,
    "hookMaxWords": 5,
    "hookMaxChars": 24,
    "maxPageDur": 2.8,
    "text": "#F6EEDC",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#E2BE72"
  },
  "grade": {
    "sat": 0.92,
    "con": 1.05,
    "bri": 1.0,
    "warm": 0.07,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.03,
    "punchDur": 0.8,
    "relaxDur": 1.4,
    "breathe": 0.006,
    "drift": 0,
    "push": 0.02,
    "smooth": true,
    "ease": "sine",
    "pushEase": "sine"
  },
  "wipe": {
    "band": 120,
    "skew": 0
  },
  "sound": {
    "bed": "surau",
    "music_db": -20,
    "sfx_db": -9,
    "punch_sfx": "rebana",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "kentongan",
      "gain_db": -24,
      "min_gap": 2.0
    },
    "start_sfx": [
      {
        "t": 0.1,
        "kind": "bedug",
        "gain_db": -15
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
    "Mihrab": "below",
    "Pelita": "above",
    "Waktu": "above",
    "KitabPage": "top",
    "BintangPage": "top"
  },
  "hide_captions": [
    "KitabPage",
    "BintangPage"
  ],
  "lint": {
    "items": [
      "KitabPage"
    ],
    "silent": [],
    "takeover": {
      "KitabPage": {},
      "BintangPage": {}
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
    "Mihrab": [
      {
        "at": "start",
        "kind": "air",
        "gain_db": -14,
        "dur": 0.7
      },
      {
        "at": "titleAt",
        "kind": "bedug",
        "gain_db": -11
      }
    ],
    "Pelita": [
      {
        "at": "start",
        "kind": "chain",
        "gain_db": -12,
        "offset": 0.25,
        "dur": 0.5
      },
      {
        "at": "textAt",
        "kind": "shimmer",
        "gain_db": -18,
        "dur": 0.9
      }
    ],
    "Waktu": [
      {
        "at": "at",
        "kind": "kentongan",
        "gain_db": -11
      },
      {
        "at": "toAt",
        "kind": "bedug",
        "gain_db": -10
      }
    ],
    "KitabPage": [
      {
        "at": "titleAt",
        "kind": "page",
        "gain_db": -12,
        "dur": 0.42
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "scribble",
        "gain_db": -16,
        "dur": 0.6
      }
    ],
    "BintangPage": [
      {
        "at": "titleAt",
        "kind": "bedug",
        "gain_db": -9
      },
      {
        "at": "subAt",
        "kind": "shimmer",
        "gain_db": -17,
        "dur": 1.0
      }
    ]
  },
  "finish": {
    "grain": 0.03,
    "vignette": 0.22
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "arch",
    "shot": "cut",
    "flash": "#FFD9A0"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠