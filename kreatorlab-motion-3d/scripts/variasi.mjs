#!/usr/bin/env node
// Kreatorlab Motion 3D — variety ledger: so the buyer's next film in a style does not get the same place, time,
// weather and palette as the last ones. One small JSON file per computer (~/.kreatorlab/variasi.json, or
// ./.kreatorlab/variasi.json when the home folder is read-only). Node built-ins only; never touches the skill folder.
//
//   node SKILL_DIR/scripts/variasi.mjs lihat <gaya>                 last films of this style + what is still fresh
//   node SKILL_DIR/scripts/variasi.mjs cek   <gaya> '<json>'        is this plan different enough? (exit 0 ok, 3 too similar)
//   node SKILL_DIR/scripts/variasi.mjs catat <gaya> '<json>'        record a delivered film
//
// <json> keys (all optional, plain words): judul, dunia (world / set / location), tata (layout), waktu (time of
// day), cuaca (weather), palet (main colours / costume colours), kamera (camera signature), elemen (the one original
// element built for this film), seed, seri (series name: parts of one series are meant to look alike, never checked).
// Rule (the style references say it): a new film differs from EACH of the last 3 films of the same style in at least
// 3 of dunia · tata · waktu · cuaca · palet · kamera, and has its own `elemen`.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const KNOBS = ["dunia", "tata", "waktu", "cuaca", "palet", "kamera"];
const [cmd, gayaArg, jsonArg] = process.argv.slice(2);
const usage = () => {
  console.error("pakai: variasi.mjs lihat <gaya> | cek <gaya> '<json>' | catat <gaya> '<json>'");
  process.exit(2);
};
if (!cmd || !gayaArg) usage();
const gaya = gayaArg.toLowerCase();

const lokasi = () => {
  for (const base of [process.env.KREATORLAB_HOME, path.join(os.homedir(), ".kreatorlab"), path.join(process.cwd(), ".kreatorlab")].filter(Boolean)) {
    try {
      fs.mkdirSync(base, { recursive: true });
      fs.accessSync(base, fs.constants.W_OK);
      return path.join(base, "variasi.json");
    } catch {}
  }
  return path.join(process.cwd(), "variasi.json");
};
const FILE = lokasi();
const baca = () => {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch { return { films: [] }; }
};
const norm = (v) => String(v ?? "").trim().toLowerCase();
const parse = (s) => {
  if (!s) usage();
  try { return JSON.parse(s); } catch (e) { console.error(`VARIASI GAGAL: JSON tidak valid (${e.message})`); process.exit(2); }
};

const db = baca();
const mine = db.films.filter((f) => f.gaya === gaya);

if (cmd === "lihat") {
  const last = mine.slice(-5);
  if (!last.length) {
    // a first film still gets a seed of its own: two buyers who start with the same topic must not get the same layout
    console.log(`VARIASI ${gaya}: belum ada film tercatat — bebas memilih (tetap buat satu elemen orisinal).`);
    console.log(`  Seed segar: ${1 + Math.floor(Math.random() * 97)}`);
    process.exit(0);
  }
  console.log(`VARIASI ${gaya}: ${mine.length} film tercatat, 5 terakhir (terbaru di bawah):`);
  for (const f of last) console.log(`  - ${f.tanggal?.slice(0, 10) ?? ""} ${f.judul ?? ""}: ${KNOBS.map((k) => `${k}=${f[k] ?? "-"}`).join(" · ")}${f.elemen ? ` · elemen=${f.elemen}` : ""}${f.seri ? ` · seri=${f.seri}` : ""}`);
  const used = Object.fromEntries(KNOBS.map((k) => [k, [...new Set(mine.slice(-3).map((f) => norm(f[k])).filter(Boolean))]]));
  console.log(`  Hindari mengulang dari 3 film terakhir: ${KNOBS.map((k) => `${k}: ${used[k].join(", ") || "-"}`).join(" | ")}`);
  const seeds = new Set(mine.map((f) => Number(f.seed)).filter(Number.isFinite));
  let seed = 1 + Math.floor(Math.random() * 97);
  while (seeds.has(seed)) seed = 1 + Math.floor(Math.random() * 97);
  console.log(`  Seed segar: ${seed}`);
} else if (cmd === "cek") {
  const plan = parse(jsonArg);
  if (plan.seri) { console.log(`VARIASI OK: bagian dari seri "${plan.seri}" — seri memang dibuat mirip.`); process.exit(0); }
  const masalah = [];
  for (const f of mine.filter((x) => !plan.seri || x.seri !== plan.seri).slice(-3)) {
    const beda = KNOBS.filter((k) => norm(plan[k]) && norm(plan[k]) !== norm(f[k]));
    if (beda.length < 3) masalah.push(`mirip "${f.judul ?? f.tanggal?.slice(0, 10)}": hanya beda di ${beda.join(", ") || "tidak ada"} — ganti ${KNOBS.filter((k) => !beda.includes(k)).slice(0, 3 - beda.length).join(", ")}`);
  }
  if (!norm(plan.elemen)) masalah.push("belum ada `elemen`: satu hal orisinal yang dibuat khusus untuk film ini");
  if (masalah.length) { console.log(`VARIASI KURANG:\n  ${masalah.join("\n  ")}`); process.exit(3); }
  console.log("VARIASI OK: cukup berbeda dari 3 film terakhir gaya ini, dan punya elemen orisinal.");
} else if (cmd === "catat") {
  const plan = parse(jsonArg);
  db.films.push({ gaya, tanggal: new Date().toISOString(), ...plan });
  db.films = db.films.slice(-300);
  fs.writeFileSync(FILE, JSON.stringify(db, null, 1) + "\n");
  console.log(`VARIASI TERCATAT: ${gaya} · ${plan.judul ?? ""} (${FILE})`);
} else usage();
