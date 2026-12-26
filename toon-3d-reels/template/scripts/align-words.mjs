// Finds when every word of a story is spoken, so captions and acting can
// land on the real voice.
//
//   node scripts/align-words.mjs <story>            ElevenLabs forced alignment
//   node scripts/align-words.mjs <story> --energy   no network, split by loudness
//   node scripts/align-words.mjs <story> b1 b2      only these beats, keep the rest
//   node scripts/align-words.mjs <story> --raw=FILE no network, refine a saved aligner
//                                                   result in the words.json shape
//
// Writes src/stories/<story>/words.json:
//   { "b1": [["Siang", 0.03, 0.22], ["itu", 0.24, 0.5], ...] }
// Each entry is [word, start, end] in seconds from the start of that beat's clip.
//
// The aligner can run 0.25 s late on a word that opens with a stop consonant,
// because it lands on a dip inside the word. So every start is then moved to the
// real onset in the clip's loudness (see refineStarts).
//
// If the API refuses a beat, that beat falls back to loudness splitting and the
// summary says so. Run from the project folder. The API key is read from .env
// and is never printed.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith("--"));
const story = positional[0];
if (!story) {
  console.error("Usage: node scripts/align-words.mjs <story> [beat ids] [--energy] [--raw=FILE]");
  process.exit(1);
}
const only = positional.slice(1);
const energyOnly = args.includes("--energy");
const rawPath = args.find((a) => a.startsWith("--raw="))?.slice(6);
const raw = rawPath ? JSON.parse(readFileSync(rawPath, "utf8")) : null;

const readKey = () => {
  if (!existsSync(".env")) return undefined;
  for (const line of readFileSync(".env", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*ELEVENLABS_API_KEY\s*=\s*(.*?)\s*$/);
    if (match) return match[1].replace(/^["']|["']$/g, "") || undefined;
  }
  return undefined;
};

const key = readKey();
const redact = (text) => (key ? String(text).split(key).join("[key]") : String(text));

const beats = JSON.parse(readFileSync(`src/stories/${story}/beats.json`, "utf8"));
const outPath = `src/stories/${story}/words.json`;
/** Stage directions such as [whispers] are for the voice model, never for the words. */
const spoken = (beat) => (beat.speak ?? beat.text).replace(/\*/g, "").replace(/\[[^\]]*\]\s*/g, "").trim();
const round = (n) => Math.round(n * 1000) / 1000;

/** Asks ElevenLabs for word times. Throws with the reason if it refuses. */
const forcedAlign = async (id, text) => {
  const audio = readFileSync(`public/voice/${story}/${id}.mp3`);
  const form = new FormData();
  form.append("file", new Blob([audio], { type: "audio/mpeg" }), `${id}.mp3`);
  form.append("text", text);
  const res = await fetch("https://api.elevenlabs.io/v1/forced-alignment", {
    method: "POST",
    headers: { "xi-api-key": key },
    body: form,
  });
  if (!res.ok) {
    const error = new Error(`HTTP ${res.status}: ${redact((await res.text()).slice(0, 200))}`);
    error.status = res.status;
    throw error;
  }
  const json = await res.json();
  const words = json.words.filter((w) => w.text.trim());
  const tokens = text.split(/\s+/);
  if (words.length !== tokens.length) {
    throw new Error(`got ${words.length} words for ${tokens.length} in the text`);
  }
  // Keep the script's own spelling and punctuation, take only the times.
  return {
    loss: json.loss,
    words: tokens.map((token, i) => [token, round(words[i].start), round(words[i].end)]),
  };
};

/** Loudness per 10 ms, in dB, lightly smoothed. */
const envelope = (id) => {
  const decoded = spawnSync(
    "ffmpeg",
    ["-loglevel", "error", "-i", `public/voice/${story}/${id}.mp3`, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"],
    { maxBuffer: 1e8 },
  );
  if (decoded.status !== 0) throw new Error(`ffmpeg could not read ${id}.mp3`);
  const pcm = decoded.stdout;
  const samples = pcm.length / 2;
  const hop = 160;
  const win = 320;
  const raw = [];
  for (let i = 0; i + win < samples; i += hop) {
    let sum = 0;
    for (let k = 0; k < win; k++) {
      const v = pcm.readInt16LE((i + k) * 2);
      sum += v * v;
    }
    raw.push(10 * Math.log10(sum / win + 1));
  }
  return raw.map((v, i) => (raw[i - 1] ?? v) / 4 + v / 2 + (raw[i + 1] ?? v) / 4);
};

const REACH = 0.3; // how far before the aligned start a real onset can be, seconds
const SILENT = 45; // dB below the clip's peak that counts as no voice at all
const RISE = 12; // dB below the next peak where the word counts as started

/**
 * Moves word starts to where the voice really rises out of silence. A silent gap
 * only belongs to this word if the word opens with a stop consonant, or follows
 * punctuation. Anywhere else it is a stop inside the word before, so the
 * aligner's time stands.
 */
const refineStarts = (id, words) => {
  const env = envelope(id);
  const peak = Math.max(...env);
  const onset = env.findIndex((v) => v > peak - 30);
  const out = words.map((w) => [...w]);

  out.forEach((word, i) => {
    if (i === 0) {
      word[1] = round(Math.min(word[1], onset / 100));
      return;
    }
    if (!/^[pbtdkgcj]/i.test(word[0]) && !/[.,?!]$/.test(out[i - 1][0])) return;

    const from = Math.max(Math.round(out[i - 1][1] * 100) + 8, Math.round((word[1] - REACH) * 100));
    const to = Math.min(env.length - 2, Math.round(word[1] * 100) + 5);
    let quiet = -1;
    for (let k = from; k <= to; k++) if (env[k] < peak - SILENT) quiet = k;
    if (quiet < 0) return;

    const top = Math.max(...env.slice(quiet, quiet + 15));
    let rise = quiet;
    while (rise < env.length - 1 && env[rise] < top - RISE) rise++;

    // Another dip before the aligned time means that silence was in the word before.
    const between = env.slice(rise, Math.round(word[1] * 100) - 3);
    if (between.length && top - Math.min(...between) > RISE + 4) return;
    word[1] = round(rise / 100);
  });

  out.forEach((word, i) => {
    const next = out[i + 1];
    if (next) word[2] = next[1];
    if (word[2] < word[1]) word[2] = word[1];
  });
  return out;
};

const syllables = (word) => Math.max(1, (word.toLowerCase().match(/[aiueo]+/g) ?? []).length);

/** Shares the speech span out by syllable count, then snaps each join to the nearest dip. */
const energySplit = (id, text) => {
  const env = envelope(id);
  const peak = Math.max(...env);
  const first = env.findIndex((v) => v > peak - 30);
  let last = env.length - 1;
  while (last > 0 && env[last] < peak - 30) last--;

  const tokens = text.split(/\s+/);
  const weights = tokens.map(syllables);
  const total = weights.reduce((a, b) => a + b, 0);
  const joins = [first];
  let used = 0;
  for (let i = 0; i < tokens.length - 1; i++) {
    used += weights[i];
    const guess = first + ((last - first) * used) / total;
    const reach = 12;
    let best = Math.round(guess);
    for (let k = Math.round(guess - reach); k <= guess + reach; k++) {
      if (k > joins[joins.length - 1] + 5 && k < last && env[k] < env[best]) best = k;
    }
    joins.push(best);
  }
  joins.push(last);
  return tokens.map((token, i) => [token, round(joins[i] / 100), round(joins[i + 1] / 100)]);
};

const problems = (id, words) => {
  const found = [];
  words.forEach(([word, start, end], i) => {
    if (!(end >= start)) found.push(`${id} "${word}" ends before it starts`);
    if (i && start < words[i - 1][1]) found.push(`${id} "${word}" starts before the word ahead of it`);
  });
  return found;
};

const previous = existsSync(outPath) ? JSON.parse(readFileSync(outPath, "utf8")) : {};
const result = {};
const fellBack = [];
const warnings = [];
let aligned = 0;
let blocked = energyOnly ? "--energy was asked for" : key ? null : "ELEVENLABS_API_KEY is not in .env";

for (const beat of beats) {
  // A silent beat has no clip to align, so its hand-timed words stay.
  if (beat.voice === "silent") {
    if (previous[beat.id]) result[beat.id] = previous[beat.id];
    continue;
  }
  const text = spoken(beat);
  if (!text) continue;
  if (only.length && !only.includes(beat.id)) {
    if (previous[beat.id]) result[beat.id] = previous[beat.id];
    continue;
  }

  let words;
  if (raw) {
    words = refineStarts(beat.id, raw[beat.id]);
    aligned++;
    console.log(`${beat.id} REFINED  ${words.map((w) => `${w[0]} ${w[1]}`).join(" | ")}`);
  } else if (!blocked) {
    try {
      const got = await forcedAlign(beat.id, text);
      words = refineStarts(beat.id, got.words);
      aligned++;
      console.log(`${beat.id} loss ${got.loss.toFixed(3)}  ${words.map((w) => `${w[0]} ${w[1]}`).join(" | ")}`);
    } catch (error) {
      const reason = redact(error.message);
      fellBack.push(`${beat.id} (${reason})`);
      // Auth, quota and rate refusals will repeat, so stop asking.
      if ([401, 402, 403, 429].includes(error.status)) blocked = reason;
    }
  }
  if (!words) {
    words = energySplit(beat.id, text);
    if (blocked) fellBack.push(`${beat.id} (${blocked})`);
    console.log(`${beat.id} ENERGY  ${words.map((w) => `${w[0]} ${w[1]}`).join(" | ")}`);
  }
  warnings.push(...problems(beat.id, words));
  result[beat.id] = words;
}

const lines = Object.entries(result).map(([id, words]) => `  ${JSON.stringify(id)}: ${JSON.stringify(words)}`);
writeFileSync(outPath, `{\n${lines.join(",\n")}\n}\n`);

console.log(`\n${aligned} beats force-aligned, ${new Set(fellBack.map((f) => f.split(" ")[0])).size} on the energy fallback.`);
if (fellBack.length) console.log(`Fallback used, these times are estimates:\n  ${[...new Set(fellBack)].join("\n  ")}`);
if (warnings.length) console.log(`Check these:\n  ${warnings.join("\n  ")}`);
console.log(`Wrote ${outPath}`);
