# LANTANG detail — full kit, pitfalls, landscape (v1.8 / v1.11 / v1.16)

Full reference for building LANTANG. Essentials are in `../v18.md`; open this file with `muse.read` before building LANTANG cards, sizing lines, or wide shots.

**Look.** Pure kinetic type: the words ARE the picture and ARE the captions — no illustrations, no caption bar. Full-bleed colour **cards** (ink `#0E0E0E`, paper `#F3EFE6`, hot `#FF4A1C`, accent blue `#2B4BFF`; `L` in the kit) wipe over each other (up/down/left/right/circle, snappy `ps` easing). Inside a card, lines are **justified by the width axis**: every line fills the 936 px column at its own size, so a stack reads as one poster. Size and width carry meaning: a long time is a word stretched wide, a deadline is a word squeezed between walls, "memuai" swells past the frame. Signature moves: words landing on their syllable (rise / slam / drop / stretch / pop), outline echoes, a word walled in, odometer digits, a slow push inside every card, camera punch on hits, print grain over everything.

**Type.** `'Lan Head'` = Anybody variable (weight 100–900, `fontStretch` 50–150%). House weight 900; squeezed words (wdth ≈50) use 760–780. All caps. One font only.

**World and camera.** No world: a stack of cards. A new card every idea (≈2–4 s); words keep arriving inside it, so the picture changes at least every 2.5 s. Camera = the card's slow push (`drift`) + `punch` on the big hits; for long lists, slide the stack so the revealed rows stay centred.

**Kit (`src/styles/lantang/kit.tsx`).**
- Sizing (the fit contract): `fl(text|words[], size, min?, width?)` → `{size, wdth}` justified props · `fillWdth(text, size, width?, ls?, weight?)` → wdth that fills · `fit(text, wdth, width?)` → size · `lineW(words[], wdth, size, ls?, weight?)` → px width · `ems()`; constants `W` 936, `LS` −0.02 em, `GAP` 0.22 em, `HEAD`, `SNAP`, `ps`.
- Width tables `A900`/`A780`: per-glyph advances measured at wdth 50 and 150 for weights 900 and 780 (linear in wdth; weights between interpolate, lighter → 780 table). Cover A–Z, 0–9, space and `. , ! ? : ; ' " - – — ½ > < % / # · … ( ) + = × & “ ”`, UPPERCASE only (lowercase → its capital, unknown → H). ±2 %, errs wide. Valid only for Line's default letter-spacing/gap or the `ls`/`weight` you pass.
- Lines: `Line` (`words: {text, at, color?, outline?, wdth?}[]`, `size`, `wdth`, `mode` rise|slam|drop|stretch|pop, `fromWdth`, `stagger`, `ls`, `weight`, `bob`, `align`, `out`) · `Stack` (centred column, `top` 170 / `bottom` 260) · `Gap` · `Txt` (static text) · `Tag` (label block, `parts` reveal word by word) · `Echo` (outline copies, `kind` scale|offset) · `Ghost` (huge glyph behind, e.g. "?") · `Marquee` (giant outline word drifting) · `Rule` (bar/underline/strike growing on its cue).
- Cards and camera: `Card` (`start`, `until` = next start + 0.45, `bg`, `wipe`, `dur`, `drift`, `slow`, circle `at`) · `punch(t, impacts, amp, dur)` → `{x, y}` · `Folio` (topic + time bar) · `Grain` (render last).
- Meaning devices: `SpanBar` (|—| span with a bar whose word stretches/squeezes to fill it) · `Walls` (`q`, `inner` = word width → two bars close on a word) · `Roll` (odometer `value`, `start`, `lock`, `step`, `travel`) · `Countdown` (mm:ss ticking each second) · `Chips` (row of popping chips) · `TimeRow` (timesheet row: big duration + task words + bar ∝ minutes, `more`, `wobble`).
- `Caption` (`pages`, `top` 1380, `size`, `color`, `hot`): the current page as 1–2 justified kinetic lines, spoken word in hot — for talky stretches without a hand-built card.

**Captions.** The kinetic lines are the captions: the whole VO must be readable on screen. Build each card from `Line`s whose words are timed with `at('phrase')` (filler words smaller lines, key words huge); use `<Caption t={t} pages={PAGES} />` only where no card carries the words. Never add `WordCaptions`/a caption bar on top.

**Topic label.** `Folio` top-left: the topic name ("HUKUM PARKINSON", "EFEK …"), or "IDE · FAKTA" for a general idea piece; money tips add "ILUSTRASI · BUKAN SARAN KEUANGAN".

**Sound.** `npm run style-sfx -- lantang` → `slam`, `whoosh`, `swipe`, `pop`, `stretch`, `squeeze`, `tick`, `thud`, `riser`, `snap`, `ding`, `clock`. Bed: 120 BPM electronic — syncopated kick, clap+snare, 808 sub, square stabs; half-time with clock ticks when `tense`; pad + Rhodes when calm. Sound the card wipes, slams, stretch/squeeze moments and the payoff, not every word.

**Reference.** `references/examples/LANTANG_Hukum-Parkinson.tsx` (74 s, 24 cards) was built in the demo workspace with `makeCues`/`EpisodeAudio`; in the starter use `at()/endOf()` from `src/lib/words.ts` and Main.tsx audio + `audio-plan.json` `sfxCues`. Do not copy its `noAudio` input prop — the starter has `npm run render -- --silent-draft`.

**Pitfalls.**
- Never hand-guess font sizes: wide wdth runs ~10 % wider than a naive estimate and crops at the edges. Size every line with `fl()`/`fillWdth()`; a word with fixed wdth 100 at 130–140 px already overflows ("WAKTU YANG", "KARENA KALAU").
- Weight 900 below wdth ≈63 clogs (BESOK, NAMANYA unreadable). `fl` refuses to go narrower; for an intentional squeeze use weight 760–780, `ls` 0.01, and measure with `lineW(…, ls, 780)` so `Walls` hug the real word.
- A stretch from wdth 50 is unreadable for its first frames: start at `fromWdth` ≥ 58.
- Hidden words keep their space, so a card looks top-heavy until its last line lands. Start each card's first line ~0.1 s before its wipe (`at: cardStart - 0.1`) so no wipe lands on an empty card, make words big, and centre long lists as rows appear.
- Flicker: the shared `shake()` (~14 Hz) strobes at 60 fps — use the kit's `punch`. Random split-flap digits and frame-by-frame count-ups blink — use `Roll` (slow odometer, ≤ ~4 digits/s). A slam that starts at 1.9× flashes one frame (the kit's Line ramps in from 1.55×). Drops faster than ~70 px/frame and 180° spins read as blinks: fall with gravity over ≥0.4 s, flip with scaleY.
- Echo outlines and slams overshoot the margins by design; keep the solid word inside x 72–1008 and everything above y ≈1660.
- Counters: a ticking `Countdown` is fine (one change per second); every number on screen must come from the script.

**HALUS (v1.16):** drift only (0.5), built into `Card`: pass `i` (card index) and put `Folio` / `Caption` in `fixedUnder` / `fixed`. halus "off" renders them in the old order inside the card.

#### Landscape 16:9 (v1.11) — LANTANG

Wide reference: `Look-LANTANG-Wide`.

**Landscape (v1.11).** Reference: `src/styles/lantang/demo.tsx` › `LantangWide` (`npm run stills -- --comp=Look-LANTANG-Wide out/look 0.6 1.6 2.6 3.6`).
- **The measure.** Portrait `W` = 936 (72 px margins). The landscape full measure is 1700 (110 px margins): `useMeasure()` / `measureOf(fr)` → `{w, side, wide}`. `W` stays the portrait constant, and the sizers default to it. In landscape ALWAYS pass the column width: `fl(text, size, undefined, colW)`, `fillWdth(text, size, colW)`, `fit(text, wdth, colW)`, `lineW` for walls.
- **Two layouts.**
  - (a) One stack on the full 1700 measure. Best for stretch, squeeze and spans: a word stretched across 1700 reads "long".
  - (b) A two-column poster, e.g. 980 + 80 gutter + 640, or words 700 | number 930. Use `<Stack left={x} width={colW}>` and size every line of that column to colW.
- **Height is the limit now.** A stack holds ≈ 830 px of type (y 120–950), e.g. tag + 300 + 400, or 330 + 320 + 130 with gap 34. Sizes are ≈ 0.75–0.85 × portrait. Big words on 1700 still land at wdth 75–145, so nothing clogs.
- **Columns land one after another.** While only the first column is there, keep it centred, then truck it into place as the second column lands: `translateX(360 * (1 - ps(t, a, a + 0.32)))` on the card content. Otherwise the frame sits half empty.
- **`Stack`.** Landscape defaults: x 110–1810, top 120, bottom 130 (portrait 72/72, 170/260). New props `left` and `width`.
- **`Walls`.** New props `width` (container width) and `left` (the container's frame x). Defaults are the full measure. The walls enter from the frame edges, so a squeeze is a long, strong move in 16:9: `PADAT.` at 320 px from `fillWdth('PADAT.', 320, 1550, 0.01, 780)` ≈ 126 down to 50.
- **Other pieces.**
  - `TimeRow`: new `width` (default the full measure), so bars get ≈ 1280 px.
  - `Folio`: landscape at (110, 64).
  - `Ghost`: landscape default size 1000, top 0.
  - `SpanBar`: pass `spanW`/`barW` from colW.
- **`Caption`.** Landscape defaults: width 1400 centred, size 96 (one line for a 4-word page), bottom edge 130 px above the frame bottom. `top`, `size` and `width` still override.
- **Unchanged.** `Card` wipes, `Line` modes, `Echo`, `Roll`, `Rule`, `Tag`, `Chips`, `Marquee`, `punch`, `Grain`. Keep solid words inside x 110–1810 and above y ≈ 960.
- **Re-setting `LANTANG_Hukum-Parkinson.tsx`.** Replace `W` with the column width and lower the sizes ≈ 20 %. The `TimeRow` sheet keeps its vertical `sheetFollow`, with ≈ 3 rows visible.
- **Render-check gotcha.** The portrait demo renders nondeterministically (two pixel states at 0.6 / 1.6 s, PSNR 75–83, same before v1.11), so a non-inf imgdiff there is not a regression.
