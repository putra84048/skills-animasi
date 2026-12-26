# Detail — Fingerprint & Cast (S07 3D cartoon shorts, three.js)

Open with `muse.read` when building cast, colours, line weights, camera framings, or any painted face. The exact numbers in this file are authoritative for building; the parent file (`styles/3d-cartoon-shorts-threejs.md`) summarises them.

### Fingerprint

| Property | Value |
|---|---|
| Aspect / master | 9:16 at 1080x1920 (primary), 16:9 at 1920x1080; 3D rendered at full size (outlines must stay crisp); drafts only at `--scale 0.5` |
| Frame rate | 30 fps on ones (the camera moves every frame); F = 1/30 s |
| Units | metres, floor y = 0, characters face +z |
| Ink | #2a1d17 warm brown-black, never pure black |
| Skin | pale #f8e2cc, light #f1d3b3, warm #e8bd93, tan #d29b6c, brown #a66d43, deep #6e4529, white-head palette #f4f3ef |
| Core colours | red #e2432f, orange #f08a2a, yellow #f6c945, green #5fae4a, teal #2f9c95, blue #3f6fd1, navy #1d2b4f, purple #7a4fc4, pink #ee7fa6 |
| Materials, lights | cream #f6ecd9, wood #a46a3c, dark wood #6e4325, steel #c9d0d8, gold #e9b44c, glass #bfe3f2, lamp glow #ffd28a, fire #ff8a2a, neon #ff3fa4 / #33c7ff; sky #7ec4ef, sea #1f8ccf, sand #efd19a, grass #79b64a |
| Colour rule | saturated, never neon on surfaces; 2 to 3 tones per object; one complementary accent per set; the hero in one strong colour that contrasts with the set; always 6-digit hex |
| Line weights | world: head and torso 0.017 m (3.5 % of the 0.49 m head), limbs 0.0045, small parts 0.0055, fine 0.0035, props 0.6 to 1 % of their size. Screen: characters 4 to 14 px at 1080 wide; props 2 to 4 px |
| Fonts | captions Inter ExtraBold 800 (or any similar open-licence heavy sans) |
| Camera | vertical FOV 40 deg default (about 50 mm on the 36 mm side of a portrait full-frame sensor); 34 deg for ECU/CU (59 mm); 60 deg for corridors, low arrivals, aerials (31 mm); 22 deg tele two-shot over a blurred foreground (93 mm). Tilt 6 deg above the subject (18 for extreme wides, 70 for aerials). Roll 0. Never shake |
| Framings (9:16) | head width / frame width, head centre from top: ECU 128 % / 44 %, CU 57 / 40, MCU 40 / 36, MS 27 / 32, MWS 19 / 33, WS 11 / 40, EWS 4 / 46, aerial 1.7 / 50 |
| Light rig | directional key + directional fill + rim from behind + hemisphere; per-mood numbers in `detail-routes-and-snippets.md`, Route A step 5 |
| Shadows | soft PCF from the key only, 2048 map over 12 m (28 to 40 m outdoors) |
| Fog | exteriors only, linear #cfe8f6 from 40 to 160 m |
| Post, Cinema | DOF aperture 0.12 (amount 1), bloom 0.32 over threshold 0.82, vignette 0.28, grain 0.006, chroma fringe 0, sharpen 0.12, camera micro-drift 1 |
| Post, Clean | DOF amount 0.45, bloom 0.20 over 0.88, vignette 0.12, grain 0, fringe 0, sharpen 0.10, micro-drift 0.6 |
| Tone curve | linear light, soft shoulder `c / (1 + max(c - 0.8, 0) * 0.85)`, then sRGB; no filmic curve |
| Shot length | one shot per sentence, 2.5 to 5 s (travelling shots up to 10 s), a beat every 1.1 to 1.5 s, 10 to 13 shots in 40 s |
| Transitions | dissolve 6 frames (4 to 8; 11 for a slow change of place) on every sentence; match dissolve 7; zoom-through 9; whip 12 to 16 (same set only); flash 4; dip to black 16 (one time skip); hard cuts only in the five allowed cases |

### Cast

**Body plan.** A sphere head sits directly on a bean torso (no neck: the head's bottom sinks into the shoulder dome), thin stick limbs, mitten hands, tiny rounded shoes. Law: head diameter 1 : torso 1.2 to 1.4 : leg 1.2 to 1.3 : limb thickness 0.05 to 0.07.

| Body | head r | torso h | hip r | waist r | chest r | arm r | leg | arm | height |
|---|---|---|---|---|---|---|---|---|---|
| regular | 0.245 | 0.60 | 0.168 | 0.158 | 0.148 | 0.0115 | 0.60 | 0.50 | 1.63 |
| slim | 0.236 | 0.64 | 0.138 | 0.128 | 0.128 | 0.0105 | 0.68 | 0.54 | 1.74 |
| round | 0.250 | 0.60 | 0.232 | 0.236 | 0.198 | 0.0130 | 0.50 | 0.48 | 1.54 |
| strong | 0.240 | 0.64 | 0.168 | 0.182 | 0.214 | 0.0145 | 0.62 | 0.56 | 1.69 |
| kid | 0.228 | 0.38 | 0.122 | 0.116 | 0.110 | 0.0098 | 0.34 | 0.34 | 1.13 |
| elder | 0.240 | 0.56 | 0.170 | 0.166 | 0.142 | 0.0110 | 0.54 | 0.48 | 1.53, stoop 0.12 |

Leg = floor to torso bottom; arm = shoulder to wrist; leg radius = arm radius x 1.08; height = leg + torso + 1.65 x head r + 0.03.

**Build (regular, metres).**
1. Torso: `LatheGeometry` bean from y 0.60 to 1.20 (56 segments): hip radius at about 20 % of its height, waist at 50 %, chest at 75 %, then a round shoulder dome. Pear when hip > chest, V when chest > hip. Clothes are painted flat on a canvas texture (collar, placket, pockets, tie); the trouser line sits at 30 % of the torso height.
2. Head: `SphereGeometry(0.245, 64, 48)` scaled (1, 0.97, 0.98), centre y = 0.60 + 0.60 + 0.68 x 0.245 + 0.03 = 1.40, top 1.63; its bottom (1.16) sinks 4 cm into the torso.
3. Shoulders at 84 % of the torso radius sideways, 75 to 80 % up the torso. Arms and legs: two-bone tubes (arm 0.25 + 0.25, leg 0.30 + 0.30), solved with simple 2-bone IK toward hand and foot targets; push any limb point inside the torso back to its surface.
4. Hands: palm radius rp = 0.025 x (head r / 0.245), a unit sphere scaled per grip: mitt (1, 1.18, 0.78) x rp, fist (0.96, 0.94, 0.9), open (1.16, 1.3, 0.58), point = fist + one finger capsule (r 0.34 rp, length 1.05 rp). Thumb capsule r 0.36 rp, length 0.5 rp. A held prop's grip point: 0.9 rp down the fingers, 0.55 rp in front of the palm.
5. Shoes: ellipsoid half-sizes 0.030 wide, 0.027 high, 0.056 long, centred 0.32 x length forward of the ankle, on a 0.012 m sole in the shoe colour darkened 40 %. Ankle height 0.045.
6. Hair: a shell at 1.03 R cut at a hairline (forehead 0.29 pi from the top, ears 0.5 pi, nape 0.58 pi), plus spheres for buns (0.3 R) or puffs (0.36 R). Hats are lathes at 1.0 to 1.1 R.
7. Materials: `MeshStandardMaterial`, skin roughness 0.78, clothes 0.82, hands 0.7, metalness 0.

**Identity and count.** Same body recipe for everyone; a character is told apart by top type and colour, a hair cap or hat and ONE accessory (round glasses, moustache, beard, scarf, backpack). 2 to 4 characters per short: the hero ("you", one strong colour, identical in every shot), 1 to 2 supporting roles named by job, optional extras with one calm face. Objects can be characters (a coin, a pill, a gate) with the same faces and stick limbs.

**The face system.** A face is a 512x512 transparent canvas texture holding only the features in ink #2a1d17, projected flat onto the front of the head along +z (1 texture px = head diameter / 512), so it turns with the head and wraps in three-quarter view; never a billboard. Layout (origin top left, head centre 256, 256): eye centres x 184 and 328, y 254; eye white ellipse rx 41, ry 45, fill #ffffff, 11 px ink ring; pupil r 28 with a white catch-light r 7 up-left; brows 70 px long, 10 px thick, round caps, at y 196; mouth centred at x 256, y 352. Pupils look: offset = look (-1 to 1) x (eye radius - pupil radius), 2 frames to get there, leading the head by 2 frames. Lids: a skin-coloured fill from the top of the white with an ink edge: 0 open, 0.45 sleepy, 0.5 half, 1 shut (the white vanishes, one closed curve with ends up is drawn just below the middle).

| Expression | Eyes (white rx x ry, centre y, pupil r) | Brows | Mouth |
|---|---|---|---|
| neutral | 41x45 at 254, pupil 28 | flat at 196 | soft line 60 px, 4 px upward curve |
| happy | 41x45, 28 | raised 6 px | open D 110 wide, 50 deep, fill #5a1e1e, tongue #e2727a |
| laugh | no whites: upturned arcs 46 px, 13 px line | raised 12 | open D 130x70, top teeth band 14 px white |
| smug | half-lid 41x21 at 278, flat lid line, 26 | one up 14 px | smirk 70 px rising to one side |
| bored (deadpan) | half-lid 43x29 at 300, 27 | flat, low at 214 | flat line 50 px |
| skeptical | one squinted 41x25, one 40x47, 26 | open eye's brow up 18 | flat line pushed to one side |
| shocked (rings) | 44x63 at 266, pupil 8 | high at 150, arched | O 40x55 |
| surprised | 44x63, pupil 20 | high at 160 | o 26x30 |
| angry | 41x34, 26 | 25 deg down to the nose, 12 px thick | trapezoid 100x40, tooth grid 5 x 2 |
| sad | 42x34 at 268, pupil 35 | 20 deg up to the nose | arc down 70 px |
| scared | 41x45, pupil 16 | inner ends up 15 deg | wobbly line 80 px, 3 waves |
| pain / effort | no whites: chevrons > < 40 px tall, 17 px line | up to the nose | gritted zigzag or tooth grid 100 px |
| asleep / dead | closed arcs / X eyes 50 px | relaxed / none | small o 18 px / wavy line |

Extras are separate small textures over the face: sweat drop #bfe3f2 30x42 px at the temple, blush ovals #ee7fa6 at 45 % alpha 60x26 under the eyes, 3 stress dashes that slide down 20 px when they end, tears, gloom lines at 50 % alpha.

**Face rules.** Swaps are instant: between different emotions show half-lid then shut (1 frame each), then the new face; shock faces (shocked, surprised, scared, terrified) skip that and pop at 85 % size for 1 frame. Each big swap tips the head about 6 deg of roll, alternating sides. Never lip-sync the narrator; only an on-screen character saying one short quoted line moves its mouth. A face carrying an expression is at least 8 % of the frame width (subtle ones 15 %). Faces without whites (laugh, pain, asleep, dead) cannot blink or look.

**Never:** breathing or idle sway; squash and stretch on heads or bodies (except a 2 to 3 frame +24 % torso stretch in a startle); morphing faces; real people; a copy of a known show's character; a deep-skin face carrying a beat in a dim room (light it well).
