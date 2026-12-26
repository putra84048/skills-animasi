# creative.json — core overlays (detail)

Detail for `creative-plan.md`. Open when choosing a core overlay type or checking its props.

## overlays

Common fields: `type`, `start`, `end`, `layer` (`back` | `behind` the speaker | `below` captions | `above`, default above; DepthText and FeedWall default to `behind`), `priority`
(1 essential … 3 decorative; filtered by `visual_overlays`), `sfx: "none"` to mute its default sound,
`copy: "user"` when the text was written by the user (otherwise every word must come from the transcript),
`signature: true` (this element is the video's signature moment), `cues: [{at, kind, gain_db, until}]` (explicit
sounds tied to the element), `hide_captions: true` (hide captions while it shows the spoken words), `scene: true`
(custom full-screen scene: drawn under the captions on the backdrop), `box: [x0, y0, x1, y1]` (custom element's
bounding box so the planner can check face and caption collisions).

**Every overlay renders in every style.** The library is shared: a STORYTELLER `SceneLens` or `SearchStack`, a MOGRAPH
MIX `HeroTitle` or `SceneFeatures` can be used in any style and wears that style's colours and fonts (solid surfaces on
light styles and the MOGRAPH MIX flat look, glass on dark ones). Pick by what explains the beat, not by the style's
own list.
Positions are canvas pixels (1080×1920 for 9:16). **`x` is always the horizontal centre** of the element
(default = canvas centre); the only exceptions are `align: "left"` on KineticTitle/Badge (then `x` is the left
edge) and LowerThird (left edge). `y` is the top edge for blocks (KineticTitle, cards, Steps, LowerThird) and the
centre for single-line pills/numbers (Badge, PromptBar, Counter, FloatCard, Tile). Keep text inside the safe zone
and **off the face** - plan-edit flags both.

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
