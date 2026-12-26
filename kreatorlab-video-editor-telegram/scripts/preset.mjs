#!/usr/bin/env node
// Kreatorlab — Preset Kreator: gaya konten seorang kreator dalam satu file, dipakai ketiga skill Kreatorlab.
//   node <skill>/scripts/preset.mjs cari  [folder]                         preset yang ada (folder kerja, input/, unggahan chat)
//   node <skill>/scripts/preset.mjs baca  <preset>                         ringkasan isi untuk Claude + cek isi
//   node <skill>/scripts/preset.mjs brand <preset> <keluar.json> [--skill <id>]
//        brand kit datar (format kreatorlab-brand.json) untuk alat yang sudah ada; logo ikut disalin ke sebelah <keluar.json>
//   node <skill>/scripts/preset.mjs tulis <data.json> <keluar.md|folder> [--dari <preset-lama>] [--catatan "<teks>"]
//        tulis preset (bagian yang dibaca pembeli + blok data). --dari: versi = lama + 1, riwayat lama ikut
// <preset> = preset-*.md (data di blok ```json terakhir); juga nama lama kartu-gaya-*.md (v2.2.0 awal) dan brand kit lama
// (kreatorlab-brand.json, voynann-brand.json).
// Format: references/preset-kreator.md. Node bawaan saja, tanpa paket.
import fs from 'node:fs';
import path from 'node:path';

const SKILL = ['motion-graphics', 'motion-3d', 'video-editor'];
const NAMA_SKILL = { 'motion-graphics': 'Motion Graphics', 'motion-3d': 'Motion 3D', 'video-editor': 'Video Editor' };
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const isHex = (c) => typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c.trim());
const daftar = (x) => (Array.isArray(x) ? x : x ? [x] : []).map((s) => String(s).trim()).filter(Boolean);
const gagal = (pesan, kode = 1) => { console.error(pesan); process.exit(kode); };
const muatAtauGagal = (file) => { try { return muat(file); } catch (e) { return gagal(e.message); } };

const [perintah, ...sisa] = process.argv.slice(2);
const opsi = {};
const posisi = [];
for (let i = 0; i < sisa.length; i++) {
  if (sisa[i].startsWith('--')) opsi[sisa[i].slice(2)] = sisa[i + 1] ?? true, i++;
  else posisi.push(sisa[i]);
}

/** Isi preset sebagai objek data. Brand kit lama diubah ke bentuk preset (identitas saja, plus setelan editor lama). */
function muat(file) {
  if (!file || !fs.existsSync(file)) throw new Error(`PRESET TIDAK ADA: ${file}`);
  const teks = fs.readFileSync(file, 'utf8');
  let data;
  if (/\.md$/i.test(file)) {
    const blok = [...teks.matchAll(/```json\s*\n([\s\S]*?)\n```/g)];
    if (!blok.length) throw new Error(`PRESET RUSAK: ${path.basename(file)} tidak punya blok data (\`\`\`json). Susun ulang datanya dari bagian yang terbaca, lalu tulis lagi dengan "tulis".`);
    try { data = JSON.parse(blok.at(-1)[1]); } catch (e) { throw new Error(`PRESET RUSAK: blok data ${path.basename(file)} tidak bisa dibaca (${e.message}). Susun ulang dari bagian yang terbaca, lalu tulis lagi dengan "tulis".`); }
  } else {
    try { data = JSON.parse(teks); } catch (e) { throw new Error(`PRESET RUSAK: ${path.basename(file)} bukan JSON yang valid (${e.message})`); }
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error(`PRESET RUSAK: isi ${path.basename(file)} bukan objek`);
  if (data.kartu && !data.preset) { data.preset = data.kartu; delete data.kartu; } // nama lama (v2.2.0 awal: Kartu Gaya)
  if (!data.preset) {
    // brand kit lama: kunci suite + kunci khusus Video Editor (defaults/styles/glossary/copy) di tingkat atas
    const lama = { ...data };
    data = { preset: 1, versi: 0, lama: true };
    for (const k of ['brand', 'handle', 'cta', 'colors', 'font', 'logo']) if (lama[k] != null) data[k] = lama[k];
    if (!data.brand && lama.name) data.brand = lama.name;
    const ed = {};
    if (lama.defaults?.style) ed.style = lama.defaults.style;
    if (lama.defaults?.look) ed.look = lama.defaults.look;
    const def = { ...(lama.defaults ?? {}) }; delete def.style; delete def.look;
    if (Object.keys(def).length) ed.defaults = def;
    for (const k of ['styles', 'glossary', 'copy', 'fonts', 'style_overrides']) if (lama[k] != null) ed[k] = lama[k];
    if (Object.keys(ed).length) data.gaya = { 'video-editor': ed };
  }
  data.gaya ??= {};
  return data;
}

/** Peringatan isi (tidak menghentikan). */
function periksa(d) {
  const w = [];
  for (const [k, v] of Object.entries(d.colors ?? {})) if (v != null && !isHex(v)) w.push(`colors.${k} '${v}' bukan kode hex (#RRGGBB)`);
  for (const k of Object.keys(d.gaya ?? {})) if (!SKILL.includes(k)) w.push(`gaya.${k}: bukan skill Kreatorlab (${SKILL.join(', ')})`);
  if (d.gaya?.['motion-graphics'] && !d.gaya['motion-graphics'].look) w.push('gaya.motion-graphics tanpa "look"');
  if (d.gaya?.['motion-3d'] && !d.gaya['motion-3d'].style) w.push('gaya.motion-3d tanpa "style"');
  if (d.gaya?.['video-editor'] && !d.gaya['video-editor'].style) w.push('gaya.video-editor tanpa "style"');
  if (daftar(d.ciri_khas).length > 3) w.push(`ciri_khas ada ${daftar(d.ciri_khas).length}; maksimal 3 supaya tetap terasa khas`);
  return w;
}

const tanggal = (iso) => {
  const t = iso ? new Date(`${iso}T12:00:00`) : new Date();
  return Number.isNaN(t.getTime()) ? String(iso) : `${t.getDate()} ${BULAN[t.getMonth()]} ${t.getFullYear()}`;
};
const hariIni = () => { const t = new Date(); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const slug = (s) => String(s || 'saya').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').slice(0, 40) || 'saya';

function ringkasGaya(id, g) {
  if (!g) return 'belum ada (dibuat saat pertama kali dipakai)';
  const utama = id === 'motion-graphics' ? g.look : g.style;
  const bagian = [String(utama ?? '?').toUpperCase().replace(/-/g, ' ') + (id === 'video-editor' && g.look ? ` (${g.look})` : '')];
  const def = g.defaults ?? {};
  const label = { caption_style: 'subtitle', sound_effects: 'efek suara', visual_overlays: 'grafis', editing_intensity: 'potongan', music: 'musik', colour: 'warna' };
  for (const [k, v] of Object.entries(def)) if (label[k]) bagian.push(`${label[k]} ${v}`);
  bagian.push(...daftar(g.catatan));
  return bagian.join(' · ');
}

/** Bagian preset yang dibaca pembeli (bahasa Indonesia, tanpa istilah teknis). */
function markdown(d) {
  const L = [];
  const nama = d.nama || d.brand || 'Gaya Saya';
  L.push(`# Preset Kreator · ${nama}`, `Versi ${d.versi} · ${tanggal(d.riwayat?.at(-1)?.tanggal)}`, '');
  L.push('Simpan file ini. Kirim bersama bahan video berikutnya (atau taruh di Project / folder kerjamu), maka gayanya langsung sama tanpa ditanya lagi. Mau mengubah sesuatu? Bilang saja ke Claude, nanti dibuatkan versi baru.', '');
  if (d.kesan) L.push('## Kesan', d.kesan, '');
  const id = [];
  if (d.brand || d.handle) id.push(`- Nama: ${[d.brand, d.handle].filter(Boolean).join(' · ')}`);
  if (d.cta) id.push(`- Ajakan: ${d.cta}`);
  const c = d.colors ?? {};
  const warna = [['utama', c.primary], ['aksen', c.accent], ['latar', c.background]].filter(([, v]) => v).map(([k, v]) => `${k} ${v}`);
  if (warna.length) id.push(`- Warna: ${warna.join(' · ')}`);
  if (d.font) id.push(`- Font: ${d.font}`);
  if (d.logo) id.push(`- Logo: ${d.logo} (simpan di folder yang sama dengan preset ini)`);
  if (id.length) L.push('## Identitas', ...id, '');
  L.push('## Gaya per skill', ...SKILL.map((s) => `- ${NAMA_SKILL[s]}: ${ringkasGaya(s, d.gaya?.[s])}`), '');
  const n = d.naskah ?? {};
  const nk = [];
  const a = [n.nada && `nada ${n.nada}`, n.durasi && `±${n.durasi} detik`, n.sapaan && `menyapa "${n.sapaan}"`].filter(Boolean);
  if (a.length) nk.push(`- ${a.join(' · ')}`);
  if (n.ekspresi) nk.push(`- Ekspresi suara: ${n.ekspresi}`);
  nk.push(...daftar(n.catatan).map((x) => `- ${x}`));
  if (nk.length) L.push('## Naskah', ...nk, '');
  if (d.pembuka || d.penutup) L.push('## Pembuka & penutup', ...(d.pembuka ? [`- Pembuka: ${d.pembuka}`] : []), ...(d.penutup ? [`- Penutup: ${d.penutup}`] : []), '');
  const s = d.suara ?? {};
  const sr = [];
  if (s.narasi) sr.push(`- Narasi: ${s.narasi}`);
  if (s.elevenlabs?.nama) sr.push(`- Suara ElevenLabs: ${s.elevenlabs.nama}`);
  for (const [who, v] of Object.entries(s.tokoh ?? {})) if (v?.nama) sr.push(`- Suara ${who.toLowerCase().replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase())}: ${v.nama}`);
  if (s.musik) sr.push(`- Musik: ${s.musik}`);
  if (s.sfx) sr.push(`- Efek suara: ${s.sfx}`);
  if (sr.length) L.push('## Suara', ...sr, '');
  if (daftar(d.ciri_khas).length) L.push('## Ciri khas (selalu muncul)', ...daftar(d.ciri_khas).map((x) => `- ${x}`), '');
  const beda = daftar(d.boleh_beda).length ? daftar(d.boleh_beda) : ['komposisi adegan', 'ilustrasi dan objek', 'warna latar antaradegan (dari palet yang sama)', 'gerak kamera'];
  L.push('## Boleh beda tiap video', ...beda.map((x) => `- ${x}`), '');
  if (d.riwayat?.length) L.push('## Riwayat', ...d.riwayat.map((r) => `- v${r.versi} · ${tanggal(r.tanggal)}: ${r.catatan}`), '');
  const data = { ...d };
  delete data.lama;
  L.push('## Data untuk Claude', 'Bagian di bawah ini dibaca skill. Jangan diubah sendiri; minta Claude kalau mau mengubah.', '', '```json', JSON.stringify(data, null, 2), '```', '');
  return L.join('\n');
}

if (perintah === 'cari') {
  const akar = path.resolve(posisi[0] || process.cwd());
  const tempat = ['', 'input', 'inputs', 'uploads', 'attachments', 'media'].map((s) => path.join(akar, s))
    .concat(['/mnt/user-data/uploads', '/mnt/user-data/attachments']);
  const ketemu = [];
  for (const dir of tempat) {
    let isi; try { isi = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const e of isi) {
      if (!e.isFile() || e.name.startsWith('.')) continue;
      const preset = /^(preset|kartu-gaya)-.*\.md$/i.test(e.name), lama = /^(kreatorlab|voynann)-brand.*\.json$/i.test(e.name);
      if (!preset && !lama) continue;
      const p = path.join(dir, e.name);
      let d = null, rusak = '';
      try { d = muat(p); } catch (e) { rusak = e.message; }
      ketemu.push({ p, preset, nama: d?.nama || d?.brand || '?', versi: d?.versi ?? 0, rusak });
    }
  }
  if (!ketemu.length) { console.log('PRESET KREATOR: tidak ada'); process.exit(0); }
  ketemu.sort((a, b) => b.preset - a.preset || b.versi - a.versi);
  for (const k of ketemu) console.log(k.rusak ? `${k.rusak} · ${k.p}` : `${k.preset ? 'PRESET KREATOR' : 'BRAND KIT LAMA'} v${k.versi} · ${k.nama} · ${k.p}`);
  const namaPreset = new Set(ketemu.filter((k) => k.preset && !k.rusak).map((k) => k.nama));
  if (namaPreset.size > 1) console.log(`BEBERAPA CHANNEL: ${[...namaPreset].join(' / ')} — tanya pembeli preset mana yang dipakai (kecuali pesannya sudah menyebut)`);
} else if (perintah === 'baca') {
  const file = posisi[0];
  const d = muatAtauGagal(file);
  const dir = path.dirname(path.resolve(file));
  console.log(d.lama ? `BRAND KIT LAMA (identitas saja) · ${path.basename(file)}` : `PRESET KREATOR v${d.versi} · ${d.nama || d.brand || '?'} · ${path.basename(file)}`);
  const c = d.colors ?? {};
  const logoAda = d.logo ? fs.existsSync(path.join(dir, d.logo)) : null;
  console.log(`identitas: ${[d.brand && `brand "${d.brand}"`, d.handle, d.cta && `cta "${d.cta}"`, Object.keys(c).length && `warna ${Object.entries(c).map(([k, v]) => `${k} ${v}`).join(' ')}`, d.font && `font ${d.font}`, d.logo && `logo ${d.logo} (${logoAda ? 'ada' : 'TIDAK ADA di sebelah preset: minta pembeli melampirkan'})`].filter(Boolean).join(' · ') || '(kosong)'}`);
  for (const s of SKILL) {
    const g = d.gaya[s];
    console.log(`${s}: ${g ? JSON.stringify(g) : 'BELUM ADA BAGIAN — pilih gaya seperti biasa (Pintu A: dengan cek gambar), lalu tawarkan menambah bagian ini'}`);
  }
  if (d.kesan) console.log(`kesan: ${d.kesan}`);
  if (d.naskah) console.log(`naskah: ${JSON.stringify(d.naskah)}`);
  if (d.pembuka) console.log(`pembuka: ${d.pembuka}`);
  if (d.penutup) console.log(`penutup: ${d.penutup}`);
  if (d.suara) console.log(`suara: ${JSON.stringify(d.suara)}`);
  daftar(d.ciri_khas).forEach((x, i) => console.log(`ciri khas ${i + 1}: ${x}`));
  if (daftar(d.boleh_beda).length) console.log(`boleh beda: ${daftar(d.boleh_beda).join(' · ')}`);
  for (const w of periksa(d)) console.log(`PERINGATAN: ${w}`);
} else if (perintah === 'brand') {
  const [file, keluar] = posisi;
  if (!file || !keluar) gagal('pakai: preset.mjs brand <preset> <keluar.json> [--skill motion-graphics|motion-3d|video-editor]', 2);
  if (opsi.skill && !SKILL.includes(opsi.skill)) gagal(`--skill harus salah satu: ${SKILL.join(', ')}`, 2);
  const d = muatAtauGagal(file);
  const out = { version: 1 };
  for (const k of ['brand', 'handle', 'cta', 'colors', 'font']) if (d[k] != null) out[k] = d[k];
  const catatan = [];
  if (d.logo) {
    const src = path.join(path.dirname(path.resolve(file)), d.logo);
    if (fs.existsSync(src)) {
      const ke = path.join(path.dirname(path.resolve(keluar)), path.basename(src));
      fs.mkdirSync(path.dirname(ke), { recursive: true });
      if (path.resolve(src) !== path.resolve(ke)) fs.copyFileSync(src, ke);
      out.logo = path.basename(src);
    } else catatan.push(`logo '${d.logo}' tidak ada di sebelah preset: minta pembeli melampirkannya, video jalan tanpa logo dulu`);
  }
  const ed = d.gaya['video-editor'];
  if (opsi.skill === 'video-editor' && ed) {
    const def = { ...(ed.defaults ?? {}) };
    if (ed.style) def.style = ed.style;
    if (ed.look) def.look = ed.look;
    if (Object.keys(def).length) out.defaults = def;
    for (const k of ['styles', 'glossary', 'copy', 'fonts', 'style_overrides']) if (ed[k] != null) out[k] = ed[k];
  }
  fs.mkdirSync(path.dirname(path.resolve(keluar)), { recursive: true });
  fs.writeFileSync(keluar, JSON.stringify(out, null, 2) + '\n');
  console.log(`BRAND KIT DITULIS: ${keluar}${out.logo ? ` + logo ${out.logo}` : ''}`);
  for (const n of [...catatan, ...periksa(d)]) console.log(`CATATAN: ${n}`);
} else if (perintah === 'tulis') {
  const [fileData, keluarArg] = posisi;
  if (!fileData || !keluarArg) gagal('pakai: preset.mjs tulis <data.json> <keluar.md|folder> [--dari <preset-lama>] [--catatan "<teks>"]', 2);
  let d;
  try { d = JSON.parse(fs.readFileSync(fileData, 'utf8')); } catch (e) { gagal(`DATA TIDAK BISA DIBACA: ${fileData} (${e.message})`); }
  if (!d || typeof d !== 'object' || Array.isArray(d)) gagal('DATA HARUS OBJEK JSON');
  delete d.kartu;
  d.preset = 1;
  d.gaya ??= {};
  const lama = opsi.dari ? muatAtauGagal(opsi.dari) : null;
  d.versi = lama ? (lama.versi || 0) + 1 : d.versi || 1;
  d.riwayat = lama && !lama.lama ? [...(lama.riwayat ?? [])] : [...(d.riwayat ?? [])];
  const cat = typeof opsi.catatan === 'string' ? opsi.catatan : lama ? 'diperbarui' : 'dibuat';
  if (!d.riwayat.some((r) => r.versi === d.versi)) d.riwayat.push({ versi: d.versi, tanggal: hariIni(), catatan: cat });
  d.nama ||= d.brand || 'Gaya Saya';
  let keluar = keluarArg;
  if (keluar.endsWith('/') || (fs.existsSync(keluar) && fs.statSync(keluar).isDirectory())) keluar = path.join(keluar, `preset-${slug(d.nama)}.md`);
  if (!/\.md$/i.test(keluar)) gagal('keluar harus file .md atau folder', 2);
  const urut = { preset: d.preset, versi: d.versi, nama: d.nama };
  const rapi = { ...urut, ...Object.fromEntries(Object.entries(d).filter(([k]) => !(k in urut) && k !== 'riwayat')), riwayat: d.riwayat };
  fs.mkdirSync(path.dirname(path.resolve(keluar)), { recursive: true });
  fs.writeFileSync(keluar, markdown(rapi));
  console.log(`PRESET KREATOR DITULIS: ${keluar} (v${rapi.versi})`);
  for (const w of periksa(rapi)) console.log(`PERINGATAN: ${w}`);
} else {
  gagal('pakai: preset.mjs cari [folder] | baca <preset> | brand <preset> <keluar.json> [--skill <id>] | tulis <data.json> <keluar.md|folder> [--dari <preset-lama>] [--catatan "<teks>"]', 2);
}
