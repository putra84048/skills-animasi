// Saves your ElevenLabs API key into .env without showing it on screen.
// Run: node scripts/set-key.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import readline from "node:readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
console.log("Paste your ElevenLabs API key below, then press Enter.");
console.log("It stays hidden, so nothing will appear while you paste.");
rl._writeToOutput = () => {};

rl.question("", (answer) => {
  rl.close();
  const key = answer.trim();
  process.stdout.write("\n");
  if (!key) {
    console.log("No key entered. Nothing was saved.");
    process.exit(1);
  }
  const current = existsSync(".env") ? readFileSync(".env", "utf8") : "";
  const lines = current.split(/\r?\n/).filter((l) => l && !l.startsWith("ELEVENLABS_API_KEY="));
  writeFileSync(".env", [`ELEVENLABS_API_KEY=${key}`, ...lines, ""].join("\n"));
  console.log("Saved. Go back to Claude and say the key is saved.");
  process.exit(0);
});
