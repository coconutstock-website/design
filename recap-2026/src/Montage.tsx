import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile} from 'remotion';
import raw from './shots.json';

export type Shot = {at: number; src: string; w: number; h: number; cx: number; cy: number; note: string};
export const shots = raw as Shot[];
/** Total length in frames. scripts/render.mjs and scripts/timing-list.mjs read this number. */
export const END = 517;

const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);

/** The largest 9:16 window the photo allows, held completely still. cx/cy only choose which part stays when edges must go. */
const Photo: React.FC<{s: Shot}> = ({s}) => {
  const k = Math.max(1080 / s.w, 1920 / s.h);
  const x = clamp(540 - s.cx * s.w * k, 1080 - s.w * k, 0);
  const y = clamp(960 - s.cy * s.h * k, 1920 - s.h * k, 0);
  return <Img src={staticFile(`media/${s.src}`)} style={{position: 'absolute', left: 0, top: 0, width: s.w, height: s.h, maxWidth: 'none', transformOrigin: '0 0', transform: `translate(${x}px, ${y}px) scale(${k})`}} />;
};

export const Montage: React.FC = () => (
  <>
    {shots.map((s, i) => (
      <Sequence key={s.at} from={s.at} durationInFrames={(shots[i + 1]?.at ?? END) - s.at} name={s.note} premountFor={30}>
        <AbsoluteFill style={{overflow: 'hidden'}}><Photo s={s} /></AbsoluteFill>
      </Sequence>
    ))}
  </>
);
