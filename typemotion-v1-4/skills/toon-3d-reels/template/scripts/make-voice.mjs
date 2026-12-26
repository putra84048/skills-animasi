// Records every line of a story and saves how long each one runs,
// so captions and scenes follow the real voice timing.
//
// It always needs a story and one action flag. Without them it refuses and does
// nothing, so a stray run can never spend credits or replace a recording.
//
//   node scripts/make-voice.mjs <story> --list-voices   show your ElevenLabs voices
//   node scripts/make-voice.mjs <story> --find-voices   search the shared Voice Library
//   node scripts/make-voice.mjs <story> --check         show cost and credits, record nothing
//   node scripts/make-voice.mjs <story> --elevenlabs    record with ElevenLabs v4, spends credits
//
// Add --voice=<id> to --elevenlabs to record only that voice from beats.json
// and leave every other line as it is. Beats with voice "silent" are skipped.
//
// ElevenLabs settings live in a local .env file (see .env.example).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const story = args.find((a) => !a.startsWith("--"));
const has = (flag) => args.includes(flag);

const ACTIONS = ["--list-voices", "--find-voices", "--check", "--elevenlabs"];
if (!story || ACTIONS.filter(has).length !== 1) {
  console.error(`Refusing to run: make-voice needs a story name and exactly one of ${ACTIONS.join(", ")}.`);
  console.error("Usage: node scripts/make-voice.mjs <story> <flag> [--voice=<id>]");
  console.error("Nothing was recorded and no credits were spent.");
  process.exit(1);
}

if (existsSync(".env")) {
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

// Every action talks to ElevenLabs, so stop here, before anything is read or spent.
const NO_KEY = "Belum ada API key ElevenLabs. Jalankan node scripts/set-key.mjs di terminalmu sendiri, lalu coba lagi. Tidak ada kredit yang terpakai.";
if (!process.env.ELEVENLABS_API_KEY) {
  console.error("ELEVENLABS_API_KEY is missing. Save it with node scripts/set-key.mjs. Nothing was recorded.");
  console.error(NO_KEY);
  process.exit(1);
}

// Each voice in beats.json maps to ELEVENLABS_<VOICE>_VOICE in .env.
const voiceEnv = (beat) => `ELEVENLABS_${beat.voice.toUpperCase()}_VOICE`;

// Names the line the creator adds to .env by hand. Never prints what .env holds.
const missingVoice = (envName) => {
  console.error(`${envName} is missing in .env. Nothing was recorded.`);
  console.error(
    `Belum ada voice id untuk ${envName}. Buka file .env di folder project dengan Notepad (Windows) atau TextEdit (Mac), ` +
      `tambahkan baris ${envName}= lalu tempel voice id tepat setelah tanda =, simpan, lalu coba lagi. Tidak ada kredit yang terpakai.`,
  );
  process.exit(1);
};

const beats = JSON.parse(readFileSync(`src/stories/${story}/beats.json`, "utf8")).filter((b) => b.voice !== "silent");
const spokenText = (beat) => (beat.speak ?? beat.text).replace(/\*/g, "");
const totalCharacters = beats.reduce((n, b) => n + spokenText(b).length, 0);

const ELEVEN_API = "https://api.elevenlabs.io";
const ELEVEN_MODEL = process.env.ELEVENLABS_MODEL || "eleven_v4";
const key = process.env.ELEVENLABS_API_KEY;

const eleven = async (path, init = {}) => {
  const res = await fetch(`${ELEVEN_API}${path}`, {
    ...init,
    headers: { "xi-api-key": key, "Content-Type": "application/json", ...init.headers },
  });
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res;
};

const creditsLeft = async () => {
  const sub = await (await eleven("/v1/user/subscription")).json();
  return sub.character_limit - sub.character_count;
};

if (has("--list-voices")) {
  const { voices } = await (await eleven("/v2/voices?page_size=100")).json();
  for (const v of voices) {
    const labels = Object.values(v.labels ?? {}).join(", ");
    console.log(`${v.voice_id}  ${v.name}  [${labels}]`);
  }
  process.exit(0);
}

if (has("--find-voices")) {
  // Search the shared Voice Library in the language set by ELEVENLABS_LANGUAGE.
  for (const gender of ["male", "female"]) {
    const query = `language=${process.env.ELEVENLABS_LANGUAGE || "id"}&gender=${gender}&page_size=30&sort=trending`;
    const { voices } = await (await eleven(`/v1/shared-voices?${query}`)).json();
    console.log(`--- ${gender}`);
    for (const v of voices) {
      const summary = (v.description ?? "").replace(/\s+/g, " ").slice(0, 110);
      console.log(
        [v.public_owner_id, v.voice_id, v.name, v.age, v.accent, v.use_case, v.descriptive,
          `free:${v.free_users_allowed}`, summary, v.preview_url].join(" | "),
      );
    }
  }
  process.exit(0);
}

if (has("--check")) {
  const left = await creditsLeft();
  console.log(`Script: ${totalCharacters} characters. Credits left: ${left}. Model: ${ELEVEN_MODEL}.`);
  console.log(left >= totalCharacters ? "Enough for one full recording." : "Not enough credits yet.");
  process.exit(0);
}

const outDir = `public/voice/${story}`;
const tmpDir = `${outDir}/_tmp`;

const recordElevenLabs = async (beat, index, target) => {
  const envName = voiceEnv(beat);
  const voiceId = process.env[envName];
  if (!voiceId) missingVoice(envName);
  const res = await eleven(`/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
    method: "POST",
    body: JSON.stringify({
      text: spokenText(beat),
      model_id: ELEVEN_MODEL,
      language_code: process.env.ELEVENLABS_LANGUAGE || "id",
      voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      previous_text: index > 0 ? spokenText(beats[index - 1]) : undefined,
      next_text: index < beats.length - 1 ? spokenText(beats[index + 1]) : undefined,
    }),
  });
  writeFileSync(target, Buffer.from(await res.arrayBuffer()));
};

const useEleven = has("--elevenlabs");
const onlyVoice = args.find((a) => a.startsWith("--voice="))?.slice(8);
const targets = onlyVoice ? beats.filter((b) => b.voice === onlyVoice) : beats;
if (targets.length === 0) {
  console.error(`No lines to record${onlyVoice ? ` for voice "${onlyVoice}"` : ""} in ${story}.`);
  process.exit(1);
}
// Check every voice id before the first take, so a missing one cannot stop a run halfway.
for (const beat of targets) if (!process.env[voiceEnv(beat)]) missingVoice(voiceEnv(beat));
if (useEleven) {
  const needed = targets.reduce((n, b) => n + spokenText(b).length, 0);
  const left = await creditsLeft();
  if (left < needed) {
    console.error(`Stopped before spending anything: ${needed} characters needed, ${left} credits left.`);
    process.exit(1);
  }
}

// Record everything first, so a failed run leaves the current voice in place.
mkdirSync(tmpDir, { recursive: true });
for (const beat of targets) {
  const raw = `${tmpDir}/${beat.id}.mp3`;
  await recordElevenLabs(beat, beats.indexOf(beat), raw);
  console.log("recorded", beat.id, spokenText(beat));
}

const voiceFile = `src/stories/${story}/voice.json`;
const durations = existsSync(voiceFile) ? JSON.parse(readFileSync(voiceFile, "utf8")) : {};
for (const beat of targets) {
  const target = `${outDir}/${beat.id}.mp3`;
  // Trim the silence each take leaves at both ends.
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-i", `${tmpDir}/${beat.id}.mp3`,
    "-af", `silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse${
      // Narration records quiet, so lift it to sit with the rest of the mix.
      useEleven && beat.voice === "narrator" ? ",volume=5.5dB,alimiter=limit=0.9:level=false" : ""
    }`,
    target,
  ]);
  const seconds = execFileSync("ffprobe", [
    "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", target,
  ]).toString().trim();
  durations[beat.id] = Number(Number(seconds).toFixed(3));
}

rmSync(tmpDir, { recursive: true, force: true });
writeFileSync(voiceFile, JSON.stringify(durations, null, 2));
console.log(`Done with ${ELEVEN_MODEL}.`);
process.exit(0);
