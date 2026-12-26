# Detail: what the engine does automatically

Open with `muse.read` when planning overlays/transitions for a pack or style, or when checking whether something is automatic vs planned. Details: `references/motion-design.md`.

## What the engine does automatically (you don't plan these)
- Pauses cut at word boundaries; "eh/emm/anu/um/uh" cut; `RETAKE?` suggestions for restarted phrases.
- Face-anchored framing, punch-ins on emphasis words, jump-zoom alternation, breathing push.
- **Cut transitions** at jump cuts per style (zoom-through, whip, push, flash, light leak) with real motion blur.
- **Rhythm**: slow pushes wherever nothing changes for longer than the style allows; a hook push if nothing
  moves in the first 1.5 s.
- Captions hidden while a title/end card (or a feature scene) shows the same words, and while any element types a
  spoken quote (`prompt` + `typeAt`, search bars).
- **Cover transitions** (MOGRAPH MIX, STORYTELLER): a layout with `"transition": "orb"` or `"bars"` switches under a
  full-frame orb (circular reveal) / staggered bars; STORYTELLER uses `"bloom"` (white light swell) and `"iris"`
  (black circle closes and reopens; `"hold": true` stays black - the ending). Each video gets its own variation
  (orb origin at the face, a corner or the centre; bars sweeping up or down in 5–7 strips), seeded by what was said.
- **DEPTH style**: its huge type defaults to Inter Tight Black uppercase; `font: "accent"` (on a line, a wall's `fonts`
  list or a split's `fonts`) switches to Instrument Serif Italic as spoken - the grotesk + italic mix is the style.
- **LUMEN / POSTER**: LUMEN's huge type defaults to the luminous gradient (`look: "lumen"`) with a light sweep and
  `font: "script"` (Ms Madi) for the human word; POSTER titles are filled two-tone stacks with `lines[].echo` ghosts, and
  its poster beats are `Cutout` with `bg: "poster"` (a lit colour field opening from the head). The planner prints
  `CONTRAST?` when a Cutout/poster colour is close to the speaker's clothes - pick a contrasting field.
- **NOTED / note pack**: a `HeadNote` types itself in Geist Mono (erasing the old line when the topic changes, growing
  "A · B · C" with `mode: "add"`), white with a glass pill over full-frame b-roll; `NoteTags` strips of tape are laid
  above/beside the head and follow the face; a `NoteBoard` index card blurs and dims the frame behind it (automatic
  punch-ins and cut transitions skip those seconds); a `BigNote` fits its word to the frame and its margin note to the
  side room; `NoteClips` copy the user's clips/photos into the render and play each clip from its own start. Paper taps,
  typewriter ticks, page swishes and marker scribbles are added automatically.
- **Reels kit (CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST)**: duo captions (small phrase + one key run big), `PageCut`
  (a clean page; with `face` the frame folds into a circle on it), `BlurBeat` (the frame pushes in and blurs, a box
  word + one big word), `IconRow` (line icons drawn on their words above the head), `NameStrip`. Original colours, a
  sine-eased camera with no snaps or zoom jumps, every transition 0.4–0.8 s, captions fade aside for cutaways, soft
  airy SFX (`air`, `swish`, `bubble`, `swell`, `sub`, `tap`). Props: `references/reels-kit.md`; the elements render
  in every style.
- **TYPESET pack**: `stack` captions (small grotesk words above-left, ONE serif-italic key big, the rest tucked under
  it), `TypePage` (lilac/dark page: the frame folds into a rounded card with spoken tags around it, a row of the
  speaker's own frames, a numbered specimen list 01/02/03, mixed-type lines), `TypeBlur` (soft frame under a light
  wash + one line of type), `WordScatter` (closing words placed around the speaker), and field beats: `Cutout`
  `bg: "poster"` in deep violet with `shrink` (the speaker steps back so a title fits above a high head) +
  `DepthText` stacks in `look: "bloom"` (serif) / `"lift"` (heavy word with an accent drop). Props:
  `references/typeset-kit.md`; worked plan `assets/examples/typeset.creative.json`.
- **Zoom kit (MARKER, GRAPHITE, INTERFACE, PRESS)**: `TextZoom` (a spoken word lands big, the camera dives into its
  fattest stroke), MARKER `VoidPage` / `SerifDrift` + `mark` captions, GRAPHITE `DeckPage` (the camera pushes through
  to a page with a counting number / bar / chips and pulls back out) / `ChipPop`, INTERFACE `AppPage` chat | search /
  `Notif` + `soft` captions, PRESS `PressPage` (the live frame is the photograph on a printed page) + `drift`
  captions. A dive with `reveal: "through"` turns the letters into a window onto the footage and lands on the next
  shot: the planner adds the landing push to the camera by itself. Sine / exponential moves only, original colours,
  nothing blinks. Props: `references/zoom-kit.md`; worked plans `assets/examples/{marker,graphite,interface,press}.creative.json`.
- **Face tracking**: OpenCV's YuNet face detector (230 KB, downloaded once, MIT) - it holds the face behind a handheld
  mic, in a 3/4 podcast angle and in low light; Haar cascades (frontal + profile) are the fallback.
- **A browser tab crash on a heavy chunk** ("Page crashed") is retried automatically one tab at a time.
- **Background removal** (local person matte, no API) - computed only for the seconds that use it: overlays on
  `layer: "behind"` (text behind the speaker, the back half of a `HeadRing`, `FeedWall`) and `Cutout` beats (background swapped, speaker pops forward with a
  white sticker outline). ~1 s of compute per footage frame at 30 fps, cached; the planner prints the cost. The
  speaker is composited on a canvas (frame x matte) that the renderer waits for - a cut-out never vanishes for a frame.
- **Depth pack fitting**: type behind the speaker auto-fits the frame with the font's real metrics; `tone: "auto"` picks
  ink on light walls and paper on dark ones (the planner samples the wall); doodles stay inside the safe area; a
  `HeadRing` is split into its back half (behind the head) and front half automatically.
- Motion blur on everything that moves fast, film grain / vignette / tint per style, SFX for every graphic,
  music bed with ducking, loudness mastering.
Details: `references/motion-design.md`.
