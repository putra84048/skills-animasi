# The prop kit (generated from the engine)

317 original props made in code, in the toon look. Use them by name:

`S.prop(name, { at: [x, z], ry, on: table, scale, seed, ...options })`

Search the detail catalog before building anything by hand. Options per prop are in its catalog entry.

## Conventions (read every turn)

- `userData.top` — stand things on it. `userData.seat` — sit on it. `userData.grip` — hold it. `userData.footprint` — where a character cannot stand.
- `userData.screen` — redraw with `userData.draw(fn)`. `userData.light` — its lamp. `setLit(on)` toggles light where present.
- `fireAt` / `lavaAt` / `exhaustAt` / `muzzleAt` — where `S.fx` goes.
- Never use these names for a prop's own settings (placement reads them): `on`, `at`, `y`, `ry`, `rel`, `shadow`, `scale`, `seed`.

## Categories (317 total)

architecture 2 · bathroom 7 · beach 8 · building 4 · camp 4 · decor 2 · extreme 12 · food 8 · furniture 18 · history 27 · home 4 · kitchen 16 · lab 16 · light 4 · machine 15 · medical 7 · modern 11 · money 4 · nature 20 · ocean 20 · office 12 · party 4 · plant 2 · retro 22 · school 5 · sky 3 · space 17 · storage 2 · street 18 · tools 6 · travel 1 · vehicle 16

## Detail Files

- `~/workspace/custom-skills/boris-3d-engines/prop-catalog-detail/built-environment.md` — architecture, building, decor, home, sky, storage, street entries with exact options. Open with `muse.read` when placing buildings, rooms, signs or street furniture.
- `~/workspace/custom-skills/boris-3d-engines/prop-catalog-detail/interior-and-leisure.md` — bathroom, camp, beach, food, furniture, kitchen, party, plant entries. Open when furnishing interiors or leisure/outdoor scenes.
- `~/workspace/custom-skills/boris-3d-engines/prop-catalog-detail/history-and-extreme.md` — extreme, history entries (castles, ships, volcano, cave, etc.). Open for period, adventure or hazard scenes.
- `~/workspace/custom-skills/boris-3d-engines/prop-catalog-detail/tech-lab-and-modern.md` — lab, light, machine, medical, modern, money, office, retro entries. Open for devices, screens, lab gear, office gear, or retro props.
- `~/workspace/custom-skills/boris-3d-engines/prop-catalog-detail/nature-and-ocean.md` — nature, ocean entries (trees, rocks, sea creatures, lighthouse, submarine). Open for outdoor, underwater or coastal scenes.
- `~/workspace/custom-skills/boris-3d-engines/prop-catalog-detail/school-tools-vehicles.md` — school, space, tools, travel, vehicle entries. Open for classroom, space, hand-tool or transport props.
