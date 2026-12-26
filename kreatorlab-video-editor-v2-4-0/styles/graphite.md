# Style: GRAPHITE · `graphite`

> A numbers-and-proof edit on graphite pages: one heavy key word in a single signal colour, small white support words, a number that counts, a bar that fills part by part, pill chips beside the speaker. The camera pushes into the speaker and through to the page (one move), pulls back out the same way, and can end by diving into the number, which turns into a window onto the next shot.

**Use for** numbers and proof: "coba kita hitung", waktu & uang, budget, perbandingan, produktivitas, data sederhana.
**Not for** pure opinion with no figures (→ MARKER / BOLD), app stories (→ INTERFACE), soft reflection (→ PRESS / CALM).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Archivo 900 uppercase (numbers, key words) · Manrope 600-700 (support words, labels, chips).
- **Colour**: graphite `#17191C`, off-white `#F5F5F2`, ONE signal colour `#FF6B2C`; cards `#23262B`, quiet bar
  segments `#5B6068`. Flat fills, a faint dot grid on pages.
- **Footage**: original colour, slow sine zooms, no cut effects.

## Captions - `duo` (Reels kit)
A small phrase + the emphasis run big in Archivo uppercase, signal colour. 1 key run per sentence.

## Elements (packs `src/styles/graphite.jsx`, `zoomfx.jsx`; props `references/zoom-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The calculation, a breakdown, the closing statement | `DeckPage`: the camera pushes into the speaker and through to a graphite page (one move) - rows of mixed type, a number that counts, a bar that fills part by part, chips, an icon orbit - and pulls back out the same way | 3.5-8 s, 2-3 rows |
| The number the story lands on | `DeckPage` with `dive`: the camera dives into the number, the digit becomes a window onto the next shot and the shot pushes in as it lands | once per video (the signature) |
| A short list said in passing ("mandi, makan, perjalanan") | `ChipPop`: pill chips with a line icon, popping on the chest beside the speaker on their words | 2-3.5 s, 2-4 chips, each readable ≥ 0.6 s |
| One word that turns the story ("tertunda") | `TextZoom` with `reveal: "through"`, `color: "key"` | 2-2.6 s, 0-1 per video |
Every word and number on screen is spoken in the video; bar values are the spoken figures.

## Zoom rules
- `enter` / `exit` `"zoom"` is the default: no circles, no wipes. Start a page 0.2-0.3 s before its first word.
- A counter needs ≥ 0.8 s to count and ≥ 0.3 s settled before a dive starts.
- A "through" dive ends ON the footage: set the page `end` to the landing (`dive.at + dive.dur`); the planner adds the
  landing push to the camera by itself (`"auto_landing": false` to switch it off). Captions return at the landing.
- Do not start chips or another page in the 0.8 s after a landing.

## Beat recipe (30-45 s)
HOOK talking + duo → COUNT DeckPage (text + count + bar) → pull back → LIST ChipPop → RESULT DeckPage (count down) with
a dive → talking → LIST ChipPop → TURN TextZoom → CLOSE DeckPage held to the end (`exit: "cut"`). Pages ≈ 40-50 % of
the runtime.

## Never
A second accent colour · more than one counting number on a page · a dive on every page · iris / circle wipes ·
numbers that were not said · gradients or glow · recolouring the footage.

```json style-config
{
  "id": "graphite",
  "colors": {
    "bg": "#17191C",
    "paper": "#FFFFFF",
    "ink": "#111111",
    "muted": "#8D9096",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#FF6B2C",
    "accent2": "#FF6B2C",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#17191C",
    "pageInk": "#F5F5F2",
    "dark": "#17191C",
    "darkInk": "#F5F5F2",
    "key": "#FF6B2C",
    "box": "#FF6B2C",
    "boxInk": "#111111",
    "pageKey": "#FF6B2C",
    "mutedDark": "#8D9096",
    "card": "#23262B",
    "edge": "rgba(255,255,255,0.09)",
    "seg": "#5B6068"
  },
  "fonts": {
    "head": "Archivo",
    "body": "Manrope",
    "bodyWeight": 700,
    "ui": "Manrope",
    "display": "Archivo",
    "displayWeight": 900,
    "serif": "InstrumentSerif",
    "serifWeight": 400,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "Manrope",
    "tagWeight": 800
  },
  "captions": {
    "variant": "duo",
    "size": 104,
    "hookSize": 118,
    "small": 46,
    "plain": 52,
    "weight": 700,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 36,
    "hookMaxWords": 4,
    "hookMaxChars": 26,
    "maxPageDur": 2.4,
    "text": "#FFFFFF",
    "keyCase": "upper",
    "glow": 0.0,
    "smallWeight": 700,
    "shade": 0.9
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
    "bed": "impact",
    "music_db": -16,
    "sfx_db": -8,
    "punch_sfx": "air",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "tap",
      "gain_db": -19,
      "min_gap": 1.6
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
    "page": "dark",
    "glow": 0.0,
    "shade": 0.9,
    "iconStroke": 1.8,
    "beatDim": 0.0
  },
  "zoom": {
    "shade": 0.9,
    "glow": 0
  },
  "overlay_layers": {
    "DeckPage": "top",
    "ChipPop": "below",
    "TextZoom": "top"
  },
  "hide_captions": [
    "DeckPage",
    "TextZoom"
  ],
  "lint": {
    "items": [
      "DeckPage",
      "ChipPop"
    ],
    "takeover": {
      "DeckPage": {},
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
    "DeckPage": [
      {
        "at": "start",
        "kind": "air",
        "gain_db": -10,
        "dur": 0.75,
        "offset": 0.4
      },
      {
        "each": "rows",
        "at": "at",
        "kind": "tap",
        "gain_db": -15
      },
      {
        "at": "end",
        "kind": "air",
        "gain_db": -12,
        "dur": 0.75,
        "dir": -1,
        "offset": -0.42
      }
    ],
    "ChipPop": [
      {
        "each": "items",
        "at": "at",
        "kind": "bubble",
        "gain_db": -15,
        "pitch": 1.05
      }
    ]
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠