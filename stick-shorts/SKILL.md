---
name: stick-shorts
description: Make one 13.5-15 second 9:16 stickman Short where two faceless white tube stickmen face the same situation and make opposite choices, on a split screen with a live counter, 1-3 word speech bubbles, a typed two-line end line at ~82 % and a rewind loop back to the first frame. Higgsfield draws the premium background world (e.g. a lake at night), animates its organic parts as a seamless loop, draws any hero prop, plus the music and sound effects; Claude draws and animates the stickmen and every moving effect in code (Remotion); Higgsfield's Virality Predictor scores the finished Short. Use when asked to make, continue or fix a stick short, or to install this skill. Works without Higgsfield too (section 13).
---

# Stick Shorts

One Short = one continuous 13.5-15 s shot. No cuts, no voice, no captions. Two panels (top and
bottom) show the SAME situation; only the behaviour differs. A counter proves which choice wins,
the cost lands visibly at 9-11 s, a two-line end line types on at ~82 %, then the whole Short
rewinds to frame 0 and loops.

Who makes what:
- **Higgsfield (through the MCP):** the background world (one painted plate per world, reused by
  both panels and by later Shorts), a seamless Kling 3.0 loop of the world's organic motion (water,
  fire, foliage, clouds), made once per world, hero props with a transparent background, the music bed and
  the sound effects, and the Virality Predictor score.
- **Claude in code (Remotion):** the stickmen (a tube rig), every pose and move, and everything that
  moves on top of the world: particles (dust, snow, rain, embers), light flicker and glow, mist,
  glints, stars, ripples, splashes, reflections, film grain, the counter, bubbles, end line and the rewind.

Do the stages in order and never skip the checks. Log every Higgsfield call and its credits in
`COSTS.md` (what, model, settings, credits, running total). Stop and ask before one Short goes over
30 credits (about 12 in a new world; reusing the shipped ramp world, music and effects costs
0-2). No Higgsfield? Section 13 replaces every Higgsfield step.

## 0. Install (first time only)

This folder is the skill AND a ready Remotion project with the engine and one finished example
Short ("Overthinker vs Doer: Same Moonlit Ramp") and its world. Work inside this folder. Tell the
user what you are doing in one line per step.

1. `node -v` must be 20.19+, 22.13+ or 24+. If Node is missing or older, ask the user to install
   the LTS from nodejs.org (one click), then continue.
2. `npm ci` (the exact versions in `package-lock.json`; 1-3 minutes, about 300 MB; Remotion brings
   its own ffmpeg). **Windows:** if PowerShell says "running scripts is disabled", use `npm.cmd`
   and `npx.cmd` instead; don't change the user's execution policy.
3. `npx remotion browser ensure` (the small headless browser Remotion draws with).
4. Test render: `npx remotion render Stick out/test.mp4 --codec h264 --crf 18`. On a Mac,
   `remotion.config.ts` already uses Google Chrome when it is installed. If a render crashes with
   "Target closed" anywhere else, create `local.json` here pointing at Chrome and retry. Windows:
   `{"browserExecutable": "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"}`.
   Tell the user how long it took and where the MP4 is. If it plays, the skill works.
5. Pick the route, once:
   - **Higgsfield (default):** if the Higgsfield tools are connected, call `balance` and tell the
     user their credits. Then ask what Higgsfield can do and what it costs (`models_explore`;
     price any call with `params.get_cost: true`, which is free) and write it to `MODELS.md`.
   - **Without Higgsfield:** if the tools aren't connected, or the user says so, follow
     section 13 for every Higgsfield step below.
   Either way, the shipped ramp world, music bed and sound effects cost nothing to reuse.

Notes for every later step:
- **ffmpeg:** if `ffmpeg` or `ffprobe` isn't installed on this computer, use `npx remotion ffmpeg`
  and `npx remotion ffprobe` wherever this file says ffmpeg or ffprobe. `scripts/popscan.mjs`
  already does this. `scripts/sheet.sh` needs ffmpeg with `drawtext`; without it use the plain
  contact sheet in section 9.
- **A new Short:** copy `src/shorts/01-same-ramp/` to `src/shorts/NN-short-name/` and rewrite its
  `story.ts`. Point the imports in `src/Root.tsx` and `src/StickShort.tsx` at the new story. The
  engine in `src/StickShort.tsx` keeps the panels, world life, HUD, bubbles, end line, rewind and
  sound; its story props (the whiteboard, rod, line and fish of Short 01) are examples: replace
  them with the new story's props, drawn in the same way. Keep `src/TubeRig.tsx` as it is.
- File map: `src/TubeRig.tsx` (the stickman, section 4), `src/StickShort.tsx` (panels, world
  effects, HUD, bubbles, end line, rewind, sound), `src/shorts/NN-short-name/story.ts` (everything
  that changes per Short, section 3), `public/worlds/` (world plates and loops, shared),
  `public/props/`, `public/sfx/`, `public/music/`, `qa/`, `out/`. Log costs in `COSTS.md`.
- Composition `Stick`: 1080x1920, 30 fps, length = `DURATION * 30`. Font: JetBrains Mono 700 and
  800 from `public/fonts/`, held with `delayRender` until both have loaded.

## 1. The story rules (check the beat sheet against these before building)

- 13.5-15.0 s in total (the Virality Predictor takes up to 15 s).
- Frame 0: both panels identical (same pose, same prop, same counter). This frame is also the loop point.
- Something new on screen at least every 1 s in each panel (a move, a bubble, a splash, a counter tick).
- The counter changes at least 10 times. More is better (the top Shorts change it 11-99 times).
- Speech bubbles: 1-3 words, uppercase, max 6 in the Short, one at a time per panel.
- The cost lands visibly at 9-11 s: something collapses, tangles, breaks, or one figure slumps.
- The twist: the comfortable or careful choice costs more.
- End line at ~82 % of the runtime (11.0-12.4 s in a 14.5 s Short): two lines, max 7 words in
  total, a short reversal you could quote (lake example: "CHECKING / ISN'T FISHING."; others:
  "SAME PAYCHECK. / DIFFERENT YEAR.", "REST IS / PART OF THE PLAN.").
- Hold the end line 0.6-1.9 s, then the 0.6 s rewind.
- Top panel = the "wrong" side (grey figure). Bottom panel = the hero (white figure with a soft glow).

## 2. The world: Higgsfield draws it

The world is one painted, opaque plate. Both panels show the same plate, framed differently.
Reuse a world in later Shorts whenever the story fits; a new world costs 0.5 credits.

Call `generate_image` with `model: gpt_image_2_6`, `quality: medium`, `resolution: 1k`,
`aspect_ratio: 9:8` (one panel), opaque.

**Worked example: the lake at night (THE example world). This exact prompt made our test Short:**
"A painterly cinematic night lake scene in a cold blue palette, seen from the side at eye level.
Dark navy sky with a soft gradient and many tiny faint stars near the top. A distant dark tree
line and low hills along the far shore across the middle of the frame, with two tiny soft warm
lights far away. Calm dark glassy water in the lower half reflecting the tree line in soft
ripples. A long low dark wooden jetty enters from the left edge and ends just right of centre,
with one tall slim lamp post at its end: a small bright white lamp head, a soft hazy downward
light cone, and a long glowing shimmering reflection column on the water below it. Empty jetty,
no people, no boats, no text, heavy dark vignette, corners almost black."

**Another tested world: a lamp-lit stage:**
"An empty near-black minimal stage. One simple practical lamp hangs from the top centre on a thin
cord; a soft warm light cone falls straight down onto a dark, slightly glossy floor. Corners pure
black. No people, no objects, no text."

Every other world follows the same pattern: the place, ONE light source in shot, an empty floor
where the figures go, and "no people, no text, heavy dark vignette, corners almost black".
Ideas: a rooftop at night with one lamp, a snowy forest path under a street light, a rainy
street, an empty gym.

If a prompt comes back blocked, reword the harmless phrase that tripped it and say it plainly
(our "yanking the handle" was blocked; "lifting the rod" worked). Blocked pictures are refunded.

**After it lands:**
1. Resize to exactly 1080x960 (GPT Image 2.6 returns 1008x896 at 1k, 9:8) and save as
   `public/worlds/<world>.png`. Max one redo.
2. Look at it and reject it if there is any text, any person or figure, or no clear empty floor.
3. Measure the plate, in plate pixels, and write the numbers in `story.ts` as `PLATE`. Open the
   picture with a 50 px grid drawn over it, read the values, then check them by rendering one test
   still with a small marker on each point:
   - `floor`: the y of the surface the figures sit or stand on, at the spot where they will be
     (a deck, the ground, a stage floor, a bench seat);
   - `figX`: the x of that spot: on the floor, clear of clutter, left of centre, with room above
     for a speech bubble;
   - `lights`: the centre of every light source in shot (a lamp, a fire, a neon sign, a window,
     the moon);
   - `mirror`: ONLY if the world has a shiny surface (water, a wet street, a glossy floor): the y
     where things meet that surface. A matte world (grass, sand, snow, carpet) has none.
   Lake example: `floor` 598 (the pier deck), `figX` 360, `lights` [[702, 345]] (the lamp head),
   `mirror` 655 (where the pier posts meet the water).
4. Hero props: only for the one or two objects the story is about that need a real picture
   (lake example: the fish; others: a trophy, a cake, a gold coin, a phone screen). `generate_image` with
   `background: transparent`, 1k, medium (0.5 credits), in the figures' look: "a single [prop],
   side view, clean flat vector look, white and pale grey with one soft grey shading band, thick
   near-black outline, isolated on a transparent background, no text". Snap the alpha (above 200
   → 255, below 40 → 0) and check it on magenta: no see-through holes, no white fringe.
   Everything else (rods, lines, cups, boxes, stones) is drawn in code.
5. **Make the world come alive (every new world).** A still picture behind moving stickmen looks
   dead. Follow the world-life rule:
   1. **Inventory.** Look at the plate and list every element a viewer would expect to move:
      water, fire or candles, smoke or steam, rain, snow, falling leaves, grass or trees in wind,
      flags or cloth, clouds, fog or mist, neon or lamp flicker, screens, stars, dust in light,
      insects, machinery, traffic lights, distant cars or windows. Write `WORLD_LIFE.md` next to the
      plate: one row per element with what moves, how (speed, amplitude, rhythm) and who does it.
   2. **Who does it.** Higgsfield's image-to-video loop does the plate's own organic, textured
      motion: a water surface, fire, foliage, clouds, rain on surfaces. Code (section 6) does
      particles and light: dust, snow, rain streaks, sparks, embers, mist bands, flicker, glints,
      stars, ripples and splashes from the action, reflections, grain.
   3. **The loop (about 7.5 credits, once per world, reused by every Short in it).**
      `generate_video`, `model: kling3_0`, `mode: std`, `duration: 5`, sound off,
      `aspect_ratio: 1:1`, and the plate's job id as BOTH `start_image` and `end_image` (same first
      and last frame = a seamless loop). The prompt is built from the Higgsfield rows of the
      inventory: "Locked-off static camera. [element 1 + how it moves], [element 2 + how it
      moves]… Nothing else moves. No people, no new objects, no camera movement, seamless loop."
      It comes back at 1016x904 (the plate's 9:8 framing), so it lines up with the measured plate.
      Play it under every code layer: `<Loop durationInFrames={151}><OffthreadVideo muted src="<world>_loop.mp4"/></Loop>`.
      (Kling 3.0 std cost 7.5; Seedance 2.5 at 480p cost 15 for the same job.)
   4. **Skip the loop** when the world has nothing organic that Higgsfield animates better than
      code (e.g. a bare spotlit stage), or when the user asks to save credits. Write why in
      `WORLD_LIFE.md`. The code layers in section 6 still move.

   **Worked example: the night lake.** Inventory: water surface (soft ripples, slow) → Higgsfield;
   the lamp's reflection column (shimmers) → Higgsfield + code glints; mist over the water (drifts
   right, 9-17 px/s) → Higgsfield + code bands; stars (twinkle, 1.5-3.5 s) → code; lamp (flickers,
   small irregular dips) → code; dust in the lamp cone (falls 20-30 px/s) → code; ripples and
   splashes from the fishing → code; reflections of the pier and figures → code. The exact Kling
   prompt that made our lake loop: "Locked-off static camera. The calm night lake gently moves:
   soft ripples on the water, the lamp's reflection column shimmers, thin mist drifts slowly over
   the water, stars twinkle faintly. No people, no camera movement, no new objects."

   **More example inventories (the pattern, not finished prompts):**
   - *Rainy street at night:* puddles rippling and wet asphalt shimmering, rain sheeting on a shop
     awning → Higgsfield; rain streaks, splash dots, neon sign flicker, a traffic light changing,
     distant car lights sliding past → code.
   - *Snowy forest path under a street light:* pine branches swaying slightly, clouds drifting →
     Higgsfield; falling snow (thicker and brighter in the light cone), lamp breathing, ground
     sparkle → code.
   - *Campfire at night:* flames and smoke → Higgsfield; embers rising and fading, firelight
     flicker on the figures and ground, stars → code.

### How the plate sits in each panel
Each panel is 1080x960 (top panel y 0-960, bottom panel y 960-1920, black behind). The same plate
is scaled by `s` around its centre and shifted by `dy` in each panel, so that both figures end up
near the middle of the frame, mirror-like around the split: the top figure's floor about 70 % down
its panel, the bottom figure's floor about 50 % down its panel.

Plate point to panel point: `x' = 540 + (x - 540) * s`, `y' = 480 + (y - 480) * s + dy`.
Plate box in the panel: left `540 - 540*s`, top `480 - 480*s + dy`, size `1080*s` x `960*s`.
For any world: pick `s` (1.1-1.4: bigger = closer) so the figure fills 30-40 % of its panel's
height, then `dy = targetY - (480 + (floor - 480) * s)` with `targetY` = 672 (top) or 480 (bottom).
Then check the plate still covers the panel: `480 - 480*s + dy <= 0` and `480 + 480*s + dy >= 960`.
If it doesn't, raise `s` by 0.05 and recompute `dy` until it does (dry-run snow path, floor 720:
bottom `s` 1.4, `dy` -216). Keep the feet out of the frame's bottom 20 %.

| Panel | Lake example s | Lake example dy | Result |
|---|---|---|---|
| top | 1.15 | +60 | figure sits low in the top panel |
| bottom | 1.35 | -150 | figure sits high in the bottom panel |

Between the panels: a 3 px rule `#050505` at y 959. Nothing important in the bottom 20 % of the
frame or the right edge (YouTube's buttons sit there).

## 3. story.ts: the beat sheet as data

The shape is the same for every Short; the values below are the lake example.

```ts
export const DURATION = 14.5;          // seconds
export const REWIND = true;            // rewind to frame 0 at the end (always on)
export const PLATE = {world: 'lake.png', floor: 598, figX: 360, lights: [[702, 345]], mirror: 655}; // mirror only if shiny
export const POSES: Record<string, RigPose> = { /* named key poses, section 4 */ };
export const TRACKS = {                 // key poses per panel; t = when the move ENDS
  top:    [{t: 0, pose: 'sit-rod'}, {t: 0.9, pose: 'reel-up'}, {t: 1.35, pose: 'check-hook'} /* ... */],
  bottom: [{t: 0, pose: 'sit-rod'}, {t: 1.6, pose: 'sit-rod-calm', dur: 0.8} /* ... */],
};
export const BUBBLES = [{t: 0.3, panel: 'top', text: 'BITE?', dur: 0.8} /* max 6 */];
export const COUNTER = {title: 'LINE IN · MIN',
  top:    {name: 'FIDGETY', steps: [[0, 0], [0.2, 1] /* [time, value] */]},
  bottom: {name: 'PATIENT', steps: [[0, 0], [0.2, 1] /* ... */]}};
export const END = {at: 11.9, lines: ['CHECKING', "ISN'T FISHING."]};
export const SFX = [{t: 0.9, file: 'reel.mp3', vol: 0.7} /* on the exact frame of the action */];
```
Story-specific moving parts are data too: a list of timed states per panel, drawn by a small switch
in the panel code. Lake example: the fishing line and bobber (`float`, `nibble`, `yank`, `cast`,
`tangle`, `caught`). Other stories: a stone that rounds a little each push, a box tower that grows
and sways, a phone screen that lights up, a plant that wilts, a pile of money that shrinks. Counters
are easiest generated from spans (e.g. +1 every 0.2 s while something is happening, back to 0 when
it resets).

## 4. The stickman: TubeRig (drawn in code, never by an image model)

Faceless white tube figure, measured from the reference style. All lengths in head diameters `D`.
`D` is in frame pixels and the same in both panels; don't scale it with the plate's `s`.

- **Bones (seated stories, the tested lake values):** `D = 84 px`, torso 2.0, upper arm 1.05,
  forearm 0.98, thigh 1.4, shin 1.36; head centre 0.62 above the shoulder along the neck angle.
- **Bones (standing stories):** the reference is 6.5-7 heads tall, so use torso 2.3, thigh 1.55,
  shin 1.5 and `D = 76 px`, so a standing figure fills at most 48 % of its panel. Check on one
  still before building the rest.
- **Placing the hip (origin of the rig):** sitting on the floor, hip at `floor - 0.22 D`. For any
  other pose, put the lowest ankle on the floor: `hip y = floor - max over both legs of
  (thighLen * sin(thigh) + shinLen * sin(shin)) * D`. That keeps feet planted through every tween,
  bent legs included.
- **Pose = joint angles** in degrees, absolute (0 = pointing right, -90 = up, 90 = down):
  `torso, neck?, uarm, farm, uarm2?, farm2?, thigh, shin, thigh2?, shin2?`, plus the held prop's
  angle and bend if there is one (`rod`, `rodBend` in the lake Short).
  The far arm defaults to the near arm +8/+6 degrees, the far leg to -4/-3.
- **Tubes:** width `w = 0.34 D`, round caps and joins, no visible joint dots. Each tube is three
  strokes on the same path: outline `#0b0b0b` at `1.42 w`; shade colour at `w`; fill colour at
  `0.66 w`, shifted `0.15 w` toward the light. That leaves one shading band on the side away from
  the light. Far limbs use shade `#a9a9a7` and fill `#d6d6d4`, and are drawn first.
- **Head:** a plain disc. Outline disc `r + 0.21 w`, shade disc `r`, fill disc `0.87 r` shifted
  `0.13 r` toward the light = a crescent shadow on the far side. **No face, no hair, nothing else.**
- **Hands:** none. Arms end in a round cap; a held object is attached at the cap.
- **Feet:** bean ovals (outline `0.95 w x 0.62 w`, then shade, then fill), toes forward.
- **Light direction:** a unit vector from the figure's head toward the world's main light, taken
  from `PLATE.lights` (lake: the lamp is up and to the right, `[0.75, -0.65]`; a lamp straight
  above is `[0, -1]`; a fire on the ground to the left is about `[-0.9, 0.3]`). The shading band
  always sits on the side away from that light.
- **Colours:** hero (bottom) fill `#f3f3f3`, shade `#bdbcb9`, plus a soft glow
  `drop-shadow(0 0 10px rgba(207,224,255,0.45))`. Wrong side (top) fill `#9a9a9a`, shade `#767676`,
  no glow. Put the glow filter on the whole `<svg>`, never on an inner `<g>`: Chrome clips thin
  vertical tubes there.
- **Draw order:** far leg, far foot, far arm, torso, near leg, near foot, head, held prop, near arm.
- **Held props** are drawn in code and hang off the near hand's cap at their own angle: a phone,
  a cup, a pen, a dumbbell, a shovel. Lake example: the rod, a dark line 3.3 D long at angle `rod`,
  bent by `rodBend` (quadratic curve), with a thicker grip behind the hand; the fishing line runs
  from its tip.
- **Two-handed props** (a shovel, a bat, an oar): attach the prop at the near hand, then pick the
  far-arm angles so the far hand sits on the shaft 0.8-1.2 D along it. Render a still and adjust.

**Making poses for any action:**
1. Write the action as 3-6 key poses: the rest pose, the anticipation (a small move the other way),
   the action itself, the follow-through, and back to rest.
2. Start each from the closest base pose below and change only the joints that move.
3. Keep planted feet planted: work out the hip from the foot that stays on the floor.
4. Render one still per pose, look at it, adjust the angles. Name each pose by what it shows.

Base poses (starting points, check each with a still):
```ts
'stand':     {torso: -90, uarm: 95, farm: 92, thigh: 92, shin: 90, thigh2: 88, shin2: 90},
'sit-chair': {torso: -88, uarm: 75, farm: 15, thigh: 0, shin: 90},            // seat at floor - 1.36 D
'sit-floor': {torso: -84, uarm: 70, farm: 10, thigh: 0, shin: 0},             // legs straight out
'walk-a':    {torso: -88, uarm: 110, farm: 100, uarm2: 70, farm2: 60, thigh: 70, shin: 100, thigh2: 110, shin2: 95},
'walk-b':    {torso: -88, uarm: 70, farm: 60, uarm2: 110, farm2: 100, thigh: 110, shin: 95, thigh2: 70, shin2: 100},
'slump':     {torso: -55, neck: -20, uarm: 80, farm: 60, uarm2: 85, farm2: 65, thigh: 0, shin: 0},
'cheer':     {torso: -92, uarm: -40, farm: -70, uarm2: -120, farm2: -100, thigh: -2, shin: 1},
```
A walk cycle alternates `walk-a` and `walk-b` every 10-12 frames while the world or the figure slides.

Worked example, the lake Short (seated, legs straight out along the deck, holding a rod):
```ts
'sit-rod':      {torso: -84, uarm: 58, farm: -28, thigh: 0, shin: 0, rod: -40, rodBend: 0.12},
'reel-up':      {torso: -98, uarm: -20, farm: -80, uarm2: -14, farm2: -74, thigh: -3, shin: 2, rod: -62, rodBend: 0.25},
'check-hook':   {torso: -80, neck: -50, uarm: 45, farm: -55, uarm2: 50, farm2: -50, thigh: 0, shin: 0, rod: -112, rodBend: 0.05},
'cast':         {torso: -68, uarm: -8, farm: -10, uarm2: -2, farm2: -6, thigh: 1, shin: 1, rod: -12, rodBend: 0.04},
'slump':        {torso: -55, neck: -20, uarm: 80, farm: 60, uarm2: 85, farm2: 65, thigh: 0, shin: 0, rod: 8, rodBend: 0},
'pull':         {torso: -106, uarm: -25, farm: -75, uarm2: -20, farm2: -70, thigh: -4, shin: 2, rod: -58, rodBend: 0.55},
'cheer':        {torso: -92, uarm: -40, farm: -70, uarm2: -120, farm2: -100, thigh: -2, shin: 1, rod: -45, rodBend: 0.35},
```

## 5. Motion rules

- **On ones:** everything moves every frame. No pose swaps, no frozen holds.
- **Tweens:** each key pose is reached by an eased (ease-in-out) blend of all joint angles from the
  previous pose. The key's `t` is when the move ends; `dur` defaults to 0.27 s (8 frames). Slow,
  calm moves use 0.5-0.8 s; snappy ones 0.2 s. Each key's start (`t - dur`) must be at or after
  the previous key's `t`, or the blend jumps: check it in code and throw an error if not.
- **Idle sway, always on:** torso +-1.6 degrees over 2.3 s, neck +-3 degrees over 3.4 s, forearm
  +-1.5 degrees, each panel with its own phase. Nobody is ever perfectly still.
- **Squash and stretch go into props, not the figure** (a rod bends, a stone rounds, a tower sways).
- **Physics for props:** gravity 2,600 px/s², bounce with 35 % of the speed, spin while falling.
  A caught, thrown or kicked object follows an arc (lake example: the fish leaps from the bobber in a 260 px arc
  over 0.8 s and ends hanging from the rod tip, swinging a few degrees).
- **Camera:** static. No cuts, no zoom (one quick push-in onto the loser at the cost moment is allowed).

## 6. The living world (code, every frame, in EVERY Short)

Every row of `WORLD_LIFE.md` must move. On top of the world loop (or the still plate), code adds
the particles and light. The values below are from our tested night lake (`s` = the panel's plate
scale); use them as the starting point for other worlds and adjust to fit.

Back to front in each panel: black → world loop (or plate) → sky particles (stars) → mist →
light (cone, bloom, reflection column) → surface glints → reflections (below the surface line
only) → ripple rings → figures, props and lines → falling or floating particles → bubbles →
vignette. Then over the whole frame: divider, HUD, end line, grain.

### 6.1 Always on, in any world
- **Air particles:** dust, snow, rain, embers or pollen, whatever the world has. At least one kind,
  visible in every still and brighter where the light is.
- **One light that flickers or breathes:** a lamp, a fire, a neon sign, a screen, the moon behind
  drifting cloud. One value drives everything that light touches.
- **Slow atmospheric drift:** mist, haze, smoke or steam bands moving slowly across the frame.
- **Film grain:** full frame, an SVG `feTurbulence` (fractalNoise, baseFrequency 0.95, seed = frame
  number), greyscale, `mix-blend-mode: overlay`, opacity 0.38. It must change every frame.
- **Reflections** wherever there is a shiny surface (water, a wet street, a glossy floor), by the
  rules in 6.3.

### 6.2 The code effects (lake values)
- **Light flicker:** one value per light,
  `fl = 1 − 0.05·(0.5+0.5·sin 17.3t)·(0.5+0.5·sin 5.1t) − 0.22·[dip A] − 0.12·[dip B]`,
  where dip A is on 2.5 % of the time (period ≈ 2.7 s) and dip B 1.5 % of the time (period ≈ 1.6 s).
  The SAME `fl` multiplies the bloom, the cone, the reflection column and the glints, so they always
  move together. Subtle and irregular, never a strobe. A fire uses faster, deeper wobble; a neon
  sign uses rare hard dips.
- **Light colour:** use each light's own colour, sampled from the bulb in the plate (a warm lamp
  ≈ `255,214,160`; a cold lamp `235,242,255`, the lake's), for its bloom, cone and floor pool.
- **Bulb bloom:** a 240 px radial glow at the light, `rgba(<light colour>,0.35)` × fl to 0.
- **Light cone:** a trapezoid from the light to the floor (clip-path 44 %/56 % at the top, 0 %/100 %
  at the bottom), linear gradient `rgba(<light colour>,0.16)` → 0, × fl.
- **Reflection column on water:** 44·s px wide, from the surface line down, linear
  `rgba(240,245,255,0.22)` → `0.05`, blur 8 px, × fl.
- **Dust in light:** 28 motes per light cone, falling 20-30 px/s down a cone 330·s px tall whose
  half-width grows from 18 px to 18 + 150·s px, swaying 7 px sideways on a 0.6-1.6 rad/s sine,
  wrapping back to the top. Size 3-6 px (smaller is invisible on a phone); a quarter are "big"
  (6 px with `box-shadow 0 0 6px` glow). Colour `#fff6e8`, opacity 0.25-0.8 × twinkle × fl, fading 40 % toward the cone base. A
  small puff at every hard contact. Snow, rain and embers follow the same pattern with their own
  speed and direction (embers rise and fade).
- **Weather:** if the world has snow or rain, it falls all the time: 40-50 flakes per panel,
  3-8 px, falling 60-130 px/s with sideways drift (rain: thin 2 x 18 px streaks, 600-900 px/s at
  a slant), brighter inside the light cone.
- **Mist:** 3 blurred ellipses 700 x 90 px, `rgba(205,218,240,0.09)`, blur 26 px, drifting right at
  9, 13 and 17 px/s across the horizon and the water (or the floor), wrapping around.
- **Stars (wherever there is sky):** 10 per panel, 3 px white dots, twinkling (opacity 0.35-1, each
  at its own speed of 1.5-3.5 s).
- **Surface glints:** 26 in the light's reflection column, twinkling, × fl; plus 22 across the whole
  surface drifting left at 10-20 px/s (2 px high, 10-32 px long, `#dfe8ff`, max 45 % opacity).
- **Ripples:** two thin ellipses (2 px, `rgba(230,238,255,0.6)`) that grow to 136 x 32 px and fade
  over 0.7-1 s, the second 0.25 s behind. On every touch of water: a footstep in a puddle, something dropped
  in, a stone skipped (lake example: a cast landing, a nibble, a pull).
- **Splashes:** 6-10 small white drops thrown up in arcs (gravity as in section 5) when something
  big hits or leaves the water.
- **No water in the world?** Set `mirror: null` and skip the reflection column, surface glints,
  reflections, ripples and splashes. Instead: a light pool on the floor under each light that
  flickers with `fl`, and a puff (snow, dust, sparks) at every contact. A shiny floor (a gym, a
  stage, a wet street) gets a floor reflection: the figure flipped at its feet, 12-15 % brightness,
  fading out over half its height.
- **Vignette:** per panel, `radial-gradient(ellipse 70% 65% at 50% 52%, transparent 45%, rgba(0,0,0,0.78))`.
- **Loser at the cost moment:** slump pose, a sweat drop, the counter stops or resets.

### 6.3 Reflection rules (only when the world has a shiny surface)

Water, a wet street or a glossy floor gets reflections. A matte world (grass, sand, snow, carpet,
rough wood) gets none: there the figures are grounded by the light pool on the floor and a dust
puff at every contact.

1. The mirror line is where things actually meet the surface (on the lake: where the pier posts
   meet the water, plate y 655), NOT the deck or floor they stand on.
2. Only things that touch the surface are reflected, flipped DOWN (`scaleY(-1)` around the mirror
   line). Nothing reflected ever shows above the mirror line.
3. Inside one container, flip together: (a) the plate band between the standing surface and the
   mirror line (lake: deck top y 584 to y 655) at 55 % opacity and brightness 0.7, so the pier
   reflects with the figure; (b) the figure's body only, at 72 % opacity and brightness 0.85.
4. NEVER mirror thin things: lines, ropes, strings, poles, wires (lake: the fishing line and the
   bobber). They get contact effects only (ripple rings where they touch water).
5. Break the reflection up like water with an SVG filter on the container: `feTurbulence`
   (type turbulence, baseFrequency "0.002 0.16") → `feOffset` with `dy = (t·18) % 400` →
   `feDisplacementMap` scale 30, plus a 1 px blur. Mask it from the mirror line down, fading out
   over 300 px. A wet street uses a stronger vertical smear; a glossy floor a weaker, sharper one.

### 6.4 Props, lines and contact (any story)
- Anything that connects a figure to the world (a fishing line, a rope, a leash, a kite string, a
  cable) always ends where it is attached or touches something (in the water, on the ground, in a
  hand), or is clearly mid-move. Never a line ending in mid-air.
- A lifted or checked object comes up to where the figure would look at it, about face height
  (lake example: the hook at hip + (1.15 D, −2.55 D)). Never leave an object dangling under the HUD.
- Every contact shows: ripples on water, a dust puff on the ground, a small bounce on a table.

## 7. HUD, bubbles, end line (JetBrains Mono, uppercase)

- **Scoreboard** (centre of the frame, over the top panel). The title says what is counted and its
  unit, short and uppercase (`DAYS`, `PAGES READ`, `REPS`, `$ SAVED`, `TIMES SAID YES`; lake example:
  `LINE IN · MIN`). Each column's name is that side's type of person (lake example: `FIDGETY` and
  `PATIENT`). Title at y 76, 700 weight 19 px,
  `#8f8f8f`, letter-spacing 0.5 em. Two columns centred at x 400 (top side) and x 680 (bottom side),
  from y 118: the value in 800 weight 76 px `#f3f3f3` (the hero's value flashes `#b9d7ff` for 0.12 s
  when it changes), the side's name under it in 800 weight 24 px `#d8d8d8`, letter-spacing 0.22 em.
  Values change instantly, no counting animation.
- **Speech bubbles:** fill `#0b0b0b`, 2 px `#d8d8d8` border, radius 12, padding 10 x 18, 700 weight
  30 px `#f3f3f3`, a small light tail pointing down. Centred 20 px left of the hip, its bottom edge
  `3.3 D + 18 px` above the hip. Fade in over 4 frames, hold, fade out over 4 frames.
- **End line:** the scoreboard fades out over the 6 frames before `END.at`. Then the two lines type
  on at 1 character per frame, centred at y 110, 800 weight 54 px white, letter-spacing 0.06 em,
  line-height 1.25, `text-shadow 0 0 18px rgba(0,0,0,0.9)`, with a key click every 2 frames. Type
  in place: lay out both full lines and make the untyped characters transparent, so the centred
  text never slides.
- **Rewind loop:** the last 0.6 s plays time backwards to 0 (`t = rewindStart * (1 - easeInOut(p))`),
  with a blur of `3 px * sin(pi * p)` and a whoosh (any short whoosh; lake example: the cast sound at playbackRate 0.8). The end line fades out over 0.15 s as the rewind
  starts; the scoreboard comes back halfway. Start the Short on the identical first frame (no fade
  from black), so the loop is seamless. Drive everything (poses, counter, props, dust, mist, stars,
  flicker, weather, particles) from story time `t`, so the rewind plays all of it backwards; only
  the film grain uses the frame number. Reach `p = 1` on the last frame:
  `p = (T - rewindStart) / (0.6 - 1/30)`.

## 8. Sound (no voice)

- **Music:** one instrumental bed from frame 0 to the end, no gaps. Higgsfield `generate_audio`,
  `model: elevenlabs_music_v2_5`, `force_instrumental: true`, `duration` = the Short's length
  (2.18 credits for 15 s). Write the prompt to fit the world's mood and the story's tension:
  "[mood], [tempo], [two or three instruments], instrumental, no vocals". Lake example: "moody
  minimal mid-tempo instrumental, soft piano and low synth pad, steady pulse, no vocals". Others: a
  rainy street, "tense lo-fi, muted keys, soft brushed drums"; a gym, "driving minimal electronic
  pulse"; a campfire, "warm sparse acoustic guitar, slow". Volume ~0.55 under the effects.
- **Sound effects:** Higgsfield `generate_audio`, `model: mirelo_text_to_audio`, `duration` 1-2 s
  (about 0.25 credits a second). Describe each sound plainly. One per kind of action in the beat sheet, reused (lake example: reel click, cast
  whoosh, water plop, splash), plus the two every Short needs: a single typewriter key and a rewind
  whoosh. Keep them in `public/sfx/` for the next Short. After downloading, peak-normalise every
  effect to -3 dBFS: `ffmpeg -i in.mp3 -af volumedetect -f null -` reads `max_volume`, then
  `ffmpeg -i in.mp3 -af volume=<-3 minus max>dB out.mp3`. Mirelo often returns effects 30-45 dB
  too quiet; regenerate only if one still sounds wrong after that.
- Every effect starts on the exact frame of its action, never after it.
- Final mix: ffmpeg `loudnorm=I=-14:TP=-1.5:LRA=11` in two passes: measure first
  (`...:print_format=json`), then apply with the `measured_I/measured_TP/measured_LRA/
  measured_thresh` values and `linear=true`; AAC 256k, 48 kHz, copy the video (`-c:v copy -t
  <DURATION>`). Target -14 LUFS (±0.5), true peak no higher than -1.5 dBTP. A raw Remotion render is usually far too quiet (ours was -23.5).
- If an effect sounds wrong, regenerate it once with a plainer prompt, or use a licensed library.

## 9. Checks (always, before showing anyone)

1. Render 4 stills across the Short (`npx remotion still`) and look: both panels start the same,
   both figures whole (no missing torso or limbs), nothing under the YouTube buttons. Then render a
   half-size draft (`--scale=0.5`).
2. **Contact sheet:** every 3rd frame, 16 per row:
   `ffmpeg -i out/short.mp4 -vf "select='not(mod(n\,3))',scale=135:240,tile=16x10" -frames:v 1 qa/contact_sheet.png`
   (tile k = frame 3k; skip frame numbers if your ffmpeg has no `drawtext`). Look at all of it: both panels start
   identical; the counter changes 10+ times; something changes every second; every bubble is
   readable for at least 15 frames; feet stay on the floor; no limb flips or snaps; nothing
   important in the bottom 20 % or on the right edge; the end line fully on screen; the last frame
   rewinds into frame 0.
3. **Pop scan:** for each panel, measure how much each frame differs from the one before. Write it
   in Node, decoding with `ffmpeg -i out/short.mp4 -vf scale=270:480,format=gray -f rawvideo -`,
   so no Python packages are needed. List every
   frame that jumps more than 3x its neighbours. Each jump must be a planned moment (a key move,
   a splash or impact, a bubble, the end line, the rewind). Any other jump is a bug: fix it and scan again.
4. **Sound:** -14 LUFS (±0.5), true peak ≤ -1.5 dBTP; every effect within 1 frame of its action.
5. **Living world check:** pull 4 stills about a second apart. Go down `WORLD_LIFE.md` row by
   row and confirm each element visibly moves between the stills; nothing on the list is frozen.
   Also confirm, in every still: air particles are visible (brighter in the light); the light's
   brightness differs between at least two stills, with everything it touches changing with it;
   the atmospheric drift has moved; every reflection sits BELOW the surface and none floats above
   it; every line or rope ends where it is attached or is mid-move. Then put one still side by side with a frame
   in this style that you like (or your last approved Short) and ask: does ours look as alive?
   If it looks still, flat or dead, fix it before showing anyone.
6. Write `qa/QA.md` with the sheet, the jump list, the living-world stills and the numbers.

## 10. Render

`npx remotion render Stick out/short.mp4 --codec h264 --crf 18 --concurrency=8` (or about 80 % of
the CPU cores; Remotion uses half by default; one render took about 48 s in our dry run). Check: 1080x1920, 30 fps,
13.5-15 s, audio present. Then apply the loudness fix.

## 11. Virality Predictor (Higgsfield route only)

1. Upload the video: `media_upload` (filename `short.mp4`) → PUT the file to the upload URL it
   returns with curl and the header `If-None-Match: *` → `media_confirm` with type `video`.
2. `virality_predictor` with `action: create`, `model: virality_predictor`,
   `medias: [{role: video, id: <media id>}]`. It takes 6-10 minutes. Save the score and its notes
   in `qa/virality.json`.
3. Fix the two biggest problems it names (if it says the opening is weak: a bubble at 0.3 s, the
   first move earlier, the counter ticking from frame 1), render and score again. Max two scores
   per Short. A change of a few points is noise (our test: 52, then 50 after hook fixes), so keep
   the better version and say so honestly.

## 12. Report

Finish with: the idea, the world (new or reused), the props, every Higgsfield call and its credits
from `COSTS.md`, the total, both Virality scores, what broke and how you fixed it, and where the
video is.

## 13. Without Higgsfield

Use this route when the Higgsfield tools aren't connected or the user asks for it. The look and the
code layers stay the same. If the user has keys, they are in a plain-text `.env` file in this folder
(`OPENAI_API_KEY=...`, and `FAL_KEY=...` only if they want the moving loop). Never print a key or
ask the user to paste one into the chat. Check each provider's docs for current model ids and
prices before the first call.

| Higgsfield step | Instead |
|---|---|
| World plate and props (section 2) | Reuse `public/worlds/ramp.png` (free). Or, with `OPENAI_API_KEY`: write `scripts/image.mjs` (OpenAI GPT Image: opaque 9:8 plates, transparent props, saved into `public/worlds/` and `public/props/`). Or free by hand: give the user the exact prompt and size, they make it in the Gemini app, Google AI Studio or ChatGPT and save it with the name you give. |
| World loop (Kling) | Reuse `ramp_loop.mp4`. Or with `FAL_KEY`: write `scripts/loop.mjs` (Kling image-to-video on fal.ai, 5 s, no sound, first and last frame = the plate). Or skip it: set `USE_LOOP = false` and let the code layer move the water, mist and glints (section 6). |
| Music bed | Reuse `public/music/bed.mp3`, or a free track the user downloads (YouTube Audio Library or Pixabay; check each licence). |
| Sound effects | Reuse `public/sfx/`, or free effects the user downloads (Freesound CC0, Pixabay). Peak-normalise as in section 8. |
| Virality Predictor (section 11) | Skip it. Judge by real views. |

Log every paid call and its dollar cost in `COSTS.md`, and ask before one Short goes over $2.
