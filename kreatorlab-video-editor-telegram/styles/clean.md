# Style: CLEAN · `clean`

> Bright and clean, like a well-made education Reel: two-tier captions (a small phrase, one key word big), and now and
> then the frame folds into a circle on a white page with a few words in mixed type and a thin line icon. Line icons
> appear above the head for the things being named. The footage stays exactly as shot.

**Use for** explainers, education, "bayangin kalau…", what-if, tips, how things work, everyday questions - creators who
want it simple, elegant, readable ("simpel elegan", "bersih", "kayak Reels edukasi", "halaman putih").
**Not for** dark/cinematic moods (→ SPOTLIGHT / CALM), loud hard-sell (→ IMPACT / BOLD), two-camera talk (→ PODCAST).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.
**Best footage** a single talking head, any wall; light walls look best with the white pages.

## Look
- Paper page `#F5F4F0`, ink `#22302B`, key on the page deep green `#2F6B5E`; on the footage the key word is warm
  yellow `#FFD23F` with a faint glow (0.2) and a soft legibility shadow.
- Montserrat 600/800 for captions and page lines; Instrument Serif Italic for the connecting word (`_tinggal_`).
- Line icons in ink on the page, white (`tone: "paper"`) over the footage.

## Captions
`duo`: small 46 px Montserrat + key 92 px (hook 104) uppercase Montserrat 800 in yellow. Key words land in 0.3 s out of a
light blur; small words rise 0.2 s each.

## Signature graphics
| Moment | Element | Rule |
|---|---|---|
| The turn of the story ("tiba-tiba, X mati") | `PageCut` with `face` (the frame folds into a circle), a muted lead line + a display line with one `*key*` word | the signature, once; 2.5–4 s |
| Two to four things named | `IconRow` (`tone: "paper"`, `y` 270–330) | one icon per spoken item, label = the spoken words |
| An idea the viewer would think ("awalnya kamu mikir…") | `PageCut` `enter/exit: "fade"`, serif + display lines, one icon | no face |
| The surprising point | `BlurBeat`: a box word + the big phrase | once |
| The closing question | `PageCut` with `face`, `exit: "cut"`, `end: "t:999"` (stays to the last frame) | `y` a little lower than the first page |

## 30–45 s beat recipe
1. HOOK on the face, the key word in the captions. 2. TURN: the face folds into the circle page. 3. NAME: line icons
above the head. 4. THE THOUGHT: a fade page. 5. PROOF/SURPRISE: the blur beat. 6. QUESTION: the closing circle page.

## Motion
Fold 0.8 s / unfold 0.75 s on a sine curve; the page is opaque from the first frame (the card IS the frame); words wait
until the card is nearly round and leave before it opens. Icons draw their strokes in 0.5 s.

## Sound
`essay` bed (88 bpm, plucked ostinato, no hats) at −15 LU; reels palette.

## Never
Grading the footage · more than one key word per page · pages longer than ~4 s · icons on the face · cut-in pages.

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
  "id": "clean",
  "colors": {
    "bg": "#F5F4F0",
    "paper": "#FFFFFF",
    "ink": "#1E2421",
    "muted": "#8B908D",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#2F6B5E",
    "accent2": "#E5383B",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F5F4F0",
    "pageInk": "#22302B",
    "dark": "#151816",
    "darkInk": "#F3F0EA",
    "key": "#FFD23F",
    "box": "#2F6B5E",
    "boxInk": "#FFFFFF",
    "pageKey": "#2F6B5E"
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
    "glow": 0.2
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
    "bed": "essay",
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
    "page": "light",
    "glow": 0.2,
    "shade": 1.0,
    "iconStroke": 1.5,
    "iconTone": "ink",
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