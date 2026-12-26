# MERINDING detail — full cast, sets, phone/Sapa components, sound, render cost

Open with `muse.read` before building MERINDING in depth: `Remaja` props/`MRD_CAST`, kos/corridor/door/peephole sets, phone components and anchors, caption/transition rules, SFX/score plan fields, landscape reframing, measured render cost, full pitfalls, reference-episode breakdown.

## MERINDING — cartoon horror with a phone (v2.1)

**Look.** Teen / kos / school horror told as a polished flat cartoon with the phone as a second stage. A night-blue
world in posterised bands (sky `n0 #070A18` → `n1 #0C1230` → `n2 #131B40`, walls `#26305F`/`#2C3668`, floor `#1E2550`)
lit by warm practicals (amber `#FFC25A`, lamp `#FFB347`, moon `#E9E6FF`) and rain everywhere (`rain #A9B8EE` streaks,
splashes, drops running down glass). Environments are outline-less flat shapes with one hard shade band; only the cast
carries an ink outline (`ink #0B0E1F`), so the people always pop. The scare colour is red (`red #FF3B4E`, `redDk
#B8162C`), the dread colour purple (`dread #7552E0`). The phone runs an ORIGINAL dark group-chat app, **Sapa** (slate
`#0E121A`/`#161B26`/`#222A39`, amber accent `#F5B83D`, crescent-bubble icon, moon-dot wallpaper) — never WhatsApp's green,
logo, ticks or doodles. More playful than SENYAP/PELITA (a cartoon face that sweats and trembles, "TOK." on a knock) but
the frame stays dark and the beats land like a horror short. Palette const `MR` (+ `MR.ui` for the app).

**Pick it when** the horror happens to a young person in a kos, a dorm, a school or on their phone: group chats with a
member who should not exist, messages from an unknown number, a deleted message, "sedang mengetik…" at midnight, a rule
of the kos or the school, a knock on the door, a peephole, a light that goes off. Signals: kos, kamar, grup, chat, pesan,
HP, notif, jam dua belas, lorong, pintu, diketuk, lubang pintu, "nomor tak dikenal", sekolah, asrama. HOROR formula
(`shared/naskah/formula.md` §13, MERINDING tempo ±2.1 words/s). MERINDING vs **SENYAP**: city night told with silent
silhouettes and long holds → SENYAP; a reacting cartoon teen + a phone → MERINDING. vs **PELITA**: village folklore in
an oil-lamp shadow play → PELITA. vs **CHAT**: a scam or a comedy lived on the phone (bright bedroom, "Obrol") → CHAT; a
ghost story where the phone is one of two stages → MERINDING.

**Type.** `'Mrd Head'` = Baloo 2 (captions 64 px 800 with a thick ink stroke, tags, headers, the notice), `'Mrd UI'` =
Inter (everything inside the phone: bubbles 32 px 500, header 33 px 800, lock clock 196 px 300), `'Mrd Title'` = Bebas
Neue (the BERSAMBUNG… card only). Render `<MerindingFonts />` once and call `useMerindingFonts()` (holds the frame until
all three are loaded); render nothing but the background until it returns true.

**Cast and sets.**
- `Remaja` (`cast.tsx`): the round-headed teen (head ≈ 300 px, big round eyes, hoodie with drawstrings + kangaroo pocket).
  Origin = the seat point between the hips; head centre (0, −470). Props: `look` (an `MrdLook`), `mood` calm · smile ·
  laugh · tired · curious · suspicious · uneasy · scared · terror · shock, `pose` phone · phoneUp · type · down · mouth ·
  cheeks · hug · reach, `sit`, `view` front | back, `gaze [x, y]` (−1..1), `lid` (blink), `sweat`, `tremble`, `pale`,
  `dread`, `glow` (phone light on the face), `dark` (room light off), `turn`, `tilt`, `lean`, `sx/sy`, `gulp`, `talk`
  (smooth mouth flap), `uid` (unique), `seed`. Helpers in `kit.tsx`: `blinkAt(t, seed, extra)` (irregular 0.13 s
  blinks), `darts(t, times, seed, home)` (eye darts that snap in 0.07 s and hold), `tremble(t, amt)`, `kick`, `punch`.
- `MRD_CAST`: `raka` (teal hoodie, messy hair), `sari` (ponytail, berry hoodie), `dini` (hijab), `bima` (glasses),
  `nadia` (bob, t-shirt), `buRatmi` (the kos owner: daster, grey bun, older eyes). `MrdCastSheet` = lineup for the buyer
  ("KARAKTER BISA DIGANTI"). Declare the episode's cast in ONE `CAST` object. `LapLaptop` = a laptop on a seated lap.
- Sets (`sets.tsx`, world coordinates, draw inside `<Stage xf={camXf(fr, pose, t, opts)}>`):
  `KosFacade` (world 2600×2000: a two-storey kos in the rain, rooms 1–6 with numbered doors, balcony railing, side stairs,
  roof sign "KOS MELATI · PUTRA · KAMAR 1–6", water tank, a rooftop shed with a 7th little window `attic` that can glow
  red, street lamp, wet street with reflections; `lit[6]`, `flicker`, `shadowIn`, `strikes` = lightning),
  `KosRoom` (world 2600×2000: rain window with curtains, bed with the seat at `ROOM_SEAT` (1300, 1320), desk + lamp +
  laptop, wall clock `clock [h, m]`, door left with peephole, lever handle `handle`, light seam `seam` and two shadow
  `feet`; `lamp` 1 → 0 switches the room to night tone and moonlight; `shadowOf` throws the seated character's shadow on
  the wall; `sleeper` 0..1 = someone asleep under the blanket behind the seated character — only a tuft of hair shows), `Corridor` (3-D one-point kos corridor: doors left, railing + rain right, three tube lights `tube` /
  `flicker`; `dusk` = a warm flashback version), `DoorClose` (the inside of the door, close: `handle`, `rattle`, bolt,
  peephole, `seam`, `feet`), `Peephole` (screen-space fisheye lens on the corridor: every edge bent by `fisheye()`,
  `open` irises it, `pan`), `Notice` (the kos rules on kitchen tiles; `printed` = the ordinary rules, `rule` = 2–3 red-marker lines written on with
  `w` [per line 0..1] (or `w1/w2`), the word JANGAN set bigger and underlined `under`, `ring`), `SleepBed` (top view of a
  bed: pass a `<Remaja mood="tired" pose="down" lid={1}>` as `face`, the phone beside the pillow `phoneLit` / `buzz` —
  also the "photo" of someone asleep), `PhoneFaceDown` (a hand holding the phone screen-down: `buzz`, `leak` = the lit
  screen glowing round its edges), `WallClock`, `WorldTag` (amber/red pill on a leader line: "KAMAR 6", "00:00 · TIDUR").
- Phone (`phone.tsx`): `PhoneShell` (device + a cartoon hand holding it, `thumb` = screen point the thumb reaches (it comes
  up from below, fixed length), `press`, `tremble`, `light`), `phoneAnchor(fr)` (portrait (540, 806) s 1 — phone y
  176–1436; landscape (1400, 520) s 0.66), `StatusBar` (low red battery), `LockScreen` + `BigClock` (digit roll 23:59 →
  00:00), `Notif`, `GroupHeader` (sub line or "<name> sedang mengetik…" in red), `PinnedBar` (the rule, `hi`), `Feed` +
  `FeedItem` + `feedLayout` (typing dots → pop, auto-scroll, `goneAt`, per-row `glitch` windows), `MBubble` (`unknown`
  red "~ name +62 8•••", `scary` red rim, `deleted` "Pesan ini telah dihapus"), `TypingBubble` (`out` = typing on YOUR side — a FeedItem with
  `typingOut`), `PhotoBubble` (outgoing photo: any node as `photo`, `load` blur → sharp, `scary`), `SysPill`, `InputBar`
  (typed text + static caret), `Keyboard` + `keyPos(ch)` (for a thumb that types letter by letter), `ProfileSheet`
  (the profile-photo reveal), avatars `GroupAvatar`, `InitialAvatar`, `UnknownAvatar` (door "7", or a `photo`),
  `SapaIcon`.

**Signature moves.**
1. **Rain night establishing** — the kos facade in posterised night bands, lit windows (one buzzing), lightning, puddle
   reflections; the camera pushes slowly toward one window.
2. **The phone stage** — Sapa: a lock screen at 23:59 that rolls to 00:00, a heads-up notification, the group chat with a
   pinned rule, typing dots from a member that should not exist, a bubble with a red rim that glitches and becomes
   "Pesan ini telah dihapus", "sedang mengetik…" in red in the header, a thumb typing on a keyboard, read ticks at once.
3. **Fear acting** — blinks, eye darts, sweat drops sliding, trembling hands and phone, pale skin, purple dread lines,
   the phone's light on the face, a squash on the hit; the lamp switched off turns the whole room night-blue.
4. **Red beat** — `RedPulse` on the scariest words: a red multiply flash (0.5 s) + a lingering red vignette, with a local
   camera `punch` and the `redstab` SFX; `GlitchCut` RGB bars across hard cuts; `Stinger` words ("TOK.", "7?").
5. **Peephole + door** — the fisheye lens on an empty corridor (tube light buzzing), the inside of the door where the
   lever handle goes down by itself, two shadows in the light under the door.
6. **BERSAMBUNG…** — red Bebas card with dots that type on, a glitch, the next part's title ("BAGIAN 2 · <judul>").

**Captions.** `<Caption t pages hot scary speakers />`: Baloo 2 800 64 px (16:9: 58 px) white with a thick ink stroke and
a drop shadow, no box; words fade up as spoken; `hot` words yellow (`MR.amber`), `scary` words red; during a `speakers`
window a small amber name tab ("BU RATMI") sits above the line and the line is set in quotes. Portrait: top 1478 (under
the phone), landscape: bottom band (top H − 232); phone shots in 16:9 pass `box={{left: 110, width: 860, top: H − 250}}`
(left column). Pages `pagesFor(words, 4, 22)`. In portrait phone shots draw a bottom scrim (transparent → 82 % navy from
y 1340) under the caption so it never sits on chat text. Series chrome: `SeriesHeader` (title + "BAGIAN n DARI m" +
"CERITA FIKSI" chip, shrinks to a corner badge at `shrinkAt`), `FictionChip`, `Bersambung`.

**Transitions.** Hard cuts on the beats (in VO pauses), `GlitchCut` on the scary cuts, `DipBlack` into/out of a
flashback, the phone rising into frame, a push onto the header/photo inside the phone. Never a cut to an empty frame:
every set already has its content when the camera lands.

**Sound.** `npm run style-sfx -- merinding` → 25 one-shots: `buzz` (phone vibration), `ping` (message), `notif`, `typing`,
`tap`, `send`, `glitch`, `deleted`, `knock`, `knock2`, `handle` (lever + latch), `creak`, `footsteps`, `heartbeat`,
`stinger`, `redstab` (the red-flash stab), `boom`, `whoosh`, `riser`, `switch` (light switch), `thunder`, `shutter`
(phone camera click), `clock`, `rain` (3.9 s burst), `lamp` (tube buzz). `npm run style-score -- merinding plan out.wav`
→ the bed: calm moods = a slightly detuned D-minor music-box lullaby over a soft pad ("normal life, but off"); suspense =
low drone + slow heartbeat + far music-box notes; tense = doubled heartbeat + tick + tremolo; dramatic = low cluster
stabs + pulsing synth + metal scrapes; `silence` = held breath. Extra plan fields: `"rain": [{from, to, level}]`
(continuous lowpassed rain bed — the SfxTrack cuts one-shots at 4 s, so long rain belongs in the score) and `"accents":
[{time, type: sting|boom|riser|hit|drop, gain?}]`. Budget ≈ 0.6–0.7 cues/s (the episode: 68 cues in 98.5 s): a `whoosh`
or `glitch` per cut, `ping` per incoming bubble, `buzz` on each vibration, `knock` ×n, `redstab` only on the 3–4 red
beats, `shutter`/`boom` at the end; sfx-guard caps them under the VO.

**Landscape.** Reference: `Look-MERINDING-Wide` (`npm run stills -- --comp=Look-MERINDING-Wide out/look 0.5 2.5 4.5 6.5
7.5`). All sets are world-sized (KosRoom/Corridor/Facade run ±900 px beyond the portrait frame) — reframe with a second
pose per shot (`fr.pick`): room ≈ s 0.72 around (1180–1200, 1060) shows door · bed + Raka · desk; facade s 0.56–0.6
around (1300, 1000–1060) shows the whole building; door close-up s 0.74. Phone shots: the phone on the right
(`phoneAnchor`), the room on the left with the character reacting (room pose ≈ (1760–1840, 1060–1080) s 0.66–0.7 puts
Raka at screen x ≈ 600), caption in the left column. `SeriesHeader`, `Caption`, `Bersambung`, `Peephole` read the frame.

**Render cost.** Pure SVG + CSS, no SVG filters on sets. FULL adds film grain (overlay tile, 20 fps) and blurred phone
light; LITE (`renderQuality()`) drops the grain, swaps the blur for two flat translucent rects and thins the rain by
30 %. Measured on the reference episode (5910 frames, Apple-silicon Mac, concurrency 3, while two other renders ran):
whole episode FULL: picture 222 s for 5910 frames ≈ 38 ms wall per frame (≈ 0.11 s CPU per frame), sound mix 70 s, 311 s
in all; a 600-frame span (40–50 s: facade count + chat) FULL 93 ms vs LITE 56 ms wall per frame including startup
(LITE ≈ −40 %). The heaviest shots are the phone ones (DOM bubbles + glitch slices); a 2-core chat sandbox in LITE
should land near 0.2–0.3 s per frame (estimate, not measured).

**Pitfalls.**
- Every `Remaja` needs a unique `uid` (it owns clipPaths). Seated characters sit at `ROOM_SEAT` after `<KosRoom>`; the
  bed front is part of the room (shins hang in front of it).
- Phone UI strings ≤ 6 words per bubble, ≥ 30 px; Indonesian; no real app/bank names; avatars and icons are drawn.
- Typing dots wave smoothly (≤ 2 Hz), carets never blink, counters/clocks never change digits every frame, trembling is
  6–8 Hz and ≤ 3 px (never the 14 Hz shared `shake()`), the red flash decays over ≥ 0.4 s (no single-frame blinks).
- A thumb on the screen is fixed-length and comes from below — pass `thumb` only while it touches something.
- Use `at('phrase', nth)` for repeated words ("jam dua belas" ×2, "tepat" ×2, "malam ini" ×2, "samping" ×2).
- Red beats are rare (3–4 per episode); everything else is suspense. Horror without gore: show the door, the light, the
  phone, the face — never blood or a body.
- Keep the 7th-room style "one detail reveal" for the last line; the episode ends on the reveal + BERSAMBUNG, not on a
  question to the viewer.

**Reference episode.** `references/examples/MERINDING_Terkirim-dari-Akunku.tsx` (95.2 s; it compiles as `src/Main.tsx` of
the starter and runs with a VO of the script in its header aligned into `src/words.json` — `at()` throws otherwise):
the kos in the rain → the rule on the kitchen wall ("Lewat jam 12 malam, JANGAN tidur dengan HP di samping bantal.",
three red lines written on) → Raka, a week in, room 6 at the end of the upper floor → moving day at dusk: Bu Ratmi's
warning (speaker tab) and Raka laughing → asleep, the phone beside the pillow (`SleepBed`), it lights up once → next
morning the Sapa group: a 00:00 message on HIS side ("Aku masih di luar. Bukain gerbang.", red rim, glitch), "Dibaca 5
anggota", Bima answers → back to last night: "00:00 · TIDUR" → tonight: rain, he sits on the bed, the phone held
face-down (`PhoneFaceDown`) → the wall clock 23:59 → 00:00 (red beat) → it buzzes in his hand, light leaking round the
edges → flipped: "Raka sedang mengetik…" with the typing dots on his own side (`typingOut`) → his face, thumbs nowhere
near the screen → "Kenapa belum tidur, Raka?" sent from his account → a photo arrives (`PhotoBubble`, blur → sharp):
Raka asleep, shot from above inside his room → full-screen viewer → the stamp 00:03, tonight (red ring) → "Padahal Raka
belum tidur": lightning, and behind the awake Raka someone lies under his blanket (`KosRoom sleeper`) → BERSAMBUNG…
"Bagian 2 · Raka yang Lain".

