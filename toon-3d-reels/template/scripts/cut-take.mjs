// Cuts one long voice take into a file per line and updates the story's timing.
// Run: node scripts/cut-take.mjs <story> voice-takes/narrator.wav narrator-cues.json
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [story, take, cueFile] = process.argv.slice(2);
if (!story || !take || !cueFile) {
  console.error("Usage: node scripts/cut-take.mjs <story> <take.wav> <cues.json in the story folder>");
  process.exit(1);
}
const base = `src/stories/${story}`;
const cues = JSON.parse(readFileSync(`${base}/${cueFile}`, "utf8"));
const durations = existsSync(`${base}/voice.json`) ? JSON.parse(readFileSync(`${base}/voice.json`, "utf8")) : {};
mkdirSync(`public/voice/${story}`, { recursive: true });

const LEAD = 0.03;
const TAIL = 0.08;

for (const [id, [from, to]] of Object.entries(cues)) {
  const start = Math.max(0, from - LEAD);
  const length = to + TAIL - start;
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-i", take,
    "-af",
    `atrim=start=${start}:duration=${length},asetpts=PTS-STARTPTS,volume=5.5dB,alimiter=limit=0.9:level=false,afade=t=in:d=0.012,afade=t=out:st=${length - 0.04}:d=0.04`,
    "-b:a", "192k", `public/voice/${story}/${id}.mp3`,
  ]);
  durations[id] = Number(length.toFixed(3));
}

writeFileSync(`${base}/voice.json`, JSON.stringify(durations, null, 2));
console.log(`Cut ${Object.keys(cues).length} lines.`);
