# PIKSEL detail — 16-bit RPG pixel art (v1.9 / v1.11 landscape / v1.16 HALUS)

Full reference for building PIKSEL. Essentials are in `../v19.md`; open this file with `muse.read` before building pixel worlds/sprites/windows, or wide shots.

## PIKSEL — 16-bit RPG game UI in pixel art (v1.9)

**Look.** Crisp pixel art on a 270×480 logical grid scaled ×4: ONE `<svg width={1080} height={1920} viewBox="0 0 270 480" shapeRendering="crispEdges">` per frame, every position a whole logical pixel. Original palette `P` (PIKSEL-16): ink `#171A30`, plum `#63285F`, red `#BC4258`, orange `#F4865B`, yellow `#FFD47C`, lime `#B2F06C`, green `#3CBB6B`, teal `#27757F`, deep `#2B3A76`, blue `#4062D0`, sky `#46ACF4`, cyan `#80F1F0`, white `#F7F3EA`, greys `g1 #9BB3C5`, `g2 #5A6F8B`, `g3 #363E5C`. Shading is 2×2 dither (`d50`/`d25` pattern fills), never opacity or blur. Signature moves: RPG windows (notched ink outline, white rim, two-tone dithered fill) that open from their middle line, typewriter UI text at 20 cps, HP/XP gauges as segmented cells, damage numbers that arc (`-3`), gold LEVEL UP / OTOMATIS banners with sparkles, a party of tiny players, quest log with checkboxes, inventory = day tiles, pointer cursor bobbing 1 px, spiral battle wipe, pixel dissolve, `GAME OVER?` → `CONTINUE?`.

**Type.** `'Pik Head'` Press Start 2P (UI, titles, numbers; sizes 8/16/24/32/48/64 logical only) + `'Pik Text'` Pixelify Sans 600 (dialog captions). Both are registered by `<StyleFonts />`, but call `useFontsReady()` once in the comp (see pitfalls).

**World and camera.** Scenes are full-frame worlds: `FieldBg` (overworld with parallax hills/trees, a scrolling stone path and a foreground fence; `scroll` = walk speed × t, `dawn` for a sunrise finale), `MenuBg` (dotted menu), `LibraryBg` (lore/history), `RaysBg` (result screen), or your own world in a translated `<g>` (a tower whose camera is `translate(0, cam)`, cam snapped to integers). The camera never zooms or rotates (non-integer scale breaks the grid); it scrolls in whole pixels. Characters stay put and the ground scrolls under them. Top HUD (`Hud`) = chapter tab + progress pips; bottom = dialog box + console bezel. Content lives in y 52–344 logical.

**Kit (`src/styles/piksel/kit.tsx`, re-exports `sprites.ts`).**
- Engine: `P`, `CH` (1-char colour codes), `HEAD`/`TEXT`, `PxDefs` (put once in the svg), `d50(key)`/`d25(key)` dither fills, `Spr` (`m` pixel map, `x y s` integer scale, `flip`, `sub` per-instance colours, `tint`/`tintK` for hit-flash or silhouettes), `Tx` (`x y` = top-left of the cap box, `s c a sh ol` 1-px shadow/outline), `Win` (`x y w h open tone rim shadow`, tones blue/dark/red/plum/teal/paper/gold/page, children appear when open = 1), `Cells` (segmented gauge, `color(i)`), `Bar`, `sn` `clamp01` `step(t, fps)`.
- Timing: `typed(s, t, at, cps=20)` · `hop(t, at, h)` stepped pop (two 4-frame holds) · `opening(t, at, dur)` window-open progress · `tick(t)` 20 Hz counters · `pxShake(t, impacts, amp)` (15 Hz holds) · `alignWalk(x)`/`alignHop(x)` snap stop/start times to sprite cycles · `useFontsReady()`.
- Worlds: `FieldBg` (`t scroll dawn horizon sunY`) · `MenuBg` (`t id`) · `LibraryBg` · `RaysBg` (`cx cy t`) · `SkyBands` (`bands [[y,key]…] to`) · `Dome` (stepped hill).
- Characters: `Hero` (the player: `x y s t walk cheer flip tint`) · `Buddy` (calendar buddy = "the habit"/a mascot: `mood happy|sad|hurt`, `hopping`, `sub={{H, h}}` header colours) · sprites from `sprites.ts`: `MINI`/`MINI_B` (tiny party member, `sub={{h: hair, S: shirt}}`), `DOCTOR`, `PATIENT_WRAP`/`PATIENT_FACE`, `buildKing({crown, scepter, hood, flutter})` + `KING_A/B`, `EMPEROR`, `HOOD`, `THIEF_A/B`, `MONTH_HAPPY/SAD/HURT`.
- Props/icons: `BOOK_CLOSED/FLIP/OPEN`, `WATER`, `FRUIT`, `DUMBBELL`, `CRYSTAL` (save point), `FLAG_A/B`, `CHECK`, `CROSS`, `COIN`, `GEAR_A/B`, `HOURGLASS_A/B`, `MEDAL`, `STAR`, `HEART`, `MIRROR`, `TEMPLE`, `CYPRESS`, `TREE`, `BUSH`, `CLOUD`, `SUN`, `MOON`, `HILL`, `FOOTPRINT`, `CROWN_ICON`, `SCROLL_ICON`, `PIN_ICON`, `LOCK_ICON`, `SWEAT`, `SPARK_A/B`, `POINTER`, `DOWN_ARROW`. Make new ones with `Grid` (rect/ell painter) + `outline(fill)`.
- UI: `Tag` (`x y w text tone c s open`) · `Banner` (2-line size-16 window, `open tone l1 l2 c1 c2`) · `DayTile` (`n dim top`) · `Hud` (`chapter idx n t`) · `Pointer` · `Sparkle` (`at dur`) · `Shatter` (pixels of a small map fall apart).
- Transitions: `Trans kind="dissolve|squares|blinds|iris|slide" t a b id from to` · `SpiralWipe t cover reveal id` (battle wipe; draw it over the old scene, children = new scene).

**Captions.** `DialogFrame t pages name="NARATOR"` inside the svg (box y 358–426, red name tab, blinking ▼ when the page is done, A/B hints on a dark bezel) + `DialogText t pages` as an HTML overlay (Pixelify 60 px, 2 lines, spoken word yellow, digits auto-set in Press Start 2P). Each word types from its exact start frame and is complete by ~80 % of its duration; untyped letters are transparent, so lines never reflow. Pages are whole sentences: `buildPages(words, breaks)` with word-index breaks, ≤ ~48 characters (2 lines of ~26); a page stays until the next starts.

**Topic label.** The `Hud` chapter tab ("MITOS", "STUDI", "HASIL", "BOLOS?") with episode pips; a quest window title "QUEST: …"; a cited study as a report window ("LAPORAN STUDI" + gold "TERBIT 2010" tag).

**Sound.** `npm run style-sfx -- piksel` → `blip`, `select`, `confirm`, `hit`, `levelup`, `coin`, `jump`, `powerup`, `error`, `warp`, `step`, `heal`. Map: transitions → warp, banners/levels → levelup, slams and busted claims → hit, wrong/skipped → error, counters landing → coin, items/tabs → select, typed labels → blip, save/continue → confirm/heal; ~43/min worked on the demo. Bed: 132 BPM chiptune: pulse lead/arps, triangle bass, 1-bit noise drums; `tense` = slow minor arps.

**Reference episode.** `references/examples/PIKSEL_66-Hari.tsx` (62.6 s, 9 scenes) uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()` from `src/lib/words.ts` and Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `draftNoAudio` input prop (the starter has `--silent-draft`).

**Pitfalls.**
- **Fonts load late.** `StyleFonts` is a CSS `@font-face`; Remotion does not wait for it, so early frames can render in fallback monospace. `useFontsReady()` holds the frame (`delayRender`) until both families load.
- **Moving repeating texture strobes.** Sliding a scene with a regular pattern (book shelves, fence posts, bricks, a tile grid, rows of text) aliases into single-frame "blinks" on flicker-scan and on phones. Use `dissolve/squares/blinds/iris/SpiralWipe`, or `slide` only for a page without repeats; make panned textures irregular (seeded brick heights).
- **Fast falling pixels blink.** Anything with gravity eventually jumps a whole screen cell per frame: remove it after ~100 px (episode `gone()`), clip it to its window.
- **One-frame sprite poses.** A walk/hop cycle stopped mid-step shows one frame of the other pose. Snap every stop/start with `alignWalk`/`alignHop`; same for switching between walk and cheer.
- **First frames far away.** An object whose first visible frame is far from its path (a book "dropping" from high up, tiles flying off a gauge) reads as a flash: pop it in place first (hold 4 frames), then ease out (`pio`), ease-in for drops.
- **Rates.** Counters tick ≤ 20 Hz (`tick`), blinks ≤ 4 Hz (`step(t, 4)`), hit-flash = two 4-frame white tints, shakes only via `pxShake`. A digit roll every frame was 50 Hz → flagged.
- **Never empty.** Panels that fill later must already show placeholders: grey silhouettes (`tint={P.g3}`), dim `DayTile`s, "???", "?" in slots, a blinking caret. A blue window alone for 4 s read as broken.
- **Big PS2P numbers.** `Tx` y is the cap top and glyphs are 7/8 of the size; a slam offset pushes size-48/64 digits up into the label above — put labels beside big numbers, not above.
- **Pixelify digits.** 2 and 5 read as 8 and S at caption size; `DialogText` already sets digits in Press Start 2P — do the same for any Pixelify number you add.
- **Layering = document order.** Draw labels after the sprites they label (a tiny player covered "LEBAR BANGET!"); when one character overtakes another, put it on a nearer lane (y + 8) so it does not cover the face; HUD and dialog last.
- **Ids.** A scene rendered twice in a transition duplicates `<pattern>`/`<clipPath>` ids — give `MenuBg` its own `id` per scene and every `Trans`/`SpiralWipe` a unique `id`.
- **Grid discipline.** No rotation, opacity fades or non-integer scale (they blur the grid): use dither, window open/close and integer `s`. Safe area in logical px: text x 16–254, and x ≤ 240 when y > 225 (app buttons).
- **Facts.** Use numbered counters/tiles only for numbers the script says; illustrative streaks and party members stay unnumbered.
- **Performance.** Pure SVG rects, no filters: 3758 frames rendered in ~51 s at concurrency 4 on a laptop; `Shatter` draws one rect per pixel — use it on small maps only.

**HALUS (v1.16):** drift only, pixel-safe: wrap each scene in `<PxDrift t from to i>` — a whole-pixel upward tilt hidden by the dialog bezel; no zoom. Hud and dialog stay outside.

#### Landscape 16:9 (v1.11) — PIKSEL

Wide reference: `Look-PIKSEL-Wide`.

- Same ×4 integer grid turned sideways: logical 480×270 → 1920×1080. Root = new `<PxScreen>` (svg sized from the frame,
  viewBox `0 0 LW LH`, crispEdges, PxDefs included), then `<DialogText/>` as HTML after it. New `usePx()` → {LW, LH, wide},
  `PX = 4`. Reference: `src/styles/piksel/demo.tsx` → `OverworldWide`, `StatusMenuWide` (Look-PIKSEL-Wide).
- Frame (logical px): Hud tab (28, 16) + pips right-aligned at LW − 28; content band y 40–170 (130 tall); dialog box
  x 28–452, y 184–240 (name tab y 173); console bezel + A/B hints y 244–270. Side margin 28 (= 112 px).
- Automatic in the kit: FieldBg (default horizon 120, sky bands scaled to the horizon, 5 hills / 6 trees / 17 fence
  posts, wrap periods sized for 480), MenuBg, LibraryBg (4 shelves), RaysBg, SkyBands, Trans (dissolve / squares /
  blinds / iris / slide sized to the grid, iris centre 240,112), SpiralWipe (32×18 blocks), Hud, DialogFrame, DialogText
  (left 160, top 780, width 1400, still 60 px; text ends ≤ 928 px), Banner (default x centred, w 246).
- You re-flow: Win / Tx / Spr / Cells / DayTile keep the coordinates you give. Two columns x 28–240 | 248–452 (gap 8):
  status window (y 42–120) + command window (124–170) left, inventory / quest log full height right. Overworld = quest
  window top-left (28, 42, 204×70), party on the path (Hero s 4 at y ≈ horizon − 42, Buddy s 3 just left), banner
  top-right (x 252, w 200), "+1" right of the hero's head.
- The content band is short (130): Hero s 4 (84 tall) still fits; tile grids go 4×4 (38×20 tiles) instead of 8×2;
  menus 2×2 + one line in a 46-tall window; keep labels beside big numbers; check sprites stay inside their window.
- FieldBg horizon ≈ 110–130 in 16:9: path at horizon + 26..47; the fence (horizon + 72) hides under the dialog box and
  shows at its sides. Day sun (LW − 106, 30); dawn sun at LW/2, sunY default = horizon × 150/236.
- Pure helpers keep portrait defaults: `dissolveCells(q, size, seed, lw, lh)`, `squaresCells(q, size, lw, lh)` — pass
  LW/LH when you call them yourself. RaysBg cx/cy, SkyBands bands and custom worlds are episode coordinates: re-pick them
  for 480×270 (a tower world scrolls in less height; prefer horizontal worlds/paths in landscape).
- Grid rules unchanged: whole-pixel positions, integer `s`, no camera zoom; a wide world scrolls sideways in whole px.
- No lite path (pure SVG); landscape renders at the same speed as portrait.
