#!/usr/bin/env node
// Public-domain pictures, fetched for you. No account and no key: Wikimedia Commons and the Library of Congress
// both have open APIs. Every picture's licence is checked and written to the project's CREDITS.md.
//   node tools/pictures.mjs search "<words>" [--source commons|loc|both] [--n 12]   (default commons)   list candidates with licence + size
//   node tools/pictures.mjs fetch  projects/<name>                                   download what pictures.json lists
//   node tools/pictures.mjs check  projects/<name>                                   what arrived, what's missing, low resolution
// pictures.json: [{"name": "ship_in_ice.jpg", "commons": "File:….jpg"} | {"name": "…", "loc": "https://www.loc.gov/item/…/"}]
import {readFileSync, writeFileSync, existsSync, mkdirSync, statSync} from 'node:fs';
import {join, resolve} from 'node:path';

const UA = {'User-Agent': 'history-docs/0.1 (free documentary skill; one picture at a time)'};
const argv = process.argv.slice(2);
const opt = (f, d) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : d; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const strip = (h) => String(h || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
// Commons metadata carries template leftovers ("date QS:P,+1906…", a name printed twice): keep what a credit line needs
const tidy = (h) => {
  let s = strip(h).replace(/\s*date\s*QS\b:?\S*/gi, '').replace(/\bQS:\S*/g, '').trim();
  const half = s.length / 2;
  if (Number.isInteger(half) && s.slice(0, half) === s.slice(half)) s = s.slice(0, half);
  return s;
};

async function getJson(url, tries = 3) {
  for (let k = 0; k < tries; k++) {
    const r = await fetch(url, {headers: UA});
    if (r.status === 429 || r.status >= 500) { await sleep(2000 * (k + 1)); continue; }
    if (!r.ok) throw new Error(`${r.status} for ${url}`);
    return r.json();
  }
  throw new Error(`gave up after ${tries} tries: ${url}`);
}

// ---------- Wikimedia Commons ----------
const COMMONS = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|extmetadata|mime&iiurlwidth=2000';
const commonsInfo = (page) => {
  const ii = page.imageinfo?.[0];
  if (!ii) return null;
  const m = ii.extmetadata || {};
  const lic = strip(m.LicenseShortName?.value) || strip(m.UsageTerms?.value) || 'unknown';
  const free = m.Copyrighted?.value === 'False' || /public domain|^pd\b|cc0|no restrictions/i.test(lic);
  return {source: 'Wikimedia Commons', id: page.title, page: ii.descriptionurl, url: ii.thumburl || ii.url, w: ii.thumbwidth || ii.width, h: ii.thumbheight || ii.height,
    origW: ii.width, origH: ii.height, licence: lic, free, author: tidy(m.Artist?.value).slice(0, 120), date: tidy(m.DateTimeOriginal?.value).slice(0, 40),
    title: strip(m.ObjectName?.value || page.title.replace(/^File:/, '')).slice(0, 120), mime: ii.mime};
};
async function commonsSearch(q, n) {
  const j = await getJson(`${COMMONS}&generator=search&gsrnamespace=6&gsrlimit=${n}&gsrsearch=${encodeURIComponent(q)}`);
  return Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index).map(commonsInfo).filter((x) => x && /jpeg|png|tiff/.test(x.mime));
}
async function commonsFile(title) {
  const j = await getJson(`${COMMONS}&titles=${encodeURIComponent(title)}`);
  const p = Object.values(j.query?.pages || {})[0];
  if (!p || p.missing !== undefined) throw new Error(`Commons has no ${title}`);
  return commonsInfo(p);
}

// ---------- Library of Congress ----------
const locBest = (urls) => (urls || []).filter((u) => /\.jpe?g/i.test(u)).map((u) => ({u, w: +(u.match(/[#&]w=(\d+)/)?.[1] || (/v\.jpg/.test(u) ? 1024 : /r\.jpg/.test(u) ? 640 : 300))})).sort((a, b) => b.w - a.w)[0]?.u;
async function locSearch(q, n) {
  const j = await getJson(`https://www.loc.gov/photos/?q=${encodeURIComponent(q)}&fo=json&c=${n}`);
  return (j.results || []).filter((r) => r.image_url?.length).map((r) => ({source: 'Library of Congress', id: r.id, page: r.id, title: strip(r.title).slice(0, 120), date: r.date || '',
    licence: 'see item (fetch checks the rights statement)', free: null, url: locBest(r.image_url)}));
}
async function locItem(url) {
  const id = url.replace(/\?.*$/, '').replace(/\/?$/, '/');
  const j = await getJson(`${id}?fo=json`);
  const it = j.item || {};
  const rights = [].concat(it.rights_advisory || it.rights || []).map(strip).join(' ');
  const free = /no known restrictions/i.test(rights);
  const files = (j.resources || []).flatMap((r) => (r.files || []).flat()).filter((f) => /jpeg/.test(f.mimetype || '') && f.url);
  const big = files.sort((a, b) => (b.width || 0) - (a.width || 0)).find((f) => (f.width || 0) <= 2600) || files[0];
  return {source: 'Library of Congress', id, page: id, url: big?.url || locBest(it.image_url), w: big?.width, h: big?.height, licence: rights || 'no rights statement', free,
    author: strip([].concat(it.contributor_names || it.creator || []).join(', ')).slice(0, 120), date: strip(it.date || '').slice(0, 40), title: strip(it.title).slice(0, 120)};
}

// image size straight from the file header (JPEG or PNG), no image library needed
function sizeOf(buf) {
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return {w: buf.readUInt32BE(16), h: buf.readUInt32BE(20)};
  let o = 2;
  while (o < buf.length) {
    if (buf[o] !== 0xff) { o++; continue; }
    const m = buf[o + 1], len = buf.readUInt16BE(o + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return {w: buf.readUInt16BE(o + 7), h: buf.readUInt16BE(o + 5)};
    o += 2 + len;
  }
  return null;
}

const cmd = argv[0];
if (cmd === 'search') {
  const q = argv[1], n = +opt('--n', 12), src = opt('--source', 'commons');
  const out = [];
  if (src !== 'loc') out.push(...(await commonsSearch(q, n)).slice(0, n));
  if (src !== 'commons') try { out.push(...(await locSearch(q, Math.min(n, 10)))); } catch (e) { console.log(`(Library of Congress search failed: ${e.message})`); }
  out.forEach((x, i) => console.log(`${i + 1}. [${x.source === 'Wikimedia Commons' ? 'commons' : 'loc'}] ${x.free === false ? 'NOT FREE ' : x.free ? 'FREE ' : ''}${x.title}\n   id: ${x.id}\n   ${x.origW ? `${x.origW}x${x.origH} px · ` : ''}${x.date ? x.date + ' · ' : ''}licence: ${x.licence}`));
  if (!out.length) console.log('Nothing found. Try fewer or different words (names, places, the year).');
} else if (cmd === 'fetch' || cmd === 'check') {
  const P = resolve(argv[1]);
  const list = JSON.parse(readFileSync(join(P, 'pictures.json'), 'utf8'));
  const dir = join(P, 'pictures');
  mkdirSync(dir, {recursive: true});
  const lockF = join(dir, 'lock.json');
  const lock = existsSync(lockF) ? JSON.parse(readFileSync(lockF, 'utf8')) : {};
  const report = [];
  for (const p of list) {
    const f = join(dir, p.name);
    if (cmd === 'fetch' && p.manual && existsSync(f) && !lock[p.name]) {
      const buf = readFileSync(f), sz = sizeOf(buf) || {w: 0, h: 0};
      lock[p.name] = {...sz, source: 'added by hand', id: p.name, page: '', licence: p.manual, author: p.author || '', date: p.date || '', title: p.title || p.name, allow: null, bytes: buf.length};
    }
    if (cmd === 'fetch' && !p.manual && !(existsSync(f) && lock[p.name])) {
      try {
        const info = p.commons ? await commonsFile(p.commons) : p.loc ? await locItem(p.loc) : null;
        if (!info) throw new Error('give "commons" (File:…) or "loc" (item URL)');
        if (!info.free && !p.allow) throw new Error(`licence is "${info.licence}", not public domain / no known restrictions. Pick another, or add "allow": "<why it's OK>"`);
        const r = await fetch(info.url, {headers: UA});
        if (!r.ok) throw new Error(`download ${r.status}`);
        const buf = Buffer.from(await r.arrayBuffer());
        writeFileSync(f, buf);
        const sz = sizeOf(buf) || {w: info.w, h: info.h};
        lock[p.name] = {...sz, source: info.source, id: info.id, page: info.page, licence: info.licence, author: info.author, date: info.date, title: info.title, allow: p.allow || null, bytes: buf.length};
        console.log(`got ${p.name} ${sz.w}x${sz.h} (${(buf.length / 1e6).toFixed(2)} MB) · ${info.licence}`);
        await sleep(400);
      } catch (e) { report.push(`- MISSING ${p.name}: ${e.message}`); continue; }
    }
    const L = lock[p.name];
    if (!existsSync(f) || !L) { if (!report.find((x) => x.includes(p.name))) report.push(`- MISSING ${p.name}`); continue; }
    if (Math.max(L.w, L.h) < 1200) report.push(`- LOW RES ${p.name}: ${L.w}x${L.h} (fine small; avoid as a large print)`);
  }
  writeFileSync(lockF, JSON.stringify(lock, null, 1));
  const used = list.filter((p) => lock[p.name]);
  const credits = ['# Picture credits', '', 'Every picture in this video, where it came from and why we may use it.', '', '| File | Title | Author | Date | Source | Licence |', '|---|---|---|---|---|---|',
    ...used.map((p) => { const L = lock[p.name]; return `| ${p.name} | ${L.title} | ${tidy(L.author) || 'unknown'} | ${tidy(L.date)} | [${L.source}](${L.page}) | ${L.licence}${L.allow ? ` (allowed: ${L.allow})` : ''} |`; })];
  writeFileSync(join(P, 'CREDITS.md'), credits.join('\n') + '\n');
  const total = used.reduce((n, p) => n + (lock[p.name].bytes || statSync(join(dir, p.name)).size), 0);
  console.log(`\n${used.length}/${list.length} pictures in ${dir} (${(total / 1e6).toFixed(1)} MB); credits -> ${join(P, 'CREDITS.md')}`);
  console.log(report.length ? report.join('\n') : 'Nothing missing.');
  if (report.some((r) => r.includes('MISSING'))) process.exit(1);
} else {
  console.log('usage: node tools/pictures.mjs search "<words>" | fetch projects/<name> | check projects/<name>');
}
