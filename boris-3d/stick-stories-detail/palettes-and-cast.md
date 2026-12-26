# Stick stories — Palettes, fingerprint table and cast detail

Full colour, camera and proportion tables for S09. Open when picking colours or building a figure or face.

## Fingerprint

| Property | Value |
|---|---|
| Aspect | 16:9 frame with a 2.0:1 picture (black bars 60 px top and bottom at 1080); "scope" stretches 2.33:1 (bars 128 px, eased in over 4 frames, out over 5); 9:16 = no bars, faces and text kept in the centre 60 % column |
| Master resolution | 1920x1080 (picture 1920x960) or 1080x1920 |
| Frame rate | Animated on 1s at a 24 fps clock (all frame counts in this chapter are 24 fps frames, F = 1/24 s); delivered at 30 fps by sampling the 24 fps pose clock |
| Body | Flat black #0b080e, no outline; far-side limbs #2f2333 |
| Face features | Cream #fdefdb, no outline; tears #add9fb; tired under-eye arcs #68657f |
| Signature tops | Hero hoodie #2c64c9 (never changes); second hero #dd4336; teal accent #26c8be; scrubs #4fa6a0; shirt #e6e5ee; uniform #2f4f86 |
| Extras | Faceless silhouettes: day #2a263c, warm #332430, grey memory #6d6a74, night #1d1a2a |
| Rim light colours (one per place + mood) | warm #f8ba74, sunset #f5a85f, amber #e1995b, peach #e09a85, evening #de977c, salmon #dfa093, night #8dc6f2, cool #97cbf8, white #dfe6f5, grey #c9c6cf, pink #f0a0b8, green #9fe0b0 |
| UI palette | cream #fbefdd, cream2 #f4e2c3, amber #fad586, gold #d7a14d, gold line #d2a052, red #d83c34, mint #b4e3c4, steel #bfc7e1, ink #2f366b, paper #f7f2e7, label outline #4a2f2f, chosen fill #f7ac4f with text #391707 |
| Pill themes (border / text / fill) | fact #d2a052 / #f4e2c3 / rgba(28,21,21,.9); danger #c64746 / #f0ceca; success #66d48c / #d0f0dc; gadget #798ed5 / #d8dae9; predict #915877 / #dfd5df; neutral #eadfcd; navy fill rgba(51,57,81,.94) |
| Line weights | Bodies and props: no black outlines; clothes get a darker outline 0.022 head diameters (about 2 px in a medium shot); edges of props are darker tints of their own colour |
| Fonts | Open Sans ExtraBold (800) caps for every label, pill, counter and title; JetBrains Mono for terminals and CCTV; Kalam for handwriting (all open licence; any similar open-licence font) |
| Camera | Perspective "long lens" looking down -z at layered cards; vertical FOV over the picture by framing: ecu 52 deg, cu 46, mcu 38, ms 31, mls 26, ls 24, ws 22 (full-frame equivalents 25, 28, 35, 43, 52, 56, 62 mm); camera at the subject's head height, distance = picture height / 2 / tan(FOV/2); roll always 0 |
| Light | No 3D lighting: colour is painted. Each place has one key direction (default up-right, vector [0.35, 0.94]) that sets the rim offset and the clothes shade side; practicals (lamps, monitors, windows) are additive radial glows |
| Shadows | None indoors; soft dark ellipses under feet outdoors |
| Fog / depth | Depth of field instead of fog: background blur sigma at 1080 about 1 px in wides, 3 to 5 px in mediums, about 11 px behind close-ups; foreground cards 7 to 10 px |
| Post (Story / Clean) | bloom 0.18 at threshold 0.90 / 0.10 at 0.92; DOF amount 1.0 / 0.5; vignette 0.36 / 0.18 (multiply by 1 - v * (d/960)^1.6, d = px from centre at 1920 wide: 0.64 at the side edges, about 0.55 in the corners); grain 0.035 / 0 (mono, per pixel, new every frame, sd about 2.5/255); sharpen 0.05; chroma fringe 0 |
| Banned post | Lens flares, chromatic aberration, RGB glitch, VHS lines, motion blur, camera shake, Dutch angles |
| Shot length | About 25 pictures a minute (23 to 28); median 1.7 to 2.1 s, mean 2.2 to 2.6 s; 10 % under 1 s; nothing over about 5 s unless the camera travels or a graphic keeps building |
| Cuts | 93 % hard cuts; dissolve 12 frames for time or place jumps (3 to 6 a video); quick 4 frames for rapid inserts; flash for an impact or realisation; whiteout for a reset; black 16 frames for an act break and into the end card. No whips, no zoom transitions |

## Cast

**Figure build (unit D = head diameter; adult D = 0.318 m, adult height 5.35 D = 1.70 m).**

| Part | Adult (D) | Kid (D x 0.96) | Small, about 5 yrs (D x 0.94) |
|---|---|---|---|
| Head | perfect circle, 1.0 | 1.0 | 1.0 |
| Neck | 0.22 | 0.18 | 0.14 |
| Torso length | 1.72 | 1.23 | 1.12 |
| Torso width front / side | 0.52 / 0.30 | 0.44 / 0.27 | 0.40 / 0.26 |
| Thigh / shin / ankle | 0.85 / 1.46 / 0.10 | 0.67 / 1.00 / 0.08 | 0.50 / 0.72 / 0.06 |
| Upper arm / forearm | 0.92 / 0.87 | 0.70 / 0.66 | 0.56 / 0.52 |
| Limb thickness | 0.25 | 0.16 | 0.13 |
| Foot length / height | 0.58 / 0.20 | 0.42 / 0.16 | 0.36 / 0.14 |
| Sleeve width | 0.29 | 0.21 | 0.18 |

- Teen: the adult build at D x 0.9 (torso 1.67, neck 0.26). Elder: the adult body plus props (hat, glasses, moustache, coat).
- Derived heights (adult): hip pivot at 2.41 D (0.45 of the height), neck base 4.13 D, head centre 4.85 D. Seated: thighs level, shins vertical, feet flat; the seat height for that is about 0.456 m.
- Limbs are straight two-segment capsules hinged at elbow and knee; arms and forearms always at one clean angle; hands in wides and mediums are a black nub 1.08 x limb thickness, drawn over what they grip. Hand inserts (close-ups of hands) use a separate five-finger glove shape (#120d12 fill, #2e2432 inner lines, rim #e1b78d) framed so the hand fills 55 to 60 % of the picture.
- **Close-ups draw the head 1.3x** and sink it into the collar. Framings are measured on the drawn head (see Motion law).
- **Rim light**: a one-colour copy of the whole silhouette (body, clothes, hair, held prop) drawn directly behind the figure, shifted 0.06 D toward the key light, crisp, no blur. The place sets the colour; never change it without a visible light that motivates it.
- **Clothes**: flat fill + a shade tone (fill darkened about 25 %) on the side away from the light + the 0.022 D darker outline; long garments get 2 to 3 fold stripes. Identity rule: one saturated signature colour on the top plus at most 1 to 2 accessories (round glasses, a hair clip, a scarf, a cap). Same look in every shot.
- **Face** (front view, D units from head centre, +y up): eyes at x +-0.16, y -0.05; brows 0.18 above the eyes; mouth at y -0.30. In 3/4 view the features slide across the disc as decals on a sphere (x = 0.5 sin(yaw + phi)), the far eye narrows. Parts swap independently:
  - eyes: half-lid (the default, a cream half-disc 0.10 wide), dot (0.07 disc), big, ring (cream ring 0.12 outer), happy arcs (^ ^), closed, squeeze (> <), bars (| |)
  - brows: flat, raised, sad (inner ends up 15 deg), angry (inner ends down 20 deg), worried
  - mouths: line (0.14 wide, 0.025 thick), short, smile, big smile, smirk, grin, o (0.06), O (0.10 x 0.16 tall), frown, wavy, grimace
  - extras: tear drops and streams, two under-eye arcs (tired), sweat drop, glint, hearts
- Core expressions: neutral (half-lid + flat line, the default), bored, smile, happy (^ ^ + smile), laugh (^ ^ + O), smug, surprised (dot + small o), shock (ring eyes + tall O), scared (ring + worried brows + wavy), worried, nervous (+ sweat), sad (sad brows + frown), cry (grimace + tear stream), angry, determined, thinking (eyes up-side, one brow raised), tired (raised brows + under-eye arcs: only for real exhaustion, about 5 times in 30 minutes).
- Mouths move only on in-story dialogue lines; the narrated "you" keeps a closed mouth and acts with the face.
- How many: 4 to 7 named characters for an 8-minute story (each with one trait and one prop), 2 to 4 for a short; background people are faceless silhouettes, up to about 20 animated, dense frozen rows behind.
- Never: photos of real people, real faces, outlines on the black body, a second signature colour, a tired face as anyone's default, a lip-synced narrator.
