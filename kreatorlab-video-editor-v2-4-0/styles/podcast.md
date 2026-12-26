# Style: PODCAST · `podcast`

> A clip from a real show: hard cuts between two camera distances on sentence changes, a dark quote card where one word
> lands big in yellow, line icons for the ideas above the head, two-tier captions. The footage keeps its own colours.

**Use for** podcast and interview clips, talking opinions, lessons and realisations, 3/4 camera angles.
**Not for** a scripted explainer straight to camera (→ CLEAN).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.
**Best footage** a 3/4 angle with room beside the head; works from one camera (the second "camera" is a tighter crop).

## Look
- Dark card `#121212`, key yellow `#FFD84D` (glow 0.35), white type.
- Montserrat for captions and cards, Instrument Serif Italic for the turning word (`_justru_`).

## Captions
`duo`: small 46 px + key 92 px uppercase yellow.

## Camera
creative.json `camera`: `talk` ↔ `close` keys with `dur: 0` on sentence starts (`w:N-0.06`), about every 5–10 s. A switch
within 0.2 s of a jump cut is moved onto the cut's own frame (never two cuts in a row); a switch while a card covers
the face is invisible - use that.

## Signature graphics
| Moment | Element | Rule |
|---|---|---|
| The core claim ("bukan kekurangan ide, justru kebanyakan ide") | `PageCut` dark quote card, `fade`: muted lead / serif turn / the key words huge | the signature |
| The options listed | `IconRow` above the head | 3 items |
| "Padahal… dari nol" | `BlurBeat` with a box phrase + big words | once |
| The lesson ("bertahan") | `PageCut` quote card | short lines only |
| The comparison ("konsisten setahun… berkembang") | `IconRow` | 3 items |

## 30–45 s beat recipe
1. COLD OPEN on the claim. 2. QUOTE card. 3. OPTIONS: icons. 4. TURN: blur beat. 5. LESSON: quote card.
6. PROOF: icons. 7. Out on the face.

## Sound
`podcast` bed (84 bpm, electric piano, very light) at −17 LU; reels palette.

## Never
ON-AIR bugs, fake show names or logos · more than one key word per card · grading the footage.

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
  "id": "podcast",
  "colors": {
    "bg": "#111111",
    "paper": "#FFFFFF",
    "ink": "#111111",
    "muted": "#8E8B86",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#FFD84D",
    "accent2": "#E5383B",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F2EFE8",
    "pageInk": "#1C1C1C",
    "dark": "#121212",
    "darkInk": "#F2EFE8",
    "key": "#FFD84D",
    "box": "#FFD84D",
    "boxInk": "#111111",
    "pageKey": "#1C1C1C"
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
    "size": 88,
    "hookSize": 100,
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
    "glow": 0.35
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
    "bed": "podcast",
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
    "glow": 0.35,
    "shade": 0.6,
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