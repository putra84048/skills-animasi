# Fingerprint (full table)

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
| Light rig | directional key + directional fill + rim from behind + hemisphere; per-mood numbers in `route-a-threejs.md` step 5 |
| Shadows | soft PCF from the key only, 2048 map over 12 m (28 to 40 m outdoors) |
| Fog | exteriors only, linear #cfe8f6 from 40 to 160 m |
| Post, Cinema | DOF aperture 0.12 (amount 1), bloom 0.32 over threshold 0.82, vignette 0.28, grain 0.006, chroma fringe 0, sharpen 0.12, camera micro-drift 1 |
| Post, Clean | DOF amount 0.45, bloom 0.20 over 0.88, vignette 0.12, grain 0, fringe 0, sharpen 0.10, micro-drift 0.6 |
| Tone curve | linear light, soft shoulder `c / (1 + max(c - 0.8, 0) * 0.85)`, then sRGB; no filmic curve |
| Shot length | one shot per sentence, 2.5 to 5 s (travelling shots up to 10 s), a beat every 1.1 to 1.5 s, 10 to 13 shots in 40 s |
| Transitions | dissolve 6 frames (4 to 8; 11 for a slow change of place) on every sentence; match dissolve 7; zoom-through 9; whip 12 to 16 (same set only); flash 4; dip to black 16 (one time skip); hard cuts only in the five allowed cases |
