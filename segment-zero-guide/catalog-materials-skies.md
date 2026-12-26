# Asset catalog — Materials and Skies (detail file)

Verbatim materials library and skies registry from the v1.2.0 catalog. Open with muse.read when picking a material or sky preset/light state.

## Materials (`materials/lib.js`)

- API: `import * as ML from '../materials/lib.js'` → `ML.get(id, options, ctx?)` or `ML.<id>(options)`; `ML.LIST` = `[{ id, family, use, needsCtx? }]`.
- Conventions: UV in metres (`G.boxUV(geo)` from `kit/mat.js`), `tile` = metres per texture repeat, `col` = base colour near grey, deterministic and cached. Glass and water need `ctx` (`ML.get('glass_frosted', {}, ctx)`). Decals (`rug`, `notepad`, `manhole_cover`, `gully_grate`) use UV 0–1 over the object.
- The 17 materials of `kit/mat.js` are listed as aliases (same objects), so one catalog covers everything.
- Swatch sheet: ``?m=materials/swatch_demo`` (4 pages, one slab = 0.9 m, studio light with the production grade). Demo: `?m=materials/swatch_demo` (`&page=0..3`, `&ids=a,b`).
- Common options: `col`, `tile` (or `tileU`/`tileV`), `seed`; family-specific ones are in the header comment of each factory (e.g. `brick({ col, mortar, courses, perRow })`, `ballast({ snow })`, `worn_paint({ col, wear, burn })`, `corrugated_tin({ rust })`).

| id | family | use when… |
|---|---|---|
| `planks` | wood | plank walls, floors, sheds, crates (kit/mat.js wood: col, boards, painted, worn) |
| `timber` | wood | beams, posts, sills, sleepers |
| `oak_floor` | wood | varnished strip parquet in offices, lobbies, homes |
| `walnut_panel` | wood | dark satin wall panelling in board rooms and studies |
| `teak_deck` | wood | ship decks, terraces, piers (caulked planks) |
| `sawn_boards` | wood | rough-sawn boards: barn ceilings, cellars, huts |
| `weathered_wood` | wood | sun-dried grey timber: desert shacks, fences, old posts |
| `fine_grain_wood` | wood | furniture and tool wood: desks, chairs, handles, stocks |
| `limestone` | stone | natural rock faces: mountains, cliffs, quarries, caves |
| `ashlar` | stone | dressed stone blocks: portals, bridges, walls |
| `granite` | stone | kerbs, steps, plinths, sills, monuments |
| `castle_stone` | stone | old hand-cut stone: tunnels, vaults, fortress walls, cellars |
| `desert_rock` | stone | sandstone strata: mesas, canyons, cave mouths (top: true for boulder tops) |
| `fieldstone_wall` | stone | dry-stone field and garden walls, terraces |
| `gravel_path` | ground | packed earth with pebbles: paths, farm yards, verges |
| `ballast` | ground | track ballast, gravel heaps, quarry yards (snow 0–1) |
| `brick` | masonry | brick walls: houses, mills, factories, stations |
| `brick_old` | masonry | old brick with dark joints: farms, mills, villages |
| `brick_painted` | masonry | whitewashed brick: offices, workshops, cellars |
| `herringbone_brick` | paving | terracotta herringbone paving: squares, courtyards |
| `plaster` | masonry | rendered walls and ceilings, inside and out |
| `concrete` | masonry | cast concrete: quays, bunkers, halls, car parks |
| `terrazzo` | masonry | polished terrazzo floors: lobbies, stations, museums |
| `facade_far` | masonry | distant facades with windows (backdrops only) |
| `factory_far` | masonry | distant brick halls with big windows (backdrops only) |
| `slate` | roof | slate roofs: town houses, churches, stations |
| `pantiles` | roof | wavy clay tiles: farm houses, barns, sheds |
| `corrugated_tin` | roof | corrugated iron: shed roofs, huts, fences (rust 0–1) |
| `standing_seam` | roof | standing-seam metal roofs and cladding |
| `asphalt` | paving | roads, car parks, platforms |
| `paving_tiles` | paving | 30 cm pavement tiles: sidewalks, platforms, squares |
| `tactile_paving` | paving | warning tiles at crossings and platform edges |
| `manhole_cover` | paving | cast-iron manhole lid (UV 0–1 disc) |
| `gully_grate` | paving | street drain grate (UV 0–1 plane) |
| `lawn` | ground | short grass: verges, parks, gardens |
| `soil` | ground | moist earth with pebbles: beds, building sites |
| `field_rows` | ground | ploughed or sown fields with furrows |
| `dry_ground` | ground | dry steppe and dirt roads |
| `rutted_mud` | ground | churned mud with wheel or track ruts |
| `desert_ground` | ground | desert sand with ripples and pebbles |
| `sand` | ground | plain sand (kit/mat.js) |
| `snow` | snow | snow cover: mountains, winter towns, roofs, ledges |
| `ice` | snow | frozen ponds, rivers and roads |
| `water_still` | water | calm pond or canal water (needs ctx) |
| `galvanized` | metal | street poles, gantries, railings, barriers |
| `cast_metal` | metal | cast iron or steel: machines, wheels, stoves, bollards |
| `steel_plate` | metal | rolled plate: tanks, boilers, bridges, machine sides |
| `worn_paint` | metal | used painted metal: machines, doors, vehicles (wear, burn) |
| `hammered_metal` | metal | forged iron: old doors, strongboxes, hinges, gates |
| `welded_plates` | metal | hull plates with welds: ships, tanks, bunkers |
| `riveted_panels` | metal | thin riveted skin: aircraft, trams, lockers |
| `aluminium` | metal | window frames, laptops, signs, modern furniture |
| `bronze` | metal | handrails, plaques, lobby trims, statues |
| `brass` | metal | brass fittings, instruments (kit/mat.js) |
| `copper` | metal | copper pipes, kettles, roofs (kit/mat.js) |
| `steel` | metal | bright steel (kit/mat.js) |
| `iron` | metal | dark iron (kit/mat.js) |
| `soot` | metal | matte black smokebox iron (kit/mat.js) |
| `rust` | metal | rusted iron (kit/mat.js) |
| `paint_gloss` | metal | glossy lacquer: vehicle bodies (kit/mat.js paint) |
| `glass_clear` | glass | clear partitions and facades (needs ctx) |
| `glass_frosted` | glass | frosted partitions and doors (needs ctx) |
| `glass_dark` | glass | dark glossy window glass (kit/mat.js, needs ctx) |
| `cloth` | fabric | plain cloth: curtains, uniforms, tablecloths |
| `wool_knit` | fabric | knitted wool: scarves, hats, sweaters |
| `plaid` | fabric | tartan: blankets, seat covers, shirts |
| `mottled_cloth` | fabric | weathered canvas: tarps, coats, tents, sacks |
| `doped_canvas` | fabric | doped linen over ribs: early aircraft, canvas covers |
| `burlap` | fabric | sacking (kit/mat.js) |
| `rope` | fabric | rope (kit/mat.js) |
| `carpet` | fabric | speckled office and hotel carpet |
| `rug` | fabric | patterned rug with border and fringes (UV 0–1) |
| `cork_board` | paper | pin boards in offices, newsrooms, classrooms |
| `notepad` | paper | ruled notepad page (UV 0–1) |
| `coal` | ground | coal heaps (kit/mat.js) |
| `lamp_glow` | light | emissive lamp glass and flames (kit/mat.js) |

## Skies (`world/skies.js`)

One registry of named sky presets over every sky family of the engine. Exterior modules load it optionally and pair each preset with its light state:

```js
const S = await ctx.optional('world/skies');                       // null if the library is missing: fall back to world/sky_simple.js
const sky = S && await S.build(ctx, { preset: 'desert_dusk', backdrop: true, center: [0, 0] });
sky.bake('desert_dusk');                                             // env light of the preset -> ctx.envs['sky_desert_dusk']
ctx.setState(sky.stateOf('desert_dusk'), false, true);               // the preset's light state (column `state`)
// later: sky.set('desert_night'); sky.bake('desert_night'); ctx.setState('sky_desert_night', false, true);
// or: sky.blend('desert_dusk', 'desert_night', u) for a time-lapse (same family only)
```

API: `build(ctx, { preset, backdrop, center, follow }) -> { dome, U, set(preset), bake(preset | state, intensity), blend(a, b, u), update(t), presets, preset(), stateOf(preset), family(name), drift(v), setCenter(x, z), backdrop }`.
`bake(preset)` bakes with the sun and fog of the preset's state and stores `ctx.envs[state]`; `bake('<any state>')` stores the current preset under that state name (for a set that keeps the preset but uses its own sun).
States named `sky_*` are registered by the families at load (complete post blocks, shadow frame 100 m around the origin; sets frame their own shadow per view).
Demo: `?m=world/skies_demo` (every preset in turn, preset i for t in [i, i + 1)); `?preset=<name>` pins one; `?bd=0` hides the backdrops.

| preset | family | look | light state to pair with |
|---|---|---|---|
| spring | simple (pack) | spring morning: saturated blue, many big white heaps | hill |
| mid | simple (pack) | noon: saturated blue, a few big white heaps, light horizon | summer |
| gold | simple (pack) | golden afternoon: gold horizon, pink-violet band, cream heaps, violet shadows | yard |
| office | simple (pack) | bright morning seen from a window | summer |
| summer | simple (pack) | full summer: many tall white heaps | hillrace |
| dawn | simple (pack) | dawn: gold-orange horizon, violet zenith, gold rims | dawn |
| night | simple (pack) | dark blue night, faint clouds, no moon disc | moon |
| snight | simple (pack) | steppe night: clouds glowing near the moon (the shot draws the moon) | moon |
| autumn | simple (pack) | grey overcast, dense flat cover | grey |
| frost | simple (pack) | frosty dawn: pink-gold horizon, few heaps | dawn |
| moon | moon (pack) | moonlit night: big moon disc, stars, silver-rimmed clouds | moon |
| moonlow | moon (pack) | moonlit night, fewer clouds | moon |
| lavender_morning | plain | pale lavender top, warm peach horizon, strong glow, no heaps | yard |
| clear_summer | plain | clear summer day, soft white clouds | summer |
| hill_day | plain | saturated blue top, pale horizon, big soft clouds | hill |
| hill_golden | plain | golden hour: orange horizon, violet-blue top, warm clouds | hillgold |
| overcast | plain | even grey overcast, pale sun disc, cirrus bands | grey |
| drizzle | plain | dark slate sky, lighter band at the horizon | drizzle |
| snow_dawn | snow | winter dawn, pink-gold horizon, pink bellies; snow tone below the horizon | dawn |
| snow_day | snow | winter day, cobalt sky, white heaps; snow tone below the horizon | day |
| polder_day | torn | blue day over flat land: soft torn clouds in drifting bands | sky_polder_day |
| cumulus_day | torn | blue day: big soft clouds + cumulus banks on the horizon | sky_cumulus_day |
| city_evening | city | pink horizon, blue-violet top, warm low sun, first stars | sky_city_evening |
| city_morning | city | clear blue, soft clouds, high side sun | sky_city_morning |
| city_cold | city | cold overcast morning, heavy cover | sky_city_cold |
| city_night | city | deep blue, stars, dark clouds | sky_city_night |
| city_day | city | day with the sun behind the buildings | sky_city_day |
| desert_dusk | desert | sun low with hot glow, orange horizon, violet top, clouds lit from below | sky_desert_dusk |
| desert_night | desert | deep blue, moon disc, many stars | sky_desert_night |
| desert_predawn | desert | pale pink south-east horizon, last stars, low moon | sky_desert_predawn |
| desert_dawn | desert | low gold sun, peach horizon, warm clouds | sky_desert_dawn |
| desert_day | desert | blue sky, white torn clouds, pale blue distance | sky_desert_day |
| winter_low_sun | winter | golden hour, sun 14 deg, pink band opposite the sun, cream heaps | sky_winter_low_sun |
| winter_afternoon | winter | low sun 13 deg from the south, warm horizon | sky_winter_afternoon |
| winter_day | winter | frosty clear morning, sun 17 deg, thin bright bands | sky_winter_day |
| winter_dusk | winter | sun 6 deg, pink horizon, cold blue shadows | sky_winter_dusk |
| winter_night | winter | dark blue, cold moonlight | sky_winter_night |
| sea_day | sea | harbour morning, big white heaps at the horizon | sky_sea_day |
| sea_overcast | sea | grey-white layer with darker bellies, bright horizon band | sky_sea_overcast |
| sea_storm | sea | dark steel-blue layer, pale horizon band, rain veils | sky_sea_storm |
| sea_dawn | sea | gold band at the horizon, breaking layer with gold edges | sky_sea_dawn |
| sea_under | sea | under the water: storm sky above, dark turquoise below | sky_sea_under |

Backdrops (`backdrop: true`, around `center`): desert = 4 rings of mesas (250 m - 2 km) with haze bands and a far desert plain at y -1.6; winter = 5 rings of snowy forested hills (0.6 - 8 km) with frozen lakes and a far snow plain at y -24 (valley floor about -20).
Follow: `follow: true` (default) makes every dome of every family sit on the camera each frame, so a sky works at any world origin; `follow: false` pins the domes at `center` (and states no longer switch the sky). Backdrops are world objects around `center`: move them with `setCenter(x, z)`.
Sea: `sea_under` is the dome seen from below the surface; the demo ground disc hides its lower half, a set with real water shows it. Winter: `backdrop: true` adds the hill rings (they need a flat ground at about y 0 and a camera inside 8 km of `center`).


