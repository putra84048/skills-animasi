# Built environment props

Prop catalog entries. Use `S.prop(name, ...)`; see the main props doc for placement conventions and reserved option names.

## architecture (2)
- `door`: panelled door 0.9 x 2.1 with frame, back at z 0 (o.open 0..1, o.beyond: lit colour; userData.door hinge)
- `window`: window with frame, sill, view (o.view day|night|sunset|dusk), curtains (o.curtains colour|false, o.long), o.blinds

## building (4)
- `apartment`: apartment block 4-7 floors by seed (o.floors, o.w, o.d, o.color, o.balconies, o.lit random lit windows), rooftop tank
- `house`: cartoon house 6.4 x 5.6 m: siding, gable roof, door + step, shuttered windows, chimney (o.floors 1-2, o.color, o.roof, o.door, o.lit)
- `shop`: shop front 5.2 m wide: display window with goods, door, striped scalloped awning, sign board (o.text name, o.color wall, o.accent, o.floors upper floors, o.lit)
- `skyscraper`: glass tower 30-60 m in setback tiers with a spire (o.height, o.w, o.tiers, o.color, o.lit offices + beacon)

## decor (2)
- `picture_frame`: framed picture at 1.55 m (o.art landscape|portrait|abstract|sunset, o.tex, o.text; o.mount 0 = stands)
- `wall_clock`: round wall clock at 2 m (o.time "10:10"; userData.hands.hour/minute rotate z)

## home (4)
- `fan`: pedestal fan with wire cage (o.desk: small desk fan; userData.spin rotates z)
- `light_switch`: wall light switch at 1.15 m (o.lit false = switched off)
- `radiator`: column radiator against the wall (o.count sections)
- `smoke_alarm`: smoke alarm with red LED on the wall at 2.3 m (o.ceiling: on the ceiling, o.lit false)

## sky (3)
- `cloud`: puffy cartoon cloud ~4 m wide (o.size, o.color, o.under)
- `moon`: cartoon moon ~2.4 m, soft glow, faces +z (o.phase crescent | full, o.size)
- `sun`: cartoon sun disc ~3 m with rays, glowing, faces +z (o.size, o.rays false)

## storage (2)
- `cardboard_box`: taped cardboard box with FRAGILE print (o.size [w,h,d], o.text, o.open)
- `crate`: wooden slat crate (o.kind plastic, o.text stencil, o.fill "apples")

## street (18)
- `barrier`: road barrier 1.6 m: striped planks, warning lamp (o.lit, o.flash)
- `brick-wall`: brick wall along x with coping (o.length 4, o.height 1.2, o.color); top, seat when low
- `bus-stop`: bus shelter 3.2 m: roof, glass back, ad poster (o.lit, o.poster {title, sub, c1, c2}), bench seat .48, BUS sign (o.text)
- `crosswalk`: zebra crossing: stripes along x spanning o.width (6) in z, o.length 2.6
- `fence`: wooden post-and-rail fence along x (o.length 4.8, o.color)
- `gate`: picket garden gate between posts; userData.door hinge group (o.open 0..1)
- `hydrant`: fire hydrant ~.8 m (o.color)
- `mailbox`: street mailbox ~1.25 m with slot and label (o.text MAIL, o.color)
- `manhole`: manhole cover ~.9 m, flat
- `park-bench`: park bench 1.7 m: cast-iron sides, wooden slats, seat .48 (o.color wood, o.length)
- `phone-booth`: phone booth ~2.6 m with glazing bars and a PHONE sign (o.lit, o.text, o.color)
- `picket-fence`: white picket fence along x ~1 m tall (o.length 3, o.color)
- `road`: straight road along x: asphalt, lane lines, curbs (o.length 20, o.width 7, o.sidewalk m, o.center colour); sidewalkY
- `road-sign`: sign on a pole: o.kind street (o.text, o.text2) | round (o.text 20) | warn (o.text !) | arrow (o.text); userData.screen
- `street-bin`: slatted public litter bin ~.95 m (o.color)
- `street-lamp`: street lamp: o.kind classic (globe ~3.9 m) | curved (arm over +z ~4.6 m); o.lit glows + userData.light
- `traffic-cone`: orange traffic cone ~.7 m with white bands
- `traffic-light`: traffic light ~3.4 m (o.state red|yellow|green, userData.setState)
