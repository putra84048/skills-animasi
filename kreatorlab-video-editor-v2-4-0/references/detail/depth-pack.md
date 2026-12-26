# Depth pack, background removal and Cutout — creative.json

Detail for `creative-plan.md`. Open when using layer behind text, Cutout, DepthText, HeadRing, Doodles, FeedWall, DollyZoom, FrameEscape, or matte cost matters.

## Background removal: text behind the speaker, Cutout

The engine cuts the speaker out of the frame with a local person matte (no API), only for the seconds that need it,
and draws the person again **above** two extra layers:

- `"layer": "behind"` on any overlay (usually a `KineticTitle`) → the text sits on the wall and the speaker's head
  and shoulders pass in front of it - the Reels "text behind subject" look. Make the word **wider than the head**
  (one word, 250–320 px, IMPACT `Anton`/EDITORIAL serif) and place it so the head covers only the lower third of
  the letters (y ≈ 280–340 in `talk` framing). Ink text on light walls, paper text on dark ones. The face-cover lint
  skips this layer on purpose - check readability on the stills.
- `Cutout` overlay → for a beat the background is replaced and the speaker pops forward with a white sticker outline:
  `{"type": "Cutout", "start": "w:74", "end": "w:81-0.15", "bg": "color" | "blur" | "dim", "color": "accent2",
  "color2": "#4A2FD8", "pattern": true, "outline": 12, "outlineColor": "#FFFFFF", "pop": 1.04}`. Use it on a
  payoff/reveal (1.5–3 s), at most twice per video; stickers/titles placed around the head read beautifully on it.

Cost: ~1 s of compute per footage frame (30 fps masks, cached, resumable; stills compute only what they show).
Keep the total under ~6 s of footage. Works on full-frame shots only (cards/split are skipped). Optional
`"matte": {"fps": 24}` lowers the cost. If the model can't be downloaded the render continues without the cut-out.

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
