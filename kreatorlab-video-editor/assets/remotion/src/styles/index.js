// v4 style packs: each pack file exports OVERLAYS / CAPTIONS / LAYERS / FOOTAGE and is merged here.
// reels.jsx = the shared Reels kit used by CLEAN, SPOTLIGHT, BOLD, CALM and PODCAST. typeset.jsx = TYPESET.
// v4.2 zoom styles: zoomfx.jsx (TextZoom, shared) + marker.jsx (MARKER), graphite.jsx (GRAPHITE), interface.jsx (INTERFACE),
// press.jsx (PRESS).
// v2.3 podcast-clip styles: podkit.jsx (captions + colour wash of RENUNG, TINTA, PIJAR, KUPAS, KENANG, SAYUP) and plates.jsx
// (their cutaways: cinematic plates, ink / neon / parchment pages, Wide, Mono, Statement).
// v2.4 theme styles: misi.jsx (MISI: a 16-bit RPG over the talking head, PIKSEL look) and berkas.jsx (BERKAS: a case
// file on a desk, ARSIP look).
import * as reels from './reels.jsx';
import * as typeset from './typeset.jsx';
import * as zoomfx from './zoomfx.jsx';
import * as marker from './marker.jsx';
import * as graphite from './graphite.jsx';
import * as iface from './interface.jsx';
import * as press from './press.jsx';
import * as podkit from './podkit.jsx';
import * as plates from './plates.jsx';
import * as misi from './misi.jsx';
import * as berkas from './berkas.jsx';
import * as surau from './surau.jsx';
import * as gulir from './gulir.jsx';
import * as bidik from './bidik.jsx';
import * as tempel from './tempel.jsx';
import * as liputan from './liputan.jsx';
import * as manis from './manis.jsx';
import * as ubin from './ubin.jsx';
import * as gores from './gores.jsx';

const PACKS = [reels, typeset, zoomfx, marker, graphite, iface, press, podkit, plates, misi, berkas, surau, gulir, bidik, tempel, liputan, manis, ubin, gores];
export const STYLE_OVERLAYS = Object.assign({}, ...PACKS.map((p) => p.OVERLAYS || {}));
export const STYLE_CAPTIONS = Object.assign({}, ...PACKS.map((p) => p.CAPTIONS || {}));
export const STYLE_LAYERS = Object.assign({}, ...PACKS.map((p) => p.LAYERS || {}));
export const STYLE_FOOTAGE = Object.assign({}, ...PACKS.map((p) => p.FOOTAGE || {}));
