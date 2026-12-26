# Zoom kit (v4.2) - MARKER, GRAPHITE, INTERFACE, PRESS

Code: `assets/remotion/src/styles/zoomkit.js` (maths), `zoomfx.jsx` (`TextZoom`), `marker.jsx` (`VoidPage`,
`SerifDrift`, captions `mark`), `graphite.jsx` (`DeckPage`, `ChipPop`), `interface.jsx` (`AppPage`, `Notif`, captions
`soft`), `press.jsx` (`PressPage`, captions `drift`). Style rules and beat recipes: `styles/<id>.md`; worked plans:
`assets/examples/{marker,graphite,interface,press}.creative.json`. Every element renders in every style, coloured by
that style's tokens (`colors.page / pageInk / dark / darkInk / key / pageKey / hi / hiInk / muted / card`, fonts `body`,
`display`, `serif`).

Layers, caption hiding and sounds come from the style-configs: pages and `TextZoom` `top`, `SerifDrift` / `Notif`
`above`, `ChipPop` `below`; captions step aside for pages, `TextZoom` and `SerifDrift`. `ChipPop` and `Notif` sit near
the caption zone: add `"hide_captions": "window"` to them when they overlap it.

**Text rule**: every line, number, bubble, query, chip and headline is spoken in the video (a contiguous piece of the
sentence). **Motion rule**: sine and exponential moves only, transitions ≥ 0.35 s, a page keeps a slow push so it is
never a frozen picture, and a push runs on into a dive (no scale snap).

## The "zoom into the text" device
The camera aims at the fattest stroke of the word (found by measuring the real glyphs), accelerates into it and the
stroke grows until it covers the frame. What happens then is the `reveal`:
- `"through"` (`TextZoom`, `DeckPage` dive - GRAPHITE's default): while the camera dives, the letters stop being a
  colour and become a window onto the sharp footage; the overlay ends the moment the stroke covers the frame, so the
  dive lands ON the next shot. **Set the overlay `end` to the landing** (`diveAt + diveDur`). The planner then adds a
  landing push to the camera by itself: the shot waits slightly wide while it is covered, pushes in ~3 % as the dive
  lands and relaxes (`"auto_landing": false` at the top level, or `"landing": false` on the overlay, switches it off;
  hand-written `camera` keys around the landing win).
- `"fade"` / `"iris"` (`TextZoom`, `VoidPage`, `AppPage`): the frame becomes the word's colour, which then dissolves /
  opens from the centre onto the next shot. **Set `end` to the landing + 0.45 s.**
Use one family of reveal per video. Dive ≤ 2-3 times per video, never twice within 6 s, and only into a word or number
that was just said.

## TextZoom - one spoken word, big, then the dive
```json
{"type": "TextZoom", "start": "w:86-0.3", "end": "w:88e+0.89", "text": "tertunda", "at": "w:88",
 "size": 260, "font": "display" | "serif" | "sans", "upper": true, "color": "paper" | "key" | "ink" | "#hex",
 "lead": {"text": "tapi terus", "at": "w:86", "size": 54}, "sub": {"text": "bisa begitu?", "at": "w:17", "size": 58, "font": "serif"},
 "wash": "dark" | "light" | "none", "washOp": 0.6, "blur": 16, "y": 880,
 "diveAt": "w:88e+0.05", "diveDur": 0.82, "reveal": "fade" | "iris" | "through"}
```
The frame softens under a wash of the page colour, `lead` (a small spoken line above) and `sub` (below) fade before
the dive, the word (1-3 words, auto-fitted to the width) lands on `at`. Give the word ≥ 0.45 s on screen before
`diveAt`. `wash: "light"` + `color: "#hex"` for light styles.

## MARKER
**`mark` captions** (`captions.variant: "mark"`): Inter Tight 800, `size` 68, `hookSize` 80; the emphasis run is swept
by a flat highlighter bar (`colors.hi`, text `colors.hiInk`).

**VoidPage** - the near-black page
```json
{"type": "VoidPage", "start": "w:20-0.3", "end": "w:31e+1.3", "y": 900, "x": 96, "align": "left" | "center", "gap": 18,
 "lines": [{"text": "karena orang", "at": "w:20", "size": 96, "font": "sans" | "serif" | "display", "hl": true, "color": "paper" | "key" | "muted" | "#hex"}],
 "icon": {"name": "camera", "at": "w:22", "size": 210},
 "exit": "fade" | "dive", "exitDur": 0.45,
 "dive": {"line": 2, "word": 0, "at": "w:31e+0.1", "dur": 0.85, "reveal": "fade" | "iris"}}
```
Lines are set left, one under the other; `hl` sweeps the line with the highlighter on its word (`false` = plain, the
default for serif lines). One line icon (see the Reels kit icon list). `dive.line` / `dive.word` pick the word (default:
the last line, its fattest word). A closing page: `"end": "t:999", "exitDur": 0`.

**SerifDrift** - huge serif-italic words over the speaker
```json
{"type": "SerifDrift", "start": "w:9-0.2", "end": "w:12e+0.4", "lines": [{"text": "tetap sepi", "at": "w:9"}, {"text": "penontonnya", "at": "w:11"}],
 "size": 230, "y": 1340, "color": "paper" | "key" | "#hex", "speed": 14}
```
One or two lines drifting sideways at `speed` px/s across the lower frame; keep them below the face.

## GRAPHITE
Captions: the Reels kit's `duo`.

**DeckPage** - the graphite page
```json
{"type": "DeckPage", "start": "w:8-0.25", "end": "w:31-0.02", "y": 880, "gap": 40,
 "rows": [
   {"kind": "text", "text": "coba kita *hitung*", "at": "w:8", "size": 72, "font": "sans" | "display", "color": "ink" | "key" | "muted"},
   {"kind": "count", "from": 0, "to": 24, "at": "w:13", "dur": 0.9, "size": 380, "prefix": "", "suffix": "", "unit": "jam", "unitAt": "w:14"},
   {"kind": "bar", "total": 24, "w": 920, "h": 86, "items": [{"value": 8, "text": "tidur", "sub": "8 jam", "at": "w:15", "tone": "seg" | "paper" | "key"}]},
   {"kind": "chips", "size": 44, "items": [{"icon": "bed", "text": "istirahat", "at": "w:60", "tone": "key"}]},
   {"kind": "orbit", "size": 600, "icon": "clock", "items": [{"icon": "bed", "at": "w:60"}]}
 ],
 "enter": "zoom" | "fade" | "cut", "exit": "zoom" | "fade" | "dive" | "cut", "zoom": 1.7, "enterDur": 0.8, "exitDur": 0.75,
 "dive": {"row": 1, "at": "w:48e-0.05", "dur": 0.85, "reveal": "through" | "fade" | "iris"}}
```
- `enter` / `exit` `"zoom"` (default): one camera move through two pictures - the shot scales up toward the speaker
  with speed blur and darkens into the page while the rows scale up into place on the same curve; the exit is the same
  move backwards and ends pixel-identical to the footage. `"iris"` still exists but is not used by the style.
- Text rows: `*key*` (heavy, signal colour), `~muted~`. A row auto-fits the width.
- `count`: changes value at most 10 times a second (a 60 fps counter that changes every frame strobes); `unit` is a
  small spoken word under the number. One `count` per page.
- `bar`: segments fill left to right on their `at`; `value`s are the spoken figures, `total` their sum.
- `dive.row`: a `count` row or a single-font `text` row (`font: "display"`). With `"through"` (default) set the page
  `end` to `dive.at + dive.dur`.
- A closing page: `"end": "t:999", "exit": "cut"`.

**ChipPop** - chips beside the speaker
```json
{"type": "ChipPop", "start": "w:31-0.1", "end": "w:34+0.35", "size": 44, "hide_captions": "window",
 "items": [{"icon": "utensils", "text": "makan", "at": "w:32", "dx": 0.6, "dy": 3.05, "tone": "key"}]}
```
`dx` / `dy` = the chip centre from the face centre, in face heights; the anchor is the face at the overlay's start (it
does not follow the head). Chest = `dy` 2.5-3.9; stagger `dx` left / right. Each chip needs ≥ 0.6 s on screen.

## INTERFACE
**`soft` captions** (`captions.variant: "soft"`): Geist 500, `size` 58; the key word takes `captions.key` and weight 700.

**AppPage** - a generic app screen
```json
{"type": "AppPage", "kind": "chat", "start": "w:12-0.3", "end": "w:30e+1.35", "push": 1.1, "size": 60, "avatar": true,
 "messages": [{"text": "google maps mati?", "at": "w:14", "side": "them"}, {"text": "nyasar dong", "at": "w:18", "side": "me"}],
 "enter": "sheet" | "fade" | "cut", "exit": "sheet" | "fade" | "dive" | "cut",
 "dive": {"into": "bubble" | "word", "at": "w:30e+0.05", "dur": 0.85, "reveal": "iris" | "fade"}}
{"type": "AppPage", "kind": "search", "start": "w:31", "end": "w:44e+0.4", "query": "cara ke kantor", "at": "w:32", "typeDur": 0.9,
 "items": [{"icon": "map", "text": "peta", "sub": "tidak tersedia", "at": "w:36"}], "size": 58}
```
- `"sheet"`: a light sheet rises over the footage (0.7 s) while the picture steps back and dims. The camera keeps
  pushing toward the newest bubble / row (`push` ≤ 1.11).
- chat: `side: "them"` shows typing dots first; `avatar` puts the speaker's live face in the header. ≤ 4 bubbles.
- search: the query types itself letter by letter from `at`; rows arrive on their `at`.
- A page that follows a dive: list it BEFORE the diving page in `overlays`, start it at the flood
  (`dive.at + dive.dur`) with `"enter": "cut"`, so the flood opens onto it.
- Screens stay generic: no real app's logo, colours or name.

**Notif** - a notification over the speaker
```json
{"type": "Notif", "start": "w:3-0.2", "end": "w:8e+0.4", "icon": "wifi-off", "title": "internet", "text": "tiba-tiba mati", "at": "w:3", "textAt": "w:5",
 "y": 150, "tone": "light" | "dark", "hide_captions": "window"}
```

## PRESS
**`drift` captions** (`captions.variant: "drift"`): a small Plus Jakarta line (`small` 54) + the emphasis run in
Instrument Serif Italic (`size` 112, colour `captions.key`); the block sits left, right, centre beside the speaker in
turn. A page with no key is one line (`plain` 58).

**PressPage** - the printed page with the live photograph
```json
{"type": "PressPage", "start": "w:10-0.4", "end": "w:34e+0.6", "headline": "Umur 20 itu aneh", "headlineAt": "w:10",
 "dek": "masih merasa muda banget", "dekAt": "w:16", "lines": [{"text": "tapi dituntut sudah jadi", "at": "w:22"}],
 "photo": "left" | "right", "enter": "photo" | "fade", "exit": "photo" | "fade",
 "headlineSize": 150, "dekSize": 60, "lineSize": 62,
 "cam": [{"at": "w:10", "to": "page" | "headline" | "dek" | "lines" | "photo", "s": 1.2, "dur": 1.0}]}
```
- `"photo"`: the live frame pulls back (1.05 s) into the 9:16 photograph on the page, and at the end the camera pushes
  into the photograph until it is the frame again - both seamless, the photograph is the footage itself.
- The headline is balanced over two lines; grey bars stand in for body text (never invented words); each pull-quote
  line inks in (paper on ink) on its `at`.
- `cam` is optional: without it the camera goes page → headline → dek → lines → photo from the timings, framed so no
  text is cropped.

## QC for these styles
Scan the render for single-frame changes (A-B-A frames) around every dive and page transition, and look at a frame
strip of each dive: the zoom must accelerate evenly, with no flat-colour hold longer than 0.3 s and no frame that
differs from both neighbours.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠