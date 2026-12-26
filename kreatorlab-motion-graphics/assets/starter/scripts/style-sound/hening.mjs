// HENING (v2.3) — white tube figures on black. Original, procedural, offline (no samples).
//   npm run style-sfx -- hening        → public/audio/sfx/hening/*.wav   (the PENDAR one-shot set + detik, kertas, tumpuk, klik, naik)
//   npm run style-score -- hening src/audio-plan.json public/audio/music/<name>.wav
// Bed: 60 BPM, almost nothing — a low open fifth that breathes, a clock tick on every second beat, one high felt note
// every four bars. warm / hopeful add a quiet major dyad (the lamp); dark moods add a minor second and a sub.
// Silence sections are real silence. Accents: hangat · lembut · jatuh (as in PENDAR).
import pendar from './pendar.mjs';
export default (lib) => {
  const P = pendar(lib);
  const {GROUP, pad, felt, sub, kick, air, tick} = lib;
  const {one4, glide, soft, nburst, wood, fadeOut} = lib;
  const extra = {
    detik: ['one clock tick-tock', () => one4(0.8, (bb) => { tick(bb, 0, 0.5, 2400); tick(bb, 0.5, 0.4, 1900); soft(bb, 6000); })],
    kertas: ['one sheet of paper slides', () => one4(0.4, (bb) => { nburst(bb, 0, 0.26, 0.3, 0.7); air(bb, 0, 0.3, 0.3, 0.2, -0.3, 0.3); soft(bb, 6000); fadeOut(bb, 0.12); })],
    tumpuk: ['a stack of paper lands', () => one4(0.5, (bb) => { kick(bb, 0, 0.4); nburst(bb, 0, 0.07, 0.4, 0.25, false); nburst(bb, 0.03, 0.05, 0.2, 0.7); soft(bb, 2600); })],
    klik: ['a desk-lamp switch', () => one4(0.25, (bb) => { nburst(bb, 0, 0.008, 0.6, 0.85); wood(bb, 0, 88, 0.22); soft(bb, 6500); })],
    naik: ['the score line rises: a slow soft tone going up (~0.9 s)', () => one4(1.0, (bb) => { glide(bb, 0, 196, 294, 0.9, 0.2); soft(bb, 1800); fadeOut(bb, 0.4); })],
  };
  const score = (plan, b, wet, at) => {
    const beat = 1;
    for (let t = 0, k = 0; t < plan.durationSeconds; t += beat, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 8; const first = t - s.start < beat;
      const warm = gr === 'major' || gr === 'bright' || s.mood === 'warm';
      if (n === 0 || first) {
        pad(b, t, beat * 8.3, gr === 'dark' ? [38, 39, 45] : [38, 45], 0.075 * e, gr === 'dark' ? 520 : 700);
        if (gr === 'dark') sub(b, t, 26, 2.6, 0.1 * e);
        air(wet, t, beat * 8, 0.03 * e, 0.03, -0.6, 0.6);
      }
      if (k % 2 === 0) tick(b, t, 0.014 * e, 2400, k % 4 === 0 ? -0.2 : 0.2);
      if (warm && (n === 2 || n === 6)) { felt(b, t, 62, 0.045 * e, 3, -0.15); felt(wet, t + 0.03, 69, 0.04 * e, 3, 0.15); }
      if (k % 16 === 12) felt(wet, t, warm ? 81 : 77, 0.06 * e, 3.4, 0.2);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hangat') { pad(b, t, 2.6, [53, 57, 60, 64, 69], 0.12 * g, 1500); felt(wet, t + 0.05, 81, 0.07 * g, 3); }
      else if (a.type === 'lembut') { felt(wet, t, 84, 0.09 * g, 3.4, 0.2); felt(wet, t + 0.16, 88, 0.06 * g, 3.4, -0.2); }
      else if (a.type === 'jatuh') { kick(b, t, 0.22 * g); sub(b, t, 29, 0.6, 0.3 * g); }
    }
  };
  return {id: 'hening', score, sfx: {...P.sfx, ...extra}, mix: [60, 0.14, 0.6, 0.85], post: P.post};
};
