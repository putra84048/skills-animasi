# The prop kit (generated from the engine)

317 original props made in code, in the toon look. Use them by name:

`S.prop(name, { at: [x, z], ry, on: table, scale, seed, ...options })`

Search the detail files below before building anything by hand. Options per prop are in its description there.

## userData conventions

- `top` — stand things on it
- `seat` — sit on it
- `grip` — hold it
- `footprint` — where a character cannot stand
- `screen` — redraw with `userData.draw(fn)`
- `light` — its lamp
- `setLit(on)`
- `fireAt` / `lavaAt` / `exhaustAt` / `muzzleAt` — where `S.fx` goes

Never use the option names `on`, `at`, `y`, `ry`, `rel`, `shadow`, `scale`, `seed` for a prop's own settings (placement reads them).

## Category index (317 total)

- architecture (2), bathroom (7), beach (8), building (4), camp (4), decor (2) — 27 props
- extreme (12), food (8), furniture (18), history (27) — 65 props
- home (4), kitchen (16), lab (16), light (4), machine (15) — 55 props
- medical (7), modern (11), money (4), nature (20), ocean (20) — 62 props
- office (12), party (4), plant (2), retro (22), school (5), sky (3) — 48 props
- space (17), storage (2), street (18), tools (6), travel (1), vehicle (16) — 60 props

## Detail Files

- `~/workspace/custom-skills/boris-3d/pack/engine-skills/toon-shorts/references/props-detail/props-01-architecture-to-decor.md` — full prop lines for architecture, bathroom, beach, building, camp, decor. Open with `muse.read` when a scene needs any of those props, to get exact names, sizes, options, and `userData` hooks.
- `~/workspace/custom-skills/boris-3d/pack/engine-skills/toon-shorts/references/props-detail/props-02-extreme-to-history.md` — full prop lines for extreme, food, furniture, history. Open with `muse.read` when a scene needs any of those props, to get exact names, sizes, options, and `userData` hooks.
- `~/workspace/custom-skills/boris-3d/pack/engine-skills/toon-shorts/references/props-detail/props-03-home-to-machine.md` — full prop lines for home, kitchen, lab, light, machine. Open with `muse.read` when a scene needs any of those props, to get exact names, sizes, options, and `userData` hooks.
- `~/workspace/custom-skills/boris-3d/pack/engine-skills/toon-shorts/references/props-detail/props-04-medical-to-ocean.md` — full prop lines for medical, modern, money, nature, ocean. Open with `muse.read` when a scene needs any of those props, to get exact names, sizes, options, and `userData` hooks.
- `~/workspace/custom-skills/boris-3d/pack/engine-skills/toon-shorts/references/props-detail/props-05-office-to-sky.md` — full prop lines for office, party, plant, retro, school, sky. Open with `muse.read` when a scene needs any of those props, to get exact names, sizes, options, and `userData` hooks.
- `~/workspace/custom-skills/boris-3d/pack/engine-skills/toon-shorts/references/props-detail/props-06-space-to-vehicle.md` — full prop lines for space, storage, street, tools, travel, vehicle. Open with `muse.read` when a scene needs any of those props, to get exact names, sizes, options, and `userData` hooks.
