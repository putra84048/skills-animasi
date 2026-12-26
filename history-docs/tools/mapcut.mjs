#!/usr/bin/env node
// Map cutter: a `map` block (places + route in lon/lat) -> a ready-to-draw chart in pixels.
// Region = bounding box of the places and the route, padded, with a minimum width so a single island still
// shows its neighbours. Orthographic projection centred on the region. Land comes from maps/land.json
// (Natural Earth 1:10m, public domain), clipped to the frame and simplified so each map stays small.
//
//   import {cutMap} from './mapcut.mjs';
//   const chart = cutMap(block, {W: 960, H: 640});   // -> {W, H, land, grid, route, places, center, kmPerPx}
//
// Named areas (countries or a year's borders) come from maps/countries.json (Natural Earth admin-0, public domain) or
// from a year file made by `import`; each area in frame is its own shape (chart.areas). Action icons (arrows, tanks,
// planes ...) get their points in chart pixels (chart.actions).
//
// CLI:
//   node tools/mapcut.mjs preview projects/<slug>            maps in doc.json -> projects/<slug>/out/maps/
//   node tools/mapcut.mjs preview <blocks.json> [outDir]     a {beatId: block} file -> outDir
//   node tools/mapcut.mjs chart <block.json> <out.json>      one block -> its chart as JSON (MapTest uses this)
//   node tools/mapcut.mjs import <file.geojson> --year 1914 [--name-field NAME] [--project projects/<slug>] [--out file]
//        a GeoJSON FeatureCollection of one year's borders -> projects/<slug>/maps/world_1914.json (`"borders": 1914`)
//   node tools/mapcut.mjs countries <folder>                 Natural Earth ne_10m_admin_0_countries .shp/.dbf -> maps/countries.json
import {readFileSync, writeFileSync, mkdirSync, existsSync, statSync} from 'node:fs';
import {join, dirname, basename, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const R = Math.PI / 180, EARTH_KM = 6371;
const PAD = 0.25;              // share of the region's span added on each side
const MIN_KM = 420;            // narrowest map width, unless the block sets `span` (km)
const MAX_DEG = 75;            // widest map (degrees of arc across)
const MARGIN = 40;             // px drawn beyond the frame so coast strokes and water lines never end inside it
const MAX_BYTES = 60000;       // land path budget per map
// label type sizes (px in the chart's own units); MapSheet draws with the same numbers
export const LABEL = {
  place: {size: 28, weight: 700, track: 2},
  tag: {size: 28, weight: 800, track: 1.5, padX: 16, padY: 7},
  sea: {size: 44, weight: 700, track: 9},
};

// ---- land (decoded once per process)
let LAND = null;
function land() {
  if (LAND) return LAND;
  const j = JSON.parse(readFileSync(join(HERE, '..', 'maps', 'land.json'), 'utf8'));
  const u = j.unit || 0.01;
  LAND = j.rings.map((d) => {
    const n = d.length / 2, a = new Float64Array(d.length);
    let x = 0, y = 0;
    for (let i = 0; i < n; i++) { x += d[2 * i]; y += d[2 * i + 1]; a[2 * i] = x * u; a[2 * i + 1] = y * u; }
    return a;
  });
  return LAND;
}

// ---- orthographic projection on the unit sphere, centred on (lon0, lat0)
function ortho(lon0, lat0) {
  const s0 = Math.sin(lat0 * R), c0 = Math.cos(lat0 * R);
  const fwd = (lon, lat) => {
    const l = (lon - lon0) * R, p = lat * R, cp = Math.cos(p), sp = Math.sin(p), cl = Math.cos(l);
    const x = cp * Math.sin(l), y = c0 * sp - s0 * cp * cl, vis = s0 * sp + c0 * cp * cl;
    return [x, y, vis];
  };
  const inv = (x, y) => {
    const rho = Math.hypot(x, y);
    if (rho > 1) return null;
    if (rho < 1e-12) return [lon0, lat0];
    const c = Math.asin(rho), sc = Math.sin(c), cc = Math.cos(c);
    const lat = Math.asin(cc * s0 + (y * sc * c0) / rho);
    const lon = lon0 + Math.atan2(x * sc, rho * cc * c0 - y * sc * s0) / R;
    return [((lon + 540) % 360) - 180, lat / R];
  };
  return {fwd, inv};
}

// centre longitude of a set of longitudes: the middle of the shortest arc that holds them all (antimeridian-safe)
function lonCentre(lons) {
  const s = [...new Set(lons.map((l) => ((l % 360) + 540) % 360 - 180))].sort((a, b) => a - b);
  if (s.length === 1) return s[0];
  let gap = -1, gi = 0;
  for (let i = 0; i < s.length; i++) {
    const g = i === s.length - 1 ? s[0] + 360 - s[i] : s[i + 1] - s[i];
    if (g > gap) { gap = g; gi = i; }
  }
  const start = s[(gi + 1) % s.length], end = s[gi];
  const span = ((end - start) + 360) % 360;
  return ((start + span / 2 + 540) % 360) - 180;
}

// ---- geometry helpers in px
function clipRing(pts, x0, y0, x1, y1) {          // Sutherland–Hodgman against a rectangle
  const edges = [
    (p) => p[0] >= x0, (p) => p[0] <= x1, (p) => p[1] >= y0, (p) => p[1] <= y1,
  ];
  const cut = [
    (a, b) => [x0, a[1] + (b[1] - a[1]) * (x0 - a[0]) / (b[0] - a[0])],
    (a, b) => [x1, a[1] + (b[1] - a[1]) * (x1 - a[0]) / (b[0] - a[0])],
    (a, b) => [a[0] + (b[0] - a[0]) * (y0 - a[1]) / (b[1] - a[1]), y0],
    (a, b) => [a[0] + (b[0] - a[0]) * (y1 - a[1]) / (b[1] - a[1]), y1],
  ];
  let out = pts;
  for (let e = 0; e < 4 && out.length; e++) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[(i + inp.length - 1) % inp.length], b = inp[i];
      const ain = edges[e](a), bin = edges[e](b);
      if (bin) { if (!ain) out.push(cut[e](a, b)); out.push(b); }
      else if (ain) out.push(cut[e](a, b));
    }
  }
  return out;
}
const area = (p) => { let s = 0; for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] - p[i][0]) * (p[j][1] + p[i][1]); return s / 2; };
function dp(pts, tol, closed) {                     // Douglas–Peucker in px
  const n = pts.length;
  if (n < 4) return pts;
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  if (closed) {                                     // split a ring at its farthest point from the start
    let far = 0, fi = 0;
    for (let i = 1; i < n; i++) { const d = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2; if (d > far) { far = d; fi = i; } }
    keep[fi] = 1;
  }
  const stack = [];
  const marks = []; for (let i = 0; i < n; i++) if (keep[i]) marks.push(i);
  for (let k = 0; k + 1 < marks.length; k++) stack.push([marks[k], marks[k + 1]]);
  while (stack.length) {
    const [a, z] = stack.pop();
    const [ax, ay] = pts[a], [zx, zy] = pts[z], dx = zx - ax, dy = zy - ay, L2 = dx * dx + dy * dy;
    let best = -1, bi = -1;
    for (let i = a + 1; i < z; i++) {
      const px = pts[i][0] - ax, py = pts[i][1] - ay;
      const u = L2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / L2)) : 0;
      const d = (px - u * dx) ** 2 + (py - u * dy) ** 2;
      if (d > best) { best = d; bi = i; }
    }
    if (best > tol * tol) { keep[bi] = 1; stack.push([a, bi], [bi, z]); }
  }
  return pts.filter((_, i) => keep[i]);
}
// path data with relative moves in tenths of a pixel (compact)
function pathD(polys, closed) {
  let d = '';
  const f = (v) => { const s = (v / 10).toFixed(1); return s.endsWith('.0') ? s.slice(0, -2) : s; };
  for (const p of polys) {
    let px = Math.round(p[0][0] * 10), py = Math.round(p[0][1] * 10);
    let seg = `M${f(px)} ${f(py)}`, n = 1;
    for (let i = 1; i < p.length; i++) {
      const x = Math.round(p[i][0] * 10), y = Math.round(p[i][1] * 10);
      if (x === px && y === py) continue;
      const dx = x - px, dy = y - py;
      seg += (n === 1 ? 'l' : (dx < 0 ? '' : ' ')) + f(dx) + (dy < 0 ? '' : ' ') + f(dy);
      px = x; py = y; n++;
    }
    if (n > 1) d += seg + (closed ? 'z' : '');
  }
  return d;
}
// even-odd point-in-land test over the drawn polygons
function landAt(polys, x, y) {
  let inside = false;
  for (const p of polys) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
  }
  return inside;
}
const niceStep = (deg) => [0.25, 0.5, 1, 2, 5, 10, 15, 20, 30, 45].find((s) => deg / s <= 5.5) || 45;

// great-circle points between two lon/lat pairs
function slerp(a, b, n) {
  const v = ([lon, lat]) => [Math.cos(lat * R) * Math.cos(lon * R), Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R)];
  const A = v(a), B = v(b), dot = Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])), w = Math.acos(dot);
  const out = [];
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    const k1 = w < 1e-9 ? 1 - t : Math.sin((1 - t) * w) / Math.sin(w), k2 = w < 1e-9 ? t : Math.sin(t * w) / Math.sin(w);
    const x = k1 * A[0] + k2 * B[0], y = k1 * A[1] + k2 * B[1], z = k1 * A[2] + k2 * B[2];
    out.push([Math.atan2(y, x) / R, Math.atan2(z, Math.hypot(x, y)) / R]);
  }
  return out;
}

// ---- named areas (countries, or one year's borders)
// File format (countries.json and world_<year>.json): {source, year?, unit, areas: [{name, iso?, alt?, rings: [[x0, y0, dx, dy, ...]]}]}
// with lon/lat in `unit` degrees, the first point absolute and the rest as steps (like land.json).
export const SIDES = {aggressor: [168, 44, 40], defender: [58, 108, 168], ally: [64, 138, 84], neutral: [196, 160, 70]};
export const ACTION_KINDS = ['arrow', 'tank', 'plane', 'burst', 'ship', 'missile', 'fire', 'troops'];
const AREA_BYTES = 140000;     // all area paths of one map together
const AREA_FILES = new Map();
export function loadAreas(file) {
  if (AREA_FILES.has(file)) return AREA_FILES.get(file);
  const j = JSON.parse(readFileSync(file, 'utf8'));
  const u = j.unit || 0.01;
  const areas = (j.areas || []).map((a) => ({name: a.name, iso: a.iso || '', alt: a.alt || [], rings: a.rings.map((d) => {
    const n = d.length / 2, r = new Float64Array(d.length);
    let x = 0, y = 0;
    for (let i = 0; i < n; i++) { x += d[2 * i]; y += d[2 * i + 1]; r[2 * i] = x * u; r[2 * i + 1] = y * u; }
    return r;
  })}));
  const out = {file, source: j.source || basename(file), year: j.year ?? null, areas};
  AREA_FILES.set(file, out);
  return out;
}
// which file a block's areas come from: `borders` = a year (projects/<slug>/maps/world_<year>.json), a path, or
// true / absent (modern countries)
export function bordersFile(block, opts = {}) {
  const v = block.borders;
  const modern = join(HERE, '..', 'maps', 'countries.json');
  if (v == null || v === true || v === 'modern') return modern;
  const projects = [opts.project, ...process.argv.slice(2).filter((a) => { try { return existsSync(join(resolve(a), 'doc.json')); } catch { return false; } })].filter(Boolean).map((d) => resolve(d));
  if (typeof v === 'number' || /^-?\d{1,4}$/.test(String(v))) {
    const name = `world_${v}.json`;
    const dirs = [...projects.map((d) => join(d, 'maps')), join(HERE, '..', 'maps')];
    for (const d of dirs) if (existsSync(join(d, name))) return join(d, name);
    throw new Error(`"borders": ${v} needs ${name}. Make it with: node tools/mapcut.mjs import <borders.geojson> --year ${v} --project projects/<slug>`);
  }
  const cands = [...projects.map((d) => join(d, String(v))), resolve(String(v)), join(HERE, '..', String(v))];
  for (const f of cands) if (existsSync(f)) return f;
  throw new Error(`"borders": "${v}" is not a file (looked in ${cands.join(', ')})`);
}
const lc = (s) => String(s ?? '').trim().toLowerCase();
function editDist(a, b) {
  const d = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const tmp = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = tmp; }
  }
  return d[b.length];
}
export function findArea(src, name) {
  const n = lc(name);
  return src.areas.find((a) => lc(a.name) === n) || src.areas.find((a) => lc(a.iso) === n || a.alt.some((x) => lc(x) === n)) || null;
}
export function nearNames(src, name, k = 5) {
  const n = lc(name);
  return src.areas.map((a) => {
    const names = [a.name, ...a.alt];
    const d = Math.min(...names.map((x) => { const l = lc(x); return l.includes(n) || n.includes(l) ? 0.5 : editDist(n, l); }));
    return [d, a.name];
  }).sort((a, b) => a[0] - b[0]).slice(0, k).map((x) => x[1]);
}
const needArea = (src, name, what) => {
  const a = findArea(src, name);
  if (!a) throw new Error(`${what}: no area "${name}" in ${src.source}. Near: ${nearNames(src, name).join(', ')}`);
  return a;
};

// project one lon/lat ring (flat array) to px; also: does it come near the frame, and how it winds round the centre
function projectRing(r, toPx, W, H) {
  const n = r.length / 2, pts = new Array(n);
  let near = false, wind = 0, prev = null, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    const p = toPx(r[2 * i], r[2 * i + 1]);
    pts[i] = p;
    if (!near && p[0] > -W && p[0] < 2 * W && p[1] > -H && p[1] < 2 * H) near = true;
    if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    const th = Math.atan2(p[1] - H / 2, p[0] - W / 2);
    if (prev !== null) { let d = th - prev; if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI; wind += d; }
    prev = th;
  }
  return {pts, near, wind, box: [x0, y0, x1, y1]};
}
// centre of a polygon's area (px)
function centroid(p) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const f = p[j][0] * p[i][1] - p[i][0] * p[j][1]; a += f; cx += (p[j][0] + p[i][0]) * f; cy += (p[j][1] + p[i][1]) * f; }
  return a ? [cx / (3 * a), cy / (3 * a)] : p[0];
}

export function cutMap(block, {W = 960, H = 640, project = null} = {}) {
  const places = (block.places || []).filter((p) => Number.isFinite(p.lon) && Number.isFinite(p.lat));
  const routeLL = ((block.route && block.route.points) || []).filter((p) => Array.isArray(p) && p.length >= 2);
  const isLL = (v) => Array.isArray(v) && v.length >= 2 && Number.isFinite(+v[0]) && Number.isFinite(+v[1]);
  const actionLL = (block.actions || []).flatMap((a) => [a.from, a.to, a.on].filter(isLL).map((v) => [+v[0], +v[1]]));
  const all = [...places.map((p) => [p.lon, p.lat]), ...routeLL, ...actionLL];
  if (!all.length) throw new Error(`map "${block.title || ''}" has no places or route points`);

  // 1. centre and scale
  const lon0 = lonCentre(all.map((p) => p[0]));
  const lats = all.map((p) => p[1]);
  const lat0 = (Math.min(...lats) + Math.max(...lats)) / 2;
  let P = ortho(lon0, lat0);
  // re-centre on the projected box (the lon/lat midpoint is off at high latitudes)
  const pp = all.map(([lo, la]) => P.fwd(lo, la));
  const mx = (Math.min(...pp.map((q) => q[0])) + Math.max(...pp.map((q) => q[0]))) / 2;
  const my = (Math.min(...pp.map((q) => q[1])) + Math.max(...pp.map((q) => q[1]))) / 2;
  const c = P.inv(mx, my) || [lon0, lat0];
  P = ortho(c[0], c[1]);
  const q = all.map(([lo, la]) => P.fwd(lo, la));
  const sx = Math.max(...q.map((v) => v[0])) - Math.min(...q.map((v) => v[0]));
  const sy = Math.max(...q.map((v) => v[1])) - Math.min(...q.map((v) => v[1]));
  const minW = (block.span || MIN_KM) / EARTH_KM;
  let spanX = Math.max(sx, sy * W / H) * (1 + 2 * PAD);
  spanX = Math.min(Math.max(spanX, minW), Math.sin(MAX_DEG * R / 2) * 2);
  const k = W / spanX;                                // px per unit-sphere radius
  const toPx = (lon, lat) => {
    const [x, y, vis] = P.fwd(lon, lat);
    if (vis < 0) { const r = Math.hypot(x, y) || 1; return [W / 2 + (x / r) * 50 * W, H / 2 - (y / r) * 50 * W]; }  // far side: push well outside
    return [W / 2 + x * k, H / 2 - y * k];
  };

  // 2. land: project, clip to the frame (+ margin), simplify to the byte budget
  const bx0 = -MARGIN, by0 = -MARGIN, bx1 = W + MARGIN, by1 = H + MARGIN;
  const clipped = [];
  let flips = 0;
  for (const r of land()) {
    const {pts, near: anyNear, wind} = projectRing(r, toPx, W, H);
    if (!anyNear) continue;
    // a ring that circles the frame with this turn holds the far side of the globe (e.g. Afro-Eurasia seen from
    // the Weddell Sea): pushed outward it would wrap the frame, so one frame-sized rectangle cancels it (even-odd fill)
    if (Math.round(wind / (2 * Math.PI)) === -1) flips++;
    const cp = clipRing(pts, bx0, by0, bx1, by1);
    if (cp.length >= 3 && Math.abs(area(cp)) >= 1.5) clipped.push(cp);
  }
  const frameRing = [[bx0, by0], [bx1, by0], [bx1, by1], [bx0, by1]];
  let landD = '', tol = 0.45, landPolys = [];
  for (let tries = 0; tries < 8; tries++) {
    const polys = clipped.map((p) => dp(p, tol, true)).filter((p) => p.length >= 3 && Math.abs(area(p)) >= tol * 3);
    for (let i = 0; i < flips % 2; i++) polys.push(frameRing);
    landD = pathD(polys, true);
    landPolys = polys;
    if (landD.length <= MAX_BYTES) break;
    tol *= 1.6;
  }

  // 3. graticule over the visible lon/lat range
  let la0 = 90, la1 = -90, lo0 = 360, lo1 = -360;
  for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) {
    const ll = P.inv(((i / 16) * W - W / 2) / k, (H / 2 - (j / 16) * H) / k);
    if (!ll) continue;
    const dl = ((ll[0] - c[0] + 540) % 360) - 180;
    la0 = Math.min(la0, ll[1]); la1 = Math.max(la1, ll[1]); lo0 = Math.min(lo0, dl); lo1 = Math.max(lo1, dl);
  }
  for (const pole of [90, -90]) {
    const [x, y, vis] = P.fwd(0, pole), px = W / 2 + x * k, py = H / 2 - y * k;
    if (vis >= 0 && px >= 0 && px <= W && py >= 0 && py <= H) { lo0 = -180; lo1 = 180; if (pole > 0) la1 = 90; else la0 = -90; }
  }
  const latStep = niceStep(la1 - la0);
  const lonStep = niceStep(Math.min(360, (lo1 - lo0) * Math.max(0.25, Math.cos(c[1] * R))) / Math.max(0.25, Math.cos(c[1] * R)));
  const inFrame = (p) => p[0] >= bx0 && p[0] <= bx1 && p[1] >= by0 && p[1] <= by1;
  const lines = [];
  const addLine = (pts) => { let cur = []; for (const p of pts) { if (inFrame(p)) cur.push(p); else { if (cur.length > 1) lines.push(cur); cur = []; } } if (cur.length > 1) lines.push(cur); };
  const sLat = Math.max(latStep / 24, (la1 - la0) / 400), sLon = Math.max(lonStep / 24, (lo1 - lo0) / 400);
  for (let la = Math.ceil(la0 / latStep) * latStep; la <= la1; la += latStep) {
    if (Math.abs(la) >= 89.9) continue;
    const pts = []; for (let lo = lo0 - sLon; lo <= lo1 + sLon; lo += sLon) pts.push(toPx(c[0] + lo, la)); addLine(pts);
  }
  for (let lo = Math.ceil((c[0] + lo0) / lonStep) * lonStep; lo <= c[0] + lo1; lo += lonStep) {
    const pts = []; for (let la = Math.max(-89.9, la0 - sLat); la <= Math.min(89.9, la1 + sLat); la += sLat) pts.push(toPx(lo, la)); addLine(pts);
  }
  const grid = pathD(lines.map((l) => dp(l, 0.4, false)), false);

  // 4. route (great-circle segments) and places
  const r1 = (v) => Math.round(v * 10) / 10;
  let route = [];
  if (routeLL.length) {
    const dense = [routeLL[0]];
    for (let i = 1; i < routeLL.length; i++) {
      const a = routeLL[i - 1], b = routeLL[i];
      const arc = Math.hypot((b[0] - a[0]) * Math.cos(((a[1] + b[1]) / 2) * R), b[1] - a[1]);
      dense.push(...slerp(a, b, Math.max(1, Math.ceil(arc / 0.5))));
    }
    route = dp(dense.map(([lo, la]) => toPx(lo, la)), 0.3, false).map(([x, y]) => [r1(x), r1(y)]);
  }
  // labels: try spots around each marker, keep the one that stays in the frame and clear of the route,
  // the other markers and the labels already placed
  const routeSamples = [];
  for (let i = 1; i < route.length; i++) {
    const [ax, ay] = route[i - 1], [bx, by] = route[i], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 6));
    for (let s = 0; s <= n; s++) routeSamples.push([ax + (bx - ax) * s / n, ay + (by - ay) * s / n]);
  }
  const taken = [];
  const pre = (block.places || []).map((p) => {
    if (!Number.isFinite(p.lon) || !Number.isFinite(p.lat)) return null;
    const [x, y] = toPx(p.lon, p.lat);
    return {p, x, y, kind: p.kind || (p.tag ? 'tag' : 'place')};
  });
  pre.forEach((q) => { if (q && q.kind !== 'sea') taken.push({x: q.x - 22, y: q.y - 22, w: 44, h: 44, marker: true}); });
  const overlap = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const outPlaces = pre.map((q, i) => {
    const p = (block.places || [])[i];
    if (!q) return {name: p.name, x: null, y: null};
    const {x, y, kind} = q;
    const N = String(p.name).length;
    if (kind === 'sea') {
      // sea names: search around the given point for open water clear of the route; shrink a little if needed
      let best = null;
      for (const size of [LABEL.sea.size, LABEL.sea.size * 0.86, LABEL.sea.size * 0.72]) {
        const w = N * (size * 0.5 + LABEL.sea.track * size / LABEL.sea.size), h = size;
        for (let dy = -150; dy <= 150; dy += 30) for (let dx = -200; dx <= 200; dx += 40) {
          const cx = x + dx, cy = y + dy, box = {x: cx - w / 2, y: cy - h * 0.8, w, h};
          let wet = 0, dry = 0;
          for (let a = 0; a <= 8; a++) for (let b2 = 0; b2 <= 2; b2++) (landAt(landPolys, box.x + (w * a) / 8, box.y + (h * b2) / 2) ? dry++ : wet++);
          const hits = routeSamples.filter(([sx, sy]) => sx > box.x - 10 && sx < box.x + w + 10 && sy > box.y - 10 && sy < box.y + h + 10).length;
          const outside = w * h - overlap(box, {x: 12, y: 12, w: W - 24, h: H - 24});
          const clash = taken.reduce((s2, t) => s2 + overlap(box, {x: t.x - 10, y: t.y - 10, w: t.w + 20, h: t.h + 20}), 0);
          const score = dry * 300 + hits * 400 + outside * 4 + clash * 3 + Math.hypot(dx, dy) * 1.5 + (LABEL.sea.size - size) * 12;
          if (!best || score < best.score) best = {score, box, cx, cy, size};
        }
      }
      taken.push(best.box);
      const bb = best.box;
      return {name: p.name, x: r1(x), y: r1(y), kind, label: {x: r1(best.cx), y: r1(best.cy), anchor: 'middle', size: r1(best.size), track: r1(LABEL.sea.track * best.size / LABEL.sea.size), box: [r1(bb.x), r1(bb.y), r1(bb.w), r1(bb.h)]}};
    }
    const L = kind === 'tag' ? LABEL.tag : LABEL.place;
    const w = N * (L.size * 0.5 + L.track) + (kind === 'tag' ? 2 * L.padX : 0), h = kind === 'tag' ? L.size + 2 * L.padY : L.size;
    const g = kind === 'tag' ? 34 : 22;
    const spots = [
      ['r', x + g, y - h / 2], ['l', x - g - w, y - h / 2],
      ['ru', x + g * 0.7, y - g * 0.7 - h], ['lu', x - g * 0.7 - w, y - g * 0.7 - h],
      ['rd', x + g * 0.7, y + g * 0.7], ['ld', x - g * 0.7 - w, y + g * 0.7],
      ['u', x - w / 2, y - g - h], ['d', x - w / 2, y + g],
    ];
    if (p.side) spots.sort((a, b) => (b[0] === p.side) - (a[0] === p.side));
    let best = null;
    spots.forEach(([side, bx, by], si) => {
      const box = {x: bx, y: by, w, h};
      const outside = w * h - overlap(box, {x: 8, y: 8, w: W - 16, h: H - 16});
      const hits = routeSamples.filter(([sx, sy]) => sx > bx - 4 && sx < bx + w + 4 && sy > by - 4 && sy < by + h + 4).length;
      const clash = taken.reduce((s, t) => s + overlap(box, t), 0);
      const score = outside * 4 + hits * 400 + clash * 3 + si * 30 + (p.side && side !== p.side ? 5000 : 0);
      if (!best || score < best.score) best = {score, side, box};
    });
    taken.push(best.box);
    const b = best.box;
    const label = kind === 'tag'
      ? {x: r1(b.x + w / 2), y: r1(b.y + h / 2 + L.size * 0.36), anchor: 'middle', size: L.size, track: L.track, box: [r1(b.x), r1(b.y), r1(w), r1(h)]}
      : {x: r1(best.side.startsWith('l') ? b.x + w : best.side === 'u' || best.side === 'd' ? b.x + w / 2 : b.x), y: r1(b.y + h * 0.8),
          anchor: best.side.startsWith('l') ? 'end' : best.side === 'u' || best.side === 'd' ? 'middle' : 'start', size: L.size, track: L.track, box: [r1(b.x), r1(b.y), r1(w), r1(h)]};
    return {name: p.name, x: r1(x), y: r1(y), kind, side: best.side, label};
  });
  const kmPerPx = EARTH_KM / k;
  const title = `map "${block.title || ''}"`;

  // 5. named areas: one shape per name, rings far outside the frame dropped (more than 5 degrees beyond it)
  let areas = [], areaSource = null, src = null;
  const wantAreas = (block.borders != null && block.borders !== false) || block.sides || block.focus || block.subject;
  const areaPolys = new Map();     // area -> visible polygons (px), for the action points that name an area
  if (wantAreas) {
    src = loadAreas(bordersFile(block, {project}));
    areaSource = src.source + (src.year != null ? ` (${src.year})` : '');
    const sideOf = new Map(), focusOf = new Map(), subj = new Set();
    for (const [name, side] of Object.entries(block.sides || {})) {
      if (!SIDES[lc(side)]) throw new Error(`${title}: side "${side}" for "${name}" is not one of ${Object.keys(SIDES).join(', ')}`);
      sideOf.set(needArea(src, name, `${title} sides`), lc(side));
    }
    (block.focus || []).forEach((f, i) => {
      const a = needArea(src, f.name, `${title} focus`);
      if (f.side && !SIDES[lc(f.side)]) throw new Error(`${title}: focus side "${f.side}" is not one of ${Object.keys(SIDES).join(', ')}`);
      focusOf.set(a, i);
      if (f.side && !sideOf.has(a)) sideOf.set(a, lc(f.side));
    });
    const subjects = block.subject ? [].concat(block.subject) : (block.focus || []).map((f) => f.name);
    subjects.forEach((n) => subj.add(needArea(src, n, `${title} subject`)));
    const dropPx = (5 * 111.2) / kmPerPx;
    const raw = [];
    for (const a of src.areas) {
      const polys = [];
      let flipsA = 0;
      for (const r of a.rings) {
        const {pts, near, wind, box} = projectRing(r, toPx, W, H);
        if (!near || box[2] < -dropPx || box[0] > W + dropPx || box[3] < -dropPx || box[1] > H + dropPx) continue;
        if (Math.round(wind / (2 * Math.PI)) === -1) flipsA++;
        const cp = clipRing(pts, bx0, by0, bx1, by1);
        if (cp.length >= 3 && Math.abs(area(cp)) >= 1.5) polys.push(cp);
      }
      if (flipsA % 2) polys.push(frameRing);
      if (polys.length) { raw.push({a, polys}); areaPolys.set(a, polys); }
    }
    let at = 0.45;
    for (let tries = 0; tries < 8; tries++) {
      areas = raw.map(({a, polys}) => {
        const ps = polys.map((p) => (p === frameRing ? p : dp(p, at, true))).filter((p) => p.length >= 3 && Math.abs(area(p)) >= at * 3);
        const o = {name: a.name, d: pathD(ps, true)};
        if (sideOf.has(a)) o.side = sideOf.get(a);
        if (subj.has(a)) o.subject = true;
        if (focusOf.has(a)) {   // the focused area's box in map px (the camera pushes to it: resolve.js, map events)
          o.focus = focusOf.get(a);
          const xs = polys.filter((p) => p !== frameRing).flat(), X = xs.map((q) => q[0]), Y = xs.map((q) => q[1]);
          if (X.length) { const x0 = Math.max(0, Math.min(...X)), y0 = Math.max(0, Math.min(...Y)), x1 = Math.min(W, Math.max(...X)), y1 = Math.min(H, Math.max(...Y)); o.box = [r1(x0), r1(y0), r1(x1 - x0), r1(y1 - y0)]; }
        }
        return o;
      }).filter((o) => o.d);
      if (areas.reduce((s, o) => s + o.d.length, 0) <= AREA_BYTES) break;
      at *= 1.6;
    }
  }

  // 6. action icons and people: their points in px (a place name, an area name or [lon, lat])
  const placeByName = new Map(outPlaces.filter((p) => p.x != null).map((p) => [lc(p.name), p]));
  const pointOf = (v, what) => {
    if (isLL(v)) { const [x, y] = toPx(+v[0], +v[1]); return [r1(x), r1(y)]; }
    if (typeof v === 'string') {
      const p = placeByName.get(lc(v));
      if (p) return [p.x, p.y];
      const s2 = src || loadAreas(bordersFile(block, {project}));
      const a = findArea(s2, v);
      if (a) {
        let polys = areaPolys.get(a);
        if (!polys) { polys = a.rings.map((r) => clipRing(projectRing(r, toPx, W, H).pts, 0, 0, W, H)).filter((p) => p.length >= 3); }
        const vis = polys.map((p) => clipRing(p, 0, 0, W, H)).filter((p) => p.length >= 3).sort((p, q) => Math.abs(area(q)) - Math.abs(area(p)));
        if (vis.length) { const [x, y] = centroid(vis[0]); return [r1(x), r1(y)]; }
        throw new Error(`${title} ${what}: "${v}" is not in the frame`);
      }
      throw new Error(`${title} ${what}: "${v}" is not a place on this map (places: ${[...placeByName.values()].map((p) => p.name).join(', ') || 'none'}) or an area`);
    }
    throw new Error(`${title} ${what}: give a place name or [lon, lat]`);
  };
  const TRAVEL = ['arrow', 'tank', 'plane', 'missile', 'troops'];
  const actions = (block.actions || []).map((a, i) => {
    const what = `action ${i + 1} (${a.kind})`;
    if (!ACTION_KINDS.includes(a.kind)) throw new Error(`${title} action ${i + 1}: kind "${a.kind}" is not one of ${ACTION_KINDS.join(', ')}`);
    if (TRAVEL.includes(a.kind) && (a.from == null || a.to == null)) throw new Error(`${title} ${what}: needs "from" and "to"`);
    if (a.kind === 'ship' && a.from == null) throw new Error(`${title} ${what}: needs "from" (and "to" to sail)`);
    const one = a.on ?? (a.kind === 'burst' || a.kind === 'fire' ? (a.to ?? a.from) : null);
    if ((a.kind === 'burst' || a.kind === 'fire') && one == null && a.after == null) throw new Error(`${title} ${what}: needs "on" (a place or [lon, lat]) or "after"`);
    if (a.after != null && !(Number.isInteger(a.after) && a.after >= 0 && a.after < (block.actions || []).length && a.after !== i)) throw new Error(`${title} ${what}: "after" must be the index of another action (0-based)`);
    const o = {kind: a.kind};
    if (one != null) o.a = pointOf(one, what);
    else {
      if (a.from != null) o.a = pointOf(a.from, what + ' from');
      if (a.to != null) o.b = pointOf(a.to, what + ' to');
    }
    return o;
  });
  // a burst or fire with only `after` sits where that action ends
  actions.forEach((o, i) => { if (!o.a && block.actions[i].after != null) { const p = actions[block.actions[i].after]; o.a = p.b || p.a; } });
  const people = (block.people || []).map((p, i) => {
    if (!p.img || p.place == null) throw new Error(`${title} people ${i + 1}: needs "img" and "place"`);
    return {xy: pointOf(p.place, `people ${i + 1} (${p.title || p.img})`)};
  });

  const out = {W, H, land: landD, grid, route, places: outPlaces, center: {lon: +c[0].toFixed(3), lat: +c[1].toFixed(3)}, kmPerPx: +kmPerPx.toFixed(3)};
  if (wantAreas) { out.areas = areas; out.areaSource = areaSource; }
  if (actions.length) out.actions = actions;
  if (people.length) out.people = people;
  return out;
}

// ---- building area files: topology-kept simplification (a border shared by two areas is simplified once, the
// same way for both, so neighbours never gap or overlap)
function compactAreas(list, unit, tol, minDeg) {
  const q = list.map((a) => ({...a, rings: a.rings.map((r) => {
    const o = [];
    for (const [x, y] of r) { const X = Math.round(x / unit), Y = Math.round(y / unit), l = o[o.length - 1]; if (!l || l[0] !== X || l[1] !== Y) o.push([X, Y]); }
    if (o.length > 1 && o[0][0] === o[o.length - 1][0] && o[0][1] === o[o.length - 1][1]) o.pop();
    return o;
  }).filter((r) => r.length >= 3)}));
  const key = (p) => (p[0] + 40000) * 80000 + (p[1] + 40000);
  const owners = new Map();
  let id = 0;
  for (const a of q) for (const r of a.rings) { r.id = id++; for (const p of r) { const k = key(p), s = owners.get(k); if (s === undefined) owners.set(k, String(r.id)); else if (!s.split(',').includes(String(r.id))) owners.set(k, s + ',' + r.id); } }
  const T = tol / unit, minU = minDeg / unit;
  return q.map((a) => {
    const rings = a.rings.map((r) => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      if (x1 - x0 < minU && y1 - y0 < minU && a.rings.length > 1) return null;
      const n = r.length, sig = r.map((p) => owners.get(key(p)));
      const fixed = r.map((_, i) => sig[i] !== sig[(i + n - 1) % n] || sig[i] !== sig[(i + 1) % n]);
      const f0 = fixed.indexOf(true);
      let out;
      if (f0 < 0) {   // an island, or a ring shared whole (an enclave and its hole): start at its lowest key so both match
        let m = 0; for (let i = 1; i < n; i++) if (key(r[i]) < key(r[m])) m = i;
        out = dp([...r.slice(m), ...r.slice(0, m)], T, true);
      }
      else {
        const rr = [...r.slice(f0), ...r.slice(0, f0)], ff = [...fixed.slice(f0), ...fixed.slice(0, f0)];
        out = [];
        let s = 0;
        for (let i = 1; i <= n; i++) {
          if (i < n && !ff[i]) continue;
          const run = i < n ? rr.slice(s, i + 1) : [...rr.slice(s), rr[0]];
          const kept = dp(run, T, false);
          out.push(...kept.slice(0, -1));
          s = i;
        }
      }
      return out.length >= 3 ? out : null;
    }).filter(Boolean);
    const enc = rings.map((r) => { const d = [r[0][0], r[0][1]]; for (let i = 1; i < r.length; i++) d.push(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]); return d; });
    const o = {name: a.name};
    if (a.iso) o.iso = a.iso;
    if (a.alt && a.alt.length) o.alt = a.alt;
    o.rings = enc;
    return o;
  }).filter((a) => a.rings.length);
}
// shapefile polygons (.shp) and their attribute table (.dbf)
function readShp(file) {
  const b = readFileSync(file), out = [];
  for (let o = 100; o + 8 <= b.length;) {
    const len = b.readInt32BE(o + 4) * 2, c = o + 8, type = b.readInt32LE(c), rings = [];
    if (type === 5 || type === 15 || type === 25) {
      const np = b.readInt32LE(c + 36), n = b.readInt32LE(c + 40), p0 = c + 44 + 4 * np;
      const parts = Array.from({length: np}, (_, i) => b.readInt32LE(c + 44 + 4 * i));
      for (let i = 0; i < np; i++) {
        const r = [];
        for (let j = parts[i]; j < (i + 1 < np ? parts[i + 1] : n); j++) r.push([b.readDoubleLE(p0 + 16 * j), b.readDoubleLE(p0 + 16 * j + 8)]);
        rings.push(r);
      }
    }
    out.push(rings);
    o = c + len;
  }
  return out;
}
function readDbf(file) {
  const b = readFileSync(file), n = b.readUInt32LE(4), hl = b.readUInt16LE(8), rl = b.readUInt16LE(10), fields = [];
  for (let o = 32; b[o] !== 0x0d; o += 32) fields.push({name: b.toString('latin1', o, o + 11).replace(/\0.*$/s, ''), len: b[o + 16]});
  return Array.from({length: n}, (_, i) => {
    let o = hl + i * rl + 1;
    const r = {};
    for (const f of fields) { r[f.name] = b.toString('utf8', o, o + f.len).replace(/\0/g, '').trim(); o += f.len; }
    return r;
  });
}
export function buildCountries(dir, outFile = join(HERE, '..', 'maps', 'countries.json'), {tol = 0.015, unit = 0.01, minDeg = 0.08} = {}) {
  const base = join(dir, 'ne_10m_admin_0_countries');
  const shapes = readShp(base + '.shp'), recs = readDbf(base + '.dbf');
  const iso = (r) => [r.ISO_A3, r.ADM0_A3].find((x) => x && x !== '-99') || '';
  const list = recs.map((r, i) => ({name: r.NAME, iso: iso(r), alt: [...new Set([r.ADMIN, r.NAME_LONG, r.SOVEREIGNT].filter((x) => x && x !== r.NAME))], rings: shapes[i] || []}));
  const areas = compactAreas(list, unit, tol, minDeg);
  writeFileSync(outFile, JSON.stringify({source: 'Natural Earth 1:10m admin-0 countries 5.1.1, public domain (naturalearthdata.com)', unit, areas}));
  return {outFile, n: areas.length, bytes: statSync(outFile).size};
}
// a user's GeoJSON borders for one year -> the same compact format; validated, nothing fetched
export function importBorders(file, {year, nameField = null, outFile, tol = 0.01, unit = 0.01} = {}) {
  let j;
  try { j = JSON.parse(readFileSync(file, 'utf8')); } catch (e) { throw new Error(`${file} is not JSON: ${e.message}`); }
  if (!j || j.type !== 'FeatureCollection' || !Array.isArray(j.features)) throw new Error(`${file} is not a GeoJSON FeatureCollection`);
  if (!j.features.length) throw new Error(`${file} has no features`);
  const fields = nameField ? [nameField] : ['NAME', 'name', 'Name', 'NAME_EN', 'ADMIN', 'admin', 'country', 'COUNTRY', 'ABBREVN'];
  const bad = [], byName = new Map();
  const okRing = (r) => Array.isArray(r) && r.length >= 4 && r.every((p) => Array.isArray(p) && Math.abs(p[0]) <= 180.0001 && Math.abs(p[1]) <= 90.0001 && Number.isFinite(p[0]) && Number.isFinite(p[1]));
  j.features.forEach((f, i) => {
    const props = (f && f.properties) || {};
    const name = fields.map((k) => props[k]).find((v) => v != null && String(v).trim());
    const g = f && f.geometry;
    if (!name) { bad.push(`feature ${i}: no name (looked for ${fields.join(', ')})`); return; }
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) { bad.push(`feature ${i} (${name}): geometry is ${g ? g.type : 'missing'}, needs Polygon or MultiPolygon`); return; }
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
    const rings = polys.flat();
    if (!rings.length || !rings.every(okRing)) { bad.push(`feature ${i} (${name}): coordinates are not [lon, lat] rings`); return; }
    const key = String(name).trim();
    if (!byName.has(key)) byName.set(key, []);
    byName.get(key).push(...rings);
  });
  if (bad.length) throw new Error(`${file}: ${bad.length} feature(s) can't be used:\n  ${bad.slice(0, 20).join('\n  ')}`);
  const areas = compactAreas([...byName].map(([name, rings]) => ({name, rings})), unit, tol, 0);
  mkdirSync(dirname(outFile), {recursive: true});
  writeFileSync(outFile, JSON.stringify({source: basename(file), year: year ?? null, unit, areas}));
  return {outFile, names: areas.map((a) => a.name), bytes: statSync(outFile).size};
}

// ---- preview SVG (static, everything shown; the look's colours)
const C = {sea: '#fbfaf6', land: '#ccd5c0', coast: '#43503f', grid: '#b9c4cf', water: '#8fb0d6', cobalt: '#2546cf', ink: '#17181c', paper: '#f8f7f2'};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function previewSvg(block, m) {
  const font = "'Big Shoulders Display', 'Arial Narrow', Impact, sans-serif";
  const route = m.route.length ? `<path d="M${m.route.map((p) => p.join(' ')).join('L')}" fill="none" stroke="${C.cobalt}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<circle cx="${m.route[m.route.length - 1][0]}" cy="${m.route[m.route.length - 1][1]}" r="7" fill="${C.cobalt}"/>` : '';
  const pl = m.places.filter((p) => p.x != null).map((p) => {
    const name = esc(String(p.name).toUpperCase()), L = p.label;
    if (p.kind === 'sea') return `<text x="${L.x}" y="${L.y}" text-anchor="middle" font-family="${font}" font-size="${L.size}" font-weight="700" fill="${C.water}" letter-spacing="${L.track}">${name}</text>`;
    if (p.kind === 'tag') {
      const [bx, by, bw, bh] = L.box;
      return `<circle cx="${p.x}" cy="${p.y}" r="10" fill="${C.cobalt}"/><circle cx="${p.x}" cy="${p.y}" r="20" fill="none" stroke="${C.cobalt}" stroke-width="3"/>` +
        `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${C.ink}"/><text x="${L.x}" y="${L.y}" text-anchor="middle" font-family="${font}" font-size="${L.size}" font-weight="800" fill="#fff" letter-spacing="${L.track}">${name}</text>`;
    }
    return `<circle cx="${p.x}" cy="${p.y}" r="7" fill="${C.cobalt}"/><circle cx="${p.x}" cy="${p.y}" r="14" fill="none" stroke="${C.cobalt}" stroke-width="2.5"/>` +
      `<text x="${L.x}" y="${L.y}" text-anchor="${L.anchor}" font-family="${font}" font-size="${L.size}" font-weight="700" fill="${C.coast}" letter-spacing="${L.track}" stroke="${C.sea}" stroke-width="5" paint-order="stroke">${name}</text>`;
  }).join('');
  const water = [6, 14, 24].map((w, i) => `<path d="${m.land}" fill="none" fill-rule="evenodd" stroke="${C.water}" stroke-width="${w}" stroke-opacity="${(0.5 - i * 0.12).toFixed(2)}" stroke-linejoin="round"/>`).join('');
  const areas = (m.areas || []).map((a) => {
    const tint = a.side ? `rgb(${SIDES[a.side].join(',')})` : null;
    return `<path d="${a.d}" fill="${a.subject ? '#e4ead9' : C.land}" fill-rule="evenodd"/>` + (tint ? `<path d="${a.d}" fill="${tint}" fill-opacity="0.4" fill-rule="evenodd"/>` : '') +
      `<path d="${a.d}" fill="none" stroke="${C.coast}" stroke-width="2.2" stroke-linejoin="round"/>`;
  }).join('');
  const acts = (m.actions || []).map((a) => (a.b ? `<path d="M${a.a.join(' ')}L${a.b.join(' ')}" stroke="#a93138" stroke-width="5" stroke-dasharray="10 6"/>` : '') +
    `<circle cx="${a.a[0]}" cy="${a.a[1]}" r="9" fill="#a93138"/><text x="${a.a[0] + 12}" y="${a.a[1] - 10}" font-family="${font}" font-size="20" fill="#a93138">${a.kind}</text>`).join('');
  const pad = 22;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${m.W + 2 * pad}" height="${m.H + 2 * pad + 70}" viewBox="0 0 ${m.W + 2 * pad} ${m.H + 2 * pad + 70}">` +
    `<rect width="100%" height="100%" fill="${C.paper}"/><g transform="translate(${pad} ${pad})"><defs><clipPath id="c"><rect width="${m.W}" height="${m.H}"/></clipPath></defs><g clip-path="url(#c)">` +
    `<rect width="${m.W}" height="${m.H}" fill="${C.sea}"/>${water}<path d="${m.grid}" fill="none" stroke="${C.grid}" stroke-width="0.9"/>` +
    `<path d="${m.land}" fill="${C.land}" fill-rule="evenodd" stroke="${C.coast}" stroke-width="1.3" stroke-linejoin="round"/>${areas}${route}${acts}${pl}</g>` +
    `<rect width="${m.W}" height="${m.H}" fill="none" stroke="${C.coast}"/></g>` +
    `<text x="${pad}" y="${m.H + 2 * pad + 34}" font-family="${font}" font-size="30" font-weight="800" fill="${C.ink}" letter-spacing="2">${esc(String(block.title || '').toUpperCase())}</text>` +
    `<text x="${pad}" y="${m.H + 2 * pad + 62}" font-family="Georgia, serif" font-style="italic" font-size="20" fill="#4d4f57">${esc(block.sub || '')} · ${m.kmPerPx} km/px · land ${(m.land.length / 1024).toFixed(1)} KB</text></svg>`;
}

// ---- CLI
const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2), [cmd, src, outArg] = args;
  const flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
  const usage = () => { console.log('usage: node tools/mapcut.mjs preview projects/<slug> | <blocks.json> [outDir]\n       node tools/mapcut.mjs chart <block.json> <out.json>\n       node tools/mapcut.mjs import <file.geojson> --year 1914 [--name-field NAME] [--project projects/<slug>] [--out file]\n       node tools/mapcut.mjs countries <folder with ne_10m_admin_0_countries.shp/.dbf>'); process.exit(1); };
  const fail = (e) => { console.error(e.message); process.exit(2); };
  if (cmd === 'countries' && src) {
    const r = buildCountries(resolve(src));
    console.log(`${r.n} countries -> ${r.outFile} (${(r.bytes / 1048576).toFixed(2)} MB)`);
  } else if (cmd === 'import' && src) {
    const year = flag('--year') != null ? +flag('--year') : null, proj = flag('--project');
    if (year == null && !flag('--out')) { console.error('give --year <year> (or --out <file>)'); process.exit(1); }
    const outFile = flag('--out') ? resolve(flag('--out')) : join(proj ? resolve(proj) : join(HERE, '..'), 'maps', `world_${year}.json`);
    try {
      const r = importBorders(resolve(src), {year, nameField: flag('--name-field'), outFile, tol: flag('--tol') ? +flag('--tol') : 0.01});
      console.log(`${r.names.length} areas -> ${r.outFile} (${(r.bytes / 1024).toFixed(0)} KB)\n${r.names.join(', ')}`);
    } catch (e) { fail(e); }
  } else if (cmd === 'chart' && src && outArg) {
    const {MAP_PX} = await import('../src/engine/layout.js');
    const b = JSON.parse(readFileSync(resolve(src), 'utf8'));
    const [W, H] = MAP_PX[b.size || 'normal'] || MAP_PX.normal;
    try { writeFileSync(resolve(outArg), JSON.stringify(cutMap(b, {W, H}))); } catch (e) { fail(e); }
    console.log(`chart -> ${resolve(outArg)} (${(statSync(resolve(outArg)).size / 1024).toFixed(0)} KB)`);
  } else if (cmd === 'preview' && src) {
    const S = resolve(src);
    let items = [], out, project = null;
    if (existsSync(S) && statSync(S).isDirectory()) {
      project = S;
      const doc = JSON.parse(readFileSync(join(S, 'doc.json'), 'utf8'));
      doc.chapters.forEach((ch) => ch.beats.forEach((bt) => (bt.blocks || []).forEach((b, i) => { if (b.type === 'map') items.push([`${bt.id}.${i + 1}`, b]); })));
      out = outArg ? resolve(outArg) : join(S, 'out', 'maps');
    } else {
      const j = JSON.parse(readFileSync(S, 'utf8'));
      items = Object.entries(j).flatMap(([id, v]) => (Array.isArray(v) ? v : [v]).map((b, i) => [Array.isArray(v) ? `${id}.${i + 1}` : id, b]));
      out = outArg ? resolve(outArg) : join(dirname(S), 'out', 'maps-' + basename(S, '.json'));
    }
    if (!items.length) { console.log('no map blocks found'); process.exit(0); }
    mkdirSync(out, {recursive: true});
    for (const [id, b] of items) {
      const t = Date.now();
      let m;
      try { m = cutMap(b, {project}); } catch (e) { fail(e); }
      const f = join(out, `${id}.svg`);
      writeFileSync(f, previewSvg(b, m));
      console.log(`${id}  ${b.title}  centre ${m.center.lon},${m.center.lat}  ${m.kmPerPx} km/px  land ${(m.land.length / 1024).toFixed(1)} KB  grid ${(m.grid.length / 1024).toFixed(1)} KB  ${Date.now() - t} ms  -> ${f}`);
      if (m.areas) console.log(`   areas (${m.areaSource}): ${m.areas.map((a) => a.name + (a.side ? ` [${a.side}]` : '')).join(', ')}`);
    }
  } else usage();
}
