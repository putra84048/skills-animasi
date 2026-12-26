import React from 'react';
import {Composition} from 'remotion';
import {StickShort} from './StickShort';
import {DURATION} from './shorts/01-same-ramp/story';

export const RemotionRoot: React.FC = () => (
  <Composition id="Stick" component={StickShort} durationInFrames={Math.round(DURATION * 30)} fps={30} width={1080} height={1920} />
);
