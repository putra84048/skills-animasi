# Style: BIDIK · `bidik`

> The talk as a home video shot on a 90s camcorder and played back on tape: the viewfinder over the picture (REC,
> battery, running timecode, corner brackets), tape softness, scanlines and a tracking line that rolls by, captions in
> the camcorder's own title letters. What the speaker remembers is drawn on the tape in children's crayon (a chair
> becomes a castle, a rocket for "astronot"), a cassette slides in with a handwritten label, the tape fast-forwards
> through time, and the last page is an old wooden TV that switches off. Lo-fi bed on worn tape, motor and tape sounds.
> The warm tape colour is our KASET look.

**Use for** childhood memories and nostalgia, "dulu waktu kecil", family stories, dreams and how they fade, before /
after life stories, personal vlogs, anything that feels like a memory.
**Not for** sharp business talk and numbers (→ GULIR, BERKAS), faith reminders (→ SURAU), product content.
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: VT323 (captions, OSD, TV subtitles; capitals) · Kalam bold (crayon labels, the cassette label).
- **Colour**: the footage softened like tape (a hair of blur, warm, a little extra saturation), scanlines, a dark
  corner vignette; white OSD with hard black shadows; title yellow `#FFE14D` for key words; crayon red, blue, yellow,
  green, purple, orange for doodles.
- **Motion**: captions snap on per word like a title generator, doodles draw stroke by stroke with a wobbly crayon
  edge, the OSD never moves, the picture wobbles sideways a pixel or two.
- **Cuts**: full pages roll in like a tape losing vertical hold (`pod.cut` `rewind`).

## Captions - `bidik`
Capitals in VT323, white with a hard black shadow and a red / cyan fringe, each word appearing on its beat. Emphasised
words (`emphasize`) turn title yellow: 3-6 per 30 s.

## Elements (pack `src/styles/bidik.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The opening, a memory coming into focus | `Fokus` {at, text} | 1.5-3 s, 0-1, early; `text` optional (spoken) |
| Things remembered, imagined, wished for (kursi → kastil, astronot) | `Coret` {items [{icon, at, label, labelAt, cross}]} | 2-5 s, 1-3; 1-3 items, labels spoken; `cross` scribbles one out when it is denied |
| A chapter of the memory (imajinasi pas kecil, masa SMA) | `Kaset` {title, titleAt} | 2-3.5 s, 0-1; the title spoken words |
| Time passing (lama-kelamaan, bertahun-tahun, sampai sekarang) | `Tracking` {at, dur, mode ff/rew} | 0.6-1.2 s, 0-1 |
| The turn or the ending: what others said, what was lost | `TvPage` {lines [{text, at}], offAt} | 3.5-6 s, 0-1, near the end; 1-4 spoken lines; `offAt` on the last word |

Icons for `Coret`: `kursi kastil roket bintang matahari rumah hati mahkota awan bulan`.

## Beat recipe (25-40 s)
FOKUS on the opening line → talking with COREt of the memory → KASET on the chapter → COREt of the dream →
TRACKING on "lama-kelamaan" → TV of what people said, switched off on the last word.

## Never
A real date or place in the OSD (only REC, battery and the running timecode) · doodles of real logos or characters ·
more than 3 doodles at once · two full pages · glitch effects stronger than one tracking line (it must stay warm).

```json style-config
{
  "id": "bidik",
  "fit": "crop",
  "colors": {
    "bg": "#0B0B0B",
    "paper": "#F7F7F2",
    "ink": "#0B0B0B",
    "muted": "#B9B2A3",
    "soft": "#2A1D14",
    "line": "#F2F2EA",
    "accent": "#FFE14D",
    "accent2": "#E8473C",
    "danger": "#FF3B30",
    "tag": "#FFE14D",
    "tagEdge": "#0B0B0B",
    "board": "#3A2A1E",
    "grid": "rgba(255,255,255,0.05)",
    "glow1": "rgba(255,170,90,0.10)",
    "glow2": "rgba(60,120,255,0.06)",
    "page": "#2A1D14",
    "pageInk": "#F7F7F2",
    "dark": "#0B0B0B",
    "darkInk": "#F7F7F2",
    "key": "#FFE14D",
    "key2": "#FFE14D",
    "box": "#0B0B0B",
    "boxInk": "#F7F7F2",
    "pageKey": "#FFE14D",
    "crimson": "#E8473C",
    "neon": "#FFE14D",
    "label": "#FFE14D"
  },
  "fonts": {
    "head": "VT323",
    "body": "VT323",
    "bodyWeight": 400,
    "ui": "ShareTechMono",
    "display": "VT323",
    "displayWeight": 400,
    "serif": "VT323",
    "serifWeight": 400,
    "accent": "Kalam",
    "mono": "ShareTechMono",
    "tag": "VT323",
    "tagWeight": 400,
    "headWeight": 400
  },
  "captions": {
    "variant": "bidik",
    "size": 100,
    "hookSize": 100,
    "small": 40,
    "plain": 48,
    "weight": 400,
    "radius": 0,
    "maxWords": 5,
    "maxChars": 24,
    "hookMaxWords": 4,
    "hookMaxChars": 20,
    "maxPageDur": 2.4,
    "text": "#F7F7F2",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#FFE14D"
  },
  "grade": {
    "sat": 1.05,
    "con": 0.98,
    "bri": 1.02,
    "warm": 0.06,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.05,
    "punchDur": 0.5,
    "relaxDur": 1.4,
    "breathe": 0.008,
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
    "bed": "home",
    "music_db": -21,
    "sfx_db": -9,
    "punch_sfx": "servo",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "recbeep",
      "gain_db": -24,
      "min_gap": 2.0
    },
    "start_sfx": [
      {
        "t": 0.05,
        "kind": "cassette",
        "gain_db": -12
      },
      {
        "t": 0.3,
        "kind": "recbeep",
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
    "Fokus": "below",
    "Coret": "below",
    "Kaset": "above",
    "Tracking": "above",
    "TvPage": "top"
  },
  "hide_captions": [
    "TvPage",
    "Kaset"
  ],
  "lint": {
    "items": [
      "Coret",
      "TvPage"
    ],
    "silent": [
      "Fokus",
      "Tracking"
    ],
    "takeover": {
      "TvPage": {}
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
    "Fokus": [
      {
        "at": "start",
        "kind": "servo",
        "gain_db": -14,
        "dur": 0.6
      },
      {
        "at": "at",
        "kind": "focus",
        "gain_db": -9
      }
    ],
    "Coret": [
      {
        "each": "items",
        "at": "at",
        "kind": "scribble",
        "gain_db": -12,
        "dur": 0.7
      },
      {
        "each": "items",
        "at": "labelAt",
        "kind": "scribble",
        "gain_db": -16,
        "dur": 0.4
      },
      {
        "each": "items",
        "at": "cross",
        "kind": "scratch",
        "gain_db": -10
      }
    ],
    "Kaset": [
      {
        "at": "start",
        "kind": "whoosh",
        "gain_db": -14,
        "dur": 0.4
      },
      {
        "at": "start",
        "kind": "cassette",
        "gain_db": -8,
        "offset": 0.4
      },
      {
        "at": "titleAt",
        "kind": "scribble",
        "gain_db": -15,
        "dur": 0.6
      }
    ],
    "Tracking": [
      {
        "at": "start",
        "kind": "rewind",
        "gain_db": -9,
        "dur": 0.8
      },
      {
        "at": "start",
        "kind": "static",
        "gain_db": -18,
        "dur": 0.8
      }
    ],
    "TvPage": [
      {
        "each": "lines",
        "at": "at",
        "kind": "blip",
        "gain_db": -18,
        "pitch": 0.8
      },
      {
        "at": "offAt",
        "kind": "tvoff",
        "gain_db": -6
      }
    ]
  },
  "finish": {
    "grain": 0.07,
    "vignette": 0.25
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "rewind",
    "shot": "cut",
    "flash": "#E8F0FF"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠