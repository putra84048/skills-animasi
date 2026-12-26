// Caption chunks (2-3 words) from word timings. Shared by renderer and self-check.
export const CAPTION = {fontSize: 86, lineH: 104, maxChars: 16, yBottom: 1490, yTop: 380};

export function chunks(words) {
  const out = [];
  let cur = [];
  const flush = () => { if (cur.length) out.push(cur), (cur = []); };
  for (const w of words) {
    cur.push(w);
    const text = cur.map((x) => x.w).join(' ');
    if (cur.length >= 3 || /[.,!?;:]$/.test(w.w) || text.length >= CAPTION.maxChars) flush();
  }
  flush();
  return out.map((c, i) => ({words: c, start: c[0].t0, end: i + 1 < out.length ? out[i + 1][0].t0 : c[c.length - 1].t1 + 0.3}));
}
export const chunkText = (c) => c.words.map((w) => w.w).join(' ').toUpperCase();
export const fitSize = (c) => Math.min(CAPTION.fontSize, 960 / (chunkText(c).length * 0.68));
// Approximate box in screen px (Arial Black is ~0.68 em per char at this size).
export function captionBox(c, pos) {
  const text = chunkText(c);
  const fs = fitSize(c), w = text.length * fs * 0.68;
  const y = pos === 'top' ? CAPTION.yTop : CAPTION.yBottom;
  return {x0: 540 - w / 2, x1: 540 + w / 2, y0: y - fs * 0.75, y1: y + fs * 0.3};
}

// Crackpot captions: one word at a time, lowercase with punctuation as spoken, ~72 px white Arial Black, 5 px black
// outline, centred 70 % down; each word appears ~0.1 s after it starts and stays until the next one.
export const CP_CAPTION = {size: 72, y: Math.round(1920 * 0.70) + 25, band: [0.64, 0.77]};
export function cpWordAt(words, t) {
  let cur = null;
  for (let i = 0; i < words.length; i++) {
    const w = words[i], next = words[i + 1];
    const on = w.t0 + 0.1, off = next ? next.t0 + 0.1 : w.t1 + 0.35;
    if (t >= on && t < off) cur = w;
  }
  return cur ? String(cur.w).toLowerCase().replace(/[“”"]/g, '') : null;
}
