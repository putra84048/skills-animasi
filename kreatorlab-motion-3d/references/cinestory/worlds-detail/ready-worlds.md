# Ready-made worlds and library objects

Finished, tested sets shipped in every CINÉSTORY project (`worlds/*.world.json`). Open when the script really is in one of these kinds of places, or when naming a reusable library object. Listing: `node scripts/worlds.mjs`; detail per world: `node scripts/worlds.mjs <id>` prints every place with its marks, seats/beds, objects (targets), doors and set props. In `story.json`: `"world": "<id>"`. Adapted copies go to `stories/<id>/<name>.world.json` (see `../worlds.md` choice order); the variasi ledger counts the same ready world used as-is as the same `dunia`.

| world | places | times | for |
|---|---|---|---|
| `rumah` | `ruang-tamu` (sofa, TV, family photo, front door), `dapur` (stove, fridge, dining table), `kamar` (bed, wardrobe, study table), `lorong` (long back corridor, old wardrobe at its end, bathroom + back door), `teras` (terrace, yard, gate, the lane) | night, day, dusk, dawn | family, home, a knock at the door, a parcel, night at home, horror at home (the wardrobe in the corridor, the bathroom door) |
| `sekolah` | `kelas` (blackboard, teacher's desk, 12 desks, KELAS 8B door), `koridor` (veranda corridor, mading, lockers), `lapangan` (field, flagpole, class blocks) | day, dusk, night | school days, exams, a teacher, bullying (words, looks, the aftermath — no fights), school horror |
| `kantor` | `kantor` (open-plan floor, 23 desks), `pojok-printer` (main desk, printer, CCTV monitor, meeting-room door), `cctv` (fixed CCTV view) | night, day, dusk | work, overtime, a boss, office mystery / horror |
| `minimarket` | `toko` (checkout + QRIS, shelves, glass door), `jalan` (pavement, the street, shops across) | day, dusk, night | shopping, money, prices, a cashier, a street at night |
| `perpustakaan` | `ruang-baca` (shelves, reading tables), `taman` (park path, benches, lamps) | day, dusk, night | reading, studying, a quiet park |

Library objects (`library/objects/`, every film can use them): homes — `sofa`, `coffee-table`, `tv-cabinet`, `dining-table`, `kitchen-counter`, `fridge`, `bed`, `wardrobe`, `standing-fan`, `shoe-rack`, `wall-photo`; schools — `school-desk`, `school-chair`, `blackboard`, `locker-row`, `notice-board`, `flagpole`; offices — `office-desk`, `office-chair`, `desk-monitor`, `laptop`, `office-printer`, `filing-cabinet`, `meeting-table`, `whiteboard`, `wall-clock`, `cctv-camera`, `cctv-monitor`, `potted-plant`; shops — `counter`, `store-shelf`, `qris`, `cash`; park library — `bookshelf`, `reading-table`, `wooden-chair`, `park-bench`.
