// Text helpers shared by the tools (Node) and the engine (browser): sentences, word keys,
// the spoken form of a script (numbers and dates written out, name respellings) and line wrapping.

export const norm = (w) => String(w).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]/g, '');

// Split narration into sentences. Keeps the punctuation on the words.
export const sentencesOf = (text) =>
  String(text).replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+(?=[A-Z0-9“"‘'(])/).map((s) => s.trim()).filter(Boolean);

export const wordsOf = (s) => String(s).split(/\s+/).filter(Boolean);

// ---------- numbers to words ----------
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const under100 = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
const under1000 = (n) => {
  const h = Math.floor(n / 100), r = n % 100;
  return [h ? ONES[h] + ' hundred' : '', h && r ? 'and' : '', r || !h ? under100(r) : ''].filter(Boolean).join(' ');
};
export const cardinal = (n) => {
  if (n === 0) return 'zero';
  const parts = [];
  const units = [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
  let rest = n;
  for (const [v, name] of units) if (rest >= v) { parts.push(under1000(Math.floor(rest / v)) + ' ' + name); rest %= v; }
  if (rest) parts.push((parts.length && rest < 100 ? 'and ' : '') + under1000(rest));
  return parts.join(' ');
};
const ORD = {one: 'first', two: 'second', three: 'third', five: 'fifth', eight: 'eighth', nine: 'ninth', twelve: 'twelfth'};
export const ordinal = (n) => {
  const c = cardinal(n);
  const m = c.match(/([a-z]+)$/);
  const last = m[1];
  const o = ORD[last] || (last.endsWith('y') ? last.slice(0, -1) + 'ieth' : last + 'th');
  return c.slice(0, -last.length) + o;
};
export const year = (y) => {
  if (y >= 2000 && y < 2010) return 'two thousand' + (y % 100 ? ' and ' + ONES[y % 10] : '');
  if (y < 1000 || y >= 2100) return cardinal(y);
  const a = Math.floor(y / 100), b = y % 100;
  return under100(a) + ' ' + (b === 0 ? 'hundred' : b < 10 ? 'oh ' + ONES[b] : under100(b));
};
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

// One display word -> the words a narrator says. ctx = {prev, next} display words (for dates and years).
// names: [{name, say}] respellings applied to the spoken copy only.
export function spokenOf(word, ctx = {}, names = []) {
  const m = word.match(/^([“"‘'(]*)(.*?)([”"’')]*[.,;:!?…]*[”"’')]*)$/);
  const pre = m[1], core = m[2], post = m[3];
  const wrap = (s) => pre + s + post;
  for (const n of names) {
    if (!n.say || /\s/.test(n.name.trim())) continue;               // phrases are handled in spokenSentence
    if (norm(core) === norm(n.name)) return [wrap(n.say)];
    const pos = core.match(/^(.*?)(['’]s)$/);                       // possessive: Shackleton's -> Shackle-tun's
    if (pos && norm(pos[1]) === norm(n.name)) return [wrap(n.say + pos[2])];
  }
  const nextIsMonth = ctx.next && MONTHS.includes(norm(ctx.next));
  const prevIsMonth = ctx.prev && MONTHS.includes(norm(ctx.prev));
  let mm;
  if ((mm = core.match(/^(\d{1,2})(st|nd|rd|th)?$/)) && (nextIsMonth || mm[2])) return [wrap(nextIsMonth ? 'the ' + ordinal(+mm[1]) + ' of' : ordinal(+mm[1]))];
  if ((mm = core.match(/^(1[0-9]{3}|20[0-9]{2})s$/))) return [wrap(year(+mm[1]).replace(/y$/, 'ie') + 's')];
  if ((mm = core.match(/^(1[0-9]{3}|20[0-9]{2})[–-](\d{2,4})$/))) {
    const a = +mm[1], b = mm[2].length === 2 ? Math.floor(a / 100) * 100 + +mm[2] : +mm[2];
    return [wrap(year(a) + ' to ' + (mm[2].length === 2 ? under100(b % 100) : year(b)))];
  }
  if ((mm = core.match(/^(1[0-9]{3}|20[0-9]{2})$/)) && (prevIsMonth || !/^(\d)/.test(ctx.next || '') )) return [wrap(year(+mm[1]))];
  if ((mm = core.match(/^\$?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?(%)?$/))) {
    const n = +mm[1].replace(/,/g, '');
    let s = cardinal(n);
    if (mm[3]) s += ' point ' + mm[3].slice(1).split('').map((d) => ONES[+d]).join(' ');
    if (core.startsWith('$')) s += n === 1 ? ' dollar' : ' dollars';
    if (mm[4]) s += ' per cent';
    return [wrap(s)];
  }
  if ((mm = core.match(/^(\d+)(km|m|kg)$/))) return [wrap(cardinal(+mm[1]) + (mm[2] === 'km' ? ' kilometres' : mm[2] === 'm' ? ' metres' : ' kilograms'))];
  return [wrap(core.replace(/&/g, 'and'))];
}

// A sentence in spoken form, plus for each display word the index of its first spoken word.
// Names of several words ("James Caird") are matched as a phrase; each of their written words points into the respelling.
const EDGE = /^([“"‘'(]*)(.*?)([”"’')]*[.,;:!?…]*[”"’')]*)$/;
export function spokenSentence(sentence, names = []) {
  const ws = wordsOf(sentence);
  const phrases = names.filter((n) => n.say && /\s/.test(n.name.trim())).map((n) => ({parts: wordsOf(n.name).map(norm), say: wordsOf(n.say)}))
    .sort((a, b) => b.parts.length - a.parts.length);
  const spoken = [], firstIdx = [];
  for (let i = 0; i < ws.length; ) {
    const ph = phrases.find((p) => p.parts.every((part, k) => ws[i + k] && norm(ws[i + k].match(EDGE)[2]) === part));
    if (ph) {
      const k = ph.parts.length, start = spoken.length;
      const pre = ws[i].match(EDGE)[1], post = ws[i + k - 1].match(EDGE)[3];
      const say = ph.say.map((w, j) => (j === 0 ? pre : '') + w + (j === ph.say.length - 1 ? post : ''));
      for (let j = 0; j < k; j++) firstIdx.push(start + Math.min(j, say.length - 1));
      spoken.push(...say);
      i += k;
      continue;
    }
    firstIdx.push(spoken.length);
    for (const piece of spokenOf(ws[i], {prev: ws[i - 1], next: ws[i + 1]}, names)) spoken.push(...wordsOf(piece));
    i++;
  }
  // a sentence that starts with a number or date starts with a capital in the spoken form too
  if (spoken.length) spoken[0] = spoken[0].replace(/^([^A-Za-z]*)([a-z])/, (m, a, c) => a + c.toUpperCase());
  return {text: spoken.join(' '), words: spoken, firstIdx};
}

// ---------- wrapping (same numbers in layout and render, so the check can trust them) ----------
// em: average glyph width as a share of the font size for each face we use (measured once on the look's fonts).
export const EM = {head: 0.50, text: 0.53, textItalic: 0.48, mono: 0.60, type: 0.62, serif: 0.55};
const FACE_ALIAS = {};
export const textWidth = (s, size, face = 'serif', tracking = 0) => s.length * size * (EM[face] + tracking);
export function wrap(text, size, maxW, face = 'serif') {
  const lines = [];
  let cur = '';
  for (const w of wordsOf(text)) {
    const next = cur ? cur + ' ' + w : w;
    if (textWidth(next, size, face) > maxW && cur) { lines.push(cur); cur = w; } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}
