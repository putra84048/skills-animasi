# creative.json — the footage-specific scene plan

`plan-edit.py` does the reusable work automatically (pause cuts, captions, framing, SFX, music). `creative.json` holds only the choices that depend on *this* footage: which words get emphasis, where the camera punches in, when the layout changes, which graphics appear. Everything is optional; an empty `{}` gives a clean captions + zooms + sound edit.

## Time references

Times are **time references**, so the plan survives re-cutting (changing pause threshold or trimming):

| Ref | Meaning |
|---|---|
| `"w:12"` / `"w:12e"` | start / end of transcript word 12 (index in `transcript.json` → `words[].i`) |
| `"w:12+0.2"`, `"w:12-0.1"` | with an offset in seconds |
| `"s:4.5"` | source-time seconds (mapped through the cuts) |
| `"t:3.2"` | edited-timeline seconds (what the user sees as "detik 3") |
| `"end"` | end of the edit |

Any key named `start`, `end`, `at`, `from`, `to`, `cutAt`, `subAt`, `kicker`, `wordmark`, `button`, `hit_at`, `break_at`, `until` or ending in `At` is resolved. Other strings are left alone.

## Top-level fields

```jsonc
{
  "concept": {"idea": "the picture this video is about", "signature": "the one moment only this video has"},  // see SKILL.md 'Direct it first'
  "brand_kit": "/mnt/user-data/uploads/brand-kit-toko.json",
  "custom_components": ["/home/claude/work/mograph-mix/components/SceneCrowd.jsx"],
  "style": "impact",                       // impact | system | editorial | creator-pop | mograph-mix | storyteller | depth | lumen | poster | noted
  "style_overrides": {"colors": {"accent": "#00E5A0"}},
  "colour": "style",                        // "style" (default grade) | "original" (see below)
  "fit": "crop",                            // wide footage in a tall canvas: "crop" on the tracked face (default for RENUNG..SAYUP) | "contain" = whole frame over a blur
  "settings": {
    "fps": 60,                              // always 60 in this skill (the planner enforces it)
    "editing_intensity": "medium",          // low | medium | high -> pause threshold + padding, punch-ins
    "aspect_ratio": "9:16",                 // 9:16 | 16:9 | 1:1 | 4:5
    "target_duration": null,                // seconds; tightens pauses only, never deletes words
    "caption_style": "kinetic",             // kinetic (style default) | clean | highlighted
    "music": "enabled",                     // enabled | disabled
    "sound_effects": "medium",              // off | subtle | medium | energetic
    "visual_overlays": "moderate",          // minimal (priority 1 only) | moderate (<=2) | extensive (all)
    "remove_fillers": true                  // cut "eh/emm/anu/um/uh" automatically (default true)
  },                                        // unset settings come from the style's "defaults", then the global defaults
  "trim": {"start_at_word": 0, "end_after_word": 92, "head": 0.1, "tail": 0.15},
  "remove_words": [[40, 47]],               // retakes / flubs to cut out entirely (inclusive word ranges)
  "keep_words": [12],                       // never auto-cut these words (e.g. an "eh" that is part of a joke)
  "auto_retakes": false,                    // true = apply every RETAKE? suggestion without review
  "cut_fx": "auto",                         // "auto" (style) | "none" | [{"at": "w:31", "fx": "zoom|whip|push|flash|leak", "dir": 1|-1}]
  "auto_rhythm": true,                      // insert slow pushes where nothing changes for longer than the style allows
  "auto_hide_captions": true,               // hide captions under a KineticTitle/EndCard that shows the same words
  "user_copy": ["Kelas Editing AI", "Diskon 50%"],   // exact text the USER wrote (allowed in graphics besides transcript words)
  "end_hold": 1.0,                          // seconds of graphics after the footage ends (end card)
  "jump_zoom": true,                        // alternate zoom at every jump cut (set false when layouts already change at cuts)
  "glossary": {"Klod": "Claude"},           // display spelling for brands/terms; multi-word keys merge words into one token
  "emphasize": [13, {"w": 27, "icon": "scissors"}],   // emphasis chips (max one per caption page)
  "auto_emphasis": true,                    // default true only when "emphasize" is empty (ALL-CAPS, numbers, glossary)
  "captions": {
    "y": 1244,                              // caption bottom edge (px). Default per aspect keeps it in the safe zone
    "maxWidth": 920,
    "breaks": ["w:13", "t:9.4"],            // explicit page breaks (for transcripts without punctuation)
    "zones": [
      {"from": "t:0", "to": "t:0.4", "variant": "raw"},
      {"from": "t:0.4", "to": "w:14e", "variant": "hook"},
      {"from": "w:81", "to": "end", "y": 858, "size": 54},
      {"from": "w:84", "to": "w:86", "hidden": true}
    ]
  },
  "camera":  [ ... ],
  "layouts": [ ... ],
  "overlays": [ ... ],
  "sfx": [ ... ],
  "music": {"hit_at": "w:92", "break_at": "w:81", "db": -12, "file": "/mnt/user-data/uploads/lagu.mp3"}  // file = the user's own track (their licence)
}
```

**Colour:** `"colour": "original"` (also `"asli"`, `"keep"`, `"none"`, `"off"`, `"ungraded"`; also accepted in `"settings"` and in a brand kit's `defaults.colour`) keeps the user's footage, b-roll and photos in their own colours — identity grade, no grain/vignette/tint/leak, MoodGrade/LightLeak/Flash and flash/leak cuts removed, glitch → shake. `"style"` (default) applies the style's grade, grain, vignette and tint. See SKILL.md hard rule 12.

Caption pages already break at punctuation, pauses, sentence starts, layout changes and hard camera cuts (`dur: 0`). Add `captions.breaks` when a transcript has no punctuation.

## Camera

Applies to footage views with `camera: true` (the full-frame view). Framing is anchored on the tracked face.

```jsonc
{"at": "t:0",  "preset": "talk"}                      // wide (s=1, no reframing) | talk (lifts face above captions) | close
{"at": "w:31", "preset": "punch", "amount": 0.12, "hold": 0.45}   // quick push-in on a word, then relax
{"at": "w:36", "preset": "close", "dur": 1.4}         // slow push over 1.4 s
{"at": "w:57", "s": 1.2, "fx": 0.5, "fy": 0.42, "dur": 0.5, "ease": "camera"}
{"at": "w:20", "preset": "shake", "amount": 1.0, "dur": 0.45}  // impact shake, decays; face-tracked graphics follow
{"at": "w:40", "preset": "glitch", "dur": 0.3}                 // RGB split + jitter hit
```

`fx`/`fy` = where the face should land on the canvas (fractions); the frame is always clamped so no edge shows. Styles with `camera.smooth` (NOTED) make a punch a soft eased push.

## Layouts

Each entry changes how the footage is shown, with a transition. Views are matched by `id` so a view can morph from full-frame into a card.

| preset | What it is | Useful params |
|---|---|---|
| `full` | full-frame, camera-driven, graded | `grade` (0 raw .. 1 edited) |
| `raw-full` | full-frame, ungraded, no reframing ("before") | — |
| `split` | two cards side by side: `raw` (left, ungraded) + `main` (right, edited) | `y`, `h`, `z`, `fy`, `left_tag`, `right_tag`, `border`, `only: "left"/"right"` (single card: no default MENTAH/SETELAH tag) |
| `card` | one rounded card | `rect [x,y,w,h]`, `z`, `fy`, `radius`, `tag`, `border`; also `rot`, `borderColor`, `halftone` (0–0.4), `tape: true` |
| `pip` | round/rounded picture-in-picture (end cards) | `rect`, `size`, `z`, `fy`, `border` |
| `versus` | diagonal split-face, raw left / edited right, white divider | `top`, `bottom` (divider x fractions, default 0.6/0.4), `divider: false` or `{width, color}` |
| `none` | no footage: the style backdrop shows (end cards, MOGRAPH MIX scenes) | — |
| `custom` | your own `views: [{id, rect, radius, z, fx, fy, grade, shadow, border, tag, enter, camera, clip}]` | — |

**Transitions:** `transition` = `morph` (default, eased), `wipe` (accent band reveals left→right; once, for a transformation moment), `cut`, `orb`/`bars` (cover transitions: switch at `at` under a gradient orb opening a circular reveal, or staggered gradient bars; a `ShapeWipe` overlay is generated with a whoosh; MOGRAPH MIX uses `orb` into a scene and `bars` back to the face, optional `color`/`color2`), `bloom`/`iris` (STORYTELLER: `bloom` swells white light to full white at `at` and fades out on the new state; `iris` closes a black circle onto the face and reopens it — `"hold": true` stays black to the end). Plus `dur`, `ease`, `spring: true`, `sfx` (`"none"` to mute). Cover transitions vary per video automatically (orb origin: the face, a corner or the centre; bars up or down, 5–7 strips); pin them with `x`/`y` (orb origin fractions), `dir` (`"up"`/`"down"`), `bars` (count). Tags: `{"text": "MENTAH", "tone": "ink|accent|light", "icon": "sparkle"}` appear inside the card.

## Overlays — common rules

Common fields: `type`, `start`, `end`, `layer` (`back` | `behind` the speaker | `below` captions | `above`, default above; DepthText and FeedWall default to `behind`, DollyZoom and FrameEscape are always `behind`), `priority` (1 essential … 3 decorative; filtered by `visual_overlays`), `sfx: "none"` to mute its default sound, `copy: "user"` when the text was written by the user (otherwise every word must come from the transcript), `signature: true` (the video's signature moment), `cues: [{at, kind, gain_db, until}]`, `hide_captions: true`, `scene: true` (custom full-screen scene under the captions on the backdrop), `box: [x0, y0, x1, y1]` (custom element's bounding box for face/caption collision checks).

**Every overlay renders in every style.** The library is shared: a STORYTELLER `SceneLens` or a MOGRAPH MIX `HeroTitle` can be used in any style and wears that style's colours and fonts (solid surfaces on light styles and the MOGRAPH MIX flat look, glass on dark ones). Pick by what explains the beat, not by the style's own list.

Positions are canvas pixels (1080×1920 for 9:16). **`x` is always the horizontal centre** (default = canvas centre); exceptions are `align: "left"` on KineticTitle/Badge (x = left edge) and LowerThird (left edge). `y` is the top edge for blocks (KineticTitle, cards, Steps, LowerThird) and the centre for single-line pills/numbers (Badge, PromptBar, Counter, FloatCard, Tile). Keep text inside the safe zone and **off the face** — plan-edit flags both.

Icons: `scissors cc sparkle zoom film sound chat play file check send arrowDown arrowRight wand bolt layers wave rec cursor refresh book`.

**Honesty rules (all overlays):** chat panels, prompt bars, search bars and floaters are generic illustrations — no real product names, logos or UI copies, never shown as "proof". Do not invent URLs, prices, numbers, testimonials or course features the user did not provide. Brand text only as the user wrote it. Every text in a scene must be spoken (or user copy) and appear on its word.

Core types (full props in Detail Files): `Viewfinder`, `Badge`, `KineticTitle` (over footage use `paper` + `shadow: true` or a chip tone; plain `ink` only on paper/backdrop), `Waveform`, `Tile`, `FloatCard`, `PromptBar`, `ChatPanel`, `FilmStrip`, `EndCard`, `LowerThird`, `Steps`, `Counter` (only numbers that were said/written), `Callout`, `BRoll`, `ProgressBar`, `LightLeak`, `Burst`, `Flash`, `Scrim`, `TitleCard`, `Sticker`, `StickerStack`.

Style packs (full props in Detail Files):
- **MOGRAPH MIX:** `ScenePhones`, `ScenePrompt`, `SceneFeatures`, `SceneStack`, `SceneChat`, `HeroTitle`, `Accents`, `ShapeWipe`; looks `aurora` (default) / `flat`. A scene = layout `none` + `orb` in, one `Scene*` overlay for exactly that window, layout `full` + `bars` out. Scene→scene: `"exit": "slide"` / `"enter": "slide"`. Content between y ≈ 330 and 1150 so the caption pill (bottom 1244) stays free.
- **STORYTELLER:** `MoodGrade` (one per emotional beat), `SearchStack`, `Floaters`, `Shout` (1–2 per video), `StoryTitle`, `SceneLens`. Captions look `type`: characters type in as spoken, gold caret on the last word.
- **DEPTH:** `DepthText` (modes `stack`/`echo`/`wall`/`split`), `HeadRing`, `Doodles`, `FeedWall`, `DollyZoom`, `FrameEscape`. The two camera moves: 1–2 per video, never two within 6 s. Everything on `layer: behind` needs the person matte (~1 s compute per footage frame at 30 fps, cached).
- **PREMIUM:** `Glossy`, `GlowPill`, `BadgeOrbit`, `SideCards`, `Checklist`, `Cutout` with `bg: "poster"`; type looks `lift`, `bloom`, `lumen`, `neon`, plus `sweep`, `font: "script"`, per-line `track`/`grad`/`echo`/`align`. Captions `lumen` and `poster`.
- **NOTE:** `HeadNote`, `NoteTags`, `NoteBoard`, `NoteClips`, `BigNote`. Notes live in the headroom (y ≈ 270 → hair) and beside the head, never on eyes/mouth. One `HeadNote` plus one `NoteTags` group (or one `BigNote`) max together; a `NoteBoard` replaces everything else. Captions look `note` (NOTED default); a caption zone with `"tone": "ink"` renders the boxless looks (`note`, `reel`, `poster`, `lumen`, `type`, `clean`) in ink without shadow.

**SceneBuild** is the default way to show the script's own images: compose any picture from JSON items (`figure`, `crowd`, `thing`, `icon`, `chip`, `text`, `bubble`, `card`, `tag`, `bar`, `counter`, `bars`, `meter`, `arrow`, `steps`, `frame`, `rect`/`circle`) in a full-screen scene or around the face (`anchor: "face"`, slots never on the face). The planner checks kinds, poses, thing names, face slots, reading time, caption-band collisions and grounding. See Detail Files.

**Custom components (creative mode):** for a signature image no library element shows, write a component in the work folder, list it in `custom_components`, and use its export name as `type`. Contract and examples: `references/custom-components.md`.

**Brand kit:** `"brand_kit": "<path>"` merges a creator's saved `colors`, `styles.<id>.colors`, `fonts` (bundled family ids only, e.g. `PlusJakarta` — full list in `assets/remotion/src/lib/fonts.js`), `copy`, `glossary`, `defaults`. Precedence: style defaults < brand kit < creative.json < what the user asks now. Convert a buyer's `kreatorlab-brand.json` / `voynann-brand.json` to this schema first (SKILL.md → "Brand kit" mapping table).

**Background removal / Cutout:** `"layer": "behind"` on any overlay puts text on the wall with the speaker in front of it (make the word wider than the head, one word 250–320 px, y ≈ 280–340 in `talk` framing; the face-cover lint skips this layer). `Cutout` replaces the background for one payoff beat (1.5–3 s, at most twice per video) and pops the speaker forward with a sticker outline. Cost ~1 s compute per footage frame; keep total under ~6 s of footage; full-frame shots only. If the model can't be downloaded the render continues without the cut-out.

## Reels kit

`PageCut`, `BlurBeat`, `IconRow`, `NameStrip` and the `duo` caption look are documented in `references/reels-kit.md`. Plan them like any overlay. A PODCAST two-camera feel is `camera` keys `talk` / `close` with `dur: 0`.

## SFX

Automatic cues come from layouts and overlays (see `references/audio-guidelines.md`). Add explicit ones for moments that need weight: `{"at": "w:13", "kind": "impact", "gain_db": -2}`. Kinds: `whoosh swoosh pop click tick typing impact riser ding shimmer snap scribble glitch paper page`, the object palette `shutter focus servo recbeep printer register clack clock projector burn boom typekey typewriter carriage scratch static pin stamp notify crackle mic flap`, and the reels palette `air swish swell sub bubble tap mouse swipe`. `dur` applies to air/swish/swell/swipe and to servo/printer/clock/projector/burn/static/crackle/flap; `typing`/`typewriter` loop until `until` (default 0.8 s; `typing` needs `until`; `typewriter` + `"bell": true` ends with the carriage bell); `scribble` = marker on paper, `glitch` = digital stutter, `paper` = tape laid, `page` = sheet sliding over the frame; `whoosh`/`riser`/`page` are pre-rolled so their peak lands on `at`.

## Planner output you must read

`plan-edit` prints, besides the summary:
- `editor:` fillers cut, cut transitions chosen, rhythm pushes added, longest static stretch.
- `NOTE:` automatic decisions (captions hidden under a title, hook push) and `RETAKE?` suggestions — read the quoted words; if it is really a restart add the range to `remove_words`, otherwise ignore it.
- `variety:` number of different devices, signature moments and custom component files.
- `NOTE: CONCEPT?` / `NOTE: SIGNATURE?` — no concept / nothing only this video has: the plan is a template.
- `NOTE: CONTRAST?` — a Cutout / poster colour is close to the speaker's clothes: pick a contrasting field colour.
- `LINT:` technical problems (safe zone, caption band, missing files, unknown overlay types, custom component misuse). Fix all.
- `SLOP:` taste problems (see `references/anti-slop.md`), including `monotony` (one type used too often) and `same look` (three identical titles). Fix all, then re-run until it prints `CLEAN`.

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

- `references/creative-plan-overlays.md` — full props table for the core overlay types (Viewfinder … StickerStack). Open with `muse.read` when using a core overlay whose params are not summarised above.
- `references/creative-plan-mograph-storyteller.md` — MOGRAPH MIX scenes, HeroTitle/Accents/ShapeWipe, and STORYTELLER MoodGrade/SearchStack/Floaters/Shout/StoryTitle/SceneLens. Open for any of those types.
- `references/creative-plan-depth-premium.md` — DEPTH pack (DepthText, HeadRing, Doodles, FeedWall, DollyZoom, FrameEscape) and PREMIUM pack (Glossy, GlowPill, BadgeOrbit, SideCards, Checklist, poster Cutout, type looks). Open for any of those types.
- `references/creative-plan-note-pack.md` — NOTE pack (HeadNote, NoteTags, NoteBoard, NoteClips, BigNote) with examples. Open for NOTED-style plans.
- `references/creative-plan-scenebuild.md` — SceneBuild item kinds/params and the custom-components worked example. Open when composing a scene from JSON or writing a custom component (full contract: `references/custom-components.md`).
- `references/creative-plan-brand-cutout.md` — brand-kit schema/conversion and background-removal/Cutout detail. Open when using a brand kit or `layer: "behind"` / `Cutout`.
