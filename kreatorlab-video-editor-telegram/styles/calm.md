# Style: CALM · `calm`

> Quiet and warm, for things said softly: key words in cream serif italic, a warm dark page where the face rests in a
> circle, a brief black & white moment when the feeling turns, and the slowest camera of all. The footage keeps its
> own colours.

**Use for** reflection, personal stories, gentle motivation, "umur 20-an", comparison and self-doubt, letters to self.
**Not for** numbers and lists (→ SPOTLIGHT), hard opinions (→ BOLD).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.
**Best footage** a single talking head, softer light.

## Look
- Warm dark page `#17120E`, cream key `#F3E3BE`, muted serif lines.
- Instrument Serif Italic for keys and page lines, Montserrat only for the small caption line and icon labels.
- One `MoodGrade` `mono` moment (black & white, eased in 0.5 s / out 0.6 s) on the line where the feeling drops - the
  only colour change allowed, and it is skipped with `"colour": "original"`.

## Captions
`duo` with `keyCase: "asis"`, `keyItalic`: the key in cream Instrument Serif Italic at 150 px (hook 164), small 44 px.

## Signature graphics
| Moment | Element | Rule |
|---|---|---|
| The feeling drops ("takut ketinggalan") | `MoodGrade` mono, with a soft `swell` | once, 3–6 s |
| What others have ("temen udah punya penghasilan") | `PageCut` warm dark with `face`, serif lead + the key word big | the signature |
| The idea to hold ("garis waktu yang berbeda") | `PageCut` fade: serif / display key / serif | 2–3 s |
| Two paths, two ages | `IconRow` (`signpost`, `sprout`…) | 2 items |
| The line to remember ("bukan perlombaan") | `BlurBeat` (cream box, key big word) | once |
| The closing line | `PageCut` with `face`, `exit: "cut"`, `end: "t:999"` | the last word huge |

## 30–45 s beat recipe
1. HOOK softly. 2. DROP: black & white. 3. COMPARE: the face in the circle. 4. HOLD: the idea page. 5. PATHS: icons.
6. REMEMBER: the blur beat. 7. CLOSE: the circle page to the end.

## Motion
The slowest: no automatic punches beyond 4 % / 0.9 s, long fades, icons drawn in 0.5 s.

## Sound
`analog` bed (72 bpm, electric piano on tape, no drums) at −17 LU; reels palette, quieter.

## Never
Yellow, red or anything loud · more than one black & white moment · grading the footage.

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
  "id": "calm",
  "colors": {
    "bg": "#16120F",
    "paper": "#FFFFFF",
    "ink": "#16120F",
    "muted": "#A39A8E",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#F3E3BE",
    "accent2": "#E5383B",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#EFE8DC",
    "pageInk": "#2A231C",
    "dark": "#17120E",
    "darkInk": "#F1E8D8",
    "key": "#F3E3BE",
    "box": "#F3E3BE",
    "boxInk": "#1A140F"
  },
  "fonts": {
    "head": "Montserrat",
    "body": "Montserrat",
    "bodyWeight": 500,
    "ui": "Montserrat",
    "display": "InstrumentSerif",
    "displayWeight": 400,
    "serif": "InstrumentSerif",
    "serifWeight": 400,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "Montserrat",
    "tagWeight": 800
  },
  "captions": {
    "variant": "duo",
    "size": 150,
    "hookSize": 164,
    "small": 44,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 36,
    "hookMaxWords": 4,
    "hookMaxChars": 26,
    "maxPageDur": 2.4,
    "text": "#FFFFFF",
    "keyCase": "asis",
    "keyItalic": true,
    "glow": 0.15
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
    "bed": "analog",
    "music_db": -17,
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
    "maxStatic": 4.0,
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
    "glow": 0.15,
    "shade": 0.5,
    "iconStroke": 1.4,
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
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠