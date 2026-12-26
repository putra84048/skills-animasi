# Segment Zero style: The Skill — €29,90

Paket kecil Coded Shorts. Isinya plugin Claude Code `segment-zero-style` v1.2.0
plus dua film yang bisa langsung diputar sebagai patokan kualitas.

## Isi paket

| File | Ukuran | Apa ini |
|---|---|---|
| `segment-zero-style-v1.2.0.zip` | 9,36 MB | Plugin-nya. 464 entry: 7 skill + production engine + asset library |
| `demo/demo-shot.mp4` | 11,3 MB | Demo shot 4,63 detik, kualitas final — patokan "ini standar kualitasnya" |
| `demo/golden-spike.mp4` | 34,7 MB | Episode contoh jadi, 17,43 detik, tanpa voice |

## Install

```
/plugin marketplace add C:\path\ke\segment-zero-style-v1.2.0
/plugin install segment-zero-style@segment-zero-style
```

Atau fallback: extract ZIP, copy 7 folder dari `plugin/skills/` ke
`C:\Users\<kamu>\.claude\skills\` supaya jadi `~/.claude/skills/sz-start/SKILL.md` dst.

Lalu buka folder channel kosong dan ketik:

```
/sz-start
```

## Isi plugin

**7 skill** — `sz-start` (16,7 KB), `sz-visual` (20,1 KB + CATALOG 38 KB), `sz-story`,
`sz-niche`, `sz-sound`, `sz-publish`, `sz-setup`

**Production engine** — ~250 modul three.js:
- `props/` — Tiger, T-34, KV-2, Panzer IV, Bismarck, lokomotif express/freight, armada, mobil, senjata
- `sets/` — kastil, newsroom, lab, polder, harbour, sea, alpine, desert range, war room, datacenter, hq, winter front
- `cast/` — rig karakter + 87 kostum + crowd
- `world/` — 50 sky
- `materials/lib.js` (72 KB), `kit/` (sparks, dust, weather, transitions, x-ray)

**look_pack** — 32 gambar style reference

**tools** — `render.mjs` (32 KB, pipeline still → animatic → MP4), `framecheck`, `camcheck`,
`lookcheck`, `grid`, `new-episode`

## Syarat

- Claude Code
- Node.js ≥ 20, ffmpeg (libx264 + aac + loudnorm), Python ≥ 3.11, Chrome
- **three@0.170.0** — dipatok. Versi lebih baru langsung mati:
  `ERROR: 'unpackRGBAToDepth' : no matching overloaded function found`
- ~20 GB disk

## Render episode contoh

```
node tools/new-episode.mjs my-film --example golden-spike
node tools/render.mjs episodes/my-film/index.html --q "s=1" --out out/my-film.mp4 --t0 0 --t1 17.43
```

`s=1` = preview cepat (~0,25 s/frame). `s=2` = kualitas final (~4,5 s/frame, sabar).

## Yang TIDAK termasuk di tier ini

Coded Shorts Studio (app), video course "What makes these Shorts work" (10 menit),
PDF guide, dan satu jawaban personal — itu semua baru ada di tier €69.
