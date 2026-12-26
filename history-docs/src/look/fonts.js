// The three faces of the case-file look ship with the skill as npm packages (Fontsource: Special Elite, Old Standard TT,
// Courier Prime), so a render needs no network. Each face is added with the FontFace API for the Latin and Latin
// Extended ranges, and the render waits until every face has loaded.
import {continueRender, delayRender} from 'remotion';
import se400 from '@fontsource/special-elite/files/special-elite-latin-400-normal.woff2';
import se400x from '@fontsource/special-elite/files/special-elite-latin-ext-400-normal.woff2';
import os400 from '@fontsource/old-standard-tt/files/old-standard-tt-latin-400-normal.woff2';
import os400x from '@fontsource/old-standard-tt/files/old-standard-tt-latin-ext-400-normal.woff2';
import os700 from '@fontsource/old-standard-tt/files/old-standard-tt-latin-700-normal.woff2';
import os700x from '@fontsource/old-standard-tt/files/old-standard-tt-latin-ext-700-normal.woff2';
import os400i from '@fontsource/old-standard-tt/files/old-standard-tt-latin-400-italic.woff2';
import os400ix from '@fontsource/old-standard-tt/files/old-standard-tt-latin-ext-400-italic.woff2';
import cp400 from '@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff2';
import cp400x from '@fontsource/courier-prime/files/courier-prime-latin-ext-400-normal.woff2';
import cp700 from '@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff2';
import cp700x from '@fontsource/courier-prime/files/courier-prime-latin-ext-700-normal.woff2';

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

export const TYPE = 'Special Elite', SERIF = 'Old Standard TT', MONO = 'Courier Prime';
const FACES = [
  [TYPE, '400', 'normal', se400, se400x],
  [SERIF, '400', 'normal', os400, os400x], [SERIF, '700', 'normal', os700, os700x], [SERIF, '400', 'italic', os400i, os400ix],
  [MONO, '400', 'normal', cp400, cp400x], [MONO, '700', 'normal', cp700, cp700x],
];

// A FontFace load can stall in one of the render tabs while the others render: each face gets 8 s per try and up to
// four tries, with its own delayRender.
const TRY_MS = 8000, TRIES = 4;
const loadFace = (family, weight, style, url, unicodeRange) => {
  const label = `${family} ${weight} ${style} ${unicodeRange === LATIN ? 'latin' : 'latin-ext'}`;
  const handle = delayRender(`Loading the bundled font ${label}`, {timeoutInMilliseconds: TRY_MS * TRIES + 10000});
  const attempt = (left) => {
    const face = new FontFace(family, `url(${url}) format('woff2')`, {weight, style, unicodeRange, display: 'block'});
    let timer;
    const timeout = new Promise((_, no) => { timer = setTimeout(() => no(new Error(`${label} took over ${TRY_MS} ms`)), TRY_MS); });
    Promise.race([face.load(), timeout])
      .then(() => { clearTimeout(timer); document.fonts.add(face); continueRender(handle); })
      .catch((e) => { clearTimeout(timer); if (left > 1) attempt(left - 1); else { console.error('a bundled font did not load', e); continueRender(handle); } });
  };
  attempt(TRIES);
};

if (typeof document !== 'undefined' && typeof FontFace !== 'undefined') {
  for (const [family, weight, style, latin, ext] of FACES) { loadFace(family, weight, style, latin, LATIN); loadFace(family, weight, style, ext, LATIN_EXT); }
}
