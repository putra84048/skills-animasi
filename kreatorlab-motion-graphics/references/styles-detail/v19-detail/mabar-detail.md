# MABAR detail — 2D avatar game story (v1.10 / v1.11 landscape / v1.16 HALUS)

Full reference for building MABAR. Essentials are in `../v19.md`; open this file with `muse.read` before building avatar scenes/UI/panels, or wide shots.

## MABAR — 2D avatar game story (v1.10)

**Look.** A modern 2D cartoon "game story": blocky avatar characters (square head, block torso/arms/legs, faces that swap on the beat) living in game worlds — a sky lobby with blocky clouds, grass-topped dirt platforms over lava, a lab, a courtroom — while **game UI tells the facts**: a top HUD chip that counts (TARIKAN n, PATUK n, HARI 28), dark rounded panels with a gold title ribbon, chunky 3D buttons with gem prices, rarity cards (★3 dud vs ★5 legendary on rays), a cursor that clicks with a ring, `[SYSTEM]` chat lines, speech bubbles that pile up, achievement toasts, character-select cards that flip, slot reels. Everything is flat: one fill + one cel-shade tone on the right + an ink outline `#22183A` (~7 px at any scale); no gradients, glows or blur (rays are flat wedges at low opacity). Palette `MB`: sky `#5FC6F2`/`#86D5F7`, cloud shade `#C9E9F8`, grass `#5CCB4E`, dirt `#B8744A`, lava `#FF5A1F`, panel `#1E1A33`, night `#2B2257`, gold `#FFC93C`, red `#F0373F`, blue `#2F6BFF`, green `#2ECC71`, pink `#FF6FA8`, skin `#F7C99C`. Signature moves: whip pan with white speed streaks, a menu/panel that drops from the top with a bounce, a tilted white level card that slams in with confetti (`SlamCard`: years, "LEVEL BARU"), comic burst words (`Burst`: SRET!, TOK!, HAMPIR!), a cloud puff when something spawns or transforms, squash-and-stretch landings, face swaps (happy → shock → star eyes), a counter in the HUD chip on every action.

**Original only.** The genre comes from kid/teen game-story shorts, but never draw a real game: no names or logos of existing games, no copies of their default avatars, no copied menus or sounds. Invent items (Pedang Naga, Sendal Jepit) and buttons (TARIK x1, BELI, PUTAR). If the VO names a real game, say it in the caption only.

**Type.** `'Mabar Head'` Baloo 2 ExtraBold (captions, buttons, bursts, big numbers) + `'Mabar UI'` Nunito Black (chip, tags, small UI). `<MabarFonts />` (kit) or `<StyleFonts />` registers both. Draw stars with `star()`/`Stars` instead of relying on ★ glyphs in long text.

**World and camera.** One 1080×1920 SVG per frame; camera = `<g transform="translate(540 960) scale(s) translate(-x -y)">` with `camera()` moves placed in pauses (push in on the action, pull back for the reveal). Worlds: a lobby (sky rect + lighter band + drifting `Cloud`s, `Platform`s, optional `Lava`), `LabBg` (mint wall, window, shelf, checker floor), or your own set from `Block`/`rp` (the demo's courtroom = wall stripes + wood panels + bench). Characters are BIG: the hero waist-up at the bottom (`Avatar s≈1.15`, feet ≈ y 2090) under a UI panel (y 300–1060) with the caption between (y ≈ 1190); full-body casts at `s 0.55–0.8` on a floor at y 1380. Alternate scene changes on the cue word: whip (`translateX` ±1180, `pio` over 0.24 s + streak overlay) and drop (`translateY` −1960 → 0 with `pb` overshoot).

**Kit (`src/styles/mabar/kit.tsx` + `./props`).**
- kit: `MB`, `HEAD`, `UI`, `MabarFonts`, `rp` (rounded-rect path with per-corner radii), `Block` (flat fill + cel shade + outline), `star`, `IconG`, `Avatar` (`t x y s look mood armL armR legs lean sx sy lx ly tag tagQ sweat tear talk holdR flip headTilt`), `Look` (`shirt shirtSh pants pantsSh shoe hair hairCol hairSh` + `emblem stripes mask cape sash crown capCol lapels bowtie glasses ears face silhouette`; hair `bangs|beanie|cap|spiky|laurel|bob|bald|none`), moods `happy|grin|smug|shock|sad|angry|star|neutral`, `blinkAt`, `Cloud`, `Platform`, `Lava`, `DayCube`, `Rays`, `Burst`, `Sparkle`, `Confetti`, `Puff`, `Chip` (`icon` clock|cal|search|book|star|bolt|pause|peck, `text hot pop`), `SysLine`, `Cursor` (`press ring`), `MabarCaption`.
- props: `Pigeon` (`peck mood shades hair shirt`), `Brain` (`glow label`), `Panel` (`title titleCol`), `Button` (`label col sh press pulse gem`), `Gem`, `Stars`, `Item` (`sword|sandal|stone|sock|capsule|gem|star`), `ItemCard` (`kind stars name`), `Bubble`, `SlamCard` (`text sub col at out`), `LabBg`, `SkinnerBox` (`cover seeds badge mystery button children`), `Chest` (`locked`), `FlagBE`, `Gavel`, `Clipboard`, `Meter` (`label v`, "MAX!" at v ≥ 1), `Stamp`.

**Captions.** `pagesFor(words, 2, 13)` → `<MabarCaption t pages y hot />`: 1–2 chunky words, white with a heavy ink outline and a solid ink drop; each page pops (scale 0.72 → 1 with a small tilt). `hot` maps normalised words to colours: red = danger/loss/stop, gold = reward/answer/name/year, green = gain, pink = a character. Pick y per scene (between panel and hero ≈ 1190, on the floor ≈ 1580) and never below 1680.

**Topic label.** The HUD chip (y 160) is the running counter of the story (TARIKAN n, PATUK n, TERSANGKA 1/3, DOPAMIN, HUKUM, JEDA with a pause icon); `hot` turns it red when the number hurts. `[SYSTEM]` lines (y 278) state one fact in game voice ("Belgia: loot box berbayar = judi").

**Sound.** `npm run style-sfx -- mabar` → `click`, `pop`, `reveal`, `fail`, `boing`, `chat`, `slam`, `whoosh`, `wobble`, `thud`, `poof`, `coo`, `peck`, `grain`, `buzzer`, `levelup`, `ding`, `zap`, `rise`, `coin`, `spin`, `stop`, `gavel`, `stamp`, `chain`, `pause`. Map: whips → whoosh, slam cards → slam, landings → thud, spawns → poof, UI presses → click, good reveals → reveal/levelup/ding/coin, duds and wrong answers → fail/buzzer, bubbles and `[SYSTEM]` → chat, repeated actions → peck/click. The busy UI tempts a sound on everything (the first cut had ~100 cues/min and was trimmed): keep the house 25–45/min, the demo ships ~46/min — a frantic burst gets a cue on every 3rd action, a bubble pile one chat sound. Bed: 120 BPM bouncy game-lobby pop (octave bass, claps on 2 and 4, marimba hook, offbeat pluck stabs); `tense`/`suspense` = staccato pizzicato + ticks; `hopeful` adds a high sparkle.

**Reference episode.** `references/examples/MABAR_Gacha-Bikin-Nagih.tsx` (80 s, 9 scenes): a gacha addict pulls 10 duds → Skinner's pigeon box, food every peck vs random → "jadwal rasio variabel" → your brain = the pigeon's → 2003 dopamine bars peak at 50 % → not the prize but the "maybe" → a near-miss slot → 2009 study (want-to-play meter, same brain areas) → Belgium 2018 loot-box ruling → zoom out: the player was inside Skinner's box all along. It uses the demo workspace's `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()`, Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `draftNoAudio` prop.

**Pitfalls.**
- Each scene draws a huge background rect. While a whip/drop shows two scenes, wrap every scene in a `clipPath` of the 1080×1920 screen INSIDE its moving `<g>`, or the later scene's sky covers the earlier one (frames of empty sky).
- Children of `SkinnerBox` use the box's local coordinates (origin = bottom centre), not world coordinates.
- Fast oscillations (pecking, frantic tapping, trembling) need a period of a whole number of frames and a smooth cosine shape. `abs(sin)` with an 8.4-frame period beat against 60 fps and flagged as blinks; 10 frames (6 Hz) per peck reads as frantic and scans clean. Never toggle a colour (a lamp, a button) with each fast cycle; keep it lit for the whole burst.
- Counters match what is shown: one count per visible action (the demo's "20 pecks" are 20 visible pecks before the food drops).
- A full-screen white cloud puff is a near-empty frame: puff around a character, and change scenes by whip, drop or zooming through a card.
- Pop-ins (+1, stickers, badges) scale up over ~0.1 s; a full-opacity first frame flags as a blink.
- The speed lines of a passing character go behind the hero, not over the hero's face.
- Keep labels off a panel's title ribbon and stamps off a card's name; put them on a free corner.
- Gacha, loot boxes and gambling-like mechanics: show the mechanism and its cost, never encourage spending; state rulings with their scope ("di beberapa game").

**Performance.** Flat SVG, no filters: 80 s / 4812 frames rendered in ~68 s at concurrency 4 on a laptop.


**HALUS (v1.16, full):** stack scenes with `mabarScene(t, {i, from, nextFrom, kind, nextKind, W, H})` → `{show, transform, opacity}` on each scene `<g>` (clipPath inside it). Off = the classic whip/drop; on = zoom-dissolve + slow drift (a `drop` enters with a stronger zoom). Put `<HalusDefs ink={MB.ink}/>` in the svg defs and `<HalusLight w h/>` after the scenes, before Chip, SysLine, SlamCard and MabarCaption (those stay still). Avatar gets a soft contact shadow, breathing squash and head sway; Panel gets a soft drop shadow under its hard ink offset.

#### Landscape 16:9 (v1.11) — MABAR

Wide reference: `Look-MABAR-Wide`.

- One svg the size of the frame: `const {W, H} = useFrame()` → `<svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>`.
  Reference: `src/styles/mabar/demo.tsx` → `MabarDemoWide` (Look-MABAR-Wide).
- Scene changes: new `<defs><ScreenClip id="mb-screen"/></defs>` (W×H rect); wrap each scene INSIDE its moving <g>
  (same rule as portrait). Whip = translateX ±`whipDist(W)` (W + 100 = 2020), drop = translateY −`dropDist(H)` (H + 40 =
  1120). Each scene's sky rect is W×H (never the old 1080×1920).
- Grid = two columns. UI scenes: hero waist-up left (Avatar x ≈ 470, s 1.15, feet y ≈ 1278 → hips on the bottom edge),
  caption above his head (`x={470} y={420} maxW={700}`); UI panel right (Panel centre (1260, 540), 860×640: ItemCard s 0.8
  at y −60, Button y +228 w 420, gem price at (290, −250), Burst/Sparkle by the card corner). Ground Platform y 900 full
  width (x −80, w W + 160); clouds spread across 1920.
- Wide sets: two actors side by side (operant box centre-left, the hero watching from the right = player vs pigeon);
  demo camera `translate(W/2 H/2) scale(1) translate(-820 -1130)` on LabBg's default floor 1380 — the portrait window/
  shelf stay above frame (at other framings they get cut by the top edge and collide with the chip). Full-body casts:
  s 0.6–0.8 standing on a floor at screen y ≈ 780–800.
- Captions: on the floor at y ≈ 900–910 (never below 920 = 120 px clear with the drop), or in a column with its own x
  and maxW. 118 px stays readable; long pages shrink to maxW.
- Kit defaults now read the frame (portrait values unchanged): Chip top centre, y 110; SysLine (110, 214); MabarCaption
  new optional `x` (default centre) and `maxW` (default 940 / 1400); SlamCard default (960, 400), flies in from W + 70,
  out by W + 220; Lava and LabBg extend to W + 620 (LabBg floor tiles start at −600 in wide).
- World pieces (Avatar, Platform, Cloud, Panel, ItemCard, Button, SkinnerBox, Pigeon, Burst, Meter…) keep the
  coordinates you give — re-place them per format. Keep x 760–1160, y < 165 free for the chip (panel ribbons ≥ y 170).
- Rays default r 1400 still covers the wide frame. Same render cost as portrait (flat SVG, no lite path).
