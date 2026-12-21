import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { FullShot } from '../components/Shots';
import { fr, shotsFor } from '../timeline';

// SECTION 07 (21.5-24.0 s). Clean ending: the hero shot of the engraved coconut
// raised in front of the Club Space crowd, a slow push-in and a short fade.
// No text or logo graphic (per client).
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const [hero] = shotsFor('S7');
  const len = fr(hero.end) - fr(hero.start);
  const fadeOut = interpolate(f, [len - 8, len], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <FullShot s={hero} push={0.06} origin="45% 80%" />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
