# Style: GULIR · `gulir`

> A black-and-white feed: the talking head in hard monochrome under frosted glass panels, every word typed in a mono
> face with a block cursor, the key words inverted to white blocks. The opening line warps in as a block of capitals
> fitted to one width; numbers roll on an odometer; a slot reel spins and lands on each word of a list; a question
> becomes a dialog where a pointer hesitates between the answers before it clicks. A thin scroll bar runs down the right
> edge. Clean minimal groove, reel ratchets and clicks. The typing is our TERMINAL look (Kreatorlab Motion Graphics).

**Use for** "yapping" talking heads, hot takes, self-improvement and productivity, challenges to the viewer
("lu bilang mau berubah, tapi ..."), lists of qualities, numbers said out loud, podcasts cut for Reels.
**Not for** warm or sad stories (→ SURAU, SAYUP), products and food (colour matters), anything that needs colour.
**Recommended settings** editing_intensity high · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: JetBrains Mono only: 700-800 for captions, blocks and reels, 600 for prompts. Lower case for typed text,
  capitals for the hook, reels and buttons.
- **Colour**: black and white only (grade `sat` 0, high contrast), white glass panels with a soft blur under them,
  inverted white blocks for key words. No accent colour.
- **Motion**: typing at the speed of the words, a hard block cursor, reels that spin and land with a small overshoot,
  the hook stretched and blurred into place. Nothing floats.
- **Cuts**: full pages are flicked up from the bottom like a feed and flicked away to the top (`pod.cut` `scroll`).

## Captions - `gulir`
A glass panel on the caption line, a grey `›` prompt, the words typed letter by letter as they are said with the
cursor at the end. Emphasised words (`emphasize`) are inverted (a white block wipes in behind black letters): 4-8 per
30 s, the words the take turns on.

## Elements (pack `src/styles/gulir.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The opening line, a hard statement | `Hook` {lines [{text, at}], y} | 1.5-3 s, 0-1, first; 2-4 short lines, each on its words |
| A number said out loud (seribu kali, 10 tahun, 3 juta) | `Counter` {from, to, at, toAt, label} | 1.5-3 s; `to` the spoken number, label the spoken unit |
| A list said on one pattern (lebih pintar, lebih cerdas, lebih keras) | `Roller` {lead, leadAt, items [{text, at}]} | 3-7 s, 0-1; the lead the repeated words, 2-6 items on their words |
| A short instruction, a step | `Prompt` {text, at} | 2-3.5 s; one spoken line, top of frame |
| A question put to the viewer (ada gak?, mau atau nggak?) | `Ask` {text, at, choices [{text, at}], pick, pickAt} | 2.5-4.5 s, 0-1; 2-3 spoken choices |
| A run of short lines that build (lu mau ..., lu mau ..., tapi ...) | `FeedPage` {lines [{text, at, key}]} | 3-5 s, 0-1; 2-4 lines, `key` on the last |

## Beat recipe (25-40 s)
HOOK → talking with a COUNTER on the number → ROLLER on the list → PROMPT on the step → FEED of the challenge → ASK
→ close on the speaker.

## Never
Colour (it breaks the look) · emoji or platform logos · typed words that were not said · more than one Hook · two
reels in a row · captions under a Hook / Roller / Ask (they already show the words).

```json style-config
{
  "id": "gulir",
  "fit": "crop",
  "colors": {
    "bg": "#0A0A0A",
    "paper": "#F4F4F1",
    "ink": "#111111",
    "muted": "#8C8C8C",
    "soft": "#1A1A1A",
    "line": "#5A5A5A",
    "accent": "#F4F4F1",
    "accent2": "#8C8C8C",
    "danger": "#F4F4F1",
    "tag": "#F4F4F1",
    "tagEdge": "#0A0A0A",
    "board": "#1A1A1A",
    "grid": "rgba(255,255,255,0.05)",
    "glow1": "rgba(255,255,255,0.06)",
    "glow2": "rgba(255,255,255,0.03)",
    "page": "#0A0A0A",
    "pageInk": "#F4F4F1",
    "dark": "#0A0A0A",
    "darkInk": "#F4F4F1",
    "key": "#F4F4F1",
    "key2": "#F4F4F1",
    "box": "#1A1A1A",
    "boxInk": "#F4F4F1",
    "pageKey": "#F4F4F1",
    "crimson": "#F4F4F1",
    "neon": "#F4F4F1",
    "label": "#F4F4F1"
  },
  "fonts": {
    "head": "JetBrainsMono",
    "body": "JetBrainsMono",
    "bodyWeight": 700,
    "ui": "JetBrainsMono",
    "display": "JetBrainsMono",
    "displayWeight": 800,
    "serif": "JetBrainsMono",
    "serifWeight": 700,
    "accent": "JetBrainsMono",
    "mono": "JetBrainsMono",
    "tag": "JetBrainsMono",
    "tagWeight": 700,
    "headWeight": 800
  },
  "captions": {
    "variant": "gulir",
    "size": 60,
    "hookSize": 60,
    "small": 40,
    "plain": 48,
    "weight": 700,
    "radius": 0,
    "maxWords": 5,
    "maxChars": 26,
    "hookMaxWords": 4,
    "hookMaxChars": 22,
    "maxPageDur": 2.2,
    "text": "#F4F4F1",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#F4F4F1"
  },
  "grade": {
    "sat": 0.0,
    "con": 1.2,
    "bri": 1.02,
    "warm": 0,
    "rawSat": 0.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.06,
    "punchDur": 0.45,
    "relaxDur": 1.4,
    "breathe": 0.004,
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
    "bed": "scroll",
    "music_db": -21,
    "sfx_db": -8,
    "punch_sfx": "tap",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "click",
      "gain_db": -18,
      "min_gap": 1.2
    },
    "start_sfx": [
      {
        "t": 0.05,
        "kind": "tap",
        "gain_db": -12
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
    "Hook": "above",
    "Counter": "above",
    "Roller": "above",
    "Prompt": "above",
    "Ask": "above",
    "FeedPage": "top"
  },
  "hide_captions": [
    "Hook",
    "Roller",
    "Ask",
    "FeedPage"
  ],
  "lint": {
    "items": [
      "FeedPage",
      "Roller"
    ],
    "silent": [],
    "takeover": {
      "FeedPage": {}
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
    "Hook": [
      {
        "each": "lines",
        "at": "at",
        "kind": "swish",
        "gain_db": -10,
        "dur": 0.22
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "sub",
        "gain_db": -16
      }
    ],
    "Counter": [
      {
        "at": "at",
        "kind": "ratchet",
        "gain_db": -11,
        "dur": 0.9
      },
      {
        "at": "toAt",
        "kind": "lock",
        "gain_db": -8
      }
    ],
    "Roller": [
      {
        "at": "leadAt",
        "kind": "typekey",
        "gain_db": -16
      },
      {
        "each": "items",
        "at": "at",
        "kind": "ratchet",
        "gain_db": -13,
        "offset": -0.32,
        "dur": 0.32
      },
      {
        "each": "items",
        "at": "at",
        "kind": "lock",
        "gain_db": -9
      }
    ],
    "Prompt": [
      {
        "at": "at",
        "kind": "typekey",
        "gain_db": -14
      },
      {
        "at": "at",
        "kind": "typekey",
        "gain_db": -16,
        "offset": 0.12,
        "pitch": 1.1
      },
      {
        "at": "at",
        "kind": "typekey",
        "gain_db": -16,
        "offset": 0.26,
        "pitch": 0.93
      }
    ],
    "Ask": [
      {
        "at": "at",
        "kind": "typekey",
        "gain_db": -15
      },
      {
        "each": "choices",
        "at": "at",
        "kind": "pop",
        "gain_db": -12
      },
      {
        "at": "pickAt",
        "kind": "mouse",
        "gain_db": -6
      }
    ],
    "FeedPage": [
      {
        "each": "lines",
        "at": "at",
        "kind": "swipe",
        "gain_db": -13,
        "dur": 0.26
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "tap",
        "gain_db": -12
      }
    ]
  },
  "finish": {
    "grain": 0.05,
    "vignette": 0.15
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "scroll",
    "shot": "cut",
    "flash": "#FFFFFF"
  }
}
```
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠