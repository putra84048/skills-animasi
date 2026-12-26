# Picture list (stage 6)

## Where from
- **Wikimedia Commons**: most historic photos, engravings, paintings and maps. `tools/pictures.mjs` reads each file's licence; it accepts "Public domain", "CC0" and "No restrictions".
- **Library of Congress**: huge photo archive; accepted when the item says "No known restrictions on publication". Its API sometimes refuses automated requests; then use Commons (many LoC photos are mirrored there) or download by hand from loc.gov and add the file as `manual`.
- **Public domain in the US** covers works published in 1930 or earlier. Photos by government agencies (US) are usually public domain too. Check the licence line; don't assume.

## How
1. For each `print` in `doc.json`: `node tools/pictures.mjs search "<subject> <year>"`. Try the photographer's name, the place, the ship or the event.
2. Prefer **FREE**, over **1,500 px** on the long side, and a picture that shows exactly what the sentence says.
3. Add it to `pictures.json`:
   ```json
   [{"name": "molasses_street.jpg", "commons": "File:BostonMolassesDisaster.jpg"},
    {"name": "el_train.jpg", "commons": "File:Boston 1919 molasses disaster - el train structure.jpg"},
    {"name": "my_scan.jpg", "manual": "Own scan of a 1919 newspaper, public domain (published 1919)"}]
   ```
   A Library of Congress item: `{"name": "…", "loc": "https://www.loc.gov/item/<id>/"}`.
4. `node tools/pictures.mjs fetch projects/<slug>`: downloads each picture, records its size and licence, writes `CREDITS.md`, and lists anything missing or low resolution.

## Rules
- No AI-generated pictures of real people or real events shown as if real. If you have no picture for a beat, use a `date`, `plate`, `quote` or `counter` instead, or a breather.
- Paste the `CREDITS.md` table (or its sources) into the video description.
- File names: lowercase, underscores, `.jpg` or `.png`.
