// Named expressions for the Crackpot face. Same names and meanings as the Blender engine
// (crackpot-source/engine/actors.py FACES + engine/crackpot/rig.py FACES), so old plans keep working.
// A face can also be written "eyes/brows/mouth", e.g. "half:8,open/sceptical/smirk".
import {DEFAULT, EYE_STATES, MOUTHS} from './face.js';

const EYE_MAP = {dot: 'open', smug: 'half:8', angry: 'open', manic: 'wide', shocked: 'wide', blink: 'closed',
  laugh: 'happy', grin: 'happy', warm: 'happy', sad: 'half:-8', pout: 'open'};
const MOUTH_MAP = {small_o: 'o', gasp: 'o', grimace: 'gritted', pout: 'frown', talk_a: 'o', talk_b: 'smile', yell_a: 'shout', yell_b: 'o'};
export const BROWS = {flat: [[0, 0], [0, 0]], raised: [[-6, 0.15], [-10, 0.6]], angry: [[30, -0.35], [30, -0.35]],
  worried: [[-26, 0.3], [-26, 0.3]], shock: [[-4, 1.0], [-4, 1.0]], manic: [[28, -0.2], [28, -0.2]],
  up: [[-8, 0.6], [-8, 0.6]], down: [[-12, -0.2], [-12, -0.2]], smug: [[-4, 0.1], [12, 0.3]],
  sceptical: [[-18, 0.8], [22, -0.2]], happy: [[-12, 0.45], [-12, 0.45]], panic: [[-26, 0.6], [-26, 0.6]],
  furious: [[34, -0.2], [34, -0.2]], wink: [[-8, 0.55], [14, -0.1]], laugh: [[-16, 0.6], [-16, 0.6]]};
export const GAZE = {center: [0, 0], camera: [0, 0], left: [-0.85, 0], right: [0.85, 0], up: [0, 1], down: [0, -1],
  up_left: [-0.7, 0.6], up_right: [0.7, 0.6], down_left: [-0.7, -0.6], down_right: [0.7, -0.6]};

// name: [eyes, brows, mouth, blush]
export const FACES = {
  calm: ['smug', 'flat', 'smirk'], smug: ['smug', 'raised', 'smirk'], angry: ['angry', 'angry', 'gritted'],
  yell: ['angry', 'angry', 'shout'], shock: ['wide', 'worried', 'o'], happy: ['happy', 'flat', 'grin'],
  laugh: ['happy', 'laugh', 'laugh', 0.5], worried: ['dot', 'worried', 'flat'], neutral: ['dot', 'flat', 'flat'],
  closed: ['closed', 'flat', 'smirk'], blow: ['closed', 'flat', 'o'], scared: ['wide', 'worried', 'gritted'],
  determined: ['dot', 'angry', 'flat'], oh: ['dot', 'worried', 'o'], puffed: ['wide', 'raised', 'flat'],
  sip: ['closed', 'flat', 'flat'], proud: ['closed', 'raised', 'grin'],
  furious: ['squint', 'furious', 'gritted'], wink: ['open,happy', 'wink', 'smirk'], sceptical: ['open,half:-6', 'sceptical', 'flat'],
  panic: ['wide', 'panic', 'gritted'], evil: ['half:-14', 'manic', 'grin'], glare: ['open', 'angry', 'frown'],
  beam: ['happy', 'happy', 'smile', 0.8], giggle: ['happy', 'laugh', 'laugh', 0.5], aghast: ['wide', 'shock', 'o'],
  fret: ['open', 'worried', 'wobble'], scream: ['wide', 'shock', 'scream'],
};
export const FACE_NAMES = Object.keys(FACES);

export function eyePair(tok) {
  const parts = String(tok).split(',').map((s) => s.trim());
  const two = parts.length === 1 ? [parts[0], parts[0]] : parts.slice(0, 2);
  return two.map((p) => {
    const q = EYE_MAP[p] ?? p;
    if (!EYE_STATES.includes(q.split(':')[0])) throw new Error(`Unknown eyes "${p}". Use ${EYE_STATES.join(', ')} or "half:8", "open,happy".`);
    return q.startsWith('half') && !q.includes(':') ? 'half:8' : q;
  });
}
export function browPair(tok) {
  if (Array.isArray(tok)) return typeof tok[0] === 'number' ? [tok, tok] : [tok[0], tok[1]];
  if (BROWS[tok]) return BROWS[tok];
  const ps = String(tok).split(',').map((p) => p.split(':').map(Number));
  if (ps.some((p) => p.length !== 2 || p.some(Number.isNaN))) throw new Error(`Unknown brows "${tok}". Use ${Object.keys(BROWS).join(', ')} or "angle:lift".`);
  return ps.length === 1 ? [ps[0], ps[0]] : ps.slice(0, 2);
}
export function mouthName(m) {
  const q = MOUTH_MAP[m] ?? m;
  if (!MOUTHS.includes(q)) throw new Error(`Unknown mouth "${m}". Use ${MOUTHS.join(', ')}.`);
  return q;
}

// "beam" or "half:8/sceptical/smirk" -> {eyes, brows, mouth, blush}
export function resolveFace(name) {
  if (name == null) return {};
  let e, b, m, bl;
  if (FACES[name]) [e, b, m, bl] = FACES[name];
  else if (String(name).includes('/')) [e, b, m] = String(name).split('/');
  else throw new Error(`Unknown face "${name}". Use one of: ${FACE_NAMES.join(', ')} (or "eyes/brows/mouth").`);
  const o = {};
  if (e) o.eyes = eyePair(e);
  if (b) o.brows = browPair(b);
  if (m) o.mouth = mouthName(m);
  if (bl != null) o.blush = bl;
  return o;
}

export const faceParams = (over) => ({...DEFAULT, ...over});
