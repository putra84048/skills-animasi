# creative.json — the footage-specific scene plan

`plan-edit.py` does the reusable work automatically (pause cuts, captions, framing, SFX, music). `creative.json`
is where Claude writes the choices that depend on *this* footage: which words get emphasis, where the camera
punches in, when the layout changes, which graphics appear. Everything is optional; an empty `{}` gives a clean
captions + zooms + sound edit.

Times are **time references**, so the plan survives re-cutting (changing pause threshold or trimming):

| Ref | Meaning |
|---|---|
| `"w:12"` / `"w:12e"` | start / end of transcript word 12 (index in `transcript.json` → `words[].i`) |
| `"w:12+0.2"`, `"w:12-0.1"` | with an offset in seconds |
| `"s:4.5"` | source-time seconds (mapped through the cuts) |
| `"t:3.2"` | edited-timeline seconds (what the user sees as "detik 3") |
| `"end"` | end of the edit |

Any key named `start`, `end`, `at`, `from`, `to`, `cutAt`, `subAt`, `kicker`, `wordmark`, `button`, `hit_at`,
`break_at`, `until` or ending in `At` is resolved. Other strings are left alone.

## Top-level fields

```jsonc
{
  "concept": {"idea": "the picture this video is about", "signature": "the one moment only this video has"},
  "brand_kit": "/mnt/user-data/uploads/brand-kit-toko.json",
  "custom_components": ["/home/claude/work/mograph-mix/components/SceneCrowd.jsx"],
  "style": "impact",
  "style_overrides": {"colors": {"accent": "#00E5A0"}},
  "colour": "style",
  "fit": "crop",
  "settings": {
    "fps": 60, "editing_intensity": "medium", "aspect_ratio": "9:16",
    "target_duration": null, "caption_style": "kinetic", "music": "enabled",
    "sound_effects": "medium", "visual_overlays": "moderate", "remove_fillers": true
  },
  "trim": {"start_at_word": 0, "end_after_word": 92, "head": 0.1, "tail": 0.15},
  "remove_words": [[40, 47]], "keep_words": [12], "auto_retakes": false,
  "cut_fx": "auto", "auto_rhythm": true, "auto_hide_captions": true,
  "user_copy": ["Kelas Editing AI", "Diskon 50%"], "end_hold": 1.0, "jump_zoom": true,
  "glossary": {"Klod": "Claude"},
  "emphasize": [13, {"w": 27, "icon": "scissors"}], "auto_emphasis": true,
  "captions": {"y": 1244, "maxWidth": 920, "zones": []},
  "camera": [], "layouts": [], "overlays": [], "sfx": [],
  "music": {"hit_at": "w:92", "break_at": "w:81", "db": -12, "file": "/mnt/user-data/uploads/lagu.mp3"}
}
```

Invariants, not just defaults:

- `style`: `impact | system | editorial | creator-pop | mograph-mix | storyteller | depth | lumen | poster | noted`.
  `concept` follows SKILL.md "Direct it first". Unset settings come from the style's `defaults`, then global defaults.
- `settings.fps` is **always 60** in this skill (the planner enforces it). `target_duration` tightens pauses only,
  **never deletes words**. `visual_overlays`: `minimal` = priority 1 only, `moderate` = ≤2, `extensive` = all.
  `remove_fillers` cuts "eh/emm/anu/um/uh" automatically (default `true`).
- `editing_intensity` (`low|medium|high`) drives pause threshold + padding and punch-ins; `aspect_ratio`
  `9:16|16:9|1:1|4:5`; `caption_style` `kinetic` (style default) | `clean` | `highlighted`; `sound_effects`
  `off|subtle|medium|energetic`. `style_overrides` deep-merge.
  `auto_rhythm` inserts slow pushes where nothing changes longer than the style allows; `auto_hide_captions`
  hides captions under a KineticTitle/EndCard showing the same words; `jump_zoom` alternates zoom at every jump
  cut (set `false` when layouts already change at cuts); `end_hold` = seconds of graphics after the footage ends.
- `colour`: `"style"` (default: the style's grade, grain, vignette, tint) or `"original"`: the user's footage,
  b-roll and photos keep their own colours — identity grade, no grain/vignette/tint/leak, MoodGrade/LightLeak/Flash
  and flash/leak cuts removed, glitch → shake. Also accepted in `settings` and in a brand kit's `defaults`; aliases
  `"asli"`, `"keep"`, `"none"`, `"off"`, `"ungraded"` — see SKILL.md hard rule 12.
- `fit`: `"crop"` = wide (16:9) footage in a tall canvas fills the frame cropped on the tracked face (default for
  RENUNG..SAYUP); `"contain"` = whole frame over a blur.
- `remove_words` = inclusive word ranges (retakes/flubs); `keep_words` = never auto-cut (e.g. an "eh" that is part
  of a joke). `auto_retakes: false` = review every `RETAKE?` suggestion before applying.
- `cut_fx`: `"auto"` (style), `"none"`, or a list `[{"at": "w:31", "fx": "zoom|whip|push|flash|leak", "dir": 1|-1}]`.
- `emphasize`: max one per caption page. `auto_emphasis` defaults to `true` only when `emphasize` is empty
  (ALL-CAPS, numbers, glossary). `glossary` = display spelling for brands/terms; multi-word keys merge words into
  one token. `user_copy` = exact text the USER wrote, allowed in graphics besides transcript words.
- `music.file` = the user's own track (their licence).
- Brand kit precedence: style defaults < brand kit < `creative.json` < what the user asks now. Full schema,
  camera presets and layout params: `creative-plan-details/top-level-camera-layouts.md`.

## camera

Applies to footage views with `camera: true` (the full-frame view). Framing is anchored on the tracked face;
the frame is always clamped so no edge shows. Presets: `wide` (s=1, no reframing), `talk` (lifts the face
above the captions), `close`, `punch`
(quick push-in, then relax; NOTED's `camera.smooth` makes it a soft eased push), `shake`
(impact shake v3.7, decays; face-tracked graphics follow), `glitch` (RGB split + horizontal jitter at 30 Hz, v3.7; for digital/tech words or a hard turn). Params:
`amount`, `hold`, `dur`, `s`, `fx`/`fy` (where the face should land, fractions of canvas). Full examples in the
top-level detail file.

## layouts

Each entry changes how the footage is shown, with a transition; views are matched by `id` so a view can morph
from full-frame into a card.

| preset | What it is |
|---|---|
| `full` | full-frame, camera-driven, graded (`grade` 0 raw .. 1 edited) |
| `raw-full` | full-frame, ungraded, no reframing ("before") |
| `split` | two cards side by side: `raw` (left, ungraded) + `main` (right, edited) |
| `card` | one rounded card (`rect [x,y,w,h]`, `rot`, `borderColor`, `halftone` 0–0.4, `tape: true`) |
| `pip` | round/rounded picture-in-picture (end cards) |
| `versus` | diagonal split-face, raw grade left / edited right, white divider (CREATOR POP before/after) |
| `none` | no footage: the style backdrop shows (end cards, MOGRAPH MIX scenes) |
| `custom` | your own `views: [{id, rect, radius, z, fx, fy, grade, shadow, border, tag, enter, camera, clip}]` |

Cover transitions vary per video automatically (orb origin: face, corner or centre; bars up or down, 5–7 strips).
Pin them with `x`/`y` (orb origin, fractions), `dir` (`"up"`/`"down"`) and `bars` (count). Transition fields:
`transition` = `morph` (default, eased) | `wipe` (accent band reveals left→right; use once for a transformation
moment) | `cut` | `orb`/`bars` (cover: switch at `at` under a full-frame gradient orb/bars; a `ShapeWipe` overlay
is generated with a whoosh; MOGRAPH MIX uses `orb` into a scene and `bars` back to the face) | `bloom`/`iris`
(STORYTELLER covers; `iris` with `"hold": true` stays black to the end). Plus `dur`, `ease`, `spring: true`,
`sfx` (`"none"` to mute). Tags: `{"text": "MENTAH", "tone": "ink|accent|light", "icon": "sparkle"}` inside the card.
Split/card/pip/versus params (`y`, `h`, `z`, `fy`, tags, `border`, `only`, divider `top`/`bottom`): top-level detail file.

## overlays

Common fields: `type`, `start`, `end`, `layer` (`back` | `behind` the speaker | `below` captions | `above`,
default above; DepthText and FeedWall default to `behind`, DollyZoom and FrameEscape are always `behind`),
`priority` (1 essential … 3 decorative; filtered by `visual_overlays`), `sfx: "none"` to mute its default sound,
`copy: "user"` when the text was written by the user (otherwise every word must come from the transcript),
`signature: true` (this element is the video's signature moment), `cues: [{at, kind, gain_db, until}]`,
`hide_captions: true`, `scene: true` (custom full-screen scene under the captions on the backdrop),
`box: [x0, y0, x1, y1]` (bounding box so the planner can check face and caption collisions).

**Every overlay renders in every style.** The library is shared: a STORYTELLER `SceneLens` or `SearchStack`, a
MOGRAPH MIX `HeroTitle` or `SceneFeatures` can be used in any style and wears that style's colours and fonts
(solid surfaces on light styles and the MOGRAPH MIX flat look, glass on dark ones). Pick by what explains the
beat, not by the style's own list.

Positions are canvas pixels (1080×1920 for 9:16). **`x` is always the horizontal centre** of the element
(default = canvas centre); the only exceptions are `align: "left"` on KineticTitle/Badge (then `x` is the left
edge) and LowerThird (left edge). `y` is the top edge for blocks (KineticTitle, cards, Steps, LowerThird) and the
centre for single-line pills/numbers (Badge, PromptBar, Counter, FloatCard, Tile). Keep text inside the safe zone
and **off the face** — plan-edit flags both.

Icons: `scissors cc sparkle zoom film sound chat play file check send arrowDown arrowRight wand bolt layers wave rec cursor refresh book`.

Overlay families (full param tables and examples in the detail files):

- **Core:** Viewfinder, Badge, KineticTitle, Waveform, Tile, FloatCard, PromptBar, ChatPanel, FilmStrip, EndCard,
  LowerThird, Steps, Counter, Callout, BRoll, ProgressBar, LightLeak, Burst, Flash, Scrim, TitleCard, Sticker,
  StickerStack → `creative-plan-details/overlays-core.md`.
- **MOGRAPH MIX scenes:** a scene = layout `none` + `orb` at the start, one `Scene*` overlay for exactly that
  window, layout `full` + `bars` when the face returns; scene→scene uses `exit`/`enter: "slide"`. Scenes default
  to `layer: "below"`, content between y ≈ 330 and 1150 so the caption pill (bottom 1244) stays free.
  `ScenePhones/ScenePrompt/SceneFeatures/SceneStack/SceneChat`, `HeroTitle` (never repeat the same variant
  combination twice in a video), `Accents`, `ShapeWipe`, EndCard `hero` → `creative-plan-details/mograph-mix.md`.
- **STORYTELLER:** the picture follows the emotion of each line — one `MoodGrade` per beat (`warm`, `dream`,
  `amused`, `excited`, `shock`, `whisper`, `serious`, `dark`, `mono`); back-to-back moods may overlap ~0.2 s, never
  stack two longer. Plus `SearchStack`, `Floaters`, `Shout` (1–2 per video), `StoryTitle`, `SceneLens`;
  caption look `type` → `creative-plan-details/storyteller.md`.
- **SceneBuild:** one overlay = one composed scene (or things around the face): full-screen (`scene: true`, layout
  `none` + orb/bars) or `anchor: "face"` with slots. Items carry `kind`, `at`, `until`, `move`, `idle`, `x`/`y` or
  `slot`+`dx`/`dy`, `size`, `tone`, `rot`, `z`, `label`. Kinds include `figure`, `crowd`, `thing` (48 objects),
  `icon`, `chip`, `text`, `bubble`, `card`, `tag`, `bar`, `counter`, `bars`, `meter`, `arrow`, `steps`, `frame`,
  `rect`, `circle`. The planner checks kinds, poses, thing names, face slots, reading time (1 s + 0.3 s/word),
  caption band and grounding; sounds come from the moves. What to compose for which line:
  `references/visual-ideas.md`. Full kind table → `creative-plan-details/scenebuild.md`.
- **DEPTH PACK:** `DepthText` (modes `stack`/`echo`/`wall`/`split`), `HeadRing`, `Doodles`, `FeedWall`,
  `DollyZoom`, `FrameEscape` — all use the person matte / face track. DollyZoom and FrameEscape: 1–2 per video,
  never two within 6 s, on the line that turns the talk. → `creative-plan-details/depth-pack.md`.
- **PREMIUM PACK:** `Glossy`, `GlowPill`, `BadgeOrbit`, `SideCards`, `Checklist`, `Cutout bg: "poster"`, and type
  looks `lift`/`bloom`/`lumen`/`neon` (plus `sweep`, `font: "script"`, per-line `track`/`grad`/`echo`/`align`);
  caption looks `lumen` and `poster` → `creative-plan-details/premium-pack.md`.
- **NOTE PACK:** `HeadNote`, `NoteTags`, `NoteBoard`, `NoteClips`, `BigNote`. Notes live in the headroom
  (y ≈ 270 → the hair) and beside the head, never on eyes or mouth. One focal note at a time: a `HeadNote` plus
  one `NoteTags` group (or one `BigNote`) is the maximum together; a `NoteBoard` replaces everything else.
  Caption look `note`; a zone with `"tone": "ink"` renders the boxless looks (`note`, `reel`, `poster`, `lumen`,
  `type`, `clean`) in ink without a shadow → `creative-plan-details/note-pack.md`.
- **Custom components:** for the video's signature image when no library element shows it — write a component in
  the work folder, list it in `custom_components`, use its export name as `type`. Contract and examples:
  `references/custom-components.md`; worked examples `assets/custom-examples/SceneCrowd.jsx` and
  `ScenePriceTag.jsx`. Time refs in any `...At` key and in `items[].at` are resolved; `prompt` + `typeAt` hides
  captions while the quote types. → `creative-plan-details/custom-brand-cutout.md`.

## Background removal: text behind the speaker, Cutout

The engine cuts the speaker out with a local person matte (no API), only for the seconds that need it, and draws
the person again **above** two extra layers. `"layer": "behind"` on any overlay (usually a `KineticTitle`) → text
sits on the wall and the speaker's head and shoulders pass in front of it: make the word **wider than the head**
(one word, 250–320 px, IMPACT `Anton`/EDITORIAL serif), head covering only the lower third (y ≈ 280–340 in `talk`
framing); ink on light walls, paper on dark ones; the face-cover lint skips this layer on purpose — check
readability on the stills. `Cutout` replaces the background for a beat (1.5–3 s, at most twice per video) and pops
the speaker forward with a white sticker outline; the `bg: "poster"` colour-field variant is in the premium detail.
Cost: ~1 s of compute per footage frame (30 fps masks, cached, resumable; stills compute only what they show) —
keep the total under ~6 s of footage for Cutout; everything on layer `behind` (DepthText, back half of HeadRing,
FeedWall, DollyZoom, FrameEscape) needs the matte for its seconds (a 35 s video with 5–6 depth moments is
~12–14 s of matte). Works on full-frame shots only (cards/split are skipped); `"matte": {"fps": 24}` lowers cost;
if the model can't be downloaded the render continues without the cut-out. Full recipes:
`creative-plan-details/custom-brand-cutout.md` and `creative-plan-details/depth-pack.md`.

## Honesty rules

- Chat panels and prompt bars are generic illustrations — no real product names, logos or UI copies, never shown
  as "proof". Search bars and floaters are generic shapes — never a real search engine's colours, logo or layout.
- Do not invent URLs, prices, numbers, testimonials or course features the user did not provide. Brand text only
  as the user wrote it. `Counter` shows ONLY numbers that were said/written.
- Every graphic word must come from the transcript or `user_copy` / `copy: "user"`; light spelling normalisation
  is fine, no new content. Queries shown are the spoken words.

## Planner output you must read

plan-edit prints, besides the summary:

- `editor:` fillers cut, cut transitions chosen, rhythm pushes added, longest static stretch.
- `NOTE:` automatic decisions (captions hidden under a title, hook push) and `RETAKE?` suggestions — read the
  quoted words; if it is really a restart add the range to `remove_words`, otherwise ignore it.
- `variety:` number of different devices, signature moments and custom component files.
- `NOTE: CONCEPT?` / `NOTE: SIGNATURE?` — no concept / nothing only this video has: the plan is a template.
- `NOTE: CONTRAST?` — a Cutout / poster colour is close to the speaker's clothes: pick a contrasting field colour.
- `LINT:` technical problems (safe zone, caption band, missing files, unknown overlay types, custom component
  misuse). Fix all.
- `SLOP:` taste problems (see `references/anti-slop.md`), including `monotony` (one type used too often) and
  `same look` (three identical titles). Fix all, then re-run until it prints `CLEAN`.

## sfx

Automatic cues come from layouts and overlays (see `references/audio-guidelines.md`). Add explicit ones for
moments that need weight: `{"at": "w:13", "kind": "impact", "gain_db": -2}`.

Kinds: `whoosh swoosh pop click tick typing impact riser ding shimmer snap scribble glitch paper page`; object
palette `shutter focus servo recbeep printer register clack clock projector burn boom typekey typewriter carriage
scratch static pin stamp notify crackle mic flap`; reels palette `air swish swell sub bubble tap mouse swipe`.
`dur` applies to `air/swish/swell/swipe` and to `servo/printer/clock/projector/burn/static/crackle/flap`.
`typing`/`typewriter` loop until `until` (default 0.8 s; `typing` needs `until`); `typewriter` + `"bell": true`
ends with the carriage bell. `scribble` = marker on paper, `glitch` = digital stutter, `paper` = a strip of tape
laid, `page` = a sheet sliding over the frame. `whoosh`/`riser`/`page` are pre-rolled so their peak lands on `at`.

## Reels kit and caption page breaks

`PageCut`, `BlurBeat`, `IconRow`, `NameStrip` and the `duo` caption look are documented in
`references/reels-kit.md`. Plan them like any overlay (word refs, spoken words only); default layers, caption
hiding and sounds come from the style-configs automatically. A PODCAST two-camera feel is `camera` keys
`talk` / `close` with `dur: 0`.

Caption pages already break at punctuation, pauses, sentence starts (from the transcript), layout changes and
hard camera cuts (keys with `dur: 0`). For a transcript without punctuation add phrase breaks explicitly:
`"captions": {"breaks": ["w:13", "w:16", "t:9.4"]}` (a new page starts at each).

## Minimal examples

Auto edit, no graphics: `{}`

Captions + hook + one punch-in:

```json
{"style": "impact",
 "captions": {"zones": [{"from": "t:0", "to": "w:6e", "variant": "hook"}]},
 "emphasize": [{"w": 4, "icon": "bolt"}],
 "camera": [{"at": "t:0", "preset": "talk"}, {"at": "w:4", "preset": "punch"}]}
```

A full worked plan (before/after split, feature tiles, chat revision, end card) is in
`assets/examples/talking-head-ad.creative.json` with notes on why each beat was chosen.

## Detail Files

- `creative-plan-details/top-level-camera-layouts.md` — full annotated top-level JSONC, camera preset examples,
  and layout params/transitions. Open with `muse.read` when writing beyond the summary above.
- `creative-plan-details/overlays-core.md` — param table for the core overlays (Viewfinder … StickerStack). Open
  when using any core overlay.
- `creative-plan-details/mograph-mix.md` — MOGRAPH MIX looks, scene types, HeroTitle variants, Accents,
  ShapeWipe, EndCard `hero`. Open when building a MOGRAPH MIX scene or hero title.
- `creative-plan-details/storyteller.md` — MoodGrade moods, SearchStack, Floaters, Shout, StoryTitle, SceneLens.
  Open when directing a STORYTELLER beat.
- `creative-plan-details/scenebuild.md` — SceneBuild item fields and the full kind table (figure, crowd, thing,
  card, tag, bar, steps, frame, …). Open when composing a SceneBuild scene.
- `creative-plan-details/custom-brand-cutout.md` — custom component contract pointers, brand-kit schema and
  precedence/conversion, text-behind-speaker recipe, Cutout params. Open for custom components, brand kits or
  matte effects.
- `creative-plan-details/depth-pack.md` — DepthText modes, HeadRing, Doodles, FeedWall, DollyZoom, FrameEscape
  with params, sounds, limits and schema examples. Open for any layer-`behind` / depth effect.
- `creative-plan-details/premium-pack.md` — Glossy, GlowPill, BadgeOrbit, SideCards, Checklist, Cutout
  `bg: "poster"`, lumen/neon/lift/bloom type looks and caption looks. Open for premium-pack elements.
- `creative-plan-details/note-pack.md` — HeadNote, NoteTags, NoteBoard, NoteClips, BigNote with params and
  placement rules. Open for NOTED-style explanations above the head.
