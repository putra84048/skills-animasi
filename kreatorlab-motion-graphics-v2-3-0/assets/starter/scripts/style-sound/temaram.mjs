// TEMARAM (v2.3) — gold-rimmed silhouettes. Original, procedural, offline (no samples).
//   npm run style-sfx -- temaram       → public/audio/sfx/temaram/*.wav  (the PENDAR one-shot set + dentum, jam, hujan, langkah, napas)
//   npm run style-score -- temaram src/audio-plan.json public/audio/music/<name>.wav
// Bed: 54 BPM, low and slow — a deep D-minor pad with a sub, one low felt note per bar walking D–F–A–G, far air.
// warm / hopeful turn it to F major with a higher answer; dark moods hold a darker cluster. Silence is real silence.
// Accents: hangat · lembut · jatuh (as in PENDAR).
import pendar from './pendar.mjs';
export default (lib) => {
  const P = pendar(lib);
  const {GROUP, pad, felt, sub, kick, air, bass} = lib;
  const {one4, glide, soft, nburst, reverb, fadeOut, rnd} = lib;
  const extra = {
    dentum: ['a deep far hit when a big word lands', () => one4(1.8, (bb) => { kick(bb, 0, 0.7); sub(bb, 0, 26, 1.4, 0.5); nburst(bb, 0, 0.12, 0.3, 0.08, false); soft(bb, 1500); reverb(bb, 0.3, 1.2); fadeOut(bb, 0.7); })],
    jam: ['a digital clock: two short beeps', () => one4(0.5, (bb) => { glide(bb, 0, 880, 880, 0.07, 0.25); glide(bb, 0.16, 880, 880, 0.07, 0.25); soft(bb, 4000); })],
    hujan: ['rain, a soft burst (~3 s)', () => one4(3.1, (bb) => { air(bb, 0, 3.0, 0.55, 0.2, -0.5, 0.5); for (let i = 0; i < 70; i++) nburst(bb, rnd() * 2.9, 0.006, 0.1 + rnd() * 0.1, 0.9); soft(bb, 4600); fadeOut(bb, 0.7); })],
    langkah: ['one slow heavy step', () => one4(0.5, (bb) => { kick(bb, 0, 0.3); nburst(bb, 0.004, 0.07, 0.3, 0.18, false); soft(bb, 2000); reverb(bb, 0.2, 0.7); })],
    napas: ['a long breath out', () => one4(1.3, (bb) => { air(bb, 0, 1.2, 0.5, 0.04, 0, 0.1); soft(bb, 1500); fadeOut(bb, 0.6); })],
  };
  const score = (plan, b, wet, at) => {
    const beat = 60 / 54; const walk = [50, 53, 57, 55], home = [53, 57, 60, 58];
    for (let t = 0, k = 0; t < plan.durationSeconds; t += beat, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 4; const bar = Math.floor(k / 4); const first = t - s.start < beat;
      const warm = gr === 'major' || gr === 'bright' || s.mood === 'warm';
      if (n === 0 || first) {
        pad(b, t, beat * 4.2, gr === 'dark' ? [38, 44, 45, 50] : warm ? [41, 48, 53, 57, 60] : [38, 45, 50, 53], 0.09 * e, warm ? 1000 : 560);
        if (n === 0) { bass(b, t, warm ? 29 : 26, beat * 3, 0.2 * e); sub(b, t, warm ? 29 : 26, 2.2, 0.08 * e); }
        if (bar % 2 === 0) air(wet, t, beat * 8, 0.035 * e, 0.03, -0.6, 0.6);
      }
      if (gr !== 'dark' && n === 1) { const m = (warm ? home : walk)[bar % 4]; felt(b, t, m, 0.06 * e, 3.6, -0.1); felt(wet, t + 0.03, m + 12, 0.03 * e, 3.6, 0.2); }
      if (warm && n === 3 && bar % 2 === 1) felt(wet, t, 77, 0.05 * e, 3.2, 0.25);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hangat') { pad(b, t, 2.6, [53, 57, 60, 64, 69], 0.12 * g, 1500); felt(wet, t + 0.05, 81, 0.07 * g, 3); }
      else if (a.type === 'lembut') { felt(wet, t, 84, 0.09 * g, 3.4, 0.2); felt(wet, t + 0.16, 88, 0.06 * g, 3.4, -0.2); }
      else if (a.type === 'jatuh') { kick(b, t, 0.22 * g); sub(b, t, 29, 0.6, 0.3 * g); }
    }
  };
  return {id: 'temaram', score, sfx: {...P.sfx, ...extra}, mix: [54, 0.18, 0.6, 0.85], post: P.post};
};
