#!/usr/bin/env node
// Free placeholder voice from the computer's own speech engine (no account, no download).
// Mac: the built-in `say`. Windows: the built-in System.Speech voice. Use it to test timing,
// then swap in a better free voice (your own recording, or Google AI Studio's free speech) as voice.wav/.mp3.
// Usage: node tools/voice.mjs projects/<name> [voiceName] [rate]
import {readFileSync, writeFileSync, unlinkSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import os from 'node:os';
import {ffmpeg} from './ff.mjs';

const P = resolve(process.argv[2] || '.');
const story = JSON.parse(readFileSync(join(P, 'story.json'), 'utf8'));
const text = story.sentences.join(' ');
const out = join(P, story.voice || 'voice.wav');
const tmp = join(os.tmpdir(), 'stickman-voice-' + Date.now());
if (process.platform === 'darwin') {
  // WAV straight from `say` (the slim ffmpeg inside Remotion can't read AIFF)
  const r = spawnSync('say', ['-v', process.argv[3] || 'Daniel', '-r', process.argv[4] || '175', '--file-format=WAVE', '--data-format=LEI16@44100', '-o', tmp + '.wav', text], {stdio: 'inherit'});
  if (r.status) process.exit(r.status);
  ffmpeg(['-i', tmp + '.wav', '-ar', '44100', '-ac', '1', out]);
  unlinkSync(tmp + '.wav');
} else if (process.platform === 'win32') {
  writeFileSync(tmp + '.txt', text);
  const ps = `Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.Rate = 1; $s.SetOutputToWaveFile('${tmp}.wav'); $s.Speak([IO.File]::ReadAllText('${tmp}.txt')); $s.Dispose()`;
  const r = spawnSync('powershell', ['-NoProfile', '-Command', ps], {stdio: 'inherit'});
  if (r.status) process.exit(r.status);
  ffmpeg(['-i', tmp + '.wav', '-ar', '44100', '-ac', '1', out]);
} else {
  const r = spawnSync('espeak-ng', ['-w', tmp + '.wav', text], {stdio: 'inherit'});
  if (r.status) { console.error('No built-in voice found. Record your own voice.wav instead.'); process.exit(1); }
  ffmpeg(['-i', tmp + '.wav', '-ar', '44100', '-ac', '1', out]);
}
console.log('voice ->', out);
