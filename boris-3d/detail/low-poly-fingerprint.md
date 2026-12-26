# Low-poly shorts — fingerprint detail

Exact values behind `styles/low-poly-shorts.md`. Open when building a renderer, lighting a set, or checking a hex/FOV number against the main style sheet.

| Property | Value |
|---|---|
| Palette, Bright | sky `#659dda`, horizon haze `#dcebf9`, grass `#808851`, caption yellow `#f0f000`, fact yellow `#ffd21a`, hazard `#f2c200`, void teal `#34808d`, void purple `#4e0170`, void red `#440201`, radio green `#3cff3c`, skin `#e0ac8a`, brand accent `#f0c000` |
| Palette, Moody | room black `#070408`, fog `#06080f`, navy `#0a192f`, felt `#0f5a2a` / `#024a1c`, dealer red `#ab3a27`, loss red `#e8231d`, chip blue `#536b9d`, gold `#c69c73`, lamp `#ffcf86`, money green `#36e24a`, cream `#efe6d2` (use instead of white paper), ink `#101014` |
| Callout colours | gain `#36e24a`, loss `#e8231d`, fact `#ffd21a`, also blue `#3aa0ff`, orange `#ff8a1c`, pink `#ff4fa3`, cyan `#3ff0ff`; UI panel blue `#2186e8` |
| Camera | Vertical FOV 56 deg default Bright (about 22.6 mm on a 24 mm-tall sensor), 42 deg default Moody (31 mm); face close-up 72 deg Bright (16.5 mm, wide-angle face) / 42 deg Moody; insert 50 deg + 14 deg dutch; POV 68 deg; low 64 deg; FOV never above 84 deg. Subject fills 74% of frame height by default (face 74%, insert 62%, wide 45%, low 70%, top-down 60%) |
| Light, Bright | Hemisphere sky `#dcebf9` / ground `#8c8a62` at 2.1; one directional `#fff3e0` at 1.6 from (4, 9, 6) aimed at (0, 0.8, 0); NO shadows; outdoors ambient 2.1, interiors 1.5 |
| Light, Moody | Hemisphere `#2a3f66` / `#0a0a12` at 0.55; one warm spot `#ffc98a` at 40 to 80 (45 default), range 20 m, cone 42 to 46 deg, penumbra 0.65, decay 1.6, 3 m above and in front of the SUBJECT and following it shot by shot; blue rim fill directional `#4a6fb0` at 0.45 from (-5, 4, -3); visible lamps = emissive bulb + point light `#ffc070` 9, range 7 m, decay 1.8; neon pair `#ff2fb0` / `#2fe0ff` at 18 for club rooms |
| Shadows | Bright: none. Moody: soft shadows, 1024 map, blur radius 4, bias -0.0006, normal bias 0.03 |
| Fog | Bright exteriors: linear haze `#c9dcef` from 30 m to about 260 m. Moody interiors: exponential `#06080f`, density 0.05, background the same colour |
| Bloom | Half-res bright pass, threshold 0.88 Bright / 0.82 Moody (soft knee +0.25), 4 separable blur passes, added at 0.18 Bright / 0.40 Moody. Soft shoulder above 0.85 luminance |

## Cast and stage details

- Outfit colours: dark suits `#1d2230`, dealer vest `#ab3a27`, scrubs `#4fa3a5`, lab coat `#e6e6df` (not pure white), police `#1f3466`.
- Primitives fallback (no pack available): 1.75 m person = feet boxes 0.10 x 0.08 x 0.26, legs 0.86 m (two boxes 0.15 x 0.43, knee break), hips 0.34 x 0.20, torso 0.38 x 0.55 x 0.22, arms 0.09 x 0.62 in two segments, head box 0.22 x 0.26 x 0.24 with the face plane, hair a slightly larger box cap. Pivot each limb at its joint and drive it with your own keyed angles; walks then need foot-plant logic (see Motion law).

- Sets: casino (rows of upright slot cabinets, green felt tables, chips), office (desks, monitors, water cooler), street (sidewalk, road tiles, storefronts, parked cars), hospital (beds, curtains, drip stand, monitors), lab (benches, screens, glassware), plus bedroom, living room, kitchen, diner, classroom, courtroom, park, farm, desert, stadium. Build them from a CC0 furniture / city pack (Kenney, Quaternius) and CC0 textures (Poly Haven, ambientCG: felt, carpet, wood floor, concrete, asphalt, tiles, marble, brick, grass).

## Game-UI panels

- Panels: 640 x 340 px, blue `#2186e8` bevelled frame with a 6 px dark inner line, title 92 px, sub 34 px. LIVE scoreboard: red `#e8231d` tag 120 px wide, Inter 800 at 36 to 40 px.
