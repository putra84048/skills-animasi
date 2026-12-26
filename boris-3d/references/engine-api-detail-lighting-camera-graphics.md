# Engine API detail — Lighting rig, visibility gate, camera rig, graphics settings

Full lighting/camera/graphics detail, kept out of engine_api.md's every-turn text. Open when tuning S.lighting, debugging a VISIBILITY/ABRUPT failure, using cameraRig moves in full, or checking Graphics setting keys/ranges.

## Lighting rig, visibility gate, camera rig (engine v8)

**Lighting rig.** `S.lighting(preset, o)` after `S.studio()` (the kit's sets call it themselves: `setBedroom` 'practical',
`setOffice` 'window', `setLobby` 'threePoint', `setStreet` 'lowKey', `setVoid` 'void', new `setGallery` 'lowKey' with a
picture light over every frame; each takes `o.light: preset | false`, `o.subject`, `o.lightOpts`). Lights are placed from
the camera at the shot's first frame, aimed at the subject: a soft shadow-casting KEY spot, a FILL from the other side at
the preset's ratio, a RIM from behind, a WALL WASH on the first surface behind the subject (or `o.wall`), an ambient floor.
The studio's flat key drops to `o.studioKey` (.25).
- presets (`LIGHTING`): `threePoint` (key 45 deg / 35 deg up, fill 1:3, rim) | `lowKey` (noir but readable: key 55 deg,
  fill 1:6, strong rim) | `window` (low cool side key + warm bounce) | `practical` (warm low key as from the lamp/monitor,
  fill 1:2.5) | `topDown` (overhead, tables and boards) | `void` (steep pool, rim, no wash)
- `o`: `subject` (Object3D, person, `[x, y, z]`, Vector3, Box3, fn; also sets `S.subject`), `fallback` (aim point when
  there is no subject), `side` (1 / -1: which side the key is on), `az`, `el`, `dist`, multipliers `key fill rim wash amb`
  (0 = off), `keyColor`, `wall: [x, y, z]`, `practicals: [{ at, color, i, range, r, bulb }]` (visible lamps: a point
  light + a glowing bulb), `follow: true` (the rig moves with a walking subject). Returns `{ key, fill, rim, wash, hemi,
  practicals }`. A dark wall needs more `wash` / `amb`, never a brighter grade.
- The Investigation floor is now 0x24272b (was 0x141619: it read as a hole).

**Visibility gate** (check_layout, Investigation and studio): a settled frame per shot, then every whole second, at
480x270 after the grade, before the 2D overlay (`VISIBILITY`): `DARK` mean < .10 or > 85 % of pixels < .06 | `CRUSHED`
> 60 % of pixels < .03 | `SUBJECT` the subject's projected box mean < .18 or contrast to the ring around it < .04 (needs
`S.subject` or the rig's subject) | `BLUR` the subject's depth-of-field blur (|depth - focus| x aperture) > .0075. All-black
frames (mean < .008) and transitions are skipped; flat / b-roll-covered shots are not judged. Per shot:
`S.visibility = { dark, darkPx, darkFrac, crushPx, crushFrac, subject, contrast, blur }` (a deliberate silhouette:
`{ subject: 0, contrast: 0 }`; `setVoid` sets `{ dark: .05, darkFrac: .95, crushFrac: .9 }`), `S.visibility = false` = off.
`frameStats(S)` returns the numbers. Calibration (Mona v1): the salon 0.013-0.019 mean, the landing 0.039, the door
0.043-0.072 all fail; relit with the rig 0.106-0.151 pass and read as a moody, professionally lit set.

**Camera.** `S.camera(keys, { smooth: true })`: one C2 move through all keys (natural cubic spline on a smootherstep clock:
starts and ends at rest, no stop at inner keys). `S.cameraRig` (moves chain, the camera holds between them; all smootherstep,
peak angular speed kept <= 25 deg/s by lengthening, pushes >= 2.5 s unless `snap: true`):
`push({ t0, dur, from: { p, l, fov }, to, snap })`, `drift({ t0, dur, at, by })`, `arc({ t0, dur, center, radius, y, from,
to, fov })`, `crane({ t0, dur, x, z, y0, y1, l, fov })`, `rack({ t0, dur, from, to, aperture })` (focus pull: distance,
point or thing), `hold({ t0, p, l, fov })`. `smootherstep` is exported.
**Engine v15:** `path({ t0, dur, at: u => ({ p, l, fov, roll }), ease, snap })` = any move as a function of u (0..1), limit-checked
like the others; rig moves take `roll`; `S.late(fn(t))` runs after the shot's update() every frame (a camera that tracks
what update() just moved). **Use the named moves first:** lib/camera.js (references/camera_moves.md) frames a subject by
shot size and angle and builds these moves for you: `const C = camera(S); C.move('dollyIn', { subject, t0, dur, from: 'MS', to: 'MCU' })`.
**Props (v15):** lib/props.js (references/props.md): kit props `prop(kind)`, put down by rule with `place()` / `arrange.*` (on what
holds them, facing what they serve, never overlapping; check_layout reports PLACEMENT), and the `view_prop` tool for a new prop.
**ABRUPT** (check_layout, once per shot, `CAMERA_LIMITS`): the camera sampled at 30 fps with the shot's own ticks; probe
points re-projected frame to frame give the picture's motion in frame widths. Flags: peak acceleration > 2.4 frame/s^2,
a move under 0.8 s that sweeps > 15 % of the frame, or the view turning > 60 deg/s. A cut into a moving camera is fine.
Calibration (Mona v1): the board's .1 s jump + second move 13.6, the letter's .3 s zoom 87.6 (and 63 % in .3 s) fail;
the smooth pushes and holds of the film peak at 0.43; a 2.6 s `cameraRig.push` 0.1.

## Graphics settings (engine runtime, v9)

The editor's **Graphics** panel (button next to Look) tunes the whole engine live in the preview and saves the user's
choices in `project.json` `settings.graphics` (absent key = what the look and the scenes say). The engine applies them
itself: `applyGraphics(partial, replace)` / `getGraphics()` (`{ supported, values, look, drawn }`); the host page passes
the panel's changes on without a reload. Keys (ranges as in `src/shared/gfx.ts`):
- Preview only (ignored by exports): `scale` (.25-2, the 3D image's resolution), `lite` (skips AO, DOF, bloom, soft shadows,
  MSAA), `maxFps` (host: 10 / 15 / 24). The Export dialog's "Export quality" (the app, per export, never saved here) can
  override for one export: Draft (ss 1, no AO/DOF/bloom, 1024 hard shadows, no MSAA), Same as preview (scale -> ss, lite
  -> the same cuts), Maximum (ss 3, MSAA 8x, 4096 shadows, max bitrate); Standard = these settings as saved.
- Preview and export alike: `exposure` (EV, -2..2), `toneMap` (neutral | aces | agx | none), `aa` (msaa | msaa8 | fxaa |
  msaa-fxaa | off), `fovScale` (.6-1.5, every camera), `shadows`, `shadowSize` (512-4096), `shadowSoft`, `ao`, `aoStrength`,
  `aoRadius`, `fog` (density multiplier, 0 = none), `env` (room light), `dof` (look | on | off), `dofStrength`, `dofFocus`
  (m), `bloom` (look | on | off), `bloomStrength`, `bloomThreshold`, `grain`, `vignette`, `ca`, `sharpen`, and the colour
  grade `contrast saturation cap lift gamma gain warmth tint` (a FINISH pass before the look's own grade; off while neutral).
- Export only: `exportSs` (1 / 1.5 / 2 / 3 supersampling, wins over `quality.ss`), `exportBitrate` (standard | high | max),
  `exportSamples` (1 / 2 / 4 / 8: motion blur, a 180-degree shutter, never across a cut).

**Rules for scenes:** these are the user's. Never write `settings.graphics`, never undo them in a scene (no per-frame
`renderer.toneMappingExposure`, `scene.fog` density pumping, `cam.fov` scaling or `S.post` overrides meant to "fix" a
Graphics choice), and never judge a frame by them: check_layout and Claude's frames use the saved values, so a scene
lit for the look also reads with the user's grade. Light with `S.lighting` / `S.studio`, as before; `S.post` sets the
shot's own AO / DOF / bloom, and Graphics scales or switches them on top. With no `settings.graphics` the engine renders
exactly as v8.
