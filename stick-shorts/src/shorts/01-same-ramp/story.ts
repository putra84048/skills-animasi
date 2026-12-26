// "Overthinker vs Doer: Same Moonlit Ramp" — the beat sheet as data. Times in seconds.
// Top = OVERTHINKER (grey, the "wrong" side): stands, props his rod on a rock, plans on a whiteboard.
// Bottom = DOER (white + glow): stays sitting and fishes. Same ramp, same rod, same bucket, same rock at frame 0.
import {PoseDef} from '../../TubeRig';
import {Pt} from '../../lib';

export const DURATION = 14.0;
export const REWIND = true;
export const USE_LOOP = true; // Kling world loop under the code layers (false = still plate)

// plate pixels (ramp.png, 1080x960), measured on a 50 px grid
export const PLATE = {
  world: 'ramp.png', loop: 'ramp_loop.mp4',
  floor: 690, // ramp top, mid-depth
  figX: 330,
  lights: [[216, 137], [968, 397]] as Pt[], // moon, pier lamp head
  mirror: null, // figures stand on matte concrete: no figure reflections
  bob: [760, 590] as Pt, // where both lines sit in the water behind the ramp
  windows: [[132, 467], [152, 467], [345, 481], [360, 481], [470, 484], [565, 482], [580, 482], [690, 482]] as Pt[],
  moonPathX: 230, lampPathX: 970, waterBack: [505, 640] as Pt, waterFront: [805, 960] as Pt,
};
// how the plate sits in each panel (skill §2): top floor 772 (room for the standing figure under the HUD),
// bottom floor 560 so the feet stay out of the frame's bottom 20 %; both checked to cover the panel.
export const VIEW = {top: {s: 1.2, dy: 40}, bottom: {s: 1.5, dy: -235}};
export const D = 70;
export const LIGHT: Pt = [-0.5, -0.866]; // toward the moon, up-left

export type Key = {t: number; pose: string; dur?: number};

const STANDL = {thigh: 92, shin: 90, thigh2: 87, shin2: 90};
export const POSES: Record<string, PoseDef> = {
  'sit-rod': {torso: -84, uarm: 58, farm: -28, thigh: 0, shin: 0, rod: -40, rodBend: 0.12},
  'sit-calm': {torso: -88, uarm: 64, farm: -20, thigh: 0, shin: 0, rod: -34, rodBend: 0.1},
  'lean-alert': {torso: -74, neck: -60, uarm: 40, farm: -38, thigh: 0, shin: 0, rod: -30, rodBend: 0.2},
  pull: {torso: -100, uarm: -20, farm: -78, uarm2: -14, farm2: -72, thigh: -3, shin: 2, rod: -62, rodBend: 0.45},
  flick: {torso: -97, neck: -88, uarm: -62, farm: -95, uarm2: -56, farm2: -90, thigh: -4, shin: 2, rod: -102, rodBend: 0.2},
  cast: {torso: -70, uarm: -8, farm: -10, uarm2: -2, farm2: -6, thigh: 1, shin: 1, rod: -14, rodBend: 0.05},
  'pull-hard': {torso: -112, uarm: -25, farm: -75, uarm2: -20, farm2: -70, thigh: -5, shin: 2, rod: -50, rodBend: 0.7},
  'pull-back': {torso: -100, uarm: -10, farm: -60, uarm2: -5, farm2: -55, thigh: -3, shin: 2, rod: -38, rodBend: 0.75},
  heave: {torso: -112, uarm: -45, farm: -85, uarm2: -40, farm2: -80, thigh: -5, shin: 2, rod: -58, rodBend: 0.5},
  cheer: {torso: -92, uarm: -30, farm: -55, uarm2: -120, farm2: -100, thigh: -2, shin: 1, rod: -48, rodBend: 0.35},
  // overthinker
  'knees-up': {torso: -80, uarm: 58, farm: -28, thigh: -55, shin: 55, rod: -40, rodBend: 0.12},
  'stand-rod': {torso: -88, uarm: 66, farm: -24, ...STANDL, rod: -48, rodBend: 0.1},
  'place-rod': {torso: -52, neck: -40, uarm: 30, farm: 20, uarm2: 95, farm2: 90, thigh: 96, shin: 86, thigh2: 80, shin2: 92, rod: -40, rodBend: 0.08},
  stand: {torso: -90, uarm: 95, farm: 92, uarm2: 88, farm2: 92, ...STANDL},
  'face-board': {torso: -80, neck: -72, reach: [1.2, 0.2], uarm2: 98, farm2: 94, ...STANDL},
  draw: {torso: -78, neck: -70, reach: [1.4, 0.4], uarm2: 100, farm2: 95, ...STANDL},
  think: {torso: -86, neck: -102, reach: [0.55, -0.42], elbowUp: false, uarm2: 70, farm2: 160, ...STANDL},
  stressed: {torso: -94, neck: -95, reach: [0.38, -0.6], elbowUp: false, reach2: [-0.34, -0.64], elbowUp2: true, ...STANDL},
  'stressed-2': {torso: -84, neck: -80, reach: [0.42, -0.56], elbowUp: false, reach2: [-0.3, -0.68], elbowUp2: true, thigh: 88, shin: 90, thigh2: 92, shin2: 90},
  recoil: {torso: -98, neck: -100, uarm: -130, farm: -150, uarm2: -50, farm2: -30, ...STANDL},
  'knees-sag': {torso: -70, neck: -40, uarm: 80, farm: 90, uarm2: 95, farm2: 95, thigh: 30, shin: 110, thigh2: 25, shin2: 112},
  slump: {torso: -58, neck: -22, reach: [0.62, 0.05], elbowUp: false, reach2: [0.5, 0.12], thigh: -48, shin: 52, thigh2: -44, shin2: 55},
};

// doer: 9 quick catches, each fish lands in the bucket at L; then the big one
export const CATCH = [0.8, 1.7, 2.5, 3.3, 4.1, 4.9, 5.8, 6.7, 7.6, 8.5]; // v2 hook fix: first fish at 0.8 s (was 1.3)
export const BIG = {bite: 9.2, fight: 9.35, leap: 9.9, hang: 10.3};

const doerKeys = (): Key[] => {
  const k: Key[] = [{t: 0, pose: 'sit-rod'}];
  CATCH.forEach((L, i) => {
    k.push({t: L - 0.4, pose: 'pull', dur: 0.15}, {t: L - 0.15, pose: 'flick', dur: 0.2}, {t: L + 0.2, pose: 'cast', dur: 0.2});
    const next = CATCH[i + 1] ?? 99;
    if (next - L >= 0.9) k.push({t: L + 0.35, pose: 'sit-rod', dur: 0.15}); // tight gaps go cast -> pull directly
  });
  k.push(
    {t: 9.15, pose: 'lean-alert', dur: 0.25}, {t: 9.4, pose: 'pull-hard', dur: 0.2}, {t: 9.65, pose: 'pull-back', dur: 0.2},
    {t: 9.85, pose: 'pull-hard', dur: 0.2}, {t: 10.1, pose: 'heave', dur: 0.2}, {t: 10.7, pose: 'cheer', dur: 0.3},
  );
  return k;
};

export const TRACKS: Record<'top' | 'bottom', Key[]> = {
  top: [
    {t: 0, pose: 'sit-rod'},
    {t: 0.3, pose: 'knees-up', dur: 0.25}, {t: 0.6, pose: 'stand-rod', dur: 0.3}, {t: 0.95, pose: 'place-rod', dur: 0.3},
    {t: 1.25, pose: 'stand', dur: 0.3}, {t: 1.6, pose: 'face-board', dur: 0.3}, {t: 1.8, pose: 'draw', dur: 0.2},
    {t: 6.2, pose: 'think', dur: 0.2}, {t: 6.4, pose: 'draw', dur: 0.2},
    {t: 7.85, pose: 'stressed', dur: 0.2}, {t: 8.15, pose: 'stressed-2', dur: 0.3}, {t: 8.45, pose: 'stressed', dur: 0.3},
    {t: 8.7, pose: 'draw', dur: 0.2}, {t: 9.7, pose: 'recoil', dur: 0.15},
    {t: 10.25, pose: 'knees-sag', dur: 0.3}, {t: 10.6, pose: 'slump', dur: 0.35},
  ],
  bottom: doerKeys(),
};

// ---- the fishing line ----
export type LineState = {t: number; s: 'float' | 'nibble' | 'plunge' | 'flip' | 'hook' | 'cast' | 'fight' | 'leap' | 'hang'};
const doerLine = (): LineState[] => {
  const l: LineState[] = [{t: 0, s: 'float'}];
  for (const L of CATCH) l.push({t: L - 0.55, s: 'plunge'}, {t: L - 0.45, s: 'flip'}, {t: L, s: 'hook'}, {t: L + 0.05, s: 'cast'}, {t: L + 0.25, s: 'float'});
  l.push({t: BIG.bite, s: 'plunge'}, {t: BIG.fight, s: 'fight'}, {t: BIG.leap, s: 'leap'}, {t: BIG.hang, s: 'hang'});
  return l;
};
export const LINES: Record<'top' | 'bottom', LineState[]> = {
  top: [{t: 0, s: 'float'}, {t: 4.8, s: 'nibble'}, {t: 5.3, s: 'float'}, {t: 8.0, s: 'nibble'}, {t: 8.5, s: 'float'}],
  bottom: doerLine(),
};
export const ROD_PLACE = {from: 0.62, to: 0.95}; // overthinker's rod goes from his hand onto the rock

// ---- the whiteboard (top) ----
export const BOARD = {rollFrom: 0.95, rollTo: 1.6, fallFrom: 10.0, fallTo: 10.3};
// strokes in board coordinates (0..1 across, 0..1 down). `gone` = index of the erase that wipes it.
export type Stroke = {t0: number; t1: number; pts?: Pt[]; text?: string; at?: Pt; color?: string; w?: number; gone?: number};
const hookAt = (u: number, v: number, s = 1): Pt[] => [[u, v], [u, v + 0.24 * s], [u - 0.02 * s, v + 0.31 * s], [u - 0.07 * s, v + 0.32 * s], [u - 0.1 * s, v + 0.27 * s], [u - 0.085 * s, v + 0.22 * s]];
const fishAt = (u: number, v: number, s: number): Pt[] => [
  [u - s, v], [u - 0.6 * s, v - 0.45 * s], [u, v - 0.55 * s], [u + 0.55 * s, v - 0.3 * s], [u + 0.85 * s, v - 0.55 * s], [u + 0.8 * s, v],
  [u + 0.85 * s, v + 0.55 * s], [u + 0.55 * s, v + 0.3 * s], [u, v + 0.55 * s], [u - 0.6 * s, v + 0.45 * s], [u - s, v],
];
const scribble = (): Pt[] => {
  const p: Pt[] = [];
  let i = 0;
  for (let v = 0.1; v <= 0.92; v += 0.075) {
    const row = i % 2 === 0 ? [0.06, 0.94] : [0.94, 0.06];
    for (let k = 0; k <= 6; k++) {
      const u = row[0] + ((row[1] - row[0]) * k) / 6;
      p.push([u, v + (k % 2 ? 0.06 : -0.04)]);
    }
    i++;
  }
  return p;
};
export const ERASES: {t0: number; t1: number}[] = [{t0: 4.5, t1: 5.0}, {t0: 7.0, t1: 7.6}];
export const STROKES: Stroke[] = [
  {t0: 1.8, t1: 2.45, pts: fishAt(0.36, 0.42, 0.24), gone: 0},
  {t0: 2.47, t1: 2.52, pts: [[0.2, 0.37], [0.21, 0.38]], w: 7, gone: 0}, // the eye
  {t0: 2.7, t1: 2.98, pts: hookAt(0.8, 0.14), gone: 0},
  {t0: 3.03, t1: 3.18, pts: [[0.06, 0.1], [0.94, 0.78]], color: '#c8262a', w: 6, gone: 0},
  {t0: 3.27, t1: 3.4, pts: [[0.94, 0.1], [0.06, 0.78]], color: '#c8262a', w: 6, gone: 0},
  {t0: 3.5, t1: 3.73, pts: hookAt(0.24, 0.6, 0.9), gone: 0},
  {t0: 3.83, t1: 4.05, pts: hookAt(0.52, 0.6, 0.9), gone: 0},
  {t0: 4.15, t1: 4.38, pts: hookAt(0.8, 0.6, 0.9), gone: 0},
  {t0: 5.1, t1: 5.3, text: 'BAIT?', at: [0.08, 0.27], gone: 1},
  {t0: 5.4, t1: 5.6, text: 'DEPTH?', at: [0.08, 0.55], gone: 1},
  {t0: 5.7, t1: 5.85, text: 'WIND?', at: [0.08, 0.83], gone: 1},
  {t0: 5.9, t1: 5.98, pts: [[0.55, 0.22], [0.88, 0.5], [0.8, 0.5], [0.88, 0.5], [0.86, 0.42]], gone: 1},
  {t0: 6.3, t1: 6.46, pts: fishAt(0.24, 0.3, 0.12), gone: 1},
  {t0: 6.55, t1: 6.72, pts: fishAt(0.5, 0.5, 0.17), gone: 1},
  {t0: 6.8, t1: 6.97, pts: fishAt(0.72, 0.72, 0.22), gone: 1},
  {t0: 8.6, t1: 9.5, pts: scribble(), w: 9},
];
// where the arm follows the pen (IK). Outside these windows the pose's own arm is used.
export const IK_WINDOWS: [number, number][] = [[1.65, 6.0], [6.25, 7.62], [8.55, 9.55]];
export const SNAP = 9.55; // the marker snaps

export const BUBBLES: {t: number; panel: 'top' | 'bottom'; text: string; dur: number}[] = [
  {t: 0.3, panel: 'top', text: 'FIRST, A PLAN.', dur: 0.9}, // v2 hook fix: a bubble at 0.3 s
  {t: 1.75, panel: 'top', text: 'HMM...', dur: 0.8},
  {t: 4.55, panel: 'top', text: 'NO.', dur: 0.7},
  {t: 5.85, panel: 'bottom', text: 'NEXT!', dur: 0.7},
  {t: 7.15, panel: 'top', text: 'WAIT...', dur: 0.8},
  {t: 10.75, panel: 'bottom', text: 'EASY.', dur: 0.55},
];

export const COUNTER = {
  title: 'FISH CAUGHT',
  top: {name: 'OVERTHINKER', steps: [[0, 0]] as [number, number][]},
  bottom: {name: 'DOER', steps: [[0, 0], ...CATCH.map((L, i) => [L, i + 1] as [number, number]), [BIG.hang, CATCH.length + 1]] as [number, number][]},
  blinkTop: [10.6, 11.45] as [number, number],
};

export const END = {at: 11.5, lines: ['PERFECT PLAN.', 'EMPTY BUCKET.']};

export const SFX: {t: number; file: string; vol: number}[] = [
  {t: 0.95, file: 'wheels.mp3', vol: 0.5},
  ...[1.8, 2.7, 3.03, 3.5, 3.83, 4.15, 5.1, 5.7, 6.3, 6.8].map((t) => ({t, file: 'marker.mp3', vol: 0.45})),
  {t: 8.6, file: 'marker.mp3', vol: 0.6}, {t: 9.0, file: 'marker.mp3', vol: 0.6},
  {t: 4.5, file: 'erase.mp3', vol: 0.55}, {t: 7.0, file: 'erase.mp3', vol: 0.6},
  {t: SNAP, file: 'snap.mp3', vol: 0.8},
  {t: 10.27, file: 'crash.mp3', vol: 0.85},
  ...CATCH.flatMap((L) => [
    {t: L - 0.45, file: 'splash.mp3', vol: 0.35},
    {t: L, file: 'flop.mp3', vol: 0.55},
    {t: L + 0.05, file: 'cast.mp3', vol: 0.3},
    {t: L + 0.25, file: 'plop.mp3', vol: 0.3},
  ]),
  {t: BIG.bite, file: 'reel.mp3', vol: 0.8},
  {t: BIG.leap, file: 'splash.mp3', vol: 0.9},
  {t: 4.8, file: 'plop.mp3', vol: 0.15}, {t: 8.0, file: 'plop.mp3', vol: 0.15},
];
