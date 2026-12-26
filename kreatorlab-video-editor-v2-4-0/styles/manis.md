# Style: MANIS · `manis`

> The talk as a soft pastel creator video. A pink and lilac glow at the edges of a brighter, softer picture, rounded
> captions with a pink highlight that follows the voice, and everything else made of candy: a checklist of hearts that
> fill as each small step is said, a speech bubble, an hourglass running out, soap bubbles that carry words up and
> pop, a phone where the speaker's own reminders drop in as notifications. Thick rounded line icons, all our own.
> A glockenspiel bedroom-pop bed, boops and twinkles. The rounded flat shapes come from our FLATLIFE look.

**Use for** gentle motivation, self-care, "mulai aja dari yang kecil", small habits and checklists, encouragement,
lifestyle and daily-life talk, creators with a soft, warm voice.
**Not for** anger, rants and gossip (→ TEMPEL), serious documentary scenes (→ LIPUTAN), faith (→ SURAU).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Fredoka (captions 600, titles 700) · Patrick Hand (small handwritten notes under list items).
- **Colour**: cream `#FFF6F0`, pink `#FF8FB8` / `#FFD3E3`, lilac `#B79CFF` / `#E6DCFF`, peach `#FFC6A8`, mint
  `#A8E6CF`, berry `#E0457B` for key words, plum `#3B2A40` for text and outlines. The footage a touch brighter and
  softer, pastel glow at the edges.
- **Motion**: soft springs that overshoot a little and settle; nothing snaps or shakes.
- **Cuts**: full pages open through a growing heart (`pod.cut` `heart`).

## Captions - `manis`
Fredoka 600 on a cream pill with a pink under-shadow; a pink highlight slides under the word being said. Emphasised
words (`emphasize`) turn berry with a small heart above: 2-5 per 30 s.

## Elements (pack `src/styles/manis.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| A list of small steps (satu buku, satu kerjaan ...) | `DaftarPage` {title, titleAt, items [{text, sub, icon, at}]} | 4-10 s, 0-1; 2-5 spoken items, `sub` the spoken rest of the line |
| A reassuring line (gak ada yang salah, pelan-pelan aja) | `Gelembung` {text, at, text2, text2At} | 1.8-3.5 s, 0-2; spoken |
| Time running out (waktu lo akan habis) | `Pasir` {text, at, text2, text2At} | 2.5-4 s, 0-1; spoken labels |
| A list of things to let go (kekurangan, ketakutan ...) | `Busa` {items [{text, at}]} | 3-6 s, 0-1; 2-5 spoken items, each pops after 2 s |
| The promise or the closing words | `HpPage` {notes [{text, at}]} | 3.5-7 s, 0-1, at the end; 1-3 spoken notes |

Icons for `DaftarPage` (picked from the text when not given): `buku kerja kalender teman hati bintang jam rumah`.

## Beat recipe (25-40 s)
DAFTAR PAGE on the small steps → GELEMBUNG on the reassurance → PASIR on time running out → BUSA on what to let go
→ HP PAGE on the promise.

## Never
Real app logos or a real phone's interface · emoji · more than one checklist · hard cuts or shakes (it stays soft).

```json style-config
{
  "id": "manis",
  "fit": "crop",
  "colors": {
    "bg": "#FFF6F0",
    "paper": "#FFF6F0",
    "ink": "#3B2A40",
    "muted": "#8C7590",
    "soft": "#FFD3E3",
    "line": "#3B2A40",
    "accent": "#FF8FB8",
    "accent2": "#B79CFF",
    "danger": "#E0457B",
    "tag": "#FFD3E3",
    "tagEdge": "#3B2A40",
    "board": "#FFF6F0",
    "grid": "rgba(59,42,64,0.05)",
    "glow1": "rgba(255,143,184,0.18)",
    "glow2": "rgba(183,156,255,0.14)",
    "page": "#FFF6F0",
    "pageInk": "#3B2A40",
    "dark": "#3B2A40",
    "darkInk": "#FFF6F0",
    "key": "#E0457B",
    "key2": "#B79CFF",
    "box": "#FFF6F0",
    "boxInk": "#3B2A40",
    "pageKey": "#E0457B",
    "crimson": "#E0457B",
    "neon": "#FF8FB8",
    "label": "#FFD3E3"
  },
  "fonts": {
    "head": "Fredoka",
    "body": "Fredoka",
    "bodyWeight": 600,
    "ui": "Fredoka",
    "display": "Fredoka",
    "displayWeight": 700,
    "serif": "Fredoka",
    "serifWeight": 600,
    "accent": "PatrickHand",
    "mono": "Fredoka",
    "tag": "Fredoka",
    "tagWeight": 600,
    "headWeight": 700
  },
  "captions": {
    "variant": "manis",
    "size": 68,
    "hookSize": 72,
    "small": 40,
    "plain": 48,
    "weight": 600,
    "radius": 0,
    "maxWords": 5,
    "maxChars": 26,
    "hookMaxWords": 4,
    "hookMaxChars": 20,
    "maxPageDur": 2.4,
    "text": "#3B2A40",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#E0457B"
  },
  "grade": {
    "sat": 1.05,
    "con": 0.96,
    "bri": 1.05,
    "warm": 0.04,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.04,
    "punchDur": 0.6,
    "relaxDur": 1.4,
    "breathe": 0.01,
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
    "bed": "candy",
    "music_db": -20,
    "sfx_db": -10,
    "punch_sfx": "boop",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "boop",
      "gain_db": -20,
      "min_gap": 2.0
    },
    "start_sfx": [
      {
        "t": 0.05,
        "kind": "twinkle",
        "gain_db": -16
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
    "DaftarPage": "top",
    "Gelembung": "above",
    "Pasir": "above",
    "Busa": "above",
    "HpPage": "top"
  },
  "hide_captions": [
    "DaftarPage",
    "Gelembung",
    "Pasir",
    "HpPage"
  ],
  "lint": {
    "items": [
      "DaftarPage",
      "Busa",
      "HpPage"
    ],
    "silent": [],
    "takeover": {
      "DaftarPage": {},
      "HpPage": {}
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
    "DaftarPage": [
      {
        "at": "titleAt",
        "kind": "boop",
        "gain_db": -12,
        "pitch": 1.1
      },
      {
        "each": "items",
        "at": "at",
        "kind": "swish",
        "gain_db": -16,
        "dur": 0.2
      },
      {
        "each": "items",
        "at": "at",
        "kind": "twinkle",
        "gain_db": -13,
        "offset": 0.28
      }
    ],
    "Gelembung": [
      {
        "at": "at",
        "kind": "bubble",
        "gain_db": -9
      },
      {
        "at": "text2At",
        "kind": "boop",
        "gain_db": -13,
        "pitch": 1.2
      }
    ],
    "Pasir": [
      {
        "at": "start",
        "kind": "boop",
        "gain_db": -12,
        "pitch": 0.8
      },
      {
        "at": "start",
        "kind": "clock",
        "gain_db": -20,
        "dur": 2.0,
        "offset": 0.2
      },
      {
        "at": "text2At",
        "kind": "boop",
        "gain_db": -13,
        "pitch": 1.1
      }
    ],
    "Busa": [
      {
        "each": "items",
        "at": "at",
        "kind": "bubble",
        "gain_db": -12
      },
      {
        "each": "items",
        "at": "at",
        "kind": "pop",
        "gain_db": -12,
        "offset": 2.0,
        "pitch": 1.3
      }
    ],
    "HpPage": [
      {
        "each": "notes",
        "at": "at",
        "kind": "notify",
        "gain_db": -9,
        "pitch": 1.2
      }
    ]
  },
  "finish": {
    "grain": 0.0,
    "vignette": 0.0
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "heart",
    "shot": "cut",
    "flash": "#FFF6F0"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠