// Records every line of one voice as ONE continuous take, so the voice stays
// consistent. Cut the take into lines afterwards with cut-take.mjs.
//
//   node scripts/record-take.mjs <story> narrator --check    show characters and credits, record nothing
//   node scripts/record-take.mjs <story> narrator --record   record voice-takes/narrator.mp3 and .wav, spends credits
//
// The second argument is the `voice` value in beats.json. Its voice id comes from
// ELEVENLABS_<VOICE>_VOICE in .env, for example ELEVENLABS_NARRATOR_VOICE.
// Optional in .env: ELEVENLABS_LANGUAGE, a language code such as id or en.
// The API key is read from .env and is never printed.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const [story, voice] = args.filter((a) => !a.startsWith("--"));
if (!story || !voice || args.includes("--check") === args.includes("--record")) {
  console.error("Usage: node scripts/record-take.mjs <story> <voice> --check | --record");
  console.error("Nothing was recorded and no credits were spent.");
  process.exit(1);
}

if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

const key = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env[`ELEVENLABS_${voice.toUpperCase()}_VOICE`];
const model = process.env.ELEVENLABS_MODEL || "eleven_v4";
const language = process.env.ELEVENLABS_LANGUAGE;
const voiceEnv = `ELEVENLABS_${voice.toUpperCase()}_VOICE`;
// Both stops happen before any request, so nothing is spent. .env contents are never printed.
if (!key) {
  console.error("ELEVENLABS_API_KEY is missing. Save it with node scripts/set-key.mjs. Nothing was recorded.");
  console.error("Belum ada API key ElevenLabs. Jalankan node scripts/set-key.mjs di terminalmu sendiri, lalu coba lagi. Tidak ada kredit yang terpakai.");
  process.exit(1);
}
if (!voiceId) {
  console.error(`${voiceEnv} is missing in .env. Nothing was recorded.`);
  console.error(
    `Belum ada voice id untuk ${voiceEnv}. Buka file .env di folder project dengan Notepad (Windows) atau TextEdit (Mac), ` +
      `tambahkan baris ${voiceEnv}= lalu tempel voice id tepat setelah tanda =, simpan, lalu coba lagi. Tidak ada kredit yang terpakai.`,
  );
  process.exit(1);
}

const beats = JSON.parse(readFileSync(`src/stories/${story}/beats.json`, "utf8"));
const lines = beats.filter((b) => b.voice === voice).map((b) => (b.speak ?? b.text).replace(/\*/g, "").trim());
if (lines.length === 0) throw new Error(`No lines for voice "${voice}" in ${story}.`);

// A blank line between lines gives the model a clear pause to cut on.
const text = lines.join("\n\n");

const eleven = async (path, init = {}) => {
  const res = await fetch(`https://api.elevenlabs.io${path}`, {
    ...init,
    headers: { "xi-api-key": key, "Content-Type": "application/json", ...init.headers },
  });
  if (!res.ok) {
    const body = (await res.text()).slice(0, 300).split(key).join("[key]");
    throw new Error(`ElevenLabs ${res.status}: ${body}`);
  }
  return res;
};

const sub = await (await eleven("/v1/user/subscription")).json();
const left = sub.character_limit - sub.character_count;
console.log(`${lines.length} lines, ${text.length} characters. Credits left: ${left}. Model: ${model}.`);
if (args.includes("--check")) process.exit(0);
if (left < text.length) {
  console.error("Stopped before spending anything: not enough credits.");
  process.exit(1);
}

const res = await eleven(`/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
  method: "POST",
  body: JSON.stringify({
    text,
    model_id: model,
    language_code: language || undefined,
    voice_settings: { stability: 0.5, similarity_boost: 0.75 },
  }),
});

mkdirSync("voice-takes", { recursive: true });
const mp3 = `voice-takes/${voice}.mp3`;
const wav = `voice-takes/${voice}.wav`;
writeFileSync(mp3, Buffer.from(await res.arrayBuffer()));
// find-speech.mjs reads 16-bit mono WAV at 44.1 kHz.
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", mp3, "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", wav]);
console.log(`Saved ${mp3} and ${wav}. Next: node scripts/find-speech.mjs ${wav}`);
