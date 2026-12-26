# CHAT detail

Palette, cast/kit/screens API, reference episode, sound list, and landscape framing for CHAT. Open with `muse.read` before building CHAT phone UI, feed, or wide shots. Look, routing, captions, and pitfalls essentials are in `v115.md`.

## Palette

`CH`: app bar `#1F2430`, chat paper `#EDE7DD` with a sparse calendar-icon pattern `#E3DCD0`, incoming bubbles `#FFFFFF`, outgoing `#FFCF4A` with `#2A2A2A` text, timestamps `#8A8F99`, read ticks `#3BA776`, warning red `#E5484D`, bezel `#121418`; bedroom wall `#2B2F5E`, curtains `#D9604F`, blanket `#3FA7A0`; heroine skin `#F5C7A1`, pyjamas `#E8705C`; scam purple `PX.purple #8C5BD6`, bank teal `PX.teal #1E7A6E`. `<StyleFonts />` registers the families.

## Cast and sets

Heroine `Rani` (= `Febri` rig, pass `badge=""`): head-centred origin, `expr` look|shock|angry|happy|sleepy|squint, `lid`, `sx/sy` squash, `lift`, `tilt`, `lookDown`, `yawn`, holding her phone; `ShockMarks`, `AngerMark`. Bedroom: `RoomBack` (window + crescent moon, curtains, shelf, lamp; `clock` swaps the FEB wall calendar for `WallClock`), `BedBack`, `Blanket` — world 1080×1920, character at `translate(540 880)`. Villains (scams): `Trojan` (the scam app's own box-with-gear icon on legs, bandit mask; `walk`, `look`, `lift`, `hat` kurir|tagihan|tilang|pps, `carry` a slip, `lens` magnifier) and `Penipu` (hooded shadow, `grin`, `hold` slip|pad). Real friend `FriendAvatar`, unknown `FlowerAvatar` / `UnknownAvatar`; prototype group-chat pieces `MonthAvatar`, `GroupAvatar`, `RomulusFace`, `AppBar`, `InputBar`.

## Kit

`src/styles/chat/kit.tsx` + `./props`:

- kit: `CH`, `UI`, `HEAD`, `MONTH`; motion `clamp01`, `lin`, `eio`, `eout`, `ein`, `pop` (overshoot pop), `kick` (one damped tilt swing), `squash`, `lidAt`; `useChatFonts`; icons `CalIcon`, `CryFace`, `CoolFace`, `WarnIcon`, `Ticks`, `PhoneIcon`, `Star`; bubbles `BUB`, `inH`/`outH` (bubble heights by line count), `Bubble` (side in|out, name, lines, time, read), `TypingBubble`, `TYPING_H`, `Pill`, `Wallpaper`; phone metrics `PHONE`, `SCR` (792×1282 screen), `CHAT_TOP`, `CHAT_H`; `StatusBar`, `AppBar`, `InputBar`; captions `Caption` + `captionBox(fr)`; `Reveal`; character `Febri`/`Rani`, `Expr`, `ShockMarks`, `AngerMark`; room `RoomBack`, `WallClock`, `BedBack`, `Blanket`, `roomPlace(fr)`, `roomXf(rp, zoom, dy)`.
- props (icons/glyphs): `PX`, `gearD`, app tiles `ObrolIcon`, `GearBox` (the scam app), `SmsIcon`, `BankIcon`, `CameraIcon`, `GalleryIcon`, `NoteIcon`, `ClockIcon`, `SettingsIcon`; glyphs `FileGlyph(ext, band)`, `LockGlyph`, `TrashGlyph(lid)`, `CheckGlyph`, `XGlyph`, `NoGlyph`, `BoxGlyph`, `BillGlyph`, `TicketGlyph`, `BallotGlyph`, `EnvelopeGlyph`, `PhotoGlyph`, `PinGlyph`, `HeartGlyph`; draw-ons `CrossOut(q)`, `RingOn(q)`; avatars; `Finger`, `TapRing`, `GhostCursor`; `Trojan`, `TrojanHat`, `Penipu`, `WeddingArt`.
- props (screens): `PhoneShell` (`pose`, `screen` clipped, `overlay` unclipped, `dim`, `anchor`), `PhoneAnchor`, `phoneAnchor(fr)`, `PHONE_ANCHOR_PORTRAIT/LANDSCAPE`, `toGlobal`/`toLocal` (phone-local ↔ canvas), `GrowClip` (an app grows out of a notification/icon rect; `follow` scales the content), `ContactBar` (avatar, title, sub, `titleHi`, `lock` badge), feed engine `FeedItem` + `ChatFeed` + `feedLayout` (row positions for fingers/highlights; `goneAt` collapses a deleted row, `extra` grows one), `ChatInput` (`blocked` rolls to "Kamu memblokir kontak ini"), `FileBubble` + `FILE_H` + `DownloadBtn`, `ImageBubble` + `IMG_H`, `textH`, `UnknownCard` + `SYS_H`, `Notif`, `LockScreen`, `HomeScreen` (`HOME_APPS`, `homeSlot(i)`, `HOME_ICON`, hide/wiggle/move icons), `BankScreen` + `fmtRp`, `ContextMenu`, `PillButton`.

## Signature detail

- `FeedItem.typeAt` shows `TypingBubble`; `at` pops the bubble (0 → 1.1 → 1).
- Phone camera: slow push-ins (s 1.03–1.08) on new messages; drop pose `{y: 1010, s: 0.95, r: ±5}` for a cutaway.
- System `Pill`s carry date/warn/dark/join; `UnknownCard` carries Blokir / + Tambah.
- Cutaway push-in: back wall ×1.12 / bed + character ×1.24.
- `Finger` is fingertip-anchored (`press`).

## Reference episode

`references/examples/CHAT_Undangan-APK.tsx` (70.8 s): lock screen 23:00, unknown number with a flower avatar → tap → the chat grows out of the notification; salam + "Undangan Pernikahan Digital.apk" → file-detail sheet: not PDF, not JPG (chips crossed), ".apk" ringed red, the document flips into an app icon → installer + "Izinkan membaca SMS?" with three hands pressing IZINKAN → cutaway "MASALAHNYA!" → home screen, BANK OTP notification, the scam icon grows legs, reads the OTP with a magnifier and runs out of the phone to a hooded scammer panel → remote-access banner, ghost cursor drags icons while Rani dozes ("LENGAH…") → bank app drains to Rp0 → news card "Malang · Rp1,4 miliar" → the same .apk changes costumes behind a curtain (Resi Paket, Tagihan, Surat Tilang, Undangan PPS) → rule card stamped "BUKAN .APK" → long-press → Hapus (crumpled ball into the bin) → Blokir → a real friend sends a photo invitation → end card.

## Transitions detail

Apps slide sideways (old screen −240 px parallax, new from the right); sheets slide up with a 50% dim; dialogs pop. Canvas cards (news, rule) fly in from below over a dimmed phone. Cutaways = the phone dropping off the bottom and coming back.

## Sound detail

`npm run style-sfx -- chat` → 15 one-shots: `notif` (incoming ping), `send` (outgoing whoosh-pop), `typing` (soft key taps 1.5 s), `vibrate` (buzz ~0.8 s), `file` (attachment thunk), `alert` (warning two-tone), `tap`, `install` (progress tick-run 1.2 s), `sneak` (sneaky low pluck), `drain` (money falling ~1 s), `stamp`, `trash` (crumple), `lock` (block clunk), `whoosh`, `dong`.

## Pitfalls — extra detail

- No glowing lamp.
- Counters tick at `Math.floor(t*20)/20`.
- The heroine's face is covered by the phone in portrait outside cutaways.
- Ghost rows also apply to a footer line; see the example's `RuleCard`.

## Landscape 16:9

Wide reference: `Look-CHAT-Wide` (`src/styles/chat/demo.tsx`, 6 s).

- The phone sits on the right: `phoneAnchor(fr)` = centre (1330, 540), scale 0.76 (996 px tall, x ≈ 1020–1640). `PhoneShell` follows it automatically; pass the same anchor as the 4th argument of `toGlobal`/`toLocal`. Poses stay relative (pose.x/y in canvas px, pose.s multiplies 0.76).
- The bedroom + character fill the left two-thirds: `roomXf(roomPlace(fr), zoom, dy)` puts the head at (540, 560), scale 0.66 (window top-left, bed + Rani, blanket along the bottom; a framed picture on the far left and the door right of the phone exist only in 16:9). The character is visible all the time, so give her expressions through the whole film.
- `Caption` reads the frame: top of the left column (x 110 → 990, y 70), centred in that column.
- Cutaway: instead of dropping the phone, slide it right (`{x: 420, y: 140, s: 0.92, r: 7}`) and push in on the character (move the room's x toward 700, zoom 1.12 / 1.24); the `Reveal` word at ≈ (700, 270).
- Dim the room only lightly beside the phone (≈ 0.18, portrait 0.42). Canvas cards (news, rule) go in the left column or centred at ≤ 1000 px tall; the portrait examples' 940×1150 cards must be re-laid out horizontally.
