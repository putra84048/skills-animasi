// Lists spoken stretches in a WAV take, to help map it to script lines.
// Run: node scripts/find-speech.mjs voice-takes/narrator.wav
import { readFileSync } from "node:fs";
const file = process.argv[2];
const buf = readFileSync(file);
const dataAt = buf.indexOf("data") + 8;
const pcm = buf.subarray(dataAt);
const sr = 44100, hop = Math.round(sr * 0.01);
const db = [];
for (let i = 0; i + hop * 2 <= pcm.length; i += hop * 2) {
  let s = 0;
  for (let j = 0; j < hop; j++) { const v = pcm.readInt16LE(i + j * 2) / 32768; s += v * v; }
  db.push(10 * Math.log10(s / hop + 1e-10));
}
const threshold = Number(process.argv[3] ?? -38), minGap = Number(process.argv[4] ?? 0.1);
const segs = []; let start = null, last = null;
db.forEach((v, i) => {
  const t = i * 0.01;
  if (v > threshold) {
    if (start === null) start = t;
    else if (t - last >= minGap) { segs.push([start, last]); start = t; }
    last = t;
  }
});
if (start !== null) segs.push([start, last]);
console.log(segs.length, "segments");
console.log(segs.map(([a, b], i) => `${i + 1}:${a.toFixed(2)}-${b.toFixed(2)}`).join(" "));
