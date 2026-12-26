// PENDAR (v2.2) — glowing stick people at night. Original, procedural, offline (no samples).
//   npm run style-sfx -- pendar        → public/audio/sfx/pendar/*.wav
//   npm run style-score -- pendar src/audio-plan.json public/audio/music/<name>.wav
// Bed: 66 BPM night lo-fi — a felt piano that plays one chord per bar and leaves room for the voice, a soft sub-bass,
// a low pad and far night air. Mood groups:
//   calm (neutral / reflective)   the lonely half: Am9 – Fmaj7 – Dm9 – Em7, piano only, no pulse
//   calm + "warm", major, bright  the home half: Fmaj7 – C – Dm7 – Bbmaj7 with a plucked answer and a brushed pulse
//   dark (suspense / tense)       one held Dm(add9) pad, a single high note every two bars
// Silence sections are real silence. Plan "accents":
//   {"time": s, "type": "hangat" | "lembut" | "jatuh", "gain"?: 1}
//   hangat = warm major swell (a door opens, the light comes on) · lembut = one high felt note with a long tail (a
//   small tender moment) · jatuh = soft low drop (something heavy is put down)
export default (lib) => {
  const {SR, GROUP, put, reverb, lowpass, pad, felt, sub, kick, air, glide, nburst, one4, soft, fadeOut, dcBlock, glue, mtof, wood, tick, sinePluck, pluck, bass, brush} = lib;
  const rnd = lib.rnd;

  const score = (plan, b, wet, at) => {
    const beat = 60 / 66, s8 = beat / 2;
    const lonely = [[45, 52, 55, 59], [41, 48, 52, 57], [38, 45, 48, 52], [40, 47, 50, 55]];
    const home = [[41, 48, 52, 57], [36, 43, 48, 52], [38, 45, 48, 53], [34, 41, 45, 50]];
    for (let t = 0, k = 0; t < plan.durationSeconds; t += s8, k++) {
      const s = at(t + 0.001); const gr = GROUP[s.mood]; if (gr === 'silence') continue;
      const e = 0.4 + 0.6 * s.energy; const bar = Math.floor(k / 8); const n = k % 8; const first = t - s.start < s8;
      if (gr === 'dark') {
        if (first || (n === 0 && bar % 2 === 0)) { pad(b, t, beat * 8.2, [38, 45, 50, 52], 0.085 * e, 620); sub(b, t, 26, 2.4, 0.1 * e); air(wet, t, beat * 8, 0.05 * e, 0.03, -0.6, 0.6); }
        if (n === 4 && bar % 2 === 1) felt(wet, t, 76, 0.07 * e, 3.2, 0.2);
        continue;
      }
      const warm = gr !== 'calm' || s.mood === 'warm';
      const ch = (warm ? home : lonely)[bar % 4];
      if (n === 0 || first) {
        pad(b, t, beat * 4.15, ch, (warm ? 0.085 : 0.07) * e, warm ? 900 : 650);
        if (n === 0) {
          ch.forEach((m, j) => { felt(b, t + j * 0.028, m + 12, 0.05 * e, 3.2, (j - 1.5) * 0.16); felt(wet, t + j * 0.028, m + 12, 0.028 * e, 3.2); });
          bass(b, t, ch[0] - 12, beat * 2.4, 0.2 * e);
        }
      }
      // a slow answer in the right hand, later in the bar
      if (n === 5) felt(wet, t, ch[3] + 12 + (bar % 2 ? 2 : 0), 0.05 * e, 2.8, 0.25);
      if (n === 7 && bar % 2 === 1) felt(wet, t, ch[2] + 24, 0.035 * e, 2.6, -0.25);
      if (warm) {
        if (n === 2 || n === 6) pluck(b, t + s8 * 0.1, ch[n === 2 ? 2 : 1] + 12, 0.07 * e, 0.994, n === 2 ? -0.3 : 0.3, 1.1, 0.3);
        if (n === 0) kick(b, t, 0.09 * e);
        if (n === 4) brush(b, t, 0.035 * e);
        if (gr === 'bright' && n % 2 === 1) tick(b, t, 0.012 * e, 3200, 0.3);
      }
      if (n === 0 && bar % 2 === 0) air(wet, t, beat * 7.6, 0.035 * e, 0.03, -0.6, 0.6);
    }
    for (const a of plan.accents ?? []) {
      const g = a.gain ?? 1; const t = a.time;
      if (a.type === 'hangat') { pad(b, t, 2.6, [53, 57, 60, 64, 69], 0.13 * g, 1500); pad(wet, t, 2.6, [65, 72], 0.05 * g, 1800); felt(wet, t + 0.05, 81, 0.07 * g, 3); }
      else if (a.type === 'lembut') { felt(wet, t, 84, 0.09 * g, 3.4, 0.2); felt(wet, t + 0.16, 88, 0.06 * g, 3.4, -0.2); }
      else if (a.type === 'jatuh') { kick(b, t, 0.22 * g); sub(b, t, 29, 0.6, 0.3 * g); }
    }
  };

  const sfx = {
    pop: ['speech bubble pop (soft, round)', () => one4(0.3, (bb) => { glide(bb, 0, 380, 760, 0.07, 0.5); sinePluck(bb, 0.03, 81, 0.2, 0.08); soft(bb, 5200); })],
    pop2: ['second bubble pop, a little higher', () => one4(0.3, (bb) => { glide(bb, 0, 460, 920, 0.07, 0.45); sinePluck(bb, 0.03, 84, 0.2, 0.08); soft(bb, 5600); })],
    step: ['one soft footstep on pavement', () => one4(0.3, (bb) => { kick(bb, 0, 0.22); nburst(bb, 0.005, 0.05, 0.3, 0.2, false); soft(bb, 2400); })],
    steps: ['four tired footsteps (~1.9 s)', () => one4(2.0, (bb) => { for (let k = 0; k < 4; k++) { const t0 = k * 0.48; kick(bb, t0, 0.2); nburst(bb, t0 + 0.005, 0.05, 0.28, 0.2, false); nburst(bb, t0 + 0.07, 0.03, 0.1, 0.5); } soft(bb, 2400); reverb(bb, 0.12, 0.6); })],
    door: ['a door opens: latch click + soft swing (~0.9 s)', () => one4(1.0, (bb) => {
      nburst(bb, 0, 0.012, 0.6, 0.8); wood(bb, 0, 76, 0.3); wood(bb, 0.05, 64, 0.2);
      let ph = 0; for (let i = 0; i < 0.6 * SR; i++) { const tt = i / SR; const before = ph; ph += (22 + 26 * Math.sin(Math.PI * tt / 0.6)) / SR; if (Math.floor(ph) !== Math.floor(before)) for (let j = 0; j < 0.012 * SR; j++) put(bb, Math.round((0.14 + tt) * SR) + j, Math.sin(2 * Math.PI * 520 * j / SR) * 0.07 * (1 - j / (0.012 * SR)), 0.2); }
      air(bb, 0.12, 0.6, 0.35, 0.06, -0.2, 0.4); soft(bb, 4200); reverb(bb, 0.2, 0.8);
    })],
    thud: ['a bag put down (soft low thud)', () => one4(0.6, (bb) => { kick(bb, 0, 0.6); sub(bb, 0, 31, 0.3, 0.45); nburst(bb, 0, 0.09, 0.35, 0.1, false); soft(bb, 1800); reverb(bb, 0.15, 0.6); })],
    stone: ['a weight lands on the shoulders (short dull knock)', () => one4(0.4, (bb) => { wood(bb, 0, 45, 0.6); kick(bb, 0, 0.3); nburst(bb, 0, 0.03, 0.3, 0.2, false); soft(bb, 2200); })],
    chime: ['warm two-note chime (a kind moment)', () => one4(1.6, (bb) => { sinePluck(bb, 0, 77, 0.3, 0.4, -0.2); sinePluck(bb, 0.14, 84, 0.24, 0.45, 0.2); soft(bb, 5200); reverb(bb, 0.3, 1.0); fadeOut(bb, 0.4); })],
    heart: ['a small heart rises (three soft rising notes)', () => one4(1.0, (bb) => { [79, 84, 88].forEach((m, i) => sinePluck(bb, i * 0.09, m, 0.2, 0.22, i * 0.2 - 0.2)); soft(bb, 6000); reverb(bb, 0.25, 0.8); fadeOut(bb, 0.3); })],
    glow: ['warm light swell (a lamp or a door light comes on, ~1.4 s)', () => one4(1.5, (bb) => { pad(bb, 0, 1.4, [53, 60, 65, 69], 0.5, 1700); air(bb, 0, 1.2, 0.25, 0.04, -0.4, 0.4); soft(bb, 3600); reverb(bb, 0.3, 1.0); fadeOut(bb, 0.5); })],
    whoosh: ['soft air for a dissolve (~0.7 s)', () => one4(0.75, (bb) => { air(bb, 0, 0.65, 0.7, 0.07, -0.5, 0.5); soft(bb, 3000); reverb(bb, 0.15, 0.6); })],
    switch: ['light switch click', () => one4(0.25, (bb) => { nburst(bb, 0, 0.01, 0.6, 0.8); wood(bb, 0, 84, 0.22); nburst(bb, 0.045, 0.008, 0.35, 0.8); soft(bb, 6000); })],
    ping: ['phone message ping (soft)', () => one4(0.8, (bb) => { sinePluck(bb, 0, 88, 0.3, 0.2); sinePluck(bb, 0.09, 93, 0.22, 0.25); soft(bb, 6500); reverb(bb, 0.2, 0.6); fadeOut(bb, 0.3); })],
    sigh: ['a tired breath out (~0.8 s)', () => one4(0.85, (bb) => { air(bb, 0, 0.75, 0.55, 0.045, 0, 0.1); soft(bb, 1700); fadeOut(bb, 0.4); })],
    tv: ['a TV murmuring in the next room (~2 s, very soft)', () => one4(2.1, (bb) => { for (let i = 0; i < 2.0 * SR; i++) { const tt = i / SR; put(bb, i, (rnd() * 2 - 1) * 0.05 * (0.5 + 0.5 * Math.sin(tt * 7.3) * Math.sin(tt * 2.9)) * Math.min(1, tt / 0.2, (2 - tt) / 0.3), 0.3); } soft(bb, 1400); soft(bb, 2200); })],
    snip: ['a small careful cut / peel (knife on a board)', () => one4(0.25, (bb) => { nburst(bb, 0, 0.03, 0.4, 0.5); wood(bb, 0.03, 70, 0.3); soft(bb, 5000); })],
  };

  return {
    id: 'pendar',
    score,
    sfx,
    mix: [66, 0.16, 0.55, 0.85],
    post: (bb) => { lowpass(bb.L, 5200); lowpass(bb.R, 5200); dcBlock(bb); glue(bb); },
  };
};
