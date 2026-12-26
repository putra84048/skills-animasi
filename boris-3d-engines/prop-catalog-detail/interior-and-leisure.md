# Interior, food and leisure props

Prop catalog entries. Use `S.prop(name, ...)`; see the main props doc for placement conventions and reserved option names.

## bathroom (7)
- `bathroom_sink`: pedestal wash basin with tap, top .84 m
- `bathtub`: clawfoot bathtub full of water (o.bubbles, o.duck, o.water false)
- `mirror`: wall mirror (o.shape rect|oval) at 1.55 m
- `toilet`: toilet with tank (o.open: lid up; userData.lid)
- `toilet_paper`: toilet paper roll
- `towel`: striped towel draped over a wall rail at 1.15 m
- `towel_stack`: stack of folded towels (o.count)

## camp (4)
- `backpack`: hiking backpack ~.65 m with bedroll, pocket at +z (o.color, grip on the top loop)
- `camp-lantern`: camping lantern ~.33 m with warm light (o.lit default true, userData.light, grip on the handle)
- `campfire`: stone ring + log teepee + glowing embers; userData.fireAt for the flames (o.lit)
- `tent`: A-frame tent ~1.5 m tall, door at +z, ropes and pegs (o.color)

## beach (8)
- `beach-towel`: striped beach towel 1.75 m along z, flat (o.colors)
- `beach-umbrella`: striped beach umbrella ~2.3 m in a sand mound (o.color, o.color2, o.tilt)
- `coconut`: coconut ~.22 m (o.open: half shell with white flesh)
- `life-ring`: red and white life ring with rope on a post ~1.55 m (o.post false: lying flat)
- `lifeguard-tower`: lifeguard tower ~4.4 m: stilts, platform (top 1.97), hut, ramp to +z, flag, sign (o.text, o.color)
- `sandcastle`: sand castle ~.6 m with keep, towers and a flag
- `shell`: scallop shell ~.17 m (o.color)
- `starfish`: starfish ~.26 m lying flat (o.color)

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

## kitchen (16)
- `bottle`: labelled bottle (o.kind water|soda|wine|juice, o.text)
- `bowl`: ceramic bowl (o.fill soup|cereal|none)
- `cereal_box`: printed cereal box with an invented brand (o.text, o.color)
- `fridge`: two-door fridge with a note and magnets (o.open 0..1 shows lit shelves with food)
- `fruit_bowl`: bowl of apples, orange, grapes and bananas
- `glass`: drinking glass (o.fill water|milk|juice|soda|empty)
- `jar`: glass jar with lid and label (o.kind jam|honey|pickles, o.text)
- `kettle`: stovetop kettle with arched handle and spout
- `microwave`: microwave with a green clock display (o.text, o.lit: running)
- `mug`: ceramic mug of coffee (o.fill coffee|tea|cocoa|milk|none, o.print smile|heart|none, o.text)
- `pan`: frying pan with long handle (o.food "egg")
- `plate`: white dinner plate with a coloured rim line
- `pot`: cooking pot with handles and lid (o.lid false)
- `sink`: kitchen sink unit: cabinet, worktop with a steel basin, gooseneck tap
- `stove`: cooker with four burners and an oven (o.lit: glowing burner + oven light)
- `toaster`: retro toaster with two slices popping up (o.toast false)

## party (4)
- `balloon`: shiny balloon on a string (o.len string, o.color); string end at the origin
- `candle`: lit pillar candle on a brass dish (o.lit false; userData.flame, light)
- `gift_box`: wrapped gift box with ribbon and bow (o.color, o.ribbon)
- `trophy`: gold trophy cup on a base with a plate (o.text)

## plant (2)
- `potted_plant`: potted plant (o.kind leafy|snake|cactus|bush, o.small for desks, o.pot colour)
- `vase_flowers`: vase of daisies and tulips (o.count, o.color)
