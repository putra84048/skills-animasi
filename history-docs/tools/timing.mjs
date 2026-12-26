// Voice in, timing out. No speech model: ffmpeg finds the pauses, the script supplies the words.
// 1) silencedetect finds every pause; 2) the N-1 pauses that best match where each sentence
// should end (by syllable count) become sentence boundaries; 3) words inside a sentence are
// spread over its speaking time by syllables, skipping any pauses inside it (commas).
import {ffmpeg, durationOf} from './ff.mjs';
import {cardinal, ordinal, year} from '../src/engine/text.js';

export const syllables = (w) => {
  const s = w.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (/^\d+$/.test(s)) return Math.max(2, s.length * 1.6); // numbers are said as several words
  const m = s.replace(/e$/, '').match(/[aeiouy]+/g);
  return Math.max(1, m ? m.length : 1);
};
export const wordsOf = (sentence) => sentence.split(/\s+/).filter(Boolean);

export function detectSilences(file, noise = -35, minDur = 0.16) {
  const r = ffmpeg(['-i', file, '-af', `silencedetect=noise=${noise}dB:d=${minDur}`, '-f', 'null', '-']);
  const out = [];
  let s = null;
  for (const line of r.stderr.split('\n')) {
    const a = line.match(/silence_start: ([\d.]+)/);
    const b = line.match(/silence_end: ([\d.]+)/);
    if (a) s = parseFloat(a[1]);
    if (b && s != null) { out.push([s, parseFloat(b[1])]); s = null; }
  }
  return out;
}

export function timeVoice(file, sentences, opts = {}) {
  const dur = durationOf(file);
  const sil = detectSilences(file, opts.noise ?? -35, opts.minPause ?? 0.12);
  const lead = sil.length && sil[0][0] <= 0.02 ? sil[0][1] : 0;
  const tail = sil.length && sil[sil.length - 1][1] >= dur - 0.05 ? sil[sil.length - 1][0] : dur;
  const gaps = sil.filter(([a, b]) => a > lead + 0.05 && b < tail - 0.05);
  // chunks = runs of words between punctuation marks; every chunk end is a place a pause may be
  const chunks = [];
  sentences.forEach((sen, si) => {
    let cur = [];
    const ws = wordsOf(sen);
    ws.forEach((w, k) => { cur.push(w); if (/[,;:!?.—-]$/.test(w) || k === ws.length - 1) { chunks.push({si, words: cur, last: k === ws.length - 1}); cur = []; } });
  });
  chunks.forEach((c) => (c.syl = c.words.reduce((n, w) => n + syllables(w), 0)));
  const total = chunks.reduce((n, c) => n + c.syl, 0), span = tail - lead;
  const B = chunks.slice(0, -1).map((c, k) => ({type: c.last ? 'sent' : 'comma', exp: lead + (chunks.slice(0, k + 1).reduce((n, x) => n + x.syl, 0) / total) * span}));
  // align boundaries <-> pauses (edit-distance style): match, skip a boundary (no pause there), or skip a pause (a breath)
  const nB = B.length, nG = gaps.length, INF = 1e9;
  const len = (g) => g[1] - g[0], mid = (g) => (g[0] + g[1]) / 2;
  const cMatch = (b, g) => (8 * Math.abs(mid(g) - b.exp)) / span - (b.type === 'sent' ? 4 * Math.min(0.8, len(g)) : 1.5 * Math.min(0.5, len(g)));
  const cSkipB = (b) => (b.type === 'sent' ? 2.5 : 0.3);
  const cSkipG = (g) => 0.4 + 4 * Math.min(0.6, len(g));
  const dp = Array.from({length: nB + 1}, () => new Array(nG + 1).fill(INF));
  const bk = Array.from({length: nB + 1}, () => new Array(nG + 1).fill(null));
  dp[0][0] = 0;
  for (let i = 0; i <= nB; i++) for (let j = 0; j <= nG; j++) {
    if (i && j && dp[i - 1][j - 1] + cMatch(B[i - 1], gaps[j - 1]) < dp[i][j]) { dp[i][j] = dp[i - 1][j - 1] + cMatch(B[i - 1], gaps[j - 1]); bk[i][j] = 'm'; }
    if (i && dp[i - 1][j] + cSkipB(B[i - 1]) < dp[i][j]) { dp[i][j] = dp[i - 1][j] + cSkipB(B[i - 1]); bk[i][j] = 'b'; }
    if (j && dp[i][j - 1] + cSkipG(gaps[j - 1]) < dp[i][j]) { dp[i][j] = dp[i][j - 1] + cSkipG(gaps[j - 1]); bk[i][j] = 'g'; }
  }
  const match = new Array(nB).fill(null), breaths = [];
  for (let i = nB, j = nG; i || j;) { const o = bk[i][j]; if (o === 'm') { match[i - 1] = gaps[j - 1]; i--; j--; } else if (o === 'b') i--; else { breaths.push(gaps[j - 1]); j--; } }
  // boundary times; skipped ones are placed by syllables between their matched neighbours
  const bt = match.map((g) => (g ? [g[0], g[1]] : null));
  const cum = []; let acc = 0; chunks.forEach((c) => { acc += c.syl; cum.push(acc); });
  for (let k = 0; k < nB; k++) if (!bt[k]) {
    let a = k - 1; while (a >= 0 && !bt[a]) a--;
    let z = k + 1; while (z < nB && !bt[z]) z++;
    const ta = a >= 0 ? bt[a][1] : lead, tz = z < nB ? bt[z][0] : tail;
    const sa = a >= 0 ? cum[a] : 0, sz = z < nB ? cum[z] : total;
    const x = ta + ((cum[k] - sa) / (sz - sa)) * (tz - ta); bt[k] = [x, x];
  }
  // words over each chunk's speaking time (breath pauses inside it are skipped)
  const out = sentences.map((text, i) => ({i, text, t0: null, t1: null, words: []}));
  chunks.forEach((c, k) => {
    const t0 = k === 0 ? lead : bt[k - 1][1], t1 = k === chunks.length - 1 ? tail : bt[k][0];
    const inner = breaths.filter(([a, b]) => a > t0 && b < t1).sort((x, y) => x[0] - y[0]);
    const pieces = []; let cur = t0;
    for (const [a, b] of inner) { pieces.push([cur, a]); cur = b; }
    pieces.push([cur, t1]);
    const speak = pieces.reduce((n, [a, b]) => n + (b - a), 0);
    const at = (x) => { let rem = x; for (const [a, b] of pieces) { if (rem <= b - a) return a + rem; rem -= b - a; } return t1; };
    let q = 0;
    c.words.forEach((w) => { const a = at((q / c.syl) * speak); q += syllables(w); const b = at((q / c.syl) * speak); out[c.si].words.push({w, t0: +a.toFixed(3), t1: +b.toFixed(3)}); });
    if (out[c.si].t0 == null) out[c.si].t0 = +t0.toFixed(3);
    out[c.si].t1 = +t1.toFixed(3);
  });
  const warn = [];
  B.forEach((b, k) => { if (b.type === 'sent' && !match[k]) warn.push(`No pause found after sentence ${chunks[k].si + 1}; its end was estimated. Leave a short pause between sentences for exact timing.`); });
  if (!gaps.length) warn.push('No pauses found in the voice; timing is proportional only.');
  return {file, duration: +dur.toFixed(3), lead, tail, method: 'pauses aligned to punctuation', pauses: sil.length, matched: match.filter(Boolean).length, boundaries: nB, sentences: out, warnings: warn};
}

// Timing from a word-timestamp file instead of pauses: for voices with no pauses (sped up, stitched) or when a
// transcript tool already made one. Reads whisper.cpp JSON (-ojf) or a plain [{w, t0, t1}] list, then lines the
// script's own words up against it letter by letter, so spelling and number differences don't matter.
export function timeFromWords(json, sentences, duration) {
  const stream = [];   // [char, t0, t1]
  const push = (text, a, b) => {
    const s = String(text).toLowerCase().replace(/[^a-z0-9]/g, '');
    for (let i = 0; i < s.length; i++) stream.push([s[i], a + ((b - a) * i) / s.length, a + ((b - a) * (i + 1)) / s.length]);
  };
  // whisper writes numbers as digits ("1915", "5th", "3,008"); the script's spoken form has them as words
  const say = (w) => {
    const d = String(w).replace(/,/g, '');
    let m;
    if ((m = d.match(/^(\d+)(st|nd|rd|th)$/i))) return ordinal(+m[1]);
    if (/^\d{4}$/.test(d) && +d >= 1100 && +d < 2100) return year(+d);
    if (/^\d+$/.test(d)) return cardinal(+d);
    return w;
  };
  const words = [];   // whisper tokens -> words (a token starting with a space starts a word)
  if (Array.isArray(json)) json.forEach((w) => words.push({t: String(w.w ?? w.word ?? w.text), a: w.t0 ?? w.start, b: w.t1 ?? w.end}));
  else for (const seg of json.transcription || []) for (const tk of seg.tokens || []) {
    if (/^\[_/.test(tk.text)) continue;
    const a = tk.offsets.from / 1000, b = tk.offsets.to / 1000, L = words[words.length - 1];
    if (!L || /^\s/.test(tk.text) || /^[^a-z0-9]/i.test(tk.text.trim()) !== /^[^a-z0-9]/i.test(L.t.slice(-1))) words.push({t: tk.text.trim(), a, b});
    else { L.t += tk.text.trim(); L.b = b; }
  }
  for (const w of words) for (const part of w.t.split(/(?<=[0-9a-z])(?=[^0-9a-z,])|(?<=[^0-9a-z,])(?=[0-9a-z])/i)) push(say(part.replace(/[^a-z0-9,]/gi, '')), w.a, w.b);
  // script letters, each tagged with its word, aligned to the timed letters by longest common subsequence
  const script = [];
  const out = sentences.map((sen) => wordsOf(sen).map((w) => ({w, t0: null, t1: null})));
  out.forEach((ws) => ws.forEach((wd) => { for (const ch of wd.w.toLowerCase().replace(/[^a-z0-9]/g, '')) script.push([ch, wd]); }));
  const n = script.length, m = stream.length, W = m + 1;
  const L = new Uint16Array((n + 1) * W);
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i * W + j] = script[i][0] === stream[j][0] ? L[(i + 1) * W + j + 1] + 1 : Math.max(L[(i + 1) * W + j], L[i * W + j + 1]);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (script[i][0] === stream[j][0] && L[i * W + j] === L[(i + 1) * W + j + 1] + 1) {
      const wd = script[i][1];
      if (wd.t0 == null) wd.t0 = stream[j][1];
      wd.t1 = stream[j][2];
      i++; j++;
    } else if (L[(i + 1) * W + j] >= L[i * W + j + 1]) i++; else j++;
  }
  const missed = n - L[0];
  // fill any word that matched nothing from its neighbours
  const flat = out.flat();
  flat.forEach((w, i) => { if (w.t0 == null) { const prev = flat.slice(0, i).reverse().find((x) => x.t1 != null); w.t0 = prev ? prev.t1 : 0; w.t1 = w.t0 + 0.15; } });
  const sents = out.map((ws) => ({t0: +ws[0].t0.toFixed(3), t1: +ws[ws.length - 1].t1.toFixed(3), words: ws.map((w) => ({w: w.w, t0: +w.t0.toFixed(3), t1: +w.t1.toFixed(3)}))}));
  const warnings = missed > 6 ? [`${missed} letters of the script were not found in the word timings; check the script matches the voice.`] : [];
  return {sentences: sents, duration: +duration.toFixed(3), pauses: 0, method: 'words-file', warnings};
}
