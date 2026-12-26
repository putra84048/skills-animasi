# ARSIP detail

Full kit, sound, landscape recipe and gotchas for ARSIP. Open with `muse.read` before building ARSIP stations or wide shots. Look, type, world, signature moves and pitfalls essentials are in `v15-v17.md`.

## Palette

`A`: desk `#1B1712`, paper `#EEE5D0`, card `#F5F0E3`, manila `#CFAE6E`, ink `#1E1C19`, red `#C22F26`, highlighter `#FFD54A`.

## Kit (`src/styles/arsip/kit.tsx`)

- Surfaces: `Sheet` (paper with grain and aged edges), `Card` (drops in with `q`), `Tape`, `Pin`, `Polaroid` (taped photo, `label`), `TextBars` (fake newspaper columns).
- Type: `TypeOn` (typewriter with caret), `Reveal` (masked line).
- Marks: `Stamp` (`id` unique, `lines`, `at`; slams in, ink broken by noise, paper fill keeps it legible), `Ring`, `MarkerX`, `EvidenceTag`.
- Pictures: `Bust` (generic profile silhouettes: `helmet`, `beard`, `laurel`, `fringe` on a height chart), `Mugshot` (polaroid + bust + placard), `NameCard`, `CrowdPhoto` (halftone crowd), `CalendarPage` (wall calendar with day count, dashed missing days, evidence markers, circled day).
- `Caption`: torn paper strip, typed text, yellow highlighter on the spoken word (`top` default 1500).

## Sound

`npm run style-sfx -- arsip` → `type`, `stamp`, `paper`, `scroll`, `pin`, `marker`, `string`, `bell`, `thud`, `shutter`, `tick`, `whoosh`. Map one-to-one: `TypeOn` → type, `Stamp` → stamp, sheet lands → paper, polaroid → shutter, pin → pin, `Ring`/`MarkerX` → marker, red string → string, a total/answer → bell, camera travel → whoosh. Bed: `npm run style-score -- arsip …`: noir pizzicato walking bass, clock ticks and vinyl crackle in D minor; `suspense/tense/dramatic` sections get eighth notes, `reflective/warm` drop the bass, a `hopeful` section resolves to major. Use `hopeful` for "kasus ditutup".

## Landscape 16:9 (v1.11)

Wide reference: `Look-ARSIP-Wide`.

**Kit API (v1.11).** `Caption` (torn strip): portrait unchanged (`top` 1500, 54 px, max 960). Landscape: **bottom-anchored** (bottom edge 134 px above the frame edge → one line sits at y ≈ 837–946), max width 1400, 50 px; pass `top` to pin it in either format. Every other piece (`Sheet`, `Card`, `Polaroid`, `Mugshot`, `CalendarPage`, `Stamp`, `Ring`, `MarkerX`, `Pin`, `EvidenceTag`, `NameCard`) is placed by explicit world/screen coordinates and needs landscape positions. Desk texture/vignette layers are AbsoluteFills (fit any size).

**Station recipe.** A station is a 16:9 patch of desk or cork wall (≈ 1800×780 screen px at s ≈ 1) read left → right in three columns: [case header `Sheet` ≈ 600×320 + a pinned `Card` under it] · [the **anchor** 560–900 wide: calendar, front page, big polaroid] · [suspect `Mugshot` 430×560 / second polaroid]. Content between screen y 80 and ≈ 780; the caption owns 830–950. Demo: `Look-ARSIP-Wide`.

**World and camera.** Lay stations **side by side** on one long desk/wall (e.g. x 0, 2100, 4200 …) instead of stacking 1300–1500 px tall stations; the camera pans horizontally in VO pauses and pushes in ≤ 1.15 inside a station. Red string between `Pin`s gets long horizontal runs — good for linking suspects across columns. Verdict pull-back: the wall is wide, so `s ≈ 0.35–0.45` shows it (0.24 reads as a thin strip), with the screen-space `Stamp` ≈ (960, 420), w 800–900, beside — not over — the words it judges.

**Porting the portrait example.** Its stations use world x 60–1020 (one column): re-lay each station into the three columns rather than widening the World; keep the same beats and word cues. Give `World` a `w` large enough for the desk background if it is a CSS background on the World div.

**Gotchas.** A header card alone on a wide desk looks empty: every station still needs its big anchor visible on arrival. Stamps over a dark photo vanish (use the paper fill). Keep card titles `nowrap`. Silhouettes stay generic.
