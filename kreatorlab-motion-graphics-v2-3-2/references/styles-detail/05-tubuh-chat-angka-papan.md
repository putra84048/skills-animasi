# STYLES detail — 05-tubuh-chat-angka-papan

Open with `muse.read` when building one of these looks.

## TUBUH — inside-the-body cartoon (v1.15)

**Look.** The hugely popular "what happens inside your body" cartoon genre: organs, cells, nerves, germs and food as cute
characters with big white eyes, inside a soft pink body world — fully FLAT. Walls with rounded folds and scalloped
lining, papilla hills, plasma tubes, a nerve highway; characters blink on their own rhythm, breathe, squash-and-stretch on
impacts; **square-bracket labels** (`[TRPV1]`, `[KAPSAISIN]`) pop next to them; an outside cartoon person is the hook and
the way in (iris cutaway into a mouth, a cheek, an eye). Depth = hard crescent shading bands, 5 px ink outlines
(`#4A1E2C`) and parallax layers. Palette `TUB`: body wall `#F28B9B`, folds `#E2667C`, darkest `#B8475D`, lining `#FFC4CC`,
plasma `#FFE3B8`, blood red `#E8404B` (also the active caption pill), cytoplasm `#FFB38A`, germ green `#6CCB4C` / purple
`#8F5BD6`, gold `#FFC93C` (titles, highlights), sky `#8ED1E6`, skin `#F2B48C`, shirt `#2FB3A3`; cast extras `TUBX` (guard
blue `#8FD3F4`, navy `#2E4A8C`, oil `#FF9A2E`, courier `#FFD23F`, brain `#F7A1B5`, water `#7CCBF2`, milk white, wood, teeth,
skin-flush steps). **Flat colour only: no gradients, glows, blur, bloom, SVG filters**; heat = flat flame shapes and hard
skin-flush steps, never a red glow.

**Pick it when** the story happens inside the body and needs characters: how the body reacts (spicy food, brain freeze,
hiccups, goosebumps, yawning, a fever, an allergy), immune system vs germs, nerves and signals, digestion, "kenapa badan
kita…?", a myth about the body corrected by what really happens inside. Health topics carry "ILUSTRASI · BUKAN SARAN
MEDIS" when advice is near; no gore, no medical photos, no realistic organs — cute and funny.

**Type.** `'Tub Head'` = Baloo 2 800 (titles, labels, shouts, signs); `'Tub Text'` = Nunito 900 (captions).
`useTubFonts()` holds the frame until both have loaded; `<StyleFonts />` registers the families.

**Cast and sets.**
- kit (`src/styles/tubuh/kit.tsx`): `TUB`, `HEAD`, `TEXT`, `OUTLINE`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `pop`
  (0 → 1.14 → 1), `popIO(t, at, out)`, `squash(t, at, amt)` → `[sx, sy]`, `blink(t, seed)`, `breathe(t, seed)`; geometry
  `crescent` (shading band), `blobPath`, `moundPath`; faces `Mood` (happy/sad/shock/smug/jealous/sneaky/curious/cheer), `LID`,
  `Eye`, `Mouth`, `Brows`, `Arm`; base cast `BloodCell` (31-slot rim, `dots`, `tag`), `Germ` (green/purple, `mask`, `sack`),
  `KingGerm`, `Detective` (white cell, deerstalker, magnifier), `Person` (outside bust), `DayBubble`, `dotGrid`, `RING`;
  `Label` (white Baloo 800, ink outline + hard flat drop, `fill` for gold/blue/orange variants), `QMark`, `Sweat`, `seeded`;
  `Caption`.
- props (`./props`): `Blobby` (generic cell character: `shape` circle|blob, `feet` stub|run|none, `wink`, `lidMin`,
  `mouthOpen`, `armLen`, slots `back`/`front`/`overFace`), `Guard` (security-guard cell, cap + badge + whistle + name tag,
  `mega` megaphone), `OilBlob` (sneaky oil blob with a FAKE flame hat), `Chili`, `Courier` (signal runner), `Casein` (round
  white helper), `Firefighter` (`nozzle`, `aim`), `BrainChar`, `Eater` (outside person at a table: posable `handR/handL` +
  held items, `flush` 0–3 hard steps, `mouth` closed|chew|O|fire|smile|grin, `sweat`, `drip`, `flames`, `steam`), `Cobek`,
  `Tempe`, `Glass` (water|milk, fill), `Thermo` + `thermoY` (threshold `mark`), `FireIcon`, `NoSign`, `Shout` (jagged
  speech burst), `Stamp`, `FireCard`, `OilDrop`, `NerveDoor` (arched door, `open`, `rattle`), `AlarmBoard`, `PanicButton`,
  `Tooth` (optional face), `Snow`, `WaveSheet` (flat liquid sheet with a wave front), `Sparkle`.
- sets (in props): `TongueSet` (palate + ridges, teeth rows with a daylight slit, far papillae, ground dots, `hills`
  (`Hill[]`) at `TG.G`, slots `behind`/`children`/`over`, foreground bumps `fg`), `NerveSet` (axon lane + myelin sausages
  from the brain-room floor `NV.FLOOR`, hatch at `NV.NX`), `SkinSet` (sky over skin at `SK.TOP`, epidermis, sweat-gland
  ducts at `SK.PORES`, `ductPos(px, s)` climbs a duct, fat cells), `OutsideSet` (flat sky + table at `OUT.TABLE`, `front`).
- camera (in props): `Cam {x, y, s, cx?, cy?}`, `camAt(t, start, moves)` (zoom eased in log space), `camT(cam, depth)`
  (parallax layer transform), `toScreen(cam, wx, wy)`, `framed(cam, useFrame())`, `Svg` (frame-size layer).

**Signature moves.**
1. **Cute cast with faces** in a pink body world: eyelid blinks, breathing, squash on every landing, mood swaps on the word.
2. **Square-bracket labels** popping on their word (`popIO`), screen titles in gold (`KEBAKAR?!`, `[DITIPU]`).
3. **Iris cutaway dive** — `Dive` from the outside person into the mouth/cheek (circle) or through a door (`shape="arch"`),
   `q` run backwards for an iris-out; the hole is `toScreen(outerCam, holeWorldPoint)` at the start time.
4. **Travel through tubes** — courier running up the `NerveSet` with speed lines; parallax camera over the tongue.
5. **Body-world liquids and wipes** — `WaveSheet` floods (water/milk), `LobeWipe` (a fleshy scalloped band sweeping up)
   between body places.

**Reference episode.** `references/examples/TUBUH_Sambal-Nggak-Panas.tsx` (68 s): an eater bites tempe + sambal, the face
flushes in steps, flat flames ("KEBAKAR?!"), a thermometer says the sambal is cold → iris dive into the mouth → the tongue
world: TRPV1 is a security guard at a nerve door who shouts "PANAS!" above ±43 °C → capsaicin = an oil blob with a fake
flame hat that sticks to the guard and forces the door → arch dive into the nerve: a courier runs to a naive brain (alarm
board, fake fire card stamped PALSU, PANIK button) → LobeWipe to the skin: sweat-gland firefighters spray at an empty
spot; cheek iris-out for a runny nose and red face in hard steps → ice water only spreads the oil (copies ride the wave,
`[NGGAK LARUT]`) → milk: casein helpers peel the blob off and carry it away, alarm off → outside again with milk → end
card on the tongue, the guard winks: `[DITIPU]`.

**Captions.** `<Caption t pages />`: Nunito 900 62 px white with a 12 px ink stroke; exactly ONE active word in a red
`#E8404B` pill with a 5 px ink border (from its start −0.03 s to the next word's start — never two pills at a change).
Portrait top 1590; landscape top H − 215, side margins 160. Pages: `pagesFor(words, 4, 22)`.

**Transitions.** `Dive` (circle iris in/out through a mouth, cheek, pupil; arch through a `NerveDoor`), `LobeWipe`
(0.5 s), liquid floods by `WaveSheet`. Never a hard cut to a new place; never a cut to black.

**Sound.** `npm run style-sfx -- tubuh` → 15 one-shots: `pop`, `squish`, `boing`, `whoosh` (dark air), `slide`
(slide-whistle), `alarm` (short cartoon siren ~0.8 s), `sizzle` (fake fire crackle), `drip` (sweat plink), `sniff`,
`splash` (water wave), `gulp`, `bubble`, `sparkle`, `chime`, `dong` (final). `npm run style-score -- tubuh …`: bouncy
cartoon science (110 BPM): pizzicato bass bounce, marimba hook, brush + shaker (playful/curious), staccato pizzicato
creep (suspense/tense/dramatic — the alarm/panic part), triumphant-cute brass pad + glock (hopeful — the rescue), marimba
arps (warm/calm ending); plan `accents` `land`/`sting`/`deflate` and `styleHits` risers on story turns. Budget ≈ 0.7 cues
per second (the demo: 49 cues in 68 s): one per dive/wipe, label reveal of a key term, impact and payoff; `alarm` at most
3× a film and ≤ 0.45 vol.

**Do / don't (learned on the demo).**
- Flat only: flames, steam and heat are flat shapes; flush is 3 hard skin steps (`TUBX.skinFlush`), never a glow/gradient.
- No clipping: characters stand ON `TG.G` (feet at `y = G − r·1.07` for a stub-footed `Blobby`), a blob that "sticks" sits
  in front of the guard, never inside it; held items are drawn by the holder (`Eater itemR/itemL`).
- One caption pill at a time (the first cut drew two pills on each word change — fixed in the kit `Caption`).
- Every character needs a unique `id` per scene (its eyes are clipPaths); copies (crowds, mini guards) get `id={`x${i}`}`.
- Labels pop within ~0.36 s of their word and leave before the next label lands in the same spot (`popIO(t, at, out)`);
  screen titles live in the top band (portrait y 190–390), away from the caption band.
- Blinks are 0.11 s eyelids, not opacity flashes; counters/flashing lights ≤ 4 Hz (`AlarmBoard` beams swing, never strobe).
- Pull every title/label out before a Dive push-in so it does not slide over the face.
- Facts in the body: keep the mechanism right (receptor, signal, response) and simple; no dosage/medical claims.

**Performance.** Pure SVG + CSS transforms, no filters; the 68 s demo renders fast on a laptop. `TongueSet` is the
heaviest set (several hundred ground dots, memoised).

**HALUS in TUBUH (full by default).** Each set drifts slowly through `tubScene(t, {i, from, to, W, H}).transform`, while screen labels like [LIDAH] and KEBAKAR?! stay still. Dive (iris/arch cutaway) and LobeWipe stay the scene changes (signature), and a Dive hole is mapped through `sc.pt()` / `sc.z`. Cells with feet, the brain and the cobek get soft ink contact shadows (`ground={y}` for hoppers, `ground={false}` for floaters), plus idle squash and sway. The AlarmBoard gets a soft drop shadow, the tongue's foreground bumps go soft (hl-fg), and `<TubLight />` sits under the caption. These are the only filters in the look.

#### Landscape 16:9 (v1.15) — TUBUH

Wide reference: `Look-TUBUH-Wide` (`src/styles/tubuh/demo.tsx`, 7 s).

- `const fr = useFrame()`; wrap every camera: `framed(camAt(t, …), fr)` → the same world pose lands at 960/540. Worlds are
  authored on the 1080×1920 sheet and extend far past it, so the wide frame just sees ≈ 1.8× more width and ≈ 0.56× the
  height at the same `s`. Re-frame shots by height: e.g. the outside eater + cobek needs `s ≈ 0.82` (head top ≈ 70, cobek
  ≈ 800, caption from 865); the tongue works at `s 1.1–1.15` with the guard + door centre-left and room to the right.
- `Svg`, the four sets, `Dive`, `LobeWipe` and `Caption` read the frame; `toScreen` keeps `cx/cy` so a `Dive` hole is right.
- Screen titles move with `fr.pick`: portrait (540, 250) → wide right third (≈ 1500, 300) or top centre (W/2, 140);
  put boards/props that sat above a character beside it instead (the brain-room alarm board goes left of the brain).
- The reference episode is portrait-only; port a scene by wrapping its cameras and re-placing titles.

**TUBUH vs neighbours.** TUBUH vs **CAIR**: characters acting inside the body (a guard, a germ, a brain that panics) →
TUBUH; a quantity that fills, drains or flows (180 L through the kidneys, water in a cell) told with liquid shapes and
counters → CAIR. TUBUH vs **FLATLIFE**: the action happens inside the body → TUBUH; a person's everyday behaviour
outside (habits, shopping, a social experiment) → FLATLIFE (TUBUH may open with a FLATLIFE-like person, then dives in).
Body + numbers/statistics (how many people…) → TITIK; a machine-like organ mechanism drawn as a section → BLUEPRINT only if
no characters are wanted.

## CHAT — story told through a phone chat (v1.15)

**Look.** The viral "texting story" Short: the chat IS the narrative. An ORIGINAL generic chat app ("Obrol" — never a
WhatsApp / iMessage / Telegram look-alike: no WhatsApp green or doodle wallpaper, no iMessage blue) on a big phone panel
over a flat cartoon bedroom at night with a reacting character. Bubbles pop on the voice after typing dots, heads-up
notifications slide down, system pills and dialogs carry the twists, and the camera tilts the phone away for cartoon
reaction cutaways. Fully flat: fills, 4–6 px `#1E1E24` outlines, hard 0-blur offset shadows. Palette `CH`: app bar
`#1F2430`, chat paper `#EDE7DD` with a sparse calendar-icon pattern `#E3DCD0`, incoming bubbles `#FFFFFF`, outgoing
`#FFCF4A` with `#2A2A2A` text, timestamps `#8A8F99`, read ticks `#3BA776`, warning red `#E5484D`, bezel `#121418`;
bedroom wall `#2B2F5E`, curtains `#D9604F`, blanket `#3FA7A0`; heroine skin `#F5C7A1`, pyjamas `#E8705C`; scam purple
`PX.purple #8C5BD6`, bank teal `PX.teal #1E7A6E`.

**Pick it when** the story happens on a phone or between people: scams and phishing (fake invitations, OTP, "mama minta
pulsa"), chats that go wrong, notifications/apps manipulating you, group-chat comedy, personified things talking to each
other ("12 bulan dalam satu grup"), relationship/social stories, "kalau X bisa nge-chat". CHAT vs TERMINAL: TERMINAL shows
the system behind the screen (logs, code, hacker CRT); CHAT shows what the victim sees on her own phone and how she
reacts. CHAT vs KLIPING: KLIPING is media/hoaxes spread in public (newspaper collage, "katanya"); CHAT is a private
conversation told message by message. A scam explained as a mechanism with data → TERMINAL; a scam lived as a story → CHAT.

**Type.** `'Chat UI'` = Inter variable (all app UI: bubbles 500/38 px, names, timestamps, buttons 800) and `'Chat Head'` =
Plus Jakarta Sans 800 (captions 58 px, reveal words, big numbers, rule cards). `useChatFonts()` holds the frame until
both are loaded; `<StyleFonts />` registers them.

**Cast and sets.** Heroine `Rani` (= `Febri` rig, pass `badge=""`): head-centred origin, `expr` look|shock|angry|happy|
sleepy|squint, `lid`, `sx/sy` squash, `lift`, `tilt`, `lookDown`, `yawn`, holding her phone; `ShockMarks`, `AngerMark`.
Bedroom: `RoomBack` (window + crescent moon, curtains, shelf, lamp; `clock` swaps the FEB wall calendar for `WallClock`),
`BedBack`, `Blanket` — world 1080×1920, character at `translate(540 880)`. Villains (scams): `Trojan` (the scam app's own
box-with-gear icon on legs, bandit mask; `walk`, `look`, `lift`, `hat` kurir|tagihan|tilang|pps, `carry` a slip, `lens`
magnifier) and `Penipu` (hooded shadow, `grin`, `hold` slip|pad). Real friend `FriendAvatar`, unknown `FlowerAvatar` /
`UnknownAvatar`; prototype group-chat pieces `MonthAvatar`, `GroupAvatar`, `RomulusFace`, `AppBar`, `InputBar`.

**Signature moves.**
1. **Typing dots → bubble pop** on the spoken word: `FeedItem.typeAt` shows `TypingBubble` (smooth 2.2 Hz wave, never
   blinking), `at` pops the bubble (0 → 1.1 → 1); the feed auto-scrolls. Contact bar sub flips to "sedang mengetik…".
2. **Phone camera**: one `Pose` per frame (`camera()` moves): slow push-ins (s 1.03–1.08) on new messages, `kick()` tilts
   on drama, drop the phone off the bottom (`{y: 1010, s: 0.95, r: ±5}`) for a cutaway, slide in sideways between apps.
3. **Plot-twist chrome**: heads-up `Notif` sliding from the top, lock screen `LockScreen`, system `Pill`s (date/warn/dark/
   join), `UnknownCard` (Blokir / + Tambah), permission dialog, installer, bank app, context menu, red banners.
4. **Cartoon reaction cutaways**: phone drops, back wall ×1.12 / bed + character ×1.24 push-in, expression hit with
   squash + marks, a `Reveal` word (Chat Head 120–150 px, hard shadow) between caption and head.
5. **Hands in the phone**: `Finger` (fingertip-anchored, `press`), `TapRing`, many hands for peer pressure, `GhostCursor`
   for remote control, things walking OUT of the phone through the unclipped overlay (`toGlobal`/`toLocal`).

**Kit (`src/styles/chat/kit.tsx` + `./props`).**
- kit: `CH`, `UI`, `HEAD`, `MONTH`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `pop` (overshoot pop), `kick` (one damped
  tilt swing), `squash`, `lidAt`; `useChatFonts`; icons `CalIcon`, `CryFace`, `CoolFace`, `WarnIcon`, `Ticks`, `PhoneIcon`,
  `Star`; bubbles `BUB`, `inH`/`outH` (bubble heights by line count), `Bubble` (side in|out, name, lines, time, read),
  `TypingBubble`, `TYPING_H`, `Pill`, `Wallpaper`; phone metrics `PHONE`, `SCR` (792×1282 screen), `CHAT_TOP`, `CHAT_H`;
  `StatusBar`, `AppBar`, `InputBar`; captions `Caption` + `captionBox(fr)`; `Reveal`; character `Febri`/`Rani`, `Expr`,
  `ShockMarks`, `AngerMark`; room `RoomBack`, `WallClock`, `BedBack`, `Blanket`, `roomPlace(fr)`, `roomXf(rp, zoom, dy)`.
- props (icons/glyphs): `PX`, `gearD`, app tiles `ObrolIcon`, `GearBox` (the scam app), `SmsIcon`, `BankIcon`, `CameraIcon`,
  `GalleryIcon`, `NoteIcon`, `ClockIcon`, `SettingsIcon`; glyphs `FileGlyph(ext, band)`, `LockGlyph`, `TrashGlyph(lid)`,
  `CheckGlyph`, `XGlyph`, `NoGlyph`, `BoxGlyph`, `BillGlyph`, `TicketGlyph`, `BallotGlyph`, `EnvelopeGlyph`, `PhotoGlyph`,
  `PinGlyph`, `HeartGlyph`; draw-ons `CrossOut(q)`, `RingOn(q)`; avatars; `Finger`, `TapRing`, `GhostCursor`; `Trojan`,
  `TrojanHat`, `Penipu`, `WeddingArt`.
- props (screens): `PhoneShell` (`pose`, `screen` clipped, `overlay` unclipped, `dim`, `anchor`), `PhoneAnchor`,
  `phoneAnchor(fr)`, `PHONE_ANCHOR_PORTRAIT/LANDSCAPE`, `toGlobal`/`toLocal` (phone-local ↔ canvas), `GrowClip` (an app
  grows out of a notification/icon rect; `follow` scales the content), `ContactBar` (avatar, title, sub, `titleHi`, `lock`
  badge), feed engine `FeedItem` + `ChatFeed` + `feedLayout` (row positions for fingers/highlights; `goneAt` collapses a
  deleted row, `extra` grows one), `ChatInput` (`blocked` rolls to "Kamu memblokir kontak ini"), `FileBubble` + `FILE_H` +
  `DownloadBtn`, `ImageBubble` + `IMG_H`, `textH`, `UnknownCard` + `SYS_H`, `Notif`, `LockScreen`, `HomeScreen`
  (`HOME_APPS`, `homeSlot(i)`, `HOME_ICON`, hide/wiggle/move icons), `BankScreen` + `fmtRp`, `ContextMenu`, `PillButton`.

**Reference episode.** `references/examples/CHAT_Undangan-APK.tsx` (70.8 s): lock screen 23:00, unknown number with a flower
avatar → tap → the chat grows out of the notification; salam + "Undangan Pernikahan Digital.apk" → file-detail sheet:
not PDF, not JPG (chips crossed), ".apk" ringed red, the document flips into an app icon → installer + "Izinkan membaca
SMS?" with three hands pressing IZINKAN → cutaway "MASALAHNYA!" → home screen, BANK OTP notification, the scam icon grows
legs, reads the OTP with a magnifier and runs out of the phone to a hooded scammer panel → remote-access banner, ghost
cursor drags icons while Rani dozes ("LENGAH…") → bank app drains to Rp0 → news card "Malang · Rp1,4 miliar" → the same
.apk changes costumes behind a curtain (Resi Paket, Tagihan, Surat Tilang, Undangan PPS) → rule card stamped "BUKAN .APK"
→ long-press → Hapus (crumpled ball into the bin) → Blokir → a real friend sends a photo invitation → end card.

**Captions.** `<Caption t pages />`: Chat Head 800 58 px white on a flat `#121418` rounded backing with a hard 6 px
shadow, the spoken word yellow `#FFCF4A`, frame-exact, 4 words / 22 chars per page. Portrait: top band (y 158) above the
phone. Chat bubbles are NOT the captions — bubbles carry the story in ≤ 6 words, the VO caption stays separate.

**Transitions.** Apps slide sideways (old screen −240 px parallax, new from the right), an app grows out of the tapped
notification or icon (`GrowClip`), sheets slide up with a 50 % dim, dialogs pop. Canvas cards (news, rule) fly in from
below over a dimmed phone. Cutaways = the phone dropping off the bottom and coming back. Never a cut to black.

**Sound.** `npm run style-sfx -- chat` → 15 one-shots: `notif` (incoming ping), `send` (outgoing whoosh-pop), `typing`
(soft key taps 1.5 s), `vibrate` (buzz ~0.8 s), `file` (attachment thunk), `alert` (warning two-tone), `tap`, `install`
(progress tick-run 1.2 s), `sneak` (sneaky low pluck), `drain` (money falling ~1 s), `stamp`, `trash` (crumple), `lock`
(block clunk), `whoosh`, `dong`. Score: late-night lo-fi/suspense (soft keys, muted pulse, ~84 BPM), darker through the
theft, firm/hopeful for the rule and the relief ending — not horror. Budget ≈ 0.7 × duration in seconds (the demo used 52
cues in 70.8 s = 44/min, the top of the range): `notif` on each incoming bubble, `tap` on each finger press, one
`whoosh` per cutaway/scene entrance, `alert` for the red reveals; never a `typing` under every dots bubble.

**Do / don't (learned on the demo).**
- Flat only: no gradients, glows, blur, SVG filters, no glowing lamp — depth = hard offset shadows + parallax.
- Original app chrome only; a generic "BANK", no real bank/app names or logos. A real news fact gets a source line.
- Bubble text ≤ 6 words, ≥ 30 px; every UI string Indonesian. Draw icons (`CryFace`, `HeartGlyph`…), never emoji fonts.
- Typing dots wave smoothly (≤ 3 Hz), counters tick ≤ 20 Hz (`Math.floor(t*20)/20`), no blinking cursors/badges.
- Pop each bubble ON its spoken word (`at` = word start), typing dots 0.4–0.6 s before; a pill ≤ 0.34 s pop.
- Place fingers/rings from `feedLayout()` row positions, not guesses, so they follow auto-scroll and deletions.
- Characters that leave the phone go in the `overlay` (unclipped) and switch to canvas coords via `toGlobal`/`toLocal`.
- A ring/marker around a word needs margin: give the ".apk" chip `marginLeft` ≥ 12 px or the ring covers the previous letter.
- The heroine's face appears only in cutaways in portrait (the phone covers her); keep cutaways short (≤ 1.5 s) and give
  each a clear expression hit + one reveal word; the reveal sits between the caption and her head.
- No clipping: the phone never cuts through the character's face mid-cutaway (drop it fully, y ≥ 1000).
- **Never an empty card or sheet** (v1.15 buyer test): a rule card / list / profile sheet that lands before its rows are
  spoken shows each row as a faint ghost (icon + label, flat 35 % opacity, dashed outline) that pops to full ON its word —
  dashed slots with nothing in them read as a broken frame. Same for a footer line. See the example's `RuleCard`.

**HALUS (v1.16, level full).** `ChatStage` (kit.tsx) drifts the whole phone + bedroom picture gently (amount 0.5, scene starts on the cutaway tilts so drift changes hide under a phone move) — never inside the feed, phone text stays crisp. Full adds a soft ink shadow under the phone (PhoneShell, the hard offset shadow stays), `ChatRoomShadows` (head on the headboard, blanket edge on the pyjamas), heroine idle (Febri/Rani squash + head sway) and `HalusLightDiv` between room and phone. Phone-camera tilts/pushes stay the scene changes; Reveal words, cards and Caption stay still. `{halus: "off"}` = v1.15 exactly.

#### Landscape 16:9 (v1.15) — CHAT

Wide reference: `Look-CHAT-Wide` (`src/styles/chat/demo.tsx`, 6 s).

- The phone sits on the right: `phoneAnchor(fr)` = centre (1330, 540), scale 0.76 (996 px tall, x ≈ 1020–1640).
  `PhoneShell` follows it automatically; pass the same anchor as the 4th argument of `toGlobal`/`toLocal`. Poses stay
  relative (pose.x/y in canvas px, pose.s multiplies 0.76).
- The bedroom + character fill the left two-thirds: `roomXf(roomPlace(fr), zoom, dy)` puts the head at (540, 560), scale
  0.66 (window top-left, bed + Rani, blanket along the bottom; a framed picture on the far left and the door right of the
  phone exist only in 16:9). The character is visible all the time, so give her expressions through the whole film.
- `Caption` reads the frame: top of the left column (x 110 → 990, y 70), centred in that column.
- Cutaway: instead of dropping the phone, slide it right (`{x: 420, y: 140, s: 0.92, r: 7}`) and push in on the
  character (move the room's x toward 700, zoom 1.12 / 1.24); the `Reveal` word at ≈ (700, 270).
- Dim the room only lightly beside the phone (≈ 0.18, portrait 0.42). Canvas cards (news, rule) go in the left column or
  centred at ≤ 1000 px tall; the portrait examples' 940×1150 cards must be re-laid out horizontally.

## ANGKA — stick figure vs physical numbers (v1.15)

**Look.** The "animation vs math" genre made original: a teal stick figure, **Garis**, lives *inside* the maths on flat
off-white paper. Numbers are big solid objects (Inter 800, 120–420 px) with weight: they drop with a quadratic fall, squash
on landing, dent the floor line, get carried overhead, thrown into a funnel and flattened. Operators are tools and machines:
a ÷ revolving door that spins into ×, a "× 0" press, a − blade, a + hammer, a ? hook, "( )" bracket baskets, a giant
calculator whose keys are ledges. The floor is a **number line** (a ruler with ticks every 100 world px), the band under it
holds the **equation lane** that writes itself token by token, and the caption slides a mustard underline word to word.
Palette `NGK`: paper `#F4F1EA`, floor band `#E9E3D6`, flat shadow `#D9D1C1`, ink `#1C1C22`, teal `#1FB5A6` (Garis, ✓),
coral `#FF5A4E` (zero, error, danger, stamps), mustard `#F2B705` (?, operators, underline bars), blue `#3A7BFF` (second
number, the press ram), muted `#B3A994`, paper2 `#EEE9DD`; hard shade tones `SHADE` (`#CFC6B4`, `#C49400`, `#C9443A`,
`#2A5FCC`, `#178C80`). **Flat only:** solid fills, a hard flat ellipse shadow, flat shade bands — no gradients, glows, blur,
filters (the genre's glowing lasers become flat solid beams with hard ends).

**Pick it when** the maths itself is the story and someone can *do* the operation: why you can't divide by zero, × 0,
fractions, negatives, powers, order of operations, "cek baliknya", number puzzles, a calculation the script walks through.
ANGKA vs TITIK: many units, people or probability → TITIK; one operation acted out → ANGKA. ANGKA vs GEOMETRIK: a few big
money/economy numbers compared (percentages, growth) → GEOMETRIK; a rule of arithmetic explained → ANGKA. ANGKA vs LANTANG:
a rule carried by words → LANTANG; a rule carried by numbers being pushed around → ANGKA.

**Original only.** Never an orange stick figure (a famous creator's character), no channel intro, no glowing laser. Garis =
round head, 12 px stroke, one hair curl, two dot eyes that blink (eyelids ≤ 0.11 s). Other people are the same rig in other
colours (`kind="plain"`, `ProfGear` glasses/mortarboard; `kind="romulus"` laurel + cloak for a cartoon king).

**Type.** `'Ngk Num'` = Inter variable (SIL OFL; same file as GEOMETRIK's 'Geo Text', which is the fallback): numbers and
symbols 500–800, equation lane 600, titles 800, stamps 900, captions 700. `useNgkFonts()` holds the frame until Inter has
loaded; `<StyleFonts />` registers the family. `measure(text, size, weight)` gives exact text widths (equation lane, Critter).

**World and camera.** One SVG the size of the frame; one long world laid out left → right along the floor line `G`
(stations every ~1500 world px: calculator → baskets → press → finale). The camera is **ground-anchored**: `gcam(t, start,
keys)` with `GCam = {x, s, gs}` (world x at the screen centre, scale, screen y of the floor), keys `{from, to, x?, s?, gs?}`
eased with a sine in-out (`sio`) so the ruler ticks never wagon-wheel; `<g transform={gcamTransform(cam, G, fr.W)}>`.
Cull with `viewX(cam, margin, fr.W)` and draw only stations in view. Floor: `groundPath(x0, x1, G, dentFn)` filled with
`NGK.band` + an ink stroke on top, `FloorRuler`, dents from `dentAt(x, t, dents, impacts)` (an `Impact` = a damped wobble at a
landing; a `Dent` = a lasting dip under a heavy pile).

**Signature moves.**
1. **Physical maths** — `Num` dropped with `fall()` + `land()` squash + an `Impact` dent + `Puff` + a growing `Shadow` while it
   falls; heavy numbers thud (`thud`), light ones tap (`tap`). Numbers are carried overhead (`HOLD` hands), thrown on an arc,
   crushed in a press to a tiny coral 0 (`crunch`), stacked, or jammed into a crowd (`Critter` = a number with eyes and legs).
2. **Operator props** — the figure uses symbols as tools: `Door` (÷ ↔ × revolving door: `ang` 0→180), `Machine` (× 0 press:
   `ram` 0..1, `chamber` slot clipped to the window), `Basket` "( )" with `basketSpot`, `Calculator` (keys = ledges via
   `calcKey`, `press(id)`, ERROR screen, a sulking face), `Blade` (−), `Plus` (+ hammer), `Hook` (?), `Lock` + straps,
   `Barrier`, `RuleSign` (crossed with `cross`), `Stamp`.
3. **The equation lane writes itself** — `EqLane` states `{from, to, toks}`: every token pops on its spoken word, a mustard
   bar runs under what has been said, pills for words (`pill: NGK.coral` "TIDAK TERDEFINISI").
4. **Garis acts** — 2-bone IK limbs, anticipation crouch → jump arc → landing squash, a run cycle whose feet stay planted
   (phase follows distance), sitting tired with sweat drops, look direction and blinks on keyframes.

**Kit (`src/styles/angka/kit.tsx` + `./props`).**
- kit: `NGK`, `NUM`, `useNgkFonts`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `smooth`, `frac`, `pop` (0→1.12→1),
  `popIO`, `land` (squash after an impact), `lidAt` (blink times), `fall`; geometry `P`, `add`, `rot`, `lerpP`, `bez`, `ik`;
  rig `RIG`, `Pose`, `mk` (hands relative to the shoulder), `mkAbs`, `lerpPose`, `shoulderOf`, `ARMS` (down/hips/up/flail),
  `stand`, `runCycle`, `Figure` (`kind` garis|romulus|plain, `lid`, `behind`/`front` slots), `Shadow`, `figShadow`; maths
  objects `Num`, `Blade`, `Plus`, `Hook` + `QHOOK`, `Chip`, `IColumn` (serif "I" as a Roman column), `Glint`, `Puff`; floor
  `Dent`, `Impact`, `dentAt`, `groundPath`; `Caption`, `Tag` (coral tag with a hard offset shadow), `seeded`; long-episode
  motion `GCam`, `GKey`, `sio`, `gcam`, `gcamTransform`, `toScreen`, `viewX`, `kf`/`kfn` (keyframes), `bump` (0→1→0), `Seg` +
  `seq` (pose segments blended over a fade), `jump`, `hipOn`, `crouch`, `sit`, `headOf`, `shoulder`, `measure`.
- props: `SHADE`; `Calculator` + `CALC`, `CALC_KEYS`, `calcKey`; `Block` + `BLOCK`; `Basket` + `BASKET`, `basketSpot`; `Door`;
  `Machine` + `MACH` (funnel, window, bed, ram, slot geometry); `Lock`; `Stamp`; `RuleSign` (`hang` on ropes, `cross`);
  `Barrier`; `Pedestal`; `Sweat`; `Check`, `Cross` (draw-on); `Critter`; `ProfGear`; `FloorRuler`; `EqLane` + `LaneTok`,
  `LaneState`; `TitleWords` + `TitleWord`, `TitleLine` (HTML title words that pop on their cues and leave together);
  `qIO`, `between`, `lin01`.

**Reference episode.** `references/examples/ANGKA_Kenapa-Nggak-Boleh-Bagi-0.tsx` (73 s, one floor, four stations): Garis jumps
on a giant calculator's keys 6 ÷ 0 = (beep each) → ERROR, the calculator hops, sulks and throws him off → title "KENAPA SIH
NGGAK BOLEH BAGI 0?" → a heavy 6 and a 2 drop, six blocks are dealt into two "( )" baskets, 3 and 3 → he pushes the ÷ door
round to × and the blocks fly home: 3 × 2 = 6 ✓ → "? × 0 = 6": a × 0 press drops in; 1 and 100 are caught and thrown in, a
giant 1.000.000 lands on the funnel and is sucked in — every one comes out a tiny coral 0; the 6 on its pedestal gets a
padlock → 0 ÷ 0: every number fits, a crowd jams the press, the JAWABAN counter spins and lands on "?" → three mathematicians
nod, a TIDAK TERDEFINISI stamp, the "dilarang" sign is crossed out, Garis puts a barrier in front of ÷ 0 and sits on it.
Read it for the pose segments (`seq`), word-pinned beats (`W(i, 'word')` guards), the press choreography and the SFX list.

**Captions.** `<Caption t pages top?>`: Inter 700 60 px ink, unsaid words at 34 %, a mustard underline bar that grows under
the spoken word and slides to the next (`transformOrigin` left→right). Portrait: top 1560–1600 inside the floor band, under
the equation lane at y 1405. Landscape: top H − 205 (under the floor line), max width 1400.

**Transitions.** No cuts: the camera trucks along the floor to the next station in a pause (`gcam` key ≈ 0.6–1.3 s), the next
station's main object is already standing or drops in on its word; title words pop out upward (`TitleWords out`).

**Sound.** `npm run style-sfx -- angka` → 14 one-shots: `thud`, `tap`, `whoosh`, `pop`, `beep`, `error`, `boing`, `slice`,
`crunch`, `clank`, `suck`, `stamp`, `ding`, `dong`. `npm run style-score -- angka …`: quirky-clever bed at 100 BPM (pizz bass,
woodblock, glockenspiel motif with rests); dark sections = a mechanical tick-tock build (the press); calm = glock arps.
Budget ≈ 0.7 × duration in seconds (the 73 s demo has 51): one sound per landing that matters, per press slam, per payoff —
not under every token of the equation lane.

**Pitfalls (learned on the demo).**
- **Fill the frame.** The genre is minimal, so wide shots easily leave the top third and the lower band empty (the weak spot
  of the demo's wide shots). Keep the camera close (s ≈ 0.9–1.25 portrait), put the title words / stamp / JAWABAN card in
  the top third, the equation lane + caption in the band; never a station with only Garis on it.
- **No clipping ("tembus").** Things that enter a machine are drawn *behind* it and vanish into the funnel; inside, they are
  redrawn in the `chamber` slot clipped to the window. Hands hold numbers at `held()` (mid-hands, −8 px); a thrown number
  leaves from where the hands are at release. Garis's feet follow `fl()`/`gy()` (keys, dents), never float or sink.
- **Weight reads from timing.** Heavy = longer fall (0.42–0.46 s), bigger squash (0.16–0.3), floor dent amp 16–22 and a puff;
  light = 0.3 s, amp ≤ 6. The press squashes (`land` on its sx/sy) on every slam.
- **No strobing.** Camera pans use `sio` (sine) — a cubic in-out made the ruler ticks wagon-wheel; ground wobble ≤ 2.6 Hz;
  counters (the JAWABAN slot) change ≤ 6 per second.
- **One equation-lane state at a time.** A state's pop-out lasts 0.3 s after `to`; start the next state after it (they
  overlapped at first). Lane tokens pop on their own words, the `=` and result after the action has happened.
- **Caption vs ruler.** In landscape keep the floor line's screen y ≤ ~800 so the ruler numbers stay above the caption.
- **Facts.** Maths claims go through the accuracy gate (0 ÷ 0 is "tidak terdefinisi / bentuk tak tentu", never "tak hingga").

**Performance.** Flat SVG, no filters, one HTML caption + title layer; renders like SEMESTA (fast). Cull stations with
`viewX`.

**HALUS (v1.16):** drift only: wrap the world `<g transform={gcamTransform(…)}>` in `<HScene look="ANGKA" t from to i fx={W/2} fy={H*0.47}>`; EqLane, TitleWords and Caption outside.

#### Landscape 16:9 (v1.15) — ANGKA

Wide reference: `Look-ANGKA-Wide` (`src/styles/angka/demo.tsx`, 6 s).

- `const fr = useFrame()`; size the SVG `fr.W × fr.H`, transform the world with `gcamTransform(cam, G, fr.W)`, cull with
  `viewX(cam, m, fr.W)`. Use one camera per format (`fr.wide ? gcam(…) : gcam(…)`): landscape rest ≈ `{s: 0.9–1.0, gs: 790}`
  (portrait ≈ `{s: 0.94–1.2, gs: 1180–1200}`).
- The wide frame shows ≈ 2000 world px: stage a station as a full row — queue/inputs on the left, Garis + machine in the
  middle, results/target on the right (the demo: numbers queueing at −700/−860, the press at 0, the pile, "= 6" locked at 830).
- `EqLane` defaults to the top (y 140, size 100) above the world; `Caption` sits under the floor line (top H − 205); title words
  go in a side column or are dropped (the lane is the headline). Keep a giant falling number's resting top below ~200.
- Portrait coordinates in the example are for 1080×1920 (camera centre x 540): re-place every station for 1920×1080.

## PAPAN — chalkboard classroom maths (v1.15)

**Look.** The Indonesian edu-cartoon maths look (the "kenapa X?" classroom thumbnails): one warm, flat classroom — cream
wall with a wainscot, a wooden floor, red-white bunting, a window with a flat sky, a red wall clock, a school bell — and a
big **green chalkboard** where chalk writes itself letter by letter. A friendly **batik teacher** (glasses, moustache,
pointer stick) explains; three **chibi SD students** in white shirts and red ties sit at wooden desks and react: a hand
shoots up, "?" marks, a chalk thought cloud, laughter with "HA!", an "aha" bulb, counting on their fingers. Characters and
props have a warm dark outline `#3B2A20` (8 world px) and flat fills. Palette `PAP`: board `#2F6B4F` with a flat lighter
diagonal band `#3A7A5C` (two flat stripes, not a gradient) and dust `#4C8A6A`; frame wood `#A0673A` / `#7E4E2A` / `#B87A48`;
chalk white `#F4F1E8`, yellow `#F7D774`, pink `#F59AA6`, blue `#9AD3F0`; wall `#F2E3C6`, wainscot `#E2C79A`, floor
`#C98E5B`, desks `#D9A066` / top `#E9B97F`; uniform red `#C8102E`; batik `#7A3E1D` + motif `#D9A25E`; paper `#FFFDF6`;
caption outline `#2B1D14`. **Flat colour only: no gradients, glows, blur, vignettes or SVG filters.** Dry chalk = the text
twice (a 35 % copy offset 3 px + the main copy) + a precomputed board-coloured grain pattern on top — never a filter.

**Pick it when** the story is school maths or "why is a number/rule like this?" told as a lesson: number bases, time and
calendar units, divisibility and fractions, a formula and where it comes from, the history of a number, a simple proof or
counting trick — for curious kids, teens and parents. PAPAN vs GEOMETRIK: a few big numbers compared for adults (money,
growth, percentages) → GEOMETRIK; a school "kenapa?" answered on a board → PAPAN. PAPAN vs SKETSA: feelings, habits,
psychology in a notebook → SKETSA; maths explained by a teacher → PAPAN. PAPAN vs FLATLIFE: one character living an
everyday story → FLATLIFE; a lesson with a class → PAPAN. PAPAN vs BABAD: a costumed cast acting out history → BABAD; the
history of a number told on the board (Babylonia drawn in chalk) → PAPAN. PAPAN vs TITIK: many units counted, probability
→ TITIK.

**Type.** `'Pap Chalk'` = Kalam 700: everything written on the board or in a notebook (numbers, equations, labels).
`'Pap Head'` = Baloo 2 400–800: titles (800), pills, count discs, "?/!/HA!" marks, captions (800). `usePapFonts()` holds the
frame until both have loaded — call it first in every PAPAN composition: `chalkW()` measures text with a canvas and only
caches widths once the font is ready.

**World and camera.** One classroom world in world coordinates, drawn in `<ClassSvg L>` inside the shared
`<World pose>`; `const L = useClass()` picks `CLASS.portrait` / `CLASS.landscape`. The board sits at world
(`L.boardX`, 0) and its content is **board-local** (0,0)–(960,1100): put board scenes under
`<g transform={`translate(${L.boardX} 0)`}>`, convert a board point for the pointer with `boardPt(L, x, y)`. Camera =
shared `camera(t, start, moves)` between the layout's stations `L.cams.board | wide | teacher | clock | kid[i]`, moves in
the pauses (0.5–0.7 s). Vary shot sizes: clock close-up → board ↔ wide class, a student close-up, slide-up inserts.

**Signature moves.**
1. **Chalk write-on** — `ChalkText` writes left→right one character at a time (eased per character = handwriting rhythm)
   with a chalk-tip dot leading; `ChalkLine` draws rough strokes (`roughLine/roughEllipse/roughRect`): yellow circles
   around the answer, double underlines, arrows (`arrowHead`), a pink cross-out, `CHECK` ✓, `Hatch` fills, `ChalkStamp`
   ("RAPI!", "TEORI", "BATAL") that slams 1.45 → 1. Every number lands ON its spoken word.
2. **Eraser wipe = the scene transition** — the felt eraser hops off the tray, sweeps three rows (L→R, R→L, L→R) in
   0.55 s leaving flat dust streaks + falling specks, flips back and lands with a squash (`eraserFor(t, wipes)`). The next
   scene is already written **behind** the eraser (`BoardScenes`: `Wiped` + `Reveal`) — the board is never bare.
   **Only if the new chalk starts while the eraser is still sweeping** (v1.15 buyer test: a wipe that ended 0.5 s before
   the next write left a blank green board for a second). Schedule each wipe to END on the scene's first cue word:
   `w0: wipeTo(C.at('Archimedes'))` (0.55 s sweep), and give every scene `first: <its first write time>` —
   `BoardScenes` then throws if a wipe leaves the board bare longer than `BARE_BOARD_MAX` (0.25 s). A scene whose first
   spoken item comes late gets a chalk title written during the wipe instead.
3. **The class reacts** — Dodi's hand shoots up with a chalk cloud "KENAPA NGGAK 100?" (`SpeechCloud`), giggles
   (`laughBob`, "HA!" `Mark`s), "aha" finger + `Bulb`, a student counting on fingers; the teacher points with a 2-bone IK
   arm (`aimAt` → `aim/aimW`, a `tap` bump on each number), shrugs, nods, scratches his head, waves at the end.
4. **Camera push class ↔ board**, plus **slide-up inserts** (`insertY` + `InsertPanel`): the counting hand (`BigHand`,
   thumb walks the 12 finger segments with numbered `CountDisc`s, the other hand folds five fingers) and a notebook page
   (`NotebookPage` + `PencilHand` following `chalkTipX`).
5. **Chalk that runs off the board** (gag): the same `ChalkText` drawn again on the wall with `outline` and no grain,
   clipped to the wall area, continues past the frame.

**Kit (`src/styles/papan/kit.tsx` + `./props`).**
- kit: palette `PAP`, fonts `CHALK`, `HEAD`, `OLW`, `usePapFonts`, `measure`, `chalkW`; timing `clamp01`, `lin`, `eio`,
  `eout`, `pop` (0 → 1.12 → 1), `popIO` (pop in + swell-out), `hold(t, a, b, ramp)`, `lidAt` (blinks), `squash`;
  chalk `ChalkDefs` (grain + batik patterns), `ChalkText` (id must be UNIQUE: it names a clipPath; `grain`, `outline`,
  `double`, `tip`), `chalkTipX`, `ChalkLine`, `arrowHead`; board `BOARD`, `BoardBack`, `Tray`, `Eraser`, wipes `Wipe`,
  `ROWS`, `sweepPos`, `wipeRemain`, `wipeDone`, `Wiped`, `Reveal`, `EraserState`, `ERASER_REST`, `eraserFor`,
  `WipeDust`, `DustSpecks`; room `Room` (`x0/x1`), `Bunting`, `Clock`, `Window`, `TeacherDesk`, `Desk` (`notebook`,
  `closed`), `cloudPath`; characters `Kid` (`KidLook` skin/hair spike|bob|buzz/bow; `Mood` smile|grin|o|flat|worry; arms
  `KID_ARMS` rest|cheek|raise|write|chin + `mirrorArm`, `lerpArm`; hands `HandKind` ball|open|thumb|one; `pencil`,
  `bob`, `sy`), `Teacher` (`aim`/`aimW` pointer IK, `tap`, `shrug`, `nod`, `tilt`, `talk`, `rArm`/`rW`/`rHand` with
  `TEACH_ARMS` up|wave|head|palm, `bounce`), `pointerArm`, `teacherLocal`, `handShape`, `Mark` ("?", "!", "HA!"),
  `Bulb`; screen type `Title` (thumbnail slam), `Caption`.
- props: set `CLASS` (`ClassLayout`: room, view, floorY, boardX, clock, bell, windows, bunting, teacherDesk, teacher,
  kids, cams), `useClass`, `boardPt`, `ClassSvg`, `ClassroomBack` (wall, bunting, windows, bell `ring`, ticking clock),
  `KID_LOOKS`; board `BoardScenes` + `BoardScene`, `rowLayout`, `ChalkRow`, `PencilLine`; inserts `insertY(t, in, out, d,
  h)`, `InsertPanel`, `DeskTop`, `NotebookPage`, `PencilHand`; hand `BigHand` (`bend`, `fold`, `thumbTarget`, `thumbW`,
  `thumbFold`, `hi`), `HAND`, `segPoint`, `fingerTip`, `THUMB_REST`, `thumbPose`, `handToScreen`, `CountDisc`, `Pill`;
  chalk drawings `ChalkStamp`, `CHECK`, `Hatch`, `wedgePath` (clock pizza), `starPath`, `crescentPath`, `wedgeOne` /
  `wedgeTen` (cuneiform), `handOutline`, `pyramidPath`; `SchoolBell`, `SpeechCloud`; acting `talkAt(t, words)`, `bump`,
  `blinkTimes(seed)`, `laughBob`, `aimAt(t, aims, rest)`.

**Reference episode.** `references/examples/PAPAN_Kenapa-1-Jam-60-Menit.tsx` (98.9 s, 11 board scenes + 2 inserts, one
classroom): wall-clock close-up (ticking) → the board writes "1 jam = 60 menit", Dodi asks "kenapa nggak 100?" (chalk
cloud) → wipe → chalk map of Mesopotamia (Tigris/Efrat, "± 4.000 tahun lalu") → Sumeria → Babilonia, clay tablet with
cuneiform wedges, "basis 60 / bukan 10" (Budi shows ten fingers) → "60 gampang dibagi": ÷2 … ÷30 each written and circled
on its spoken word, "semua bulat ✓" → "100 ÷ 3 = 33,333…" runs off the board onto the wall, the class laughs, the
teacher scratches his head → clock pizza ½ = 30, ⅓ = 20, stamp "RAPI!" → Sari looks at her hand → insert: thumb counts
12 segments, the other hand folds 5 fingers → board 12 × 5 = 60, stamp "TEORI", "belum ada bukti pasti" → "24 JAM?" →
Egypt: pyramids, sun with 12 rays, 12 stars popping one by one → insert: Budi's notebook 12 + 12 = 24 → French decimal
clock 1793–1795, crossed out + "BATAL", class laughs on "Nggak laku" → the teacher points at the real wall clock,
"matematika umur ribuan tahun", school bell, kids cheer, title "1 JAM = 60 MENIT" end card.

**Captions.** `<Caption t pages />`: Baloo 2 800, 64 px (landscape 60), white with a 12 px dark outline + hard 5 px drop,
the spoken word chalk-yellow, all on a flat dark `#2B1D14` pill (it keeps the caption clean over desk props: books,
apple, pencil cup). Portrait top 1572; landscape top H − 196, max 1400 px wide. 3 words / 18 chars per page
(`pagesFor(words, 3, 18)`). Frame-exact. Keep faces out of the caption band: the layout's wide station puts the kids'
heads above it.

**Transitions.** Board → board: the eraser wipe (never a cut). Class ↔ board: camera push/pull 0.5–0.7 s in a pause.
Inserts: slide up from the bottom (0.4 s ease-out) with a dark edge, leave upward; inside an insert, a horizontal pan
from one hand to the other. End: wide class + `Title` slam + bell. Never a cut to black.

**Sound.** `npm run style-sfx -- papan` → `chalk` (+ `chalk2`, `chalk3` variants), `squeak` (chalk squeak accent),
`erase` (felt eraser sweep ~0.7 s), `tap` (wooden pointer on the board), `pop`, `ding` (aha bell), `tick` (clock),
`page` (notebook page), `whoosh`, `stamp`, `bell` (school bell ~1.5 s), `dong`. Typical budget ≈ 0.65 × duration in
seconds (the demo: 66 cues in 99 s = 40/min): one `erase` per wipe, `chalk` on the key numbers only (not every word),
`tap` on the pointer hits that matter, `ding` on each payoff ("bulat", "12 ruas", the circled answer), `stamp` on stamps,
`pop` for clouds/marks/laughs, `page` in/out of inserts, `tick` for the clock, `bell` at the end. Music
(`npm run style-score -- papan …`): warm classroom, 96 BPM D major — ukulele strums, plucked bass, shaker, marimba answers;
mood `curious` = a modal ostinato over a drone + frame drum (Mesopotamia/Egypt); `dark` = a deflated comedic vamp (pair
with an `accents` deflate for a flop: "nggak laku"); `calm` = marimba arps + soft strums for the ending.

**Pitfalls (learned on the demo — each was a real fix).**
- **Never a bare board after a wipe.** The next scene must start writing during the wipe (`BoardScenes` reveals it only
  where the eraser has passed); keep ≥ 1 line already written at the moment the camera lands on the board.
- **One string per equation line.** Separately measured Kalam segments drift: write "1 jam = 60 menit" as ONE
  `ChalkText` (use `cps` so the "60" lands on its word); use `ChalkRow` only for segments that appear on different words.
- **Unique ids.** Every `ChalkText`, `Wiped`, `Reveal`, `Hatch` id becomes a clipPath id: a duplicate makes text vanish.
- **Hatching with irregular spacing** (built into `Hatch`): a perfectly regular stripe period strobes under camera moves.
- **Pointer by angle.** The teacher's pointer direction is blended by angle (a vector lerp collapses mid-swing and whips
  the stick round) — use `Teacher aim/aimW`, don't animate the stick yourself; `aimAt` glides between overlapping aims.
- **No per-frame jitter.** Laughs are a smooth 3 Hz bob (`laughBob`), the clock ticks one eased 6° step per second, blinks
  come from `blinkTimes(seed)` (different seeds so the kids never blink together). Thin chalk lines + the batik pattern
  flag `flicker-scan` during fast pushes: keep pushes ≥ 0.5 s and in the pauses.
- **The thumb never hairpins.** `thumbPose` stretches a little for far segments and foreshortens for near ones; glide the
  thumb target between segments 0.12–0.14 s before each count.
- **Captions over desk props** were unreadable without the dark backing pill — keep it.
- **No clipping between characters and props.** Kids sit behind their desks (draw `Kid` then `Desk`); the cloud's tail
  points at the asker's head and never covers the teacher's face; a raised hand stays below a cloud.
- **Re-cast every film.** `KID_LOOKS` (Sari, Budi, Dodi) and the teacher are the demo cast: change skins/hair/bow and
  names per film, and vary who asks/laughs. The board texts and the "1 jam = 60 menit" lesson belong to the demo.
- Facts on the board are checked like any other text; a theory is written as "TEORI" + "belum ada bukti pasti".

**Performance.** Flat SVG, no filters; one 2600×4200 (landscape 4600×4200) world SVG + screen-space inserts. Chalk grain
is a static pattern. Renders at normal speed on a laptop.

**HALUS (v1.16, level full).** `PapanStage` (kit.tsx) wraps `<World>` and drifts the classroom in screen space on top of the camera stations (scene starts = the camera moves). Full adds soft brown contact shadows under the teacher's feet and the teacher desk, a soft drop shadow behind the board, idle squash + head sway on teacher and kids (the pointer target is compensated, the stick still lands on its board point) and `HalusLightDiv` over the room. The felt-eraser wipe (`BoardScenes`/`wipeTo`) stays the board change; slide-up inserts become a zoom-dissolve with a slow pull-back via `papanInsert()` → `<InsertPanel {...ins}>`. Title and Caption stay still. `{halus: "off"}` = v1.15 exactly.

#### Landscape 16:9 (v1.15) — PAPAN

Wide reference: `Look-PAPAN-Wide` (`src/styles/papan/demo.tsx`, 8 s).

- `const L = useClass()` → `CLASS.landscape`: a wider room (x −2300…2300, world SVG via `ClassSvg`), bunting low (y −30)
  either side of the board, the wall clock + bell LEFT of the board (≈ (−930, 150)) instead of above it, windows at
  x −1640 and 1300, board at the same place (boardX −480), teacher right of the board (765, 1600).
- The three students sit nearer the camera: desks at x −1150 / 0 / 1150, y ≈ 2042–2060, scale 1.3 — in the wide
  station (`L.cams.wide` = (0, 1080) × 0.46) their heads sit at screen y ≈ 620–790, above the caption (top 884), and the
  board fills the top half.
- Board station (`L.cams.board` = (240, 640) × 0.78): the board left of centre (≈ ½ the width), the teacher waist-up on
  the right third — the board ⅔ / character ⅓ split; the caption lands on the tray, not on the chalk.
- A title slam on the wide shot goes at y ≈ 556 (one line, ≤ 96 px) between the board's tray and the kids' heads;
  portrait y ≈ 1000.
- Inserts: `insertY(t, in, out, 0.4, fr.H)` + `<InsertPanel y>` (full-frame, slides up the frame height). The counting
  hand goes left of centre (≈ (700, 1210) × 1.3, wrist below the frame) with its pills in the right third (x ≈ 1420);
  a notebook page: `NotebookPage x y w h` sized to ≈ 1100 × 900 left, the pencil hand from the right.
- Speech clouds go beside the asker on the free side (Dodi on the right → cloud ≈ (1560, 1080), tail down-left), never
  over the teacher.

---
