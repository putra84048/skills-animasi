# STYLES detail — horror and dark reflective looks (v2.1–v2.3)

SENYAP, PELITA, MERINDING, PENDAR, the five dark reflective looks (TEDUH, HENING, LIDI, TEMARAM, PIKTO) and the four horror looks (LAWAS, SUAR, LILIN, JELAGA). Read the matching detail file (see ## Detail Files) with `muse.read` before building one of these looks — it holds the full component/set API, exact placements, and render-cost measurements. This file keeps only routing, look, type, core kit, signature moves, key pitfalls, sound, and reference.

## Pick the look

| Story | Look |
|---|---|
| Modern/urban horror series: night bus, kos corridor, hospital, mirror/glass, a rule from a guard/elder | **SENYAP** |
| Kampung folklore horror, oil-lamp shadow play, stilt house, pantangan from Nenek | **PELITA** |
| Teen/kos/school horror where a phone/group chat is a second stage; cartoon protagonist reacts | **MERINDING** |
| Tender contrast between people ("di depan orang lain gagah, di depan pasangannya manja"), quiet love, no horror | **PENDAR** |
| Dark reflective short 20–40 s: quiet rooms / procrastination tubes / outline stick + thought cloud / gold big words / pictograms | **TEDUH / HENING / LIDI / TEMARAM / PIKTO** |
| Paper cut-out Java 1990s / night road follower / clay kampung well / soot-room public warning | **LAWAS / SUAR / LILIN / JELAGA** |

Horror scripts: formula **HOROR** (`shared/naskah/formula.md` §13), fiction only — invented names/places, "cerita fiksi" line, no gore, no real people/places accused, no mocking religion/ritual, slow build, one reveal, end on the reveal + `Bersambung`, not a question to the viewer. Tempo: SENYAP ±1.6 words/s, MERINDING ±2.1 words/s, dark reflective ±2 words/s.

## SENYAP — cold moonlit silhouette horror (v2.1)

**Look.** Flat vector night in moonlit blue-grey (`SEN`: ink `#05070A`, night `#0B0F16→#151C27→#243041→#3B495B`, horizon `#6E7D8F`, mist `#AEB9C5`, hills `#56657A/#3A4759/#252F3D/#151B24`) against warm practical light (`#F2B35E`, core `#FFE7B6`, deep `#B8692D`); pure-black faceless silhouettes read by posture. Sky gradient, soft full moon with two-step halo, layered hills/city, mist bands. Gradients allowed for light/mist/sky — flatness is in shapes, never in light. Signals: malam, jam dua belas, kos, bus malam, jalan pulang, lorong, lampu mati, kabut, kaca/cermin/pantulan, penjaga, perawat jaga malam, "jangan menoleh", `[BERSAMBUNG]`. Village folklore → PELITA; teen phone cartoon → MERINDING; legend with wonder → HIKAYAT.

**Type.** `'Sny Title'` IM Fell English; `'Sny Text'` Cormorant Garamond. Register with `<SenyapFonts />` beside `<StyleFonts />`; `useSenyapFonts()` holds the frame until loaded.

**Core kit.** `Siluet` rig (`turn/mouth/eyes/ghost/solid/rim/cast`), `SENYAP_CAST`, `HandCloseUp`; `Shot/Layer` camera, `Sky/Moon/Hills/MistBand`, `lampLevel/LightCone/Glow/Eyes`, `Reflection`, caption/header/end-card components (full list in detail). Sets: `StreetSet/RoadSet+Bus/BusInterior/CorridorSet/RoomSet/GlassShot/MirrorRoom/CurtainShot`. One `CAST` object/episode.

**Signature moves.** Eyes switch on; reflection disagrees; light dies (door seam last); mist thickens; warm `HandCloseUp` climax; `mouth` lip-sync.

**Captions.** `<SenyapCaption>` Cormorant 58px (landscape 50), `pagesFor(words,5,30)`, one short line; dialogue italic + letterspaced speaker label; no topic label — header is series title+part, `cerita fiksi` on header/end card.

**Sound.** `npm run style-sfx -- senyap` (one-shots; full list in detail). `style-score -- senyap`: slow D drone + dark pad; accents `sting/boom/swell/hush`. ≈25–30 cues/min, gains 0.12–0.45, every cue on a visible action.

**Key pitfalls.** Pale ghost+white eyes vanish — `solid` first; `ghost` masked, never translucent colour; offset/backlight reflections; reveal eyes in `GlassShot over`; no `transform` on `Layer`; `MistBand`≠SVG-clip (use `MistPuffs`); dissolves overlap 0.3s; unique `uid`; `float` never 0.

**Reference.** `references/examples/SENYAP_Pantulan-Kamar-Ujung.tsx` (98.3s, Bagian 1 dari 3); wide `Look-SENYAP-Wide`.

## PELITA — oil-lamp shadow-theatre horror (v2.1)

**Look.** Kampung folklore on a warm backlit screen (edge `#241009` → amber `#DB852D` → gold core `#FFE5AC`; `PLT` void `#050201`, rust `#672A0F`, ember `#A94A15`; ink `#070302`). Realistic black silhouettes, huge wall shadows, long ground shadows. **Light IS the story**: one light per shot sets glow centre, flickers, can freeze ("api tegak") and die. One colour element per scene max. **NOT HIKAYAT**: no wayang puppets/rods/gunungan/lontar/static kelir — cinematic moving-camera shadow storytelling.

**Type.** `'Plt Head'` Cormorant Garamond 500–600 (header/end card); `'Plt Text'` Manrope 600/800 (captions). `<PelitaFonts />` + `usePelitaFonts()`.

**Core kit.** `Person` rig+`POSE`+`CAST_PELITA`, `Sleeper/Sosok/Cat`, `StiltHouse/Door/Window/FloorSlats`; `Screen/Flame/Pelita/FireOrb`, `WallShadow/LongShadow`, `camKeys/Stage/Layer/Scenes`, caption/header/end-card (full API in detail). Sets: `KampungNight/Room/Kolong/Section/RanduPath/CloseUp`.

**Signature moves.** Light freezes then dies; huge wall shadows (missing/too-big/self-moving); long shadows; floating fire grows; house lights die one by one; door seam+knocks; hand/eye/flame close-ups.

**Captions.** `pelitaPages`+`<Caption>` (detail for sizes); header centred caps, end card Bersambung+next.

**Sound.** `style-sfx -- pelita` (18: stinger, whoosh, boom, heartbeat, creak, footsteps/step, flutter, salt, stair, hiss, fire, match, knock, padam, blow, cricket, end). Score: kampung night drone/crickets/frog/suling/kentongan; `silence` stops the night (list in `intentionalSilences`). ≈25–35 cues/min, gains 0.18–0.5.

**Key pitfalls.** Lamp close to caster (`kx≈1.2–1.6`); via `cast(c)` never hard-coded colour; unique `uid`; floor above caption band; `Pelita smoke={false}` when lighting; `Scenes` global time — `at()` beats; creatures silhouettes, no faces/blood.

**Reference.** `references/examples/PELITA_Tiga-Kali-Panggil.tsx` (101s); wide `Look-PELITA-Wide`.

## MERINDING — cartoon horror with a phone (v2.1)

**Look.** Polished flat cartoon, night-blue posterised bands (`MR`: sky `#070A18→#0C1230→#131B40`, walls `#26305F`, floor `#1E2550`), warm practicals, rain everywhere. Outline-less environments; only cast carries ink outline (`#0B0E1F`). Scare red `#FF3B4E`, dread purple `#7552E0`. Phone app is ORIGINAL **Sapa** (slate, amber `#F5B83D`) — never WhatsApp green/logo/ticks/doodles. Signals: kos, kamar, grup/chat/pesan/HP/notif, jam dua belas, lorong, pintu diketuk, lubang pintu, nomor tak dikenal, sekolah, asrama. vs SENYAP (silent silhouettes) and PELITA (village shadow play); scam/comedy on phone → CHAT.

**Type.** `'Mrd Head'` Baloo 2 (captions/tags/headers); `'Mrd UI'` Inter (phone interior); `'Mrd Title'` Bebas Neue (BERSAMBUNG card only). `<MerindingFonts />` + `useMerindingFonts()`.

**Core kit.** `Remaja` rig, `MRD_CAST`, `MrdCastSheet`; sets `KosFacade/KosRoom/Corridor/DoorClose/Peephole/Notice/SleepBed/PhoneFaceDown`; phone `PhoneShell/LockScreen/Feed/MBubble/TypingBubble/PhotoBubble/Keyboard/ProfileSheet` (full props in detail).

**Signature moves.** Rain establishing; phone stage (00:00 roll, pinned rule, typing member, red-rim→deleted, thumb typing); fear acting; red beat (3–4/ep); peephole/door handle moves alone; `BERSAMBUNG…` card.

**Captions.** `<Caption hot scary speakers>` Baloo ink-stroked; portrait phone shots need navy scrim under caption (detail).

**Sound.** `style-sfx -- merinding` (one-shots; list in detail). Score detuned D-minor music-box; `"rain"` bed + `"accents"` in plan. ≈0.6–0.7 cues/s.

**Key pitfalls.** Unique `uid`; bubbles ≤6 words ≥30px Indonesian, no real app names; typing ≤2Hz, carets static, red decay ≥0.4s, tremble 6–8Hz ≤3px; thumb fixed-length from below; `at(phrase,nth)` repeats; no gore.

**Reference.** `references/examples/MERINDING_Terkirim-dari-Akunku.tsx` (95.2s); wide `Look-MERINDING-Wide`.

## PENDAR — glowing stick people at night (v2.2)

**Pick when** people + feelings, told softly: contrast, quiet love (father/mother/eldest/partner), gentle reminder "jadi kalau kamu…". Signals: sayang, pasangan, ayah/ibu, anak pertama, pulang, capek, manja, "padahal". vs BATIN/SKETSA/FLATLIFE. Not horror/data.

**Look.** Black frame, picture in middle band (portrait y≈600–1480). Near-black cool world; ONLY people carry light — stick figures cream/pink/blue, thick ink outline, glow+pool at feet; bystanders grey. Warm door/lamp light = emotional turn. Palette `PD` (night `#040509→#1D2242`, amber `#F0A93A` text only, hangat `#E9A860`). No saturated set colour.

**Type.** `'Pdr Serif'` Playfair 600 (white, ONE amber phrase); `'Pdr UI'` Inter 800 (pill/bubbles/labels).

**Core kit.** `PD/PendarFonts/pendarCam/Stage/Shots/Grade/frasaPages/Teks/Balon/Label`; `Sosok`+poses/moods+`PENDAR_CAST/CastSheet/headTop/handAt`; sets `KotaMalam/Teras/RuangTamu/Meja`+props (full map in detail).

**World/people/text.** Ground y=0, adult ≈520; cam `{x:0,y:−280,s:0.9}`; every shot pushes in, melts 0.45s. Legs IK/arms FK; `held` front hand, `carried` back; sitters ≥500 apart; `hidup()` wrap, `poseAt` on word. `hot`=spoken phrases one amber/line; `babak` pills at cut; bubbles ≤22 chars ≤2 at once. No end card — hold 1.5–2s, `Grade dim`. `warm`: 0 lonely, 0.4–0.5 lamp/door, 0.8–0.9 last.

**Sound.** `style-sfx -- pendar` (16, detail); score 66 BPM felt piano, accents `hangat/lembut/jatuh`, bed ≈0.4, 20–30 cues/min.

**Key pitfalls.** Dissolve ≤3 lit people/shot. `at()` first-match — check word list. Nothing band top 120px or below y1480 portrait. Demo `Look-PENDAR` QA only.

**Reference.** `Look-PENDAR` (8s QA), `Look-PENDAR-Wide`.

## Five dark reflective looks (v2.3) — shared rules

Shared `gelap.tsx`: helpers, `camXf`, `noiseURL`, `FontFaces/useFonts`, `Kata`, `<Grade>`, `<Sorot>`. Place from script (named places built from look's builders; never move a line). Light first — one source+effect per shot, then grade; bar is owner's approved dusk street, not flat pastel. Short/quiet 20–40s ±2 w/s, 5–8 shots, slow push, cuts in VO pauses, last line is point. Landscape `camXf` 0.7×; every hand position `fr.pick`; check wide stills. Sound `style-sfx -- <look>` = PENDAR set+5 own, `style-score` per-look beds (detail), bed ≈0.4. Timing `at('phrase')`. Care: end on rest/company/next step; no self-harm/diagnosis/"just be strong".

### TEDUH — quiet rooms at night
Faceless figures in coral/blue/sage/sand/plum, deep green-teal rooms (`TD`), warm bulb/phone/door light, 3-layer depth, grain 0.26. Type `'Teduh Caps'` Outfit 800 (one cyan/pink word/line), `'Teduh Serif'` Playfair italic closing. Kit `Sosok/Bohlam/Warung/Kamar`, builders `Ruang/Jendela/Pintu/MejaKayu/Kasur`, ready `Halte`. Moves: bulb table → each friend+icon → alone by phone → door warm → serif. Pitfalls: faceless, ≤3 sharp/shot, foreground out of caption band. Ref `TEDUH_Tempat-Cerita.tsx` (31.9s).

### HENING — white tube figures on black
Black stage, hairline floor+reflection, grey furniture, white tube figures (`Tube`), ONE red `#E8303A` accent, ONE warm lamp, vignette+grain only. Type `'Hening Mono'` JetBrains Mono caps. Kit `Tube/Pose/mixPose/Meja/Garis`, builders `Panggung/Tangga/PintuHening`. Moves: top/bottom split same set; counter ticks on word; bad half sinks, good ends lamp off. Pitfalls: new `Pose` 11pts equal limbs; only red+warm coloured; no faces. Ref `HENING_Menunda.tsx` (23.3s).

### LIDI — outline stick cartoon (2D)
Round head+hair cap, bean body, thin limbs, dot hands. Outside dusk `Jalan` (sky/sun/clouds/town/shop light/string lights/wet road/rim/bayang/blur fg/wash) vs inside head `Dalam` spotlight cone+dust+cloud `Awan`. Type `'Lidi Text'` Nunito 800 (spoken on green `#53D92E` box), `'Lidi Head'` Lilita One. Kit `Lidi/Jalan/Dalam/MejaLidi/Awan`. Moves: balloons outside → alone cone, cloud red on hard word → outside new place → cloud answers. Pitfalls: never flat outside; balloons ≤16 chars; green box ≤8 words no wrap. Ref `LIDI_Lingkaran.tsx` (26.7s).

### TEMARAM — gold-rimmed silhouettes
Nearly black silhouettes in `Rim` (bright edge+warm bloom), brown-grey shapes, red clock/wall, door shaft+pool, grain 0.36. Type small italic `'Temaram Serif'`, ONE huge gold `'Temaram Caps'` Cinzel word (`Judul`), `Bingkai` frame, bottom dots. Kit `Rim/Bayang/Bingkai/Judul`, builders `Latar/JendelaDingin/Berkas`, ready `Kota`. Moves: big word swaps per item over red wall/rain; black quiet beat; walk into light. Pitfalls: big words ARE captions — every sentence needs `Judul`; figure above y1250; long word smaller size. Ref `TEMARAM_Anak-Pertama.tsx` (25.8s).

### PIKTO — pictograms on black
White pictograms (dot+block), hairlines/arcs/bars/lanes, dashed finish; me white+glow, others grey; grain 0.12. Type `'Pikto Text'` Inter 800 under diagram. Kit `Orang/PiktoDemo`; diagrams per-episode SVG. Moves: one diagram/sentence, grows on words, figure hops, slow lane arrives. Pitfalls: keep x14–86% (1.3× portrait scale); captions y1240 nothing below; motion finishing on word every screen. Ref `PIKTO_Kecepatan-Sendiri.tsx` (18.4s).

## Four v2.3 horror looks — shared rules

LAWAS/SUAR/LILIN/JELAGA follow HOROR + SENYAP/PELITA/MERINDING rules. Landscape via wide poses/`camXf` — wide pose per shot, check stills. Place from script. Sound beds/SFX sets per look in detail; bed ≈0.5; accents `sting/boom/swell`(+`hit`).

### LAWAS — paper cut-out kampung, Java 1990s
Mottled craft paper world, jointed paper dolls brass pins, printed cloth `Pola`, big heads dot eyes (white rings scared), warm brown/cream day, navy night, `Remang` one warm lamp hole. Type `'Lws Label'` Courier Prime Bold strips+`PlaceTag`; `'Lws Text'` Inter 700 captions ≈65% (dialogue cream italic, `seram` red). Kit `LW/cam/Stage/Bingkai/Remang/Strip/Label/Caption/Bersambung/Rekaman`, `Boneka/LAWAS_CAST/Sosok`, sets `RuangTengah/RumahLuar`, builders `Bilik/JendelaKayu/Dipan`, ready `JalanKampung`+parts2–3 (detail). `cam linear:true` constant push. **REKAMAN**: scanlines/PLAY-REW-PAUSE-REC/timestamp found-tape mode. Moves: pantangan close-up+hand reaching; place-year strip; mirror doorway figure; lamp shrinks room; long pale arm. Pitfalls: unique `uid`; faces above y1200; counter-rotate held objects. SFX PELITA+`pita/desis/kain/gong/ketuk`. Ref `LAWAS_Jarik-Simbah.tsx` (66s), demo `Look-LAWAS` (6s).

### SUAR — the night road
Outline-less faceted figures (lit half + 20% shade); `siluet` 0..1 → black shape light hasn't reached. Layered blue-black fog world; LIGHT is actor (`Glow/Beam/headlamp/mirror/lamp`); `RedWash` 2–3 scare beats. Type `'Suar Text'` Manrope: thin letterspaced `Header`, bold captions 72% (`hot` yellow, `seram` red CAPS), speaker label, `Tamat` card. Kit: `SU/cam(shake)/Stage/Glow/Beam/Fog/Vinyet/RedWash/getar/redup`, `Tokoh` (moods, helmet/glasses/rim/legs; `SUAR_CAST` dimas/raka/sinta/pakWiryo), `Motor/Pengendara/Spion`, sets `JalanHutan/JalanSamping/LampuJalan/Siang/VP`, builders `RuangGelap/Gang/Gubuk`, parts 2–3 places (`WarungMalam/Tikungan/Kota/Sosok/Bonceng…`, detail). Moves: head-on ride dashes at camera; mirror light appears then dies; follower black shape, wheels don't turn; passenger behind shoulder. Pitfalls: draw rider (`legs={false}` translate(0,−130) scale 0.86) BEFORE `Motor`; unique gradient ids per `Glow/Beam`; bottom third dark for caption. SFX SENYAP + `lampu/sein/lewat/rem/klakson`. Ref `SUAR_Lampu-di-Belakang.tsx` (59s), demo `Look-SUAR` (8s).

### LILIN — clay kampung
Plasticine figurines in small night diorama: soft-shaded lumps (`Clay` radial gradients, light upper-left), cold moon rim, thumb-print grain, far/near CSS-blur layers, ONE warm lamp vs cold blue. Drawn imitation of AI 3D clay trend — say so if buyer expects photoreal. Type `'Lilin Head'` Lilita One chunky yellow title dark outline; `'Lilin Text'` Nunito 900 white dark-stroke (`hot` yellow, `seram` red). Kit: `Clay`, `Lempung` (mood/gaze/baju/pale/dark + arm poses/old variant/closed eyes), `SumurMalam`, builders `Diorama/Gumpal`, ready `Dapur`, parts 2–3 places (`Sumur/DapurRumah/KamarTidur` + props `Pelita/Gentong/Gayung/Kendi/Gelas/Jejak/Berlutut`, detail). SFX PELITA + `timba/cebur/tetes/tanah/bisik`. Ref `LILIN_Sumur-Belakang.tsx` (44s), demo `Look-LILIN` (12s).

### JELAGA — the soot room
Grimy sepia room like old photograph (`RuangKusam` + multiply grime + grain); simple people: round BLACK head, white eyes/brows, stick-thin black limbs, one flat clothing piece (`Hitam`). Told as public warning: amber banner lines light as spoken, status chips pinned on picture ("LISTRIK: MENYALA", red while wrong). Type `'Jelaga Head'` Barlow Condensed SemiBold (banners/chips/series), `'Jelaga Text'` Inter 600 white (`seram` soft red). Kit: `Hitam` (mood tenang·curiga·takut, hair kuncir·pendek·kerudung, arms, hold, dark, bodiless), `Chip`, `Tetangga`, `RuangKusam`, builders `RuangKosong/JendelaKusam/PintuKusam`, ready `LuarKusam`, reference `Kartu`, parts 2–3 places (`KamarIbu/JalanKusam/TerasKusam/Sosok/Bayang` + props, detail). Moves: three-rule card; street lights out one by one; lamp then phone off (chips follow); second black head at window. SFX SENYAP + `sirene/statis/saklar/ketuk/seret`. Ref `JELAGA_Jangan-Ada-Nyala.tsx` (42s), demo `Look-JELAGA` (12s).

## Detail Files

Open with `muse.read` before building the look in depth — full component/set APIs, exact prop lists, landscape placements, render-cost measurements, and parts 2–3 additions live there.

- `references/styles-detail/horror-dark-detail/senyap-detail.md` — SENYAP full API/landscape/render cost. Open with `muse.read` for SENYAP.
- `references/styles-detail/horror-dark-detail/pelita-detail.md` — PELITA full props/kit/sets API. Open with `muse.read` for PELITA.
- `references/styles-detail/horror-dark-detail/merinding-detail.md` — MERINDING full cast/sets/phone API. Open with `muse.read` for MERINDING.
- `references/styles-detail/horror-dark-detail/pendar-detail.md` — PENDAR full kit/figure/sets map. Open with `muse.read` for PENDAR.
- `references/styles-detail/horror-dark-detail/dark-reflective-detail.md` — five dark looks' full inventories. Open with `muse.read` for TEDUH/HENING/LIDI/TEMARAM/PIKTO.
- `references/styles-detail/horror-dark-detail/horror-v23-detail.md` — LAWAS/SUAR/LILIN/JELAGA full inventories incl. parts 2–3, REKAMAN. Open with `muse.read` for those four.
