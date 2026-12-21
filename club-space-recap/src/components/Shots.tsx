import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { Clip, Photo } from './media';
import { Shot, fr } from '../timeline';

// Full-screen shot with an optional gentle push-in (never constant zooming:
// only ~3 % over the shot) or a push-out reveal for `zoomOut` shots.
export const FullShot: React.FC<{ s: Shot; push?: number; origin?: string; punch?: boolean; children?: React.ReactNode }> = ({ s, push = 0.03, origin = '50% 50%', punch = false, children }) => {
  const f = useCurrentFrame();
  const len = fr(s.end) - fr(s.start);
  let scale = interpolate(f, [0, len], [1, 1 + push], { extrapolateRight: 'clamp' });
  // beat punch-in: the cut lands slightly zoomed and eases back in 5 frames
  if (punch) scale *= interpolate(f, [0, 5], [1.09, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  if (s.zoomOut) scale = interpolate(f, [0, len * 0.8], [1.55, 1.0], { extrapolateRight: 'clamp', easing: Easing.bezier(0.3, 0, 0.1, 1) });
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      {s.clip ? (
        <Clip id={s.clip} srcIn={s.srcIn ?? 0} pos={s.pos} scale={scale} origin={s.zoomOut ? '32% 80%' : origin} />
      ) : (
        <Photo id={s.photo!} durationInFrames={len} push={0.08} />
      )}
      {children}
    </AbsoluteFill>
  );
};

// Hard, music-synchronised cuts between the shots of a section.
// `offset` = section start (frames) so shot times stay absolute in the EDL.
export const CutList: React.FC<{ shots: Shot[]; offset: number; push?: number; punch?: boolean }> = ({ shots, offset, push, punch }) => (
  <>
    {shots.map((s, i) => (
      <Sequence key={i} from={fr(s.start) - offset} durationInFrames={fr(s.end) - fr(s.start)}>
        <FullShot s={s} push={push} punch={punch && i > 0} />
      </Sequence>
    ))}
  </>
);
