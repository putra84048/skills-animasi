# Dancing Plague · picture list (23 Nov 2026)

**37 pictures = 49 credits** (quoted 23 Nov with `estimate_image_cost`: cut-out 1, set or scene 2). With a re-roll buffer of about 10, **ask for 60**. Nothing is generated before the PM's OK.

Settings:
- **Cut-out:** `gpt_image_2_6`, quality `medium`, `1k`, `background: transparent`, `2:3` (the lying dancer is `3:2`).
- **Set or scene:** `gpt_image_2_6`, quality `high`, `2k`, `9:16`.

Every prompt ends with the look paragraph from [references/look.md](../../references/look.md): **LOOK-S** for sets and scenes, **LOOK-C** for cut-outs.

**Order:**
- **Batch 1:** the 29 pictures with no reference (41 credits).
- **Batch 2:** the 8 poses, each passing its portrait's job id as `image_references` (8 credits).
- Save each file as `media/img/<key>.png`.

Uses = how many shots in [short.json](short.json) use the picture (55 shots).

## Characters (one line each, repeated at the start of every pose prompt)
- **TROFFEA:** a woman of about 35 from Strasbourg in 1518, plain brown wool dress with a laced bodice, white linen apron, white linen coif over brown hair, tired ordinary face.
- **DOCTOR A:** an old physician in 1518, long black scholar's robe, round red cap, short grey beard, thin and serious.
- **COUNCILLOR:** a plump Strasbourg city councillor in 1518, dark red robe with a fur collar, heavy gold chain, black beret, clean-shaven, self-important.

## Batch 1 · sets (8 × 2 = 16)
| Key | Prompt (then LOOK-S) | Uses |
|---|---|---|
| set_street | Empty cobbled street in Strasbourg, July 1518. Tall half-timbered houses, a heavy wooden front door on the left at street level, summer sun. Wide vertical shot at eye level, the street in the lower half, nobody in it. No people. | 15 |
| set_cathedral | Strasbourg Cathedral's red sandstone front and single tall spire, seen from the end of a narrow medieval street of half-timbered houses, summer 1518, low angle. Nobody in it. No people. | 2 |
| set_study | A physician's study in 1518. Dark wooden desk with open books, glass flasks, a skull and a candle, shelves of books behind it. Wide vertical shot at eye level, the floor in the lower third, nobody in it. No people. | 8 |
| set_council | Strasbourg council chamber in 1518. Dark wood panelling, a long table with a green cloth, tall leaded windows with sunlight. Wide vertical shot at eye level, the floor in the lower third, nobody in it. No people. | 5 |
| set_guildhall | An empty guild hall in 1518. Big wooden floorboards, heavy beams, carpenters' tools and leather hides on the walls, sunlight through high windows. Wide vertical shot, the floor filling the lower half, nobody in it. No people. | 3 |
| set_horsemarket | The horse market square in Strasbourg, 1518, with a new raw-wood stage built in the middle. Hay on the cobbles, a wooden fence, half-timbered houses behind. Wide vertical shot, the stage in the lower half, nobody in it. No people, no horses. | 11 |
| set_grainmarket | The grain market in Strasbourg, 1518. Stacked grain sacks and a new raw-wood stage in front of a stone hall. Wide vertical shot, the stage in the lower half, nobody in it. No people. | 1 |
| set_shrine | A small stone chapel of Saint Vitus in a grotto on a wooded hillside in Alsace, 1518, candles at the door, summer. Wide vertical shot at eye level, the path in the lower half, nobody in it. No people. | 3 |

## Batch 1 · full scenes (4 × 2 = 8)
| Key | Prompt (then LOOK-S) | Uses |
|---|---|---|
| scene_crowd | About a dozen ordinary townspeople of Strasbourg in 1518 dancing frantically in a cobbled street, arms up and skirts swinging, no music. Medium shot, the nearest six faces large and turned towards the camera, eyes open, neutral blank faces, mouths closed. | 3 |
| scene_collapse | Exhausted dancers on a raw-wood stage in a market square in blazing summer heat, 1518. Two lie collapsed on the boards, three still dance behind them. Faces visible and turned towards the camera, eyes open, neutral faces, mouths closed. | 1 |
| scene_chronicle | Close-up of an open 16th-century family chronicle on a wooden table, thick yellowed pages covered in faint, unreadable brown ink scribbles, a quill and an inkpot beside it, candlelight. No readable words. | 2 |
| scene_map | An aged parchment map of Alsace with the river Rhine. Two red pins joined by a red thread, one at Strasbourg and one in the hills to the north-west. Top-down view. No readable words or labels. | 1 |

## Batch 1 · portraits, people and props (17 × 1 = 17)
| Key | Prompt (then LOOK-C) | Uses |
|---|---|---|
| troffea_stand | TROFFEA, standing, facing the camera, arms by her sides, full body, eyes open, neutral face, mouth closed, isolated on a transparent background, no ground shadow. | 2 |
| doctor_a_stand | DOCTOR A, standing, three-quarter view, hands folded, full body, eyes open, neutral face, mouth closed, isolated on a transparent background, no ground shadow. | 3 |
| doctor_b_flask | A younger physician in 1518, black robe, black cap, dark beard, holding up a round glass flask of bright red liquid at shoulder height and looking at the camera, knees-up, eyes open, neutral face, mouth closed, isolated on a transparent background. | 2 |
| council_stand | COUNCILLOR, standing, facing the camera, hands on his belly, full body, eyes open, neutral face, mouth closed, isolated on a transparent background, no ground shadow. | 3 |
| carpenter | A carpenter in Strasbourg, 1518, leather apron, rolled sleeves, a hammer in one hand and a plank on his shoulder, facing the camera, full body, eyes open, neutral face, mouth closed, isolated on a transparent background. | 3 |
| tanner | A tanner in Strasbourg, 1518, stained leather apron, bare forearms, a rolled brown hide under one arm, facing the camera, full body, eyes open, neutral face, mouth closed, isolated on a transparent background. | 2 |
| drummer | A street musician in 1518, striped hose and a green tunic, playing a large tabor drum with a stick, facing the camera, full body, eyes open, neutral face, mouth closed, isolated on a transparent background. | 5 |
| fiddler | A street musician in 1518, red tunic and cap, playing a wooden fiddle under his chin, facing the camera, full body, eyes open, neutral face, mouth closed, isolated on a transparent background. | 4 |
| piper | A street musician in 1518, blue tunic, playing a long wooden shawm pipe, face visible, facing the camera, full body, eyes open, neutral face, isolated on a transparent background. | 3 |
| horner | A street musician in 1518, brown tunic, holding a curved brass horn ready at his lips, facing the camera, full body, eyes open, neutral face, isolated on a transparent background. | 4 |
| dancer_m | A young man in 1518 working clothes dancing wildly, arms out and one knee up, facing the camera, full body, eyes open, neutral face, mouth closed, isolated on a transparent background. | 4 |
| dancer_f | A young woman in 1518, green dress and white coif, dancing with her skirt lifted in one hand, facing the camera, full body, eyes open, neutral face, mouth closed, isolated on a transparent background. | 3 |
| dancer_old | An old bald man in 1518 with a walking stick, dancing stiffly, facing the camera, full body, eyes open, neutral face, mouth closed, isolated on a transparent background. | 4 |
| dancer_down (3:2) | A young man in 1518 working clothes lying collapsed on his back on the ground, arms out, head turned towards the camera, eyes open, neutral face, mouth closed, isolated on a transparent background. | 2 |
| priest_shoes | A Catholic priest in 1518, black cassock and white surplice, holding up a pair of red leather shoes in both hands towards the camera, knees-up, eyes open, neutral face, mouth closed, isolated on a transparent background. | 1 |
| devil | A small red medieval devil figure like a painted wooden church carving, horns, bat wings, pointed tail, standing, facing the camera, eyes open, mouth closed, isolated on a transparent background. | 1 |
| coins | A leather purse spilling silver coins, isolated on a transparent background. | 1 |

## Batch 2 · poses from a reference (8 × 1 = 8)
Prompt shape: `The same <CHARACTER LINE> as the reference image (same face, same clothes), now <pose>. Full body, eyes open, neutral face, mouth closed, isolated on a transparent background. LOOK-C`

| Key | Reference | Pose | Uses |
|---|---|---|---|
| troffea_dance_a | troffea_stand | dancing, both arms raised above her head, mid-twirl, skirt flaring | 6 |
| troffea_dance_b | troffea_stand | dancing, one knee lifted high, skirt held in one hand | 3 |
| troffea_tired | troffea_stand | still dancing but exhausted, hunched, arms hanging, coif slipping off, hair loose | 7 |
| troffea_shrine | troffea_stand | standing still, holding a small wooden cross in both hands at her chest, wearing red leather shoes | 3 |
| doctor_a_point | doctor_a_stand | lecturing with one finger raised, chin up | 2 |
| doctor_a_dance | doctor_a_stand | dancing awkwardly, robe flapping, arms out | 1 |
| council_point | council_stand | pointing hard to one side, giving an order | 3 |
| council_cross | council_stand | arms crossed, stern | 2 |

## Hero shots for the (b) test (image-to-video, only if the PM approves)
For the side-by-side test, the four shots where in-picture motion matters most. Each one is a full-frame picture, so a clip can replace it directly.
- **s09:** `scene_crowd`, people dancing.
- **s34:** `scene_collapse`, bodies dropping.
- **s32:** the band and dancers on the stage. This one needs a full-scene still first: +2 credits.
- **s02:** Troffea dancing in the street. Also needs a full-scene still: +2 credits.

**The eyes:** they are drawn on top of the clip. They follow the face only once per-frame face tracking exists, so the first test can run with `eyes: none` on the clip, or with a still face.
