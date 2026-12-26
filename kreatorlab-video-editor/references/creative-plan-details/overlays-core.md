# Core overlays — creative.json detail

Detail for `../creative-plan.md`. Open when using Viewfinder, Badge, KineticTitle, Waveform, Tile, FloatCard, PromptBar, ChatPanel, FilmStrip, EndCard, LowerThird, Steps, Counter, Callout, BRoll, ProgressBar, LightLeak, Burst, Flash, Scrim, TitleCard, Sticker or StickerStack.

---

## overlays

Common fields, the every-style rule, and canvas position rules (`x` centre, `y` top vs centre, safe zone, off
the face): see `../creative-plan.md` § overlays. The table below is only the per-type props.

| type | Purpose | Main props |
|---|---|---|
| `Viewfinder` | camera UI (REC, RAW tag, brackets, timecode) for "raw" moments | `label`, `tcOffset`, `rect` |
| `Badge` | pill with icon + short text | `text`, `icon`, `tone` ink/accent/accent2/paper, `x`, `y`, `size`, `align` |
| `KineticTitle` | stacked headline lines, each animated with a text preset | `x` (centre), `y` (top), `width`, `align`, `fx`, `dim` (0–0.7 darkens the frame behind it), `lines: [{text, at, size, tone, font: "serif", shadow, rot, fx}]`; `fx` = `rise · pop · slam · track · focus · type · cascade · slide` (default from the style). tone `ink` (default) · `paper` · `accent` · `chip` · `accentChip`. **Over footage use `paper` + `shadow: true` or a chip tone**; plain `ink` only on paper/backdrop areas. Captions under it are auto-hidden when it shows the spoken words |
| `Waveform` | the REAL waveform of a source range; removed pauses flash red and collapse | `x`, `y`, `w`, `h`, `cutAt`, `peaks_from: {src_from, src_to, bars}`, `cuts: "auto"`, `label` |
| `Tile` | square icon card (feature lists); can fly into a target on exit | `x`, `y`, `w`, `icon`, `label`, `from` left/right, `exitTo [x,y]`, `iconBg` |
| `FloatCard` | card with icon, title, subtitle; floats | `x`, `y`, `w`, `icon`, `title`, `subtitle`, `subAt`, `tone`, `tilt`, `from` |
| `PromptBar` | stylised prompt input that types and "sends" | `text`, `at`, `typing`, `x`, `y`, `w`, `fontSize` |
| `ChatPanel` | stylised chat: user types in the input, AI replies, progress bars | `x` (centre), `y` (top), `w`, `threadH`, `anchor: "top"`, `messages: [{role, text, at, typing, thinking, progress: {at, dur, label, doneText}}]` |
| `FilmStrip` | thumbnails of the user's own footage sliding in (b-roll / versions) | `y`, `x0`, `thumbW`, `frames_src: [source seconds]` |
| `EndCard` | kicker → two-part wordmark → CTA button. Look follows the style (`style.endcard.variant`): `block` (IMPACT/SYSTEM pill + accent block, display font), `title` (EDITORIAL serif title card, `tone: "light"` over a Scrim), `sticker` (CREATOR POP stickers), `hero` (MOGRAPH MIX kinetic gradient wordmark) | `kicker`, `word1`, `word2`, `button`, `y`, `size`, `chevrons`, `at: {kicker, wordmark, button}`, `shiftAt`, `y2`, `variant`, `tone` |
| `LowerThird` | speaker name + role strip (user-provided, mark `copy: "user"`) | `name`, `role`, `x` (left), `y` (top), `tone` ink/paper, `size` |
| `Steps` | numbered list that builds on each spoken item; current item highlighted | `title`, `items: [{text, at}]`, `x`, `y`, `w`, `fontSize` |
| `Counter` | count-up number (ONLY numbers that were said/written) | `value`, `from`, `prefix`, `suffix`, `label`, `countAt`, `countDur`, `decimals`, `x`, `y`, `fontSize`, `plate` (default dark plate) |
| `Callout` | hand-drawn write-on circle / underline / arrow + optional label | `shape` circle/underline/arrow, `x`, `y`, `w`, `h`, `to: [x, y]` (arrow), `label`, `color`, `stroke`, `drawDur` |
| `BRoll` | the user's OWN extra photo/clip as a cut-away (a clip plays from `from` at the overlay's start) | `src` (uploaded file path), `mode` full/card, `rect`, `enter` zoom/whip/rise/cut, `exit: "cut"` (no exit move: back-to-back clips cut on the words), `kenburns` in/out/left/right, `from` (clip start s), `label`. Full-frame b-roll under the captions: `layer: "below"` |
| `ProgressBar` | thin watch-progress bar at the top (opt-in) | `color`, `h`, `y` |
| `LightLeak` | warm light leak sweep (calm styles, transitions) | `start`, `end`, `dir`, `strength` |
| `Burst` | accent line burst on a hit | `x`, `y`, `at`, `radius`, `count` |
| `Flash` | brief white flash (hard cuts) | `at`, `dur`, `amount` |
| `Scrim` | darkens (and blurs) the footage behind a title; put it on `layer: "below"` | `dim` 0–0.8, `blur` px, `gradient` full/center/bottom/top, `rect` |
| `TitleCard` | EDITORIAL film/magazine title: letter-spaced kicker, hairline rules, serif lines that rack-focus in, optional sub line | `tone` light (over a Scrim) / dark (on paper), `kicker`, `lines: [{text, at, size, italic, accent, font: "sans"}]` or `title`, `sub`, `quote`, `rules`, `x`, `y` (top), `w`, `size` |
| `Sticker` | CREATOR POP die-cut sticker: white outline, hard shadow, peels on with a spin, wobbles | `text` (1–3 words), `icon`, `tone` accent/accent2/mint/coral/paper/ink, `x`, `y` (centre), `rot`, `size`, `maxW` (wrap), `shape` pill/rect |
| `StickerStack` | a spoken list as stickers slapped around the face, one per item on its word (counts as one graphic) | `items: [{text, at, x?, y?, rot?, tone?, icon?}]`, `slots: [[x, y, rot], ...]`, `size`, `maxW`, `tones` |

Icons: `scissors cc sparkle zoom film sound chat play file check send arrowDown arrowRight wand bolt layers wave rec cursor refresh book`.

