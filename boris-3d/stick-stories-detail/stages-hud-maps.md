# Stick stories — Stages, HUD and maps detail

Set families, HUD sizes and map recipes for S09. Open when building sets or graphics.

## Stages

Every set is a stack of flat cards standing at depths (metres, +z toward camera, people at z = 0):

| Layer | z (m) | What |
|---|---|---|
| Sky card (exteriors) | -30 to -40 | gradient sky, moon, stars |
| Far layer | -12 to -25 | hills, tree line, skyline dots, tower with a lit window grid |
| View through windows | -5 to -8 | street, skyline, garden, painted and dimmer |
| Back wall | -3.5 | wall colour, wainscot band, ceiling band (14 to 25 % of the picture) |
| Wall-hung items | -3.45 | frames, clock, shelves, calendar |
| Furniture against the wall | -3.0 to -2.5 | counter, wardrobe, bed head, fridge |
| Mid floor | -1.5 to -0.5 | table, sofa, desk |
| People | 0 | the cast (feet on y = 0) |
| Foreground occluder (optional) | +1 to +3 | table edge, chair back, blurred shoulder of another person (over-the-shoulder head 0.4 to 0.6 of the picture height) |

- Parallax in a truck: the back wall moves 1.0x, mid props 1.2x, front props 1.35 to 1.4x the camera move. With a perspective camera at the framing distances above this happens by itself; do not fake it with per-layer offsets.
- **Two set families.** Room (about 70 % of story shots): a frontal box room seen from neck height, back wall filling the frame, floor line at about 70 % of the picture, a plank floor fanning to a vanishing point above the frame, thin side walls, 10 to 25 small props, muted palette (mean saturation 24 to 29 %), strong vignette, motivated light. Stage (the storybook variant): flat side-on rooms, no ceiling or side walls, one dominant hue per set (orange nap room, blue study), a wainscot band, a flat floor band with an elliptical sheen under the action, near-black silhouette furniture, spotlight cones, floating dust motes, saturation about 44 %.
- Moods of the same set (multiply wall and prop colours): day 1.0 (warm walls, cool sky in the window); dusk 0.7 (practicals on, violet to peach window); night 0.35 (grey-violet blue, all colour from practicals: lit doorway, monitor, lamp, moon); candle 0.2 (one warm pool); memory = grey-blue flashback; alarm = red wash. Every custom card takes the mood multiplier too, except lit things (signs, lit windows, screens) which stay full bright.
- Every outdoor place needs a horizon at the framing you use: a sky card plus a far layer. A medium in front of a wall with no sky reads as a flat green or grey slab.
- A story uses 3 to 4 recurring "home" places for about half its time, plus 20 to 35 one-shot places for 1 to 3 s montage beats. The same place looks identical in every shot (build it once as a function).
- Scale: a door opening 1.85 m, a dining chair seat 0.45 m, a desk top 0.75 m, a mug 0.10 m tall, a room back wall 7 to 9 m wide in a full wide.
- Close-ups show the same room behind, blurred, often with a sharp foreground strip at the bottom. A plain soft-gradient backdrop is allowed only for deliberate close-ups.

**HUD, maps and graphics rules**

- Corner HUD, one element per corner: top-left = chapter or time label OR the "+" icon; top-right = checklist OR countdown (timer or ring) OR the "-" icon; bottom-right = the running counter OR a clock; bottom-left = the "later" caption OR a stat box. Pills go top-centre or bottom-centre, never over a face; everything stays inside the picture (never on the bars).
- One look per running device: the counter that runs the whole video (lives, seconds left, money) is ONE kind with one position, decided before any shot is built. Full-frame graphics hide it.
- Sizes (design px of 1920x1080): pill height 100 with cap height 47 (small pill 60 / 28); rows stack at 1.35 x pill height; corner label caps 43 px; "later" caption 28 px, tracking 0.25, colour #d2c7bc, 110 px from the side edge; stat box value 53 px; running counter 26 px caps, 89 px in from the side and 57 px in from the bar, cream #f9eadd with a soft dark halo; big centred count 109 px; countdown ring stroke 0.13 x radius, arc #5aa9ff, red #ff5a4e from 5 down, number 0.5 x radius; typed text 40 px at 24 characters a second.
- Entrances: pop (opacity 0.35 to 1, scale 1.08 to 1 over 3 frames); labels and titles fade in 4 frames; list items 5 frames; lines and routes draw on in 8 to 12 frames; counts ease to their value (money 20 frames ease-out, counters 37 frames). An element tied to a word starts 0 to 3 frames before it; exits are hard cuts; text holds at least 1.5 s after it settles.
- Counts start on their trigger, so start them their length BEFORE the spoken number ends if they must land on it.
- Maps (full-frame graphics, held 4 to 10 s across 1 to 3 sentences): world map from a public-domain Natural Earth outline, one-colour line art on a near-black navy (#0f1220 board, gold #d7a14d lines, or steel #bfc7e1, or a dot grid); pins pop on their words; leader lines draw to a place in 12 frames; routes draw in 9 frames with a slight bend; push into a region x2.6 in 8 frames. City grid: red lines on black, 72 px cells, dots at crossings, small square icons, a route drawn dashed. Floor plan: amber line art on black, exits marked with a red X, a path drawn on. Diagram: blueprint line drawings drawing on in about 13 frames on navy. Terminal: navy board, JetBrains Mono caps 88 px, one character a frame, block cursor blinking 9 frames off / 14 on. Over a long graphic the camera tours: 0.5 to 2.5 s pans or zooms with 0.5 to 1.5 s holds.
- Statement pills: dark capsule, thin coloured border, cream caps; gold = fact, red = danger, green = success, blue = gadget, violet = prediction, amber fill = the chosen option. Prediction tags pin to the thing ("UMBRELLA 97%").
- No rubber stamps, verdict plaques or boxed red words slammed onto the picture; show the fact as an object, a pill, a counter or a marker ring. Every name, brand, sign and logo is invented.
