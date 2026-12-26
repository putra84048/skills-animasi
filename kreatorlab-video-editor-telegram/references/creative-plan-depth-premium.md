# creative-plan — DEPTH & PREMIUM packs
Detail for `creative-plan.md`. Open for DepthText/HeadRing/Doodles/FeedWall/DollyZoom/FrameEscape, or Glossy/GlowPill/BadgeOrbit/SideCards/Checklist/poster Cutout and type looks.

## DEPTH PACK: type behind the speaker, rings and doodles around the head, the endless feed

The premium motion-designer Reels layer tricks. They use the person matte (layer `behind`: the speaker passes in front)
and the face track (things stay on the head while the camera moves). Every overlay here renders in every style.
Text is always spoken words (or user copy); `tone: "auto"` (default) picks ink type on light walls and paper type on
dark ones - the planner samples the wall brightness from the footage (`wallLum` in edit.json).

| type | What it is | Key params |
|---|---|---|
| `DepthText` | big type BEHIND the speaker (default layer `behind`), four modes. **`stack`** lines rise out of masks one by one (letter spacing tightens, slow 4 % creep) - a number, a short claim. **`echo`** one word slams in and outlined copies fan out above/below it - the shock word. **`wall`** rows of a repeated phrase sliding in alternating directions (marquee), optional endless upward drift (`scrollY`) and a speed `ramp` - loops, "terus-terusan", infinite, addiction. **`split`** two words appear from the centre and part to the left/right edges above the head - a two-part reveal | `mode`, `text` / `lines: [{text, at, size, look, tone}]`, `text2` (split), `at`, `y` (top of the block, 270–520: the head should cover only its lower part), `size` (stack 200–260, echo 200–240, wall 130–170, split 170–210; type auto-fits the frame with the font's real metrics), `look`/`looks` (`fill` `outline` `chrome` `gradient` `extrude` `glow`, alternate per line/row), `tone`/`tones` (`auto` `ink` `paper` `accent` `accent2` `danger` `#hex`), `echoes` (3), `echoTone`, `rows` (5), `speed` (px/s), `ramp` (end speed ×), `scrollY` (px/s), `sep` (`"  •  "`), `parallax` (0.1: the type drifts against the face = depth), `creep`, `case` (`upper` default, `none` as spoken, `lower`), `font` role (`display` default · `accent` = the style's italic accent serif, as spoken · `serif` · `condensed` (Anton) · `ui`) on the overlay, per line (`lines[].font`), per wall row (`fonts: ["display", "accent"]` alternates) or per split word (`fonts: ["accent", "display"]`) |
| `HeadRing` | a ring of spoken words orbiting the head in 3D: the back half passes BEHIND the head (mirrored, dimmer), the front half in front of it. One HeadRing = two halves (the planner splits it) | `text` (1–4 spoken words, repeated around the ring), `at`, `size` (50–64), `tone` (`paper` reads best over hair; a contrasting edge is drawn automatically), `radius` (0.92 × face height), `tilt` (ry/rx 0.2), `lift` (0.6–0.66 × face height above the face centre: crosses the hair, not the eyes), `roll` (deg), `speed` (rad/s, 0.8–1.1), `dir: "reverse"`, `line: false` (no orbit line), `glow` |
| `Doodles` | hand-drawn marker doodles around the head that draw on stroke by stroke and "boil" at 12 fps like real hand animation; they follow the face and stay inside the safe area | `items: [{kind, at, until?, side: "right"/"left", scale, dx, dy, color, width, dur, label?}]`, kinds: `sparks` (realisation, "ternyata"), `swirl` (hooked, dizzy, "susah berhenti"), `question` (curious), `exclaim` (alarm), `halo` (innocent, "niatnya"), `circle` (this person / me), `shock` (radiating lines on a shock word), `crown` (winner), `bulb` (idea), `stars` (dizzy, overwhelmed), `arrow` (pointing at the head, optional spoken `label`), `scribble` (stress, chaos), `drops` (nervous), `heart` (love); `color` (`auto`, `accent`, `paper`…), `boil: false`, `glow` |
| `FeedWall` | an endless tilted wall of vertical video cards scrolling up behind the speaker (background replaced): the speaker's own frames (`frames_src: "auto"`) or plain colour cards with a generic skeleton (no real app UI); each `swipes` cue snaps one card up like a thumb flick; the speed ramps | `frames_src` (`"auto"` or source seconds), `frames` (8), `cols` (3), `cardW` (300–340), `gap`, `speed` (px/s), `ramp`, `swipes: [time refs]`, `tilt: [rotX, rotZ]` (16, −10), `scale` (1.25–1.3), `dim`, `blur` (1.2 px depth of field), `bg` (backing colour, `"none"` keeps the wall), `palette` |
| `DollyZoom` | the vertigo shot on one key line: picture and speaker punch in together on the word, then only the room eases back while the speaker keeps their size (the room "falls away"); a soft darkening and radial streaks while it moves; without a matte it is a plain punch-in | `amount` (0.2; 0.06–0.4), `pull` (s the room takes to fall back, 1.5); 1.2–3 s; layer is always `behind` |
| `FrameEscape` | the picture shrinks into a rounded card cut off under the chin, and the head (matte) breaks out over its top edge; the backdrop is the style's board with a dot pattern and an accent glow; optional one big spoken word above the head, its lower part behind the hair | `scale` (0.8), `text` (one short spoken word), `at`, `bg`, `edge` (auto: the colour that reads on the backdrop), `edgeWidth` (9), `pattern` (false = plain); 1.6–3.5 s; layer is always `behind` |

Camera hits (in `camera`): `{"at": "w:20", "preset": "shake", "amount": 1, "dur": 0.45}` (decaying handheld shake on an
impact word - everything face-tracked shakes with the footage) and `{"at": "w:40", "preset": "glitch", "dur": 0.3}`
(RGB split + horizontal jitter at 30 Hz, for digital/tech words or a hard turn). Sounds: `impact` / `glitch`.

DollyZoom and FrameEscape are the two camera moves: 1-2 per video, never two within 6 s (the planner flags it), on the
line that turns the talk. Sounds: a low `sub` hit + `air` (DollyZoom), `swoosh` + a `whoosh` on the word (FrameEscape).

Cost: everything on layer `behind` (DepthText, the back half of a HeadRing, FeedWall, DollyZoom, FrameEscape) needs the person matte for its
seconds (~1 s compute per footage frame at 30 fps, cached). A 35 s video with 5–6 depth moments is ~12–14 s of matte.

```jsonc
// schema only - the words are placeholders; every real plan uses its own transcript
{"type": "DepthText", "mode": "stack", "start": "w:12-0.05", "end": "w:17", "y": 300,
 "lines": [{"text": "cuma", "at": "w:12", "size": 130, "look": "outline"}, {"text": "3 hari", "at": "w:13", "size": 250}]}
{"type": "DepthText", "mode": "echo", "text": "gratis?", "start": "w:20-0.02", "end": "w:21e+0.25", "y": 430, "tone": "danger", "echoTone": "ink"}
{"type": "DepthText", "mode": "wall", "text": "ulang lagi", "start": "w:40-0.12", "end": "w:44", "y": 220, "rows": 5,
 "size": 150, "speed": 240, "ramp": 2, "scrollY": 50, "looks": ["fill", "outline"], "signature": true}
{"type": "DepthText", "mode": "split", "text": "sebelum", "text2": "sesudah", "start": "w:51-0.08", "end": "w:54", "y": 280, "tones": ["accent", "ink"], "fonts": ["accent", "display"]}
{"type": "HeadRing", "text": "terus dan terus", "start": "w:60-0.1", "end": "w:64", "size": 60, "tone": "paper", "lift": 0.64}
{"type": "Doodles", "start": "w:66", "end": "w:75", "items": [{"kind": "sparks", "at": "w:66", "until": "w:69"}, {"kind": "swirl", "at": "w:73", "color": "accent"}]}
{"type": "FeedWall", "start": "w:80-0.1", "end": "w:92", "frames_src": "auto", "swipes": ["w:85", "w:87", "w:89"], "ramp": 1.8}
{"type": "DollyZoom", "start": "w:96-0.1", "end": "w:100e+0.2", "amount": 0.2}
{"type": "FrameEscape", "start": "w:110-0.1", "end": "w:116e+0.5", "text": "bukti", "at": "w:116"}
```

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
