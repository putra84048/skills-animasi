# Style: SPOTLIGHT · `spotlight`

> A dark page lit like a stage: one number or key word glows soft yellow, a serif-italic connecting line sits above it,
> and line icons light up one by one. Between pages the frame pushes into a blur and a single box word lands. The
> footage keeps its own colours.

**Use for** numbers, time, money, productivity, "coba kita hitung", facts, lists of how something is spent.
**Not for** bright playful topics (→ CLEAN), soft personal reflection (→ CALM).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.
**Best footage** any talking head; darker rooms blend into the pages beautifully.

## Look
- Dark page `#0D1311` with a barely-there lift behind the words, ink `#F3F0EA`, key yellow `#FFD54A` with a soft glow (0.6).
- Montserrat 800 for the number/key line, Instrument Serif Italic for connecting lines (`_sehari ada_`, captions'
  small line uses the serif too: `smallFont: "serif"`).
- Icons white with a faint glow on the page; labels in Montserrat 600.

## Captions
`duo` with a serif small line: the small phrase in Instrument Serif Italic, the key number/word big in yellow.

## Signature graphics
| Moment | Element | Rule |
|---|---|---|
| The number that frames the video ("sehari ada 24 jam") | `PageCut` dark: serif line + `*24* jam` at 190 px, icons for the parts as they are named | the signature |
| "tunggu dulu", "tapi…", the catch | `BlurBeat` with a box phrase (no big word needed) | once or twice |
| What the rest is spent on | `IconRow` above the head | 3–4 items |
| The result ("tinggal 4 jam") | `PageCut` dark: serif lead + the number big + one icon (`hourglass`, `wallet`) | short |
| The closing thought | `PageCut` dark, `exit: "cut"`, `end: "t:999"`: serif / display with the `*key*` / serif | 3 short lines, nothing long |

## 30–45 s beat recipe
1. HOOK question with the number in the captions. 2. COUNT: the dark number page with icons. 3. CATCH: blur beat.
4. SPEND: icons above the head. 5. RESULT: the second number page. 6. CLOSE: the quiet closing page.

## Motion
Pages fade in 0.45 s; numbers land out of a light blur; icons draw in 0.5 s, 0.25 s apart.

## Sound
`lumen` bed (96 bpm, warm maj7/9) at −15 LU; reels palette (a `swell` + `sub` under every blur beat).

## Never
A glow on anything but the key number/word · more than two numbers on one page · grading the footage.

## Shared by the five reels styles (CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST)
Built from the grammar of today's Indonesian education/opinion Reels (studied frame by frame, never copied): the speaker
stays the star, the footage keeps **its own colours**, and a few clean cutaways interrupt the face - a page with a few
spoken words, a blur beat, thin line icons. Few devices, done well. All of it is the reels kit
(`references/reels-kit.md`, code `assets/remotion/src/styles/reels.jsx`).
- **Original colour, always**: neutral grade, no vignette, no grain, no tint. iPhone HDR (HLG) clips are converted to
  SDR with Apple's own rendition (the same picture Photos exports). The only colours added are the pages and the type.
- **Smooth camera** (`camera.smooth`, `ease: "sine"`): no snap punch-ins, no zoom jump at cuts, no zoom-through cuts.
  A punch is a 4 % push over 0.9 s that eases back over 1.4 s; rhythm pushes glide. Hard camera switches (PODCAST)
  land exactly on a jump cut.
- **Nothing blinks**: every page/beat fades or folds over 0.4–0.8 s; captions fade out 0.22 s before a cutaway and back
  in after it; never a full-screen page that cuts in for a few frames.
- **Duo captions** (`variant: "duo"`): the small phrase + ONE key run set big in the key colour. The key run is the
  `emphasize` words of the page (consecutive words stay together, "50 JUTA"). One key per page; pages without a key are
  one quiet line.
- **Sound**: the reels palette (`references/audio-guidelines.md`): soft `air` whooshes peaking mid-motion, `swish` per
  page line, `bubble` per icon, `swell` + `sub` into a blur beat, a quiet `tap` on key words. No scratches, booms or
  tonal whooshes.
- **Every word on screen was spoken** (page lines, icon labels, box words) - except a `NameStrip` the user typed.

```json style-config
{
  "id": "spotlight",
  "colors": {
    "bg": "#0E1110",
    "paper": "#FFFFFF",
    "ink": "#0E1110",
    "muted": "#9A9F9B",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#FFD54A",
    "accent2": "#E5383B",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F2EFE8",
    "pageInk": "#1B1F1D",
    "dark": "#0D1311",
    "darkInk": "#EFECE5",
    "key": "#FFD54A",
    "box": "#E23B2E",
    "boxInk": "#FFFFFF",
    "pageKey": "#1B1F1D"
  },
  "fonts": {
    "head": "Montserrat",
    "body": "Montserrat",
    "bodyWeight": 600,
    "ui": "Montserrat",
    "display": "Montserrat",
    "displayWeight": 800,
    "serif": "InstrumentSerif",
    "serifWeight": 400,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "Montserrat",
    "tagWeight": 800
  },
  "captions": {
    "variant": "duo",
    "size": 92,
    "hookSize": 104,
    "small": 46,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 36,
    "hookMaxWords": 4,
    "hookMaxChars": 26,
    "maxPageDur": 2.4,
    "text": "#FFFFFF",
    "keyCase": "upper",
    "smallFont": "serif",
    "glow": 0.6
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
    "talk": 1.1,
    "close": 1.22,
    "jumpZoom": 1.0,
    "punch": 0.04,
    "punchDur": 0.9,
    "relaxDur": 1.4,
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
    "bed": "lumen",
    "music_db": -15,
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
  "reels": {
    "page": "dark",
    "glow": 0.6,
    "shade": 0.45,
    "iconStroke": 1.6,
    "beatDim": 0.15
  },
  "overlay_layers": {
    "PageCut": "top",
    "BlurBeat": "above",
    "IconRow": "below",
    "NameStrip": "below"
  },
  "hide_captions": [
    "PageCut",
    "BlurBeat"
  ],
  "lint": {
    "items": [
      "IconRow",
      "PageCut"
    ],
    "takeover": {
      "PageCut": {},
      "BlurBeat": {}
    }
  },
  "overlay_sfx": {
    "PageCut": [
      {
        "at": "start",
        "kind": "air",
        "gain_db": -10,
        "dur": 0.7,
        "offset": 0.38
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "swish",
        "gain_db": -17,
        "min_level": 2
      },
      {
        "each": "icons",
        "at": "at",
        "kind": "bubble",
        "gain_db": -15
      },
      {
        "at": "end",
        "kind": "air",
        "gain_db": -12,
        "dur": 0.7,
        "dir": -1,
        "offset": -0.36
      }
    ],
    "BlurBeat": [
      {
        "at": "start",
        "kind": "swell",
        "gain_db": -13,
        "dur": 0.6,
        "offset": 0.3
      },
      {
        "at": "textAt",
        "kind": "sub",
        "gain_db": -11,
        "offset": 0.02
      },
      {
        "at": "bigAt",
        "kind": "swish",
        "gain_db": -16
      }
    ],
    "IconRow": [
      {
        "each": "items",
        "at": "at",
        "kind": "bubble",
        "gain_db": -15,
        "pitch": 1.05
      }
    ],
    "NameStrip": [
      {
        "at": "start",
        "kind": "swipe",
        "gain_db": -14
      }
    ]
  },
  "colour_overlays": []
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠