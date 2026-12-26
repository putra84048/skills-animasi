# Style: PRESS · `press`

> A warm editorial edit: the live picture pulls back and turns out to be the photograph on a printed page; the camera travels to the headline and to the lines being read (each inks in as it is spoken), then pushes back into the photograph until it is the frame again. Captions sit beside the speaker, a small line and one serif-italic key.

**Use for** reflection and story: "umur 20-an", pelajaran hidup, opini tenang, cerita personal, esai, kutipan.
**Not for** fast promos (→ BOLD / IMPACT), numbers (→ GRAPHITE), tech (→ INTERFACE).
**Recommended settings** editing_intensity medium · sound_effects subtle-medium · visual_overlays moderate.

## Look
- **Type**: Playfair Display 600 (headline) · Instrument Serif *Italic* (the standfirst, caption keys) · Plus Jakarta
  Sans 600 (running words).
- **Colour**: paper `#EFECE4`, ink `#171614`, caption key cream `#F7E9C4`. Flat paper and ink, thin rules, grey bars
  for body text (never fake words). No texture overlays.
- **Footage**: original colour; it is also the photograph on the page (live, 9:16).

## Captions - `drift`
A small grotesk line + ONE serif-italic key, set beside the speaker - left, right, centre in turn from page to page.
1 key run per sentence.

## Elements (packs `src/styles/press.jsx`, `zoomfx.jsx`; props `references/zoom-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The thesis of a passage | `PressPage`: the live picture pulls back and turns out to be the photograph on a printed page; the camera travels to the headline, to the standfirst, to the pull-quote lines as each inks in on its word, then pushes back into the photograph until it is the frame again | 6-11 s, headline ≤ 5 words, 0-3 lines |
| One phrase to sit with ("garis waktu") | `TextZoom` `font: "serif"` | 2.2-3 s, 0-1 per video |
Headline, standfirst and lines are spoken in the video, in order.

## Zoom rules
- The pull-back and the push-in are seamless because the photograph IS the frame: do not put another overlay over the
  first or last 1.1 s of a page.
- Give the camera ≥ 1.2 s on each stop (headline, dek, lines); it is planned from the timings - only write `cam` to
  skip or reorder a stop.
- Alternate `photo: "left"` / `"right"` between pages.

## Beat recipe (30-45 s)
HOOK talking + drift → PAGE 1 (headline + dek + lines) → talking → PHRASE TextZoom → talking → PAGE 2 (photo on the other
side) → close on the speaker. Pages ≈ 45-55 % of the runtime, at most 3 pages.

## Never
A real newspaper's masthead or layout · invented body copy · more than one page in 8 s · texture, grain or sepia on the
footage · gradients or glow · recolouring the footage.

```json style-config
{
  "id": "press",
  "colors": {
    "bg": "#EFECE4",
    "paper": "#FFFFFF",
    "ink": "#171614",
    "muted": "#8E897C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#171614",
    "accent2": "#B4472E",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#EFECE4",
    "pageInk": "#171614",
    "dark": "#171614",
    "darkInk": "#EFECE4",
    "key": "#F7E9C4",
    "box": "#171614",
    "boxInk": "#EFECE4",
    "pageKey": "#171614",
    "bar": "#CFCABD",
    "rule": "#171614"
  },
  "fonts": {
    "head": "PlayfairDisplay",
    "body": "PlusJakarta",
    "bodyWeight": 600,
    "ui": "PlusJakarta",
    "display": "PlayfairDisplay",
    "displayWeight": 600,
    "serif": "PlayfairDisplay",
    "serifWeight": 500,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "PlusJakarta",
    "tagWeight": 700,
    "headWeight": 600
  },
  "captions": {
    "variant": "drift",
    "size": 112,
    "hookSize": 124,
    "small": 54,
    "plain": 58,
    "weight": 600,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 34,
    "hookMaxWords": 5,
    "hookMaxChars": 28,
    "maxPageDur": 2.6,
    "text": "#FFFFFF",
    "keyCase": "upper",
    "glow": 0.0,
    "smallWeight": 700,
    "key": "#F7E9C4",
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
    "bed": "essay",
    "music_db": -17,
    "sfx_db": -9,
    "punch_sfx": "air",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "swish",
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
    "iconStroke": 1.5,
    "iconTone": "paper",
    "beatDim": 0.0
  },
  "zoom": {
    "shade": 0.95,
    "glow": 0
  },
  "overlay_layers": {
    "PressPage": "top",
    "TextZoom": "top"
  },
  "hide_captions": [
    "PressPage",
    "TextZoom"
  ],
  "lint": {
    "items": [
      "PressPage"
    ],
    "takeover": {
      "PressPage": {},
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
    "PressPage": [
      {
        "at": "start",
        "kind": "air",
        "gain_db": -10,
        "dur": 1.0,
        "offset": 0.5
      },
      {
        "at": "headlineAt",
        "kind": "paper",
        "gain_db": -15
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "swish",
        "gain_db": -15,
        "offset": 0.05
      },
      {
        "at": "end",
        "kind": "air",
        "gain_db": -10,
        "dur": 1.0,
        "offset": -0.55
      }
    ]
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠