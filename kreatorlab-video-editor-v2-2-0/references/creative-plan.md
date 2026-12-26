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
  "concept": {"idea": "the picture this video is about", "signature": "the one moment only this video has"},  // see SKILL.md 'Direct it first'
  "brand_kit": "/mnt/user-data/uploads/brand-kit-toko.json",   // optional: a creator's saved colours/fonts/copy/defaults
  "custom_components": ["/home/claude/work/mograph-mix/components/SceneCrowd.jsx"],  // optional: creative mode
  "style": "impact",                       // impact | system | editorial | creator-pop | mograph-mix | storyteller | depth | lumen | poster | noted
  "style_overrides": {"colors": {"accent": "#00E5A0"}},   // optional brand tweaks (deep-merged)
  "colour": "style",                        // "style" (default: the style's grade, grain, vignette, tint) | "original": the
                                            // user's footage, b-roll and photos keep their own colours - identity grade, no
                                            // grain/vignette/tint/leak, MoodGrade/LightLeak/Flash and flash/leak cuts removed,
                                            // glitch -> shake. Also accepted in "settings" and in a brand kit's "defaults".
  "settings": {                             // same names as the user-facing options
    "fps": 60,                              // always 60 in this skill (the planner enforces it)
    "editing_intensity": "medium",          // low | medium | high   -> pause threshold + padding, punch-ins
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
  "glossary": {"Klod": "Claude"},     // display spelling for brands/terms; multi-word keys merge words into one token
  "emphasize": [13, {"w": 27, "icon": "scissors"}],   // emphasis chips (max one per caption page); icon names in creative-plan-details/overlays-core.md
  "auto_emphasis": true,                    // default true only when "emphasize" is empty (ALL-CAPS, numbers, glossary)
  "captions": {
    "y": 1244,                              // caption bottom edge (px). Default per aspect keeps it in the safe zone
    "maxWidth": 920,
    "zones": [                              // per time-range overrides
      {"from": "t:0", "to": "t:0.4", "variant": "raw"},        // plain "unedited" subtitle look
      {"from": "t:0.4", "to": "w:14e", "variant": "hook"},    // bigger 1-2 word pages
      {"from": "w:81", "to": "end", "y": 858, "size": 54},    // move captions for an end card
      {"from": "w:84", "to": "w:86", "hidden": true}          // hide while a title shows the same word
    ]
  },
  "camera":  [ ... ],
  "layouts": [ ... ],
  "overlays": [ ... ],
  "sfx": [ ... ],
  "music": {"hit_at": "w:92", "break_at": "w:81", "db": -12, "file": "/mnt/user-data/uploads/lagu.mp3"}  // file = the user's own track (their licence)
}
```

## camera

Applies to footage views with `camera: true` (the full-frame view). Framing is anchored on the tracked face.

```jsonc
{"at": "t:0",  "preset": "talk"}                      // wide (s=1, no reframing) | talk (lifts face above captions) | close
{"at": "w:31", "preset": "punch", "amount": 0.12, "hold": 0.45}   // quick push-in on a word, then relax
                                                       // (styles with camera.smooth - NOTED - make it a soft eased push)
{"at": "w:36", "preset": "close", "dur": 1.4}         // slow push over 1.4 s
{"at": "w:57", "s": 1.2, "fx": 0.5, "fy": 0.42, "dur": 0.5, "ease": "camera"}   // explicit
{"at": "w:20", "preset": "shake", "amount": 1.0, "dur": 0.45}  // impact shake (v3.7), decays; face-tracked graphics follow
{"at": "w:40", "preset": "glitch", "dur": 0.3}                 // RGB split + jitter hit (v3.7)
```
`fx/fy` = where the face should land on the canvas (fractions). The frame is always clamped so no edge shows.

## layouts

Each entry changes how the footage is shown, with a transition. Views are matched by `id` so a view can morph
from full-frame into a card.

| preset | What it is | Useful params |
|---|---|---|
| `full` | full-frame, camera-driven, graded | `grade` (0 raw .. 1 edited) |
| `raw-full` | full-frame, ungraded, no reframing ("before") | — |
| `split` | two cards side by side: `raw` (left, ungraded) + `main` (right, edited) | `y`, `h`, `z`, `fy`, `left_tag`, `right_tag`, `border`, `only: "left"/"right"` (single card: no default MENTAH/SETELAH tag) |
| `card` | one rounded card | `rect [x,y,w,h]`, `z`, `fy`, `radius`, `tag`, `border` |
| `pip` | round/rounded picture-in-picture (end cards) | `rect`, `size`, `z`, `fy`, `border` |
| `versus` | diagonal split-face: the same framing on both sides, raw grade left / edited right, white divider (CREATOR POP before/after) | `top`, `bottom` (divider x as fractions, default 0.6 / 0.4), `divider: false` or `{width, color}` |
| `none` | no footage: the style backdrop shows (end cards, and MOGRAPH MIX scenes) | — |
| `custom` | your own `views: [{id, rect, radius, z, fx, fy, grade, shadow, border, tag, enter, camera, clip}]` | — |

`card` also accepts `rot` (tilt in degrees), `borderColor`, `halftone` (0–0.4 dot screen) and `tape: true`.

Cover transitions vary per video automatically (orb origin: the face, a corner or the centre; bars up or down, 5–7
strips). Pin them with `x`/`y` (orb origin, fractions of the frame), `dir` (`"up"`/`"down"`) and `bars` (count).

Transition fields: `transition` = `morph` (default, eased), `wipe` (accent band reveals the new state left→right;
use once for a transformation moment), `cut`, `orb` / `bars` (cover transitions: the switch happens at `at` under a
full-frame gradient orb that opens a circular reveal, or staggered gradient bars sweeping up; a `ShapeWipe` overlay is
generated with a whoosh; MOGRAPH MIX uses `orb` into a scene and `bars` back to the face, optional `color`/`color2`),
`bloom` / `iris` (STORYTELLER covers: `bloom` swells white light to full white at `at` and fades out on the new state;
`iris` closes a black circle onto the face and reopens it - with `"hold": true` it stays black to the end, the
ending); `dur` seconds; `ease`;
`spring: true`; `sfx` (`"none"` to mute).
Tags: `{"text": "MENTAH", "tone": "ink|accent|light", "icon": "sparkle"}` appear inside the card.

## overlays — common rules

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

Honesty rules for overlays: chat panels and prompt bars are generic illustrations — no real product names, logos
or UI copies, never shown as "proof". Do not invent URLs, prices, numbers, testimonials or course features the
user did not provide. Brand text only as the user wrote it.

The full catalogs live in detail files (see ## Detail Files): core overlays, MOGRAPH MIX scenes/titles,
STORYTELLER, SceneBuild, DEPTH PACK, PREMIUM PACK, NOTE PACK, plus custom components / brand kit / Cutout.
Open the matching detail file before using that pack; the examples in each detail file use placeholder words —
every real plan uses its own transcript.

## Planner output you must read
plan-edit prints, besides the summary:
- `editor:` fillers cut, cut transitions chosen, rhythm pushes added, longest static stretch.
- `NOTE:` automatic decisions (captions hidden under a title, hook push) and `RETAKE?` suggestions - read the
  quoted words; if it is really a restart add the range to `remove_words`, otherwise ignore it.
- `variety:` number of different devices, signature moments and custom component files.
- `NOTE: CONCEPT?` / `NOTE: SIGNATURE?` - no concept / nothing only this video has: the plan is a template.
- `NOTE: CONTRAST?` - a Cutout / poster colour is close to the speaker's clothes: pick a contrasting field colour.
- `LINT:` technical problems (safe zone, caption band, missing files, unknown overlay types, custom component misuse). Fix all.
- `SLOP:` taste problems (see anti-slop.md), including `monotony` (one type used too often) and `same look` (three
  identical titles). Fix all, then re-run until it prints `CLEAN`.

## sfx

Automatic cues come from layouts and overlays (see audio-guidelines.md). Add explicit ones for moments that need
weight: `{"at": "w:13", "kind": "impact", "gain_db": -2}`. Kinds: `whoosh swoosh pop click tick typing impact
riser ding shimmer snap scribble glitch paper page`, the object palette `shutter focus servo recbeep printer register clack clock projector burn boom typekey typewriter carriage scratch static pin stamp notify crackle mic flap`, and the reels palette `air swish swell sub bubble tap mouse swipe` (`dur` on air/swish/swell/swipe) (`dur` on servo/printer/clock/projector/burn/static/crackle/flap; `typing`/`typewriter` loop until `until` (default 0.8 s), `typewriter` + `"bell": true` ends with the carriage bell; see audio-guidelines.md for what each is for) (`typing` needs `until`; `scribble` = marker on paper, `glitch` = digital stutter; `paper` = a strip of tape laid, `page` = a sheet sliding over the frame; `whoosh`/`riser`/`page` are pre-rolled so their peak lands on `at`).

## Reels kit (CLEAN, SPOTLIGHT, BOLD, CALM, PODCAST)
`PageCut`, `BlurBeat`, `IconRow`, `NameStrip` and the `duo` caption look are documented in `references/reels-kit.md`.
Plan them like any overlay (word refs, spoken words only); default layers, caption hiding and sounds come from the
style-configs automatically. A PODCAST two-camera feel is `camera` keys `talk` / `close` with `dur: 0`.

Caption page breaks: pages already break at punctuation, pauses, sentence starts (from the transcript), layout changes
and hard camera cuts (keys with `dur: 0`). For a transcript without punctuation add phrase breaks explicitly:
`"captions": {"breaks": ["w:13", "w:16", "t:9.4"]}` (a new page starts at each).

Colour: `"colour": "original"` (also `"asli"`, `"keep"`, `"none"`, `"off"`, `"ungraded"`; or a brand kit
`defaults.colour`) keeps the footage's own colours - see SKILL.md hard rule 12.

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

- `references/creative-plan-details/overlays-core.md` — core overlay catalog (Viewfinder … StickerStack) and icons list. Open with `muse.read` when choosing a core overlay type or checking its props.
- `references/creative-plan-details/mograph-mix.md` — MOGRAPH MIX looks, Scene* overlays, HeroTitle, Accents, ShapeWipe, hero EndCard. Open when building a mograph-mix scene or title.
- `references/creative-plan-details/storyteller.md` — MoodGrade, SearchStack, Floaters, Shout, StoryTitle, SceneLens. Open for storyteller-style beats.
- `references/creative-plan-details/scenebuild.md` — SceneBuild item kinds and planner checks. Open when composing any picture from JSON (see also `references/visual-ideas.md`).
- `references/creative-plan-details/custom-brand-cutout.md` — custom components, brand kit schema/precedence, layer-behind text and Cutout. Open for custom_components, brand_kit, or matte/cutout work.
- `references/creative-plan-details/depth-pack.md` — DepthText, HeadRing, Doodles, FeedWall. Open for type-behind-speaker and depth effects.
- `references/creative-plan-details/premium-pack.md` — Glossy, GlowPill, BadgeOrbit, SideCards, Checklist, poster Cutout, type looks. Open for premium/lumen/poster pieces.
- `references/creative-plan-details/note-pack.md` — HeadNote, NoteTags, NoteBoard, NoteClips, BigNote. Open for NOTED-style explanations above the head.
