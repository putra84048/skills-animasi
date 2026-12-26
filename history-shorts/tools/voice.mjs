#!/usr/bin/env node
// The approved script -> narration (ElevenLabs, your plan's characters) + every word's start and end time.
// Reads projects/<name>/script.txt. Writes media/voice.mp3, media/voice.alignment.json, media/words.json.
// The key comes from ELEVENLABS_API_KEY (environment, or a .env file in the working folder, the project's parent or the skill folder). It is never printed.
// Usage: node tools/voice.mjs projects/<name> --voice <voice_id> [--model eleven_v4] [--speed 1.0] [--estimate]
import {readFileSync, writeFileSync, existsSync, mkdirSync} from 'node:fs';
import {join, resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const opt = (f, d) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] : d; };
const P = resolve(argv.find((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--')) || '.');
const M = join(P, 'media'); mkdirSync(M, {recursive: true});
const text = readFileSync(join(P, 'script.txt'), 'utf8').replace(/\s+/g, ' ').trim();
const voice = opt('--voice'); const model = opt('--model', 'eleven_v4');
if (argv.includes('--estimate')) { console.log(`${text.length} characters, ${text.split(' ').length} words (about ${(text.split(' ').length / 3.3).toFixed(0)} s at the style's pace)`); process.exit(0); }
if (!voice) { console.error('pass --voice <voice_id>'); process.exit(1); }
if (existsSync(join(M, 'voice.mp3')) && !argv.includes('--again')) { console.error('media/voice.mp3 already exists. Take the first generation; pass --again only if the user asked for a new take.'); process.exit(1); }

let key = process.env.ELEVENLABS_API_KEY;
for (const f of [join(process.cwd(), '.env'), join(P, '.env'), join(P, '..', '.env'), join(ROOT, '.env'), opt('--env')]) if (!key && f && existsSync(f)) {
  const m = readFileSync(f, 'utf8').match(/^ELEVENLABS_API_KEY\s*=\s*"?([^"\n]+)"?/m); if (m) key = m[1].trim();
}
if (!key) { console.error('No ELEVENLABS_API_KEY. Put it in a file called .env in your Shorts folder (one line: ELEVENLABS_API_KEY=...) (never paste it into the chat).'); process.exit(1); }

const body = {text, model_id: model, voice_settings: {stability: Number(opt('--stability', 0.5)), similarity_boost: 0.8, style: Number(opt('--style', 0.15)), speed: Number(opt('--speed', 1.0)), use_speaker_boost: true}};
const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/with-timestamps?output_format=mp3_44100_192`, {method: 'POST', headers: {'xi-api-key': key, 'Content-Type': 'application/json'}, body: JSON.stringify(body)});
if (!r.ok) { console.error('ElevenLabs said', r.status, (await r.text()).slice(0, 400)); process.exit(1); }
const d = await r.json();
writeFileSync(join(M, 'voice.mp3'), Buffer.from(d.audio_base64, 'base64'));
delete d.audio_base64;
writeFileSync(join(M, 'voice.alignment.json'), JSON.stringify({...d, sent_text: text, voice_id: voice, model_id: model, settings: body.voice_settings}));
writeFileSync(join(M, 'words.json'), JSON.stringify(wordsFrom(d.alignment || d), null, 0));
const words = wordsFrom(d.alignment || d);
console.log(`voice -> media/voice.mp3 (${words.at(-1).e.toFixed(1)} s, ${words.length} words, ${(words.length / words.at(-1).e).toFixed(2)} words/s); words -> media/words.json`);

// characters + times -> words with punctuation kept (the caption shows "live," like the script)
export function wordsFrom(a) {
  const out = []; let cur = '', s = null, e = null;
  a.characters.forEach((c, i) => {
    if (/\s/.test(c)) { if (cur) out.push({w: cur, s, e}); cur = ''; s = null; return; }
    if (!cur) s = a.character_start_times_seconds[i];
    cur += c; e = a.character_end_times_seconds[i];
  });
  if (cur) out.push({w: cur, s, e});
  return out.filter((w) => /[A-Za-z0-9]/.test(w.w)).map((w) => ({w: w.w, s: +w.s.toFixed(3), e: +w.e.toFixed(3)}));
}
