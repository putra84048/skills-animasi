// JELAGA (v2.3) — the soot room. Original, procedural, offline (no samples).
//   npm run style-sfx -- jelaga        → public/audio/sfx/jelaga/*.wav   (the SENYAP one-shot set + sirene, statis, saklar, ketuk, seret)
//   npm run style-score -- jelaga src/audio-plan.json public/audio/music/<name>.wav
// Bed: a room with the radio left on — mains hum (a low A with its fifth), faint static, one lonely felt note now and
// then. suspense = static and hum only; tense = a two-tone warning signal every four seconds; dramatic = a dark riser
// into a low cluster. Silence is real silence.
// Plan "accents": [{time, type: "sting" | "boom" | "swell" | "hush"}] (hush = nothing is added: plan a silence instead).
import base from './senyap.mjs';
export default (lib) => {
  const {GROUP, pad, sub, kick, air, felt, crackle, glide, darkRiser, hit} = lib;
  const {one4, nburst, soft, reverb, fadeOut, wood, tone, rnd, metal, tick} = lib;
  const B = base(lib);
  const extra = {
    sirene: ['emergency broadcast signal: two harsh tones, twice (~1.9 s)', () => one4(2.0, (bb) => { [0, 0.95].forEach((t0) => { for (const f of [853, 960]) glide(bb, t0, f, f, 0.75, 0.11, f > 900 ? 0.2 : -0.2); }); soft(bb, 3600); fadeOut(bb, 0.1); })],
    statis: ['radio static between stations (~1.4 s)', () => one4(1.5, (bb) => { for (let t = 0; t < 1.35; t += 0.045) nburst(bb, t, 0.045, 0.08 + 0.16 * rnd(), 0.3 + 0.5 * rnd()); glide(bb, 0.3, 1900, 700, 0.5, 0.012); soft(bb, 5200); fadeOut(bb, 0.3); })],
    saklar: ['a wall switch: one dry click', () => one4(0.3, (bb) => { tick(bb, 0, 0.6, 1900); wood(bb, 0, 64, 0.3); nburst(bb, 0, 0.012, 0.3, 0.6); soft(bb, 6000); })],
    ketuk: ['three slow taps on the window glass (~1.9 s)', () => one4(2.0, (bb) => { [0, 0.7, 1.4].forEach((t0, i) => { metal(bb, t0, 1720, 0.16 - i * 0.02, 0.2, 0.15); wood(bb, t0, 76, 0.22); nburst(bb, t0, 0.012, 0.22, 0.6); }); reverb(bb, 0.3, 0.9); })],
    seret: ['something dragged along the road outside (~2 s)', () => one4(2.2, (bb) => { [0, 1.0].forEach((t0) => { nburst(bb, t0, 0.75, 0.16, 0.035, false); nburst(bb, t0, 0.75, 0.05, 0.3); kick(bb, t0 + 0.78, 0.25); }); soft(bb, 1700); reverb(bb, 0.3, 1.0); fadeOut(bb, 0.3); })],
  };
  const score = (plan, b, wet, at) => {
    for (const s of plan.sections ?? []) if (GROUP[s.mood] !== 'silence') crackle(b, s.start, s.end, 0.035 * (0.4 + 0.6 * s.energy));
    for (let t = 0, k = 0; t < plan.durationSeconds; t += 1, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const n = k % 8; const first = t - s.start < 1;
      if (n === 0 || first) { pad(b, t, 8.3, s.mood === 'dramatic' ? [33, 34, 40, 45] : [33, 40], 0.07 * e, 500); sub(b, t, 21, 3, 0.05 * e); air(wet, t, 8, 0.03 * e, 0.03, -0.6, 0.6); }
      if (s.mood === 'dramatic') { if (first) darkRiser(b, t, Math.min(4, s.end - t), 0.1 * e); continue; }
      if (s.mood === 'tense' && k % 4 === 0) { glide(wet, t, 853, 853, 0.22, 0.03 * e, -0.2); glide(wet, t + 0.28, 960, 960, 0.22, 0.03 * e, 0.2); }
      if (gr !== 'dark' && n === 3) felt(wet, t, k % 16 < 8 ? 69 : 64, 0.055 * e, 3.4, 0.2);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'sting') { hit(b, t, 0.22 * g, 33); felt(wet, t, 82, 0.1 * g, 3); felt(wet, t + 0.02, 83, 0.09 * g, 3); }
      else if (a.type === 'boom') { kick(b, t, 0.3 * g); sub(b, t, 21, 1.0, 0.3 * g); }
      else if (a.type === 'swell') darkRiser(b, Math.max(0, t - 2), 2, 0.12 * g);
    }
  };
  return {...B, id: 'jelaga', score, sfx: {...B.sfx, ...extra}};
};
