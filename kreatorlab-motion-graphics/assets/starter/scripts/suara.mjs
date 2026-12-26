#!/usr/bin/env node
// Kreatorlab — suara: VO dibuat langsung di ElevenLabs oleh Claude (satu suara atau banyak tokoh), plus penyambung
// potongan suara. Dipakai Kreatorlab Motion Graphics dan Motion 3D.
//   node <skill>/scripts/suara.mjs cek                              status sambungan ElevenLabs (+ sisa kredit)
//   node <skill>/scripts/suara.mjs kunci <API-key>                  cek kuncinya, lalu simpan di komputer ini
//                                                                    (~/.kreatorlab/elevenlabs.json, hanya bisa dibaca pemiliknya)
//   node <skill>/scripts/suara.mjs lepas                            hapus kunci yang tersimpan
//   node <skill>/scripts/suara.mjs daftar [--cari <kata>] [--json]  suara di akun ElevenLabs: nama, ciri, id
//   node <skill>/scripts/suara.mjs rencana <naskah> [--tulis <suara.json>] [--json]
//        siapa bicara (narator + tokoh), jumlah karakter, perkiraan kredit; --tulis = templat pilihan suara per tokoh
//   node <skill>/scripts/suara.mjs tempel <naskah> [--giliran] [--polos] [--json]
//        teks siap tempel untuk pembeli yang membuat suaranya sendiri di situs ElevenLabs: SATU kotak salin per tokoh
//        (semua giliran tokoh itu, dipisah baris kosong) → pembeli mengirim satu file per tokoh → `susun`.
//        Keluarannya (di bawah garis `---`) diteruskan ke pembeli apa adanya. --giliran = satu kotak bernomor per giliran
//        bicara (→ `gabung`); --polos = tanpa aba-aba ekspresi, untuk situs suara lain. Tanpa kunci, tanpa kredit.
//   node <skill>/scripts/suara.mjs susun <keluar.wav> <file per tokoh… | folder> --naskah <naskah> [nama=file …] [--jeda 0.45]
//        satu file per tokoh → dipotong per giliran → disusun lagi sesuai urutan naskah. File mana milik siapa dikenali
//        sendiri (nama file, isi suara, panjang suara); `"pak darsa=b.mp3"` memastikannya. Batas giliran dari waktu kata
//        bila pembacanya ada (penyelaras Motion Graphics / whisper.cpp), kalau tidak dari jeda.
//   node <skill>/scripts/suara.mjs buat <naskah> <keluar.mp3|.wav> --suara <suara.json> [--model eleven_v4] [--ya]
//        VO seluruh naskah, tiap tokoh dengan suaranya. Tanpa --ya hanya menampilkan perkiraan kredit (exit 3):
//        --ya baru dipakai setelah pembeli setuju, karena kreditnya dari akun pembeli.
//   node <skill>/scripts/suara.mjs gabung <keluar.wav> <potongan…> [--jeda 0.45] [--naskah <naskah>]
//        sambung potongan suara jadi satu file (urut nama file: 01-…, 02-…): hening di ujung dipotong, keras-pelan
//        tiap potongan disamakan, jeda wajar di antaranya. --naskah: tampilkan giliran bicara di naskah untuk dicocokkan.
// Naskah (format NASKAH): baris `NAMA: teks` = tokoh bicara; baris lain = narator; `[huruf kecil]` = aba-aba ekspresi
// (ikut dikirim ke Eleven v4/v3); dilewati: `JUDUL:`/`TOKOH:`, baris arahan `[HURUF BESAR] …`, dan `SUARA:` (ciri suara:
// `SUARA: Pak Darsa = bapak tua, logat Jawa`; tanpa `=` → ciri narator).
// Kunci: ELEVENLABS_API_KEY atau ~/.kreatorlab/elevenlabs.json. Kunci tidak pernah dicetak utuh.
// Baris pertama keluaran (untuk Claude): ELEVENLABS TERSAMBUNG · BELUM TERSAMBUNG · KUNCI DITOLAK · TIDAK BISA MENGHUBUNGI ·
// KREDIT KURANG · PERLU PERSETUJUAN · VO SIAP · TEMPEL SIAP · SUSUN SIAP · SUSUN PERLU DICEK · GABUNG SIAP · GAGAL. Node bawaan saja (+ ffmpeg untuk gabung/potongan).
import {existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, chmodSync, unlinkSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import path from 'node:path';

const BASE = (process.env.ELEVENLABS_BASE_URL || 'https://api.elevenlabs.io').replace(/\/+$/, '');
const HOME = os.homedir();
const KEY_FILE = path.join(HOME, '.kreatorlab', 'elevenlabs.json');
const MODEL = 'eleven_v4'; // v4: tag ekspresi [whispers] dll. ikut terbaca; --model eleven_v3 juga bisa
const MAX_CHARS = 1800; // Text to Dialogue: ≤ 2.000 karakter per permintaan (semua teks digabung)
const SR = 48000;

const [cmd, ...rest] = process.argv.slice(2);
const flags = {}; const pos = [];
for (let i = 0; i < rest.length; i++) {
  const a = rest[i];
  if (a.startsWith('--')) { const [k, v] = a.slice(2).split('='); if (v !== undefined) flags[k] = v; else if (rest[i + 1] && !rest[i + 1].startsWith('--') && !['ya', 'json', 'polos', 'giliran', 'tanpa-kata'].includes(k)) flags[k] = rest[++i]; else flags[k] = true; }
  else pos.push(a);
}
const out = (...l) => console.log(l.join('\n'));
const die = (code, ...l) => { out(...l); process.exit(code); };
const fmt = (n) => Math.round(n).toLocaleString('id-ID');

// ------------------------------------------------------------------------------------------------ kunci
const readKey = () => {
  if (process.env.ELEVENLABS_API_KEY?.trim()) return {key: process.env.ELEVENLABS_API_KEY.trim(), dari: 'ELEVENLABS_API_KEY'};
  try { const j = JSON.parse(readFileSync(KEY_FILE, 'utf8')); if (j.key) return {key: j.key, dari: KEY_FILE}; } catch {}
  return null;
};
const mask = (k) => (k.length > 8 ? `${k.slice(0, 3)}…${k.slice(-4)}` : '…');

// ------------------------------------------------------------------------------------------------ http
const api = async (key, method, url, body, {audio = false, tries = 3} = {}) => {
  for (let i = 0; ; i++) {
    let res;
    try {
      res = await fetch(BASE + url, {method, headers: {'xi-api-key': key, ...(body ? {'Content-Type': 'application/json'} : {}), Accept: audio ? 'audio/mpeg' : 'application/json'},
        body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(audio ? 240000 : 30000)});
    } catch (e) {
      if (i + 1 < tries) { await new Promise((r) => setTimeout(r, 1500 * (i + 1))); continue; }
      return {ok: false, net: true, status: 0, msg: String(e?.cause?.code ?? e?.message ?? e)};
    }
    if (res.ok) return {ok: true, status: res.status, data: audio ? Buffer.from(await res.arrayBuffer()) : await res.json()};
    const txt = await res.text();
    let det = txt; try { const j = JSON.parse(txt); det = j.detail ?? j; } catch {}
    const status = typeof det === 'object' ? det.status ?? det.code ?? '' : '';
    const msg = typeof det === 'object' ? det.message ?? JSON.stringify(det) : String(det).slice(0, 300);
    if ((res.status === 429 || res.status >= 500) && i + 1 < tries && status !== 'quota_exceeded') { await new Promise((r) => setTimeout(r, [2000, 5000, 10000][i] ?? 10000)); continue; }
    return {ok: false, status: res.status, code: String(status), msg};
  }
};
const failLine = (r) => {
  if (r.net) return ['TIDAK BISA MENGHUBUNGI ElevenLabs dari sini (' + r.msg + ').', 'Sandbox/jaringan ini tidak mengizinkan api.elevenlabs.io: pakai pilihan tempel teks, rekam sendiri, atau kirim file.'];
  if (r.status === 401 && /permission/i.test(r.code + r.msg)) return ['KUNCI DITOLAK: kunci ini tidak punya izin untuk fitur itu (' + r.msg + ').', 'Buat kunci baru dengan izin Text to Speech + Voices (baca).'];
  if (r.status === 401) return ['KUNCI DITOLAK: kunci API ElevenLabs tidak dikenali (' + r.msg + ').'];
  if (r.status === 402 || /quota|credit/i.test(r.code)) return ['KREDIT KURANG: ' + r.msg];
  return [`GAGAL (HTTP ${r.status}${r.code ? ' ' + r.code : ''}): ${r.msg}`];
};
const exitFor = (r) => (r.net ? 4 : r.status === 401 ? 6 : r.status === 402 || /quota|credit/i.test(r.code) ? 5 : 1);

const subscription = async (key) => {
  const r = await api(key, 'GET', '/v1/user/subscription');
  if (!r.ok) return r;
  const d = r.data;
  return {ok: true, tier: d.tier, sisa: Math.max(0, (d.character_limit ?? 0) - (d.character_count ?? 0)), batas: d.character_limit, reset: d.next_character_count_reset_unix};
};
const voices = async (key) => {
  let all = [], token = null;
  for (let page = 0; page < 10; page++) {
    const r = await api(key, 'GET', `/v2/voices?page_size=100${token ? `&next_page_token=${encodeURIComponent(token)}` : ''}`);
    if (!r.ok) {
      if (page === 0 && r.status === 404) { const r1 = await api(key, 'GET', '/v1/voices'); return r1.ok ? {ok: true, list: r1.data.voices ?? []} : r1; }
      return r;
    }
    all = all.concat(r.data.voices ?? []);
    if (!r.data.has_more || !r.data.next_page_token) break;
    token = r.data.next_page_token;
  }
  return {ok: true, list: all};
};

// ------------------------------------------------------------------------------------------------ naskah
const HEADER = /^(JUDUL|TOKOH)\s*:/;
const SUARA = /^SUARA\s*:\s*(.*)$/;
const DIRECTION = /^\[[A-ZÀ-Þ0-9][A-ZÀ-Þ0-9 _'’.-]*\]/;
const LABEL = /^([A-ZÀ-Þ][A-ZÀ-Þ0-9.'’ -]{0,40}?)\s*:\s+(\S.*)$/;
const NARRATOR = new Set(['NARATOR', 'NARRATOR', 'NARASI', 'PENCERITA']);
const keyOf = (s) => { const k = s.toUpperCase().replace(/\s+/g, ' ').trim(); return NARRATOR.has(k) ? 'NARATOR' : k; };
const parseNaskah = (text) => {
  const ciri = {}; const turns = []; const masalah = [];
  for (const raw of text.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line || HEADER.test(line) || DIRECTION.test(line) || /^#/.test(line) || /^```/.test(line)) continue;
    const sv = line.match(SUARA);
    if (sv) { const [a, b] = sv[1].split('='); if (b !== undefined) ciri[keyOf(a)] = b.trim(); else if (a.trim()) ciri.NARATOR = a.trim(); continue; }
    const m = line.match(LABEL);
    const who = m ? keyOf(m[1]) : 'NARATOR';
    let t = (m ? m[2] : line).replace(/\*/g, '').replace(/[ \t]{2,}/g, ' ').trim();
    if (/<<[^>]*>>/.test(t)) masalah.push(`masih ada isian kosong: ${t.match(/<<[^>]*>>/)[0]}`);
    if (!t) continue;
    const last = turns[turns.length - 1];
    if (last && last.who === who) last.text += '\n' + t; else turns.push({who, text: t}); // satu baris naskah = satu baris (jeda alami)
  }
  const speakers = {};
  for (const tr of turns) { const s = (speakers[tr.who] ??= {baris: 0, karakter: 0}); s.baris++; s.karakter += tr.text.length; }
  return {turns, speakers, ciri, masalah, karakter: turns.reduce((n, t) => n + t.text.length, 0)};
};
const splitLong = (t) => {
  if (t.length <= MAX_CHARS) return [t];
  const parts = t.match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g) ?? [t];
  const res = []; let cur = '';
  for (const p of parts) { if ((cur + p).length > MAX_CHARS && cur) { res.push(cur.trim()); cur = ''; } cur += p; }
  if (cur.trim()) res.push(cur.trim());
  return res.flatMap((x) => (x.length > MAX_CHARS ? x.match(new RegExp(`.{1,${MAX_CHARS}}(\\s|$)`, 'g')).map((y) => y.trim()) : [x]));
};
const chunksOf = (turns) => {
  const pieces = turns.flatMap((t) => splitLong(t.text).map((text) => ({who: t.who, text})));
  const chunks = []; let cur = []; let n = 0;
  for (const p of pieces) { if (n + p.text.length > MAX_CHARS && cur.length) { chunks.push(cur); cur = []; n = 0; } cur.push(p); n += p.text.length; }
  if (cur.length) chunks.push(cur);
  return chunks;
};

// ------------------------------------------------------------------------------------------------ audio (ffmpeg)
const ffmpegBin = () => {
  for (const c of [process.env.KREATORLAB_FFMPEG, path.join(HOME, '.kreatorlab', 'env', 'bin', 'ffmpeg'), path.join(HOME, '.voynann', 'env', 'bin', 'ffmpeg'), 'ffmpeg']) {
    if (!c) continue;
    const r = spawnSync(c, ['-version'], {encoding: 'utf8'});
    if (r.status === 0) return c;
  }
  return null;
};
const decode = (ff, file, {trim = false, level = false} = {}) => {
  const af = [];
  if (trim) af.push('silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05', 'areverse', 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08', 'areverse');
  if (level) af.push('loudnorm=I=-19:TP=-2:LRA=11');
  const r = spawnSync(ff, ['-hide_banner', '-loglevel', 'error', '-i', file, ...(af.length ? ['-af', af.join(',')] : []), '-ar', String(SR), '-ac', '1', '-f', 's16le', '-'], {maxBuffer: 1 << 30});
  if (r.status !== 0) throw new Error(`ffmpeg tidak bisa membaca ${path.basename(file)}: ${String(r.stderr).slice(0, 200)}`);
  return r.stdout;
};
const wavOf = (pcm) => {
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVE', 8); h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
};
const silence = (s) => Buffer.alloc(Math.round(s * SR) * 2);
const writeAudio = (ff, pcm, dest) => {
  mkdirSync(path.dirname(path.resolve(dest)), {recursive: true});
  if (dest.toLowerCase().endsWith('.wav')) { writeFileSync(dest, wavOf(pcm)); return; }
  const tmp = dest + '.tmp.wav'; writeFileSync(tmp, wavOf(pcm));
  const r = spawnSync(ff, ['-hide_banner', '-loglevel', 'error', '-y', '-i', tmp, '-c:a', 'libmp3lame', '-b:a', '192k', dest]);
  unlinkSync(tmp);
  if (r.status !== 0) throw new Error('ffmpeg gagal menulis ' + dest);
};
const natural = (a, b) => path.basename(a).localeCompare(path.basename(b), undefined, {numeric: true, sensitivity: 'base'});

// ------------------------------------------------------------------------------------------------ tempel + susun
const tanpaTag = (t) => t.split('\n').map((l) => l.replace(/\[[^\]\n]*\]/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([,.!?…])/g, '$1').trim()).filter(Boolean).join('\n');
const namaTokoh = (w) => w.toLowerCase().replace(/(^|[\s.'’-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const slugTokoh = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const BINGKAI = 480; // 10 ms pada 48 kHz
// selubung keras-pelan: bingkai mana yang hening, di mana bicara mulai/selesai, dan semua jeda di tengahnya
const selubung = (pcm) => {
  const n = Math.floor(pcm.length / 2 / BINGKAI); const db = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < BINGKAI; j++) { const v = pcm.readInt16LE((i * BINGKAI + j) * 2); s += v * v; } db[i] = 10 * Math.log10(s / BINGKAI / (32768 * 32768) + 1e-12); }
  const urut = Float32Array.from(db).sort(); const atas = urut[Math.floor(n * 0.95)] ?? -120;
  const ambang = Math.max(atas - 30, -55);
  const hening = Array.from(db, (v) => v < ambang);
  let awal = hening.indexOf(false); let akhir = hening.lastIndexOf(false) + 1;
  if (awal < 0) return {db, hening, awal: 0, akhir: 0, jeda: [], bicara: 0, kumulatif: new Float32Array(n + 1)};
  const kumulatif = new Float32Array(n + 1); for (let i = 0; i < n; i++) kumulatif[i + 1] = kumulatif[i] + (hening[i] ? 0 : 1);
  const jeda = []; let mulai = -1;
  for (let i = awal; i <= akhir; i++) { const h = i < akhir && hening[i]; if (h && mulai < 0) mulai = i; if (!h && mulai >= 0) { if (i - mulai >= 8) jeda.push({a: mulai, b: i, dur: (i - mulai) / 100}); mulai = -1; } }
  return {db, hening, awal, akhir, jeda, bicara: kumulatif[n] / 100, kumulatif};
};
// jeda terdekat ke batas yang diketahui dari waktu kata [akhir kata terakhir, awal kata berikutnya] (detik) → bingkai potong
const jedaDekat = (a, ta, tb) => {
  const tengah = ((ta + tb) / 2) * 100; const kiri = Math.min(ta, tb) * 100 - 35; const kanan = Math.max(ta, tb) * 100 + 35;
  let pilih = null; let nilai = -Infinity;
  for (const j of a.jeda) { if (j.b < kiri || j.a > kanan) continue; const v = j.dur - 1.5 * Math.abs((j.a + j.b) / 2 - tengah) / 100; if (v > nilai) { nilai = v; pilih = j; } }
  if (pilih) return Math.round((pilih.a + pilih.b) / 2);
  let best = Math.round(tengah); let min = Infinity; // tak ada jeda: titik paling pelan di antara dua kata
  for (let i = Math.max(a.awal + 1, Math.floor(kiri + 20)); i < Math.min(a.akhir - 1, Math.ceil(kanan - 20)); i++) if (a.db[i] < min) { min = a.db[i]; best = i; }
  return Math.min(a.akhir - 1, Math.max(a.awal + 1, best));
};
// tanpa waktu kata: pilih jeda yang letaknya paling cocok dengan panjang tiap giliran (dan paling panjang)
const jedaMenurutPanjang = (a, bobot) => {
  const K = bobot.length - 1; const total = bobot.reduce((x, y) => x + y, 0); const harap = []; let c = 0;
  for (let i = 0; i < K; i++) { c += bobot[i]; harap.push(c / total); }
  const semua = a.kumulatif[a.akhir] - a.kumulatif[a.awal];
  const C = a.jeda.map((j) => ({j, f: (a.kumulatif[j.a] - a.kumulatif[a.awal]) / Math.max(1, semua)}));
  const proporsi = () => ({yakin: false, titik: harap.map((h) => { const target = a.kumulatif[a.awal] + h * semua; let i = a.awal; while (i < a.akhir && a.kumulatif[i] < target) i++; return i; })});
  if (C.length < K) return proporsi();
  const ongkos = (c, k) => ((c.f - harap[k]) / 0.07) ** 2 - 2 * Math.min(c.j.dur, 1);
  const D = Array.from({length: K}, () => new Float64Array(C.length).fill(Infinity)); const dari = Array.from({length: K}, () => new Int32Array(C.length).fill(-1));
  for (let i = 0; i < C.length; i++) D[0][i] = ongkos(C[i], 0);
  for (let k = 1; k < K; k++) for (let i = k; i < C.length; i++) { for (let p = k - 1; p < i; p++) if (D[k - 1][p] < D[k][i]) { D[k][i] = D[k - 1][p]; dari[k][i] = p; } D[k][i] += ongkos(C[i], k); }
  let i = 0; for (let x = 1; x < C.length; x++) if (D[K - 1][x] < D[K - 1][i]) i = x;
  if (!isFinite(D[K - 1][i])) return proporsi();
  const pilih = []; for (let k = K - 1; k >= 0; k--) { pilih[k] = i; i = dari[k][i]; }
  let yakin = true;
  pilih.forEach((ci, k) => { // ragu bila letaknya jauh dari harapan, atau ada jeda tetangga yang hampir sama bagusnya
    if (Math.abs(C[ci].f - harap[k]) > 0.1) yakin = false;
    for (let x = (pilih[k - 1] ?? -1) + 1; x < (pilih[k + 1] ?? C.length); x++) if (x !== ci && ongkos(C[x], k) - ongkos(C[ci], k) < 1.2) yakin = false;
  });
  return {yakin, titik: pilih.map((ci) => Math.round((C[ci].j.a + C[ci].j.b) / 2))};
};
// satu giliran: buang hening di kedua ujung (sisakan 40 ms), ujungnya dilembutkan supaya tidak berbunyi klik
const rapikan = (a, dari, sampai) => {
  let x = Math.max(a.awal, dari); let y = Math.min(a.akhir, sampai);
  while (x < y && a.hening[x]) x++; while (y > x && a.hening[y - 1]) y--;
  x = Math.max(dari, x - 4); y = Math.min(sampai, y + 6);
  const b = Buffer.from(a.pcm.subarray(x * BINGKAI * 2, y * BINGKAI * 2)); const n = b.length / 2; const lembut = Math.min(Math.floor(n / 2), Math.round(SR * 0.008));
  for (let i = 0; i < lembut; i++) { const g = i / lembut; b.writeInt16LE(Math.round(b.readInt16LE(i * 2) * g), i * 2); const k = (n - 1 - i) * 2; b.writeInt16LE(Math.round(b.readInt16LE(k) * g), k); }
  return b;
};
// pembaca waktu kata yang sudah ada di komputer ini: penyelaras naskah Motion Graphics (CTC), atau whisper.cpp (Motion 3D)
const cariPengenal = () => {
  const skrip = path.resolve('scripts', 'align', 'align_words.py');
  if (existsSync(skrip)) {
    const win = process.platform === 'win32';
    const calon = [[path.resolve('.venv', win ? 'Scripts/python.exe' : 'bin/python'), []], ...['3.12', '3.13', '3.11', '3.10'].map((v) => (win ? ['py', [`-${v}`]] : [`python${v}`, []])), ['python3', []], ['python', []]];
    const py = calon.find(([c, p]) => spawnSync(c, [...p, '-c', 'import numpy, onnxruntime'], {stdio: 'ignore', windowsHide: true}).status === 0);
    if (py) return {jenis: 'ctc', py, skrip};
  }
  const sh = spawnSync(process.platform === 'win32' ? 'where' : 'sh', process.platform === 'win32' ? ['whisper-cli'] : ['-c', 'command -v whisper-cli'], {encoding: 'utf8'}).stdout?.split('\n')[0]?.trim();
  const cli = [process.env.WHISPER_CLI, sh, ...[HOME, process.cwd()].flatMap((b) => (process.platform === 'win32' ? [`${b}/.kreatorlab/env/Library/bin/whisper-cli.exe`, `${b}/.kreatorlab/env/bin/whisper-cli.exe`] : [`${b}/.kreatorlab/env/bin/whisper-cli`])), '/opt/homebrew/bin/whisper-cli', '/usr/local/bin/whisper-cli'].filter(Boolean).find((c) => existsSync(c));
  const model = (process.env.WHISPER_MODEL && existsSync(process.env.WHISPER_MODEL) && process.env.WHISPER_MODEL)
    || [`${HOME}/.cache/whisper.cpp`, 'models', '/opt/homebrew/share/whisper-cpp'].flatMap((d) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith('.bin') && !f.startsWith('for-tests')).sort().map((f) => `${d}/${f}`) : []))[0];
  return cli && model ? {jenis: 'whisper', cli, model} : null;
};
const whisperKata = (ff, p, file, bahasa) => {
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'kreatorlab-dengar-'));
  try {
    const wav = path.join(tmp, 'a.wav');
    if (spawnSync(ff, ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, '-ar', '16000', '-ac', '1', wav]).status !== 0) return null;
    spawnSync(p.cli, ['-m', p.model, '-f', wav, '-l', bahasa, '-ml', '1', '-sow', '-ojf', '-of', path.join(tmp, 'w')], {stdio: 'ignore', windowsHide: true});
    const j = JSON.parse(readFileSync(path.join(tmp, 'w.json'), 'utf8'));
    const kata = j.transcription.map((s) => ({w: s.text.trim(), a: s.offsets.from / 1000, b: s.offsets.to / 1000})).filter((x) => /[\p{L}\p{N}]/u.test(x.w));
    return kata.length ? kata : null;
  } catch { return null; } finally { rmSync(tmp, {recursive: true, force: true}); }
};
// whisper: cocokkan kata yang terdengar dengan kata naskah (urut), lalu ambil [akhir giliran i, awal giliran i+1]
const cocokBatas = (dengar, bagian, huruf) => {
  if (!dengar) return null;
  const E = bagian.flatMap((t, g) => t.split(/\s+/).map(huruf).filter(Boolean).map((w) => ({w, g})));
  const H = dengar.map((x) => ({...x, k: huruf(x.w)})).filter((x) => x.k);
  if (!E.length || !H.length) return null;
  const mirip = (x, y) => { if (x === y) return 1; if (x.length > 3 && y.length > 3 && (x.startsWith(y.slice(0, 4)) || x.endsWith(y.slice(-4)))) return 0.5; return -0.6; };
  const n = E.length, m = H.length; const S = Array.from({length: n + 1}, () => new Float32Array(m + 1)); const T = Array.from({length: n + 1}, () => new Uint8Array(m + 1));
  for (let i = 1; i <= n; i++) { S[i][0] = -0.4 * i; T[i][0] = 1; } for (let j = 1; j <= m; j++) { S[0][j] = -0.4 * j; T[0][j] = 2; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) { const d = S[i - 1][j - 1] + mirip(E[i - 1].w, H[j - 1].k), u = S[i - 1][j] - 0.4, l = S[i][j - 1] - 0.4; if (d >= u && d >= l) { S[i][j] = d; T[i][j] = 0; } else if (u >= l) { S[i][j] = u; T[i][j] = 1; } else { S[i][j] = l; T[i][j] = 2; } }
  const giliranKata = new Array(m).fill(-1); let kena = 0;
  for (let i = n, j = m; i > 0 || j > 0;) { const t = T[i][j]; if (i > 0 && j > 0 && t === 0) { if (mirip(E[i - 1].w, H[j - 1].k) > 0) { giliranKata[j - 1] = E[i - 1].g; kena++; } i--; j--; } else if (i > 0 && (t === 1 || j === 0)) i--; else j--; }
  if (kena / n < 0.6) return null;
  const batas = [];
  for (let g = 0; g < bagian.length - 1; g++) {
    const awal = giliranKata.findIndex((x) => x > g); // kata pertama giliran berikutnya
    let akhir = -1; for (let j = 0; j < awal; j++) if (giliranKata[j] >= 0) akhir = j; // kata terakhir yang dikenali sebelum itu
    if (awal <= 0 || akhir < 0 || giliranKata[akhir] > g) return null;
    batas.push([H[akhir].b, H[awal].a]);
  }
  return batas;
};
// Motion Graphics: penyelaras naskah (teks diketahui) → waktu tiap kata + seberapa cocok teks itu dengan suaranya
const ingatSelaras = new Map();
const ctcSelaras = (p, file, bagian) => {
  const kunci = file + '\n' + bagian.join('\n');
  if (ingatSelaras.has(kunci)) return ingatSelaras.get(kunci);
  const tmp = mkdtempSync(path.join(os.tmpdir(), 'kreatorlab-selaras-'));
  let hasil = null;
  try {
    const teks = path.join(tmp, 't.txt'); const keluar = path.join(tmp, 'w.json'); writeFileSync(teks, bagian.join('\n') + '\n');
    const r = spawnSync(p.py[0], [...p.py[1], p.skrip, path.resolve(file), teks, '--out', keluar], {stdio: 'ignore', windowsHide: true, env: {...process.env, VY_NO_DOWNLOAD: '1'}});
    const j = r.status === 0 ? JSON.parse(readFileSync(keluar, 'utf8')) : null;
    if (j?.method === 'ctc-forced-alignment' && j.words?.length) hasil = {kata: j.words, cocok: j.words.reduce((n, w) => n + (w.conf ?? 0), 0) / j.words.length};
  } catch {} finally { rmSync(tmp, {recursive: true, force: true}); }
  ingatSelaras.set(kunci, hasil); return hasil;
};
// batas giliran menurut jumlah huruf (pemenggalan kata penyelaras boleh beda dari naskah, hurufnya tidak)
const ctcBatas = (p, file, bagian, huruf) => {
  const j = ctcSelaras(p, file, bagian);
  if (!j || j.cocok < 0.55) return null;
  const batas = []; let hitung = 0; let k = 0; let target = 0;
  for (let g = 0; g < bagian.length - 1; g++) {
    target += huruf(bagian[g]).length;
    while (k < j.kata.length && hitung < target) hitung += huruf(j.kata[k++].word).length;
    if (hitung !== target || k <= 0 || k >= j.kata.length) return null; // kata penyelaras tidak pas dengan batas giliran
    batas.push([j.kata[k - 1].end, j.kata[k].start]);
  }
  return batas;
};

// ------------------------------------------------------------------------------------------------ perintah
const main = async () => {
  if (cmd === 'cek') {
    const k = readKey();
    if (!k) die(1, 'BELUM TERSAMBUNG: belum ada kunci API ElevenLabs di komputer ini.');
    const s = await subscription(k.key);
    if (s.ok) die(0, `ELEVENLABS TERSAMBUNG · paket ${s.tier} · sisa ±${fmt(s.sisa)} kredit dari ${fmt(s.batas)} · kunci ${mask(k.key)} (${k.dari === KEY_FILE ? 'tersimpan' : k.dari})`);
    if (s.status === 401 && !/permission/i.test(s.code + s.msg)) die(6, ...failLine(s));
    if (s.net) die(4, ...failLine(s));
    const v = await voices(k.key); // kunci terbatas tanpa izin baca akun: cukup bisa membaca suara
    if (v.ok) die(0, `ELEVENLABS TERSAMBUNG · ${v.list.length} suara · sisa kredit tidak terbaca (izin kunci terbatas) · kunci ${mask(k.key)}`);
    die(exitFor(v), ...failLine(v));
  }
  if (cmd === 'kunci') {
    const key = (pos[0] ?? '').trim();
    if (!/^[A-Za-z0-9_\-]{20,}$/.test(key)) die(2, 'Pakai: suara.mjs kunci <API-key ElevenLabs> (dari elevenlabs.io › Developers › API Keys).');
    const v = await voices(key);
    if (!v.ok) die(exitFor(v), ...failLine(v), 'Kunci TIDAK disimpan.');
    mkdirSync(path.dirname(KEY_FILE), {recursive: true, mode: 0o700});
    writeFileSync(KEY_FILE, JSON.stringify({key, tersimpan: new Date().toISOString()}, null, 1) + '\n', {mode: 0o600});
    try { chmodSync(KEY_FILE, 0o600); } catch {}
    const s = await subscription(key);
    die(0, `ELEVENLABS TERSAMBUNG · kunci ${mask(key)} disimpan di ${KEY_FILE} · ${v.list.length} suara${s.ok ? ` · sisa ±${fmt(s.sisa)} kredit` : ''}`);
  }
  if (cmd === 'lepas') {
    if (existsSync(KEY_FILE)) { unlinkSync(KEY_FILE); die(0, `KUNCI DIHAPUS dari ${KEY_FILE}.`); }
    die(0, 'Tidak ada kunci tersimpan.' + (process.env.ELEVENLABS_API_KEY ? ' (ELEVENLABS_API_KEY masih ada di lingkungan.)' : ''));
  }
  if (cmd === 'daftar') {
    const k = readKey(); if (!k) die(1, 'BELUM TERSAMBUNG: belum ada kunci API ElevenLabs.');
    const v = await voices(k.key); if (!v.ok) die(exitFor(v), ...failLine(v));
    const q = typeof flags.cari === 'string' ? flags.cari.toLowerCase() : '';
    const rows = v.list.map((x) => ({nama: x.name, id: x.voice_id, kategori: x.category, ...(x.labels ?? {}), keterangan: (x.description ?? '').replace(/\s+/g, ' ').slice(0, 90)}))
      .filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q));
    if (flags.json) die(0, JSON.stringify(rows, null, 1));
    die(0, `SUARA DI AKUN: ${rows.length}${q ? ` (cari "${q}")` : ''}`, ...rows.map((r) => `- ${r.nama} · ${[r.gender, r.age, r.accent, r.use_case ?? r.descriptive, r.kategori].filter(Boolean).join(', ')} · id ${r.id}${r.keterangan ? ' · ' + r.keterangan : ''}`));
  }
  if (cmd === 'rencana' || cmd === 'buat') {
    const file = pos[0];
    if (!file || !existsSync(file)) die(2, `Pakai: suara.mjs ${cmd} <naskah.txt> …`);
    const N = parseNaskah(readFileSync(file, 'utf8'));
    if (!N.turns.length) die(2, 'GAGAL: tidak ada baris yang dibaca di naskah ini.');
    if (N.masalah.length) die(2, 'GAGAL: ' + N.masalah.join('; ') + ' — lengkapi naskahnya dulu.');
    const chunks = chunksOf(N.turns);
    const summary = [`NASKAH: ${Object.keys(N.speakers).length} suara · ${fmt(N.karakter)} karakter · ±${fmt(N.karakter)} kredit (±1 per karakter) · ${chunks.length} permintaan`,
      ...Object.entries(N.speakers).map(([w, s]) => `- ${w}: ${s.baris} giliran, ${fmt(s.karakter)} karakter${N.ciri[w] ? ' — ' + N.ciri[w] : ''}`)];
    if (cmd === 'rencana') {
      if (flags.tulis) {
        const dest = flags.tulis; let cur = {};
        try { cur = JSON.parse(readFileSync(dest, 'utf8')); } catch {}
        const suara = {};
        for (const w of Object.keys(N.speakers)) suara[w] = {id: cur.suara?.[w]?.id ?? null, nama: cur.suara?.[w]?.nama ?? null, ciri: N.ciri[w] ?? cur.suara?.[w]?.ciri ?? ''};
        mkdirSync(path.dirname(path.resolve(dest)), {recursive: true});
        writeFileSync(dest, JSON.stringify({model: cur.model ?? MODEL, suara}, null, 1) + '\n');
        summary.push(`Templat pilihan suara: ${dest} (isi "id" + "nama" tiap tokoh dari \`suara.mjs daftar\`).`);
      }
      if (flags.json) die(0, JSON.stringify({speakers: N.speakers, ciri: N.ciri, karakter: N.karakter, permintaan: chunks.length, giliran: N.turns}, null, 1));
      die(0, ...summary);
    }
    // ---- buat
    const dest = pos[1];
    if (!dest || !/\.(mp3|wav)$/i.test(dest)) die(2, 'Pakai: suara.mjs buat <naskah> <keluar.mp3|.wav> --suara <suara.json> [--ya]');
    if (existsSync(dest)) die(2, `GAGAL: ${dest} sudah ada; pilih nama baru (file suara lama tidak ditimpa).`);
    if (typeof flags.suara !== 'string' || !existsSync(flags.suara)) die(2, 'GAGAL: --suara <suara.json> belum ada. Buat dengan `suara.mjs rencana <naskah> --tulis input/suara.json`, lalu isi id suaranya.');
    const pilih = JSON.parse(readFileSync(flags.suara, 'utf8'));
    const model = typeof flags.model === 'string' ? flags.model : pilih.model ?? MODEL;
    const kurang = Object.keys(N.speakers).filter((w) => !pilih.suara?.[w]?.id);
    if (kurang.length) die(2, `GAGAL: belum ada suara untuk ${kurang.join(', ')} di ${flags.suara}.`);
    const k = readKey(); if (!k) die(1, 'BELUM TERSAMBUNG: belum ada kunci API ElevenLabs.');
    const s = await subscription(k.key);
    if (s.net) die(4, ...failLine(s));
    if (s.ok && s.sisa < N.karakter) die(5, `KREDIT KURANG: naskah ini butuh ±${fmt(N.karakter)} kredit, sisa di akun ±${fmt(s.sisa)}.`);
    if (!flags.ya) die(3, `PERLU PERSETUJUAN: ±${fmt(N.karakter)} kredit dari akun ElevenLabs pembeli${s.ok ? ` (sisa ±${fmt(s.sisa)})` : ''}. Setelah pembeli setuju, jalankan lagi dengan --ya.`, ...summary.slice(1).map((l) => l + ` → ${pilih.suara[l.slice(2, l.indexOf(':'))]?.nama ?? ''}`));
    const ff = chunks.length > 1 || dest.toLowerCase().endsWith('.wav') ? ffmpegBin() : null;
    if ((chunks.length > 1 || dest.toLowerCase().endsWith('.wav')) && !ff) die(1, 'GAGAL: perlu ffmpeg untuk menyambung potongan (jalankan setup-tools), atau keluarkan sebagai .mp3.');
    const tmp = mkdtempSync(path.join(os.tmpdir(), 'kreatorlab-suara-'));
    const parts = [];
    try {
      for (const [i, ch] of chunks.entries()) {
        const voicesIn = [...new Set(ch.map((p) => p.who))];
        const r = voicesIn.length === 1
          ? await api(k.key, 'POST', `/v1/text-to-speech/${encodeURIComponent(pilih.suara[voicesIn[0]].id)}?output_format=mp3_44100_128`, {text: ch.map((p) => p.text).join(' '), model_id: model}, {audio: true})
          : await api(k.key, 'POST', '/v1/text-to-dialogue?output_format=mp3_44100_128', {inputs: ch.map((p) => ({text: p.text, voice_id: pilih.suara[p.who].id})), model_id: model}, {audio: true});
        if (!r.ok) die(exitFor(r), ...failLine(r), i ? `(${i} dari ${chunks.length} potongan sudah jadi; belum ada file yang ditulis)` : '');
        const f = path.join(tmp, `p${String(i).padStart(3, '0')}.mp3`); writeFileSync(f, r.data); parts.push(f);
      }
      let dur = null;
      if (parts.length === 1 && !ff) { mkdirSync(path.dirname(path.resolve(dest)), {recursive: true}); writeFileSync(dest, readFileSync(parts[0])); }
      else {
        const pcm = Buffer.concat(parts.flatMap((p, i) => [decode(ff, p, {trim: parts.length > 1}), ...(i < parts.length - 1 ? [silence(0.35)] : [])]));
        dur = pcm.length / 2 / SR; writeAudio(ff, pcm, dest);
      }
      writeFileSync(dest.replace(/\.(mp3|wav)$/i, '.suara.json'), JSON.stringify({model, suara: pilih.suara, karakter: N.karakter, potongan: parts.length, naskah: path.basename(file), dibuat: new Date().toISOString()}, null, 1) + '\n');
      die(0, `VO SIAP: ${dest}${dur ? ` · ${dur.toFixed(1)} dtk` : ''} · ${fmt(N.karakter)} karakter · ${Object.keys(N.speakers).length} suara · ${parts.length} permintaan`);
    } finally { rmSync(tmp, {recursive: true, force: true}); }
  }
  if (cmd === 'tempel') {
    const file = pos[0];
    if (!file || !existsSync(file)) die(2, 'Pakai: suara.mjs tempel <naskah.txt> [--giliran] [--polos] [--json]');
    const N = parseNaskah(readFileSync(file, 'utf8'));
    if (!N.turns.length) die(2, 'GAGAL: tidak ada baris yang dibaca di naskah ini.');
    if (N.masalah.length) die(2, 'GAGAL: ' + N.masalah.join('; ') + ' — lengkapi naskahnya dulu.');
    const polos = !!flags.polos;
    const bersih = (t) => (polos ? tanpaTag(t) : t);
    const pad = (i) => String(i + 1).padStart(2, '0');
    const urut = Object.keys(N.speakers);
    const banyak = urut.length > 1;
    const perGiliran = banyak && !!flags.giliran;
    const giliran = N.turns.map((t, i) => ({no: pad(i), siapa: namaTokoh(t.who), berkas: `${pad(i)}-${slugTokoh(t.who)}.mp3`, teks: bersih(t.text)})).filter((k) => k.teks);
    // satu kotak per tokoh: giliran tokoh itu berurutan, dipisah satu baris kosong (jeda yang dipakai `susun` untuk memotong)
    const tokoh = urut.map((w, i) => ({no: String(i + 1), siapa: namaTokoh(w), ciri: N.ciri[w] ?? '', berkas: `${slugTokoh(w)}.mp3`, giliran: giliran.filter((k) => k.siapa === namaTokoh(w)).map((k) => k.no),
      teks: giliran.filter((k) => k.siapa === namaTokoh(w)).map((k) => k.teks).join('\n\n')}));
    const karakter = giliran.reduce((n, k) => n + k.teks.length, 0);
    if (flags.json) die(0, JSON.stringify({tokoh, giliran, karakter}, null, 1));
    const pagar = (t) => { const f = '`'.repeat(Math.max(3, ...[...t.matchAll(/`+/g)].map((m) => m[0].length + 1))); return [f + 'text', t, f]; };
    const jumlah = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam'][urut.length] ?? String(urut.length);
    const kotakN = perGiliran ? giliran.length : tokoh.length;
    const L = [`TEMPEL SIAP: ${urut.length} suara · ${kotakN} kotak · ${fmt(karakter)} karakter${polos ? ' · tanpa aba-aba ekspresi' : ''} — teruskan semua baris di bawah garis ke pembeli apa adanya (kotak kode tetap kotak kode: tiap kotak punya tombol salin sendiri).`
      + (banyak && !perGiliran ? ` File yang kembali (${urut.length}, satu per tokoh) → \`suara.mjs susun\`.` : perGiliran ? ' Potongan bernomor yang kembali → `suara.mjs gabung`.' : ''), '---'];
    const BATAS = 4800; // Eleven v3 di situs: 5.000 karakter sekali generate
    if (!banyak) {
      L.push(polos ? '👉 **Teks bersih untuk situs suaramu:**' : '👉 **Tempel ke ElevenLabs:**', '',
        ...(polos ? ['Salin kotak di bawah, buat suaranya, unduh, lalu kirim filenya ke sini.']
          : ['1. Buka **Text to Speech**, pilih model **Eleven v4** (atau v3).', '2. Tekan tombol salin di kotak di bawah, tempel, pilih suaranya.', '3. Generate, unduh MP3-nya, kirim ke sini.']),
        ...(tokoh[0].ciri ? ['', `Suara yang cocok: ${tokoh[0].ciri}.`] : []), '', ...pagar(giliran.map((k) => k.teks).join('\n')));
      if (!polos && karakter > BATAS) L.push('', `Naskahnya panjang (${fmt(karakter)} karakter). Kalau ElevenLabs menolak, pakai model Eleven v4, atau buat dua kali (separuh awal, lalu sisanya) dan kirim dua filenya urut.`);
    } else if (!perGiliran) {
      L.push(polos ? `👉 **Teks bersih per tokoh** (${urut.length} suara, ${urut.length} kali salin)` : `👉 **Tempel ke ElevenLabs** (${urut.length} suara, ${urut.length} kali salin)`, '',
        polos ? 'Untuk tiap tokoh di bawah: tekan tombol salin di kotaknya, tempel di situs suaramu, pilih suara tokoh itu, buat, lalu unduh.'
          : 'Untuk tiap tokoh di bawah: buka **Text to Speech**, pilih model **Eleven v4** (atau v3), pilih suaranya, tekan tombol salin di kotaknya, tempel, Generate, lalu unduh MP3-nya.',
        `Kirim ${jumlah} file itu ke sini sekaligus. Aku yang memotong dan menyusunnya sesuai urutan naskah.`,
        'Baris kosong di dalam kotak jangan dihapus: itu jeda antargiliran.');
      for (const t of tokoh) L.push('', `**${t.no} · ${t.siapa}**${t.ciri ? ` — suara: ${t.ciri}` : ''}`, ...pagar(t.teks));
      const panjang = tokoh.filter((t) => t.teks.length > BATAS);
      if (!polos && panjang.length) L.push('', `Bagian ${panjang.map((t) => t.siapa).join(' dan ')} panjang (lebih dari ${fmt(BATAS)} karakter). Kalau ElevenLabs menolak, pakai model Eleven v4.`);
    } else {
      const contoh = giliran.slice(0, 2).map((k) => '`' + k.berkas + '`').join(', ');
      L.push(polos ? `👉 **Teks bersih per giliran** (${urut.length} suara, ${giliran.length} kotak)` : `👉 **Tempel ke ElevenLabs, per giliran** (${urut.length} suara, ${giliran.length} kotak)`, '',
        `Buat tiap kotak dengan suara tokohnya, simpan pakai nomornya (${contoh}, …), lalu kirim semuanya ke sini. Aku yang menyambungnya.`, '',
        'Suaranya:', ...tokoh.map((x) => `- **${x.siapa}**${x.ciri ? `: ${x.ciri}` : ''} (kotak ${x.giliran.join(', ')})`));
      for (const k of giliran) L.push('', `**${k.no} · ${k.siapa}**`, ...pagar(k.teks));
    }
    die(0, ...L);
  }
  if (cmd === 'susun') {
    // satu file per tokoh (hasil `tempel`) → dipotong per giliran → disusun lagi sesuai urutan naskah
    const [dest, ...args0] = pos;
    const PAKAI = 'Pakai: suara.mjs susun <keluar.wav|.mp3> <file per tokoh… | folder> --naskah <naskah> [nama=file …] [--jeda 0.45] [--bahasa id] [--tanpa-kata]';
    if (!dest || !/\.(mp3|wav)$/i.test(dest) || !args0.length || typeof flags.naskah !== 'string') die(2, PAKAI);
    if (existsSync(dest)) die(2, `GAGAL: ${dest} sudah ada; pilih nama baru.`);
    if (!existsSync(flags.naskah)) die(2, `GAGAL: naskah tidak ada: ${flags.naskah}`);
    const N = parseNaskah(readFileSync(flags.naskah, 'utf8'));
    if (!N.turns.length) die(2, 'GAGAL: tidak ada baris yang dibaca di naskah ini.');
    const urut = Object.keys(N.speakers);
    const AUDIO = /\.(mp3|wav|m4a|aac|ogg|opus|flac|aiff?)$/i;
    const pasti = {}; const bebas = [];
    for (const a of args0) {
      const m = a.match(/^([^=]+)=(.+)$/);
      if (m && !existsSync(a)) { const w = urut.find((u) => slugTokoh(u) === slugTokoh(m[1])); if (!w) die(2, `GAGAL: tokoh "${m[1]}" tidak ada di naskah (ada: ${urut.map(namaTokoh).join(', ')}).`); pasti[w] = m[2]; }
      else if (existsSync(a) && statSync(a).isDirectory()) bebas.push(...readdirSync(a).filter((x) => AUDIO.test(x)).sort(natural).map((x) => path.join(a, x)));
      else bebas.push(a);
    }
    const hilang = [...Object.values(pasti), ...bebas].filter((f) => !existsSync(f)); if (hilang.length) die(2, 'GAGAL: file tidak ada: ' + hilang.join(', '));
    if (Object.keys(pasti).length + bebas.length !== urut.length) die(2, `GAGAL: naskah ini punya ${urut.length} suara (${urut.map(namaTokoh).join(', ')}), tapi file yang diberikan ${Object.keys(pasti).length + bebas.length}. Satu file per tokoh; potongan per giliran yang bernomor disambung dengan \`gabung\`.`);
    const ff = ffmpegBin(); if (!ff) die(1, 'GAGAL: perlu ffmpeg (jalankan setup-tools).');
    const gap = Number(flags.jeda ?? 0.45);
    const bahasa = typeof flags.bahasa === 'string' ? flags.bahasa : 'id';
    const teksTokoh = (w) => N.turns.filter((t) => t.who === w).map((t) => tanpaTag(t.text));
    const huruf = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
    // ---- dengar tiap file sekali
    const semua = [...Object.values(pasti), ...bebas];
    const A = Object.fromEntries(semua.map((f) => { const pcm = decode(ff, f, {level: true}); return [f, {pcm, ...selubung(pcm)}]; }));
    for (const f of semua) if (!A[f].bicara) die(2, `GAGAL: ${path.basename(f)} tidak berisi suara.`);
    const pengenal = flags['tanpa-kata'] ? null : cariPengenal();
    const dengar = {}; // whisper: kata yang terdengar di tiap file (sekali per file)
    if (pengenal?.jenis === 'whisper') for (const f of semua) dengar[f] = whisperKata(ff, pengenal, f, bahasa);
    // ---- file mana milik siapa
    const sisaTokoh = urut.filter((w) => !pasti[w]); const milik = {...pasti}; const caraMilik = Object.fromEntries(Object.keys(pasti).map((w) => [w, 'disebut']));
    let sisaFile = [...bebas];
    for (const w of [...sisaTokoh].sort((a, b) => slugTokoh(b).length - slugTokoh(a).length)) { // nama file menyebut tokohnya
      const kena = sisaFile.filter((f) => slugTokoh(path.basename(f).replace(/\.[^.]+$/, '')).includes(slugTokoh(w)));
      if (kena.length === 1) { milik[w] = kena[0]; caraMilik[w] = 'nama file'; sisaFile = sisaFile.filter((f) => f !== kena[0]); }
    }
    let raguMilik = false;
    const belum = sisaTokoh.filter((w) => !milik[w]);
    if (belum.length) {
      const permutasi = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => permutasi([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
      const nilai = (f, w) => {
        if (pengenal?.jenis === 'ctc') return ctcSelaras(pengenal, f, teksTokoh(w))?.cocok ?? null;
        if (dengar[f]) { const e = teksTokoh(w).join(' ').split(/\s+/).map(huruf).filter(Boolean); const h = new Set(dengar[f].map((x) => huruf(x.w))); return e.length ? e.filter((x) => h.has(x)).length / e.length : 0; }
        return null;
      };
      const laju = (f, w) => Math.log(Math.max(1, huruf(teksTokoh(w).join('')).length) / Math.max(0.2, A[f].bicara));
      const skor = permutasi(sisaFile).map((p) => {
        const cocok = belum.map((w, i) => nilai(p[i], w));
        if (cocok.every((x) => x !== null)) return {p, s: cocok.reduce((a, b) => a + b, 0) / cocok.length, cara: 'isi suara'};
        const l = urut.map((w) => laju(milik[w] ?? p[belum.indexOf(w)], w)); const m = l.reduce((a, b) => a + b, 0) / l.length; // laju bicara tiap tokoh mestinya mirip
        return {p, s: -Math.sqrt(l.reduce((a, b) => a + (b - m) ** 2, 0) / l.length), cara: 'panjang suara'};
      }).sort((a, b) => b.s - a.s);
      belum.forEach((w, i) => { milik[w] = skor[0].p[i]; caraMilik[w] = skor[0].cara; });
      if (skor[1] && (skor[0].cara === 'isi suara' ? skor[0].s < 0.5 || skor[0].s - skor[1].s < 0.15 : skor[0].s - skor[1].s < 0.12)) raguMilik = true;
      if (belum.length === 1 && Object.keys(milik).length === urut.length && skor.length === 1) raguMilik = false;
    }
    // ---- potong tiap file per giliran
    const potong = {}; const ragu = []; const caraPotong = new Set();
    for (const w of urut) {
      const f = milik[w]; const a = A[f]; const bagian = teksTokoh(w);
      let titik = null; let cara = 'jeda';
      if (bagian.length > 1 && pengenal) {
        const batas = pengenal.jenis === 'ctc' ? ctcBatas(pengenal, f, bagian, huruf) : cocokBatas(dengar[f], bagian, huruf);
        if (batas) { titik = batas.map(([ta, tb]) => jedaDekat(a, ta, tb)); cara = pengenal.jenis === 'ctc' ? 'waktu kata' : 'kata terdengar'; }
        else ragu.push(`${namaTokoh(w)}: kata di ${path.basename(f)} tidak cocok dengan teks tokoh ini (salah file, atau kata-katanya diubah?)`);
      }
      if (bagian.length === 1 && pengenal?.jenis === 'ctc' && (ctcSelaras(pengenal, f, bagian)?.cocok ?? 1) < 0.55) ragu.push(`${namaTokoh(w)}: kata di ${path.basename(f)} tidak cocok dengan teks tokoh ini (salah file?)`);
      let yakin = true;
      if (bagian.length > 1 && !titik) { const r = jedaMenurutPanjang(a, bagian.map((t) => Math.max(1, huruf(t).length))); titik = r.titik; yakin = r.yakin; }
      if (bagian.length > 1) caraPotong.add(cara);
      if (!yakin) ragu.push(`${namaTokoh(w)}: batas antargiliran tidak jelas di ${path.basename(f)}`);
      const tepi = [a.awal, ...(titik ?? []), a.akhir];
      potong[w] = bagian.map((_, i) => rapikan(a, tepi[i], tepi[i + 1]));
      if (potong[w].some((b) => b.length < SR * 2 * 0.12)) ragu.push(`${namaTokoh(w)}: ada giliran yang hampir kosong di ${path.basename(f)}`);
    }
    if (raguMilik) ragu.unshift('belum pasti file mana milik tokoh mana (panjang/isi suaranya mirip): pastikan ke pembeli, lalu ulangi dengan `nama=file`');
    // ---- susun sesuai urutan naskah
    const hitung = Object.fromEntries(urut.map((w) => [w, 0])); const baris = []; const isi = [silence(0.3)];
    N.turns.forEach((t, i) => { const b = potong[t.who][hitung[t.who]++]; isi.push(b, silence(i < N.turns.length - 1 ? gap : 0.4));
      baris.push(`${String(i + 1).padStart(2)}. ${namaTokoh(t.who)} · ${(b.length / 2 / SR).toFixed(1)} dtk · ${tanpaTag(t.text).replace(/\n/g, ' ').slice(0, 56)}`); });
    const pcm = Buffer.concat(isi);
    writeAudio(ff, pcm, dest);
    const kepala = `${dest} · ${(pcm.length / 2 / SR).toFixed(1)} dtk · ${urut.length} suara · ${N.turns.length} giliran · dipotong menurut ${[...caraPotong].join(' + ') || 'satu giliran per tokoh'}`;
    die(0, ragu.length ? `SUSUN PERLU DICEK: ${kepala}` : `SUSUN SIAP: ${kepala}`,
      ...(ragu.length ? [...ragu.map((r) => '! ' + r), pengenal ? 'File tetap ditulis. Cek urutannya saat waktu kata naskah penuh dibaca; kalau kacau, minta pembeli membuat ulang per giliran (`tempel --giliran`).'
        : 'File tetap ditulis, dipotong menurut jeda saja. Siapkan pembaca waktu kata (Motion Graphics: `npm run align -- --setup`; Motion 3D: `node <skill>/scripts/setup-whisper.mjs`), lalu ulangi `susun` dengan nama keluaran baru.'] : []),
      'File → tokoh:', ...urut.map((w) => `- ${namaTokoh(w)} ← ${path.basename(milik[w])} (${caraMilik[w]})`), 'Giliran:', ...baris);
  }
  if (cmd === 'gabung') {
    const [dest, ...files0] = pos;
    if (!dest || !files0.length) die(2, 'Pakai: suara.mjs gabung <keluar.wav> <potongan…> [--jeda 0.45] [--naskah <naskah>]');
    if (existsSync(dest)) die(2, `GAGAL: ${dest} sudah ada; pilih nama baru.`);
    const files = files0.flatMap((f) => (existsSync(f) && statSync(f).isDirectory() ? readdirSync(f).filter((x) => /\.(mp3|wav|m4a|aac|ogg|opus|flac|aiff?)$/i.test(x)).map((x) => path.join(f, x)) : [f])).sort(natural);
    const hilang = files.filter((f) => !existsSync(f)); if (hilang.length) die(2, 'GAGAL: file tidak ada: ' + hilang.join(', '));
    const ff = ffmpegBin(); if (!ff) die(1, 'GAGAL: perlu ffmpeg (jalankan setup-tools).');
    const gap = Number(flags.jeda ?? 0.45);
    const bufs = files.map((f) => decode(ff, f, {trim: true, level: true}));
    const pcm = Buffer.concat([silence(0.3), ...bufs.flatMap((b, i) => [b, silence(i < bufs.length - 1 ? gap : 0.4)])]);
    writeAudio(ff, pcm, dest);
    const lines = [`GABUNG SIAP: ${dest} · ${(pcm.length / 2 / SR).toFixed(1)} dtk · ${files.length} potongan (urutan di bawah)`,
      ...files.map((f, i) => `${String(i + 1).padStart(2)}. ${path.basename(f)} · ${(bufs[i].length / 2 / SR).toFixed(1)} dtk`)];
    if (typeof flags.naskah === 'string' && existsSync(flags.naskah)) {
      const N = parseNaskah(readFileSync(flags.naskah, 'utf8'));
      lines.push(`Giliran bicara di naskah (${N.turns.length}) — cocokkan dengan urutan file:`, ...N.turns.map((t, i) => `${String(i + 1).padStart(2)}. ${t.who}: ${t.text.replace(/\[[^\]]*\]\s*/g, '').slice(0, 60)}`));
    }
    die(0, ...lines);
  }
  die(2, readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).slice(0, 25).map((l) => l.slice(3)).join('\n'));
};
main().catch((e) => die(1, 'GAGAL: ' + (e?.message ?? e)));
