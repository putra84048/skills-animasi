# Nature and ocean props

Prop catalog entries. Use `S.prop(name, ...)`; see the main props doc for placement conventions and reserved option names.

## nature (20)
- `boulder`: big rounded boulder ~1.2 m (o.size, o.moss)
- `bush`: round leafy bush ~1 m (o.flowers / o.berries colour or true, o.wide)
- `cactus`: ribbed cactus: o.kind tall (~2.2 m with arms) | barrel; o.flower
- `cliff`: rock cliff chunk with strata and grassy top (o.w 5, o.h 3.2, o.d 3, o.grass, o.color), top = height
- `coral-rock`: coral rock ~1 m: branching coral, brain coral, tube sponges (o.color)
- `dead-tree`: bare crooked grey tree ~3.5 m (spooky, drought, winter)
- `dune`: sand dune with wind ripples (o.r 5, o.h 1.5)
- `flowers`: patch of 5-9 flowers ~.35 m, walk-through (o.color, o.n, o.spread)
- `fruit-tree`: broadleaf tree with fruit hanging under the canopy (o.fruitColor, o.fruits count)
- `grass`: grass tufts ~.4 m, walk-through (o.n tufts, o.spread, o.tall, o.dry)
- `hedge`: trimmed hedge along x (o.length 3, o.height 1.1, o.depth .8), top = height
- `hill`: gentle grassy hill (o.r 6, o.h 1.6, o.color), walkable (solid false)
- `log`: cut log lying along x ~1.6 m, ringed ends, seat height ~.4
- `mushroom`: spotted toadstool ~.36 m (o.n 1-3, o.color cap, o.size for giant ones)
- `palm`: curved palm ~5.5 m, ringed trunk, arching serrated fronds, coconuts
- `pine`: conifer ~5 m with drooping scalloped tiers (o.size, o.tall, o.wide)
- `reeds`: reeds and cattails ~1.4 m by the water, walk-through
- `rocks`: cluster of 3-5 rocks ~1 m across (o.n, o.size, o.moss)
- `stump`: tree stump ~.5 m with root flares, ringed top (seat / top)
- `tree`: round broadleaf tree ~5 m, lush clustered leaf puffs (o.seed shape, o.size, o.fruit, o.leaves: leaf|autumn|blossom, o.wide, o.detail .3-1: fewer leaves for far trees; ~65k tris at 1)

## ocean (20)
- `anchor`: a big iron ship anchor standing on its crown, with a ring and a short chain on the ground (chain: false; stock: "wood" | "iron"; 1.8 m)
- `anemone`: a sea anemone: a stubby column crowned with swaying tentacles with light tips (color, tip; size: scale of ~0.45 m)
- `anglerfish`: a dark deep-sea anglerfish with a huge toothy underbite and a glowing lure on a stalk (userData.light: the lure's light; size: scale of ~0.8 m). Centre at origin, nose +z
- `bathysphere`: a steel deep-diving sphere with thick round windows, a bolted hatch, a lifting lug and cable; rests on y = 0 (cable: length above, default 3 m; 1.6 m)
- `buoy`: a red and white navigation buoy bobbing at the waterline (y = 0) with a blinking lamp on top (color; light: userData.light, blinks every 2.5 s)
- `coral`: a coral cluster on a rock (kind: "mix" | "branch" | "brain" | "fan" | "tube"; seed: colours and shape; ~1.2 m wide). Sea fans sway
- `diving-bell`: an old brass diving bell with round portholes and rivet bands, open at the bottom (dark inside), hanging cable (cable: length above, default 4 m; 2.3 m tall)
- `fish`: a toon fish swimming in place, nose +z (kind: "tang" tall blue/yellow, "clown" orange with white bands, "silver" sleek; seed: colour variant; size: scale of ~0.4 m). Centre at origin
- `jellyfish`: a glowing see-through jellyfish that pulses and trails tentacles (color, size: scale of a 0.7 m bell). Centre (bell) at origin; no outline
- `kelp`: a clump of tall swaying kelp strands with leaf blades and air floats (h: height, default 4 m; n strands; color)
- `lighthouse`: a red and white striped lighthouse with a gallery, a glowing lantern room (userData.light) and a sweeping beam (h default 16 m; beam: false; userData.beamSpeed rad/s; rocks: false)
- `octopus`: a toon octopus sitting on the sea floor, eight curling arms that wave, big eyes (color, size: scale of ~1.8 m spread). Sits on y = 0
- `oil-rig`: an offshore oil platform on four yellow legs: decks, a lattice drilling derrick, crane, helipad, quarters and a burning flare boom (userData.fireAt; legs stand on the water at y = 0; size: scale of a 46 m rig; below: extra leg length under y = 0)
- `sea-turtle`: a sea turtle gliding with flapping front flippers, patterned shell, head +z (size: scale of ~1.2 m). Centre at origin
- `shark`: a toon shark swimming in place, nose +z: grey-blue back, white belly, big dorsal fin, toothy grin (len default 2.8 m; teeth: false for a closed mouth). Centre at origin
- `shipwreck`: a sunken wooden ship lying tilted and half buried on the sea floor: a hole in its side shows the ribs, broken mast, barnacles, weed (len default 14 m)
- `submarine`: a cartoon submarine: rounded hull with a conning tower, periscope, lit portholes, cross fins and a spinning propeller; bow +z (len default 14 m; color; lit: false for dark portholes; spin: propeller rad/s). Centre at origin. userData.prop
- `submersible`: a deep-sea research submersible: white body, orange top, big front viewport, lamps (a real spotlight: userData.light), a claw arm, skids and thrusters; sits on its skids at y = 0, front +z (size: scale of 7 m)
- `treasure-chest`: a wooden treasure chest with brass bands and lock, gold inside (open: 0..1 lid angle; metal colour). userData.lid, setOpen(k), top
- `whale`: a big toon whale (humpback-like: long white flippers, throat grooves, flukes), nose +z, slow up-down swim (len default 12 m). Centre at origin
