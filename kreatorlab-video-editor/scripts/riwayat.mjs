#!/usr/bin/env node
// Kreatorlab — riwayat revisi proyek: cadangan sebelum tiap revisi, dan "balikin yang tadi".
//   node <skill>/scripts/riwayat.mjs simpan   <proyek> "<kalimat revisi pembeli>"
//   node <skill>/scripts/riwayat.mjs daftar   <proyek>
//   node <skill>/scripts/riwayat.mjs pulihkan <proyek> [nomor]     (tanpa nomor: versi terbaru yang beda dari sekarang)
// "Balikin yang tadi" = langsung `pulihkan`, TANPA `simpan` dulu (pulihkan menyimpan keadaan sekarang sendiri).
// Menyimpan file sumber proyek ke <proyek>/.riwayat/NNN/ (+ catatan.json). Dilewati: node_modules, out, .riwayat,
// cache/hasil build, dan file > 25 MB (video/footage mentah tidak diubah oleh revisi). `pulihkan` menyimpan keadaan
// sekarang dulu sebagai versi baru, jadi pemulihan sendiri juga bisa dibatalkan. Node bawaan saja, tanpa paket.
import fs from 'node:fs';
import path from 'node:path';

// + folder hasil render Video Editor (chunks, stills, tmp_audio): dibuat ulang saat render, bukan sumber revisi
const LEWAT = new Set(['node_modules', 'out', '.riwayat', '.cache', '.remotion', 'dist', 'build', '.git', '.DS_Store', '__pycache__', '.venv', 'chunks', 'stills', 'tmp_audio', 'remotion']);
const MAKS = 25 * 1024 * 1024;
// file turunan Video Editor (dibuat ulang dari footage saat render), bukan sumber revisi
// (termasuk cap cache .cut.hash/.mix.hash: kalau ikut dipulihkan, renderer mengira audio lama masih cocok)
const TURUNAN = /^(audio16k|voice48k|voice_cut|mix)\.wav$|^(source|preview)\.mp4$|^video_.*\.mp4$|^concat_range_.*\.txt$|^\.(cut|mix)\.hash$|^(mix_info\.json|cut_graph\.txt)$|\.bak$/;
const [perintah, proyekArg, ...sisa] = process.argv.slice(2);
const pakai = () => {
  console.error('pakai: riwayat.mjs simpan <proyek> "<catatan>" | daftar <proyek> | pulihkan <proyek> [nomor]');
  process.exit(2);
};
if (!perintah || !proyekArg) pakai();
const proyek = path.resolve(proyekArg);
if (!fs.existsSync(proyek) || !fs.statSync(proyek).isDirectory()) { console.error(`RIWAYAT GAGAL: folder ${proyek} tidak ada`); process.exit(1); }
const akar = path.join(proyek, '.riwayat');

/** Semua file sumber proyek (path relatif, pemisah '/'). */
function daftarFile() {
  const hasil = [];
  const jalan = (dir, rel) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (LEWAT.has(e.name)) continue;
      const p = path.join(dir, e.name), r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) jalan(p, r);
      else if (e.isFile() && !TURUNAN.test(e.name) && fs.statSync(p).size <= MAKS) hasil.push(r);
    }
  };
  jalan(proyek, '');
  return hasil.sort();
}

function versi() {
  if (!fs.existsSync(akar)) return [];
  return fs.readdirSync(akar).filter((n) => /^\d{3}$/.test(n)).sort().map((n) => {
    let catatan = {};
    try { catatan = JSON.parse(fs.readFileSync(path.join(akar, n, 'catatan.json'), 'utf8')); } catch {}
    return { n, ...catatan };
  });
}

function simpan(catatan) {
  const ada = versi();
  const n = String((ada.length ? Number(ada.at(-1).n) : 0) + 1).padStart(3, '0');
  const tujuan = path.join(akar, n, 'file');
  const files = daftarFile();
  for (const r of files) {
    const ke = path.join(tujuan, ...r.split('/'));
    fs.mkdirSync(path.dirname(ke), { recursive: true });
    fs.copyFileSync(path.join(proyek, ...r.split('/')), ke);
  }
  fs.writeFileSync(path.join(akar, n, 'catatan.json'), JSON.stringify({ catatan, waktu: new Date().toISOString(), file: files }, null, 1));
  console.log(`RIWAYAT TERSIMPAN ${n}: ${files.length} file · "${catatan}"`);
  return n;
}

if (perintah === 'simpan') {
  simpan(sisa.join(' ').trim() || 'tanpa catatan');
} else if (perintah === 'daftar') {
  const ada = versi();
  if (!ada.length) console.log('Belum ada riwayat.');
  const jam = (w) => { const d = new Date(w); return isNaN(d) ? '' : d.toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }); };
  for (const v of ada) console.log(`${v.n}  ${jam(v.waktu)}  ${v.catatan ?? ''}`);
} else if (perintah === 'pulihkan') {
  const ada = versi();
  if (!ada.length) { console.error('RIWAYAT GAGAL: belum ada versi yang disimpan'); process.exit(1); }
  // Sama persis dengan keadaan proyek sekarang? (daftar file + isi tiap file)
  const sekarang = daftarFile();
  const sama = (v) => Array.isArray(v.file) && v.file.length === sekarang.length && v.file.every((r, i) => r === sekarang[i]
    && fs.readFileSync(path.join(akar, v.n, 'file', ...r.split('/'))).equals(fs.readFileSync(path.join(proyek, ...r.split('/')))));
  // Tanpa nomor: versi terbaru yang BERBEDA dari sekarang. Jadi "balikin" tetap benar walaupun `simpan` sempat
  // dijalankan dulu (versi terbaru = keadaan sekarang, dilewati).
  const pilih = sisa[0] ? ada.find((v) => Number(v.n) === Number(sisa[0])) : [...ada].reverse().find((v) => !sama(v));
  if (!sisa[0] && !pilih) { console.log('RIWAYAT: semua versi tersimpan sama dengan keadaan sekarang, tidak ada yang perlu dibalikin.'); process.exit(0); }
  if (!pilih || !Array.isArray(pilih.file)) { console.error(`RIWAYAT GAGAL: versi ${sisa[0]} tidak ada (lihat: riwayat.mjs daftar)`); process.exit(1); }
  if (sama(pilih)) { console.log(`RIWAYAT: proyek sudah sama dengan versi ${pilih.n}, tidak ada yang diubah.`); process.exit(0); }
  const terbaru = ada.at(-1);
  const cadangan = sama(terbaru) ? terbaru.n : simpan(`sebelum pulihkan ke ${pilih.n}`);
  const isi = new Set(pilih.file);
  for (const r of daftarFile()) if (!isi.has(r)) fs.rmSync(path.join(proyek, ...r.split('/')));   // file baru dari revisi itu
  for (const r of pilih.file) {
    const ke = path.join(proyek, ...r.split('/'));
    fs.mkdirSync(path.dirname(ke), { recursive: true });
    fs.copyFileSync(path.join(akar, pilih.n, 'file', ...r.split('/')), ke);
  }
  console.log(`RIWAYAT DIPULIHKAN ke ${pilih.n} ("${pilih.catatan}"). Keadaan sebelumnya tersimpan sebagai ${cadangan}.`);
} else pakai();
