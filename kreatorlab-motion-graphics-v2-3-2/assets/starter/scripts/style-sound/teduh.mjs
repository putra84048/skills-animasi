// TEDUH (v2.3) — quiet rooms at night. Original, procedural, offline (no samples).
//   npm run style-sfx -- teduh         → public/audio/sfx/teduh/*.wav    (the PENDAR one-shot set + bohlam, getar, ketik, kursi, hujan)
//   npm run style-score -- teduh src/audio-plan.json public/audio/music/<name>.wav
// Bed: 58 BPM, a room at night — a low warm pad, far night air, and a felt piano that plays two notes and waits.
// reflective / neutral = D minor (Dm9 – Bbmaj7 – Gm9 – A7sus), no pulse. warm / hopeful = F major (F – C/E – Dm7 –
// Bb) with a slow answer an octave up and a soft sub on one. dark moods = one held D-minor(add9) pad with a single
// high note. Silence is real silence. Accents: hangat · lembut · jatuh (as in PENDAR).
import pendar from './pendar.mjs';
export default (lib) => {
  const P = pendar(lib);
  const {GROUP, pad, felt, sub, kick, air, bass} = lib;
  const {SR, put, one4, glide, sinePluck, soft, nburst, wood, reverb, fadeOut, tick, rnd} = lib;
  const extra = {
    bohlam: ['a bulb comes on: click + a short warm hum', () => one4(1.1, (bb) => { nburst(bb, 0, 0.01, 0.5, 0.8); wood(bb, 0, 86, 0.2); pad(bb, 0.03, 1.0, [50, 57, 62], 0.35, 1400); soft(bb, 4200); fadeOut(bb, 0.5); })],
    getar: ['a phone buzzes twice on a table', () => one4(0.9, (bb) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 0.26 * SR; i++) { const tt = i / SR; put(bb, Math.round((k * 0.4 + tt) * SR), Math.sin(2 * Math.PI * 152 * tt) * (Math.sin(2 * Math.PI * 31 * tt) > 0 ? 0.3 : 0.12) * Math.min(1, tt / 0.02, (0.26 - tt) / 0.04)); } soft(bb, 1200); })],
    ketik: ['typing dots: three soft taps', () => one4(0.5, (bb) => { for (let k = 0; k < 3; k++) tick(bb, k * 0.12, 0.3, 1700 + k * 120, k * 0.2 - 0.2); soft(bb, 5000); })],
    kursi: ['a chair or bench creaks once', () => one4(0.6, (bb) => { glide(bb, 0, 190, 150, 0.32, 0.22); wood(bb, 0.02, 50, 0.25); nburst(bb, 0, 0.2, 0.12, 0.3, false); soft(bb, 2200); })],
    hujan: ['rain on a roof, a soft burst (~2.6 s)', () => one4(2.7, (bb) => { air(bb, 0, 2.6, 0.5, 0.2, -0.5, 0.5); for (let i = 0; i < 60; i++) nburst(bb, rnd() * 2.5, 0.006, 0.12 + rnd() * 0.1, 0.9); soft(bb, 5200); fadeOut(bb, 0.6); })],
  };
  const score = (plan, b, wet, at) => {
    const beat = 60 / 58;
    const alone = [[38, 45, 52, 53], [34, 41, 50, 53], [31, 38, 46, 50], [33, 40, 50, 52]];
    const home = [[41, 48, 53, 57], [40, 48, 55, 60], [38, 45, 53, 57], [34, 41, 50, 53]];
    for (let t = 0, k = 0; t < plan.durationSeconds; t += beat, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 4; const bar = Math.floor(k / 4); const first = t - s.start < beat;
      if (gr === 'dark') {
        if (n === 0 || first) { pad(b, t, beat * 4.3, [38, 45, 50, 52], 0.085 * e, 600); sub(b, t, 26, 2.4, 0.09 * e); }
        if (n === 2 && bar % 2 === 1) felt(wet, t, 76, 0.06 * e, 3.4, 0.2);
        continue;
      }
      const warm = gr === 'major' || gr === 'bright' || s.mood === 'warm';
      const ch = (warm ? home : alone)[bar % 4];
      if (n === 0 || first) {
        pad(b, t, beat * 4.2, ch, (warm ? 0.085 : 0.07) * e, warm ? 950 : 640);
        if (n === 0) { felt(b, t, ch[2] + 12, 0.055 * e, 3.4, -0.15); felt(wet, t + 0.42, ch[3] + 12, 0.04 * e, 3.4, 0.2); if (warm) { bass(b, t, ch[0] - 12, beat * 2.6, 0.18 * e); sub(b, t, ch[0] - 12, 1.6, 0.05 * e); } }
        if (bar % 2 === 0) air(wet, t, beat * 8, 0.04 * e, 0.03, -0.6, 0.6);
      }
      if (warm && n === 2) felt(wet, t, ch[1] + 24, 0.045 * e, 3, 0.25);
      if (!warm && n === 3 && bar % 4 === 3) felt(wet, t, ch[3] + 24, 0.035 * e, 3.2, -0.25);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hangat') { pad(b, t, 2.6, [53, 57, 60, 64, 69], 0.12 * g, 1500); felt(wet, t + 0.05, 81, 0.07 * g, 3); }
      else if (a.type === 'lembut') { felt(wet, t, 84, 0.09 * g, 3.4, 0.2); felt(wet, t + 0.16, 88, 0.06 * g, 3.4, -0.2); }
      else if (a.type === 'jatuh') { kick(b, t, 0.22 * g); sub(b, t, 29, 0.6, 0.3 * g); }
    }
  };
  return {id: 'teduh', score, sfx: {...P.sfx, ...extra}, mix: [58, 0.16, 0.6, 0.85], post: P.post};
};
