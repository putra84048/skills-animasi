// Original music bed + sound effects, synthesised in code (no downloads, no licences to worry about).
import {writeFileSync} from 'node:fs';

const SR = 44100;
let seed = 7;
const noise = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) * 2 - 1; };
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

export function writeWav(file, buf) {
  const n = buf.length, b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(buf[i] * 32767))), 44 + i * 2);
  writeFileSync(file, b);
}

// A light, bouncy pluck loop: I - V - vi - IV, 104 bpm. mood "tense" uses a minor loop.
export function musicBed(seconds, mood = 'bright') {
  const out = new Float32Array(Math.ceil(seconds * SR));
  const bpm = mood === 'tense' ? 92 : 104, beat = 60 / bpm;
  const key = 60; // C
  const prog = mood === 'tense' ? [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]] : [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]];
  const pluck = (t0, f, amp, len) => {
    const i0 = Math.floor(t0 * SR), n = Math.floor(len * SR);
    for (let i = 0; i < n && i0 + i < out.length; i++) {
      const t = i / SR, env = Math.exp(-t * 6) * Math.min(1, t * 400);
      out[i0 + i] += amp * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t) + 0.12 * Math.sin(6 * Math.PI * f * t));
    }
  };
  const bars = Math.ceil(seconds / (beat * 4));
  for (let bar = 0; bar < bars; bar++) {
    const ch = prog[bar % 4];
    const tb = bar * beat * 4;
    pluck(tb, midi(key - 24 + ch[0]), 0.22, beat * 2);          // bass
    pluck(tb + beat * 2, midi(key - 24 + ch[0]), 0.16, beat * 2);
    const arp = [0, 1, 2, 1, 2, 1, 0, 2];
    for (let k = 0; k < 8; k++) pluck(tb + k * beat / 2, midi(key + ch[arp[k]] + (k === 6 ? 12 : 0)), 0.09, beat);
    for (let k = 0; k < 4; k++) { // soft shaker
      const i0 = Math.floor((tb + k * beat + beat / 2) * SR);
      for (let i = 0; i < 2200 && i0 + i < out.length; i++) out[i0 + i] += noise() * 0.025 * Math.exp(-i / 500);
    }
  }
  // fade in/out
  for (let i = 0; i < out.length; i++) out[i] *= Math.min(1, i / (SR * 0.4), (out.length - i) / (SR * 1.2));
  return out;
}

// Sound effects by name, added into `out` at time t.
export function addSfx(out, name, t, gain = 1) {
  const i0 = Math.floor(t * SR);
  const put = (i, v) => { if (i0 + i >= 0 && i0 + i < out.length) out[i0 + i] += v * gain; };
  if (name === 'whoosh') { let lp = 0; const n = SR * 0.45; for (let i = 0; i < n; i++) { const p = i / n; lp += (noise() - lp) * (0.02 + 0.25 * Math.sin(p * Math.PI)); put(i, lp * 1.6 * Math.sin(p * Math.PI)); } }
  else if (name === 'thud') { for (let i = 0; i < SR * 0.35; i++) { const tt = i / SR; put(i, Math.sin(2 * Math.PI * (90 - 120 * tt) * tt) * Math.exp(-tt * 12) * 0.9 + noise() * 0.2 * Math.exp(-tt * 40)); } }
  else if (name === 'hit' || name === 'tock') { for (let i = 0; i < SR * 0.2; i++) { const tt = i / SR; put(i, (Math.sin(2 * Math.PI * 1750 * tt) * 0.6 + noise() * 0.5) * Math.exp(-tt * 45)); } }
  else if (name === 'ding') { for (let i = 0; i < SR * 1.2; i++) { const tt = i / SR; put(i, (Math.sin(2 * Math.PI * 1318 * tt) + 0.5 * Math.sin(2 * Math.PI * 2636 * tt)) * Math.exp(-tt * 3.5) * 0.35); } }
  else if (name === 'pop') { for (let i = 0; i < SR * 0.08; i++) { const tt = i / SR; put(i, Math.sin(2 * Math.PI * (600 + 3000 * tt) * tt) * Math.exp(-tt * 60) * 0.6); } }
  else if (name === 'tap' || name === 'clank') { const f = name === 'clank' ? 2400 : 900; for (let i = 0; i < SR * 0.12; i++) { const tt = i / SR; put(i, (Math.sin(2 * Math.PI * f * tt) * 0.5 + noise() * 0.4) * Math.exp(-tt * 70)); } }
  else if (name === 'boing') { for (let i = 0; i < SR * 0.5; i++) { const tt = i / SR; put(i, Math.sin(2 * Math.PI * (180 + 120 * Math.sin(tt * 40)) * tt) * Math.exp(-tt * 6) * 0.5); } }
  else if (name === 'cheer') { let lp = 0; for (let i = 0; i < SR * 1.4; i++) { const tt = i / SR; lp += (noise() - lp) * 0.3; put(i, lp * 0.5 * Math.min(1, tt * 5) * Math.exp(-tt * 1.6)); } }
  else if (name === 'buzz') { for (let i = 0; i < SR * 0.8; i++) { const tt = i / SR; put(i, Math.sign(Math.sin(2 * Math.PI * (220 + 15 * Math.sin(tt * 30)) * tt)) * 0.05 * (0.6 + 0.4 * Math.sin(tt * 9))); } }
  // Crackpot set (all synthesized, free): bell clangs + rattles for the rival side, low muffled booms for the hero side
  else if (name === 'clang' || name === 'bell') { const fs = name === 'bell' ? [523, 1307, 2093, 2794] : [180, 452, 1130, 1900]; const dec = name === 'bell' ? 2.2 : 3.5; for (let i = 0; i < SR * 1.6; i++) { const tt = i / SR; let v = 0; fs.forEach((f, k) => { v += Math.sin(2 * Math.PI * f * tt) * Math.exp(-tt * dec * (1 + k * 0.6)) / (k + 1); }); put(i, v * 0.4 + noise() * 0.3 * Math.exp(-tt * 60)); } }
  else if (name === 'rattle') { for (let i = 0; i < SR * 0.9; i++) { const tt = i / SR; const g = (Math.sin(2 * Math.PI * 23 * tt) > 0.3 ? 1 : 0.15); put(i, (noise() * 0.35 + Math.sin(2 * Math.PI * 2600 * tt) * 0.15) * g * Math.exp(-tt * 2.5)); } }
  else if (name === 'rumble' || name === 'thunder') { let lp = 0, lp2 = 0; const d = name === 'thunder' ? 2.6 : 1.6; for (let i = 0; i < SR * d; i++) { const tt = i / SR; lp += (noise() - lp) * 0.02; lp2 += (lp - lp2) * 0.05; const crack = name === 'thunder' ? noise() * 0.5 * Math.exp(-tt * 9) : 0; put(i, (lp2 * 9 + crack) * Math.min(1, tt * 12) * Math.exp(-tt * (name === 'thunder' ? 1.3 : 1.8))); } }
  else if (name === 'creak') { for (let i = 0; i < SR * 0.8; i++) { const tt = i / SR; const f = 140 + 90 * Math.sin(tt * 7); put(i, Math.sign(Math.sin(2 * Math.PI * f * tt)) * 0.06 * Math.sin(Math.PI * tt / 0.8) * (0.7 + 0.3 * noise())); } }
  else if (name === 'gulp') { for (let i = 0; i < SR * 0.25; i++) { const tt = i / SR; put(i, Math.sin(2 * Math.PI * (420 - 900 * tt) * tt) * Math.exp(-tt * 14) * 0.7); } }
  else if (name === 'clink') { for (let i = 0; i < SR * 0.7; i++) { const tt = i / SR; put(i, (Math.sin(2 * Math.PI * 3520 * tt) + 0.6 * Math.sin(2 * Math.PI * 5280 * tt)) * Math.exp(-tt * 7) * 0.22); } }
  else if (name === 'wind' || name === 'rain') { let lp = 0; const d = name === 'rain' ? 4 : 1.8; for (let i = 0; i < SR * d; i++) { const tt = i / SR; lp += (noise() - lp) * (name === 'rain' ? 0.6 : 0.03 + 0.02 * Math.sin(tt * 3)); put(i, lp * (name === 'rain' ? 0.18 : 1.2) * Math.min(1, tt * 2, (d - tt) * 2)); } }
  else if (name === 'splash') { let lp = 0; for (let i = 0; i < SR * 0.7; i++) { const tt = i / SR; lp += (noise() - lp) * 0.5; put(i, lp * 0.6 * Math.min(1, tt * 40) * Math.exp(-tt * 5)); } }
  else if (name === 'crash') { for (let i = 0; i < SR * 1.2; i++) { const tt = i / SR; put(i, (noise() * 0.7 * Math.exp(-tt * 4) + Math.sin(2 * Math.PI * (70 - 40 * tt) * tt) * Math.exp(-tt * 6) * 0.8)); } }
  else throw new Error(`Unknown sfx "${name}". Known: whoosh thud hit tock ding pop tap clank boing cheer buzz clang bell rattle rumble thunder creak gulp clink wind rain splash crash`);
}
export {SR};
