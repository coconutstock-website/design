import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import raw from './shots.json';
import {Collage} from './Collage';
import {Clip, Media} from './Media';

export type Shot = Partial<Clip> & {at: number; src: string; note: string};
export const shots = raw as Shot[];
/** Total length in frames. scripts/render.mjs and scripts/timing-list.mjs read this number. */
export const END = 747;

export const Montage: React.FC = () => (
  <>
    {shots.map((s, i) => {
      const len = (shots[i + 1]?.at ?? END) - s.at;
      return (
        <Sequence key={s.at} from={s.at} durationInFrames={len} name={s.note} premountFor={20}>
          {s.src === 'collage' ? <Collage len={len} /> : <AbsoluteFill><Media c={s as Clip} /></AbsoluteFill>}
        </Sequence>
      );
    })}
  </>
);
