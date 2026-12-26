# doc.json

One file describes the whole film. You write it; the engine lays out the boards, plans the camera and times
every cue from the voice. Nothing in it is a position or a time in seconds unless you want one.

## How a chapter plays
- **One board per chapter.** Each chapter is a board on the desk that collects its pieces in one framing. Earlier pieces stay
  until the chapter changes. A chapter with more than 5 pieces (maps not counted) starts a second board on the same desk,
  reached by a long pull-back across the desk.
- **The sequence move.** About 1 s before the next piece's word, the newest piece shrinks to just over half size and slides
  aside, the camera pulls back to the whole board, the next piece drops into the free space on its word, and the camera pushes in on it.
- **Steps.** Pieces whose words are less than 2 s apart land together as one step (side by side, one push-in).
- **Headline slot.** The board has one headline slot on top; each beat's headline replaces the one before on its word.
- **Maps** have their own station beside their board. The camera flies there and back: it lifts off, passes the midpoint
  with a slight roll and lands close on the map.
- **Variety.** Each beat gets one of 15 combinations of where its piece lands, how it lands (slap-down, drop, slide-in, toss)
  and how the camera settles. The choice comes from the doc's `slug` and the beat `id`; neighbouring beats never share any of the three.
- Every framing gets a slow 3–7 % push. Nothing new appears in the 0.9 s before the camera leaves a framing.

```json
{
  "title": "The Great Molasses Flood",
  "slug": "molasses-flood",
  "voiceName": "Charon",
  "names": [{"name": "Boston"}, {"name": "North End"}],
  "chapters": [
    {
      "title": "The Wave",
      "kicker": "Boston, January 1919",
      "beats": [
        {
          "id": "c1b1",
          "headline": {"text": "A WAVE OF MOLASSES", "hi": "MOLASSES", "kicker": "15 January 1919", "at": "burst"},
          "text": "On 15 January 1919, a tank of molasses burst in Boston's North End. The wave killed 21 people.",
          "blocks": [
            {"type": "print", "img": "molasses_street.jpg", "title": "The North End", "sub": "After the flood, 15 January 1919", "at": "tank"},
            {"type": "counter", "value": 21, "label": "People killed", "at": "21"}
          ]
        }
      ]
    }
  ]
}
```

## Top level
| Key | What |
|---|---|
| `title` | Film title. Shown on the first chapter's opening page. |
| `slug` | File name of the render. |
| `voiceName`, `voiceStyle` | Optional. What the voice guide tells the user to pick / paste. |
| `names` | Every name the narrator says. `say` = respelling for the voice (only where needed). |
| `lufs` | Optional loudness target, default -14. |
| `bitrate` | Optional video bitrate of the finished film in Mbit/s, default 15 (x264 tuned for grain: about 1.9 MB per second of film). `0` keeps the chapter renders as they are (crf 18, about 4.6 MB per second). |
| `chapters` | In order. One voice chunk per chapter. |

## Chapter
| Key | What |
|---|---|
| `title` | Big on the chapter's opening page (short: 1–4 words). |
| `kicker` | Italic line under it (place and year). |
| `beats` | In order. Their `text`, read in order, is this chapter's narration. |
| `transition` | The cut into this chapter: `folder` (default), `whip`, `slide`, `flash`, `shutter`. |

The chapter opens on a manila case folder with its title, which slides away onto the first beat. At the end the next folder slides over. Chapters render separately, so a fix re-renders one chapter.

## Beat
| Key | What |
|---|---|
| `id` | Unique, e.g. `c2b3`. Used in the self-check and in notes. |
| `text` | 1–3 sentences of narration, exactly as spoken. |
| `headline` | **Every beat.** `text` 2–5 words (shown in capitals), `hi` = the one word typed on red tape, `kicker` = a small typed date/place line above (optional), `at` = the word it starts typing on. It is the board's typed label, not a big headline: the pictures are the heroes. |
| `blocks` | 0–4 pieces, each on its own word. They join the chapter's board. `[]` = a breather (the headline changes and the camera pulls back to the whole board). |
| `flip` | Optional. In a step with prints and text pieces, put the text pieces left of the prints. |
| `board` | `"evidence"`: an evidence board (first piece in the centre, the others round it, strings centre → each). |

## Block (any type)
| Key | What |
|---|---|
| `type` | `print`, `date`, `plate`, `quote`, `counter`, `map`, `prop`, `stamp`, `myth`, `timeline` ([blocks.md](blocks.md): also `zoom`, `strike`, `trace`, `pen`, `titleRoll`, `subRoll`, `card: "hero"`, `hit`) |
| `at` | The word or phrase that brings it in, as written in this beat's `text` (case and punctuation don't matter). `"1915#2"` = the second time it's said. A number = seconds after the beat starts. Leave it out and pieces come in order, half a second apart. |
| `push` | `true`: the push-in after this piece's step goes close on this piece alone. One per beat at most. |
| `focus` | `true`: the same, a little less close. |

## Timing pieces so the camera has room
- Give each step about 2 s or more before the next one: the sequence move needs 1 s, and the push-in needs a moment after the landing.
- A map needs about 4 s of narration to itself: anchor it to the first word of its sentence, and the beat's other pieces either
  before it (2 s or more) or late in the beat (3 s or more after it). Never put a map and a board piece on the same word.
- The first piece or headline of a chapter ends the chapter page: anchor it within the first 3 s of narration.
- The end of a chapter: every tape of its last beat finishes typing and holds 0.5 s before the page turn, the cut or the closing
  fade. The last chapter of the film holds longer on its finished board when its final tape needs it (a key on the very last word
  types at its own speed, holds, then the film fades). In any other chapter, a tape that can't finish in time is a LATE issue:
  anchor its piece to an earlier word, or shorten the tape.

## Rules the build enforces
- Every `at` must be said in its own beat; if not, the build stops and lists the beat's words.
- Every `img` must be in `pictures/` (fetched with `tools/pictures.mjs`).
- The number of chapters must equal the number of voice chunks.
- Every map needs at least one place or route point.
