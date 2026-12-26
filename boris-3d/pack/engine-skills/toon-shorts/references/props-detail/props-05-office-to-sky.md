# Prop detail — office, party, plant, retro, school, sky

Prop lines for the categories below. Use `S.prop(name, {...})`; see `props.md` for conventions and reserved option names.

## office (12)
- `briefcase`: leather briefcase with gold latches
- `calendar`: wall calendar with a circled day (o.text month, o.day)
- `cheque`: bank cheque (o.to, o.amount, o.words, o.date, o.signed); userData.screen to write it live
- `clipboard`: clipboard with a checklist (o.text title); userData.screen
- `envelope`: envelope: back with flap and seal, or front with stamp + address (o.text e.g. "FINAL NOTICE")
- `filing_cabinet`: metal filing cabinet (o.count drawers, o.open = drawer index pulled out with folders)
- `notebook`: spiral notebook (o.text label, o.open)
- `paper_stack`: stack of printed paper (o.count sheets, o.text heading)
- `pen`: ballpoint pen lying down (o.color)
- `sticky_note`: sticky note with curled corner (o.text, o.stick: upright against a surface)
- `trash_can`: waste bin with crumpled paper (o.spill false)
- `whiteboard`: whiteboard with marker tray (o.text lines with \n, o.stand: on wheels); userData.screen

## party (4)
- `balloon`: shiny balloon on a string (o.len string, o.color); string end at the origin
- `candle`: lit pillar candle on a brass dish (o.lit false; userData.flame, light)
- `gift_box`: wrapped gift box with ribbon and bow (o.color, o.ribbon)
- `trophy`: gold trophy cup on a base with a plate (o.text)

## plant (2)
- `potted_plant`: potted plant (o.kind leafy|snake|cactus|bush, o.small for desks, o.pot colour)
- `vase_flowers`: vase of daisies and tulips (o.count, o.color)

## retro (22)
- `arcade_cabinet`: upright arcade cabinet "COSMO CRUSH" (1.78 m, 0.66 m wide): lit marquee, tilted screen, joystick and buttons, coin door, side art. o.color sides, o.title. userData.screen/draw(fn)
- `boombox`: big 80s boombox (0.62 m wide): two speakers with chrome rings, tape deck, glowing tuner, carry handle, antenna. o.color body
- `brick_phone`: chunky 80s brick mobile phone (22 cm, stands upright): pull antenna, green LCD, big keypad. userData.screen/draw(fn)/set(text)
- `calculator`: desktop calculator (16 cm; lies flat, o.upright stands it): LCD with segment digits, grey and orange keys, solar strip. o.value. userData.screen/draw(fn)/set(value)
- `cassette_tape`: audio cassette (10 cm; lies flat, o.upright stands it): label with handwriting, window with two white hubs. o.color shell, o.text
- `crt_tv`: chunky 80s CRT television (0.6 m wide, sits on a table or the floor): bulging glass screen, knobs, rabbit-ear antennas. o.color, o.show: cartoon | bars | news | static | off. userData.screen/draw(fn)/show(name)
- `film_camera`: 35 mm film SLR camera (15 cm): black body, chrome top plate and prism, big lens. grip in the right hand
- `floppy_disk`: 3.5 inch floppy disk (9.4 cm; lies flat, o.upright stands it): metal shutter, handwritten label. o.color, o.text
- `game_cartridge`: retro game cartridge with an original game label (12 cm; lies flat, o.upright stands it). o.title, o.color
- `game_console`: original 90s home console "PIXO 16" (30 cm) with a cartridge in the slot and a corded gamepad in front. o.color
- `gamepad_retro`: retro dog-bone gamepad (19 cm, original design): cream body, navy pads, d-pad, three coloured buttons (lies flat, o.upright to hold it up to camera). o.color
- `headphones`: retro foam headphones (17 cm): metal band, orange foam pads; stands on its pads, band up. o.color pads
- `instant_camera`: chunky instant camera (14 cm): white body, big lens, flash, a colour stripe; o.photo: true pushes a fresh photo out of the slot. o.color, o.stripe
- `joystick`: retro arcade-style joystick: black base, chrome stick with a red ball top, red fire button (17 cm base). userData.stick = the stick pivot (rotate it to tilt)
- `pager`: 90s pager (6 cm, stands upright): dot-matrix LED message window, two buttons, belt clip. o.text. userData.screen/draw(fn)/set(text)
- `radio`: vintage wooden tabletop radio (0.38 m wide): cloth grille with slats, glowing round tuning dial, two knobs. o.color wood
- `record_player`: record player (0.44 m wide): wooden base, chrome platter with a spinning record (o.spin false stops it), tonearm on the record. o.label colour. userData.platter
- `retro_computer`: beige 80s desktop computer: case with floppy drive, CRT monitor with green text, keyboard and mouse (0.5 m wide, sits on a desk). o.lines: screen text lines. userData.screen/draw(fn)/type(lines)
- `rotary_phone`: classic rotary telephone (22 cm): dome body, finger-wheel dial, handset on the cradle, coiled cord. o.color. userData.handset (lift it off)
- `tape_player`: portable cassette player with a tape in its window, play buttons on top and foam headphones lying beside it (player 14 cm tall). o.color
- `typewriter`: manual typewriter (0.4 m wide, sits on a desk): stepped round keys, platen with a typed sheet, return lever. o.color, o.text (sheet text)
- `vhs_tape`: VHS video tape (19 cm; lies flat, o.upright stands it): black shell, window with reels, handwritten label + spine label. o.text

## school (5)
- `book`: hardback book lying flat (o.text title, o.color)
- `book_stack`: stack of books (o.count)
- `chalkboard`: green chalkboard with wooden frame and chalk tray (o.text); userData.screen
- `school_chair`: plastic school chair on a tube frame, seat .46 m
- `school_desk`: school desk with book tray, top .75 m

## sky (3)
- `cloud`: puffy cartoon cloud ~4 m wide (o.size, o.color, o.under)
- `moon`: cartoon moon ~2.4 m, soft glow, faces +z (o.phase crescent | full, o.size)
- `sun`: cartoon sun disc ~3 m with rays, glowing, faces +z (o.size, o.rays false)
