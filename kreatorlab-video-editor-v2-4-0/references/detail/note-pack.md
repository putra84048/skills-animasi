# Note pack (NOTED) — creative.json

Detail for `creative-plan.md`. Open when using HeadNote, NoteTags, NoteBoard, NoteClips, BigNote, or the `note` caption look.

## NOTE PACK: explanations above the head (NOTED, v3.10)

A page of notes stuck around the speaker: a mono label that types the topic, strips of masking tape laid on each spoken
word, a ruled index card taped over the blurred frame for a real list, the user's clips taped around the head, one huge
highlighted word. Every element renders in every style (fonts and colours fall back to the style's own). All text is
spoken words or user copy, 1–3 words per strip.

| type | What it is | Key params |
|---|---|---|
| `HeadNote` | a small Geist Mono label (uppercase, wide tracking) that TYPES itself above the head with a block caret: the topic of the section. `mode: "new"` (default) erases the line with a fast backspace and types the new text; `mode: "add"` types `  ·  ` + the new item, so a spoken list grows ("A · B · C"). Default layer `above`. Ink on light walls / paper on dark ones (`tone: "auto"`), white with a glass pill over full-frame `BRoll`, white over a `NoteBoard` | `items: [{text, at, mode}]` (or `text` + `at`), `anchor` `top` (fixed `y`, default 300 - keep ≥ 270) / `face` (`lift` 1.45 × face height above the face centre), `x`, `align` center/left, `size` (32), `weight` (560), `track` (0.2 em), `tone`, `cps` (26 characters/s), `caret` (true), `dot` (accent dot before the text), `pill` (true/false; auto over b-roll), `sep` |
| `NoteTags` | strips of masking tape with torn ends LAID on the frame left → right on their words (then pressed), following the face; `outline` labels drop and turn into place instead. `strikeAt` draws a marker-red line through a strip (the idea is dropped) and dims it. Optional mono `label` over the group and `pointer` (a hairline from the group to the hair - or to the chin from a `chest` group - with a dot: an annotation). Default layer `below` | `items: [{text, at, until?, tone?, rot?, strikeAt?}]` (2–5), `slot` `above` (default) / `above-left` / `above-right` / `left` / `right` / `chest` (or fixed `x`,`y` centre), `dx`, `dy`, `dir` row/column (column on left/right), `maxW` (820), `size` (46-50), `gap`, `surface` `paper` (cream tape, default) / `accent` (highlighter-yellow tape) / `ink` (black tape) / `outline` (dark glass + marker-red outline, white text: questions, steps), per-item `tone` (same names: one yellow strip for the answer), `label`, `labelAt`, `pointer`, `align` |
| `NoteBoard` | a ruled index card (blue rules, red margin, a strip of tape on top) rising over the frame while the frame behind it blurs and dims - the speaker keeps moving behind the blur. A mono heading types in and gets a highlighter stroke, group labels type with a red bullet, every line is numbered (01, 02…) and typed on its word with a caret, `strikeAt` crosses the lines out in a quick stagger. Captions stay white on the dimmed frame; automatic punch-ins and cut transitions skip its seconds. Default layer `below` | `title`, `titleAt`, `groups: [{label?, at?, items: [{text, at, sub?, strikeAt?}]}]` (or `items`; 2–8 lines, 1–5 words each, 1–3 groups; `sub` = a mono note after the line), `strikeAt`, `y` (330, top of the card), `size` (60), `w` (900), `x`, `numbers` (true), `backdrop` (true), `blur` (26), `dim` (0.46), `push` (0.015), `cps` (30) - keep the card's bottom above the captions (~1100) |
| `NoteClips` | the user's own clips or photos taped as cards around the head - 3 cards: left of the head, above it, right of it (2: left + right, 1: above; the middle card shrinks to fit the headroom), a thin white border, a strip of tape on top, a tape label under each, dropping in with motion blur and floating; each clip plays from its `from` when its card lands | `items: [{src (the user's clip/photo path) \| frame (source seconds of the speaker's own footage), from (s), label, at, until?, tilt?}]`, `w` (230), `h` (300), `size` (label, 34), `frame: false`, `tape: false` |
| `BigNote` | the hook word written like a note: one huge Inter Tight Black word comes into focus, then a highlighter stroke is drawn behind it (`mark: "highlight"`), or a marker-red circle around it (`"circle"`) or a double underline (`"underline"`); a mono kicker types above it, or beside it as a margin note with a drawn arrow (`kickerPos: "right"` / `"left"`, auto-sized to stay inside the frame). Captions hide while it shows the spoken words. Default layer `below`; `behind` lets the head cover its lower part | `text` (1–2 spoken words), `at`, `kicker`, `kickerAt`, `kickerPos` (above / right / left), `kickerSize` (30), `size` (220-300, auto-fits the width), `x`, `y` (centre of the word, ~440-500 above the head), `tone` (auto / ink / paper / accent2 / #hex), `mark`, `markAt`, `case` (none / upper / lower), `layer` |

Placement: notes live in the headroom (y ≈ 270 → the hair) and beside the head; never on the eyes or mouth. One focal note
at a time: a `HeadNote` plus one `NoteTags` group (or one `BigNote`) is the maximum together; a `NoteBoard` replaces
everything else.

```jsonc
// schema only - placeholder words; every real plan uses its own transcript
{"type": "HeadNote", "start": "w:3-0.1", "end": "w:20", "items": [{"text": "nama model", "at": "w:3"}, {"text": "kecil", "at": "w:9", "mode": "new"}, {"text": "besar", "at": "w:10", "mode": "add"}]}
{"type": "BigNote", "start": "w:5-0.2", "end": "w:9", "text": "gratis", "at": "w:5", "kicker": "semua fiturnya", "kickerAt": "w:7", "kickerPos": "right", "y": 450, "layer": "behind"}
{"type": "NoteTags", "start": "w:24", "end": "w:31", "label": "dulu", "pointer": true,
 "items": [{"text": "manual", "at": "w:25", "strikeAt": "w:28"}, {"text": "chat doang", "at": "w:29", "tone": "accent"}]}
{"type": "NoteTags", "start": "w:40", "end": "w:46", "slot": "right", "surface": "outline", "items": [{"text": "gimana caranya?", "at": "w:41"}, {"text": "tentukan tugas", "at": "w:44"}]}
{"type": "NoteBoard", "start": "w:50-0.05", "end": "w:66+0.3", "title": "per hari ini", "strikeAt": "w:65",
 "groups": [{"label": "kelas", "items": [{"text": "junior", "at": "w:52"}, {"text": "senior", "at": "w:54", "sub": "kelas besar"}]}]}
{"type": "NoteClips", "start": "w:70", "end": "w:80", "items": [{"src": "/mnt/user-data/uploads/klip1.mp4", "label": "horor", "at": "w:71"}, {"src": "/mnt/user-data/uploads/foto2.jpg", "label": "sejarah", "at": "w:73"}]}
```

Captions look `note` (NOTED default): Geist in sentence case with punctuation, words fade in out of a soft blur, emphasis =
a yellow highlighter stroke drawn behind the word (the word turns ink). A caption zone with `"tone": "ink"` renders the
boxless looks (`note`, `reel`, `poster`, `lumen`, `type`, `clean`) in ink without a shadow - for a light surface you put
behind the captions yourself.
