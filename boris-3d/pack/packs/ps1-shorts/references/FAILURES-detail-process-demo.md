# FAILURES detail — process, demo design & assets

Detail behind `FAILURES.md`. Open when designing demos/gags, placing props, or running QA/review. IDs match the main index.

## F-006 Windows invisible behind solid wall plane
- Symptom: window frames rendered, "glass" sky dark.
- Cause: solid wall plane in front of glass.
- Fix: `room({ openings: { e: [{x,w,y0,y1}] } })` builds wall with real holes (`wallWithHoles`); wainscot clamped below holes.
- Prevention: [enforced] use openings for any window/door.

## F-022 Flat black cavity reads as a hole
- Symptom: TV stand open front (flat 0x0a0806 box) read as missing geometry, dominated frame.
- Fix: model real detail — doors, panels, pulls, reveal gaps. Never flat near-black to fake depth on hero-visible surface.
- Prevention: [rule] STYLE_GUIDE §Assets.

## F-026 "Draw-order" glitch invisible
- Symptom: sort-error demo (far end-wall drawn last without depth test) showed nothing.
- Cause: far object must overlap NEARER object in screen space for wrong order to show; end wall also fully fogged.
- Fix: partition with doorway, lit crates hidden behind solid sections; on error frames crates draw last with `depthTest=false`, punch through wall.
- Prevention: [rule] demo design: a visual proving X must pass "would frame differ if X weren't happening?" Same rule as F-049.

## F-028 placeOn while overlapping lands prop ON another prop
- Symptom: V-FLOAT reported comparison teapots "floating 0.45 m / 0.89 m".
- Cause: placed at x=0,z=0 (on hero teapot), moved in Z after; downward raycast hit hero.
- Fix: always `placeOn(obj, x, z, { surfaces: [ground] })` at FINAL position; restrict surfaces when stacking unintended.

## F-032 HUD state and 3D labels disagree
- Symptom: HUD said "A 1" while gate labelled A showed red (off) LED.
- Cause: HUD read `state[i]` by gate index; callouts hand-labelled opposite order.
- Fix/Rule: [rule] labels, HUD, animation derive from SAME index/data. Never hand-assign label duplicating a mapping. Check frame strips for logical consistency, not just looks.

## F-033 Process demo starts empty (no pre-roll)
- Symptom: "fetch" shot empty conveyor; first crate reached DECODE after 8 s.
- Fix: pre-roll simulations (`fac.update(t − t0 + 8)`) — steady-state on screen from frame 1.
- Rule: [rule] any looping process (belts, flows, particles) starts mid-cycle unless start IS the story.

## F-042 Scene init errors wait out a 120 s timeout
- Symptom: typo in `people.js` (assigning read-only `position`) hung every render 120 s → generic "Waiting failed".
- Fix: `render.mjs open()` polls READY, aborts immediately on first `pageerror`, prints real message.

## F-049 Gag not visible (opaque cabin hides empty seat)
- Symptom: "cars with nobody driving" showed opaque car — invisibility of driver unprovable.
- Fix: see-through cabin, empty seat + steering wheel visible, window-tight frame on seat, big "NO DRIVER" overlay.
- Rule: every claim needs a frame that would look different if claim false (same as F-026).

## F-062 Author blindness: wrong numbers and hidden subjects missed after repeated review
- Symptom: independent reviewer found problems in "finished" masters reviewed repeatedly: counter contradicting VO, subjects hidden behind geometry/hero's own head, VO-named tile out of frame, captions on key on-screen text.
- Cause: author reviews against what was MEANT to show, not what frame shows. Mid-beat stills also miss beat start/end problems.
- Fix/Rule: before calling batch done, fresh-eyes review with no access to my notes — just script + current renders. Regenerate review strips from current masters first (reviewer caught strips 10–15 min stale).

## F-068 Random maze can't be composed
- Symptom: 6 of 8 candidate cameras for recurring "photo" shot were blank walls point-blank; rest had pillar dead centre.
- Fix: `photoRoom()` (brkit.js) hand-authored layout — alcove partition, doorway into second lit room, wall stub for depth. Procedural maze only where depth/repetition is point.
- Rule: hero compositions get authored geometry; procedural layouts for backgrounds.

## F-073 Backrooms v3 first pass: fresh-eyes review found what stills missed
- Masters passed QA 0 errors; independent review of 2 fps sheets from masters found (each an instance of F-062):
  - Hero read as two people (blue jacket merged blue wallpaper / read teal under yellow) → warm tan walls + warm fill; glitch-slice overlays bridging cuts. Rule: hero must read against every set/lighting change.
  - `scared` aim read as praying seated → flailing `armsOut`, sink fully through floor, RGB-slice overlays. Rule: check pose meaning at actual scale/context, not pose name.
  - Legless floating torso (walked legs-first into wall) → lean head-first, short stride, hands on wall (`pushWall`), lit room.
  - 1.5 s flat red void in noclip hook → split beat: walk through, look back from outside (corridor as floating paper box).
  - Unreadable reveals (cropped header, tiny replies, year counter spoiling 2024 early) → full page straight-on, one big reply at a time, counter stops 2023.
  - Payoff didn't read → split room: showroom sofas left, hobby shelves right, hazard-tape line, "HOBBY SHOP - COMING SOON" banner, hero on line.
  - Brain = "pink balls" → ridged-noise gyri, dark grooves (vertex colour), fissure + cerebellum, 3/4 profile.
  - "One side only" never shown → camera orbits past plane (panel vanishes), dashed outline + "NOT DRAWN".
  - Floating slabs: troffer frames from above → hide ceiling-height objects once camera >2.55 m (`ceilingBits`).
- Rule: QA pass ≠ quality pass. Every batch gets review from sheets of ACTUAL masters before shipping, plus second review of re-render.

## F-076 Partial bodies read as broken rigs, not "glitching"
- Symptom: sinking through chair showed torso no legs, then head alone; wall-walk showed headless torso.
- Fix/Rule: supernatural exit removes WHOLE body at once — stutter visibility, lateral jitter, heavy vertex snap, bold full-width glitch bars in bursts (thin 1-px lines read as artifacts). Then MATCH-CUT to arrival: same pose, same camera side, so viewer knows it's same person.
