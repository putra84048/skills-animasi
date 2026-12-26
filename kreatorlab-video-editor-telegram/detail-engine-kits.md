# What the engine does automatically — packs and kits

Open with muse.read before planning elements from a pack/kit (Reels, TYPESET, Zoom, Podcast, Theme, Depth, Note, camera moves, background removal) or when a planner/CONTRAST/SLOP note mentions a kit element.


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
- **Podcast kit (RENUNG, TINTA, PIJAR, KUPAS, KENANG, SAYUP)**: made for clips cut from a podcast (one locked camera,
  usually 16:9). These styles set `"fit": "crop"`: wide footage fills the 9:16 frame cropped on the tracked face (any
  style can ask for it in creative.json). Captions `rasi` / `tinta` / `pijar` / `kupas` (+ zone variant `label`) /
  `sayup` sit on the chest; each style washes the picture with its own colour layers (`pod.wash`, dropped for
  `"colour": "original"`). The b-roll follows the script, whatever the topic (motivation, a scam, a crime case,
  history, business, health): first list what the clip names, then give each thing a picture. `Plate` shows what the
  line says (scene kit `scenes.jsx`: 52 presets such as `behind`, `campus`, `debt`, `crash`, `scamcall`, `transfer`,
  `arrest`, `court`, `jail`, `king`, `ship`, `colonial`, `struggle`, `shop`, `factory`, `hospital`, or a scene built
  from sets, poses, hats and props) or a real free-licence photo of a real named place, thing or public figure
  (`find-photos.py` searches Wikimedia Commons and Openverse, no NC/ND; `--person` finds a named public figure's
  portrait through Wikidata; look at its sheet, pick, credit goes on the picture and into `credits.txt`; scams, crimes
  and news cases are always drawn) or the user's own photo (`"own": true`, any phone format, no credit; faces are kept
  clear of the line: a portrait becomes a card). Anything the kit cannot show (an
  astronaut, a cockpit, a volcano) Claude draws for the video in the kit's look: `SetName` / `PropName` / `PoseName` /
  `DrawName` exports in a `custom_components` file, used in shots by name; look at stills. A plate changes on the words with
  `shots` (a montage; TINTA and KUPAS drop them as photo prints on the page). Other cutaways: `Wide` (the whole source frame low in the canvas), `Mono` (black and
  white, captions stay), `Statement` (a name card for a person the speaker names), `InkPage` (words / disc / strike),
  `NeonPage`, `ParchPage` (ring / title), `DuoPage`, `Signature` (the user's own name, `"copy": "user"`). Every word on
  them is spoken. Nothing pops in: each cutaway comes and goes with the style's transition (`pod.cut`: zoom / slide /
  flicker / whip / flash / dissolve; the theme kits add pixel / paper / arch / scroll / rewind / tear / slip / heart /
  tiles / scan) and a sound landing on a pop; cutaways that touch are chained. Props: `references/podcast-kit.md`; worked plans `assets/examples/{renung,tinta,pijar,kupas,kenang,sayup}.creative.json`.
- **Theme kit (MISI, BERKAS)**: the whole talk becomes one world, with its own captions, a layer that stays on, elements
  and full pages. MISI (the speaker is the hero of a 16-bit RPG, our PIKSEL look): `misi` dialog-box captions, the
  LV/HP/XP `Hud` (one XP cell per emphasised word), `QuestCard`, `LevelUp`, `ItemGet`, `PixelPage` title | choice |
  stats | map, the `pixel` block transition, chip-tune sounds and the `quest` bed. BERKAS (a case file on a desk, our
  ARSIP look): `berkas` captions typed on torn paper with key words under a redaction bar until said, the `Lamp` layer,
  `CaseTag`, `Stamp`, `BoardPage` (the speaker live in a pinned polaroid, cards and red string), `FilePage` (a folder
  opening to a typed report, circled and stamped), the `paper` transition, typewriter / stamp / pin sounds and the
  `case` bed. A real person's name only when the transcript has it clearly or the user confirms it; a misheard name is
  cut (`remove_words`) and shown as a role. Props: `references/theme-kit.md`; worked plans
  `assets/examples/{misi,berkas}.creative.json`.
- **Theme kit (SURAU, GULIR, BIDIK, TEMPEL, LIPUTAN, MANIS, UBIN, GORES)**: eight more worlds on the same pattern
  (captions, a layer that stays on, elements, full pages, a page transition, a bed and sounds of their own; the look
  each one borrows from Motion Graphics is named in its `styles/<id>.md`). SURAU: `Mihrab`, `Pelita`, `Waktu`,
  `KitabPage`, `BintangPage`, the `arch` transition (never Arabic or Quranic text). GULIR: `Hook`, `Counter`, `Roller`,
  `Prompt`, `Ask`, `FeedPage`, `scroll`. BIDIK: `Fokus`, `Coret`, `Kaset`, `Tracking`, `TvPage`, `rewind`. TEMPEL:
  `Guntingan`, `Cap`, `Sobek`, `Pusaran`, `Stiker`, `Kliping`, `TempelPage`, `tear`. LIPUTAN: `Judul`, `Lokasi`,
  `Banding`, `Kalender`, `RutePage`, `LinimasaPage`, `slip`. MANIS: `DaftarPage`, `Gelembung`, `Pasir`, `Busa`,
  `HpPage`, `heart`. UBIN: `UbinPage`, `Hitung`, `Pasangan`, `Batang`, `Kata`, `Ladang`, `tiles`. GORES: `Gores`,
  `GarisPage`, `Coret`, `Bukti`, `scan`. Each element's text is spoken words only. Props: `references/theme-kit.md`;
  "Moment → element" and beat recipe: `styles/<id>.md`; worked plans `assets/examples/<id>.creative.json`.
- **Camera moves (any style)**: `DollyZoom` (the vertigo shot: the speaker keeps their size while the room falls away
  behind them, on one key line, 1.2-3 s, `amount` 0.2) and `FrameEscape` (the picture shrinks into a card cut off
  under the chin and the head breaks out over its edge, optionally one big spoken word above the head, 1.6-3.5 s).
  Both use the person matte; 1-2 per video, never two within 6 s. Props: `references/theme-kit.md` → "Camera moves".
- **Face tracking**: OpenCV's YuNet face detector (230 KB, downloaded once, MIT) - it holds the face behind a handheld
  mic, in a 3/4 podcast angle and in low light; Haar cascades (frontal + profile) are the fallback.
- **A browser tab crash on a heavy chunk** ("Page crashed") is retried automatically one tab at a time.
- **Background removal** (local person matte, no API) - computed only for the seconds that use it: overlays on
  `layer: "behind"` (text behind the speaker, the back half of a `HeadRing`, `FeedWall`, `DollyZoom`, `FrameEscape`) and `Cutout` beats (background swapped, speaker pops forward with a
  white sticker outline). ~1 s of compute per footage frame at 30 fps, cached; the planner prints the cost. The
  speaker is composited on a canvas (frame x matte) that the renderer waits for - a cut-out never vanishes for a frame.
- **Depth pack fitting**: type behind the speaker auto-fits the frame with the font's real metrics; `tone: "auto"` picks
  ink on light walls and paper on dark ones (the planner samples the wall); doodles stay inside the safe area; a
  `HeadRing` is split into its back half (behind the head) and front half automatically.
- Motion blur on everything that moves fast, film grain / vignette / tint per style, SFX for every graphic,
  music bed with ducking, loudness mastering.
Details: `references/motion-design.md`.
