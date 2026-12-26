# Kreatorlab Motion Graphics — Voice / ElevenLabs (detail)

Full Step A3. Open with `muse.read` when the script is approved and voice is needed, when a voice file/pieces arrive, or when ElevenLabs connection/credits/download fails.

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
3 Sudah punya file suaranya, atau mau pakai situs suara lain? Kirim filenya ke sini (MP3/WAV): satu file utuh, atau potongan per tokoh yang diberi nomor (01-narator, 02-pak-darsa, …). Pakai situs lain? Bilang aja, aku kasih teks bersihnya.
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
    atas dan kirim filenya ke sini, urut sesuai nomornya." Then continue with whichever arrives. Clips → `npm run suara -- gabung input/vo-1.wav input/klip --jeda 0.6 --naskah input/naskah.txt` (0.6–0.8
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
  write it in project files) → continue as TERSAMBUNG.
- **TIDAK BISA MENGHUBUNGI** (no network to ElevenLabs here): choice 1 = "ElevenLabs: tempel teks di bawah, pilih model
  **Eleven v4** (atau v3), unduh MP3-nya, lalu kirim ke sini." and, under the choices, `👉 Tempel ke ElevenLabs:` + one code block
  with the spoken lines and their `[tags]` only (no headers, no direction lines, no `NAMA:` labels). Several speakers →
  add: "Beda suara per tokoh: pakai ElevenLabs Studio, pasang suara narator untuk semua, blok baris tokoh lalu ganti
  suaranya, export satu MP3."
- `KREDIT KURANG` / `KUNCI DITOLAK`: one plain line (sisa kredit / kunci tidak dikenali) and the other two choices.
- "Lepas ElevenLabs" / "hapus kunci" at any time → `npm run suara -- lepas`, then one line confirming it.

After the choice:
- **Rekam sendiri:** exactly one line, "Siap, aku tunggu rekamannya ya. Kirim file suaranya ke sini kalau sudah." If the
  script has expression tags, put it once more under it without tags and labels (one code block). Several speakers: one
  person changing voice per tokoh, or two people taking turns, still one take.
- **Another voice site** (not ElevenLabs, any TTS site or app): other sites read `[tags]` aloud, so give the spoken
  lines without tags and labels. One voice → one code block. Several speakers → one short numbered block per turn of
  `npm run suara -- rencana input/naskah.txt --json` (`01 · Narator`, `02 · Pak Darsa`, …) + "Buat tiap nomor dengan
  suara tokohnya, simpan dengan nomor yang sama (01-narator.mp3, …), lalu kirim semuanya ke sini."
- **Pieces arrive** (several numbered files): `npm run suara -- gabung input/vo-gabung.wav <files…> --naskah
  input/naskah.txt` (trims silence, levels every voice, natural pauses); compare the printed file order with the
  script's turns (fix the order, never the audio) → step 4.
- One take for the whole script per voice, never one per scene (the intonation must run on). When the voice arrives →
  step 4 without further questions, with the approved script and look. A buyer who later saves a Preset Kreator keeps the
  voices: narrator in `suara.elevenlabs`, the others in `suara.tokoh`.
