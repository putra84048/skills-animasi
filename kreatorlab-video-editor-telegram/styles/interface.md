# Style: INTERFACE · `interface`

> The story told through clean, generic app screens: the spoken words become chat bubbles, a search that types itself, result rows, a notification over the speaker. A light sheet rises over the picture, the camera keeps pushing toward the newest line, and a screen can end by diving into a bubble or a word.

**Use for** stories that live on a phone: aplikasi & tools, "bayangin kalau internet mati", chat, pencarian, notifikasi,
tutorial ringan, what-if teknologi. **Not for** money and time maths (→ GRAPHITE), strong opinion (→ MARKER).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Geist 500 (everything), Geist 700 for the key word, Inter Tight 800 for a `TextZoom` word.
- **Colour**: page `#F4F5F7`, ink `#101216`, ONE accent `#2F6BFF` (light `#9DBEFF` for key words over footage).
- **Screens are generic**: rounded bubbles, a search field, result rows, a notification card. Never a real brand's
  logo, colours, layout or name - not even when the speaker names the app.
- **Footage**: original colour, slow sine zooms, no cut effects.

## Captions - `soft`
One light line; words fade up out of a blur on their word, the key word takes the light accent and weight 700.

## Elements (packs `src/styles/interface.jsx`, `zoomfx.jsx`; props `references/zoom-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| An alert, the event that starts the story | `Notif`: a notification card drops in over the speaker on its word | 1.8-3 s |
| A conversation, question → answer | `AppPage` `kind: "chat"`: a light sheet rises over the picture, the spoken lines arrive as bubbles (typing dots first for "them"), the camera keeps pushing toward the newest bubble | 3-6 s, 2-4 bubbles, ≤ 7 words each |
| Looking something up, a list of things that stop working | `AppPage` `kind: "search"`: the query types itself, result rows arrive on their words | 3-6 s, 2-4 rows |
| A screen that ends on its last line | `AppPage` with `dive` (`into: "bubble"` or `"word"`) | the next shot or page starts on the flood |
| The number / word of the story | `TextZoom` (`wash: "light"`, accent colour) | 0-1 per video |
Every bubble, query, row and notification line is spoken in the video.

## Beat recipe (30-45 s)
HOOK talking → EVENT Notif → talking → CONVERSATION chat page (dive into the last bubble) → LOOK-UP search page →
talking → KEY TextZoom → CLOSE chat page held to the end. Vary the page kind; two chat pages need a different number of
bubbles and a different ending.

## Never
A real app's interface or logo · fake unspoken UI copy (buttons carry icons, not words) · more than 4 bubbles on a
page · dark mode and light mode in one video · gradients or glow · recolouring the footage.

```json style-config
{
  "id": "interface",
  "colors": {
    "bg": "#F4F5F7",
    "paper": "#FFFFFF",
    "ink": "#101216",
    "muted": "#8A8F98",
    "soft": "#E7E9EE",
    "line": "rgba(16,18,22,0.09)",
    "accent": "#2F6BFF",
    "accent2": "#2F6BFF",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F4F5F7",
    "pageInk": "#101216",
    "dark": "#101216",
    "darkInk": "#F4F5F7",
    "key": "#9DBEFF",
    "box": "#2F6BFF",
    "boxInk": "#FFFFFF",
    "pageKey": "#2F6BFF",
    "tint": "#E6EDFF"
  },
  "fonts": {
    "head": "Geist",
    "body": "Geist",
    "bodyWeight": 500,
    "ui": "Geist",
    "display": "InterTight",
    "displayWeight": 800,
    "serif": "InstrumentSerif",
    "serifWeight": 400,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "Geist",
    "tagWeight": 600
  },
  "captions": {
    "variant": "soft",
    "size": 58,
    "hookSize": 66,
    "small": 46,
    "plain": 50,
    "weight": 500,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 34,
    "hookMaxWords": 5,
    "hookMaxChars": 28,
    "maxPageDur": 2.4,
    "text": "#FFFFFF",
    "keyCase": "upper",
    "glow": 0.0,
    "smallWeight": 700,
    "keyWeight": 700,
    "key": "#9DBEFF",
    "shade": 0.95
  },
  "grade": {
    "sat": 1.0,
    "con": 1.0,
    "bri": 1.0,
    "warm": 0.0,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.08,
    "close": 1.2,
    "jumpZoom": 1.0,
    "punch": 0.04,
    "punchDur": 1.0,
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
    "bed": "essay",
    "music_db": -17,
    "sfx_db": -8,
    "punch_sfx": "air",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "tap",
      "gain_db": -21,
      "min_gap": 2.0
    }
  },
  "cuts": {
    "fx": [],
    "minGap": 5.0,
    "dur": 0.22,
    "pre": 0.1
  },
  "rhythm": {
    "maxStatic": 3.4,
    "maxGraphicsPerMin": 18,
    "maxSfxPerSec": 1.2,
    "maxWipes": 1
  },
  "finish": {
    "grain": 0.0,
    "vignette": 0.0
  },
  "endcard": {
    "variant": "title"
  },
  "textFx": "rise",
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "colour_overlays": [],
  "reels": {
    "page": "light",
    "glow": 0.0,
    "shade": 0.9,
    "iconStroke": 1.6,
    "iconTone": "paper",
    "beatDim": 0.0
  },
  "zoom": {
    "shade": 0.95,
    "glow": 0
  },
  "overlay_layers": {
    "AppPage": "top",
    "Notif": "above",
    "TextZoom": "top"
  },
  "hide_captions": [
    "AppPage",
    "TextZoom"
  ],
  "lint": {
    "items": [
      "AppPage",
      "Notif"
    ],
    "takeover": {
      "AppPage": {},
      "TextZoom": {}
    }
  },
  "overlay_sfx": {
    "TextZoom": [
      {
        "at": "start",
        "kind": "swell",
        "gain_db": -14,
        "dur": 0.6,
        "offset": 0.3
      },
      {
        "at": "at",
        "kind": "sub",
        "gain_db": -13
      },
      {
        "at": "end",
        "kind": "air",
        "gain_db": -9,
        "dur": 0.95,
        "offset": -0.5
      },
      {
        "at": "end",
        "kind": "sub",
        "gain_db": -11,
        "offset": -0.52
      }
    ],
    "AppPage": [
      {
        "at": "start",
        "kind": "swipe",
        "gain_db": -12,
        "offset": 0.1
      },
      {
        "each": "messages",
        "at": "at",
        "kind": "bubble",
        "gain_db": -13
      },
      {
        "each": "items",
        "at": "at",
        "kind": "tap",
        "gain_db": -15
      },
      {
        "at": "at",
        "kind": "mouse",
        "gain_db": -16
      }
    ],
    "Notif": [
      {
        "at": "at",
        "kind": "notify",
        "gain_db": -13
      }
    ]
  }
}
```
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠