# Style: BERKAS · `berkas`

> The talk becomes a case file on a desk under a warm lamp: every line types onto a torn strip of paper, a key word
> waits under a black redaction bar and is revealed in red the moment it is said, a manila folder tab names the case,
> rubber stamps land on the turning points, and full pages put the story on a cork board (the speaker pinned up as a
> live polaroid, index cards and red string) or open a folder to a typed report that gets circled and stamped.
> Slow, low music of tape-warm keys; typewriter, stamp, pin and paper sounds. The paper language is our own ARSIP look.

**Use for** stories about real people (a rise, a fall, a comeback), "kisah nyata", mysteries and "fakta di balik …",
investigations, case studies of companies, history told as evidence, lessons from failure.
**Not for** upbeat tips and how-to lists (→ MISI), comedy, quiet grief (→ SAYUP).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Courier Prime bold (everything typed: captions, cards, reports) · Anton (stamps, CAPS only) · Ms Madi
  (one handwritten name on the polaroid).
- **Colour**: the footage warm and a little desaturated, a desk-lamp glow from the upper right and a brown vignette,
  film grain. Paper `#F3EBDC`, ink `#221C16`, stamp and string red `#B3261E`, manila `#D9B979`, cork.
- **Motion**: paper moves like paper: tossed in, it turns flat as it lands; stamps fall and shake once; letters type at
  a steady rate, a hair off the line. No glow, no neon, no bounce.
- **Cuts**: full pages are tossed in from the left like a sheet onto the desk and leave to the right (`pod.cut` `paper`).

## Captions - `berkas`
Each page is typed on a torn paper strip (taped on top) centred on the caption line, the letters of every word typing
in on its own time. An emphasised word (`emphasize`) sits under a black redaction bar until it is spoken, then the bar
peels off and the word shows in red: 3-7 per 30 s, the names, numbers and turning words.

## Elements (pack `src/styles/berkas.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| Whose story / what case this is | `CaseTag` {title, sub, no, stamp, stampAt} top-left | 2.5-4 s, 0-1, early; `stamp` one word that sums the case (BANGKRUT, LUNAS, DITOLAK) |
| A turning point said in one word (jatuh, bangkrut, berhasil) | `Stamp` {text, sub, at} under the face | 1.2-2 s, 1-3 per video, each a different word |
| Several facts about one person / the pieces of a story | `BoardPage` {title, items [{text, sub, at, from}]} | 3.5-6 s, 0-1; 2-5 cards, each on its word; `from` runs the string from another card |
| What happened step by step, the evidence, the lessons | `FilePage` {title, lines [{text, at}], circleAt, circle {line}, stampAt, stamp {text, sub}} | 3.5-6 s, 0-1; 2-5 lines, the circle on the line that matters, the stamp on the verdict |

## Beat recipe (30-45 s)
HOOK talking with the CaseTag → a STAMP on the first fall → BOARD of what it cost (who lent, what was sold) →
talking → FILE of what it taught, or a STAMP on the comeback → close on the speaker.

## Never
A real person's name misspelled or guessed: only names the user confirms or the transcript has clearly, otherwise a
role (MENTOR, PENDIRI) and cut a misheard name out of the captions (`remove_words`) · documents that pass for real ones
(no real logos, seals, police or court marks, ID numbers) · more than 2 full pages in 30 s · two full pages in a row ·
stamps on every sentence · gore or crime-scene imagery.

```json style-config
{
  "id": "berkas",
  "fit": "crop",
  "colors": {
    "bg": "#17120E",
    "paper": "#F3EBDC",
    "ink": "#221C16",
    "muted": "#8C7E6C",
    "soft": "#3A2E24",
    "line": "#6A5D4F",
    "accent": "#B3261E",
    "accent2": "#D9B979",
    "danger": "#B3261E",
    "tag": "#D9B979",
    "tagEdge": "#221C16",
    "board": "#A87B4D",
    "grid": "rgba(34,28,22,0.05)",
    "glow1": "rgba(255,186,110,0.10)",
    "glow2": "rgba(179,38,30,0.06)",
    "page": "#F3EBDC",
    "pageInk": "#221C16",
    "dark": "#17120E",
    "darkInk": "#F3EBDC",
    "key": "#B3261E",
    "key2": "#B3261E",
    "box": "#F3EBDC",
    "boxInk": "#221C16",
    "pageKey": "#B3261E",
    "crimson": "#B3261E",
    "neon": "#E0392D",
    "label": "#B3261E"
  },
  "fonts": {
    "head": "CourierPrime",
    "body": "CourierPrime",
    "bodyWeight": 700,
    "ui": "CourierPrime",
    "display": "Anton",
    "displayWeight": 400,
    "serif": "CourierPrime",
    "serifWeight": 700,
    "accent": "MsMadi",
    "mono": "CourierPrime",
    "tag": "CourierPrime",
    "tagWeight": 700,
    "headWeight": 700
  },
  "captions": {
    "variant": "berkas",
    "size": 64,
    "hookSize": 64,
    "small": 40,
    "plain": 48,
    "weight": 700,
    "radius": 0,
    "maxWords": 6,
    "maxChars": 30,
    "hookMaxWords": 5,
    "hookMaxChars": 26,
    "maxPageDur": 2.6,
    "text": "#221C16",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#B3261E"
  },
  "grade": {
    "sat": 0.9,
    "con": 1.08,
    "bri": 0.98,
    "warm": 0.09,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.04,
    "punchDur": 0.6,
    "relaxDur": 1.4,
    "breathe": 0.006,
    "drift": 0,
    "push": 0.025,
    "smooth": true,
    "ease": "sine",
    "pushEase": "sine"
  },
  "wipe": {
    "band": 120,
    "skew": 0
  },
  "sound": {
    "bed": "case",
    "music_db": -22,
    "sfx_db": -9,
    "punch_sfx": "typekey",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "swipe",
      "gain_db": -24,
      "min_gap": 1.6
    },
    "start_sfx": [
      {
        "t": 0.1,
        "kind": "carriage",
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
    "FilePage": "top"
  },
  "hide_captions": [
    "BoardPage",
    "FilePage"
  ],
  "lint": {
    "items": [
      "BoardPage",
      "FilePage"
    ],
    "silent": [
      "Stamp",
      "CaseTag"
    ],
    "takeover": {
      "BoardPage": {},
      "FilePage": {}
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
    ]
  },
  "finish": {
    "grain": 0.045,
    "vignette": 0.2
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "paper",
    "shot": "cut"
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠