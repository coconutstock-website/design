import React from 'react';
import {AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame} from 'remotion';
import raw from './shots.json';
import {Collage} from './Collage';
import {Clip, Media} from './Media';
import {MONTSERRAT} from './fonts';

export type Shot = Partial<Clip> & {at: number; src: string; note: string; label?: string; labelY?: number};
export const shots = raw as Shot[];
/** Total length in frames. scripts/render.mjs and scripts/timing-list.mjs read this number. */
export const END = 734;

/** Brand highlight: pops in on the cut and stays put. */
const Label: React.FC<{text: string; y?: number}> = ({text, y = 260}) => {
  const f = useCurrentFrame();
  const o = {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)} as const;
  return (
    <div style={{position: 'absolute', left: 64, top: y, transformOrigin: '0 100%', transform: `translateY(${interpolate(f, [0, 5], [26, 0], o)}px)`, opacity: interpolate(f, [0, 3], [0.4, 1], o), background: '#DEFA85', color: '#012317', borderRadius: 999, padding: '16px 38px 19px', fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 60, letterSpacing: -1.5, lineHeight: 1}}>
      {text}
    </div>
  );
};

export const Montage: React.FC = () => (
  <>
    {shots.map((s, i) => {
      const len = (shots[i + 1]?.at ?? END) - s.at;
      return (
        <Sequence key={s.at} from={s.at} durationInFrames={len} name={s.note} premountFor={20}>
          {s.src === 'collage' ? <Collage len={len} /> : <AbsoluteFill><Media c={s as Clip} /></AbsoluteFill>}
          {s.label ? <Label text={s.label} y={s.labelY} /> : null}
        </Sequence>
      );
    })}
  </>
);
