# Custom components, brand kit, background removal and Cutout — creative.json detail

Detail for `../creative-plan.md`. Open when writing a custom component, converting/applying a brand kit, putting text behind the speaker, or using Cutout.

---

## Custom components (creative mode)

For the video's signature image when no library element shows it: write a component in the work folder, list it in
`custom_components`, and use its export name as `type`. Rules, contract and examples: `../custom-components.md`
(worked: `../../assets/custom-examples/SceneCrowd.jsx` - crowd or pair of silhouettes with search bars above their heads,
`ScenePriceTag.jsx` - a price tag that drops and swings with a stamp). Time refs in any `...At` key and in `items[].at`
are resolved; `prompt` + `typeAt` hides captions while the quote types.

```json
{"type": "SceneCrowd", "scene": true, "mode": "pair", "start": "w:40-0.05", "end": "w:58-0.1",
 "items": [{"role": "you", "text": "kamu", "at": "w:41"}, {"role": "other", "text": "orang yang kamu suka", "at": "w:43"}],
 "heartAt": "w:46", "barAt": "w:49", "prompt": "cara tahu dia suka kita balik", "typeAt": "w:52", "typing": 1.05,
 "cues": [{"at": "w:46", "kind": "pop"}, {"at": "w:52", "kind": "typing", "until": "w:52+1.05"}]}
```

## Brand kit

`"brand_kit": "<path>"` merges a creator's saved identity (schema `../../assets/examples/brand-kit.example.json`): `colors`
(all styles) and `styles.<id>.colors` (per style), `fonts` (bundled family ids only, e.g. `PlusJakarta`, `DMSans`,
`InstrumentSerif`: the full list is in `../../assets/remotion/src/lib/fonts.js`; a display name like "Plus Jakarta Sans" is
not an id), `copy` (their own words, allowed in graphics), `glossary`, `defaults` (style, look, sound_effects,
visual_overlays, …). Precedence: style defaults < brand kit < creative.json < what the user asks now.
The buyer's suite file `kreatorlab-brand.json` (or an older `voynann-brand.json`) uses other keys: convert it to this
schema first (SKILL.md → "Brand kit", mapping table) and point `brand_kit` at the converted file.

## Background removal: text behind the speaker, Cutout

The engine cuts the speaker out of the frame with a local person matte (no API), only for the seconds that need it,
and draws the person again **above** two extra layers:

- `"layer": "behind"` on any overlay (usually a `KineticTitle`) → the text sits on the wall and the speaker's head
  and shoulders pass in front of it - the Reels "text behind subject" look. Make the word **wider than the head**
  (one word, 250–320 px, IMPACT `Anton`/EDITORIAL serif) and place it so the head covers only the lower third of
  the letters (y ≈ 280–340 in `talk` framing). Ink text on light walls, paper text on dark ones. The face-cover lint
  skips this layer on purpose - check readability on the stills.
- `Cutout` overlay → for a beat the background is replaced and the speaker pops forward with a white sticker outline:
  `{"type": "Cutout", "start": "w:74", "end": "w:81-0.15", "bg": "color" | "blur" | "dim", "color": "accent2",
  "color2": "#4A2FD8", "pattern": true, "outline": 12, "outlineColor": "#FFFFFF", "pop": 1.04}`. Use it on a
  payoff/reveal (1.5–3 s), at most twice per video; stickers/titles placed around the head read beautifully on it.

Cost: ~1 s of compute per footage frame (30 fps masks, cached, resumable; stills compute only what they show).
Keep the total under ~6 s of footage. Works on full-frame shots only (cards/split are skipped). Optional
`"matte": {"fps": 24}` lowers the cost. If the model can't be downloaded the render continues without the cut-out.

