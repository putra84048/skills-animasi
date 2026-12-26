# engine_api.md detail — Overlays (2D)

Detail for `engine_api.md` §Overlays. Open this file (`muse.read`) when drawing any overlay beyond a plain tag/place/timecard, when brand colour or text shadow matters, or when overlay text is not Latin script.

## Basics

- `S.over(item)`. Every item takes `{ t0, t1 }`. Positions are frame pixels (`FW × FH`: 1920×1080, or 1080×1920 vertical). `at` is `[x, y]` or `s => s.proj(vec3)`.
- Colours: `C.ink`, `C.accent` (blue), `C.red`, `C.card`. Fonts: `FONT.h(size, weight)` (Inter), `FONT.m(size)` (mono). `rr(x, ...)` draws a rounded rect.

## Brand colour (engine v6)

The look's `brand.color` (`#rrggbb` or unset) replaces the blue `C.accent` everywhere the overlays use it (chapter kickers, the timecard bar, callouts, route lines, place dots, quote marks and highlights), moved just enough to read on the white cards. `BRAND = { on, color, accent, ink, onDark, soft }`: `ink` = text on an accent fill, `onDark` = the accent on dark cards. Use `C.accent` for any accent you draw; never hard-code the blue.

## Text shadow

Text NEVER gets a coloured glow (no red halo, no blurred coloured copy). Draw custom overlay text with `drawText(ctx, s, X, Y, { font, align, base, ls, color, level: 'soft' | 'strong', shadow: false })` or add only the shadow with `textShadow(ctx, s, X, Y, { level })` (current font/align); the look is `THEME.ov.shadow` (soft neutral drop shadow + a tight contact shadow). The kit's `glowText` uses the same shadow.

## Overlay constructors

- `tag(at, title, sub, { line: true, dx, dy })`: a black name tag on a leader line. Pick dx/dy so the tag sits in empty space.
- `place(at3d, 'TITLE', { dot, fill, sub })`: a map label pinned to a 3D point.
- `timecard(title, sub)` sits bottom-left (blue bar, bold time). `chapter(kicker, title, { center })` sits top-left.
- `headline(text, { kicker, sub, y, size })`: a centred headline (no card).
- `big(value | t => value, label, { x, y, size, w, color })`: a big number on a card.
- `quote(text, who, src, { x, y, w, hi })`, `list(items, {...})`, `callout(at, text)`. (`list()` item fields `mark` / `markAt` are DEPRECATED and forbidden — see engine_api.md "No slop".)
- `pathline(points3d, { t0, dur, color, width, dash })`: a route that draws on.
- `photo(key, { x, y, w, h, caption, credit, focus: [fx, fy], zoom })`: a real photo in a print frame. The credit is required.
- `footage(prefix, n, { x, y, w, label, caption, credit })`: real footage frames.
- `source(text)`: the credits line bottom-left. `custom((x, t, a, S) => draw on canvas 2D context x)` draws charts and gauges.

## Other languages (engine v5+)

Japanese, Korean, Chinese, Thai and Hindi letters (and Vietnamese ones) draw in a bundled font the preview adds under Inter and the mono font. `wrap()` breaks Japanese, Chinese and Thai lines between words (no spaces there); a cue may span several timed words: `cue('東京タワー', 12)` finds "東京" + "タワー". No letter spacing on Thai or Hindi text.
