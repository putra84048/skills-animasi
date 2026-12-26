// LAWAS (v2.3) — paper cut-out kampung, Java in the 1990s. Original, procedural, offline (no samples).
//   npm run style-sfx -- lawas         → public/audio/sfx/lawas/*.wav    (the PELITA one-shot set + pita, desis, kain, gong, ketuk)
//   npm run style-score -- lawas src/audio-plan.json public/audio/music/<name>.wav
// Bed: 50 BPM, an old house at night — a low D drone, slow bronze notes on a five-tone scale that never resolve, and
// a gong every fourth bar. reflective / neutral = notes far apart; suspense = the same notes lower and slower with air;
// tense = a soft hand-drum heartbeat; dramatic = a dark riser into a cluster. Silence is real silence.
// Plan hits: "styleHits": [{time, type: "hit"}] and "accents": [{time, type: "sting" | "boom" | "swell"}].
import base from './pelita.mjs';
export default (lib) => {
  const {GROUP, mtof, pad, sub, kick, air, metal, gong, kendang, darkRiser, hit} = lib;
  const {one4, nburst, soft, reverb, fadeOut, glide, wood, tone, rnd} = lib;
  const B = base(lib);
  const extra = {
    pita: ['a video tape starting: clunk, motor whirr rising (~1.3 s)', () => one4(1.4, (bb) => { kick(bb, 0, 0.4); wood(bb, 0, 52, 0.35); tone(bb, 1.25, (tt) => [60 + 70 * Math.min(1, tt / 0.6), 0.16 * Math.min(1, tt / 0.1) * Math.min(1, (1.25 - tt) / 0.3)], 1); nburst(bb, 0.05, 1.1, 0.06, 0.5); soft(bb, 3200); fadeOut(bb, 0.3); })],
    desis: ['tape static burst with a tracking wobble (~0.9 s)', () => one4(1.0, (bb) => { for (let t = 0; t < 0.85; t += 0.05) nburst(bb, t, 0.05, 0.12 + 0.2 * rnd(), 0.5 + 0.4 * rnd()); glide(bb, 0, 15600, 15200, 0.8, 0.01); soft(bb, 6500); fadeOut(bb, 0.25); })],
    kain: ['a cloth pulled slowly: jarik rustle (~1 s)', () => one4(1.1, (bb) => { air(bb, 0, 0.95, 0.5, 0.2, -0.3, 0.3); for (let t = 0.04; t < 0.9; t += 0.03 + rnd() * 0.06) nburst(bb, t, 0.02, 0.06 + rnd() * 0.1, 0.5); soft(bb, 3800); fadeOut(bb, 0.4); })],
    gong: ['one far gamelan gong with a saron note above it (~4 s)', () => one4(4.2, (bb) => { gong(bb, 0, 73.4, 0.6, 3.2); metal(bb, 0.02, 587, 0.1, 1.6, 0.2); sub(bb, 0, 26, 1.6, 0.2); reverb(bb, 0.5, 1.4); fadeOut(bb, 1.2); })],
    ketuk: ['kentongan from far away: three hollow knocks (~1.4 s)', () => one4(1.5, (bb) => { [0, 0.42, 0.84].forEach((t0, i) => { wood(bb, t0, 57, 0.4 - i * 0.05, i % 2 ? 0.2 : -0.2); nburst(bb, t0, 0.02, 0.15, 0.2); }); soft(bb, 2600); reverb(bb, 0.45, 1.2); })],
  };
  const score = (plan, b, wet, at) => {
    const beat = 60 / 50; const tone = [62, 63, 67, 69, 70, 74];
    const line = [0, 2, 1, 4, 3, 1, 2, 0, 5, 3, 4, 1];
    for (let t = 0, k = 0; t < plan.durationSeconds; t += beat, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 4; const bar = Math.floor(k / 4); const first = t - s.start < beat;
      if (n === 0 || first) { pad(b, t, beat * 4.3, s.mood === 'dramatic' ? [38, 39, 45, 51] : [38, 45], 0.075 * e, 560); if (bar % 2 === 0) air(wet, t, beat * 8, 0.035 * e, 0.03, -0.6, 0.6); }
      if (n === 0 && bar % 4 === 0) gong(wet, t, mtof(38), 0.16 * e, 5);
      if (s.mood === 'dramatic') { if (first) darkRiser(b, t, Math.min(4, s.end - t), 0.09 * e); if (n === 2) sub(b, t, 26, 1.2, 0.12 * e); continue; }
      const low = gr === 'dark';
      if (n === 1 || (!low && n === 3 && bar % 2 === 0)) { const m = tone[line[(bar * 2 + (n === 3 ? 1 : 0)) % line.length]] - (low ? 12 : 0); metal(wet, t, mtof(m), 0.08 * e, 2.2, (bar % 2 ? 0.25 : -0.25)); }
      if (s.mood === 'tense') { kendang(b, t, 0.08 * e); kendang(b, t + 0.24, 0.05 * e, true); }
    }
    for (const a of [...(plan.styleHits ?? []), ...(plan.accents ?? [])]) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hit' || a.type === 'sting') { hit(b, t, 0.22 * g, 38); metal(wet, t, mtof(75), 0.12 * g, 2.6); metal(wet, t + 0.02, mtof(76), 0.1 * g, 2.6); }
      else if (a.type === 'boom') { kick(b, t, 0.3 * g); sub(b, t, 26, 1.0, 0.3 * g); }
      else if (a.type === 'swell') darkRiser(b, Math.max(0, t - 2), 2, 0.12 * g);
    }
  };
  return {...B, id: 'lawas', score, sfx: {...B.sfx, ...extra}};
};
