// Voice + desk sounds -> the final mix, normalised to a real integrated loudness and a true-peak ceiling.
// The sounds sit sfxGainDb under the voice (BS.1770 loudness of the hits against the loudness of the narration),
// the optional room tone (sfx.bed) sits bedGainDb under the voice, then the whole mix goes to `lufs` / `tp`.
import {measureLufs, truePeak, normalize} from './loud.mjs';

const dbGain = (db) => Math.pow(10, db / 20);

export function mixWithVoice(voice, sfx, {sr = 44100, sfxGainDb = -14, lufs = -14, tp = -1.5, bed = sfx?.bed || null, bedGainDb = -34} = {}) {
  const n = Math.max(voice.length, sfx ? sfx.length : 0), mix = new Float32Array(n);
  mix.set(voice);
  const voiceLufs = measureLufs(voice, sr);
  let sfxLufs = null, sfxGain = 0, bedLufs = null;
  if (sfx && sfx.length) {
    sfxLufs = measureLufs(sfx, sr);
    if (sfxLufs > -69) {
      sfxGain = dbGain(voiceLufs + sfxGainDb - sfxLufs);
      for (let i = 0; i < sfx.length; i++) mix[i] += sfx[i] * sfxGain;
    }
  }
  if (bed && bed.length) {
    bedLufs = measureLufs(bed, sr);
    if (bedLufs > -69) { const g = dbGain(voiceLufs + bedGainDb - bedLufs); for (let i = 0; i < Math.min(n, bed.length); i++) mix[i] += bed[i] * g; }
  }
  const N = normalize(mix, sr, {target: lufs, ceiling: tp});
  return {
    y: N.y,
    lufs: +measureLufs(N.y, sr).toFixed(2),        // the final mix, measured again
    get after() { return this.lufs; },             // same shape as normalize() for make.mjs's log line
    tp: +truePeak(N.y).toFixed(2),
    before: +N.before.toFixed(2),
    voiceLufs: +voiceLufs.toFixed(2),
    sfxLufs: sfxLufs == null ? null : +sfxLufs.toFixed(2),
    sfxGainDb: sfxGain ? +(20 * Math.log10(sfxGain)).toFixed(2) : null,
    bedLufs: bedLufs == null ? null : +bedLufs.toFixed(2),
  };
}
