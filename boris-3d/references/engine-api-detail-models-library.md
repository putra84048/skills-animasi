# Engine API detail — Models, library and legacy people

Full models/library detail, kept out of engine_api.md's every-turn text. Open for procedural-clay details, downloaded-model options, make_texture, or legacy people in old projects. New people are figure(role) — see engine_api.md "Figures".

## Models (models.js): procedural clay
- `mesh(geo, mat, [x,y,z], [rx,ry,rz], parent)` and `box(w, h, d, radius)` (rounded). Materials: `MAT.clay` / `clay2` / `clay3` / `dark` / `glass` / `blue`.
- `particles(parent, n, { color, opacity })` makes soft sprites. Call `set(i, x, y, z, size, alpha)` for each, then `commit()` every frame.
  For splashes, venting and dust, use small sprites, many of them, born where the event happens (never solid balls).
- `hash(i, n)` is a deterministic random number 0..1.
- **People (our rig), LEGACY: old projects only.** New people are `figure(role)` (engine_api.md "Figures").
  - `const crowd = cast(parent, max); const p = crowd.add({ color, scale, name })`. `name` ('the captain') is what the editor
    shows when the user clicks that person; keep the people the story talks about on `st` too (`st.captain = p`).
  - Each frame: `p.place(x, y, z, ry)` and `p.apply(POSE.stand | sit | brace | ...)` (`mix`, `add`, `jitter` vary poses).
    Hands go on surfaces with `p.handTo(side, point, palmNormal, fingerDir, curl, pole)` or `p.grip()`.
    Walking is only through `walkAt(p, from, dir, dist)` (feet planted). Then `crowd.sync()`.
  - `p.scenePos('head')` gives a joint's true world position for overlays and cameras.
- Built-in assets from the reference films: `airliner`, `cabin`/`fill`, `cockpit`, `goose`, `ferry`, `raft`, `water`.

## Library (lib/library.js): downloaded models
- `model(key, { size | height | width | length, upright, look: 'tone' | 'clay' | 'orig', tint, dark, parent })` returns a restyled
  clone: the original's light and dark parts kept as clay tones, scaled to real size, standing on y = 0. `upright: true`
  rotates a tilted scan's symmetry axis to +y. Check it in front and side views.
- `hitAlong(obj, from, dir)` raycasts to the real surface (docking ports, contact points). Never use bounding boxes for contact.
- LEGACY (old projects only; new people are `figure(role)`): `actor(key, { height, look, tint, parent })` is a rigged glTF person. Each frame: `a.pose(clip, t).apply()`; blend clips with
  weights. `a.bone(name)`, `a.duration(clip)`, `a.height`.
  - Clips in the Quaternius mannequin include: Walk_Loop, Jog_Fwd_Loop, Sprint_Loop, Idle_Loop, Crouch_Idle_Loop,
    Crouch_Fwd_Loop, Sitting_Idle_Loop, Swim_Fwd_Loop, Swim_Idle_Loop (upright treading water), Driving_Loop, Push_Loop,
    Idle_Torch_Loop, Interact, PickUp_Table, Death01, Roll.
  - Walking at the clip's own planted-foot speed: `clipSpeed(a, 'Walk_Loop')` (m/s at that height).
- `bodyFrame(a)` and `wear(obj, F, 'back' | 'head', { off, up })` from lib/cave.js put props (tanks, helmets) on a body every frame.
- `TEXTURES[key]`: textures preloaded by setup().
- Only when you have the `make_texture` tool (it is offered only when this project's image service is one where
  pictures are free): big visible surfaces (floor, walls, table tops, counters, sofas) get a seamless 2K texture made while you
  build (`make_texture { name, material, tile_m }` -> `assets/textures/<name>.jpg`), loaded through `setup({ textures })`, cloned
  per surface with `wrapS = wrapT = THREE.RepeatWrapping` and `repeat = surface metres / tile_m` (the tool returns the lines).
  Keep them subtle and stylized, never photo-real; small things keep the procedural materials. Small details and pictures
  (framed art, posters, signs without text, screens, desk photos, food, label-free packaging) are `make_image` image planes.
  Without the tool, nothing changes: procedural materials as before.
- `model()` takes `name` too (default: the model key).

## Legacy figure rigs (old projects only, never for new people)
The rigs `human` / `porcelain` / `faceted` / `masked` / `ual` / `mixamo` / `model`, outfits and `colors` still load (drawn as the two bodies) so old scenes keep working; `cast()` (Models, above) and `actor()` (Library, above) stay for an old project's existing scenes.

