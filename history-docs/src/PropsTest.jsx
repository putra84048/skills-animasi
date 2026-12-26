// PropsTest: all ten living props on the dark desk, each landing at 0.5 s, with ScreenFx and the shot's camera shake.
// 8 s, 1920 x 1080. `snow: false` leaves the snow out (the motion check measures each prop's own movement).
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, Tape} from './look/casefile.jsx';
import {Prop, ScreenFx, shakeAt} from './blocks/props.jsx';
import {propSize, IMPACT} from './engine/props.js';

const T_IN = 0.5;
// [kind, centre x, centre y, scale, options]
const CELLS = [
  ['candle', 160, 290, 0.95, {outAt: 6}],
  ['clock', 470, 300, 0.95, {time: '10:15'}],
  ['ship', 905, 300, 0.78, {}],
  ['train', 1420, 300, 0.78, {}],
  ['gunshot', 1785, 290, 0.9, {}],
  ['snow', 110, 800, 1, {for: 7}],
  ['compass', 420, 790, 0.95, {bearing: 200}],
  ['hourglass', 760, 790, 0.95, {}],
  ['fire', 1180, 790, 0.95, {}],
  ['coins', 1660, 820, 1, {count: 5}],
];
export const PROPS_TEST_ITEMS = CELLS.map(([kind, cx, cy, s, o], i) => {
  const {w, h} = propSize({kind});
  const b = {type: 'prop', kind, id: `test-${kind}`, seed: 101 + i * 37, x: 0, y: 0, w, h, tIn: T_IN, tWord: T_IN + IMPACT[kind], ...o};
  if (typeof o.outAt === 'number') b.outT = o.outAt;
  return {b, cx, cy, s};
});

export const PropsTest = ({snow = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const items = PROPS_TEST_ITEMS.map((c) => c.b).filter((b) => snow || b.kind !== 'snow');
  const {dx, dy} = shakeAt(items, t);
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, ${C.desk} 0%, ${C.desk} 38%, ${C.deskEdge} 100%)`, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px)`}}>
        {/* a stand-in print under the bullet hole */}
        <div style={{position: 'absolute', left: 1785 - 150, top: 290 - 170, width: 300, height: 340, background: `linear-gradient(180deg, ${C.borderTop}, ${C.border} 45%, ${C.borderBottom})`,
          boxShadow: '0 8px 18px rgba(0,0,0,.5)', transform: 'rotate(-2deg)'}}>
          <div style={{position: 'absolute', inset: 18, background: 'linear-gradient(160deg, #a89170, #6f5c42 60%, #4d3f2c)'}} />
        </div>
        {PROPS_TEST_ITEMS.map(({b, cx, cy, s}) => (
          <div key={b.id} style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate(${cx - (b.w * s) / 2}px, ${cy - (b.h * s) / 2}px) scale(${s})`}}>
            <Prop b={b} t={t} />
          </div>
        ))}
        {PROPS_TEST_ITEMS.map(({b, cx, cy, s}) => (
          <div key={`l${b.id}`} style={{position: 'absolute', left: cx, top: b.kind === 'snow' ? cy : cy + (b.h * s) / 2 + 12, transform: 'translateX(-50%)'}}>
            <Tape text={b.kind} t={t} t0={0.2} size={18} />
          </div>
        ))}
      </AbsoluteFill>
      <ScreenFx items={items} t={t} />
    </AbsoluteFill>
  );
};
export default PropsTest;
