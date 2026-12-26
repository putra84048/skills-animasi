# Style: RENUNG · `renung`

> A quiet cinematic reflection for podcast clips: muted teal footage with warm skin, ONE big lowercase word sitting on the speaker's chest with the small words around it, and drawn night scenes that show what the speaker is saying (a figure walking behind the others, a campus, an office, a home, a room where money changes hands), changing on the words, that carry the line that matters.

**Use for** motivation said calmly, life lessons from a podcast, "jangan menyerah", "hidup bukan perlombaan", reflection, regret, timing.
**Not for** hype or promos (→ BOLD / IMPACT), numbers (→ GRAPHITE), product talk (→ INTERFACE).
**Recommended settings** editing_intensity medium · sound_effects subtle-medium · visual_overlays moderate.

## Look
- **Type**: Inter Tight 800 lowercase (the big word) · Inter Tight 500 (the small words).
- **Colour**: teal shadows, warm highlights, top and bottom darkened (style wash), grain 0.07, vignette. Plates are
  night blue; captions off-white `#F3EFE6`.
- **Footage**: graded (muted, contrasty). `"colour": "original"` keeps the picture untouched and drops the wash.
- **Cuts**: cutaways blur-zoom in and out (`pod.cut` `zoom`, a whoosh landing on a pop); montage shots dissolve.

## Captions - `rasi`
ONE big lowercase word on the chest (the emphasised run, else the longest content word), the words before it small
above its left edge, the words after it small under its right edge. Pages are short (≤ 5 words): mark 1 word per
sentence in `emphasize` - the word that carries the meaning, never a function word.

## Elements (packs `src/styles/plates.jsx`, `podkit.jsx`; props `references/podcast-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The line that matters (the hook, the turn, the lesson) | `Plate` with the scene of what is said, `word` = the key word, `lead` / `tail` = the words around it; when the speaker names several things in a row, a montage: `shots` that change with the script, each on its own word | 2.2-4 s (a montage up to ~7 s), 2-4 per 30-45 s, never two scenes in a row the same |
| A long thought, the whole room | `Wide` (the whole source frame low, the line above it) | 2.5-4 s, 0-1 |
| A heavy sentence (failure, loss) | `Mono` (black and white with a slow push; captions stay) | 2-4 s, 0-1 |
Scene picks follow the words (`references/podcast-kit.md` scene kit): slower than others → `behind`; ages and careers →
`campus` / `office` / `home`; starting over → `boxes`; success → `stairs`; bankrupt → `crash`; borrowing → `debt`; alone →
`lamp`; patience → `lake`; others vs me → `crowd`; dreams → `sky`. Nothing fits → build the scene from sets, poses, props.

## Beat recipe (30-45 s)
HOOK talking + rasi → PLATE 1 on the hook's key word → talking → PLATE 2 at the turn ("tapi", "ternyata") → talking (Mono
on the hardest line) → PLATE 3 / Wide on the lesson → close on the speaker. Plates ≈ 30-40 % of the runtime.

## Never
Emoji · stock footage · two plates closer than 3 s · a plate word nobody said · bright saturated colour · fast whooshes.

```json style-config
{
  "id": "renung",
  "fit": "crop",
  "colors": {
    "bg": "#0B0C0E",
    "paper": "#FFFFFF",
    "ink": "#141414",
    "muted": "#9A958C",
    "soft": "#E6DCC6",
    "line": "#D6CBB2",
    "accent": "#F3EFE6",
    "accent2": "#C3122F",
    "danger": "#E5383B",
    "tag": "#ECE3CE",
    "tagEdge": "#C7B891",
    "board": "#EEE6D3",
    "grid": "rgba(22,20,15,0.035)",
    "glow1": "rgba(255,212,59,0.10)",
    "glow2": "rgba(229,56,59,0.05)",
    "page": "#F2EFE9",
    "pageInk": "#141414",
    "dark": "#08090A",
    "darkInk": "#F2EFE9",
    "key": "#F3EFE6",
    "key2": "#FFD21F",
    "box": "#141414",
    "boxInk": "#F2EFE9",
    "pageKey": "#141414",
    "crimson": "#C3122F",
    "neon": "#FF2D46",
    "label": "#E3152B",
    "sepia": "#4E3520",
    "parch": "#D9C49C"
  },
  "fonts": {
    "head": "InterTight",
    "body": "InterTight",
    "bodyWeight": 600,
    "ui": "InterTight",
    "display": "InterTight",
    "displayWeight": 800,
    "serif": "PlayfairDisplay",
    "serifWeight": 500,
    "accent": "InstrumentSerif",
    "mono": "GeistMono",
    "tag": "InterTight",
    "tagWeight": 700,
    "headWeight": 800,
    "slab": "Fraunces",
    "script": "MsMadi"
  },
  "captions": {
    "variant": "rasi",
    "size": 150,
    "hookSize": 165,
    "small": 40,
    "plain": 50,
    "weight": 700,
    "radius": 10,
    "maxWords": 6,
    "maxChars": 30,
    "hookMaxWords": 4,
    "hookMaxChars": 24,
    "maxPageDur": 2.6,
    "text": "#FFFFFF",
    "glow": 0.0,
    "shade": 0.8,
    "keyCase": "lower",
    "keyOpacity": 0.95,
    "chest": 1.45
  },
  "grade": {
    "sat": 0.8,
    "con": 1.12,
    "bri": 0.93,
    "warm": 0.0,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.12,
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
    "bed": "reflect",
    "music_db": -17,
    "sfx_db": -9,
    "punch_sfx": "air",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "swish",
      "gain_db": -21,
      "min_gap": 2.2
    }
  },
  "cuts": {
    "fx": [],
    "minGap": 5.0,
    "dur": 0.22,
    "pre": 0.1
  },
  "rhythm": {
    "maxStatic": 3.6,
    "maxGraphicsPerMin": 16,
    "maxSfxPerSec": 1.2,
    "maxWipes": 1
  },
  "endcard": {
    "variant": "title"
  },
  "textFx": "rise",
  "colour_overlays": [
    "Mono"
  ],
  "overlay_layers": {
    "Plate": "top",
    "Wide": "top",
    "Statement": "top",
    "InkPage": "top",
    "NeonPage": "top",
    "ParchPage": "top",
    "DuoPage": "top",
    "Signature": "top",
    "Mono": "below"
  },
  "hide_captions": [
    "Plate",
    "Wide",
    "Statement",
    "InkPage",
    "NeonPage",
    "ParchPage",
    "DuoPage",
    "Signature"
  ],
  "lint": {
    "items": [
      "Plate",
      "Wide",
      "Statement",
      "InkPage",
      "NeonPage",
      "ParchPage",
      "DuoPage"
    ],
    "silent": [
      "Mono"
    ],
    "takeover": {
      "Plate": {},
      "Wide": {},
      "Statement": {},
      "InkPage": {},
      "NeonPage": {},
      "ParchPage": {},
      "DuoPage": {}
    }
  },
  "overlay_sfx": {
    "Plate": [
      {
        "at": "wordAt",
        "kind": "sub",
        "gain_db": -9
      }
    ],
    "Wide": [
      {
        "at": "wordAt",
        "kind": "sub",
        "gain_db": -11
      }
    ],
    "Mono": [
      {
        "at": "start",
        "kind": "swell",
        "gain_db": -11,
        "dur": 0.5
      }
    ],
    "Statement": [
      {
        "at": "titleAt",
        "kind": "impact",
        "gain_db": -9
      },
      {
        "at": "bylineAt",
        "kind": "swish",
        "gain_db": -12
      }
    ],
    "InkPage": [
      {
        "at": "wordAt",
        "kind": "pop",
        "gain_db": -8
      },
      {
        "at": "strikeAt",
        "kind": "scribble",
        "gain_db": -8
      },
      {
        "each": "lines",
        "at": "at",
        "kind": "swish",
        "gain_db": -11,
        "offset": 0.04
      }
    ],
    "NeonPage": [
      {
        "each": "lines",
        "at": "at",
        "kind": "crackle",
        "gain_db": -12
      }
    ],
    "ParchPage": [
      {
        "at": "wordAt",
        "kind": "sub",
        "gain_db": -10
      },
      {
        "each": "ring",
        "at": "at",
        "kind": "scribble",
        "gain_db": -12
      }
    ],
    "DuoPage": [
      {
        "at": "cutAt",
        "kind": "snap",
        "gain_db": -8
      }
    ],
    "Signature": [
      {
        "at": "at",
        "kind": "scribble",
        "gain_db": -9
      }
    ]
  },
  "finish": {
    "grain": 0.07,
    "vignette": 0.35
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "plate": "night",
    "wash": [
      {
        "bg": "#1D4A5C",
        "blend": "soft-light",
        "op": 0.5
      },
      {
        "bg": "radial-gradient(ellipse at 50% 32%, rgba(255,186,120,0.42) 0%, rgba(0,0,0,0) 58%)",
        "blend": "soft-light",
        "op": 1
      },
      {
        "bg": "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 26%)",
        "blend": "normal",
        "op": 1
      },
      {
        "bg": "linear-gradient(180deg, rgba(0,0,0,0) 52%, rgba(0,0,0,0.55) 100%)",
        "blend": "normal",
        "op": 1
      }
    ],
    "cut": "zoom",
    "shot": "dissolve",
    "photo": "night"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠