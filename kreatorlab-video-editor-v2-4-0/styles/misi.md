# Style: MISI · `misi`

> The speaker plays the hero of a 16-bit RPG: the words type into a game dialog box, an LV / HP / XP window fills a
> cell on every key word, the advice becomes a quest log whose boxes tick on their words, a LEVEL UP! banner lands on
> the payoff, and full pixel-art pages (a title screen, a menu choice, a stat screen, a world map that builds itself)
> come in with a pixel-block transition. Chip-tune music and sounds made for it. The pixel language is our own PIKSEL look.

**Use for** tips and habits, self-improvement ("naik level"), learning a skill step by step, gaming and tech talk,
"cara ...", "3 hal yang ...", progress stories (from zero to something).
**Not for** grief, serious news, quiet reflection (→ RENUNG / SAYUP), stories about real people's failures (→ BERKAS).
**Recommended settings** editing_intensity medium · sound_effects medium · visual_overlays moderate.

## Look
- **Type**: Press Start 2P (UI, numbers, titles: always CAPS) · Pixelify Sans (dialog, labels, items).
- **Colour**: the footage stays natural with a light navy vignette; UI in the PIKSEL-16 palette: royal-blue windows
  with white rims, gold `#FFD47C` key words, berry and coral accents. Never gradients or soft shadows on the UI.
- **Pixel rules**: whole logical pixels (×4), sprite cycles at 4-8 fps, blinks ≤ 4 Hz, windows open and close
  vertically in steps, pops are two 4-frame holds.
- **Cuts**: full pages come in with the pixel-block transition (`pod.cut` `pixel`: a stepped sweep up, a confirm blip)
  and leave the same way, sweeping down.

## Captions - `misi`
The page types into an RPG dialog box low on the frame (it stays put like a game's): each word's letters type in on
its own time, emphasised words gold, a ▼ blinks when the page is fully said. 2 lines, 3 at most. `captions.name`
adds a name tag (the speaker's name or handle, only if the user gives it).

## HUD (always on, the `misi` layer)
LV + HP + XP window top-left. XP gains one cell per emphasised word (`emphasize`), so emphasis is the game's score:
5-9 key words per 30 s. A `LevelUp` fills the bar, flashes it and raises the LV. Hidden under full pages and the end card.
`"style_overrides": {"hud": false}` hides it; `{"hud": {"lv": 7}}` starts at another level.

## Elements (pack `src/styles/misi.jsx`; props `references/theme-kit.md`)
| Moment | Element | Rule |
|---|---|---|
| A list of things to do, steps, habits | `QuestCard` {title, items [{text, at, doneAt}], clearAt} over the chest | 3-6 s, 0-1; each item on its word, ticks on the word that completes it; QUEST CLEAR only on a real "done" |
| The payoff / the turn ("dan akhirnya…", "naik level") | `LevelUp` {at, text} | 1.5-2 s, 1-2 per video |
| A thing gained (a book, money, a skill) | `ItemGet` {at, item, icon} beside the head | 1.2-1.8 s, 0-2 |
| A chapter, the one word of the clip | `PixelPage` mode `title` {kicker "STAGE 2", title, sub, icon} | 2-3 s, 0-1 |
| Options, "pilih mana", combining things | `PixelPage` mode `choice` {title, options [{text, at, pickAt}], result, resultAt} | 3-5 s, 0-1 |
| Numbers, before/after, levels of a skill | `PixelPage` mode `stats` {title, bars [{label, value, at, num}]} | 3-4.5 s, 0-1 |
| Growth in stages, a journey, "dari … jadi … jadi …" | `PixelPage` mode `map` {title, stops [{text, at, icon}]} (icons brick wall house castle star coin book…) | 3-6 s, 0-1 |

## Beat recipe (30-45 s)
HOOK talking (dialog + HUD) → ITEM or QUEST on the first concrete point → talking (XP filling on key words) →
PIXEL PAGE (choice / stats / map) on the core idea → LEVEL UP on the payoff → close on the speaker.

## Never
More than 2 full pages in 30 s · two full pages in a row · LEVEL UP without a real payoff · emoji · blur or soft
shadows on the UI · copying a real game's characters, screens, sprites or music.

```json style-config
{
  "id": "misi",
  "fit": "crop",
  "colors": {
    "bg": "#171A30",
    "paper": "#F7F3EA",
    "ink": "#171A30",
    "muted": "#9BB3C5",
    "soft": "#363E5C",
    "line": "#5A6F8B",
    "accent": "#FFD47C",
    "accent2": "#BC4258",
    "danger": "#BC4258",
    "tag": "#4062D0",
    "tagEdge": "#F7F3EA",
    "board": "#2B3A76",
    "grid": "rgba(23,26,48,0.05)",
    "glow1": "rgba(70,172,244,0.10)",
    "glow2": "rgba(255,212,124,0.06)",
    "page": "#171A30",
    "pageInk": "#F7F3EA",
    "dark": "#171A30",
    "darkInk": "#F7F3EA",
    "key": "#FFD47C",
    "key2": "#FFD47C",
    "box": "#4062D0",
    "boxInk": "#F7F3EA",
    "pageKey": "#FFD47C",
    "crimson": "#BC4258",
    "neon": "#46ACF4",
    "label": "#BC4258"
  },
  "fonts": {
    "head": "PressStart2P",
    "body": "PixelifySans",
    "bodyWeight": 600,
    "ui": "PressStart2P",
    "display": "PressStart2P",
    "displayWeight": 400,
    "serif": "PixelifySans",
    "serifWeight": 600,
    "accent": "PixelifySans",
    "mono": "PressStart2P",
    "tag": "PressStart2P",
    "tagWeight": 400,
    "headWeight": 400
  },
  "captions": {
    "variant": "misi",
    "size": 60,
    "hookSize": 60,
    "small": 40,
    "plain": 48,
    "weight": 600,
    "radius": 0,
    "maxWords": 7,
    "maxChars": 34,
    "hookMaxWords": 6,
    "hookMaxChars": 30,
    "maxPageDur": 2.8,
    "text": "#F7F3EA",
    "glow": 0.0,
    "shade": 0.0,
    "key": "#FFD47C",
    "boxY": 0.69
  },
  "grade": {
    "sat": 1.06,
    "con": 1.06,
    "bri": 1.01,
    "warm": -0.02,
    "rawSat": 1.0,
    "rawCon": 1.0,
    "rawBri": 1.0
  },
  "camera": {
    "talk": 1.0,
    "close": 1.1,
    "jumpZoom": 1.08,
    "punch": 0.05,
    "punchDur": 0.6,
    "relaxDur": 1.4,
    "breathe": 0.008,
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
    "bed": "quest",
    "music_db": -21,
    "sfx_db": -9,
    "punch_sfx": "select",
    "emph_pop": false,
    "emph_sfx": {
      "kind": "coin",
      "gain_db": -21,
      "min_gap": 1.8
    },
    "start_sfx": [
      {
        "t": 0.12,
        "kind": "confirm",
        "gain_db": -14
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
    "QuestCard": "above",
    "LevelUp": "above",
    "ItemGet": "above",
    "PixelPage": "top"
  },
  "hide_captions": [
    "PixelPage"
  ],
  "lint": {
    "items": [
      "QuestCard",
      "PixelPage"
    ],
    "silent": [
      "ItemGet",
      "LevelUp"
    ],
    "takeover": {
      "PixelPage": {}
    }
  },
  "overlay_sfx": {
    "QuestCard": [
      {
        "at": "start",
        "kind": "select",
        "gain_db": -11
      },
      {
        "each": "items",
        "at": "at",
        "kind": "blip",
        "gain_db": -13
      },
      {
        "each": "items",
        "at": "doneAt",
        "kind": "coin",
        "gain_db": -9
      },
      {
        "at": "clearAt",
        "kind": "fanfare",
        "gain_db": -8
      }
    ],
    "LevelUp": [
      {
        "at": "at",
        "kind": "levelup",
        "gain_db": -7
      }
    ],
    "ItemGet": [
      {
        "at": "at",
        "kind": "item",
        "gain_db": -8
      }
    ],
    "PixelPage": [
      {
        "at": "titleAt",
        "kind": "blip",
        "gain_db": -12
      },
      {
        "at": "iconAt",
        "kind": "jump",
        "gain_db": -9
      },
      {
        "at": "subAt",
        "kind": "blip",
        "gain_db": -13
      },
      {
        "each": "options",
        "at": "at",
        "kind": "blip",
        "gain_db": -13
      },
      {
        "each": "options",
        "at": "pickAt",
        "kind": "confirm",
        "gain_db": -8
      },
      {
        "at": "resultAt",
        "kind": "fanfare",
        "gain_db": -9
      },
      {
        "each": "bars",
        "at": "at",
        "kind": "select",
        "gain_db": -11
      },
      {
        "each": "stops",
        "at": "at",
        "kind": "jump",
        "gain_db": -8
      }
    ]
  },
  "finish": {
    "grain": 0.02,
    "vignette": 0.12
  },
  "defaults": {
    "sound_effects": "medium",
    "editing_intensity": "medium",
    "visual_overlays": "moderate"
  },
  "pod": {
    "cut": "pixel",
    "shot": "cut"
  },
  "hud": {
    "lv": 1,
    "cells": 5
  }
}
```
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠