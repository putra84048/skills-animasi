# Built-in worlds: coast, kos, mind

Open when staging in `coast`, `kos`, or the `mind` studio. Keyword choice: lighthouse, sea, fishermen, keeper, storm (waves, wind and thunder by sound; no rain), coast, island, boat → `coast`. Boarding house, bedroom, corridor at night, roommates, "kos", dorm, front yard/terrace → `kos`. Brain, perception, memory, "why do we…" explanations → `mind` (any world).

## coast

A rocky headland with a red-and-white lighthouse, the keeper's cottage and the open sea (Indonesian coast). **Times:** `night` · `dusk` · `dawn` · `day`.

Set props (0…1 unless noted; change per scene/beat with `set`): `beam` 1 — lighthouse lamp turning, beams sweep the sea (0 off, 1 on); `lamp` 1 — oil lamp in the cottage + porch light (0 off, 1 on); `seaLight` 0 — the light far out at sea (0 none, 1 bright), it bobs and seems to blink; `boat` 0 — the fishing boat under the sea light is revealed and lit (0 hidden in the dark, 1 clearly visible); `fog` 0.3 — sea fog (0 clear, 1 thick; the sea light gets a big halo); `waves` 1 — swell height (0.5 calm, 1 normal, 1.6 rough); `door` 0 — cottage door (0 shut, 1 open).

### place `cliff` — exterior
The headland outside: lighthouse, keeper's cottage, bench and fence at the cliff edge, the open sea below. Footsteps: grass. Ambience: coast.
Marks: `cottage-door` (outside the cottage door), `lighthouse-door` (at the lighthouse door), `path` (on the path between the buildings, facing the sea), `edge` (at the fence on the cliff edge, facing the sea), `edge-left` (further left along the fence), `bench` (the bench facing the sea, sit) · seat.
POIs: `sea`, `light`, `horizon`, `boat`, `lighthouse-top`, `lighthouse`, `cottage`, `cottage-window`, `cottage-door`, `bench`, `moon`.

### place `gallery` — exterior
The balcony around the lamp room at the top of the lighthouse, railing, the sea far below. Footsteps: metal. Ambience: gallery.
Marks: `gallery-sea` (at the railing facing the sea), `gallery-left` (railing, left side), `gallery-door` (by the lamp-room door).
POIs: `sea`, `light`, `horizon`, `boat`, `lamp`, `cottage`, `below`.

### place `cottage` — interior
Inside the keeper's cottage: desk with logbook, oil lamp and radio under the sea window, bed, door. Footsteps: wood. Ambience: cottage.
Marks: `desk` (the chair at the desk, facing the window, sit) · seat, `window` (standing at the window), `door` (just inside the door), `middle` (middle of the room), `bed` (the bed, lie/sit up/wake) · bed.
POIs: `sea`, `light`, `horizon`, `boat`, `window`, `logbook`, `lamp`, `radio`, `door`, `bed`.

### place `sea` — exterior
Out on the water near the fishing boat (outrigger perahu with a lamp pole); the headland far behind. Footsteps: wood. Ambience: sea. No marks (no people on the water in this version).
POIs: `boat`, `lamps`, `lighthouse`, `cliff`, `horizon`.

Coast notes: night is the signature — moon glitter on the sea, lighthouse beams sweeping, fog halos. `seaLight` is a distant light (it blinks as swells hide it); `boat: 1` reveals the outrigger fishing boat that carries it (best at `dawn`/`day` in place `sea`). Long-lens shots from the cliff or through the cottage window find the sea light automatically when you `show: "light"`.

## kos

An Indonesian boarding house (kos): bedroom, long hallway with seven doors, the front yard (from Dunia Nabel EP01). **Times:** `night` · `day`.

Set props: `door` 0 — the bedroom door (0 shut, 1 wide open); `tubes` 0 — hallway ceiling lamps (0 off — moonlit, 1 on); `fan` 1 — the standing fan in the bedroom turning (0 off, 1 on); `vent` 0 — the loose vent flap at the end of the hallway rattles (0 still, 1 rattling); `coat` 1 — the long black raincoat hanging at the end of the hallway (0 gone, 1 there); `pile` 0 — clothes piled on the desk chair (0 none, 1 a pile that looks like someone sitting); `gudang` 0 — the storage-room door at the end (0 shut, 1 open).

### place `room` — interior
A small kos bedroom: bed under the window, desk with an LED clock, standing fan, wardrobe, door to the hallway. Footsteps: tile. Ambience: room.
Marks: `bed` (the bed, lie/sleep/wake/sitUp) · bed, `desk` (the desk chair, sit) · seat, `door` (inside the door, facing it), `window` (at the window), `middle` (middle of the room).
POIs: `door`, `window`, `clock`, `fan`, `bed`, `desk`, `socket`, `wardrobe`.

### place `hall` — interior
The long kos hallway (16 m), room doors left and right, ceiling tube lamps, CCTV at the entrance; at the far end: gudang door, vent, raincoat on a hook, small window, water dispenser. Footsteps: tile. Ambience: hall.
Marks: `entrance` (just inside the entrance, facing down the hallway), `room-door` (outside room 2's door, facing it), `middle` (halfway down, facing the end), `near` (a step closer to the end), `dispenser` (at the water dispenser), `end` (at the end of the hallway), `switch` (at the light switch on the left wall; reach → switch, then set tubes: 1).
POIs: `end`, `coat`, `vent`, `small-window`, `switch`, `dispenser`, `entrance`, `cctv`, `lamp`, `room-door`, `door-1`, `door-2`, `door-3`, `door-5`, `door-6`, `door-7`, `door-8`.

### place `yard` — exterior
Outside the kos: front yard, terrace lamp over the entrance, low gate, the street with a sodium lamp, a parked scooter. Footsteps: stone. Ambience: outdoor.
Marks: `terrace` (on the terrace, facing the gate), `terrace-in` (on the terrace, facing the entrance), `yard` (in the yard, facing the house), `gate` (inside the gate, facing the house).
POIs: `kos`, `entrance`, `gate`, `street`, `terrace-lamp`, `sky`.

Kos notes: the hallway at night is moonlit through a small window at the far end; `tubes: 1` switches the ceiling lamps on (the "lights on, it was nothing" moment) — stage it as `walk` to mark `switch`, `reach` with `target: "switch"`, then `set: { "tubes": 1 }` on the next word. The raincoat on the hook (`coat`) reads as a dark figure from the middle of the hallway. The bedroom has a bed (`lie/sleep/wake/sitUp`), a desk chair (`sit`), a fan (`fan`) and a window.

## mind (every world) — studio

Studio: the glass brain floating in a deep-blue neural space (any world) — for explaining perception, memory, fear. Footsteps: carpet. Ambience: studio. POIs: `brain`, `front`, `top`, `back`, `left`, `right`. Use for 1–3 short explanation beats with `ui` (callouts on `front`/`top`/…, cards, steps), mood `science` (no letterbox). Use the studio only where the script is about the brain/thoughts, briefly — explain with the story's own world otherwise.
