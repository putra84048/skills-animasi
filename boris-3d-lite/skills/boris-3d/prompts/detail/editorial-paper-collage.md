# Editorial paper collage — Boris 3D prompt detail (P41–P44)

Full prompt entries P41–P44: Makes, Route, Settings and the complete paste-ready prompt. Open this file with `muse.read` when using one of these prompts; change the bracketed parts before sending.

## Editorial paper collage

### P41 Whole desk-collage short

- Makes: a complete 30 s vertical editorial collage explainer
- Route: three.js
- Settings: 1080x1920, 30 fps, 30 s, theme editorial, FOV 28 deg, drift 4.5%, halftone 0.14, grain 0.045

~~~text
Make a 30 second vertical editorial paper-collage explainer about [TOPIC: why most supermarket bananas are one single variety], 1080x1920, 30 fps.
Look: a magazine page being assembled on a desk, filmed from above with a 28 degree lens. Theme editorial: paper #efe8d8 and #e3d8c1, ink #1f1d1a, accent yellow #f5c518, marker red #e2462c, sticker white #fbf7ee, grid lines #b8c4c8. Warm desk light from the upper left (key #fff0da), soft shadows under every card. Post: halftone screen 0.14 at 45 degrees, paper texture 0.3, grain 0.045, vignette 0.3, blacks lifted to warm dark grey.
Scene / Shots: one shot per sentence, 1.5 to 3.5 s each, about 12 shots. Boards rotate between graph grid, plain paper, cork and tinted newsprint, never flat colour. Each shot: one hero (a halftone printed photo from Wikimedia Commons with credits, or a cut-out drawn in code) in the middle 60% of the frame, 1 to 3 supporting pieces, pins, tape or a paperclip. Stay inside x -4 to +4.
Motion: the hero is on the board at each shot's first frame; secondary pieces drop (0.42 s) or pop (0.38 s) on their spoken words. The camera always creeps in 4.5% and eases to new elements. Transitions rotate: slide-left, slide-up, rack focus, slide-right, push-through, paper wipe; slides cut at peak speed with motion blur.
Words on screen: one text animation at a time: numbers in League Gothic rolling like an odometer, headlines in Playfair that fill yellow then settle to ink, a marker circle in red on the key number. Text in the upper or lower third, held 1.5 s after it settles. No verdict stamps.
Sound: paper drops, pops, marker squeaks, whooshes on slides, a snap on rack focus, a plucked bed 16 dB under the voice.
Checks: show me frames at 2.0 s and a 12-frame sheet before rendering; no empty board during a transition.
~~~

### P42 Odometer stat on grid

- Makes: a 3.5 s stat shot, a huge number rolling in on an index card on graph paper
- Route: three.js
- Settings: 1080x1920, 30 fps, 3.5 s, board grid, odometer 0.9 s, zoom 1.1, drift 5%

~~~text
Make a 3.5 second vertical editorial collage shot, 1080x1920, 30 fps, showing the number [STAT: 47%] for the line [LINE: nearly half of all bananas sold are one variety].
Look: graph-grid board (paper #efe8d8, grid lines #b8c4c8 every 0.5 units), warm key light from the upper left, soft shadows. A cream index card 7.4 x 5.2 units at height 0.18 with a faint torn top edge, held by a red pushpin (#e2462c) at its top centre and a strip of masking tape at 88% opacity on one corner. Post: halftone 0.14, grain 0.045, vignette 0.3, lifted blacks.
Scene / Shots: the card and pin are present at frame 0. On the card, the number in League Gothic 2.4 units tall, ink #1f1d1a, left of centre; to its right a small Playfair italic caption [CAPTION: of all bananas sold], 0.45 units. Frame at zoom 1.1, camera centred 0.5 units above the card centre.
Motion: on the spoken number the digits roll in like a slot machine (0.9 s, digits staggered over the first half), with a tick sound. On the word [WORD: one] a red marker underline draws under the caption in 0.35 s. The camera drifts +5% zoom and 0.1 units right over the shot. Nothing else moves.
Words on screen: only this one text animation at a time; the underline starts after the roll has settled.
Sound: odometer ticks, a marker squeak, soft room tone.
Checks: show me the frame at 0.3 s (card visible, digits not yet rolled) and at 3.0 s (number readable, underline complete) before rendering.
~~~

### P43 Rack focus to cork board

- Makes: a 6 s sequence, a rack-focus change of topic into a cork board with pins and red string
- Route: either (better: three.js)
- Settings: 1080x1920, 30 fps, 6 s, rack focus 0.42 s, DOF 0.7, board cork, light desk

~~~text
Make a 6 second vertical editorial collage sequence, 1080x1920, 30 fps, about [TOPIC: three countries that grow most of the world's cocoa], with invented place cards only (no real logos).
Look: theme editorial, paper #efe8d8, ink #1f1d1a, yellow #f5c518, red #e2462c. Warm desk key from the upper left, soft shadows, depth of field. Post: halftone 0.14, grain 0.045, vignette 0.3.
Scene / Shots: shot A (0 to 2.2 s): a torn newspaper clipping on plain paper with a Playfair headline [HEADLINE: Where cocoa grows]; a pencil lies diagonally in the foreground at height 3, out of focus (DOF 0.7). Rack-focus transition at 2.2 s, 0.42 s: A blurs out while zooming 5%, B starts blurred at 105% and sharpens. Shot B (2.2 to 6 s): a cork board with a hand-drawn outline map card (no names inside), three index cards with country names in EB Garamond, each held by a red pushpin; red string (#b3261e, slight sag) runs from each card to a pin on the map.
Motion: B's map card is present at its first frame. The three name cards drop in on their spoken names (0.42 s each, shadow tightens), each pin pops 0.1 s after its card, then its string draws from card to map in 0.4 s. Camera drifts 4.5% and eases 0.6 units towards the last card as it lands.
Words on screen: one text animation at a time; country names readable on a phone (at least 0.45 units tall).
Sound: film-camera snap on the rack focus, paper drops, a pin click for each pin.
Checks: show me the middle of the rack focus and the last frame before rendering; nothing cut by the edge, strings never cross a card.
~~~

### P44 Archive spotlight document

- Makes: a 5 s history shot, an old document under a spotlight on a wood desk with a wax-red highlight
- Route: either (better: Blender MCP for the lamp light, three.js for speed)
- Settings: 1080x1920, 30 fps, 5 s, theme archive, spot light, duotone photo, push-in 2.5 s

~~~text
Make a 5 second vertical editorial collage shot in the archive look, 1080x1920, 30 fps, for the line [LINE: in 1854 the first ledger recorded every shipment].
Look: theme archive: dark wood board #5e4027 with visible grain, paper #e9d7b1 and #d7bd8c, ink #2a1c10, wax red #b3322a, gold #c89b3c. A warm spotlight (#ffd29a, narrow cone, very soft edge) makes a pool of light in the middle; the frame edges fall to dark. Post: halftone 0.14, grain 0.045, vignette 0.3, blacks lifted to warm dark brown, never pure black.
Scene / Shots: in the pool, an aged ledger page card 6 x 7.5 units at height 0.1 with ruled lines and invented handwritten entries; above it, a duotone printed photo (dark #2a1c10, light #e9d7b1) of [PHOTO: a 19th century harbour warehouse], a public-domain Wikimedia Commons image with credits in assets/credits.csv, with a white sticker border, held by a gold paperclip. A dark plaque tag with a gold keyline reads the year in EB Garamond.
Motion: all present at frame 0 except the plaque and highlight. The camera pushes in slowly from zoom 1.0 to 1.12 over 2.5 s with strong ease in and out, tilted 0.25 rad to show the paperclip's depth. On the spoken year the plaque pops in (0.38 s); on [WORD: every] a wax-red marker swipe highlights one ledger line from left to right in 0.4 s.
Words on screen: one animation at a time; the year at least 0.6 units tall.
Sound: a soft pop, a marker swipe, vinyl crackle under a music-box bed.
Checks: show me the first and last frame before rendering; the photo and ledger stay lit and readable.
~~~

