// LIDI (v2.3) — the outline stick cartoon. Original, procedural, offline (no samples).
//   npm run style-sfx -- lidi          → public/audio/sfx/lidi/*.wav     (the PENDAR one-shot set + plop, awan, sorot, tawa, ting)
//   npm run style-score -- lidi src/audio-plan.json public/audio/music/<name>.wav
// Bed: 88 BPM. warm / hopeful / playful = the outside world: a plucked eighth-note pattern over C – Am – F – G, a kick on
// one and a brush on the off-beats. reflective / neutral = the spotlight stage: one A-minor pad and a single felt note.
// dark moods = a held A-minor(add b6) pad. Silence is real silence. Accents: hangat · lembut · jatuh (as in PENDAR).
import pendar from './pendar.mjs';
export default (lib) => {
  const P = pendar(lib);
  const {GROUP, pad, felt, sub, kick, air, pluck, brush, bass} = lib;
  const {one4, glide, sinePluck, soft, wood, reverb, fadeOut} = lib;
  const extra = {
    plop: ['a speech balloon pops in', () => one4(0.3, (bb) => { glide(bb, 0, 300, 900, 0.06, 0.5); sinePluck(bb, 0.03, 86, 0.2, 0.07); soft(bb, 6000); })],
    awan: ['a thought cloud puffs up', () => one4(0.7, (bb) => { air(bb, 0, 0.45, 0.5, 0.08, -0.3, 0.3); sinePluck(bb, 0.08, 72, 0.18, 0.2); soft(bb, 3600); reverb(bb, 0.2, 0.7); fadeOut(bb, 0.25); })],
    sorot: ['the spotlight switches on: a clunk and a soft swell', () => one4(1.2, (bb) => { kick(bb, 0, 0.5); wood(bb, 0, 50, 0.4); pad(bb, 0.04, 1.0, [57, 64, 69], 0.3, 1600); soft(bb, 3200); reverb(bb, 0.25, 0.9); fadeOut(bb, 0.5); })],
    tawa: ['friends laughing as four quick falling notes', () => one4(0.6, (bb) => { [84, 81, 84, 79].forEach((m, i) => sinePluck(bb, i * 0.09, m, 0.2, 0.1, i % 2 ? 0.3 : -0.3)); soft(bb, 6000); fadeOut(bb, 0.15); })],
    ting: ['one bright note (an idea, a turn)', () => one4(1.0, (bb) => { sinePluck(bb, 0, 91, 0.28, 0.35); soft(bb, 7000); reverb(bb, 0.25, 0.8); fadeOut(bb, 0.4); })],
  };
  const score = (plan, b, wet, at) => {
    const beat = 60 / 88, s8 = beat / 2;
    const prog = [[48, 52, 55, 60], [45, 48, 52, 57], [41, 45, 48, 53], [43, 47, 50, 55]];
    for (let t = 0, k = 0; t < plan.durationSeconds; t += s8, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 8; const bar = Math.floor(k / 8); const first = t - s.start < s8;
      const out = gr === 'major' || gr === 'bright' || s.mood === 'warm';
      if (gr === 'dark') { if (n === 0 || first) { pad(b, t, beat * 4.2, [45, 48, 52, 53], 0.08 * e, 600); sub(b, t, 33, 2, 0.08 * e); } continue; }
      if (!out) {
        if (n === 0 || first) { pad(b, t, beat * 4.2, [45, 52, 57, 60], 0.075 * e, 700); if (bar % 2 === 0) air(wet, t, beat * 8, 0.03 * e, 0.03, -0.6, 0.6); }
        if (n === 4 && bar % 2 === 0) felt(wet, t, 76, 0.06 * e, 3.2, 0.2);
        continue;
      }
      const ch = prog[bar % 4];
      if (n === 0 || first) { pad(b, t, beat * 4.1, ch, 0.06 * e, 1100); bass(b, t, ch[0] - 12, beat * 1.8, 0.18 * e); kick(b, t, 0.08 * e); }
      pluck(b, t, ch[[0, 2, 1, 3, 2, 1, 3, 2][n]] + 12, 0.06 * e, 0.992, n % 2 ? 0.3 : -0.3, 1.1, 0.3);
      if (n % 2 === 1) brush(b, t, 0.03 * e);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hangat') { pad(b, t, 2.6, [53, 57, 60, 64, 69], 0.12 * g, 1500); felt(wet, t + 0.05, 81, 0.07 * g, 3); }
      else if (a.type === 'lembut') { felt(wet, t, 84, 0.09 * g, 3.4, 0.2); felt(wet, t + 0.16, 88, 0.06 * g, 3.4, -0.2); }
      else if (a.type === 'jatuh') { kick(b, t, 0.22 * g); sub(b, t, 29, 0.6, 0.3 * g); }
    }
  };
  return {id: 'lidi', score, sfx: {...P.sfx, ...extra}, mix: [88, 0.12, 0.4, 0.85], post: P.post};
};
