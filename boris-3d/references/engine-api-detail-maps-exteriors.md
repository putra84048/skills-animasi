# Engine API detail — World, maps and exteriors (lib/world.js, lib/maps.js, lib/exterior.js)

Full world/map/exterior signatures, kept out of engine_api.md's every-turn text. Open when using a real region map, an airport/airside set, or the reference-film libraries (bridge/space/cave).

## World (lib/world.js): real places
- A map from `scripts/region.py` (see SKILL.md) is loaded by `setup({ region })`. Then:
  - `terrainMesh({ unit: 'km' | 'm', center: [x, y] km, radius, res, vScale })` drapes the map on the real relief
    (km maps exaggerate relief by vScale).
  - `riverWater(scene, { sun, color, scale, distortion })` is reflective water. Call `S.tick(t => w.userData.tick(t))`.
  - `ll(lat, lon) -> [x, y]` gives km from the map centre; the world position is `V(x, h, -y)`.
  - `heightAt([x, y])` gives metres.
  - Engine v16: `terrainMesh({ look: 'dark' | 'light' })` picks the map texture (default: the look's own; region.py bakes
    `map.jpg` (high-key clay) and `map_dark.jpg` (the Investigation look: dark land, light roads and runways)); `AERO` is the
    region's airport (runways, taxiways, aprons, terminals, hangars, gates in map km) when region.py had the `aeroway` layer.

## Maps and exteriors (engine v16: lib/maps.js, lib/exterior.js)
A map or an exterior gets the interiors' bar: it reads at a glance, never a pale or foggy sheet, never a white void.
- **A map shot in one call** (after `setup({ region })`; an airport: region.py `--layers roads,aeroway`):
  ```js
  import { regionMap, marker, strikeArc } from '../lib/maps.js';
  const M = regionMap(S, { center: { lat: 24.9576, lon: 46.6988 }, radius: 3 });   // km world, the look's room and light
  marker(S, M, { lat: 24.9606, lon: 46.7005 }, { t0: cue('terminal'), title: 'TERMINAL 4' });
  strikeArc(S, M, { bearing: 200, dist: 8 }, { lat: 24.9606, lon: 46.7005 }, { t0: cue('missile'), dur: 2.4 });
  camera(S).move('satelliteZoom', { subject: M.at({ lat: 24.9606, lon: 46.7005 }), t0, dur });   // named moves frame map points too
  ```
  regionMap: the look's map texture with the real roads, runways and taxiways, the smoothed relief lit by a low raking
  sun, terminals and hangars standing (aero.json), airliners at the gates, the background and fog of the look (fog only far
  past the frame), no DOF. o: `center` (a point: `{ lat, lon }` or `[x, y]` km), `radius` (km the shot covers: frame the
  place, not the whole region), `vScale` (1.6), `smooth` (4), `look`, `sun: { az, el }`, `buildings`, `aircraft`, `hScale`,
  `studio: false` (keep your own room). Returns `{ terrain, at(p, up) -> Vector3 on the ground, km(p), buildings, aircraft,
  gates, radius }`. `marker()`: a dot + pulsing ring resting on the ground (`title` / `sub` add a place() tag).
  `strikeArc(from, to)`: a path through the air that draws itself (from `{ bearing, dist }` = a launch site off the map),
  a glowing head, an impact flash and ring at `t1`.
- **The world outside** (metres): `horizon(S, { time: 'day' | 'afternoon' | 'dusk' | 'night', kind: 'airport' | 'city' |
  'desert' | 'flat', y, center: [x, z], dist (700), dir: [x, z] + arc (deg: only the sector a window sees), ground, sun
  (false in a room that has its own key), sunAz })`: the sky gradient, the sun, a ground to the horizon (0.6 m under y), far
  silhouettes in the haze (far terminals, hangars, a control tower, light masts / a skyline / desert ridges), the look's fog.
  Call it in EVERY exterior and in every interior with windows (the gate hall's glass shows the apron, never a void).
- **An airport apron** in front of a facade along x at z = 0 that faces -z (`at: [x, z]`, `yaw` move and turn it):
  `apron(S, { y, x0, x1, depth, stands: n | [x, ...] | [{ x, model, front, size }], spacing (48: airliners need ~43 m),
  model ('airliner': the scout's model; default the built-in airliner with landing gear), front ('+z' | '-z' | '+x' | '-x':
  where the model's nose points in its file), noseGap (9), floor (4.5: the gate level where the bridges meet the facade),
  labels: ['401', ...], bridges, vehicles, masts, markings, time, horizon })`. Concrete with joints and the stand markings in
  ONE texture (lead-in lines, stop bars, safety boxes, stand numbers: no decals, nothing coplanar), aircraft parked nose-in
  ON their wheels, jet bridges (rotunda on a column, sloping tunnel, cab at the forward door, drive leg on wheels), service
  vehicles at work, light masts, and horizon(). Returns `{ group, slab, aircraft, bridges, vehicles, masts, stands: [{ x,
  nose, door, plane }] (world), solids, horizon }`.
- `terminal(S, { y, x0, x1, depth, lower (4.5), glazed (6.5), roof: 'flat' | 'sawtooth' | 'vault', gates: [{ x, label }],
  lit })`: a terminal's airside face (service level, the glazed gate level with mullions and the hall's glow, roof canopy).
- `restOnGround(obj, y, { wheels: /wheel|tyre|gear/i })`: stands a downloaded vehicle or aircraft ON its wheels (and pitches
  it so the nose and main wheels touch together). `landingGear(plane)` gives the built-in airliner its gear.
- Vehicles (prop contract, front +Z, also `prop(kind)` once lib/exterior.js is imported): `vehicle('tug' | 'baggage cart' |
  'belt loader' | 'fuel truck' | 'catering truck' | 'bus' | 'fire truck' | 'ambulance')`; place them with `place()`.

## Libraries from the reference films (reuse or read as examples)
- lib/bridge.js: a deformable suspension bridge (vertical waves, torsion, tear and fall), `car1936`, a crawl cycle, `streamlines()` (wind and water flow).
- lib/space.js: `earth()`, `moon()` (NASA textures via setup), `serviceModule()`, `stack()`, a cabin cutaway, `parachute()`.
- lib/cave.js: `caveEntrance()`, `crossSection()` from real relief, `chamber()`, `tunnel()` cutaway, `faceMask()`, `torchBeam()`, `roughen()`.

