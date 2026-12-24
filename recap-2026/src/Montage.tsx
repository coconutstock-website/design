import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import raw from './shots.json';

export type Shot = {at: number; src: string; w: number; h: number; cx: number; cy: number; z: number[]; note: string; in?: number};
export const shots = raw as Shot[];
export const END = 720;

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

/** cx/cy pick the centre of the 9:16 window in the source; z >= 1 zooms in from the largest possible window. */
const View: React.FC<{s: Shot; len: number}> = ({s, len}) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, Math.max(1, len - 1)], s.z);
  const k = Math.max(1080 / s.w, 1920 / s.h) * z;
  const x = clamp(540 - s.cx * s.w * k, 1080 - s.w * k, 0);
  const y = clamp(960 - s.cy * s.h * k, 1920 - s.h * k, 0);
  const style: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: s.w, height: s.h, maxWidth: 'none', transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${k})`};
  const src = staticFile(`media/${s.src}`);
  return s.in === undefined ? <Img src={src} style={style} /> : <OffthreadVideo src={src} trimBefore={s.in} muted style={style} />;
};

export const Montage: React.FC = () => (
  <>
    {shots.map((s, i) => {
      const len = (shots[i + 1]?.at ?? END) - s.at;
      return (
        <Sequence key={s.at} from={s.at} durationInFrames={len} name={s.note} premountFor={30}>
          <AbsoluteFill style={{overflow: 'hidden'}}><View s={s} len={len} /></AbsoluteFill>
        </Sequence>
      );
    })}
  </>
);
