import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F } from '../brand';
import { FullShot } from '../components/Shots';
import { Center, Headline, MaskLine } from '../components/type';
import { Sparkle } from '../components/doodles';
import { fr, shotsFor } from '../timeline';

// SECTION 07 (21.5-23.0 s). Hero shot of a coconut raised in front of the crowd,
// with the original Coconut Stock logo (untouched crop of the supplied wordmark
// PNG, never redrawn, recoloured or mirrored) and the closing line.
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [hero] = shotsFor('S7');
  const len = fr(hero.end) - fr(hero.start);
  const logoIn = spring({ frame: f - 1, fps, config: { damping: 15, stiffness: 160, mass: 0.6 } });
  const fadeOut = interpolate(f, [len - 6, len], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <FullShot s={hero} push={0.035} origin="45% 80%" />
        {/* top-down shade for legibility; leaves the raised coconut (lower third) untouched */}
        <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.45) 45%, rgba(0,0,0,0) 62%)' }} />
        <Center top={260}>
          <div style={{ opacity: logoIn, transform: `scale(${0.86 + 0.14 * logoIn})` }}>
            <Img src={staticFile('branding/logo-circle_crop-of-wordmark.png')} style={{ width: 440, height: 'auto', display: 'block' }} />
          </div>
          <div style={{ height: 54 }} />
          <MaskLine at={6}>
            <Headline size={96}>GOOD ENERGY<span style={{ color: C.pink }}>.</span></Headline>
          </MaskLine>
          <MaskLine at={9}>
            <Headline size={96}>NATURALLY<span style={{ color: C.lime }}>.</span></Headline>
          </MaskLine>
          <div style={{ height: 22 }} />
          <MaskLine at={12}>
            <span style={{ fontFamily: F.label, fontWeight: 600, fontSize: 38, letterSpacing: '0.42em', color: C.lime, paddingLeft: '0.42em' }}>COCONUT STOCK</span>
          </MaskLine>
        </Center>
        <Sparkle at={10} len={24} x={884} y={310} size={78} color={C.lime} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
