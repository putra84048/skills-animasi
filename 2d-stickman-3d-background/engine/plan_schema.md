<!-- 2D Stickman 3D Background kit. Licensed for personal and commercial use; resale or redistribution prohibited. See LICENSE.md. -->
# plan.json schema (one per video, in `videos/<slug>/plan.json`)

Claude writes this from `words.json` (whisper word timings). Everything is in **absolute timeline seconds**; frame = round(t*30).
Rhythm (STYLE_BIBLE): a new take about every 4 s (cut on phrase boundaries), a new beat about every 1.5 s,
the camera never stops, joins are 4–8 frame dissolves.

```jsonc
{
 "slug": "my_video", "title": "…", "duration": 64.58,
 "audio": "vo.mp3", "words": "words.json",          // whisper-cli -ojf JSON or [[start,end,word],…]
 "caption_script": "transcript.txt",                 // optional: casing/punctuation/'|' caption breaks
 "caption_sync": -0.08,                              // optional: caption swap relative to the word start (s)
 "dissolve_frames": 6, "pad_frames": 5,              // takes render pad_frames extra each side for dissolves
 "format": "9:16",                                   // optional: "9:16" (1080x1920, default) or "16:9" (1920x1080)
 "storm": 0.0,                                       // default ctx.storm for takes that don't set one
 "face_style": "pebble",  // optional, default "round": "seeded" generated faces or "pebble" (engine/pebble); a cast entry can override it
 "char_light": "lit",     // optional, default "flat": lit character cards (engine/charlight.py); or {"mode": "lit", ...}: sunny sets (sun energy >= sun_min 1.5) use the sun key (face2d shade aimed at camera; key_warm 0.5, shadow "#hex", shadow_lum 0.88, cast 0.83, sun_boost 1.08, key "auto"|"sun"|"scene"); others use EEVEE light (floor 0.72, gain, rim "#ffbe80")
 "pebble": {"hair": "brown"},     // optional defaults for pebble cast entries (each entry may carry its own "pebble": {hair, hat, seed, nose, turn})
 "look_grade": {"preset": "night"}, // optional grade without a sky item: night | sunrise | day (a take's own look_grade wins)
 "clip_end": 2000,                   // optional camera far clip (m) for city-scale EWS shots
 "cast": {"cook": {"look": "cook", "scale": 1.0}},  // looks live in engine/actors.py:look_spec
 "set_presets": {"chase": [ {"use": "sky"}, {"use": "sea"}, {"use": "ship", "id": "hero", …} ]},
 "sfx": [ {"t": 19.74, "file": "sfx/clang.wav", "gain_db": -8} ],   // optional, mixed under the VO by run.py edit
 "takes": [ TAKE, … ]                                // contiguous: takes[i].t1 == takes[i+1].t0
}
```

Looks: `cook captain pirate1 pirate2 sailor`, `engineer boss rival diner1-4`, `dentist general general_burnt president soldier1-3`,
`hoodie` (+ `hoodie_mustard _tomato _green _teal`), `beanie_guy` (+ `beanie_guy_a _b`), `cat` (always a round animal face).

## TAKE
```jsonc
{
 "id": "T05", "t0": 18.55, "t1": 22.2,
 "join": "dissolve",                 // join INTO this take: dissolve (default) | cut (hidden hard cut) | white (cut inside a dip to white, "white_frames" each side, default 6: match-zoom through cloud/spray/bubbles)
 "cut_reason": "time jump: next morning",   // R0 (g): only for an earned hard cut that changes place; without it
                                     // director.py warns unless the camera continues (same end/start key) or both ends are
                                     // tight on matching objects (ECU/CU or <= 1.5 m: a match-zoom)
 "dissolve_frames": 6,
 "storm": 0.35,                      // 0 calm … 1 full storm (sea, sky, ship roll, rain read it)
 "set": "chase",                     // preset name or list of set items / preset names
 "set_override": {"sky": {"lightning": [19.7]}, "ship:pirate": {"at": [-13, -9]}},   // patch items by use[:id]
 "set_add": [ {"use": "giant_wave", …} ],
 "look_grade": {"preset": "sunrise"},
 "note": "free text: what the take shows (for humans)",
 "actors": [ {"id": "captain", "at": "hero.helm", "offset": [0, 0, 0], "scale": 1, "face": "determined"} ],
 "beats":  [ BEAT, … ],
 "fx":     [ FX, … ],
 "camera": [ CAMKEY or MOVE, … ],
 "checks": [ CHECK, … ],             // storyboard checks (engine/checks.py): visible, lands, screen_order at t
 "shakes": [ {"t": 19.74, "amp": 2.5, "dur": 0.4} ],    // impact rattles (degrees)
 "drift": [1.2, 0.025],              // always-on creep: az deg/s, push fraction/s (never a dead-still frame)
 "min_z": 1.5                        // keep the lens above the waves
}
```

### Set dressing: things appear or switch only off screen (R0 e, `engine/dress.py`)
```jsonc
// on a TAKE, or in world.json "dress" (then every take gets the whole list, so its state is right; only
// switches inside a take are checked)
"dress": [{"t": 31.0, "swap": [["sign_old", "sign_new"]]},     // hide a, show b
          {"t": 40.0, "show": ["rival"], "hide": ["notice"]}]
```
Targets: an actor id (the whole card), a set item key (`"use"`, `"use:id"`) or id, or a Blender object name / prefix
(`name`, `name.001`, `name_x`), children included. The first event on a target sets its state before t. **Check:** at
the frame before and the frame of each switch, the target's bbox samples are projected and ray-tested; a visible sample
inside the frame is a POP-IN: `[check] dress ... POP-IN ON SCREEN (R0 e)` in the build log, a red board panel for that
take, and a `dress` line in `director.py scan`. A switch while the camera turns faster than 4 deg/frame (inside a whip's
blur, R0 f) passes. Use it for the R0 (e) hidden reset: push in tight on A, dress B in beside it, pull back.

### Set items (`engine/sets/*.py`, contract in `engine/sets/CONTRACT.md`)
| use | params | anchors |
|---|---|---|
| `basic` | ground, sky, sun, size | stage.center/left/right |
| `world` | color, strength (plain world background for interiors; no lights, no geometry) | – |
| `sky` | storm, rain 0..1, lightning [t…], clouds, sun_dir, haze, grade, bloom, cloud_z, haze_box, sun_gain, fill_gain | sky.clouds, sky.sun |
| `sea` | storm (or curve), size, center, flat_zones [{at, r, appear}] | sea.surface, sea.horizon |
| `ship` | id, style merchant/pirate, at, heading, storm, roll, bob, lift [[t,dz]…], **ride** (true / wave id / {…}, see below; replaces lift), sails, scale | `<id>.ship deck rail_port rail_starboard rail_stern wheel helm mast masttop bow stern hull_port sea_port yard_port yard_starboard pour_port pour_starboard pour_bow_port pour_bow_starboard shroud_port shroud_starboard quarterdeck_port quarterdeck_starboard` |
| `giant_wave` | id (default `wave`), at, heading, width (default 400), height, taper, keys [{t, y, rise, curl}], curl_at, oil_zone {at, r, soft} | `<id>`.crest, `<id>`.face, `<id>`.base (wave.* by default) |
| `canoe` | tip [[t, roll_deg]…] or a constant, at, heading, idle (deg), sky, ripples, splash | canoe.boat, canoe.stand (rides the roll), lake.shore |
| `plane` | id (default `bomber`), at, heading, path [[t,x,y,z]…], gear, ramp, doors_open (t), prop_spin | `<id>`.body, `<id>`.belly, `<id>`.ramp, `<id>`.ramp_top |
| `city` | seed, extent, sea, cars, trees, skyline, sign_text, sign_lit, storm (pair with `sky` cloud_z / haze_box) | city.street, city.ground, city.skyline, city.sea, city.corner, city.sign |

FX calls from set modules: `sets.ship.spin_wheel`, `sets.capsize.capsize`, `sets.fire.erupt | flame_wall | smoke | smoulder`.
(The authoritative list is each module's docstring.)

### BEAT (`engine/actors.py:act`)
```jsonc
{"t": 21.45, "who": "captain" | ["p1", "p2"], "do": "wheel", "until": 22.3,   // until defaults to the actor's next beat
 "face": "angry",            // preset (calm smug angry yell shock happy laugh worried neutral closed blow scared determined)
                             //   or "eyes/brows/mouth"
 "side": "r" | "l",          // which (screen-side) arm
 "say": [t0, t1]}            // flap the mouth on the VO words in this window (character lines)
```
Pebble accessories come from the cast entry's `identity` (hat peaked|helmet|head_mirror, beard moustache|full|goatee,
stache_k) and the look's glasses/moustache/beard; `"pebble": {"hat": "bowler", "glasses": true, "moustache": "#hex", "hat_col": "#hex"}` overrides.

Pebble faces only (`"face_style": "pebble"`): `"turn": -1..1`, `"gaze": "left"|"right"|"up"|"down"|"center"|[x, y]`, `"tilt": deg`,
`"blush": 0..1`, `"brows": [angle, lift] | [[l], [r]] | name`, `"brow_l"/"brow_r": [angle, lift]` (angle > 0 = angry, lift -1..1),
`"eye_l"/"eye_r": "open|half:8|closed|happy|squint|wide"`, `"wink": "l"|"r"` (+ `"wink_dur"`), `"back": true|false`,
`"bags": 0..1`. l/r are screen sides.
Face strings may set each side: `"open,happy/-8:0.55,14:-0.1/smirk"`. Extra presets: furious wink sceptical panic evil glare beam giggle aghast fret.
Actions: `idle talk yell point(ang) grab(target) grabbed pour hold(prop, ang) present(prop) walk(by) run(by) tied laugh cheer
shock blow wheel shrug swing(to, to_offset, pivot_h, sag)`. Faces may also change in a beat with no `do`.

Body poses (`engine/poses.py`; test sheet: `engine/tests/test_poses.py`):
```
{"t": 2.0, "who": "a", "do": "sit", "seat_h": 0.46}              // seat height in m above the actor's feet. Below leg length the feet stay on the floor; at or above it the legs dangle and swing. Stand the actor just in front of the seat
{"t": 2.0, "who": "a", "do": "crouch", "lean": 12, "side": "r"}  // knees out; optional height (0.55 of leg length), lean in degrees toward side
{"t": 2.0, "who": "a", "do": "kneel", "side": "r"}               // one knee down; side = the leg in front; optional height (0.30), lean
{"t": 2.0, "who": "a", "do": "bend", "side": "r", "ang": 55}     // folds at the hips toward side, arms hang down; optional head_up (0.6), "arms": false
{"t": 2.0, "who": "a", "do": "stance", "style": "wide"}          // wide | step | knock | cross; side picks the leading leg
{"t": 2.0, "who": "a", "do": "hip", "side": "both", "until": 4}  // r | l | both
{"t": 2.0, "who": "a", "do": "hold2", "prop": "blueprint", "prop_kw": {"grip": "center"}, "until": 4}  // both hands in front; prop optional; "grip": "sides" (default) or "bottom"; hands go to the prop's edges with fingers over it ("fingers": false turns them off); a prop too wide to reach by the sides uses bottom; gap, y, prop_y adjust it. The prop shows from t until `until`
```
`sit crouch kneel bend stance` stay on through later beats (face, talk, point, laugh) until their `until`, the actor's next one of these, a `walk run swing slide`, or the end of the take. `hip` and `hold2` follow the `hold` rule: give them an `until` if other beats fall inside. A pose that touches the set (hands on a table, feet on a desk) only lines up from the angle it was placed for, because cards always face the camera.

Physical actions (ship-aware; the basic params work on their own when the ship-aware ones are absent):
```jsonc
// pour over the side INTO THE SEA, straight down. Stand the actor at <ship>.pour_bow_port|pour_bow_starboard (forward,
// windward spot: y 3.7, just aft of the bow cannon; feet ~0.3 m inside the bulwark) or <ship>.pour_port|pour_starboard
// (midships). The jug is OPEN for any pour (no cork; a jug drawn corked by an earlier beat is swapped for an open twin
// at t, and stays open for later `present`). The pouring hand reaches out over the rail (rubber-hose arm) far enough
// that a VERTICAL stream clears hull, gunwale cap and rail at every height (+ `clear`); the jug is tipped 135 deg so
// its mouth hangs under the grip and the stream visibly leaves the neck. The stream falls to <actor>.pour_tip = the
// sea point under the spout + `drift` (wind), z = 0; the tip follows the spout, so the stream stays vertical from any
// camera. Splashes pop at the tip every splash_every s. Registers anchors <actor>.spout and <actor>.pour_tip.
{"t": 0.0, "who": "cook", "do": "pour", "into": "sea", "side": "r", "until": 5.6,
 "drift": [0, -0.7],                     // wind drift at sea level, ship-local m [dx, dy]; default 0.7 m aft (wind from ahead)
 "reach_h": 1.3, "reach_out": 0.08, "clear": 0.3, "tilt": 135, "stream_w": 0.06, "splash_every": 0.6, "splash_scale": 0.9}
// ("out" is ignored: the tip is not a fixed point outboard.)
// FRAMING: the hand ends up ~0.9 m outboard of the actor, so an MS from an outboard azimuth (az ~40-140 on the
// starboard side) puts the lens right next to the jug and the stream falls outside the frame. Frame pours with a
// group subject, e.g. {"subject": ["cook", "cook.spout"], "size": "MS", "az": 115, "el": 18}, or FS/WS, or an inboard
// camera; a low outboard WS shows the whole stream down to the splash.
// rope swing from a REAL yard: start the actor at <ship>.shroud_port|shroud_starboard (~37% up the main shrouds).
// Pendulum about `pivot` (radius = |hand - pivot|), release over the landing deck (>= 0.6 m inside its bulwark),
// ~0.36 s drop to `to` (+ to_offset) with a squash. The rope runs pivot -> hand, then swings back and hangs.
// Every frame is checked against both ships' rails; if roll/bob would drag the arc through a rail the boarder
// "hauls up" the rope mid-swing and/or releases further inboard. Prints `[swing] … clear` or `[swing] WARN …`.
// Registers <actor>.rope_pivot. Typical: pirate at (-8,-8) heading 0 on the hero's port quarter,
// pivot pirate.yard_starboard -> to hero.quarterdeck_port.
{"t": 37.4, "who": "p1", "do": "swing", "pivot": "pirate.yard_starboard", "to": "hero.quarterdeck_port", "until": 38.35,
 "to_offset": [0, 1.2, 0],
 "release": 0.6,                         // optional: fraction of the beat (<= 1) or absolute seconds; default until-0.46 s
 "drop": 0.36, "carry": 0.45, "rope_r": 0.024}
// tied to a post: two rope loops (waist + chest) round the post AND the character, the post side parented to the
// ship. Each loop is a LIVE belt (Geometry Nodes, re-evaluated every frame): the hull of the post circle and an
// ellipse centred ON the card's band (it rides trackers on the card, so camera elevation, ship roll and camera moves
// built later are all followed). Near arc crosses in front of the body, far arc is hidden behind it, from any az/el.
// The loops CINCH the character: across the card the rope runs at `tight` x the torso half-width (default 0.6, so
// the body pokes out past the rope at the sides; char_r in m overrides); through the card the ellipse's half-depth
// is `deep` x the torso half-width (default 1.0; keeps the near arc in front of the pinned arms and the far arc well
// behind the card). Knot + two ends on the chest loop's near arc; wraps on at t. Arms are pinned flat to the body
// inside the loops; the body only wiggles slightly.
// Check: fx.rope_depth_ok(ctx, "s1", t) -> (ok, n_bad): each loop must enclose the card's centre line, and ray casts
// to far-arc samples that project inside the torso must hit the character (or an occluder), never the rope itself.
{"t": 29.2, "who": "s1", "do": "tied", "to": "hero.mast", "post_r": 0.28, "tight": 0.6, "deep": 1.0, "until": 32.3}
```

### FX (`engine/fx.py`, `engine/props.py`, or any `module.function`)
```jsonc
{"type": "impact", "at": "hero.rail_stern", "t": 19.74, "text": "CLANG"}
{"type": "sparkles", "at": "cook.hand_r", "t0": 17.9, "t1": 18.55}
{"type": "throw", "obj": "@hook", "path": ["pirate.bow", "hero.rail_stern"], "t0": 19.0, "t1": 19.74}
{"call": "sets.ship.spin_wheel", "ship_id": "hero", "t0": 21.5, "t1": 22.4}
```
`at`/`obj`/`spout`/`target` accept an anchor, an actor (`cook`), an actor part (`cook.head|body|hand_r|hand_l`) or `@prop`
(a new free-standing prop). `offset` places the returned object; `path_offset` shifts every path point.
Types: `splash sparkles sweat steam motion_lines impact bolt anger exclaim rope_tie water_ripples throw pour_stream` (plus any `props` kind).
Damage FX are calls: `{"call": "fx_damage.smoke_trail", "emitters": [...], "t0", "t1"}`, `{"call": "fx_damage.steel_shockwave", "center": ..., "t0"}`.

```jsonc
// grappling hook with its line: rope_from = anchor / actor part / [x,y,z]; a sagging rope (8 points) runs from there to
// the hook's ring, tightening to near-straight on arrival and staying taut afterwards. arc (m) lobs a 2-point path.
{"type": "throw", "obj": "@hook", "path": ["p1.hand_r", "hero.rail_stern"], "path_offset": [0, 0, 1.0],
 "t0": 19.05, "t1": 19.74, "rope_from": "p1.hand_r", "arc": 1.2, "rope_sag": 0.22}
// pour stream aimed at a target: slants from the spout to the target and is stretched to the live distance
{"type": "pour_stream", "spout": "cook.hand_r", "target": "cook.pour_tip", "t0": 1.0, "t1": 3.0}
```

### Camera (`engine/camera.py`) — subject + framing, never coordinates
CAMKEY: `{"t", "subject", "size", "screen":[x,y], "az", "el", "lens", "roll", "path": orbit|linear|pan, "ease": inout|in|out|linear|snap, "shake"}`
- `subject`: actor (`cook`), actor part (`cook.head`, `cook.hand_r`), anchor (`hero.wheel`) or a list (group shot; framing widens to fit).
- `size`: `EWS WS FS MS MCU CU ECU` (relative to the subject: a character's MS is waist-up, an anchor's CU is its `size` in metres) or metres.
  Size means frame *height* in both formats.
- `az`: camera direction from the subject (0 = camera at −Y looking +Y, 90 = camera at +X). `el`: degrees above the subject.
- `screen`: where the subject's focus sits (−1..1 of the half frame; default [0, 0.12] keeps faces above the captions).
- Defaults: size MS, az 0, el 6, lens 25, roll 0, path orbit, ease inout. Keys inherit missing fields from the previous key.
MOVE shorthands (expand to two keys): `push`/`pull` (from→to size), `orbit` (deg), `arc` (deg + rise), `crane` (rise, to, to_subject),
`whip` (to_subject, snap ease, pan from a fixed spot), `pan` (to_subject, inout ease), `fly` (to_subject, straight path).
Consecutive moves chain (end key of one = start of next).

### Wave patch + capsize
```jsonc
// giant_wave passing through a glassy patch: inside the disc (WORLD xy, soft edge r +- soft/2, default soft = r/4) the
// wave takes a golden sheen look (golden middle, thin-film rainbow toward the rim, glassy clear coat), with no foam
// streaks, no white lip band and no curl_at splash blobs. The mask follows the moving wave, so the patch visibly rides
// over the face and back. Match the sea's flat_zone at/r. Keep the wave low/unbroken there with its rise/curl keys.
{"use": "giant_wave", "at": [0, 40], "heading": 180, "height": 8,
 "keys": [{"t": 56.0, "y": 0, "rise": 1.0, "curl": 0.1}, {"t": 60.4, "y": 62, "rise": 1.0, "curl": 0.25}],
 "oil_zone": {"at": [-3, 0], "r": 12, "soft": 3}}          // or a list of zones
// capsize (FX call, engine/sets/capsize.py): the ship rolls over its long axis toward `side` (+1 starboard, -1 port),
// fast start, ~3% overshoot, settles at `angle`; sinks `sink` m and drifts `drift` m toward `side`. The root keeps its
// bob/roll/lift (an extra `<id>_capsize` layer does the roll). fx.splash bursts where the rail goes under (~45 deg) and
// the masts slap the sea (~95 deg). Each `throw` actor is unparented (world transform kept), flung up and out over that
// side in a ~0.9 s ballistic arc, one spin in the card plane, flailing, shock -> scared face, splash on landing 4-10 m
// off the hull, then bobs waist-deep waving. Default throw times: staggered over the first 40% of [t0, t1] but before
// the roll passes 70 deg. A thrown actor mid-beat at its throw time waits for the beat to end ([capsize] WARN).
// Crew not thrown ride the deck over and go under. Frame the throw MS-WS on the actors: at EWS they are specks.
{"call": "sets.capsize.capsize", "ship_id": "pirate", "t0": 63.1, "t1": 64.5, "side": 1, "throw": ["p1", "p2"],
 "angle": 165, "sink": 1.5, "drift": 1.5, "throw_t": null, "seed": 11, "splash_scale": 7.0}
```

### Ship rides the wave + natural wave ends
```jsonc
// ship floats ON giant waves instead of hand-keyed lift (lift is ignored when ride is set, with a log note)
{"use": "ship", "id": "hero", "style": "merchant", "at": [0, 0], "heading": 0,
 "ride": true}                       // every giant_wave in the take; or "wave2" / ["wave", "wave2"] (giant_wave ids)
//  "ride": {"wave": null, "lag": 0.25, "pitch_max": 30, "deck_clear": 0.3, "float_max": 0.8}   (defaults)
// Every frame the exact wave surface (shape-key mesh; sea z = 0 elsewhere) is sampled under the hull, stern -> bow.
// A line fit gives waterline height + pitch: the bow rises first as the face arrives, the ship tips over the crest
// and settles down the back slope. `lag` (s) = inertia (critically damped follow). Hard limits: deck >= deck_clear m
// above the local surface at every deck point (sea bob / roll included), some hull point <= float_max m above its
// waterline (it sits IN the water), |pitch| <= pitch_max. Keyed on an Empty <id>_ride (root -> ride -> children);
// root bob/roll still apply; capsize's <id>_capsize layer goes under the ride layer, so a riding ship can capsize.
// Set-item order doesn't matter. Log: "[ride] hero: ... max pitch ... max dip below surface ... min deck clearance".
// The wave must actually pass under the ship (its keys' travel); ride does not move the wave or the ship in x/y.

// wave ends: no end caps. Over `taper` m at EACH end (default max(0.25 x width, 1.5 x height); <= 1 = fraction of
// the width) the height falls smoothly to 0 and sinks below the sea, the steep/curl profile relaxes to a rounded
// swell (curl fades first, so the shoulders spill), and the white lip / foam bands fade to plain water.
// Use ocean-scale widths (default 400 m): a narrow wave (width < ~4 x height) is ALL taper and reads as a lone hump;
// the build log warns ([giant_wave] WARN ... narrow). Keep the ends off-frame for wall-of-water shots.
{"use": "giant_wave", "id": "wave", "at": [0, 40], "heading": 180, "height": 20, "width": 400, "taper": 100}
// CAMERA: with a wide wave a low side camera (az ~90, el < crest) sits inside the ridge's length, so the near part of
// the ridge fills the frame. Raise it above the crest (el 20-30 deg), or shoot astern-high / three-quarter.
```
