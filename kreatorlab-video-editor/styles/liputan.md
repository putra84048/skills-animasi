# Style: LIPUTAN · `liputan`

> The talk cut like a short documentary. Letterbox bars and a cool, slightly flat grade over the picture, plain
> documentary subtitles on a dark band, and the story shown the way a reporter would: a chapter title, a location tag,
> the route home drawn on a night map with the rain coming in and a red light at the end, two bars that compare, a
> timeline of what others reached, a calendar running out. A felt-piano underscore, projector and shutter sounds.
> The dark map and the data pages are our PETA look.

**Use for** "bayangin ..." stories about ordinary people, a day in someone's life, the quarter-life crisis, money
pressure, social comparison, any story told as a scene with places and time.
**Not for** jokes and rants (→ TEMPEL), childhood memories (→ BIDIK), faith (→ SURAU), numbers-first business talk (→ GULIR).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Barlow Condensed (subtitles 600, labels 800, caps) · Bebas Neue (chapter titles, page titles, stamps).
- **Colour**: night navy `#0E1726`, map blocks `#14213A`, roads `#22334F`/`#2E4568`, white `#F4F6F8`, doc yellow
  `#FFD23F` for key words and the route, red `#E5484D` for the stop light, the miss and the stamp. Footage graded a
  little cooler and flatter, letterbox bars top and bottom.
- **Motion**: calm and exact: titles rise from behind a rule, tags type in, bars slide, the map route draws on the
  spoken times. Nothing bounces.
- **Cuts**: full pages slip in like a film frame through the gate (`pod.cut` `slip`).

## Captions - `liputan`
Documentary subtitles: Barlow Condensed 600 on a translucent dark band, two lines at most, each word fading in on its
beat. Emphasised words (`emphasize`) in doc yellow: 2-5 per 30 s.

## Elements (pack `src/styles/liputan.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The opening of the scene (bayangin, anak muda, seorang ibu) | `Judul` {kicker, kickerAt, title, at} | 1.5-3 s, 0-1; kicker + title spoken |
| Arriving somewhere (kosan, kantor, rumah, stasiun) | `Lokasi` {text, at} | 1.5-3 s, 0-2; the place, spoken |
| What they see vs what they have | `Banding` {items [{text, at}, {text, at}]} | 2.5-4.5 s, 0-1; both spoken, 1-4 words each |
| Time and money running out (bulan ini, bulan depan, tanggal tua) | `Kalender` {items [{text, at}], stamp, stampAt} | 3-6 s, 0-1; months spoken, `stamp` one spoken word |
| A journey (pulang kerja, naik motor, hujan, lampu merah) | `RutePage` {kicker, kickerAt, stops [{text, at}], rainAt} | 4-8 s, 0-1; 2-3 spoken stops, kicker spoken; `rainAt` when rain is said |
| What others reached and you did not | `LinimasaPage` {title, titleAt, items [{text, at, miss}]} | 4-8 s, 0-1; 2-5 spoken items, the last `miss` |

## Beat recipe (25-40 s)
JUDUL on "bayangin ..." → RUTE PAGE on the trip home → BANDING on what they see → LOKASI on arriving →
LINIMASA PAGE on what friends have → KALENDER on the money running out.

## Never
Real map data, street names or brand logos (the map is invented) · times, dates or amounts nobody said · news
channel look-alikes · more than one map.

```json style-config
{
  "id": "liputan",
  "fit": "crop",
  "colors": {
    "bg": "#0E1726",
    "paper": "#F4F6F8",
    "ink": "#0E1726",
    "muted": "#9AA6B8",
    "soft": "#14213A",
    "line": "#F4F6F8",
    "accent": "#FFD23F",
    "accent2": "#E5484D",
    "danger": "#E5484D",
    "tag": "#FFD23F",
    "tagEdge": "#0E1726",
    "board": "#14213A",
    "grid": "rgba(255,255,255,0.035)",
    "glow1": "rgba(80,130,200,0.08)",
    "glow2": "rgba(0,0,0,0)",
    "page": "#0E1726",
    "pageInk": "#F4F6F8",
    "dark": "#07090D",
    "darkInk": "#F4F6F8",
    "key": "#FFD23F",
    "key2": "#FFD23F",
    "box": "#07090D",
    "boxInk": "#F4F6F8",
    "pageKey": "#FFD23F",
    "crimson": "#E5484D",
    "neon": "#FFD23F",
    "label": "#FFD23F"
  },
  "fonts": {
    "head": "BebasNeue",
    "body": "BarlowCondensed",
    "bodyWeight": 600,
    "ui": "BarlowCondensed",
    "display": "BebasNeue",
    "displayWeight": 400,
    "serif": "BarlowCondensed",
    "serifWeight": 600,
    "accent": "BebasNeue",
    "mono": "BarlowCondensed",
    "tag": "BarlowCondensed",
    "tagWeight": 800,
    "headWeight": 400
  },
  "captions": {
    "variant": "liputan",
    "size": 68,
    "hookSize": 72,
    "small": 40,
    "plain": 48,
    "weight": 600,
    "radius": 0,
    "maxWords": 7,
    "maxChars": 34,
    "hookMaxWords": 5,
    "hookMaxChars": 26,
    "maxPageDur": 2.8,
    "text": "#F4F6F8",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#FFD23F"
  },
  "grade": {
    "sat": 0.88,
    "con": 1.05,
    "bri": 0.98,
    "warm": -0.04,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.03,
    "punchDur": 0.6,
    "relaxDur": 1.4,
    "breathe": 0.006,
    "drift": 0,
    "push": 0.03,
    "smooth": true,
    "ease": "sine",
    "pushEase": "sine"
  },
  "wipe": {
    "band": 120,
    "skew": 0
  },
  "sound": {
    "bed": "docu",
    "music_db": -20,
    "sfx_db": -10,
    "punch_sfx": null,
    "emph_pop": false,
    "emph_sfx": {
      "kind": "tick",
      "gain_db": -24,
      "min_gap": 2.5
    },
    "start_sfx": [
      {
        "t": 0.02,
        "kind": "projector",
        "gain_db": -18,
        "dur": 0.8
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
    "Judul": "above",
    "Lokasi": "above",
    "Banding": "above",
    "Kalender": "above",
    "RutePage": "top",
    "LinimasaPage": "top"
  },
  "hide_captions": [
    "LinimasaPage",
    "Kalender"
  ],
  "lint": {
    "items": [
      "Banding",
      "Kalender",
      "RutePage",
      "LinimasaPage"
    ],
    "silent": [],
    "takeover": {
      "RutePage": {},
      "LinimasaPage": {}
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
    "Judul": [
      {
        "at": "kickerAt",
        "kind": "typekey",
        "gain_db": -18
      },
      {
        "at": "at",
        "kind": "whoosh",
        "gain_db": -14,
        "dur": 0.4
      }
    ],
    "Lokasi": [
      {
        "at": "start",
        "kind": "pin",
        "gain_db": -10
      },
      {
        "at": "at",
        "kind": "typekey",
        "gain_db": -16
      }
    ],
    "Banding": [
      {
        "each": "items",
        "at": "at",
        "kind": "swish",
        "gain_db": -11,
        "dur": 0.25
      }
    ],
    "Kalender": [
      {
        "at": "start",
        "kind": "page",
        "gain_db": -12,
        "dur": 0.35
      },
      {
        "each": "items",
        "at": "at",
        "kind": "flap",
        "gain_db": -11,
        "dur": 0.35
      },
      {
        "at": "stampAt",
        "kind": "stamp",
        "gain_db": -6
      }
    ],
    "RutePage": [
      {
        "each": "stops",
        "at": "at",
        "kind": "notify",
        "gain_db": -16,
        "pitch": 0.9
      },
      {
        "at": "rainAt",
        "kind": "rain",
        "gain_db": -14,
        "dur": 3.0
      }
    ],
    "LinimasaPage": [
      {
        "at": "titleAt",
        "kind": "whoosh",
        "gain_db": -15,
        "dur": 0.4
      },
      {
        "each": "items",
        "at": "at",
        "kind": "tick",
        "gain_db": -12
      }
    ]
  },
  "finish": {
    "grain": 0.05,
    "vignette": 0.2
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "slip",
    "shot": "cut",
    "flash": "#F4F6F8"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠