# TUBUH detail

Palette, cast/sets/camera API, reference episode, sound lists, and landscape framing for TUBUH. Open with `muse.read` before building TUBUH cast, sets, or wide shots. Look, routing, captions, and pitfalls essentials are in `v115.md`.

## Palette

`TUB`: body wall `#F28B9B`, folds `#E2667C`, darkest `#B8475D`, lining `#FFC4CC`, plasma `#FFE3B8`, blood red `#E8404B` (also the active caption pill), cytoplasm `#FFB38A`, germ green `#6CCB4C` / purple `#8F5BD6`, gold `#FFC93C` (titles, highlights), sky `#8ED1E6`, skin `#F2B48C`, shirt `#2FB3A3`. Cast extras `TUBX`: guard blue `#8FD3F4`, navy `#2E4A8C`, oil `#FF9A2E`, courier `#FFD23F`, brain `#F7A1B5`, water `#7CCBF2`, milk white, wood, teeth, skin-flush steps (`TUBX.skinFlush`).

## Cast, sets, and camera

Kit (`src/styles/tubuh/kit.tsx`): `TUB`, `HEAD`, `TEXT`, `OUTLINE`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `pop` (0 → 1.14 → 1), `popIO(t, at, out)`, `squash(t, at, amt)` → `[sx, sy]`, `blink(t, seed)`, `breathe(t, seed)`; geometry `crescent` (shading band), `blobPath`, `moundPath`; faces `Mood` (happy/sad/shock/smug/jealous/sneaky/curious/cheer), `LID`, `Eye`, `Mouth`, `Brows`, `Arm`; base cast `BloodCell` (31-slot rim, `dots`, `tag`), `Germ` (green/purple, `mask`, `sack`), `KingGerm`, `Detective` (white cell, deerstalker, magnifier), `Person` (outside bust), `DayBubble`, `dotGrid`, `RING`; `Label` (white Baloo 800, ink outline + hard flat drop, `fill` for gold/blue/orange variants), `QMark`, `Sweat`, `seeded`; `Caption`. `<StyleFonts />` registers the families.

Props (`./props`): `Blobby` (generic cell character: `shape` circle|blob, `feet` stub|run|none, `wink`, `lidMin`, `mouthOpen`, `armLen`, slots `back`/`front`/`overFace`), `Guard` (security-guard cell, cap + badge + whistle + name tag, `mega` megaphone), `OilBlob` (sneaky oil blob with a FAKE flame hat), `Chili`, `Courier` (signal runner), `Casein` (round white helper), `Firefighter` (`nozzle`, `aim`), `BrainChar`, `Eater` (outside person at a table: posable `handR/handL` + held items `itemR/itemL`, `flush` 0–3 hard steps, `mouth` closed|chew|O|fire|smile|grin, `sweat`, `drip`, `flames`, `steam`), `Cobek`, `Tempe`, `Glass` (water|milk, fill), `Thermo` + `thermoY` (threshold `mark`), `FireIcon`, `NoSign`, `Shout` (jagged speech burst), `Stamp`, `FireCard`, `OilDrop`, `NerveDoor` (arched door, `open`, `rattle`), `AlarmBoard`, `PanicButton`, `Tooth` (optional face), `Snow`, `WaveSheet` (flat liquid sheet with a wave front), `Sparkle`.

Sets (in props): `TongueSet` (palate + ridges, teeth rows with a daylight slit, far papillae, ground dots, `hills` (`Hill[]`) at `TG.G`, slots `behind`/`children`/`over`, foreground bumps `fg`), `NerveSet` (axon lane + myelin sausages from the brain-room floor `NV.FLOOR`, hatch at `NV.NX`), `SkinSet` (sky over skin at `SK.TOP`, epidermis, sweat-gland ducts at `SK.PORES`, `ductPos(px, s)` climbs a duct, fat cells), `OutsideSet` (flat sky + table at `OUT.TABLE`, `front`).

Camera (in props): `Cam {x, y, s, cx?, cy?}`, `camAt(t, start, moves)` (zoom eased in log space), `camT(cam, depth)` (parallax layer transform), `toScreen(cam, wx, wy)`, `framed(cam, useFrame())`, `Svg` (frame-size layer).

## Signature detail

- Screen titles in gold: `KEBAKAR?!`, `[DITIPU]`.
- `Dive`: `q` run backwards for an iris-out; the hole is `toScreen(outerCam, holeWorldPoint)` at the start time. Circle iris through mouth, cheek, or pupil; arch through a `NerveDoor`.
- `LobeWipe` is a fleshy scalloped band sweeping up between body places.

## Reference episode

`references/examples/TUBUH_Sambal-Nggak-Panas.tsx` (68 s): an eater bites tempe + sambal, the face flushes in steps, flat flames ("KEBAKAR?!"), a thermometer says the sambal is cold → iris dive into the mouth → the tongue world: TRPV1 is a security guard at a nerve door who shouts "PANAS!" above ±43 °C → capsaicin = an oil blob with a fake flame hat that sticks to the guard and forces the door → arch dive into the nerve: a courier runs to a naive brain (alarm board, fake fire card stamped PALSU, PANIK button) → LobeWipe to the skin: sweat-gland firefighters spray at an empty spot; cheek iris-out for a runny nose and red face in hard steps → ice water only spreads the oil (copies ride the wave, `[NGGAK LARUT]`) → milk: casein helpers peel the blob off and carry it away, alarm off → outside again with milk → end card on the tongue, the guard winks: `[DITIPU]`.

## Sound detail

`npm run style-sfx -- tubuh` → 15 one-shots: `pop`, `squish`, `boing`, `whoosh` (dark air), `slide` (slide-whistle), `alarm` (short cartoon siren ~0.8 s), `sizzle` (fake fire crackle), `drip` (sweat plink), `sniff`, `splash` (water wave), `gulp`, `bubble`, `sparkle`, `chime`, `dong` (final).

`npm run style-score -- tubuh …`: bouncy cartoon science (110 BPM) — pizzicato bass bounce, marimba hook, brush + shaker (playful/curious), staccato pizzicato creep (suspense/tense/dramatic — the alarm/panic part), triumphant-cute brass pad + glock (hopeful — the rescue), marimba arps (warm/calm ending). Plan `accents` `land`/`sting`/`deflate` and `styleHits` risers on story turns.

## Pitfalls — extra detail

- Feet at `y = G − r·1.07` for a stub-footed `Blobby`; held items are drawn by the holder (`Eater itemR/itemL`).
- Copies (crowds, mini guards) get `id={`x${i}`}`.
- `AlarmBoard` beams swing, never strobe.
- HALUS: screen labels like [LIDAH] and KEBAKAR?! stay still while sets drift; the tongue's foreground bumps go soft (hl-fg).

## Performance

Pure SVG + CSS transforms; the 68 s demo renders fast on a laptop. `TongueSet` is the heaviest set (several hundred ground dots, memoised).

## Landscape 16:9

Wide reference: `Look-TUBUH-Wide` (`src/styles/tubuh/demo.tsx`, 7 s).

- `const fr = useFrame()`; wrap every camera: `framed(camAt(t, …), fr)` → the same world pose lands at 960/540. Worlds are authored on the 1080×1920 sheet and extend far past it, so the wide frame just sees ≈ 1.8× more width and ≈ 0.56× the height at the same `s`. Re-frame shots by height: e.g. the outside eater + cobek needs `s ≈ 0.82` (head top ≈ 70, cobek ≈ 800, caption from 865); the tongue works at `s 1.1–1.15` with the guard + door centre-left and room to the right.
- `Svg`, the four sets, `Dive`, `LobeWipe` and `Caption` read the frame; `toScreen` keeps `cx/cy` so a `Dive` hole is right.
- Screen titles move with `fr.pick`: portrait (540, 250) → wide right third (≈ 1500, 300) or top centre (W/2, 140); put boards/props that sat above a character beside it instead (the brain-room alarm board goes left of the brain).
- The reference episode is portrait-only; port a scene by wrapping its cameras and re-placing titles.
