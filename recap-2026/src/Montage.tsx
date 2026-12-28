import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import raw from './shots.json';
import {Collage} from './Collage';
import {Clip, Media} from './Media';

export type Shot = Partial<Clip> & {at: number; src: string; note: string};
export const shots = raw as Shot[];
/** Total length in frames. scripts/render.mjs and scripts/timing-list.mjs read this number. */
export const END = 748;
/** The outro card fades in over the last shot from this frame. */
export const OUTRO = 690;
const FADE = 18;

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const opacity = interpolate(f, [0, FADE], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.ease)});
  // The PNG's dark ground is 85% opaque; on white it gives the intended charcoal (#262626).
  return <AbsoluteFill style={{opacity, backgroundColor: '#fff'}}><Img src={staticFile('media/outro.png')} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>;
};

export const Montage: React.FC = () => (
  <>
    {shots.map((s, i) => {
      const len = (shots[i + 1]?.at ?? OUTRO + FADE) - s.at;
      return (
        <Sequence key={s.at} from={s.at} durationInFrames={len} name={s.note} premountFor={20}>
          {s.src === 'collage' ? <Collage len={len} /> : <AbsoluteFill><Media c={s as Clip} /></AbsoluteFill>}
        </Sequence>
      );
    })}
    <Sequence from={OUTRO} name="Outro card" premountFor={20}><Outro /></Sequence>
  </>
);
