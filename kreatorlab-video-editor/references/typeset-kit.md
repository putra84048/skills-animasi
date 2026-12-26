# TYPESET kit (v4.1)

Code: `assets/remotion/src/styles/typeset.jsx` (style pack: `OVERLAYS` = `TypePage`, `TypeBlur`, `WordScatter`;
`CAPTIONS` = `stack`). Style rules and the beat recipe: `styles/typeset.md`; worked plan:
`assets/examples/typeset.creative.json`. Every element renders in every style, coloured by that style's tokens
(`colors.page / pageInk / dark / darkInk / accent / accentSoft / muted`, fonts `body` (sans), `serif`, `display`
(heavy), `script`).

Layers, caption hiding and sounds come from the style-config: `TypePage` `top`, `TypeBlur` and `WordScatter`
`above`; captions step aside during all three.

**Text rule**: every page line, tag, specimen item and scattered word is spoken in the video (a contiguous piece of
the sentence). Inside text rows: `*accent*`, `_serif italic_`, `~muted~`.

## Stack captions (`captions.variant: "stack"`)
Per page: words before the key small (`small` 50 px, Geist 500) above the key's left half; the key (the page's
emphasis run from `emphasize`) big in serif italic (`size` 150, `hookSize` 162, colour `captions.key`); the words
after it tucked under its right half at 94 %. A page with no key is one line (`plain` 54 px). Over a `Cutout` field
the key turns white (`keyOnField`). Give each phrase its own page with `captions.breaks` (`["w:4", "w:8", ...]`) or a
key run can split across two pages. Move captions for a window with a zone: `{"from", "to", "y": 560}` (above the head
when a title has left a field beat).

## TypePage - the page
```json
{"type": "TypePage", "start": "w:16-0.3", "end": "w:26+0.3", "tone": "light" | "dark", "y": 930, "gap": 34,
 "layout": "card",
 "rows": [
   {"kind": "text", "text": "_kenapa_ bisa begitu?", "at": "w:16", "size": 100, "font": "sans" | "serif" | "heavy" | "script", "color": "ink" | "key" | "muted" | "#hex"},
   {"kind": "face", "size": 660, "radius": 0.13,
    "tags": [{"text": "karena orang", "at": "w:19", "side": "left"}, {"text": "nggak peduli", "at": "w:21", "side": "right"}],
    "note": {"text": "seberapa mahal kameramu", "at": "w:23"}, "name": {"text": "<user's name>", "at": "w:2", "copy": "user"}},
   {"kind": "icons", "items": [{"name": "camera", "at": "w:30"}], "size": 118},
   {"kind": "frames", "items": [{"frame": 2.0, "at": "w:45"}, {"frame": 12.5, "at": "w:46"}], "w": 300, "h": 410},
   {"kind": "spec", "label": "yaitu karena", "labelAt": "w:57", "size": 140, "font": "serif", "color": "ink",
    "items": [{"text": "ceritanya menarik", "at": "w:59"}, {"text": "editingnya pas", "at": "w:61"}]}
 ],
 "enter": "card" | "fade", "exit": "card" | "fade", "enterDur": 0.8, "exitDur": 0.75}
```
- With a `face` row the footage folds into the rounded card (0.8 s) and grows back (0.75 s); words wait for the fold
  and leave before the unfold. Without one the page fades (0.45 / 0.42 s). Give a card page ≥ 1.6 s.
- `tags`: left tags sit on the card's top edge, right tags under its bottom edge (never colliding). `note`: small white
  line inside the card over the shirt. `name`: script name over the card's lower-left corner - user copy only.
- `frames`: the speaker's own frames (`frame` = source seconds) or the user's photos (`src`), 2-4 cards.
- `spec`: items replace each other (blur out up / blur in), numbered 01, 02, 03 in the accent. Dark pages read as a
  type specimen; `color: "ink"` sets the words in the page ink (white on dark).
- `layout` is free text: give each page in a video its own (`card`, `shout`, `frames`, `spec`) so the planner does not
  read them as one repeated look.
- Never start a full-frame `TypePage` while a `TypeBlur` is still visible (the card would un-blur in one frame): end
  the blur at the page's `start`.

## TypeBlur - the soft beat
```json
{"type": "TypeBlur", "start": "w:12", "end": "w:16-0.3", "zoom": 1.05, "blur": 26, "wash": 0.55, "tone": "light" | "dark",
 "inDur": 0.6, "outDur": 0.5, "y": 900,
 "lines": [{"text": "tetap", "at": "w:13", "size": 62}, {"text": "sepi", "at": "w:14", "size": 250, "font": "serif", "color": "key"}]}
```
1.2-2 s; 2-4 words (the planner asks ~0.5 s of reading per word).

## WordScatter - the closing words
```json
{"type": "WordScatter", "start": "w:98-0.1", "end": "t:999",
 "items": [{"text": "nggak mau", "at": "w:98", "dx": -0.4, "dy": 0.62, "size": 104, "font": "serif"},
           {"text": "berhenti", "at": "w:100", "dx": 0.15, "dy": 0.95, "size": 170, "font": "serif", "color": "soft"},
           {"text": "nonton.", "at": "w:101", "dx": 0.55, "dy": 1.22, "size": 50}]}
```
`dx` / `dy` are offsets of each word's centre from the face centre in face heights (positive `dy` = below the face).
Keep the lowest word above the bottom safe zone (≈ y 1500). 1-4 key words only - the rest stays in the captions.

## Field beats (background cut out)
`Cutout` `bg: "poster"` + a `DepthText` stack behind the speaker - see `styles/typeset.md` → "Field beats" for the
exact settings (violet `#5B33E6 → #170A45`, `rings: false`, `shrink: 0.8`, `openDur` 0.6 / `closeDur` 0.5 /
`ease: "sine"`, serif line `look: "bloom"` `tone: "accentSoft"`, heavy line `look: "lift"` `tone: "paper"` `echo` 2-3).
The step back (`shrink`) starts after the field covers the frame and is undone in the last ~1.1 s: let the heavy word
land ≥ 1.2 s before that, or end the field under the next `TypePage` so the step forward is hidden. `BadgeOrbit` with
white badges (`tone: "accent"`) follows the stepped-back head.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠