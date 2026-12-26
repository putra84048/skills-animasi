# Prop detail — architecture, bathroom, beach, building, camp, decor

Prop lines for the categories below. Use `S.prop(name, {...})`; see `props.md` for conventions and reserved option names.

## architecture (2)
- `door`: panelled door 0.9 x 2.1 with frame, back at z 0 (o.open 0..1, o.beyond: lit colour; userData.door hinge)
- `window`: window with frame, sill, view (o.view day|night|sunset|dusk), curtains (o.curtains colour|false, o.long), o.blinds

## bathroom (7)
- `bathroom_sink`: pedestal wash basin with tap, top .84 m
- `bathtub`: clawfoot bathtub full of water (o.bubbles, o.duck, o.water false)
- `mirror`: wall mirror (o.shape rect|oval) at 1.55 m
- `toilet`: toilet with tank (o.open: lid up; userData.lid)
- `toilet_paper`: toilet paper roll
- `towel`: striped towel draped over a wall rail at 1.15 m
- `towel_stack`: stack of folded towels (o.count)

## beach (8)
- `beach-towel`: striped beach towel 1.75 m along z, flat (o.colors)
- `beach-umbrella`: striped beach umbrella ~2.3 m in a sand mound (o.color, o.color2, o.tilt)
- `coconut`: coconut ~.22 m (o.open: half shell with white flesh)
- `life-ring`: red and white life ring with rope on a post ~1.55 m (o.post false: lying flat)
- `lifeguard-tower`: lifeguard tower ~4.4 m: stilts, platform (top 1.97), hut, ramp to +z, flag, sign (o.text, o.color)
- `sandcastle`: sand castle ~.6 m with keep, towers and a flag
- `shell`: scallop shell ~.17 m (o.color)
- `starfish`: starfish ~.26 m lying flat (o.color)

## building (4)
- `apartment`: apartment block 4-7 floors by seed (o.floors, o.w, o.d, o.color, o.balconies, o.lit random lit windows), rooftop tank
- `house`: cartoon house 6.4 x 5.6 m: siding, gable roof, door + step, shuttered windows, chimney (o.floors 1-2, o.color, o.roof, o.door, o.lit)
- `shop`: shop front 5.2 m wide: display window with goods, door, striped scalloped awning, sign board (o.text name, o.color wall, o.accent, o.floors upper floors, o.lit)
- `skyscraper`: glass tower 30-60 m in setback tiers with a spire (o.height, o.w, o.tiers, o.color, o.lit offices + beacon)

## camp (4)
- `backpack`: hiking backpack ~.65 m with bedroll, pocket at +z (o.color, grip on the top loop)
- `camp-lantern`: camping lantern ~.33 m with warm light (o.lit default true, userData.light, grip on the handle)
- `campfire`: stone ring + log teepee + glowing embers; userData.fireAt for the flames (o.lit)
- `tent`: A-frame tent ~1.5 m tall, door at +z, ropes and pegs (o.color)

## decor (2)
- `picture_frame`: framed picture at 1.55 m (o.art landscape|portrait|abstract|sunset, o.tex, o.text; o.mount 0 = stands)
- `wall_clock`: round wall clock at 2 m (o.time "10:10"; userData.hands.hour/minute rotate z)
