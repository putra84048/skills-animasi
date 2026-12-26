// The variety bank: 15 combinations of a board layout pattern (where the next piece lands), an entrance (how it
// lands on the desk) and a camera move (how the camera settles on it). Each beat picks one, seeded by the doc's
// slug and the beat id, so the same doc always gives the same film; neighbouring beats never share a layout,
// an entrance or a camera move.
import {hash} from './rand.js';

export const LAYOUTS = ['right', 'below', 'left', 'diag', 'zig'];
export const ENTRANCES = ['slap', 'drop', 'slide', 'toss'];
export const MOVES = ['push', 'drift-left', 'rise', 'drift-right', 'settle'];

export const BANK = Array.from({length: 15}, (_, i) => ({
  layout: LAYOUTS[i % 5],
  entrance: ENTRANCES[(i + Math.floor(i / 5)) % 4],
  move: MOVES[(3 * i + Math.floor(i / 5)) % 5],
}));

export function pickCombo(slug, beatId, prev) {
  let i = hash(`${slug}:${beatId}`) % BANK.length;
  for (let n = 0; n < BANK.length; n++, i = (i + 1) % BANK.length) {
    const c = BANK[i];
    if (!prev || (c.layout !== prev.layout && c.entrance !== prev.entrance && c.move !== prev.move)) return {...c, index: i};
  }
  return {...BANK[i], index: i};
}

// where the next piece lands relative to the current one (unit-ish vector); "zig" alternates
export const layoutDir = (layout, k) => {
  if (layout === 'right') return [1, 0.12];
  if (layout === 'left') return [-1, 0.12];
  if (layout === 'below') return [0.15, 1];
  if (layout === 'diag') return [0.72, 0.7];
  return k % 2 ? [-0.35, 1] : [1, -0.1];   // zig
};
