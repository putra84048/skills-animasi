# Pictures (Higgsfield MCP)

The style needs a lot of pictures but few kinds. Plan the list before generating, reuse pictures across shots (a new crop, zoom, flip or grade is a new shot), and quote the total first.

## Budget (Higgsfield, quoted 23 Nov 2026 with `estimate_image_cost`)
- Cut-out (person or prop), GPT Image 2.6, `quality: medium`, `resolution: 1k`, `background: transparent`, `aspect_ratio: 2:3`: **1 credit**.
- Set or full scene, GPT Image 2.6, `quality: high`, `resolution: 2k`, `aspect_ratio: 9:16`: **2 credits**.
- A 90 s Short ≈ 25-35 pictures ≈ 30-50 credits, plus ≈ 20-30 motion stills (poses, second drawings, props, sprites) at 1 credit each; a 2:30 Short ≈ 40-60 pictures. Re-quote before every batch; prices change.

## Kinds
1. **Set** (empty place, no people): 9:16, the floor or ground in the lower half so people can stand on it, the eye line about 40 % down. "No people, no text."
2. **Person cut-out**: one person, full body or knees-up, transparent background. The face must be front-on or three-quarter, **eyes open, neutral face, mouth closed** (the drawn eyes and mouth do the acting; a strong real expression fights them). Head at least 1/7 of the picture height.
3. **Prop cut-out**: one object, transparent background (sacks of coins, a briefcase, a car).
4. **Full scene**: when people interact physically (a crowd, two men in a car, a boat full of soldiers), make the whole scene as one 9:16 picture with the faces visible and not tiny.
5. **Map / document / object close-up**: aged paper, pins, a tally on a chalkboard. Never let the model write words: ask for "blank paper" and lay any words on in the edit.

## Same character, many poses
Make the character's **portrait first** (knees-up, front, neutral, transparent). Then pass that job's id as an `image_references` media to every pose: "the same man as the reference image, same face, same clothes, now <pose>". Keep every pose's prompt starting with the same character line.

## The look paragraph
Every prompt ends with the look paragraph from `look.md` (one paragraph for the whole channel, so all pictures match). Change the look only there.

## Prompt shapes
- Set: `Empty <place>, <year/era>, <time of day>. Wide vertical shot at eye level, the ground in the lower half, nobody in it. No people, no text, no signs. <LOOK>`
- Person: `<who: age, build, hair, period clothes>, <pose: standing / pointing / running / sitting, facing camera or three-quarter>, full body, eyes open, neutral face, mouth closed, isolated on a transparent background, no ground shadow. <LOOK>`
- Pose from reference: `The same <who> as the reference image (same face, same clothes), now <pose>. Full body, eyes open, neutral face, mouth closed, isolated on a transparent background. <LOOK>`
- Full scene: `<what happens>, <where/when>, <camera angle>. Faces visible and turned towards the camera, eyes open, neutral faces. No text. <LOOK>`

## After each batch
Download every result into `media/img/<key>.png` (the key the plan uses). Run `node tools/make.mjs projects/<name> --sheet`; `out/FACES.md` lists how many faces each picture has. A person cut-out with 0 faces gets a re-roll or a hand-placed face (see `plan-format.md`), or `"eyes": "none"` if the face is turned away on purpose.

## Safety filter (learned 23 Nov 2026)
GPT Image can flag a harmless period set: a physician's study with "a skull" was refused. It was not charged, but it costs a round trip. Leave out skulls, corpses, blood and weapons pointed at people from set prompts. Put anything grim in the edit (grade, eyes, the voice).

## Pictures for motion (no AI video)
Voggle uses no image-to-video: every movement is 2D on stills (`motion.md`). Spend those credits on stills that let the engine act, at 1 credit each:
- **2–4 poses per main character** from the portrait's job id (`image_references`): pointing, shrugging, thinking, arms up, kneeling, a fist down. Tag each in `motion.cast` with the words that call for it. Pose swaps on words are the biggest part of the look (11–17 a minute).
- **A second drawing** of anyone who dances, plays or works: the same pose with the other leg up, the drumstick raised, the bow at the other end (`motion.loops`).
- **Hands and props** that the story handles: a pointing hand in the right sleeve, a pen hand for writing, a coin, a shoe, a cross, a plank, a decree with a seal and no writing.
- **Sprites:** one dust puff (used on every impact and drop), plus what the story throws (coins, hats, feathers, paper).
- **One foreground cut-out:** the back of a head and shoulder in period clothes, for parallax.
- Full scenes (crowds, a band, people collapsing) stay stills; the engine sways them and pulses the legs.

The Dancing Plague test used 27 such stills (27 credits): 17 poses and drawings, 10 props and sprites.
