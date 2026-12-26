# Top-level fields, camera, layouts — creative.json detail

Detail for `../creative-plan.md`. Open when writing the top-level skeleton, settings, camera presets or layout transitions beyond the summary in creative-plan.md.

---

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
  "fit": "crop",                            // optional: wide (16:9) footage in a tall canvas fills the frame cropped on the
                                            // tracked face (default for RENUNG..SAYUP); "contain" = the whole frame over a blur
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
  "emphasize": [13, {"w": 27, "icon": "scissors"}],   // emphasis chips (max one per caption page); icons below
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

