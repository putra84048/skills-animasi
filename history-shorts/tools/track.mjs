// Face tracks for a video clip (a Higgsfield image-to-video shot), so the drawn eyes follow faces that move.
// Writes <clip>.faces.json: {width, height, fps: 30, video: true, faces: [first-frame faces], track: [[face per track] per frame]}.
// Usage: node tools/track.mjs projects/<name>/media/img/<clip>.mp4   (make.mjs calls trackVideo itself)
import {mkdtempSync, readdirSync, rmSync, writeFileSync, existsSync} from 'node:fs';
import {join, resolve, dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ffmpeg} from './ff.mjs';

const FPS = 30;
const mid = (f) => [(f.leftEye.x + f.rightEye.x) / 2, (f.leftEye.y + f.rightEye.y) / 2];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// centred moving average over +-k frames for every number in a face
function smooth(seq, k = 2) {
  const nums = (f) => [f.leftEye.x, f.leftEye.y, f.rightEye.x, f.rightEye.y, f.mouth.x, f.mouth.y, f.eyeGap, f.eyeWidth, f.mouthWidth, f.roll || 0];
  const build = (f, v) => ({...f, leftEye: {x: v[0], y: v[1]}, rightEye: {x: v[2], y: v[3]}, mouth: {x: v[4], y: v[5]}, eyeGap: v[6], eyeWidth: v[7], mouthWidth: v[8], roll: v[9]});
  return seq.map((f, i) => {
    if (!f) return null;
    const acc = new Array(10).fill(0); let n = 0;
    for (let j = Math.max(0, i - k); j <= Math.min(seq.length - 1, i + k); j++) if (seq[j]) { nums(seq[j]).forEach((x, q) => (acc[q] += x)); n++; }
    return build(f, acc.map((x) => x / n));
  });
}

export function trackVideo(file, facesBin) {
  const dir = mkdtempSync(join(tmpdir(), 'track-'));
  try {
    ffmpeg(['-i', file, '-r', String(FPS), join(dir, 'f%04d.png')]);  // Remotion's ffmpeg has no fps filter; -r resamples
    const frames = readdirSync(dir).filter((f) => f.endsWith('.png')).sort().map((f) => join(dir, f));
    const r = spawnSync(facesBin, frames, {encoding: 'utf8', maxBuffer: 256 << 20});
    if (r.status) throw new Error(r.stderr);
    const byFile = new Map(JSON.parse(r.stdout).map((o) => [o.file, o]));
    // one entry per frame in frame order; a frame Vision could not read counts as no faces
    const per = frames.map((f) => byFile.get(f) || {file: f, width: 0, height: 0, faces: []});
    const {width, height} = per.find((p) => p.width) || per[0];
    // identities: every frame's faces match greedily (closest first) to the last known position of each track;
    // a face no track claims starts a new track (faces that appear later, or that Vision only finds sometimes)
    const first = per[0].faces;
    const tracks = [], last = [], missed = [];
    const open = (f, i) => { const t = new Array(i).fill(null); t.push(f); tracks.push(t); last.push(f); missed.push(0); };
    first.forEach((f) => open(f, 0));
    for (let i = 1; i < per.length; i++) {
      const cand = per[i].faces.map((f) => ({f, m: mid(f)}));
      const pairs = [];
      tracks.forEach((t, ti) => cand.forEach((c, ci) => {
        const L = last[ti], d = dist(c.m, mid(L)), ratio = c.f.eyeGap / L.eyeGap;
        // the longer a face has been lost (a turn, a hand in front), the further it may have moved, up to 2 eye gaps;
        // a face of a very different size is a different face (or a false hit on a sleeve)
        const reach = L.eyeGap * Math.min(2, 0.9 + 0.2 * missed[ti]);
        if (d < reach && ratio > 0.65 && ratio < 1.55) pairs.push({ti, ci, d});
      }));
      pairs.sort((a, b) => a.d - b.d);
      const takenT = new Set(), takenC = new Set();
      for (const p of pairs) if (!takenT.has(p.ti) && !takenC.has(p.ci)) { takenT.add(p.ti); takenC.add(p.ci); tracks[p.ti].push(cand[p.ci].f); last[p.ti] = cand[p.ci].f; missed[p.ti] = 0; }
      tracks.forEach((t, ti) => { if (!takenT.has(ti)) { t.push(null); missed[ti]++; } });
      cand.forEach((c, ci) => { if (!takenC.has(ci)) open(c.f, i); });
    }
    // join a track that ends to one that starts up to 1.5 s later nearby with a similar size: the same face lost
    // for a while (a spin, a hand in front). Then drop a track that sits on top of a longer one (the same face twice).
    const medGap = (t) => { const g = t.filter(Boolean).map((f) => f.eyeGap).sort((x, y) => x - y); return g[g.length >> 1]; };
    const span = (t) => [t.findIndex(Boolean), t.length - 1 - [...t].reverse().findIndex(Boolean)];
    for (let changed = true; changed;) {
      changed = false;
      for (let a = 0; a < tracks.length && !changed; a++) for (let b = 0; b < tracks.length && !changed; b++) {
        if (a === b) continue;
        const [, ea] = span(tracks[a]), [sb] = span(tracks[b]);
        if (sb <= ea || sb - ea > 45) continue;
        // compare each track's median face size: the frames next to a turn are foreshortened and unreliable
        const fa = tracks[a][ea], fb = tracks[b][sb], ga = medGap(tracks[a]), gb = medGap(tracks[b]), ratio = gb / ga;
        if (dist(mid(fa), mid(fb)) < Math.max(ga, gb) * 4 && ratio > 0.6 && ratio < 1.7) {
          for (let i = sb; i < tracks[b].length; i++) if (tracks[b][i]) tracks[a][i] = tracks[b][i];
          tracks.splice(b, 1); changed = true;
        }
      }
    }
    const seen = (t) => t.filter(Boolean).length;
    for (let a = tracks.length - 1; a >= 0; a--) for (let b = 0; b < tracks.length; b++) {
      if (a === b || !tracks[a] || seen(tracks[b]) < seen(tracks[a])) continue;
      let both = 0, close = 0;
      tracks[a].forEach((f, i) => { const g = tracks[b][i]; if (f && g) { both++; if (dist(mid(f), mid(g)) < Math.max(f.eyeGap, g.eyeGap)) close++; } });
      if (both > 5 && close > 0.6 * both) { tracks.splice(a, 1); break; }
    }
    // a face much smaller than its own median is turning away (side of the head, foreshortened): no eyes there,
    // as in Voggle (no eyes on a head that isn't facing us)
    for (const tr of tracks) { const g = medGap(tr); tr.forEach((f, i) => { if (f && f.eyeGap < 0.6 * g) tr[i] = null; }); }
    // fill short misses (up to 8 frames) by holding the last position; longer gaps stay empty (no eyes there)
    const filled = tracks.map((t) => {
      const out = t.slice();
      for (let i = 1; i < out.length; i++) if (!out[i]) {
        let j = i; while (j < out.length && !t[j]) j++;
        if (j - i <= 8 && out[i - 1]) for (let q = i; q < j; q++) out[q] = {...out[i - 1]};
        // a long gap is a turn away: the frames just before and after it are the head turning, so no eyes there either
        else if (j - i > 8) { for (let q = Math.max(0, i - 4); q < i; q++) out[q] = null; for (let q = j; q < Math.min(out.length, j + 4); q++) out[q] = null; i = j + 3; }
      }
      return smooth(out);
    });
    // keep tracks that are found in at least half the frames (a face turned away for a moment still counts;
    // a false hit on a sleeve or a hat comes and goes). Order: left to right by first position, so a plan's
    // eyes list reads like the picture.
    const keep = filled.filter((t) => t.filter(Boolean).length >= 0.5 * t.length)
      .sort((a, b) => mid(a.find(Boolean))[0] - mid(b.find(Boolean))[0]);
    const track = per.map((_, i) => keep.map((t) => t[i]));
    const out = {file, width, height, fps: FPS, video: true, faces: keep.map((t) => t.find(Boolean)), track,
      note: `${first.length} face(s) on frame 1, ${tracks.length} tracks, ${keep.length} kept (seen in >= 50 % of ${per.length} frames)`};
    writeFileSync(file.replace(/\.[a-z0-9]+$/i, '.faces.json'), JSON.stringify(out));
    return out;
  } finally { rmSync(dir, {recursive: true, force: true}); }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const bin = join(dirname(fileURLToPath(import.meta.url)), '..', '.cache', 'faces');
  if (!existsSync(bin)) { console.error('build the face finder first: node tools/make.mjs <project> --sheet'); process.exit(1); }
  for (const f of process.argv.slice(2)) { const o = trackVideo(resolve(f), bin); console.log(f, o.note); }
}
