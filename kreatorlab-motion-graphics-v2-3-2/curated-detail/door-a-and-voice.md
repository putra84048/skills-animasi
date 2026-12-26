# Door A: script, look check, and voice

> Open when running Door A, handling any voice path, or choosing ElevenLabs options.

### Step A1 · Script (naskah)

Read `references/naskah/NASKAH.md` and follow it exactly: ask the topic only when there is none (and, for an ad, the product facts), then a finished draft at once with the numbered menu, tweaks, and ✅. Use only this skill's looks (the "Motion Graphics looks" column); the draft's first line names the look, and the buyer's choice of look always wins. This step is conversation only: no project, no preflight, no setup yet (counting words with code is fine).

Ads and promos (NASKAH's IKLAN row) pick the look the same way in both doors: **TAJUK** for an offer, a price or proof; **CHAT** (or **TERMINAL**) when the product is an app used on a phone; **LANTANG** for a few punchy claims (§4A).

### Step A2 · Look check (cheap, before any voice)

The buyer sees the chosen look on their own opening before anyone records a voice; a change here costs minutes, not a re-render. Opening line of this step (before the first command), one sentence: "Sip, aku bikinin dulu gambar pembukanya biar kamu bisa lihat gayanya. Sebentar ya." Then:

1. **Set up exactly as production does** (all step 4 rules apply): Step 0 on a local computer → `node <skill-dir>/scripts/preflight.mjs` (exit 10: relay its buyer message and stop; exit 11: the approved re-run; `PREFLIGHT OFFLINE`: `install-engine.mjs` instead of `npm ci`) → a new episode project folder (`mograph-projects/<topic>-<time>`; in a chat under `/home/claude/mograph-projects/`) → `node <skill-dir>/scripts/bootstrap.mjs <project>` → `node scripts/check-env.mjs` → `npm ci`. A brand kit → `npm run brand -- <kit>` now; landscape asked → `"format": "landscape"` in `src/project.json` now. Production continues in this same project.
2. **Save the script.** Write the approved script exactly as approved (emotion tags included) to `input/naskah.txt`, then `node <skill-dir>/scripts/clean-script.mjs input/naskah.txt input/script.clean.txt` (it never overwrites: delete the old clean copy first when the words change later).
3. **Provisional timing (no voice yet).** Write `src/words.json` from `input/script.clean.txt` at about 2.5 spoken words per second: whitespace tokens kept as written (punctuation included, as `npm run align` does), 0.4 s per word plus 0.3 s after a token ending in `.`, `?`, `!` or `…`, as `{"method": "provisional", "duration": <s>, "words": [{"i", "word", "start", "end"}], "sentences": [], "low_confidence": []}`. Then `at('phrase')`, `endOf()` and the look's captions work already, and the same scene code re-times itself when `npm run align` replaces this file with the real voice timing in step 4.
4. **Build only the opening scene**: the hook plus the first one or two sentences (roughly the first 5–8 s), in the chosen look. Read the look's section in `references/STYLES.md` (and its file in `references/examples/` for structure), then build it through the look's scene helpers, fonts and captions, wired into `Main.tsx` the way the full episode will be and timed with `at('phrase')`, so production reuses it unchanged. Set `durationSeconds` in `src/project.json` to the opening's provisional end + 0.5 s. No music and no SFX yet; leave `needsStoryboard` and `needsSoundDesign` true. Never render a video in this step (no `npm run render`, not even `--silent-draft`).
5. **Three stills, checked by you first.** `npm run typecheck`, then `npm run stills -- out/look <t1> <t2> <t3>` (about 0.3 s, the middle of the hook, the end of the opening) and look at `out/look/sheet.jpg`. Hold it to gates A, D and G of §9: clipped or tiny text, empty or half-built frames, an unreadable caption, anything that does not read as the chosen look. Fix silently and re-run until it passes.
6. **Show the buyer.** In a chat copy the sheet to `/mnt/user-data/outputs/cek-gambar.jpg` and present it; in Claude Code give the image path in one line (the one file path the buyer may see: it is how they open the picture). Then exactly these two lines:

   > Ini pembukanya, gaya **<LOOK>**: <satu kalimat tentang apa yang terlihat>.
   > Udah sreg? Balas **gas**, atau bilang aja yang mau diganti.

7. **Changes at this step** (another look, colours, a character, text size, the opening words) follow `references/revisi.md`: `riwayat.mjs simpan` first, change only that, new stills, show again with the same two lines. Changed words go into `input/naskah.txt` too (repeat items 2–3). "Lanjut", "oke", "sip", "gas" → step A3.
8. **Step budget in a chat** (TALKING TO THE BUYER › spend steps carefully): chain the setup into one command with `&&` (a failing preflight stops the chain, then follow its result), write the clean script and the provisional words in one command, write the scene in one go, run typecheck and stills together. Aim to show the sheet in the same reply that received ✅. If the reply ends first, close with: "Gambar pembukanya hampir jadi, progresnya tersimpan. Balas **lanjut** untuk melihatnya." Never "limit", "jatah" or "error".

### Step A3 · Voice

First find the ElevenLabs connection, in this order: (1) the **ElevenLabs connector** in this session (its tools list
voices, turn text into speech and report a generation's status; names differ between versions, pick them by what they
do) = TERSAMBUNG, no key involved; (2) otherwise `npm run suara -- cek` (an API key kept on this computer: for Codex,
Antigravity or a Claude Code without connectors). Also run `npm run suara -- rencana input/naskah.txt --tulis
input/suara.json` (who speaks: narrator + every `NAMA:` speaker, characters ≈ credits; the naskah's `SUARA:` lines
describe each voice). Then one message,
three numbered choices, ` (saran aku)` at the end of exactly one: 1 (ElevenLabs) unless the buyer removed the tags or
said they will record (then 2).

```text
Tinggal suaranya. Pilih salah satu:
1 <ElevenLabs, see below>
2 Rekam sendiri: pakai HP, jarak ±20 cm dari mulut, ruangan sepi, baca seluruh naskah sekali jalan. Tulisan [kecil] dan nama tokoh nggak usah dibaca. Kirim filenya ke sini.
3 Sudah punya file suaranya, atau mau pakai situs suara lain? Kirim filenya ke sini (MP3/WAV): satu file utuh, satu file per tokoh, atau potongan bernomor (01-narator, 02-pak-darsa, …). Pakai situs lain? Bilang aja, aku kasih teks bersihnya.
Kata-katanya sama persis dengan naskah, supaya subtitle-nya pas.
```

Choice 1 follows that check:
- **TERSAMBUNG:** "Aku buatkan langsung di ElevenLabs: ±<N> kredit dari akunmu". Under the choices, one line per speaker
  with the voice you propose from the account's voices (connector tool, or `npm run suara -- daftar`; match the `SUARA:`
  description: gender, age, tone; the Preset Kreator voice wins for the narrator; speakers get clearly different voices),
  e.g. `Narator → Sari · Pak Darsa → Pak Tua`, then "Mau ganti suara? Sebut aja namanya." Generate only after the
  buyer's yes (the credits are theirs):
  - **Connector** (seen working: tools named like `creative_list_voices`, `creative_generate_speech`,
    `creative_get_generations`, `account_get_usage`; pick by function if the names change). Voices: search with
    `languages: ["id"]` (+ gender / age / a few words of the `SUARA:` description). Price: call the generate tool with
    `estimate_only: true` first (free) and quote that number; the account tool gives the remaining credits. Generate
    with model **eleven_v4** (expression tags work; v3 also fine) and **`generations_count: 1`** (its default of 2
    doubles the cost); one flow per video (the first call creates it, pass its `flow_id` to every other call). One voice
    → the whole script in one call (split at paragraphs only if refused). Several speakers → one call per turn of `npm
    run suara -- rencana input/naskah.txt --json` (keep the line breaks: they are the pauses). Never call generate again
    to retry a clip (it charges again): read the result with the generations tool until `completed`, then download its
    `full_res_url` at once (signed, expires) to `input/klip/NN-<speaker>.mp3` with `curl -sSL --fail`, check `file`
    says audio. **Download blocked** (a chat sandbox whose network allows package managers only: 403, proxy or DNS
    error on `elevenlabsusercontent.com`) → never generate again; one line: "Suaranya sudah jadi di ElevenLabs, tapi
    sandbox chat ini belum boleh mengunduhnya. Pilih: (1) Settings → Capabilities → akses jaringan: pilih All domains
    atau tambahkan `elevenlabsusercontent.com`, lalu balas **lanjut**; atau (2) ketuk unduh di tiap pemutar suara di
    atas dan kirim filenya ke sini, urut sesuai nomornya." Then continue with whichever arrives.
    says audio. Clips → `npm run suara -- gabung input/vo-1.wav input/klip --jeda 0.6 --naskah input/naskah.txt` (0.6–0.8
    for slow/horror, 0.45 otherwise). Then step 4.
  - **Key:** write the ids + names into `input/suara.json`, `npm run suara -- buat input/naskah.txt input/vo-1.mp3
    --suara input/suara.json --ya`, then step 4.
- **BELUM TERSAMBUNG:** "Sambungkan ElevenLabs sekali, cukup login (tanpa kunci): habis itu suara selalu aku buatkan
  langsung". If picked: "Di aplikasi Claude buka **Customize → Connectors**, cari **ElevenLabs**, klik Connect, login ke
  akun ElevenLabs-mu, lalu balas **sudah**. Kalau aku belum bisa memakainya, mulai chat baru dan kirim naskahnya lagi."
  Never ask for an API key while the connector route exists. Only where there are no connectors (Codex, Antigravity,
  Claude Code without a Claude account): "Buka elevenlabs.io → Developers → API Keys → Create key, izinkan Text to
  Speech dan Voices (Read) (boleh tambah User (Read)), pasang batas kredit kalau mau, lalu tempel kuncinya di sini." →
  `npm run suara -- kunci <key>` (kept only on this computer, never printed in full; never repeat it in a reply or
  write it in project files) → continue as TERSAMBUNG. A buyer who would rather not connect ("tempel sendiri aja",
  "manual aja", "nggak mau login di sini") gets the paste-ready text below instead; do not push the connector twice.
- **TIDAK BISA MENGHUBUNGI** (no network to ElevenLabs here): choice 1 = "ElevenLabs: tempel teks di bawah, pilih model
  **Eleven v4** (atau v3), unduh MP3-nya, lalu kirim ke sini." and, under the choices, the paste-ready text.
- **Paste-ready text** (the buyer makes the voice on the ElevenLabs site): `npm run suara -- tempel input/naskah.txt`
  and relay everything under its `---` line exactly as printed, code blocks as code blocks (one short line before it,
  such as "Siap, ini sudah aku pisahkan per tokoh:", is fine; nothing after it). One voice → one box. Several
  speakers → **one box per speaker** (all of that speaker's turns, a blank line between turns), each with its own copy
  button and its voice description: the buyer copies once per speaker, generates once per speaker and sends back one
  file per speaker. Never give a several-speaker script as one block, never one box per turn unless the buyer asks for
  it (`--giliran`), and never send the buyer to a separate ElevenLabs editor to mark lines by hand. The files come
  back → "One file per speaker arrives" below.
- `KREDIT KURANG` / `KUNCI DITOLAK`: one plain line (sisa kredit / kunci tidak dikenali) and the other two choices.
- "Lepas ElevenLabs" / "hapus kunci" at any time → `npm run suara -- lepas`, then one line confirming it.

After the choice:
- **Rekam sendiri:** exactly one line, "Siap, aku tunggu rekamannya ya. Kirim file suaranya ke sini kalau sudah." If the
  script has expression tags, put it once more under it without tags and labels (one code block). Several speakers: one
  person changing voice per tokoh, or two people taking turns, still one take.
- **Another voice site** (not ElevenLabs, any TTS site or app): other sites read `[tags]` aloud, so relay `npm run
  suara -- tempel input/naskah.txt --polos` (everything under its `---` line): the spoken lines without tags and
  labels, one box for one voice, one box per speaker for several, one file per speaker sent back.
- **One file per speaker arrives** (as many files as the script has speakers; any file names): first `npm run align --
  --setup` until `MODEL READY` (step 4 needs it anyway; it lets the cuts follow the words), then `npm run suara -- susun
  input/vo-susun.wav <files…> --naskah input/naskah.txt` (`--jeda 0.6`–`0.8` for slow/horror). It finds which file is
  whose, cuts every file into its turns and joins them in script order. `SUSUN SIAP` → step 4 with that file, no
  question. `SUSUN PERLU DICEK` → read its `!` lines: a file that does not match its speaker → ask the buyer once, in
  plain words, which file is which voice, then run it again with `"pak darsa=<file>"` pairs and a new output name;
  unclear cuts without word timing → make `align -- --setup` work and run it again; still unclear → go on to step 4
  and let the word timing of the whole script show whether the order holds. Fewer files than speakers → ask for the
  missing voice by name; never fill a speaker with another speaker's voice.
- **Pieces arrive** (several numbered files): `npm run suara -- gabung input/vo-gabung.wav <files…> --naskah
  input/naskah.txt` (trims silence, levels every voice, natural pauses); compare the printed file order with the
  script's turns (fix the order, never the audio) → step 4.
- One take for the whole script per voice, never one per scene (the intonation must run on). When the voice arrives →
  step 4 without further questions, with the approved script and look. A buyer who later saves a Preset Kreator keeps the
  voices: narrator in `suara.elevenlabs`, the others in `suara.tokoh`.

