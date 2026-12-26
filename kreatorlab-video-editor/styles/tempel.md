# Style: TEMPEL · `tempel`

> The talk as a cut-and-paste zine. The picture is a photo pasted on kraft paper (a torn kraft frame, tape over the
> corners, paper grain), captions are torn strips of white paper, key words are cut out of coloured paper, and the
> things the speaker throws at you are made by hand: ransom letters slapped on one by one, rubber stamps, a strip of
> paper torn in two, a marker spiral, stickers, a newspaper story cut out with scissors. Everything paper moves like
> stop motion (12 drawings a second, a slight boil). A bedroom DIY bed with a strummed guitar, paper sounds.
> The scrapbook paper and the newspaper clipping are our KLIPING look.

**Use for** rants and hot takes, social media and gossip, envy, "kalian tuh ...", pop culture commentary, opinion
pieces, anything sharp and a little angry or funny.
**Not for** calm reflection (→ SURAU, BIDIK), numbers and business (→ GULIR, BERKAS), formal brands.
**Recommended settings** editing_intensity high · sound_effects high · visual_overlays moderate.

## Look
- **Type**: DM Serif Display (caption strips, newspaper headlines) · Abril Fatface, Bungee, Bebas Neue, Barlow
  Condensed (ransom letters, each letter a different page) · Bungee (stamps, stickers) · Caveat Brush (marker).
- **Colour**: kraft `#C49A6C`, paper `#F5F0E4`, newsprint `#E6E0CF`, ink `#1B1A17`; scraps in red `#D8342C`, yellow
  `#F2C230`, blue `#2F5FAE`, pink `#EE8FB0`. The footage a little flatter and warmer, like a print.
- **Motion**: stop motion: paper moves in 12 fps steps and lands with a two-step slap; a slow boil keeps it alive.
- **Cuts**: full pages come in as a torn sheet sliding up (`pod.cut` `tear`).

## Captions - `tempel`
Each line a torn white paper strip at a small tilt, DM Serif Display in ink; words not said yet are faint. Emphasised
words (`emphasize`) are cut out of coloured paper in Abril Fatface and pop as they are said: 3-6 per 30 s.

## Elements (pack `src/styles/tempel.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The punch word of the opening (sukses, viral, kaya) | `Guntingan` {word, at, lead, leadAt} | 1.5-3 s, 0-2; one spoken word, `lead` a spoken lead-in |
| A label slapped on a feeling or a person (dendam, iri) | `Cap` {items [{text, at}]} | 2-3.5 s, 0-1; 1-3 spoken words |
| Something broken or given up (mimpi, janji) | `Sobek` {text, tearAt, after, afterAt} | 3-5 s, 0-1; `text` spoken, torn on the word that breaks it; `after` spoken |
| Going round and round, getting worse | `Pusaran` {text, at} | 1.8-3 s, 0-1; 1-3 spoken words |
| A word said again and again (ngetik ngetik ngetik) | `Stiker` {text, items [{at}]} | 1-2.5 s, 0-1; one sticker per repetition, on each word |
| News, gossip, something people read about | `Kliping` {title, cutAt, notes [{text, at}]} | 3-6 s, 0-1; title 2-4 spoken words, 0-2 spoken notes |
| The turn: the rant at its loudest | `TempelPage` {title, titleAt, notes [{text, at}]} | 4-7 s, 0-1; ransom title spoken, 1-3 spoken notes |

## Beat recipe (25-40 s)
GUNTINGAN on the opening punch → CAP on the feeling → TEMPEL PAGE on the rant (marah-marah, di Twitter...) →
SOBEK on the broken dream → PUSARAN on "makin ke dalam" → STIKER on the repeated word → KLIPING on the gossip.

## Never
Real newspaper or magazine names and logos on the clippings · real people's photos cut out · readable fake body
text (the columns are grey bars) · more than one ransom title on screen · smooth tweens on paper (it steps).

```json style-config
{
  "id": "tempel",
  "fit": "crop",
  "colors": {
    "bg": "#1B1A17",
    "paper": "#F5F0E4",
    "ink": "#1B1A17",
    "muted": "#A39C8F",
    "soft": "#C49A6C",
    "line": "#1B1A17",
    "accent": "#D8342C",
    "accent2": "#F2C230",
    "danger": "#D8342C",
    "tag": "#F2C230",
    "tagEdge": "#1B1A17",
    "board": "#C49A6C",
    "grid": "rgba(0,0,0,0.06)",
    "glow1": "rgba(255,200,140,0.06)",
    "glow2": "rgba(0,0,0,0)",
    "page": "#C49A6C",
    "pageInk": "#1B1A17",
    "dark": "#1B1A17",
    "darkInk": "#F5F0E4",
    "key": "#D8342C",
    "key2": "#F2C230",
    "box": "#F5F0E4",
    "boxInk": "#1B1A17",
    "pageKey": "#D8342C",
    "crimson": "#D8342C",
    "neon": "#F2C230",
    "label": "#F2C230"
  },
  "fonts": {
    "head": "AbrilFatface",
    "body": "DMSerifDisplay",
    "bodyWeight": 400,
    "ui": "BebasNeue",
    "display": "AbrilFatface",
    "displayWeight": 400,
    "serif": "DMSerifDisplay",
    "serifWeight": 400,
    "accent": "CaveatBrush",
    "mono": "BebasNeue",
    "tag": "Bungee",
    "tagWeight": 400,
    "headWeight": 400
  },
  "captions": {
    "variant": "tempel",
    "size": 80,
    "hookSize": 84,
    "small": 40,
    "plain": 48,
    "weight": 400,
    "radius": 0,
    "maxWords": 5,
    "maxChars": 26,
    "hookMaxWords": 4,
    "hookMaxChars": 20,
    "maxPageDur": 2.4,
    "text": "#1B1A17",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#D8342C"
  },
  "grade": {
    "sat": 0.96,
    "con": 1.04,
    "bri": 1.0,
    "warm": 0.05,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.07,
    "punchDur": 0.34,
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
    "bed": "zine",
    "music_db": -20,
    "sfx_db": -8,
    "punch_sfx": "paper",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "paper",
      "gain_db": -16,
      "min_gap": 1.2
    },
    "start_sfx": [
      {
        "t": 0.02,
        "kind": "tape",
        "gain_db": -12,
        "dur": 0.3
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
    "Guntingan": "above",
    "Cap": "above",
    "Sobek": "above",
    "Pusaran": "below",
    "Stiker": "above",
    "Kliping": "above",
    "TempelPage": "top"
  },
  "hide_captions": [
    "TempelPage",
    "Cap",
    "Kliping",
    "Pusaran"
  ],
  "lint": {
    "items": [
      "Cap",
      "Stiker",
      "Kliping",
      "TempelPage"
    ],
    "silent": [],
    "takeover": {
      "TempelPage": {}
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
    "Guntingan": [
      {
        "at": "leadAt",
        "kind": "scribble",
        "gain_db": -15,
        "dur": 0.4
      },
      {
        "at": "at",
        "kind": "snip",
        "gain_db": -10
      },
      {
        "at": "at",
        "kind": "paper",
        "gain_db": -9,
        "offset": 0.12
      },
      {
        "at": "at",
        "kind": "paper",
        "gain_db": -11,
        "offset": 0.3,
        "pitch": 1.15
      }
    ],
    "Cap": [
      {
        "at": "start",
        "kind": "page",
        "gain_db": -13,
        "dur": 0.35
      },
      {
        "each": "items",
        "at": "at",
        "kind": "stamp",
        "gain_db": -5
      }
    ],
    "Sobek": [
      {
        "at": "start",
        "kind": "tape",
        "gain_db": -11,
        "dur": 0.3
      },
      {
        "at": "tearAt",
        "kind": "rip",
        "gain_db": -5,
        "dur": 0.4
      },
      {
        "at": "afterAt",
        "kind": "scribble",
        "gain_db": -12,
        "dur": 0.5
      }
    ],
    "Pusaran": [
      {
        "at": "start",
        "kind": "scribble",
        "gain_db": -11,
        "dur": 0.6
      },
      {
        "at": "at",
        "kind": "whoosh",
        "gain_db": -15,
        "dur": 0.8
      }
    ],
    "Stiker": [
      {
        "each": "items",
        "at": "at",
        "kind": "slap",
        "gain_db": -9
      }
    ],
    "Kliping": [
      {
        "at": "start",
        "kind": "page",
        "gain_db": -12,
        "dur": 0.35
      },
      {
        "at": "start",
        "kind": "snip",
        "gain_db": -9,
        "offset": 0.3
      },
      {
        "at": "start",
        "kind": "snip",
        "gain_db": -10,
        "offset": 0.65
      },
      {
        "at": "cutAt",
        "kind": "tape",
        "gain_db": -9,
        "dur": 0.3
      },
      {
        "each": "notes",
        "at": "at",
        "kind": "scribble",
        "gain_db": -13,
        "dur": 0.45
      }
    ],
    "TempelPage": [
      {
        "at": "titleAt",
        "kind": "paper",
        "gain_db": -9
      },
      {
        "at": "titleAt",
        "kind": "paper",
        "gain_db": -10,
        "offset": 0.25,
        "pitch": 1.2
      },
      {
        "each": "notes",
        "at": "at",
        "kind": "tape",
        "gain_db": -10,
        "dur": 0.25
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
    "cut": "tear",
    "shot": "cut",
    "flash": "#FFF4E0"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠