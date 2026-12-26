# Style: UBIN · `ubin`

> The talk laid out on a bento board. The picture itself is one big rounded tile set into a warm cream board, and
> every idea arrives as another tile that flips down onto the board with a ceramic click: a number that counts up,
> two words that click together, a progress bar that barely moves, one word with a handwritten note above it, a
> little field that grows rows of seedlings. The full page is the whole board: the speaker in the big tile, the ideas
> in the small ones, the subtitle in a tile of its own. A marimba bed, tile clicks and card flips. The tidy grid and
> the counted numbers come from our ANGKA and PAPAN looks.

**Use for** business and career talk, founders and leaders, numbers that matter (team size, revenue, years), "how to
be responsible / disciplined", lessons in two or three parts, calm and structured explaining.
**Not for** sweet self-care (→ MANIS), rants and gossip (→ TEMPEL), street documentary scenes (→ LIPUTAN).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Manrope 800 (captions, labels) · Bricolage Grotesque 800 (words on tiles) · Unbounded 800 (numbers) ·
  Kalam 700 (handwritten notes).
- **Colour**: board cream `#F3EDE3` with a faint dot grid, white tiles with a sand underside `#E9DFD0`, ink `#1E2229`,
  coral `#FF6B4A` (numbers, notes), teal `#14A396` (key words), butter `#FFD166` (highlighter). The footage clean and a
  touch bright, set into the board as a rounded tile.
- **Motion**: tiles flip down from 80 degrees with a small bounce; numbers count up fast and settle; nothing spins.
- **Cuts**: full pages are laid down tile by tile, top-left first (`pod.cut` `tiles`).

## Captions - `ubin`
Manrope 800 on a white tile with a coral tab; words go from grey to ink as they are said. Emphasised words
(`emphasize`) sit on their own small teal tile: 2-5 per 30 s.

## Elements (pack `src/styles/ubin.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| The big picture: the speaker plus 2-3 facts (a number, who, "kali 3") | `UbinPage` {kicker, kickerAt, items [{kind, text, sub, icon, at}]} | 4-9 s, 0-1; kinds `angka` `kata` `ikon` `kali`; all spoken |
| A number that matters (8.000 karyawan, 10 tahun) | `Hitung` {text, at, sub, subAt} | 2-4 s, 0-2; the number exactly as said |
| Two qualities that go together (disiplin dan konsisten) | `Pasangan` {text, at, text2, text2At} | 2-4 s, 0-1; two spoken words |
| Slow progress, effort with no result yet | `Batang` {text, at, text2, text2At} | 2.5-5 s, 0-1; spoken labels |
| One word that names the lesson (ketekunan, tanggung jawab) | `Kata` {kicker, kickerAt, text, at, sub, subAt} | 2-4 s, 0-2; spoken |
| What you are given to tend (ladang, rumah, usaha kecil) | `Ladang` {text, at, text2, text2At} | 3-6 s, 0-1; spoken labels |

Icons for `UbinPage` `ikon` / `kali` tiles (picked from the text when not given): `orang anak rumah buku kerja hati
bintang jam`. A `kali` tile multiplies its icon by the number said ("kali 3" = three tiles).

## Beat recipe (25-40 s)
HITUNG on the first number → UBIN PAGE on the big picture → KATA on the question → PASANGAN on the two qualities →
BATANG on the slow part → LADANG on what you are given → KATA on the closing word.

## Never
Real company logos or charts with numbers nobody said · emoji · a counted number that differs from the spoken one ·
more than one full page per 30 s.

```json style-config
{
  "id": "ubin",
  "fit": "crop",
  "colors": {
    "bg": "#F3EDE3",
    "paper": "#FFFFFF",
    "ink": "#1E2229",
    "muted": "#ADA497",
    "soft": "#E9DFD0",
    "line": "#E3D9CA",
    "accent": "#FF6B4A",
    "accent2": "#14A396",
    "danger": "#FF6B4A",
    "tag": "#FFFFFF",
    "tagEdge": "#E3D9CA",
    "board": "#F3EDE3",
    "grid": "rgba(30,34,41,0.05)",
    "glow1": "rgba(255,107,74,0.12)",
    "glow2": "rgba(20,163,150,0.12)",
    "page": "#F3EDE3",
    "pageInk": "#1E2229",
    "dark": "#1E2229",
    "darkInk": "#F3EDE3",
    "key": "#14A396",
    "key2": "#FF6B4A",
    "box": "#FFFFFF",
    "boxInk": "#1E2229",
    "pageKey": "#FF6B4A",
    "crimson": "#FF6B4A",
    "neon": "#FFD166",
    "label": "#FFFFFF"
  },
  "fonts": {
    "head": "BricolageGrotesque",
    "body": "Manrope",
    "bodyWeight": 800,
    "ui": "Manrope",
    "display": "BricolageGrotesque",
    "displayWeight": 800,
    "serif": "BricolageGrotesque",
    "serifWeight": 800,
    "accent": "Kalam",
    "mono": "Unbounded",
    "tag": "Manrope",
    "tagWeight": 800,
    "headWeight": 800
  },
  "captions": {
    "variant": "ubin",
    "size": 62,
    "hookSize": 66,
    "small": 40,
    "plain": 48,
    "weight": 800,
    "radius": 0,
    "maxWords": 5,
    "maxChars": 28,
    "hookMaxWords": 4,
    "hookMaxChars": 22,
    "maxPageDur": 2.4,
    "text": "#1E2229",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#14A396"
  },
  "grade": {
    "sat": 1.04,
    "con": 1.02,
    "bri": 1.04,
    "warm": 0.03,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.04,
    "punchDur": 0.5,
    "relaxDur": 1.4,
    "breathe": 0.01,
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
    "bed": "bento",
    "music_db": -20,
    "sfx_db": -10,
    "punch_sfx": "tile",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "tile",
      "gain_db": -20,
      "min_gap": 2.0,
      "pitch": 1.3
    },
    "start_sfx": [
      {
        "t": 0.05,
        "kind": "flip",
        "gain_db": -15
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
    "UbinPage": "top",
    "Hitung": "above",
    "Pasangan": "above",
    "Batang": "above",
    "Kata": "above",
    "Ladang": "above"
  },
  "hide_captions": [
    "UbinPage",
    "Kata",
    "Ladang",
    "Batang"
  ],
  "lint": {
    "items": [
      "UbinPage"
    ],
    "silent": [],
    "takeover": {
      "UbinPage": {}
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
    "UbinPage": [
      {
        "each": "items",
        "at": "at",
        "kind": "flip",
        "gain_db": -14
      },
      {
        "each": "items",
        "at": "at",
        "kind": "tile",
        "gain_db": -10,
        "offset": 0.3
      }
    ],
    "Hitung": [
      {
        "at": "at",
        "kind": "flip",
        "gain_db": -14
      },
      {
        "at": "at",
        "kind": "ratchet",
        "gain_db": -18,
        "offset": 0.12,
        "dur": 0.8
      },
      {
        "at": "at",
        "kind": "tile",
        "gain_db": -10,
        "offset": 0.95,
        "pitch": 0.9
      }
    ],
    "Pasangan": [
      {
        "at": "at",
        "kind": "tile",
        "gain_db": -10
      },
      {
        "at": "text2At",
        "kind": "tile",
        "gain_db": -10,
        "pitch": 1.15
      },
      {
        "at": "text2At",
        "kind": "click",
        "gain_db": -13,
        "offset": 0.45
      }
    ],
    "Batang": [
      {
        "at": "at",
        "kind": "flip",
        "gain_db": -14
      },
      {
        "at": "at",
        "kind": "tick",
        "gain_db": -20,
        "offset": 0.4
      },
      {
        "at": "text2At",
        "kind": "scribble",
        "gain_db": -16,
        "dur": 0.4
      }
    ],
    "Kata": [
      {
        "at": "kickerAt",
        "kind": "scribble",
        "gain_db": -16,
        "dur": 0.35
      },
      {
        "at": "at",
        "kind": "tile",
        "gain_db": -9
      },
      {
        "at": "at",
        "kind": "swish",
        "gain_db": -17,
        "offset": 0.2,
        "dur": 0.3
      }
    ],
    "Ladang": [
      {
        "at": "start",
        "kind": "flip",
        "gain_db": -14
      },
      {
        "at": "at",
        "kind": "twinkle",
        "gain_db": -17
      },
      {
        "at": "text2At",
        "kind": "tile",
        "gain_db": -12,
        "pitch": 1.1
      }
    ]
  },
  "finish": {
    "grain": 0.0,
    "vignette": 0.0
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "tiles",
    "shot": "cut",
    "flash": "#F3EDE3"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠