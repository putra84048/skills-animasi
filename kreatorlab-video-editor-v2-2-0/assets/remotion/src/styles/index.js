// v4 style packs: each pack file exports OVERLAYS / CAPTIONS / LAYERS / FOOTAGE and is merged here.
// reels.jsx = the shared Reels kit used by CLEAN, SPOTLIGHT, BOLD, CALM and PODCAST. typeset.jsx = TYPESET.
// v4.2 zoom styles: zoomfx.jsx (TextZoom, shared) + marker.jsx (MARKER), graphite.jsx (GRAPHITE), interface.jsx (INTERFACE),
// press.jsx (PRESS).
import * as reels from './reels.jsx';
import * as typeset from './typeset.jsx';
import * as zoomfx from './zoomfx.jsx';
import * as marker from './marker.jsx';
import * as graphite from './graphite.jsx';
import * as iface from './interface.jsx';
import * as press from './press.jsx';

const PACKS = [reels, typeset, zoomfx, marker, graphite, iface, press];
export const STYLE_OVERLAYS = Object.assign({}, ...PACKS.map((p) => p.OVERLAYS || {}));
export const STYLE_CAPTIONS = Object.assign({}, ...PACKS.map((p) => p.CAPTIONS || {}));
export const STYLE_LAYERS = Object.assign({}, ...PACKS.map((p) => p.LAYERS || {}));
export const STYLE_FOOTAGE = Object.assign({}, ...PACKS.map((p) => p.FOOTAGE || {}));
