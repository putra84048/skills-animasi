// LILIN (v2.3) — clay kampung horror. Original, procedural, offline (no samples).
//   npm run style-sfx -- lilin         → public/audio/sfx/lilin/*.wav    (the PELITA one-shot set + timba, cebur, tetes, tanah, bisik)
//   npm run style-score -- lilin src/audio-plan.json public/audio/music/<name>.wav
// Bed: 56 BPM, a child's night — a slightly out-of-tune music-box lullaby in D minor over a low pad. reflective /
// neutral = the whole tune; suspense = every second note, lower, with far air; tense = the tune stops and a slow
// heartbeat stays; dramatic = a dark riser and a low cluster. Silence is real silence.
// Plan hits: "styleHits": [{time, type: "hit"}] and "accents": [{time, type: "sting" | "boom" | "swell"}].
import base from './pelita.mjs';
export default (lib) => {
  const {GROUP, pad, sub, kick, air, sinePluck, darkRiser, hit} = lib;
  const {one4, nburst, soft, reverb, fadeOut, glide, wood, tone, rnd} = lib;
  const B = base(lib);
  const extra = {
    timba: ['a well pulley: rope squeaks as the bucket goes down (~1.6 s)', () => one4(1.7, (bb) => { [0, 0.5, 1.0].forEach((t0, i) => { glide(bb, t0, 1250 + i * 60, 1650 + i * 60, 0.3, 0.035, i % 2 ? 0.2 : -0.2); nburst(bb, t0, 0.3, 0.04, 0.4); }); wood(bb, 1.4, 48, 0.25); soft(bb, 4200); reverb(bb, 0.3, 1.0); })],
    cebur: ['something drops into deep water, inside a well (~2.2 s)', () => one4(2.4, (bb) => { kick(bb, 0, 0.5); nburst(bb, 0, 0.5, 0.45, 0.12, false); for (let i = 0; i < 9; i++) sinePluck(bb, 0.12 + rnd() * 0.7, 72 + Math.floor(rnd() * 14), 0.12, 0.12, rnd() - 0.5); soft(bb, 3000); reverb(bb, 0.6, 1.6); fadeOut(bb, 0.8); })],
    tetes: ['two drips echoing up a stone shaft (~1.6 s)', () => one4(1.7, (bb) => { sinePluck(bb, 0, 84, 0.3, 0.1, -0.1); glide(bb, 0, 900, 1500, 0.05, 0.1); sinePluck(bb, 0.7, 81, 0.22, 0.1, 0.15); glide(bb, 0.7, 800, 1300, 0.05, 0.07); reverb(bb, 0.65, 1.6); fadeOut(bb, 0.5); })],
    tanah: ['a soft heavy thud on damp earth', () => one4(0.9, (bb) => { kick(bb, 0, 0.7); sub(bb, 0, 28, 0.5, 0.4); nburst(bb, 0.005, 0.12, 0.3, 0.06, false); soft(bb, 1100); reverb(bb, 0.2, 0.8); })],
    bisik: ['a breath rising out of the well, almost a voice (~2.4 s)', () => one4(2.6, (bb) => { air(bb, 0, 2.3, 0.7, 0.05, -0.2, 0.2); tone(bb, 2.3, (tt) => [215 + 12 * Math.sin(tt * 5), 0.03 * Math.sin(Math.PI * tt / 2.3) ** 2], 1); tone(bb, 2.3, (tt) => [322 + 18 * Math.sin(tt * 4), 0.016 * Math.sin(Math.PI * tt / 2.3) ** 2], 1); soft(bb, 1700); reverb(bb, 0.6, 1.5); fadeOut(bb, 0.8); })],
  };
  const score = (plan, b, wet, at) => {
    const beat = 60 / 56, s8 = beat / 2; const tune = [74, 77, 81, 77, 76, 74, 72, 74, 69, 72, 74, 77, 76, 72, 69, 62];
    for (let t = 0, k = 0; t < plan.durationSeconds; t += s8, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 8; const bar = Math.floor(k / 8); const first = t - s.start < s8;
      if (n === 0 || first) { pad(b, t, beat * 4.2, s.mood === 'dramatic' ? [38, 39, 44, 50] : [38, 45, 50], 0.07 * e, 600); if (bar % 2 === 0) air(wet, t, beat * 8, 0.03 * e, 0.03, -0.6, 0.6); }
      if (s.mood === 'dramatic') { if (first) darkRiser(b, t, Math.min(4, s.end - t), 0.09 * e); if (n === 0) sub(b, t, 26, 1.4, 0.12 * e); continue; }
      if (s.mood === 'tense') { if (n === 0) { kick(b, t, 0.14 * e); kick(b, t + 0.26, 0.09 * e); } continue; }
      const m = tune[k % tune.length]; const sparse = gr === 'dark';
      if (!sparse || n % 2 === 0) { const mm = m - (sparse ? 12 : 0); sinePluck(b, t, mm, 0.085 * e, 0.45, n % 2 ? 0.2 : -0.2); sinePluck(wet, t + 0.012, mm + 0.14, 0.05 * e, 0.5, n % 2 ? -0.2 : 0.2); }
    }
    for (const a of [...(plan.styleHits ?? []), ...(plan.accents ?? [])]) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hit' || a.type === 'sting') { hit(b, t, 0.22 * g, 38); sinePluck(wet, t, 87, 0.14 * g, 0.9); sinePluck(wet, t + 0.02, 88, 0.12 * g, 0.9); }
      else if (a.type === 'boom') { kick(b, t, 0.3 * g); sub(b, t, 26, 1.0, 0.3 * g); }
      else if (a.type === 'swell') darkRiser(b, Math.max(0, t - 2), 2, 0.12 * g);
    }
  };
  return {...B, id: 'lilin', score, sfx: {...B.sfx, ...extra}};
};
