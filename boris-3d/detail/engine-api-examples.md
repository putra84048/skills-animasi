# Engine API detail — Proven lab examples (§17)

## Lab examples that ran clean (lab/skill1-4, 2026-10-23; re-run on the finished libraries: no errors, check_layout clean at every steady frame)

| example | lab file | checked |
|---|---|---|
| kitchen wide, seated starts, walk in, time label (§1) | skill1/scenes/people.js shot 1 | still + layout clean |
| close-up lip-sync on a character line (`say`) | skill1 shot 2 | still |
| seated `leanTable` pose + face on the word | skill1 shot 3 | still |
| hold + give (hand-off) | skill1 shot 4 | still |
| hold + sip | skill1 shot 5 | still (the sip ordering rule) |
| hug | skill1 shot 6 | still |
| brisk walk + truck camera | skill1 shot 7 | still |
| handshake | skill1 shot 8 | still |
| title over a frozen street, crowd, freeze | skill2/scenes/graphics.js shot 1 | still |
| big number landing on its word | skill2 shot 2 | still |
| bell chart | skill2 shot 3 | still |
| phone held + pill | skill2 shot 4 | still + layout clean |
| options over a close-up on a backdrop | skill2 shot 5 | still |
| label + stat + checklist + HUD counter / icon (models.js) | skill2 shot 6 | still |
| terminal, split screen, news on a TV, end card | skill2 shots 7-10 | stills |
| freeze with a free hero, crowd, rain | skill3/scenes/fx.js shot 1 | still |
| hand insert (§13) | skill3 shot 2 | still |
| crack + impact + shards, cower | skill3 shot 3 | still |
| flash cut, dissolve + "later" label, skill handshake, cheering crowd + confetti, scope + seated slump, lying in bed | skill3 shots 4-9 | stills |
| a models.js place (models.js) + wave + clock stamp | skill4/scenes/more.js shot 1 (+ skill4/models.js) | still |
| a tag pinned to a prop | skill4 shot 2 | still |
| a phone insert on a tabletop (§13) | skill4 shot 3 | still |
| countdown + elapsed tab + PSA bar, seated on a sofa | skill4 shot 4 | still |
| point gesture + stepPush | skill4 shot 5 | still |
| chart + `S.tour` | skill4 shot 6 | still |
| pullReveal | skill4 shot 7 | still |
| props on props, wall clock, `S.dress` (§7) | skill4 shot 8 | still |
| freeze keeps the free hero / a hand insert in colour (§11) | review1/scenes/r.js shots 1, 14 | stills |
| `S.ring` corner + big, bottom pills stacking up inside the picture (§9) | review1 shots 3, 4 | stills |
| shoulder carry to a spot, drag along the floor (§6.7) | review1 shots 5, 6 | stills + strips |
| group hug (§6.7), front-view bow turning 3/4 (§6.4), phone at the ear from the cut | review1 shots 7, 8, 9 | stills |
| `S.tone` on own cards (models.js), dog / bird props | review1 shots 11, 12 | stills |
| `a.sit(.., { flop: true })` (§6.3) | review1 shot 13 | strip |
| the §13 `S.hand` examples (close, open, phone held, tabletop tap, another's sleeve) | review1 shots 14-18 | stills + layout clean |
| the `field` place: side / goal views, day / dusk / night, wide / medium / close-up / full, a bench sitter (§5) | lessons2/scenes/field.js | stills + layout clean |
| stool sitters: low / kitchen / bar, 3/4 / side / front, facing left over a pinned spot, a sit-down onto a kitchen stool (§6.3) | lessons2/scenes/sit.js | stills |
| `cast` + `sling` in every framing, a mug in the free hand, an insert, in bed (§6.8, §13) | lessons2/scenes/cast.js | stills + layout clean |
| the handshake close-up `S.handshake` / `S.hand(null, { shake })` with pump + glint, `from: 'right'`; a models.js look with a cast (§13) | lessons2/scenes/shake.js | stills + layout clean |
| `S.handhold` (a child's hand sliding in on a word, a squeeze, `up`, `from: 'right'`, via `S.hand(null, { shake, kind })`), `S.fistBump` (on a word, `enter`), `S.pinkyPromise` (hook on a word, pump, `from: 'right'`), the unchanged handshake (§13) | handsfix/scenes/hands.js | stills + strips + layout clean |
| hug / group hug / catch at wide, medium and close-up: two heads side by side (§6.7); a cheer / armsUp released 4 / 2 frames before the cut held through it (§6.4) | handsfix/scenes/hug.js, gesture.js | stills + layout clean |
