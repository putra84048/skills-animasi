import React from 'react';
import {Composition, registerRoot} from 'remotion';
import './lib/fonts.js';
import {Main} from './Main.jsx';

const Root = () => (
  <Composition
    id="Edit"
    component={Main}
    durationInFrames={600}
    fps={60}
    width={1080}
    height={1920}
    defaultProps={{}}
    calculateMetadata={({props}) => ({
      durationInFrames: props.durationInFrames || 600,
      fps: props.fps || 60,
      width: props.width || 1080,
      height: props.height || 1920,
    })}
  />
);

registerRoot(Root);
