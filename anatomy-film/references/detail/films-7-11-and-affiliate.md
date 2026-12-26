# Detail: Film 7, film 8, first affiliate film, films 9–11 — wajan teflon, ban tubeless, Corkcicle Canteen, kerupuk mekar, setrika, gelas retak (Oct 2026)

Here "the user"/"the founder" is the original kitabedah.id author (October 2026), not the current operator; `ProjectIG/...` paths, `opus_review.py`, `render-lock.sh` and the server named below are not in this pack. Where this film-by-film record conflicts with `../lessons.md` (for example camera cuts vs. blurry glides, pause-word counting, tempo), `../lessons.md` governs. Open this file when working on the same object or mechanism, or checking the exact parameter tried on a cut.

## Lessons from the seventh film (wajan teflon, Oct 2026)
"Kok telur nggak nempel di teflon?": a two-burner stove with an aluminium wajan and a non-stick pan, a fried egg in
each, and two micro samples (bare and coated metal) under their own camera. The user's v1 note was about one detail
(the eggs drawn over the pans), and the 4x review then found a dozen more of the same kind.

| Problem | Fix |
|---|---|
| Both eggs and the wajan's oil were painted over the near wall and rim | Paint an open vessel's body first, then everything inside it clipped to the mouth (the rim's inner edge projected): the near wall then hides what is behind it. Far ear before the body, near ear after |
| The pan's inside was drawn for the far half only, so its red outside showed through inside at both sides | Draw every strip of an inner surface whose face looks at the camera: on a flared wall that is the far half plus about 26 deg round each side |
| Banded tones stair-stepped round the spun wajan and the coated pan | A gradient across the wajan's mouth; a continuous satin colour per strip (by its facing to the light) for the pan, each strip with a hairline of its own colour |
| The support ring's base fill painted the whole burner well white | The kit's `ringBand` fills its convex hull: pass `hole` (the inner top edge) and set `fill-rule: evenodd` |
| White slivers under the pan and in the support fingers' hooked ends | Hull-filled lathes and prisms: a material base fill in the part's own dark tone; prisms with hooked profiles filled with their visible faces and outlined on their true silhouette |
| The pan floated 2.7 mm above the fingers | Compute the resting height: the most the finger tops rise above the pan's underside, over the radii they share |
| Spatulas cut into the curved insides, the scratch spatula ran through the yolk, and two spatulas sat in one pan | Poses as data with a numeric check in the build: clearance to the inside and rim along the whole drag, over the egg wherever it is inside the white, and every point below the rim visible through the mouth (or it would be painted over the near wall). The wooden one leaves for the scratch |
| The scratch scene: a blade at floor height over the egg | The steel blade comes down into the free floor behind the slid egg (a pose search) and scrapes sideways along its own edge; its trailing corner cuts the bright line |
| The scratch line stayed a hairline in the push-in | The kit's `.iso-svg path { vector-effect: non-scaling-stroke }` outranks a one-class rule: `.tf-svg .tf-scratch { vector-effect: none }`, 0.7 mm wide, a little irregular; push in on it, then cut to the micro groove |
| An egg's side projected as a ruler-straight edge | A finer wobble in the outline, and seeds scored by their longest straight run on screen |
| The tear read as a zigzag icon and a stair-stepped strip | A crumpled lip riding up onto the blade (drawn after the spatula) and a ragged split in front of it showing the oiled pan, with white bits stuck in it; the spatula stays in the tear until the cut back, so the lip never floats |
| Honest magnification for the coated sample | Draw it at 2 um a unit (blasted Ra about 5 um, about 50 um of coating): its scale bar reads 20 um and its title magnification halves (450x); the bare sample stays at 1 um (1,300x) |
| Research rewrote three lines | "lubang" -> "lembah"; egg sticks because its proteins bond to the metal, not only by catching in the valleys; PTFE softens and fuses (sinters) at about 400 C, it never melts ("lumer" -> "melunak dan menyatu"); one scratch does not bare the metal ("kalau goresannya dalam") |
| The transcriber dropped the hook's "srrrt" | `pauses.sound: "srrrt"` in script.json |
| Brand on the product | The kitabedah lockup printed on the pan's outer wall, wrapped round the cone in 4 mm strips each mapped through its tangent plane (overlapping 0.25 mm so no seam shows), inked a step darker for the shaded wall, no tagline |
| The loop seam jumped: the end zoomed in, the start wider, the spatula elsewhere | The last keys equal the first: the same camera box, the spatula parked, the tear gone |
| agy asked for a "the flakes can be eaten" warning badge | Rejected: a health scare the sources do not support (flakes pass through inert), and no badges |

| Cut | agy's main complaint | What changed for the next cut |
|---|---|---|
| v1 (47.8 s, 8/10, hook 8, "just right", "350K-800K") | Molecule card contrast; the loop line repeated "di wajan biasa"; a bigger 400 C moment; trim the twist's pan | v2: the user's detail note and the 4x fixes above, the research script (new take), honest scales, loop line "kayak pas..." |
| v2 (45.1 s, 9/10, hook 9, uniform, "just right", "250K-600K") | A flake-danger badge (rejected); a visible scratch before the zoom (it is there, at 1 fps it can be missed); more contrast between primer and PTFE; a warning SFX; an on-screen question | Delivered |

## Lessons from the eighth film (ban tubeless)
| Problem | Fix |
|---|---|
| Round rubber drawn with the kit's tone bands looked stepped; tyres need a deforming (flat) shape every frame | A small mesh renderer (`tubeless/mesh.mjs`): a profile turned round the axle as quads, back faces culled, depth-sorted, satin-shaded in 20 levels plus a specular, neighbouring same-colour quads merged with a hairline of their colour, the silhouette from visible/hidden neighbours. The flat tyre is the same mesh with each section point deformed |
| A tyre drawn after the rim painted its bead (inside the rim) over the rim's inside, seen through the wheel | Never draw the bead segment; split the tyre into far and near halves so the rim and spokes paint between them |
| An ellipse section cut at the rim width made a mushroom tyre; the first rim profile had its flange on the wrong side | Build the section from the bead seat up: flange inner face, lip, then a cubic lower sidewall meeting the lip at about 45 deg, a half circle crown |
| A 2.8 mm nail is a speck in a whole-wheel shot | Draw it 1.6x on the road (true size in the micro view), a yellow ring and a PAKU tag while it is the subject |
| The oblique 3D cut face read as a black blob (the cavity is most of a tyre's section) | A flat section card (the token-film card layout): the tyre on its rim, liner and bead lit on cue, pressure arrows |
| Research found no leak rate or time to flat | No clock labels with times; the readout only shows direction, labelled "dipercepat" where time is compressed. Hedge advice the sources disagree on ("jangan buru-buru cabut", "biasanya masih sempat") |
| Arrows drawn in a layer under the tread were hidden by it; SVG markers lost heads behind the nail | Draw over-the-face annotations in a group that paints after the layers; draw arrowheads as triangles |

| Cut | agy | Change |
|---|---|---|
| v1 | 8/10, hook 8 | first render |
| v2 | 8/10, hook 8 | curiosity-gap headline; "terus keluar" flash cut to the flat wheel with air from nail, bead and nipples |
| v3 | delivered | squeeze arrows on "meluk rapat-rapat"; declined an OEM badge (user rejects badges) and a 3D bead zoom |

## Lessons from the first affiliate film (Corkcicle Canteen, keranjang kuning)
Built on the anatomy-reveal 3D kit (github.com/annnguyentt/anatomy-reveal-skill: convex parts, a free root, slide and hinge groups, `apart` explode, adaptive motion blur). Narration, captions and sound came from this pipeline. Project: `ProjectIG/corkcicle/NOTES.md`.

| Problem | Fix |
|---|---|
| The user: "are you sure it looks like that? i think the shape is a bit off" (a pyramid shoulder, a hidden neck, a straight body) | Measure the maker's transparent product PNGs row by row (canvas alpha, in the browser pane; Shopify lists them at `/products/<handle>.js`). The real Canteen narrows about 15% to the base, has a rounded shoulder, a 25 mm white neck and a 43 mm cap with a dark band. Screenshot impressions were wrong twice; the pixels were right |
| The wordmark came out mirrored | In the reveal kit +x is the viewer's left at yaw 0: decal `u` reads down the face, `v` points to the face centre. Check every text decal at 10x |
| Camera keys that omitted channels let focus and panY interpolate over 7 s with a whip ease | Write every camera key with every camera channel; each object channel gets its own hold keys |
| A tapered shell needs tilted thin plates (prisms along their normals) | Loft rings of the same facet directions; pull the plate sides in by t·tan(dihedral/2) and lift each tier by t·tan(angle to the tier below) |
| The explode opened all three walls within 0.1 s | Stagger the wall delays (0.1 / 0.42 / 0.74) and key `apart` in steps on the words ("satu lapis" opens the white wall, "tapi tiga" the steel ones) |
| A second object parked off-scene sideways showed up at the top of an orbit | Park it 2 m straight down: it leaves the frame downward from every camera angle |
| agy: hook 4/10 for a CAD burst opening | A contrast from frame 0: the familiar plain plastic bottle sweating in its puddle beside the dry product, with the whip on "Botol ini?". It pays off again on "meja tetap kering" |
| agy asked for foley that was already there | Measure each hit against the voice above 300 Hz in its 0.25 s window; v1's drips and click were 11-17 dB under. Aim for -8 to +3 dB |
| Heat transfer had no picture for 6 s | Wavy arrows in object space, projected every frame onto an SVG overlay: they reach the wall, push into the vacuum gap, bounce with sparks; a "ruang hampa" tag in the gap |

| Cut | agy | Change |
|---|---|---|
| v1 (34.3 s) | 6/10, hook 4, "slightly slow", "3K-15K" | v2: the contrast hook, heat arrows and louder foley. Kept the 1.0x pace (the user's rule) and the "kopi panas 12 jam" selling point |

## Lessons from the ninth film (kerupuk mekar)
A kerupuk thrown into a wajan of hot oil, then the micro view: starch softening and water boiling to steam, plus a
drying-yard twist. Project: `ProjectIG/kerupuk/NOTES.md`.

| Problem | Fix |
|---|---|
| agy's hook score stayed at 3-5/10 while the opening framed the whole wajan with a small kerupuk at its edge (a "cartoon wok", nothing happening) | Open close on the subject itself (a third of the frame), already falling, against the most attractive backdrop: the near rim, so the golden oil sits behind it. Track it down with two view keys (`ease: "in"`, like its fall), hit on the impact word, pull out to the pot, then push in for the transformation. End on the same close box so the loop is seamless |
| The first close shot sat over the neighbouring burner: a black grate filled the frame | Pick the impact point by projecting candidate rim points and taking the one lowest on screen (the rim nearest the camera) |
| A tumbling disc spent most of the fall edge-on (a sliver) | Keep the fall to a gentle wobble (0.75 rad); spin it hard only after the bounce |
| The puff read as "2D vector scaling", and a white disc in oil looked like a fried egg white | Curl it as it puffs (a saddle plus five ruffles at the rim) and shade the top facet by facet (10 rings x 72, 24 levels, merged per level). Six rings and 12 levels showed a tone staircase |
| agy kept asking for "ASMR crunch layering" on "kriuk" | A `crunch` kind in `mix.py`: a broadband crack over a woody knock and a 62 Hz thump, then 80 micro-fractures thinning over 0.3 s, plus grit. Use it with `impact` for the sub drop and a smaller second crunch 0.3 s later |
| Research: the real puff takes 10-20 s | The hook's puff is labelled "dipercepat"; the user's "slow motion" climax could not honestly be slow motion |
| A shared render lock appeared (`~/.claude/render-lock.sh`, two slots across all chats) | Wrap every heavy render: `render-lock.sh run "<chat>" "<what>" -- node record.mjs ...` |

| Cut | agy | Change |
|---|---|---|
| v1 | 6/10, hook 5 | first render |
| v2 | 6/10, hook 5 | the throw off the rim ("TAK!"); loop line "Padahal tadinya..." |
| v3 | 5/10, hook 3 | bantat close-up; a harder hit on "mekar" |
| v4 | 5/10, hook 4, "5K-25K" | delivered: the close opening, the curled puff, the crunch. Kept "Kok bisa? Kita bedah" and the twist question that agy calls filler (house style, and the user asked for the twist) |

## Lessons from the tenth film (setrika)
A classic chrome-and-black dry iron cut open to its bimetal thermostat. Project: `ProjectIG/setrika/NOTES.md`.

| Problem | Fix |
|---|---|
| The first model (white shell, blue tube handle) read as a generic iron | Measure the real product's side view in the browser pane: the maker's PNG, canvas pixels column by column, scaled by the soleplate's length. The rebuild got the chrome cover, gold trim, black handle loop with the opening, big dial and red lamp right, and it reads as the iron Indonesian homes have |
| A handle loop with rounded rims | A side profile (x, z, fillet radius per vertex) resampled by arc length. One quad mesh runs along it by rows round the rim, plus the flat face as one path; two halves (y <= 0, y >= 0) so the near half lifts away with the cut |
| `k.extrude(ring, z, height)` drew the trim 37 mm tall | Its third argument is a height, not a top z |
| The pin went through the closed blade by 0.2 mm | The drawing took the strip's height at its last point, not under the pin. The figure and the timeline must use one formula for every threshold |
| The contact opening (1.5 mm) was too subtle for laymen | Chunkier contacts; a moving dashed current along the blades that stops dead when they part; a spark at the opening; a yellow "JARAK" marker for the dial's change |
| agy: the 2D card "looks like a slide" | No panel: lay the strips on the film's own surface (the ironing board's pattern) with a soft shadow |
| agy: the twist line ("Setrika nggak pernah tahu suhu") played over a pull-out | Keep the camera on the mechanism through the twist and punch in on its key word; cut back to the hook's shot only on the loop line |
| A static first frame | Open tight on the one glowing thing (the red lamp in black plastic), push in to the "tek", then pull out to reveal the product. End on a wider version of the same box, pushing in, so the loop continues the motion |
| Hysteresis was invisible | The readout's spark trace from the first heat-up on (the sawtooth), with the snap points as guides; idle before and after the cut back |
| The kit's lights-out overlay dims everything, including a lamp that should glow | Do not use `dark` for "the lamp glows in the dark"; frame the lamp tight instead |
| agy scored the same film 8/10 (v1), then 6/10 (v2), repeating requests v2 had already met | Judge by the frames; treat a single score as noise |

## Lessons from the eleventh film (gelas retak)
A drinking glass on the galon film's dispenser cracked by hot water, with a 14x slice of its wall. Project:
`ProjectIG/gelas/NOTES.md`.

| Problem | Fix |
|---|---|
| A kitchen scene with a kettle needed a hand to pour | Reuse an earlier film's figure that pours by itself: the galon film's dispenser and its hot tap (the project copied without its outputs) |
| An invisible stress (the inside pushes, the outside pulls) | A second camera 14x on a slice of the wall seen from above: temperature bands from red inside to pale outside, a dashed ghost for how far the hot layer wants to grow, push arrows in, pull arrows out, a meter of the outside's pull rising to its dashed limit. The crack starts where the model's pull crosses that limit, on the spoken "krek" |
| Strokes too thin in the 14x camera's group (`vector-effect: none`) | Stroke widths in SVG units, scaled for the zoom |
| Six dashed ghost bands were noise; a scratch drawn as a chevron read as an arrow | One inner overshoot ghost plus dashed outer end lines; the scratch as a nick and a scuff |
| The readout jumped to 62 C the instant the water touched | A contact temperature from the two effusivities (about 60 C at first touch, rising to the water's 90 C over about a second) and the wall by erfc: the inside-outside difference reaches about 50 C at the crack, inside the research's 40-55 C range |
| The first script overclaimed ("kenapa gelas tahan panas aman?") | Re-recorded as "nggak gampang retak", with the glass named (borosilikat); the caption hedges: not always, not crack-proof, not every "tahan panas" glass is borosilicate |
| agy v1: the slow pull-out on "Kok bisa? Kita bedah" (3-5 s) was dead air | Pull out fast to show the glass did not fall, then dive the camera into the crack on "Kita bedah" (the box interpolated linearly, so the zoom accelerates) and cut to the slice on a flash |
| agy v1: "beda suhu" was confusing | Say which difference: "°C beda dalam–luar". Beside a longer clock label the unit wrapped onto the meter: 14 px, `nowrap` and the clock's letter-spacing .04em in the project's CSS; measure both boxes with `--eval` |
| The ghosts draw the growth about 400x larger than life | The chip says "gerak lambat · dilebihkan" from the first ghost on |
| agy v1: the climax crack sound was thin | A `glasscrack` maker in mix.py. Alone it sounded dull (3/10); layered at 0.45 under crunch, clink and impact it scored 9/10 as a glass crack. A/B sound effects with agy in short files before a render, and expect its single scores to swing (the same file got 8 and 3) |
| agy wanted a brand ("Pyrex") to anchor "borosilikat" | Not all Pyrex is borosilicate. The titles carry the everyday word instead: "Gelas biasa vs *tahan panas*", then "Kaca tahan panas: *borosilikat*" |
| agy's separate critiques swung (v1 8/10, v2 7/10) while repeating notes v2 had already met | Compare cuts side by side with `scripts/compare.py --project DIR A.mp4 B.mp4`: both files in one agy call, a forced choice plus scores per part, run in both orders at once. v3 beat v1 9-7 both ways, v4 beat v3 9-8 and 9-7, and both orders named the same remaining issue each time, which made it worth fixing |
| The practical tip at the end had no picture, and the camera went back to the cracked glass, which then had to reset to whole for the loop | Run the model with the tip applied: the same slice with the glass starting at 45 C (rinsed warm), so every difference scales by (90-45)/(90-28) and the meter stops at 70 % of the crack line. Never return to a broken state that must reset for the loop; cut to the opening frame on the loop line instead |
| critique.py with `--before` scored the same v4 file 6/10; without it, 9/10 | `--before` asks whether each earlier top change landed, and a note declined on purpose ("Kita bedah", the readout, a brand name) comes back as unmet every time and drags the score down (gelas v1 8, v2 7, v4 6, all with `--before`). Score a cut without `--before`, and pick between cuts with compare.py |
| The side-by-side shot ran to both screen edges, the right slice under TikTok's profile avatar | Pad that box (0.1, not 0.02); arrows and meters drawn outside the parts it measures need room too. Check the rail zone on a real frame (x > 470, y 480-860 of 540x960) |
