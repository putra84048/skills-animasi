// Generates every sound used in the series from code, so nothing needs licensing.
// Run: node scripts/make-audio.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const SR = 44100;
const OUT = "public/audio";
mkdirSync(OUT, { recursive: true });

let seed = 1337;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
const noise = () => rnd() * 2 - 1;

const writeWav = (name, samples) => {
  const data = Buffer.alloc(samples.length * 2);
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.92 / peak : 1;
  samples.forEach((s, i) => {
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), i * 2);
  });
  const head = Buffer.alloc(44);
  head.write("RIFF", 0);
  head.writeUInt32LE(36 + data.length, 4);
  head.write("WAVEfmt ", 8);
  head.writeUInt32LE(16, 16);
  head.writeUInt16LE(1, 20);
  head.writeUInt16LE(1, 22);
  head.writeUInt32LE(SR, 24);
  head.writeUInt32LE(SR * 2, 28);
  head.writeUInt16LE(2, 32);
  head.writeUInt16LE(16, 34);
  head.write("data", 36);
  head.writeUInt32LE(data.length, 40);
  writeFileSync(`${OUT}/${name}.wav`, Buffer.concat([head, data]));
};

const make = (seconds, fn) =>
  Array.from({ length: Math.floor(seconds * SR) }, (_, i) => fn(i / SR, i));

// Rain: band-limited noise with slow swells and a few close drips.
{
  let lp = 0;
  let hp = 0;
  writeWav(
    "rain",
    make(80, (t) => {
      const n = noise();
      lp += 0.32 * (n - lp);
      hp += 0.012 * (lp - hp);
      const swell = 0.75 + 0.25 * Math.sin(t * 0.43) * Math.sin(t * 0.17 + 1);
      return (lp - hp) * swell;
    }),
  );
}

// Room drone: two detuned low tones that slowly beat against each other.
writeWav(
  "drone",
  make(80, (t) => {
    const breathe = 0.6 + 0.4 * Math.sin(t * 0.21);
    const rise = 0.55 + 0.45 * Math.min(1, t / 70);
    return (
      (Math.sin(2 * Math.PI * 49 * t) * 0.6 +
        Math.sin(2 * Math.PI * 49.7 * t) * 0.6 +
        Math.sin(2 * Math.PI * 73.8 * t) * 0.18 * breathe) *
      rise
    );
  }),
);

// Deep impact.
writeWav(
  "hit",
  make(2.6, (t) => {
    const f = 34 + 70 * Math.exp(-t * 9);
    return Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 2.1) + noise() * 0.12 * Math.exp(-t * 26);
  }),
);

// Dalang's wooden knock, for bringing a puppet on.
writeWav(
  "cempala",
  make(0.28, (t) => Math.sin(2 * Math.PI * 720 * t) * Math.exp(-t * 34) + Math.sin(2 * Math.PI * 310 * t) * 0.6 * Math.exp(-t * 22)),
);

// Gong-like strike: inharmonic partials with a slow beating decay.
writeWav(
  "gong",
  make(5, (t) => {
    const partials = [
      [82, 1, 0.8],
      [83.1, 0.8, 0.8],
      [164.6, 0.45, 1.3],
      [231, 0.3, 1.9],
      [349, 0.14, 2.8],
    ];
    const attack = Math.min(1, t / 0.012);
    return attack * partials.reduce((s, [f, a, d]) => s + a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d), 0);
  }),
);

// Metal-bar notes on a slendro-like ladder.
[293, 336, 386, 444, 510].forEach((f, i) => {
  writeWav(
    `saron${i + 1}`,
    make(1.1, (t) => {
      const attack = Math.min(1, t / 0.004);
      return (
        attack *
        (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 4.5) +
          Math.sin(2 * Math.PI * f * 2.76 * t) * 0.32 * Math.exp(-t * 11) +
          Math.sin(2 * Math.PI * f * 5.4 * t) * 0.12 * Math.exp(-t * 20))
      );
    }),
  );
});

// Phone vibrating against a table: two short pulses.
writeWav(
  "buzz",
  make(1.0, (t) => {
    const on = t < 0.34 || (t > 0.5 && t < 0.84) ? 1 : 0;
    return on * (Math.sin(2 * Math.PI * 172 * t) * 0.8 + Math.sign(Math.sin(2 * Math.PI * 86 * t)) * 0.25);
  }),
);

// Quiet message blip.
writeWav(
  "msg",
  make(0.32, (t) => Math.sin(2 * Math.PI * (t < 0.09 ? 880 : 1175) * t) * Math.exp(-t * 15)),
);

// Dissonant swell for a closing line.
writeWav(
  "swell",
  make(5, (t) => {
    const env = Math.pow(t / 5, 2.2) * (t > 4.75 ? (5 - t) / 0.25 : 1);
    return (
      (Math.sin(2 * Math.PI * 220 * t) + Math.sin(2 * Math.PI * 233.1 * t) + Math.sin(2 * Math.PI * 311.1 * t) * 0.7) *
      env
    );
  }),
);

// Distant thunder rolling after the flash.
{
  let lp = 0;
  writeWav(
    "thunder",
    make(4.5, (t) => {
      const n = noise();
      lp += 0.02 * (n - lp);
      const env = Math.min(1, t / 0.08) * Math.exp(-t * 0.9) * (0.7 + 0.3 * Math.sin(t * 9));
      return lp * env;
    }),
  );
}

// Air moving past the camera on a fast move.
{
  let lp = 0;
  writeWav(
    "whoosh",
    make(0.7, (t) => {
      const n = noise();
      const cut = 0.04 + 0.3 * Math.sin((t / 0.7) * Math.PI);
      lp += cut * (n - lp);
      return lp * Math.sin((t / 0.7) * Math.PI) ** 2;
    }),
  );
}

console.log("audio written to", OUT);
