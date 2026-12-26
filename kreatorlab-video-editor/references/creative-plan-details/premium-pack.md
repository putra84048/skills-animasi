# PREMIUM PACK — creative.json detail

Detail for `../creative-plan.md`. Open when using Glossy, GlowPill, BadgeOrbit, SideCards, Checklist, Cutout bg:"poster", or lumen/neon/lift/bloom type looks.

---

## PREMIUM PACK: glossy objects, glass pills, badge arcs, side cards, checklists, colour fields

The polished pieces of high-end AE Reels (v3.9). They render in every style and are the identity of LUMEN and POSTER.
All default to layer `below` (captions stay on top). Positions: `slot` around the face (`above`, `above-left`,
`above-right`, `left`, `right`, `chest`, `chest-left`, `chest-right`, `shoulder-left`, `shoulder-right`, plus `dx`/`dy`)
or absolute `x`/`y` (centre). Text is spoken words or user copy.

| type | What it is | Key params |
|---|---|---|
| `Glossy` | glossy 3D objects that spin around their vertical axis (width follows the angle, the rim shows the thickness, a specular band slides across) and float with depth of field and a soft glow | `items: [{kind, at, until?, slot / x,y, size (110-150), depth 0-1, spin (turns/s, 0.55), symbol (coin: 1-3 chars, "Rp", "%"), dx, dy}]`; kinds `coin` `check` `cross` `star` `heart` `bolt` `up` `down` `plus`; `glow: false` |
| `GlowPill` | a pill with spoken words and a round badge that pops in with a glint ring | `text` (1-4 words), `sub`, `subAt`, `at`, `badge` (`check` `cross` `star` `bolt` `up` `down` `plus` `none`), `badgeAt`, `side` (`right`/`left` badge), `surface` (`glass` default / `paper` / `ink` / `accent`), `size` (44-52), `slot` / `x`,`y` |
| `BadgeOrbit` | round badges with icons or kit objects on an arc around the head, popping in one by one, slowly swaying | `items: [{icon | thing, at, tone}]` (4-7), `radius` (0.98 × face height), `from`/`to` (degrees, 195 → 345 = over the head), `lift`, `size` (84-100), `surface` (white / `glass` / `ink`) |
| `SideCards` | tilted rounded cards flying in beside the head (motion blur, a turn, settling at ±8°, floating) with a label chip | `items: [{src (the user's photo/clip path) | frame (source seconds: the speaker's own frame) | thing (kit object on a gradient), label, side, at, until, tilt, dy, grad}]`, `w` (290), `h` (360), `spread`, `frame: false` (no white border) |
| `Checklist` | a list over a blurred, tinted copy of the frame: header pill, rows sliding in from the left, each check badge pops on its word | `title`, `titleAt`, `items: [{text, at}]` (2-4), `y` (420-520), `w` (780), `size` (40-46), `tint`, `blur` (22), `dim`, `badge` (`"tint"` = flat check disc in the tint colour, no gloss), `backdrop: false` (no blur) |
| `Cutout` `bg: "poster"` | the POSTER colour field: a lit radial gradient (light spot, two faint rings, floor shade) opening as a circle from the head; the speaker pops forward with a soft shadow | `color`, `color2` (deep tone), `outline: 0`, `pop` (1.03), `pattern` (dot screen), `rings: false`, `openDur` (0.42) / `closeDur` (0.3) / `ease: "sine"` (an even reveal), `shrink` (0.75-0.85: the speaker steps back, anchored to the bottom edge, after the field covers the frame and before it closes - room for a title above a high head; face-tracked overlays follow), `shrinkDur` (0.6) |

Type looks `look: "lift"` (solid type with a hard accent-colour drop under it + soft falloff) and `look: "bloom"`
(the colour with a faint halo of itself) for every style (v4.1).
Type looks added for every style: `look: "lumen"` (vertical three-stop gradient + bloom + halo, `grad`: `fire` `gold`
`ice` `mint` `rose` `violet` `silver` or three hex colours) and `look: "neon"` (thin glowing tube); `sweep: true` (a
light band crosses each word once after it lands); `font: "script"` (the style's handwritten script, LUMEN: Ms Madi);
per-line `track` (letter spacing, 0.3 for kickers), `grad`, `echo` (outlined ghosts stepping down under that line,
POSTER titles); `align: "left"/"right"` (x = edge, default 70 px in). Styles can set `depth_defaults` (LUMEN: lumen look
+ sweep; POSTER: fill) - a line's own `look` always wins.

Captions: `lumen` (white words rising out of a blur, emphasis = luminous gradient) and `poster` (heavy white words
popping up, emphasis on a solid accent label).

```jsonc
// schema only - placeholder words; every real plan uses its own transcript
{"type": "DepthText", "mode": "stack", "start": "w:3", "end": "w:9", "y": 280,
 "lines": [{"text": "jalan terus", "at": "w:3", "size": 120, "font": "script"}, {"text": "omzet", "at": "w:4", "size": 250, "grad": "fire"}]}
{"type": "DepthText", "mode": "stack", "layer": "below", "start": "w:12", "end": "w:16", "y": 870,
 "lines": [{"text": "kamu cuma", "at": "w:12", "size": 44, "font": "ui", "track": 0.3, "look": "fill", "tone": "paper"}, {"text": "angka", "at": "w:13", "size": 200, "grad": "gold"}]}
{"type": "Glossy", "start": "w:13", "end": "w:17", "items": [{"kind": "coin", "symbol": "Rp", "at": "w:13", "slot": "left", "size": 130}, {"kind": "coin", "at": "w:14", "slot": "above-right", "depth": 0.8}]}
{"type": "GlowPill", "start": "w:20", "end": "w:24", "text": "langsung jadi", "badge": "check", "slot": "chest", "dy": -30}
{"type": "Cutout", "start": "w:30", "end": "w:36", "bg": "poster", "color": "#2346F0", "color2": "#0B1660", "outline": 0}
{"type": "DepthText", "mode": "stack", "start": "w:30", "end": "w:36", "y": 285, "lines": [{"text": "siapa", "size": 200, "tone": "paper"}, {"text": "sangka?", "size": 230, "tone": "accent2", "echo": 3}]}
{"type": "BadgeOrbit", "start": "w:40", "end": "w:45", "items": [{"icon": "heart", "at": "w:40"}, {"thing": "cup", "at": "w:40+0.12"}, {"icon": "star", "at": "w:40+0.24"}]}
{"type": "SideCards", "start": "w:48", "end": "w:54", "items": [{"src": "/mnt/user-data/uploads/foto1.jpg", "label": "nasi bakar", "side": "left", "at": "w:49"}, {"frame": 12.4, "side": "right", "at": "w:52"}]}
{"type": "Checklist", "start": "w:60", "end": "w:70", "title": "kuliner", "items": [{"text": "rempah", "at": "w:61"}, {"text": "teknik masak", "at": "w:64"}]}
```

