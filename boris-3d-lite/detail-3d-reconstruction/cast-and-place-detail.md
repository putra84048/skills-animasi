# Cast primitives + real-place detail — 3D reconstruction

Open when building mannequins from primitives or fetching/baking a real place.

## Bodies (primitive dimensions, 1.80 m male)

- **Bodies:** male 1.80 m, female 1.68 m: a CC0 rigged mannequin (a universal animation library such as Quaternius, or a CC0 character pack), recoloured. From primitives for 1.80 m: head egg 0.22 h × 0.16 w × 0.20 d; neck r 0.05 × 0.10; chest rounded box 0.36 w × 0.30 h × 0.22 d, shoulders at 1.48 m; pelvis 0.34 w × 0.18 h, hips at 0.94 m; upper arm r 0.045 × 0.29, forearm r 0.04 × 0.26; hand a 0.09 × 0.18 × 0.03 paddle with a thumb and a hinged finger block (2.5 cm thick); thigh r 0.075 × 0.44, shin r 0.055 × 0.42, foot 0.10 × 0.07 × 0.26. Joints are separate darker spheres. Female: scale 0.933, shoulders 0.32.

## Getting a real place (full method)

1. **Box:** the event's coordinates, square of half-side 2–9 km (7.5 default), fetched 8% larger. km around the centre: x = (lon − lon0) × 111.32 × cos(lat0), y = (lat − lat0) × 110.57; world = (x, height, −y).
2. **Elevation:** free Terrarium tiles (open AWS Terrain Tiles: SRTM, GMTED, ETOPO) `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`, zoom 13. Height m = R × 256 + G + B / 256 − 32768. Tile x = (lon + 180) / 360 × 2^z, y = (1 − asinh(tan(lat)) / π) / 2 × 2^z. Stitch, crop, smooth about 30 m. Water flattened to its level, seabed 10 m below.
3. **Layers:** Overpass API (`https://overpass-api.de/api/interpreter`, a public mirror as fallback, 4–6 retries with growing waits, generic User-Agent), `[out:json][timeout:120]; <query>(south,west,north,east); out geom;` per layer: coast `natural=coastline`; water `natural=water` + `waterway=riverbank`; rivers `waterway~river|stream|canal`; roads `highway~motorway|trunk|primary|secondary|tertiary`; parks `leisure=park`, `landuse=forest`; airport `aeroway~runway|taxiway|apron|terminal|hangar`; buildings `way["building"]` (box under 2 km in city centres).
4. **Texture** 4096 px: land × (1 + 0.05 × normalised height) + north-west hillshade clamped so it never clips; rivers 14 / streams 4 px; roads 7 / 6 / 4 / 3 px by class; runways at real width with a 30 m on / 20 m off centreline; 8% edge fade into the room colour. Bake both palettes. Keep a 512×512 int16 height grid.
5. **Terrain:** a plane of 256–512 segments, y = height × 1.6 (km units), smooth normals, receives shadows.
6. **Buildings:** extrude footprints; height = `height` tag, else `building:levels` × 3.2 m, else 9 m (estimates: say so in the description); ×2 on map shots; walls flat-shaded, foot vertex colour 0.86–1.0 at the top; base sunk 3 m under the footprint's lowest ground point.
7. **Credit:** "Map data (c) OpenStreetMap contributors, ODbL; elevation: AWS Terrain Tiles (SRTM and others)".
