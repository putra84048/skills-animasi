# Reels kit (CLEAN · SPOTLIGHT · BOLD · CALM · PODCAST)

Code: `assets/remotion/src/styles/reels.jsx` (+ `line-icons.js`, 130 Lucide line icons, ISC). The kit is a style pack:
it exports `OVERLAYS` (`PageCut`, `BlurBeat`, `IconRow`, `NameStrip`) and `CAPTIONS` (`duo`). Every element renders in
every style, coloured by that style's tokens (`colors.page/pageInk/pageKey/dark/darkInk/key/box/boxInk/muted`,
`reels.{page, glow, shade, iconStroke, iconTone, beatDim}`).

Layers, caption hiding, sounds and lint come from the style-configs (`overlay_layers`, `hide_captions`, `overlay_sfx`,
`lint`): PageCut `top`, BlurBeat `above`, IconRow / NameStrip `below`; captions step aside (with a fade) during PageCut
and BlurBeat.

**Text rule**: every page line, icon label and box word is spoken in the video (a contiguous piece of the sentence).
Markup inside page lines: `*key words*` (key colour), `_serif words_` (Instrument Serif Italic), `~muted words~`.

## PageCut - the cutaway page
```json
{"type": "PageCut", "start": "w:10e+0.05", "end": "w:15+0.45",
 "tone": "light" | "dark",            // style default (reels.page)
 "face": {"size": 400, "pos": 1},     // the footage folds into a circle at row `pos`; omit / false for a text page
 "lines": [{"text": "tiba-tiba,", "at": "w:11", "size": 52, "weight": 600, "color": "muted"},
           {"text": "Google Maps-nya *mati*", "at": "w:12", "size": 84, "font": "display"}],
 "icons": [{"name": "signpost", "at": "w:28", "label": "optional"}], "iconsPos": 1, "iconSize": 120,
 "enter": "shrink" | "fade" | "cut", "exit": "grow" | "fade" | "cut", "y": 845, "gap": 30}
```
- `font`: `sans` (default) | `serif` | `display`; `italic`; `color`: `ink` | `key` | `muted` | hex. Lines auto-fit the
  width - keep each line short (≤ ~28 characters at display sizes) or it shrinks.
- With a face: enter `shrink` (0.8 s fold) / exit `grow` (0.75 s); without: `fade` 0.45 / 0.42 s. The page is opaque
  from its first frame (the folding card is the frame), words wait for the fold and leave before the unfold.
- **Ending on a page**: `"exit": "cut", "end": "t:999"` - it holds to the last frame (a fade at the very end would
  flash the footage back for a few frames).
- 2.5–5 s each, 2–3 per video, at different heights (`y`) so they don't read as a template.

## BlurBeat - the emphasis beat
```json
{"type": "BlurBeat", "start": "w:12-0.05", "end": "w:16+0.05", "text": "tetap sepi", "textAt": "w:13",
 "big": "penontonnya", "bigAt": "w:15", "tone": "box" | "key", "zoom": 1.08, "blur": 18, "y": 902,
 "size": 64, "bigSize": 150, "inDur": 0.5, "outDur": 0.42}
```
The frame pushes in and blurs (sine 0.5 s), dims by `reels.beatDim` (not in `"colour": "original"`), the box phrase
wipes in, the big word lands. 1–2.5 s; when a PageCut follows, end the beat under the page (`end` ≥ the page's fade-in)
so the two dissolve into each other.

## IconRow - line icons above the head
```json
{"type": "IconRow", "start": "w:34-0.1", "end": "w:58e+0.3", "y": 300, "size": 120, "labelSize": 38,
 "tone": "paper" | "ink" | "key", "items": [{"name": "car", "at": "w:35", "label": "driver online"}]}
```
2–4 items, each drawn on its word. Keep `y` ≥ 270 (9:16 safe zone) and above the hair: on a head high in the frame use
`y: 270, size: 100, labelSize: 34`.

## NameStrip
`{"type": "NameStrip", "start": 1.0, "end": 4.0, "name": "…", "role": "…", "copy": "user", "side": "left"}` - only
with a name the user typed.

## Duo captions (`captions.variant: "duo"`)
Small line (`small` 46 px, `smallFont` `sans` | `serif`, `smallItalic`) + the page's emphasis run as the key (`size`,
`hookSize`, `keyCase` `upper` | `asis`, `keyItalic`, `keyTrack`, `keyFont: "serif"` + `keyWeight` (the key in the style's
serif), `glow`, `shade`); the words after the key at 92 % of
the small size. A page without emphasis is one line (`plain` 50 px). Plan the keys with `emphasize` (word indices);
consecutive indices form one key run.

## Icons available
user(s), user-round, users-round, smartphone, laptop, monitor-play, tv, video, camera, film, clapperboard, mic,
headphones, music, play, book, book-open, graduation-cap, school, pencil, brain, lightbulb, sparkles, target, flag,
trophy, medal, crown, rocket, trending-up/down, chart-line, chart-column, percent, calculator, coins, banknote, wallet,
piggy-bank, credit-card, receipt, shopping-cart, store, package, truck, car, bus, bike, plane, map, map-pin, navigation,
compass, route, signpost, globe, house, building, landmark, briefcase, handshake, clock, timer, hourglass,
alarm-clock, calendar, sun, moon, cloud-rain, umbrella, leaf, sprout, mountain, bed, sofa, armchair, bath, shower-head,
utensils, coffee, dumbbell, heart, heart-crack, smile, frown, meh, laugh, eye, hand, thumbs-up, message-circle,
messages-square, mail, phone, bell, wifi, wifi-off, signal, battery-low, zap, flame, gem, diamond, gift, party-popper,
ticket, gamepad-2, key, lock, shield, scale, stethoscope, pill, baby, backpack, wrench, hammer, search, check,
circle-help, triangle-alert, refresh-cw, repeat, rotate-ccw, infinity, star, footprints, activity.
⁠‌‌​‌​‌‌​‌‌‌‌​​​​‌​​‌‌‌​‌​‌‌​​​‌​⁠