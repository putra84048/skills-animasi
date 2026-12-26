// Compositions: Chapter (what make.mjs renders, one per chapter), Doc (the whole film with the voice,
// for the Studio preview) and Sheet (the self-check contact sheet).
import React from 'react';
import {Composition, Series, Audio, staticFile} from 'remotion';
import {Chapter} from './Chapter.jsx';
import {Sheet} from './Sheet.jsx';

const FPS = 30;
const empty = {ch: {index: 0, frames: 30, camKeys: [{t: 0, v: {x: 0, y: 0, z: 1, rot: 0}}], items: [], page: {title: '', kicker: '', numeral: 1, off: 0.5}, turnIn: null, fadeOut: null}};

const Doc = ({chapters, voice}) => (
  <>
    <Series>
      {chapters.map((ch) => <Series.Sequence key={ch.index} durationInFrames={ch.frames}><Chapter ch={ch} /></Series.Sequence>)}
    </Series>
    {voice ? <Audio src={staticFile(voice)} /> : null}
  </>
);

export const Root = () => (
  <>
    <Composition id="Chapter" component={Chapter} fps={FPS} width={1920} height={1080} durationInFrames={30} defaultProps={empty}
      calculateMetadata={({props}) => ({durationInFrames: Math.max(1, props.ch.frames)})} />
    <Composition id="Doc" component={Doc} fps={FPS} width={1920} height={1080} durationInFrames={30} defaultProps={{chapters: [empty.ch], voice: null}}
      calculateMetadata={({props}) => ({durationInFrames: Math.max(1, props.chapters.reduce((n, c) => n + c.frames, 0))})} />
    <Composition id="Sheet" component={Sheet} fps={FPS} width={1920} height={1080} durationInFrames={1} defaultProps={{tiles: [], title: ''}}
      calculateMetadata={({props}) => ({height: 120 + Math.ceil(Math.max(1, props.tiles.length) / 4) * 330})} />
    <Composition id="PropsTest" lazyComponent={() => import('./PropsTest.jsx')} fps={FPS} width={1920} height={1080} durationInFrames={240} defaultProps={{snow: true}} />
    <Composition id="MapTest" lazyComponent={() => import('./MapTest.jsx')} fps={FPS} width={1920} height={1080} durationInFrames={300} defaultProps={{}} />
  </>
);
