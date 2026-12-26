# Brand kit mapping, Preset Kreator saving, and Revisions

Open with muse.read when a brand kit/Preset Kreator is sent or saved, mapping suite keys to editor keys, or handling any revision/undo (riwayat).


## Brand kit (a creator's saved identity)

The buyer's brand kit is **`kreatorlab-brand.json`**: one file for all three Kreatorlab skills (buyer guide:
`PRESET_KREATOR.md` › Identitas; keys `version`, `brand`, `handle`, `cta`, `colors.primary/accent/background`, `font`, `logo`). Older
files work too: `voynann-brand.json` (same keys) and `brand-kit-<name>.json` (this editor's own schema,
`assets/examples/brand-kit.example.json`).

**Using one.** The planner reads only the editor schema. When the file has any suite key (`brand`, `handle`, `cta`,
`font`, `logo`, `colors.primary`, `colors.background`), first write `$W/brand-kit.json` with this mapping, then put
`"brand_kit": "$W/brand-kit.json"` in creative.json. A file with none of them is already an editor kit: point
`brand_kit` at it directly.

| Suite key | Editor brand kit |
|---|---|
| `brand` | `name`, and the first item of `copy` |
| `handle`, `cta` | items of `copy` (exact spelling, so they are allowed graphic text) |
| `colors.accent` | `colors.accent`, `colors.key` and `colors.hi` (graphics; the caption key word, which styles 11–28 colour with `key`; MARKER's highlighter `hi`) |
| `colors.primary` | `colors.accent2` (buttons, chips, bars: the second colour) |
| `colors.background` | not used: each style owns its pages and backdrops |
| `font` | `fonts` with the bundled family id. Plus Jakarta Sans → `PlusJakarta`, DM Sans → `DMSans`, Space Grotesk → `SpaceGrotesk`: `{"body": id, "ui": id}` (captions, labels, UI text; add `"head": id` only when the buyer wants it on titles too). Instrument Serif → `{"serif": "InstrumentSerif", "accent": "InstrumentSerif"}` (one weight: never captions). Another family the editor bundles (ids in `assets/remotion/src/lib/fonts.js`) maps the same way; any other font → leave `fonts` empty and tell the buyer in one line that it can't be embedded. The style's `head`/`display` fonts stay: they are its look. |
| `logo` | not placed automatically; only as a `BRoll`/card when the buyer asks for it |
| `version` | dropped |

Editor-only keys already in the file (`name`, `copy`, `glossary`, `defaults`, `styles`, `style_overrides`, `fonts`,
other `colors`) are copied as they are and win over the mapped values. Contrast: the accent sits on footage and on
dark pages, so a dark accent (navy, black, deep brown) stays out of `accent`/`key`/`hi` (the style keeps its own)
and becomes `accent2` only when there is no primary; a near-white primary is not used as `accent2` (white text sits
on it). Say why in one sentence. If the stills show a brand colour fighting a style's own palette, keep the style's
colour for that style with `styles.<id>.colors` and say so in one line. Brand, handle and CTA
are the buyer's own words: use them where the video has room (`EndCard`, `LowerThird`, `NameStrip`), not as extra
text on a plain "potong jeda + subtitle" edit.

**A Preset Kreator** is loaded the same way: `node SKILL_DIR/scripts/preset.mjs brand <preset> $W/kreatorlab-brand.json
--skill video-editor` writes the suite keys plus the preset's editor settings (`defaults` with its style and look,
`styles`, `glossary`, `copy`) as one file, logo next to it; then map it exactly as **Using one** says.

**Saving one.** When the user gives brand details ("warna brand aku oranye #E2572B", "nama tokoku…", "CTA-ku
selalu…"), asks to save their settings, or says "simpan preset", save a **Preset Kreator** (`references/preset-kreator.md`
§4): the suite keys they gave at the top (`brand`, `handle`, `cta`, `colors.primary/accent/background`, `font` from
the four in `PRESET_KREATOR.md`, `logo`) and this skill's part in `gaya.video-editor`: `style`, `look`, `defaults` with the
settings this video actually ran with (`sound_effects`, `caption_style`, `visual_overlays`, `editing_intensity`,
`"colour": "original"`…), plus `styles.<id>`, `glossary`, `copy` when used. Deliver it with the video and tell them to
send it with every next video (it works in the other Kreatorlab skills too). An old `kreatorlab-brand.json` or
`brand-kit-*.json` keeps working as it is.

The planner merges: colours (`colors`, and per style in `styles.<id>`), bundled fonts only (`fonts`), their own words
(`copy` → allowed graphic text), `glossary`, and default settings (`defaults`: style, look, colour, sound_effects,
visual_overlays…; a creator who always wants their own colours gets `"colour": "original"` saved there). The user's
explicit request always wins over the kit.
A brand kit keeps one creator consistent across videos; the concept still makes each video different.

## Revisions ("di detik 5 ...", "zoom-nya kebanyakan", "musiknya kekecilan", "balikin yang tadi")

Read `references/revisi.md` on the first revision of a session: the full procedure, riwayat details and the
request → fix list (speed, transitions, zoom, colour, fillers, every pack and style family). The core:
1. **Snapshot first:** `node $S/riwayat.mjs simpan $W "<the buyer's sentence>"` before changing anything (`$W` = the
   style's work folder with creative.json, edit.json, transcript.json; several styles → each folder on its own).
2. Times the user mentions are on the **edited** timeline (`t:` refs). Find the element active at that time in
   `edit.json`, change only what was asked in `creative.json` (or `style_overrides`, or the custom component), re-run
   plan-edit.
3. Re-render: visual change in a short range → `render-video.py ... --redo 4-7` (only those chunks re-render);
   music/SFX/loudness only → re-run render (frames are reused); colour/grade → everything.
4. Look at stills of the changed part, re-verify, deliver as `v2`, `v3`… (outside the work folder) with a 1–2
   sentence report, without asking the style again.
"Balikin yang tadi" / "yang sebelumnya lebih bagus" → `node $S/riwayat.mjs pulihkan $W` (or `daftar $W`, then
`pulihkan $W <nomor>`), re-run plan-edit and the full render command (render chunks are not kept in the snapshot, so a restore re-renders the video; that is expected), deliver.
Revisions never change the buyer's voice or the source footage.
