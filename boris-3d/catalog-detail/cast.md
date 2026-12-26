# Catalog detail — Cast

Full cast table, look-object fields, tops/hair/hats lists and rim colours. Open when choosing a character id or building a custom look.

Dumped from the engine registries on 2026-10-23; this detail was split out of the catalog index. When this detail and the engine disagree, the engine wins.

---

## 2. Cast (`S.char(id)`; `'main'` = the project's main character)

| id | who |
|---|---|
| `you` | the blue-hoodie "you" hero (default main character) |
| `rae` | the red-hoodie hero (any age: rae@kid, rae@small) |
| `pip` | little sister: top-knot with a teal bow and hair clip, plain black body |
| `nora` | mother: round glasses and a cream knit scarf |
| `vera` | mother: teal coat-dress with a yellow belt, bun with long hair |
| `hal` | father: grey suit, blue tie, white cuffs, watch |
| `gus` | father: blue track jacket, yellow headband |
| `bree` | girl: pink hoodie, top bun |
| `krane` | villain: bald, brown moustache, lab coat over a brown vest |
| `sterling` | boss: navy suit, slicked hair, dark tie |
| `remy` | call-centre worker: curly hair, headset, ochre jacket with an ID card |
| `walt` | old man: fedora, round glasses, white moustache, tan trench coat |
| `edna` | old woman: grey hair with a bun, round glasses, cream scarf |
| `dale` | coach: green hoodie, navy flat cap, whistle |
| `kit` | small kid (about 5): red hoodie, a hair tuft |
| `teo` | kid (about 10): yellow t-shirt, red cap |
| `zed` | kid: green t-shirt, orange beanie |
| `lulu` | small girl: pigtail buns, purple dress |
| `ada` | doctor: teal scrubs, ponytail |
| `ivy` | scientist: lab coat, square glasses, bob hair |
| `tess` | teacher: yellow dress, top bun |
| `june` | young woman: white dress, long hair |
| `flynn` | builder: yellow hard hat, orange t-shirt |
| `cody` | rancher: cowboy hat, denim shirt |
| `sam` | graduate: gown and mortarboard |
| `ozzy` | prisoner: grey striped robe |
| `bo` | cook: white toque, red t-shirt, white apron |
| `max` | police officer: blue uniform, star badge, navy cap |
| `abe` | grandfather: white hair, glasses, brown sweater |
| `nell` | office worker: white shirt, red tie, ponytail |
| `jax` | teen: purple hoodie, headphones |
| `rook` | armoured guard: helmet with a green visor, no face (repeat for squads) |
| `extra`, `extra-warm`, `extra-grey`, `extra-night` | faceless background people (purple, warm crowds, grey memory, night) |

Ages: `adult`, `teen` (0.9x), `kid`, `small` (about 5), `elder` (adult body + the old person's props): `'id@kid'`.

A look object (`S.char({ ... })` or `{ base: 'id', ...changes }`): `name`, `age`, `outfit: { top, color, color2, pants,
shoes, watch: 'L' | 'R' | 'both', cuff, pocket, strings, hood, tie, belt, badge, lanyard, whistle, apron, hem, sleeves,
inner }`, `hair`, `hairColor`, `hairAcc`, `hat`, `hatColor`, `glasses: 'round' | 'square'`, `moustache: 'brown' |
'white'`, `clip` (colour), `scarf` (colour), `rim`, `face` (default expression), `handStyle: 'glove' | 'flat'`,
`cast: 'L' | 'R'` (a white plaster cast on that forearm: every framing, close-ups and that side's hand inserts),
`sling: true` (the cast arm in a pale-blue sling across the chest; holds and gestures use the other hand), `castColor`,
`slingColor`. Per shot: `S.char('abe', { cast: 'L', sling: true })`; for a whole stretch, one look in models.js
(`export const ABE_HURT = { base: 'abe', cast: 'L', sling: true }`).
- tops (`outfit.top`): none, hoodie, tee, tank, sweater, shirt, suit, jacket, track, coat, labcoat, dress, coatdress,
  skirt, robe, gown, scrubs, apron, uniform, armor, vest.
- hair: tuft, topknot, topbun, bun, bunlong, buns, ponytail, ponytail-top, bob, long, curls, afro, spikes, grey, greybun,
  white, bald, slick.
- hats: cap, beanie, hardhat, cowboy, fedora, flatcap, headband, gradcap, helmet, headset, headphones, toque, beret,
  crown, bandana, party.
- rim colours (`RIG.RIMS`, a place sets its own): warm #f8ba74, sunset #f5a85f, amber #e1995b, peach #e09a85, evening
  #de977c, salmon #dfa093, night #8dc6f2, cool #97cbf8, white #dfe6f5, grey #c9c6cf, pink #f0a0b8, green #9fe0b0.
- Identity rule: one saturated signature colour on the top + at most 1-2 accessories; the same look in every shot.

