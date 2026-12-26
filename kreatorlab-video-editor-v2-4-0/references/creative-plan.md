# creative.json — the footage-specific scene plan

`plan-edit.py` does the reusable work automatically (pause cuts, captions, framing, SFX, music). `creative.json` is where you write choices that depend on *this* footage: emphasis, camera punch-ins, layout changes, graphics. Everything is optional; `{}` gives a clean captions + zooms + sound edit.

## Time references

Times survive re-cutting (pause threshold or trimming changes):

| Ref | Meaning |
|---|---|
| `"w:12"` / `"w:12e"` | start / end of transcript word 12 (`transcript.json` → `words[].i`) |
| `"w:12+0.2"`, `"w:12-0.1"` | word time with offset in seconds |
| `"s:4.5"` | source-time seconds (mapped through the cuts) |
| `"t:3.2"` | edited-timeline seconds (what the user sees as "detik 3") |
| `"end"` | end of the edit |

Any key named `start`, `end`, `at`, `from`, `to`, `cutAt`, `subAt`, `kicker`, `wordmark`, `button`, `hit_at`, `break_at`, `until`, or ending in `At` is resolved. Other strings are left alone.

## Top-level fields

```jsonc
{
  "concept": {"idea": "the picture this video is about", "signature": "the one moment only this video has"}, // see SKILL.md 'Direct it first'
  "brand_kit": "/mnt/user-data/uploads/brand-kit-toko.json",
  "custom_components": ["/home/claude/work/mograph-mix/components/SceneCrowd.jsx"],
  "style": "impact", // impact | system | editorial | creator-pop | mograph-mix | storyteller | depth | lumen | poster | noted
  "style_overrides": {"colors": {"accent": "#00E5A0"}},
  "colour": "style", // "style" (default grade/grain/vignette/tint) | "original" (see Colour below)
  "fit": "crop", // "crop" default for wide in tall: cropped on tracked face (RENUNG..SAYUP) | "contain": whole frame over blur
  "settings": {
    "fps": 60, // always 60 in this skill; the planner enforces it
    "editing_intensity": "medium", // low | medium | high -> pause threshold + padding, punch-ins
    "aspect_ratio": "9:16", // 9:16 | 16:9 | 1:1 | 4:5
    "target_duration": null, // seconds; tightens pauses only, never deletes words
    "caption_style": "kinetic", // kinetic (style default) | clean | highlighted
    "music": "enabled", // enabled | disabled
    "sound_effects": "medium", // off | subtle | medium | energetic
    "visual_overlays": "moderate", // minimal (priority 1 only) | moderate (<=2) | extensive (all)
    "remove_fillers": true // cut "eh/emm/anu/um/uh" automatically (default true)
  }, // unset settings come from the style's "defaults", then the global defaults
  "trim": {"start_at_word": 0, "end_after_word": 92, "head": 0.1, "tail": 0.15},
  "remove_words": [[40, 47]], // retakes / flubs to cut out entirely (inclusive word ranges)
  "keep_words": [12], // never auto-cut these words (e.g. an "eh" that is part of a joke)
  "auto_retakes": false, // true = apply every RETAKE? suggestion without review
  "cut_fx": "auto", // "auto" (style) | "none" | [{"at": "w:31", "fx": "zoom|whip|push|flash|leak", "dir": 1|-1}]
  "auto_rhythm": true, // insert slow pushes where nothing changes for longer than the style allows
  "auto_hide_captions": true, // hide captions under a KineticTitle/EndCard that shows the same words
  "user_copy": ["Kelas Editing AI", "Diskon 50%"], // exact text the USER wrote (allowed in graphics besides transcript words)
  "end_hold": 1.0, // seconds of graphics after the footage ends (end card)
  "jump_zoom": true, // alternate zoom at every jump cut (false when layouts already change at cuts)
  "glossary": {"Klod": "Claude"}, // display spelling; multi-word keys merge words into one token
  "emphasize": [13, {"w": 27, "icon": "scissors"}], // emphasis chips, max one per caption page
  "auto_emphasis": true, // default true only when "emphasize" is empty (ALL-CAPS, numbers, glossary)
  "captions": {"y": 1244, "maxWidth": 920, "zones": [ // y = caption bottom edge (px); default per aspect keeps it in the safe zone
    {"from": "t:0", "to": "t:0.4", "variant": "raw"}, // plain "unedited" subtitle look
    {"from": "t:0.4", "to": "w:14e", "variant": "hook"}, // bigger 1-2 word pages
    {"from": "w:81", "to": "end", "y": 858, "size": 54}, // move captions for an end card
    {"from": "w:84", "to": "w:86", "hidden": true} // hide while a title shows the same word
  ]},
  "camera": [], "layouts": [], "overlays": [], "sfx": [],
  "music": {"hit_at": "w:92", "break_at": "w:81", "db": -12, "file": "/mnt/user-data/uploads/lagu.mp3"}
}
```

`music.file` is the user's own track (their licence). `emphasize` icons: `scissors cc sparkle zoom film sound chat play file check send arrowDown arrowRight wand bolt layers wave rec cursor refresh book`.

**Colour.** `"colour": "original"` keeps the user's footage, b-roll and photos in their own colours: identity grade only, no grain/vignette/tint/leak, MoodGrade/LightLeak/Flash and flash/leak cuts removed, glitch becomes shake. Aliases: `"asli"`, `"keep"`, `"none"`, `"off"`, `"ungraded"`. Also accepted in `"settings"` and in a brand kit's `"defaults"`. See SKILL.md hard rule 12.

**Caption breaks.** Pages already break at punctuation, pauses, sentence starts (from the transcript), layout changes and hard camera cuts (keys with `dur: 0`). For a transcript without punctuation add phrase breaks explicitly: `"captions": {"breaks": ["w:13", "w:16", "t:9.4"]}`.

## Camera

Applies to footage views with `camera: true` (full-frame). Framing is anchored on the tracked face; `fx`/`fy` = where the face should land on the canvas (fractions); the frame is always clamped so no edge shows.

- `{"at": "t:0", "preset": "talk"}` — presets: `wide` (`s=1`, no reframing) | `talk` (lifts face above captions) | `close`
- `{"at": "w:31", "preset": "punch", "amount": 0.12, "hold": 0.45}` — quick push-in on a word, then relax (styles with `camera.smooth`, e.g. NOTED, make it a soft eased push)
- `{"at": "w:36", "preset": "close", "dur": 1.4}` — slow push over 1.4 s
- `{"at": "w:57", "s": 1.2, "fx": 0.5, "fy": 0.42, "dur": 0.5, "ease": "camera"}` — explicit
- `{"at": "w:20", "preset": "shake", "amount": 1.0, "dur": 0.45}` — impact shake (v3.7), decays; face-tracked graphics follow
- `{"at": "w:40", "preset": "glitch", "dur": 0.3}` — RGB split + jitter hit (v3.7)

## Layouts

Each entry changes how footage is shown, with a transition. Views are matched by `id` so a view can morph from full-frame into a card.

| preset | What it is | Useful params |
|---|---|---|
| `full` | full-frame, camera-driven, graded | `grade` (0 raw .. 1 edited) |
| `raw-full` | full-frame, ungraded, no reframing ("before") | — |
| `split` | two cards: `raw` (left, ungraded) + `main` (right, edited) | `y`, `h`, `z`, `fy`, `left_tag`, `right_tag`, `border`, `only: "left"/"right"` (single card: no default MENTAH/SETELAH tag) |
| `card` | one rounded card | `rect [x,y,w,h]`, `z`, `fy`, `radius`, `tag`, `border`; also `rot`, `borderColor`, `halftone` (0–0.4 dot screen), `tape: true` |
| `pip` | round/rounded picture-in-picture (end cards) | `rect`, `size`, `z`, `fy`, `border` |
| `versus` | diagonal split-face, raw left / edited right, white divider (CREATOR POP before/after) | `top`, `bottom` (divider x fractions, default 0.6 / 0.4), `divider: false` or `{width, color}` |
| `none` | no footage: style backdrop shows (end cards, MOGRAPH MIX scenes) | — |
| `custom` | your own `views: [{id, rect, radius, z, fx, fy, grade, shadow, border, tag, enter, camera, clip}]` | — |

Cover transitions vary per video automatically (orb origin: face, corner or centre; bars up or down, 5–7 strips). Pin them with `x`/`y` (orb origin, fractions), `dir` (`"up"`/`"down"`), `bars` (count).

Transition fields: `transition` = `morph` (default, eased) | `wipe` (accent band reveals new state left→right; use once for a transformation moment) | `cut` | `orb` / `bars` (cover transitions: switch at `at` under a full-frame gradient orb opening a circular reveal, or staggered gradient bars sweeping up; a `ShapeWipe` overlay is generated with a whoosh; MOGRAPH MIX uses `orb` into a scene and `bars` back to the face, optional `color`/`color2`) | `bloom` / `iris` (STORYTELLER covers: `bloom` swells white light to full white at `at` and fades out on the new state; `iris` closes a black circle onto the face and reopens it — with `"hold": true` it stays black to the end, the ending). Plus `dur` seconds, `ease`, `spring: true`, `sfx` (`"none"` to mute).

Tags: `{"text": "MENTAH", "tone": "ink|accent|light", "icon": "sparkle"}` appear inside the card.

## Overlays — common rules

Common fields: `type`, `start`, `end`, `layer` (`back` | `behind` the speaker | `below` captions | `above`, default above; DepthText and FeedWall default to `behind`, DollyZoom and FrameEscape are always `behind`), `priority` (1 essential … 3 decorative; filtered by `visual_overlays`), `sfx: "none"` to mute its default sound, `copy: "user"` when the text was written by the user (otherwise every word must come from the transcript), `signature: true` (this element is the video's signature moment), `cues: [{at, kind, gain_db, until}]` (explicit sounds tied to the element), `hide_captions: true` (hide captions while it shows the spoken words), `scene: true` (custom full-screen scene: drawn under the captions on the backdrop), `box: [x0, y0, x1, y1]` (custom element's bounding box so the planner can check face and caption collisions).

**Every overlay renders in every style.** The library is shared: a STORYTELLER `SceneLens` or `SearchStack`, a MOGRAPH MIX `HeroTitle` or `SceneFeatures` can be used in any style and wears that style's colours and fonts (solid surfaces on light styles and the MOGRAPH MIX flat look, glass on dark ones). Pick by what explains the beat, not by the style's own list.

Positions are canvas pixels (1080×1920 for 9:16). **`x` is always the horizontal centre** of the element (default = canvas centre); the only exceptions are `align: "left"` on KineticTitle/Badge (then `x` is the left edge) and LowerThird (left edge). `y` is the top edge for blocks (KineticTitle, cards, Steps, LowerThird) and the centre for single-line pills/numbers (Badge, PromptBar, Counter, FloatCard, Tile). Keep text inside the safe zone and **off the face** — plan-edit flags both.

**Honesty rules for overlays:** chat panels and prompt bars are generic illustrations — no real product names, logos or UI copies, never shown as "proof". Do not invent URLs, prices, numbers, testimonials or course features the user did not provide. Brand text only as the user wrote it.

Overlay families (full prop tables and examples are in the detail files):

- **Base catalog** — Viewfinder, Badge, KineticTitle, Waveform, Tile, FloatCard, PromptBar, ChatPanel, FilmStrip, EndCard, LowerThird, Steps, Counter, Callout, BRoll, ProgressBar, LightLeak, Burst, Flash, Scrim, TitleCard, Sticker, StickerStack. → `detail/overlay-catalog.md`
- **MOGRAPH MIX** — top-level `"look"`: `aurora` (default) / `flat`; full-screen `ScenePhones`, `ScenePrompt`, `SceneFeatures`, `SceneStack`, `SceneChat`; `HeroTitle` (never repeat the same variant combination in one video), `Accents`, `ShapeWipe`, EndCard `hero`. → `detail/mograph-mix.md`
- **STORYTELLER** — picture follows emotion markers ([shocked], [whispers], [serious]…) or delivery; `MoodGrade` (one per beat, eased quint/expo, nothing bounces), `SearchStack`, `Floaters`, `Shout`, `StoryTitle`, `SceneLens`; caption look `type`. Search bars/floaters are generic shapes — never a real search engine's colours, logo or layout; queries are the spoken words (light spelling normalisation fine, no new content). → `detail/storyteller.md`
- **SceneBuild** — the default way to show the script's own images: compose any picture from JSON items (figure, crowd, thing, icon, chip, text, bubble, card, tag, bar, counter, bars, meter, arrow, steps, frame, rect/circle), full-screen (`scene: true`) or around the face (`anchor: "face"`, slots never on the face). What to compose for which kind of line: `visual-ideas.md`. → `detail/scenebuild.md`
- **Depth pack + background removal** — local person matte (no API) draws the speaker above `behind` layers and Cutout stickers; `DepthText` (stack/echo/wall/split), `HeadRing`, `Doodles`, `FeedWall`, `DollyZoom`, `FrameEscape`. Matte cost ~1 s compute per footage frame at 30 fps, cached/resumable; keep Cutout total under ~6 s of footage, full-frame shots only. → `detail/depth-pack.md`
- **Premium pack** — Glossy, GlowPill, BadgeOrbit, SideCards, Checklist, Cutout `bg: "poster"` colour field; type looks `lift`, `bloom`, `lumen`, `neon`, `sweep`, `font: "script"`; caption looks `lumen`, `poster`. Identity of LUMEN and POSTER (v3.9). → `detail/premium-pack.md`
- **Note pack (NOTED, v3.10)** — HeadNote, NoteTags, NoteBoard, NoteClips, BigNote; caption look `note`. Notes live in the headroom (y ≈ 270 → hair) and beside the head, never on eyes/mouth; one focal note at a time (HeadNote + one NoteTags group, or one BigNote; a NoteBoard replaces everything else). → `detail/note-pack.md`
- **Reels kit (CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST)** — `PageCut`, `BlurBeat`, `IconRow`, `NameStrip` and the `duo` caption look are in `reels-kit.md`; plan them like any overlay (word refs, spoken words only), default layers/caption hiding/sounds come from the style-configs. A PODCAST two-camera feel is `camera` keys `talk` / `close` with `dur: 0`.

## Custom components (creative mode)

For the video's signature image when no library element shows it: write a component in the work folder, list it in `custom_components`, and use its export name as `type`. Rules, contract and examples: `custom-components.md` (worked examples: `assets/custom-examples/SceneCrowd.jsx` — crowd or pair of silhouettes with search bars above their heads; `ScenePriceTag.jsx` — a price tag that drops and swings with a stamp). Time refs in any `...At` key and in `items[].at` are resolved; `prompt` + `typeAt` hides captions while the quote types.

```json
{"type": "SceneCrowd", "scene": true, "mode": "pair", "start": "w:40-0.05", "end": "w:58-0.1",
 "items": [{"role": "you", "text": "kamu", "at": "w:41"}, {"role": "other", "text": "orang yang kamu suka", "at": "w:43"}],
 "heartAt": "w:46", "barAt": "w:49", "prompt": "cara tahu dia suka kita balik", "typeAt": "w:52", "typing": 1.05,
 "cues": [{"at": "w:46", "kind": "pop"}, {"at": "w:52", "kind": "typing", "until": "w:52+1.05"}]}
```

## Brand kit

`"brand_kit": "<path>"` merges a creator's saved identity (schema `assets/examples/brand-kit.example.json`): `colors` (all styles) and `styles.<id>.colors` (per style), `fonts` (bundled family ids only, e.g. `PlusJakarta`, `DMSans`, `InstrumentSerif` — full list in `assets/remotion/src/lib/fonts.js`; a display name like "Plus Jakarta Sans" is not an id), `copy` (their own words, allowed in graphics), `glossary`, `defaults` (style, look, sound_effects, visual_overlays, …). Precedence: style defaults < brand kit < creative.json < what the user asks now. The buyer's suite file `kreatorlab-brand.json` (or an older `voynann-brand.json`) uses other keys: convert it to this schema first (SKILL.md → "Brand kit", mapping table) and point `brand_kit` at the converted file.

## Planner output you must read

plan-edit prints, besides the summary:

- `editor:` fillers cut, cut transitions chosen, rhythm pushes added, longest static stretch.
- `NOTE:` automatic decisions (captions hidden under a title, hook push) and `RETAKE?` suggestions — read the quoted words; if it is really a restart add the range to `remove_words`, otherwise ignore it.
- `variety:` number of different devices, signature moments and custom component files.
- `NOTE: CONCEPT?` / `NOTE: SIGNATURE?` — no concept / nothing only this video has: the plan is a template.
- `NOTE: CONTRAST?` — a Cutout / poster colour is close to the speaker's clothes: pick a contrasting field colour.
- `LINT:` technical problems (safe zone, caption band, missing files, unknown overlay types, custom component misuse). Fix all.
- `SLOP:` taste problems (see `anti-slop.md`), including `monotony` (one type used too often) and `same look` (three identical titles). Fix all, then re-run until it prints `CLEAN`.

## sfx

Automatic cues come from layouts and overlays (see `audio-guidelines.md`). Add explicit ones for moments that need weight: `{"at": "w:13", "kind": "impact", "gain_db": -2}`.

Kinds: `whoosh swoosh pop click tick typing impact riser ding shimmer snap scribble glitch paper page`; object palette `shutter focus servo recbeep printer register clack clock projector burn boom typekey typewriter carriage scratch static pin stamp notify crackle mic flap`; reels palette `air swish swell sub bubble tap mouse swipe`.

Notes: `dur` applies to air/swish/swell/swipe and to servo/printer/clock/projector/burn/static/crackle/flap; `typing`/`typewriter` loop until `until` (default 0.8 s; `typing` needs `until`), `typewriter` + `"bell": true` ends with the carriage bell; `scribble` = marker on paper, `glitch` = digital stutter, `paper` = a strip of tape laid, `page` = a sheet sliding over the frame; `whoosh`/`riser`/`page` are pre-rolled so their peak lands on `at`. See `audio-guidelines.md` for what each is for.

## Minimal examples

Auto edit, no graphics: `{}`

Captions + hook + one punch-in:

```json
{"style": "impact",
 "captions": {"zones": [{"from": "t:0", "to": "w:6e", "variant": "hook"}]},
 "emphasize": [{"w": 4, "icon": "bolt"}],
 "camera": [{"at": "t:0", "preset": "talk"}, {"at": "w:4", "preset": "punch"}]}
```

A full worked plan (before/after split, feature tiles, chat revision, end card) is in `assets/examples/talking-head-ad.creative.json` with notes on why each beat was chosen.

## Detail Files

- `detail/overlay-catalog.md` — base overlay types (Viewfinder … StickerStack) with purpose and main props. Open with `muse.read` when choosing a base overlay.
- `detail/mograph-mix.md` — MOGRAPH MIX looks, Scene* scenes, HeroTitle variants, Accents, ShapeWipe, EndCard hero. Open when building a full-screen scene or hero title.
- `detail/storyteller.md` — STORYTELLER MoodGrade, SearchStack, Floaters, Shout, StoryTitle, SceneLens, `type` captions. Open when directing by emotion.
- `detail/scenebuild.md` — SceneBuild item kinds and common item fields. Open when composing a scene from JSON items.
- `detail/depth-pack.md` — background removal, Cutout, DepthText, HeadRing, Doodles, FeedWall, DollyZoom, FrameEscape and matte cost. Open when using `behind` layers or the matte.
- `detail/premium-pack.md` — Glossy, GlowPill, BadgeOrbit, SideCards, Checklist, Cutout poster field, lumen/neon/lift/bloom type looks. Open for the polished LUMEN/POSTER pieces.
- `detail/note-pack.md` — NOTED HeadNote, NoteTags, NoteBoard, NoteClips, BigNote and the `note` caption look. Open when using the note style.
