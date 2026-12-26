# Prop detail — extreme, food, furniture, history

Prop lines for the categories below. Use `S.prop(name, {...})`; see `props.md` for conventions and reserved option names.

## extreme (12)
- `bones`: old bones scattered on the ground: two long bones, a few ribs and small bones (~1 m spread; seed). solid false
- `cave-mouth`: a rocky cliff with a dark cave opening that fades to black inside, boulders at its foot; the opening faces +z (w: width, default 8 m; seed)
- `ice-block`: a glossy cube of ice with frosty cracks (size, default 1 m). inside: an Object3D to freeze inside it - the block then turns see-through
- `iceberg`: a faceted iceberg floating with the waterline at y = 0 and its big blue underwater part below (size: width, default 10 m; under: false to drop the hidden part; seed)
- `mine-cart`: a rusty mine cart full of ore (load: "ore" | "gold" | "empty") on a short piece of track along z (rails: false for just the cart on the ground; on mine-rails use y: .16). userData.wheels
- `mine-rails`: a straight mine-railway track along z: two steel rails on wooden sleepers (len default 6; the rail top is at y = .16). solid false
- `rope-bridge`: a sagging wooden rope bridge across a gap, spanning x from -len/2 to len/2 with log posts at both ends on y = 0 (len default 10; sag; broken: true for missing planks; sway: amplitude, default 0). userData.deckAt(u) -> [x, y, z] on the deck (u 0..1)
- `skull`: a cartoon human skull with dark eye sockets and teeth, facing +z, sitting on y = 0 (size: scale; jaw: false)
- `snowy-peak`: a big snow-capped mountain with ridges, grey-blue rock and a jagged snow line (h default 40 m; r base radius; seed). A backdrop piece: solid false
- `stalagmites`: a cluster of drippy cave stalagmites (hang: true for stalactites hanging down from y = 0, put them at the ceiling; n; h tallest, default 2.2 m; seed)
- `volcano`: a volcano with a glowing lava crater, lava streaks down its rocky sides and ash near the rim (h default 30 m; lava: false for a dormant one). userData.lavaAt (crater, for smoke / eruption fx), light
- `warning-sign`: a warning sign on posts (kind: "board" red DANGER header with a line below, "triangle" yellow with !; text, sub: the words; color). userData.screen: the sign texture (redraw it)

## food (8)
- `apple`: apple with stem and leaf (o.color)
- `banana`: banana (o.count bunch)
- `bread_loaf`: crusty bread loaf with scored top
- `cake`: two-tier frosted cake on a stand (o.candles n lit candles, o.color)
- `cookie`: chocolate chip cookie
- `cookie_jar`: glass cookie jar full of cookies with a label (o.text)
- `pizza`: pepperoni pizza in eight slices (o.missing; userData.slices)
- `pizza_box`: pizza box with printed lid (o.open 0..1 shows the pizza, o.text)

## furniture (18)
- `armchair`: chunky upholstered armchair with rolled arms, seat .49 m
- `bar_stool`: chrome bar stool with a round glossy cushion, seat .78 m
- `bed`: double bed with headboard, pillows and a folded-back duvet (o.single, o.w)
- `bookshelf`: tall bookcase packed with books (userData.shelves = board heights)
- `cabinet`: six-drawer dresser / sideboard, top .88 m
- `chair`: wooden ladder-back chair, seat .45 m (o.cushion: colour)
- `coffee_table`: low wooden coffee table with a shelf, top .42 m
- `desk`: office desk with a three-drawer pedestal, top .75 m
- `dining_table`: wooden dining table 1.6 x .9, top .75 m
- `kitchen_counter`: base cabinets with worktop and splashback, top .92 m (o.w)
- `office_chair`: swivel office chair on five castors, seat .5 m
- `rug`: flat rug (o.shape rect|round|runner, o.pattern border|diamond|stripes|rings), solid false
- `shelf`: open shelving dressed with books, jars, plants, boxes (o.fill false = empty)
- `side_table`: bedside / side table with a drawer, top .59 m
- `sofa`: three-seat sofa, rolled arms, seat .49 m (o.count seats, o.w width)
- `stool`: round wooden four-leg stool, seat .48 m
- `wall_cabinet`: upper wall cabinet hung at 1.45 m (o.mount), back at z 0
- `wardrobe`: two-door wardrobe (o.open 0..1 shows hanging shirts; userData.doors)

## history (27)
- `amphora`: a two-handled terracotta amphora with black bands and a zig-zag frieze (0.86 m; color)
- `cannon`: an old iron cannon on a wooden carriage with two big spoked wheels, muzzle +z, a pile of cannonballs (balls: false). userData.barrel (tilt on x), muzzleAt
- `castle-tower`: a round stone castle tower with arrow slits, an arched door and either a pointed slate roof with a pennant (default) or a crenellated top (roof: false) (h default 11; r 2.6; roofColor)
- `castle-wall`: a straight stone castle wall segment with crenellations along both edges and arrow slits; chain several end to end (len default 8, h 5, along x)
- `catapult`: a wooden catapult on four wheels with a throwing arm, rope torsion bundle and a stone in its cup; front +z (fire: 0 cocked .. 1 thrown; load: false). userData.arm, setFire(k)
- `column`: a fluted marble column with base and capital (h default 4; broken: true for a snapped one with its capital lying beside it; seed; color)
- `crown`: a gold crown with eight points, coloured gems and a red velvet cap (cap: false; 0.25 m)
- `galleon`: a three-masted sailing galleon with billowing sails, stern castle with lit windows, gunports and a bowsprit; bow +z, waterline at y = 0, gently rocking (len default 26 m; rock: 0 to hold still; sail colour)
- `hourglass`: a wooden hourglass with sand running from the top bulb to the bottom (flow: 0..1 how much has run; 0.33 m). userData.setFlow(k)
- `knight-helmet`: a steel knight's great helm with eye slits, breathing holes, brass cross strap and a red plume (plume: false; 0.42 m), sits on y = 0
- `longship`: a long Norse-style ship: clinker hull with curled stem and stern posts, round painted shields along the rails, striped square sail and oars; bow +z, waterline y = 0, rocking (len default 16; oars: false; rock)
- `map-table`: a heavy wooden table with an old treasure map spread on it (coastlines, compass rose, dotted route, red X), weights and a divider (userData.top; userData.screen: the map texture to redraw)
- `old-globe`: an antique floor globe: parchment-coloured world map on a wooden tripod stand with brass meridian ring (spin: rad/s, default 0; 1.2 m)
- `palisade`: a wooden palisade: a row of sharpened log stakes with two cross beams behind (len default 6 along x; h 3)
- `pyramid`: a stone pyramid with block courses and a gold capstone (size: base width m, default 30; kind: "smooth" | "steps" for a stepped temple-pyramid with a front stair and a shrine on top)
- `quill-inkpot`: a glass inkpot with a white feather quill standing in it (0.32 m). solid false
- `sarcophagus`: a painted royal sarcophagus with a gold face mask and striped headdress, lying with the head at -z (stand: true to stand it upright facing +z; open: true to slide the lid aside; 2.2 m)
- `scroll`: a parchment scroll lying open with handwriting and a red seal (rolled: true for a rolled scroll tied with a ribbon; text: your own lines in a serif hand). Flat: solid false
- `shield`: a round wooden shield with a painted design, iron rim and boss, standing upright facing +z (colors: [a, b]; design: "quarters" | "swirl" | "half" | "cross"; seed picks one). userData.grip
- `standing-stones`: ancient standing stones: two trilithons (two uprights and a lintel) and three single stones in an arc (kind: "ring" for a circle of n stones, r radius; mossy grey)
- `statue`: a generic stone statue of a robed figure holding up an orb, on a plinth (material: "stone" | "bronze"; 3.4 m)
- `sundial`: a stone pedestal sundial with a bronze dial and a triangular gnomon (1.1 m)
- `sword`: a straight sword standing on its tip as if stuck in the ground (lying: true to lie flat; 1 m). userData.grip
- `temple`: a classical temple front: three steps, a row of six fluted columns, frieze, triangular pediment and roof, dark doorway (12 m wide, 10 m tall; ruin: true for broken columns and no roof; color)
- `throne`: a royal throne: gold frame, tall arched back and red cushions, front +z (dais: true adds a two-step platform with a red carpet; color, cushion). userData.seat
- `treasure-pile`: a heap of gold coins with goblets, gems and a crown (r: radius, default 0.8 m; seed)
- `wall-torch`: a burning torch in an iron wall bracket: back plate at z = 0 (put it against a wall), flame at ~2.2 m (h: bracket height, default 1.9; lit: false). userData.light (flickers), fireAt
