import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { C } from '../brand';
import { FullShot } from '../components/Shots';
import { Starburst } from '../components/doodles';
import { fr, shotsFor } from '../timeline';

// SECTION 06 (19.0-21.5 s). Fastest cutting of the edit (0.3-0.5 s per shot).
// The raised-coconut shot gets a branded starburst whose rays start outside the
// coconut, so the product and its engraving stay unobstructed.
export const Peak: React.FC = () => {
  const offset = fr(19.0);
  const shots = shotsFor('S6');
  const f = useCurrentFrame();
  // single soft flash on the drop (not a strobe)
  const flash = interpolate(f, [0, 1, 5], [0.3, 0.18, 0], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: C.black }}>
      {shots.map((s, i) => (
        <Sequence key={i} from={fr(s.start) - offset} durationInFrames={fr(s.end) - fr(s.start)}>
          <FullShot s={s} push={0.05} punch={i > 0}>
            {s.burst && <Starburst at={1} len={14} x={s.burst[0] * 1080} y={s.burst[1] * 1920} r={210} color={C.lime} />}
          </FullShot>
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: '#FFFEA5', opacity: flash, zIndex: 40, mixBlendMode: 'screen' }} />
    </AbsoluteFill>
  );
};
