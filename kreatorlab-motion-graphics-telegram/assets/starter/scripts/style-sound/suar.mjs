// SUAR (v2.3) — the night road. Original, procedural, offline (no samples).
//   npm run style-sfx -- suar          → public/audio/sfx/suar/*.wav     (the SENYAP one-shot set + lampu, sein, lewat, rem, klakson)
//   npm run style-score -- suar src/audio-plan.json public/audio/music/<name>.wav
// Bed: the road at night — a low C drone, a soft sub pulse like an engine far away (two per second), wind. reflective /
// neutral = drone and wind only; suspense = the pulse and one high bronze ring every four bars; tense = the pulse
// doubles and a tick joins; dramatic = a dark riser into a low hit. Silence is real silence.
// Plan "accents": [{time, type: "sting" | "boom" | "swell" | "hush"}] (hush = nothing is added: plan a silence instead).
import base from './senyap.mjs';
export default (lib) => {
  const {GROUP, mtof, pad, sub, kick, air, metal, tick, darkRiser, hit} = lib;
  const {one4, nburst, soft, reverb, fadeOut, glide, wood, tone, rnd} = lib;
  const B = base(lib);
  const extra = {
    lampu: ['a headlight switched on: click, then a thin electric hum (~1.2 s)', () => one4(1.3, (bb) => { tick(bb, 0, 0.5, 1700); wood(bb, 0, 60, 0.2); tone(bb, 1.2, (tt) => [100, 0.07 * Math.min(1, tt / 0.05) * Math.min(1, (1.2 - tt) / 0.5)], 1); glide(bb, 0.02, 3200, 3200, 1.0, 0.008); soft(bb, 5000); })],
    sein: ['turn signal: four relay ticks (~1.5 s)', () => one4(1.6, (bb) => { [0, 0.37, 0.74, 1.11].forEach((t0, i) => { tick(bb, t0, 0.35, i % 2 ? 1250 : 1650); wood(bb, t0, i % 2 ? 62 : 67, 0.14); }); soft(bb, 5000); })],
    lewat: ['a vehicle passing in the dark, pitch falling (~2.6 s)', () => one4(2.8, (bb) => { tone(bb, 2.6, (tt) => [118 - 34 * Math.min(1, Math.max(0, (tt - 0.9) / 0.8)), 0.3 * Math.sin(Math.PI * tt / 2.6) ** 2], 1); tone(bb, 2.6, (tt) => [236 - 68 * Math.min(1, Math.max(0, (tt - 0.9) / 0.8)), 0.1 * Math.sin(Math.PI * tt / 2.6) ** 2], 1); air(bb, 0.2, 2.2, 0.7, 0.08, -0.8, 0.8); soft(bb, 2400); reverb(bb, 0.2, 0.9); fadeOut(bb, 0.5); })],
    rem: ['brakes: a short falling squeal and a stop (~1.1 s)', () => one4(1.2, (bb) => { glide(bb, 0, 2350, 1750, 0.8, 0.05, 0.1); glide(bb, 0, 3520, 2640, 0.7, 0.02, -0.1); nburst(bb, 0, 0.8, 0.07, 0.35); kick(bb, 0.82, 0.3); soft(bb, 5200); reverb(bb, 0.25, 0.8); })],
    klakson: ['a horn far down the road, two notes (~1.1 s)', () => one4(1.2, (bb) => { for (const f of [349, 440]) tone(bb, 0.9, (tt) => [f, 0.09 * Math.min(1, tt / 0.03) * Math.min(1, (0.9 - tt) / 0.15)], 1); soft(bb, 1900); reverb(bb, 0.55, 1.4); fadeOut(bb, 0.2); })],
  };
  const score = (plan, b, wet, at) => {
    const step = 0.25;
    for (let t = 0, k = 0; t < plan.durationSeconds; t += step, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 32; const first = t - s.start < step;
      if (n === 0 || first) { pad(b, t, 8.4, s.mood === 'dramatic' ? [36, 37, 43, 48] : [36, 43], 0.075 * e, 540); air(wet, t, 8, 0.045 * e, 0.03, -0.7, 0.7); }
      if (s.mood === 'dramatic') { if (first) darkRiser(b, t, Math.min(4, s.end - t), 0.1 * e); if (k % 4 === 0) sub(b, t, 24, 0.5, 0.11 * e); continue; }
      if (gr !== 'dark') continue;
      if (k % (s.mood === 'tense' ? 1 : 2) === 0) sub(b, t, 24, 0.22, 0.07 * e);
      if (s.mood === 'tense' && k % 4 === 2) tick(b, t, 0.012 * e, 2000, k % 8 === 2 ? -0.3 : 0.3);
      if (n === 16) metal(wet, t, mtof(84), 0.05 * e, 3.2, 0.3);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'sting') { hit(b, t, 0.22 * g, 36); metal(wet, t, mtof(85), 0.12 * g, 2.8); metal(wet, t + 0.02, mtof(86), 0.1 * g, 2.8); }
      else if (a.type === 'boom') { kick(b, t, 0.3 * g); sub(b, t, 24, 1.0, 0.3 * g); }
      else if (a.type === 'swell') darkRiser(b, Math.max(0, t - 2), 2, 0.12 * g);
    }
  };
  return {...B, id: 'suar', score, sfx: {...B.sfx, ...extra}};
};
