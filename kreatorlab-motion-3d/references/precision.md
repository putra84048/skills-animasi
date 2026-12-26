# PRECISION — Premium 3D product cinematography, style 03

**In this package:** the shared core in `starter/src/core` (studio, post chain, keyframe tracks, easing) comes from this style's reference film AERO PRO, a fictional premium-earbuds film (24 s, 1080×1920, 60 FPS, original procedural geometry, textures, light and synthesized sound; no CAD models, image assets, samples or brands). There is no SDF/pebble geometry kit; build soft product forms from the core.

## Identity

Premium product cinematography: precision hard-surface modelling, truthful aluminium/glass/ceramic/silicone materials, a physically motivated macro camera, purposeful exploded views and seamless mechanical reassembly, restrained sound design. One product is the hero; every shot explains form, material or engineering.

## Act structure that worked (AERO PRO, adapt per product)

1. **First glimpse** — macro on a seam or shoulder with a highlight sweep, decisive pull back to the silhouette within ~1.5 s.
2. **Reveal** — slow three-quarter drift while the product turns; a mechanical event (magnet pop, hinge, status light).
3. **Release** — parts lift along their real axis first, then curve away; camera orbits with purpose.
4. **Engineering** — assembly axis tilted toward the lens; parts separate with even gaps; a few callouts pinned to silhouettes.
5. **Precision in motion** — one slow arc with falling elevation (true parallax).
6. **Reassembly** — inner parts seat first; glide → hover → magnetic snap; lid closes.
7. **Hero packshot** — lens defocus into a three-quarter composition; name + one line.

## Technique (from the AERO PRO source)

- **Studio:** procedural HDR light stage (PMREM softboxes, rim strips, graphite flags) as the only specular source (`softboxOnly`), bright cyclorama, soft key with contact shadows → `core/studio`.
- **Post:** MSAA → GTAO → bokeh DOF → restrained bloom → PBR Neutral → grade → `core/render/Post.tsx`.
- **Geometry:** signed-distance primitives with smooth booleans meshed by surface nets (organic shells), superquadric "pebble" shells cut at exact heights, filleted lathe profiles for turned parts. With the core only, use `Slab` (rounded hard-surface bodies) and `lathe` (turned parts); budget extra modelling for organic shapes.
- **Materials:** ceramic clearcoat, silicone sheen, anisotropic brushed metals, perforated grilles (`core/materials`).
- **Explode logic:** offsets derived from part extents with even gaps; the anchor part stays; every part moves further than the part it encloses; outer-first timing, reversed on reassembly — monotone ordering at every frame so parts cannot pass through each other.
- **Numeric gates:** a fit check (docked parts inside the cavity, internals inside the shell), a motion check (camera acceleration/jerk, lateral drift while docking = 0), screen-extent probes for edge clipping, hero-layout boxes in pixels.
- **Sound:** original synthesized score/SFX placed from the same timeline as the picture: the film declares its sound plan
  (`useSoundPlan`, see `production-kit.md` › Sound; `src/scenes/showcase/Showcase.tsx` is a small example) and the final
  is rendered with `--sound`.

## Avoid

Copied branded designs or trade dress (the earbuds genre is crowded with a famous silhouette — change proportions, case shape and details decisively), impossible overlapping parts, chrome hiding crude geometry, purposeless orbits, callouts that cover the product, loudness below target (AERO PRO delivered −15.8 LUFS; the standard is −14).

## New products

Every new product (compact speaker, bottle, camera, ...) needs its own geometry and believable component mechanics, never a recoloured earbud.

## HD look
PRECISION is built on the core, so the HD layer is opt-in per film, with HD as the film's default `look`:
- **Look**: core `<Post hd>` with a cool split tone on the shades only and the film's own contrast, **no rim** (on white or glossy products every stronger grade made them flat or cream); drift on the keyed camera via `drift()` from `src/core/hd/hd.ts` (aim ≈0.0026, sway ≈0.0022 of the distance, a new seed after a cut) — feed the same drifted pose to any callout projector so labels stay pinned. Keep the film's own tuned light stage. Studio options for macro products: `StudioLook.envTilt` (tilts the light stage to slide the overhead strip across tops) and `<Studio shadowMap={4096}>` (default 1024).
- **Final** (render profiles, [production-kit.md › Render profiles](production-kit.md)): `npm run render:final -- --comp=<Name>Final …` draws the final at its own size (1×) with SMAA as the last pass of the core `Post` — **kualitas standar**, the default. **Mode hemat** (the same without AO and depth of field) is chosen automatically on a lighter computer (≤ 8 GB RAM, or an estimate over 20 min). Only when the buyer asks for **kualitas maksimal**: `--hd` (KREATORLAB_QUALITY=maks) draws the twin `<Name>FinalHD` (the same component and props at 1.5×, `hdSize()` from `src/core/hd/hd.ts`: 1620×2880; wide `<Name>FinalWideHD` 2880×1620), downscales with lanczos and encodes x264 slow crf 14 + AAC 256k — keep registering the twin so `--hd` works. Relay the `PROFIL RENDER` line as one plain sentence ("Render sekitar 6 menit."). `--range=a-b` renders a clip (gate and scan on those seconds). What `--hd` adds is mostly cleaner fine specular lines and small label text.
- **Old look**: the film's `look="klasik"` path (no `hd`, no drift) = the v1.12 render. `--fast` = the default 1× path.
- **Cost**: the 1× final measured 3.3 s per film-second against 6.5 for the 1.5× draw (24 s film, before SMAA; SMAA adds little).

## Variasi
Each product gets its own film, but consecutive PRECISION films must not share one studio look. Before designing: `node SKILL_DIR/scripts/variasi.mjs lihat precision`; map the plan to the ledger keys — **dunia** (the product and its set: cyclorama, plinth, a material surface), **tata** (act structure and explode layout), **waktu** (light stage mood: `StudioLook` tint, key height, `envTilt`), **cuaca** (atmosphere: clean, haze, a light sweep — `-` when none), **palet** (product finish and backdrop colour), **kamera** (macro-first, orbit, axis-tilted explode…). Check with `variasi.mjs cek precision '<json>'` (≥ 3 keys different from each of the last 3 films) and give the film one **elemen** built only for it — a mechanical event of this product (a hinge, a magnetic dock, a status light) built with `Slab` / `lathe`. After delivery: `variasi.mjs catat precision '<json>'`.

## Landscape 16:9 (only when the buyer asks)
Portrait 9:16 stays the default. Follow [production-kit.md › Landscape](production-kit.md) (second pair of compositions from `PRESETS_WIDE`, directed for the wide frame, never a crop). For this style: the product keeps its share of the frame height; place it on one third with the type block beside it instead of above, spread exploded parts sideways, and keep the plinth and the tint pool centred behind the product.
⁠​​​‌​​‌​‌​‌​‌‌​​​​​‌​​​‌​​‌​‌‌​​⁠