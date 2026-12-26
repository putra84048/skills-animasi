// PIKTO (v2.3) — pictograms on black. Original, procedural, offline (no samples).
//   npm run style-sfx -- pikto         → public/audio/sfx/pikto/*.wav    (the PENDAR one-shot set + klik, naik, garis, tiba, bip)
//   npm run style-score -- pikto src/audio-plan.json public/audio/music/<name>.wav
// Bed: 72 BPM, clean and small — one soft sine pluck per beat climbing an A-minor pentatonic, a very quiet pad under
// it. warm / hopeful double the pluck an octave up and move to C; dark moods keep only the pad. Silence is real
// silence. Accents: hangat · lembut · jatuh (as in PENDAR).
import pendar from './pendar.mjs';
export default (lib) => {
  const P = pendar(lib);
  const {GROUP, pad, felt, sub, kick, air, sinePluck} = lib;
  const {one4, glide, soft, reverb, fadeOut, tick} = lib;
  const extra = {
    klik: ['a small clean click (something appears)', () => one4(0.15, (bb) => { tick(bb, 0, 0.45, 3000); soft(bb, 7000); })],
    naik: ['one step up: two rising notes', () => one4(0.6, (bb) => { sinePluck(bb, 0, 76, 0.26, 0.12); sinePluck(bb, 0.1, 81, 0.26, 0.16); soft(bb, 6000); fadeOut(bb, 0.2); })],
    garis: ['a line draws itself (~0.6 s)', () => one4(0.7, (bb) => { glide(bb, 0, 320, 640, 0.6, 0.12); air(bb, 0, 0.6, 0.2, 0.12, -0.5, 0.5); soft(bb, 3600); fadeOut(bb, 0.25); })],
    tiba: ['arriving: three rising notes with a tail', () => one4(1.4, (bb) => { [81, 88, 93].forEach((m, i) => sinePluck(bb, i * 0.11, m, 0.22, 0.3, i * 0.2 - 0.2)); soft(bb, 6500); reverb(bb, 0.3, 1.0); fadeOut(bb, 0.5); })],
    bip: ['one short neutral blip', () => one4(0.25, (bb) => { sinePluck(bb, 0, 84, 0.26, 0.07); soft(bb, 6000); })],
  };
  const score = (plan, b, wet, at) => {
    const beat = 60 / 72; const up = [57, 60, 64, 67, 69, 67, 64, 60], home = [60, 64, 67, 72, 76, 72, 67, 64];
    for (let t = 0, k = 0; t < plan.durationSeconds; t += beat, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 8; const first = t - s.start < beat;
      const warm = gr === 'major' || gr === 'bright' || s.mood === 'warm';
      if (n === 0 || first) { pad(b, t, beat * 8.2, gr === 'dark' ? [45, 46, 52] : warm ? [48, 55, 60, 64] : [45, 52, 57], 0.06 * e, 800); if (k % 16 === 0) air(wet, t, beat * 8, 0.025 * e, 0.03, -0.6, 0.6); }
      if (gr === 'dark') continue;
      sinePluck(b, t, (warm ? home : up)[n], 0.11 * e, 0.5);
      if (warm && n % 2 === 0) sinePluck(wet, t + 0.02, home[n] + 12, 0.05 * e, 0.6);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hangat') { pad(b, t, 2.6, [53, 57, 60, 64, 69], 0.12 * g, 1500); felt(wet, t + 0.05, 81, 0.07 * g, 3); }
      else if (a.type === 'lembut') { felt(wet, t, 84, 0.09 * g, 3.4, 0.2); felt(wet, t + 0.16, 88, 0.06 * g, 3.4, -0.2); }
      else if (a.type === 'jatuh') { kick(b, t, 0.22 * g); sub(b, t, 29, 0.6, 0.3 * g); }
    }
  };
  return {id: 'pikto', score, sfx: {...P.sfx, ...extra}, mix: [72, 0.14, 0.5, 0.85], post: P.post};
};
