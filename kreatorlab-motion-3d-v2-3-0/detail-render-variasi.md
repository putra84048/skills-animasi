# Detail: render profile & variety — Kreatorlab Motion 3D

Buka dengan `muse.read` sebelum render final (profil render standar/hemat/maks, perkiraan waktu ke pembeli, perilaku QA gate) dan setiap kali memilih world/set/lokasi baru (variasi antar-film).

## Render profile: fast on every computer, same quality on a phone (v2.0.0)

A buyer's MacBook Air rendered for hours: the old final drew every frame at 1.5× and downscaled it. Now every style's
final script picks a **render profile** for the computer it runs on (`scripts/perangkat.mjs`, copied into every project):

| profile | what it renders | when |
|---|---|---|
| **standar** (default) | the delivery size (1080×1920 @ 60) with SMAA edge smoothing as the last pass and a high-quality encode — about 2× faster than the old HD final and practically identical on a phone | normal computers |
| **hemat** | standar without the heaviest optional passes (ambient occlusion, depth of field); one browser tab on 8 GB machines | chosen automatically on ≤ 8 GB RAM, or when the estimate for standar is over 20 minutes |
| **maks** | the old supersampled HD final (1.5× + downscale) | only when the buyer asks for "kualitas maksimal" (`--hd`, or `KREATORLAB_QUALITY=maks`) |

- Before the final the script renders the first second, prints `PROFIL RENDER: …` and `PERKIRAAN RENDER: …`. Tell the
  buyer once, in one plain sentence: "Render videonya sekitar 8 menit." (on a light computer add: "laptop kamu agak
  ringan, jadi aku pakai mode hemat supaya cepat selesai"). Never name profiles, passes or tools.
- The QA gate remembers a PASS: a final right after a passing preview of the same story does not render the preview
  again. A CHECK verdict ("ok: …") written for a designed change carries over when its time shifts a few frames.
- SMAA works only at delivery size (≥ 1080 px): previews — which the QA gate scans — render exactly as before.
  PIXELSTORY keeps pixel-sharp frames (no smoothing).
- Per-style details (what hemat turns off, the exact flags): the style's reference.


## Variety: no two films of a style look alike

Buyers make many films in one style; the places, light and colours must not repeat. For every style that chooses a
world, set or location (all but a running series):
1. Before choosing it: `node SKILL_DIR/scripts/variasi.mjs lihat <gaya>` (the last films of this style on this
   computer and what to avoid; a fresh seed).
2. Plan it so it differs from **each of the last 3** films in at least 3 of: world/set · layout · time of day · weather ·
   palette/costume colours · camera signature, and give it **one original element** built only for this story (a hero
   prop, a landmark, a creature, a set piece — each style's reference says how). Check: `variasi.mjs cek <gaya> '<json>'`
   (exit 3 = too similar: change what it names).
3. After delivery: `variasi.mjs catat <gaya> '<json>'`.
- A series (NEGERI days, NEKAT parts, "part 2" of any style) stays consistent on purpose: pass `"seri": "<name>"`.
- A Preset Kreator: variety works only inside its `boleh_beda`; what the preset fixes (a recurring character or set in
  `ciri_khas`, the opening and closing) is not repetition. When the preset fixes the world itself, pass
  `"seri": "preset-<nama>"`.
- The ledger is a small file in the buyer's home folder; it never leaves the computer. Never mention it to the buyer.

