import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F } from '../brand';
import { FullShot } from '../components/Shots';
import { Center, Headline, MaskLine } from '../components/type';
import { Sparkle } from '../components/doodles';
import { EDL, fr, shotsFor } from '../timeline';

// SECTION 07 (21.5-24.0 s). End card over the hero shot (coconut raised in front of
// the Club Space crowd): the original Coconut Stock logo (untouched crop of the
// supplied wordmark PNG; never redrawn, recoloured or mirrored), the closing line,
// the "Brand in a Nut." slogan and the contact details.
export const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [hero] = shotsFor('S7');
  const o = EDL.outro;
  const len = fr(hero.end) - fr(hero.start);
  const logoIn = spring({ frame: f - fr(o.logoAt) - 1, fps, config: { damping: 15, stiffness: 160, mass: 0.6 } });
  const fadeOut = interpolate(f, [len - 5, len], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shade = interpolate(f, [0, 8, fr(o.detailsAt), fr(o.detailsAt) + 8], [0.75, 1, 1, 1.12], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <FullShot s={hero} push={0.035} origin="45% 80%" />
        {/* top-down shade for legibility; leaves the raised coconut (lower third) clear */}
        <AbsoluteFill style={{ opacity: Math.min(1, shade), background: 'linear-gradient(180deg, rgba(0,0,0,0.66) 0%, rgba(0,0,0,0.55) 48%, rgba(0,0,0,0) 66%)' }} />
        <Center top={150}>
          <div style={{ position: 'relative', opacity: logoIn, transform: `scale(${0.86 + 0.14 * logoIn})` }}>
            {/* the logo file is transparent inside its ring and is specified for light
                backgrounds: it sits on a plain white disc, the file itself is untouched */}
            <div style={{ position: 'absolute', left: '4%', top: '4%', width: '92%', height: '91%', borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 10px 30px rgba(0,0,0,0.45)' }} />
            <Img src={staticFile('branding/logo-circle_crop-of-wordmark.png')} style={{ position: 'relative', width: 400, height: 'auto', display: 'block' }} />
          </div>
          <div style={{ height: 40 }} />
          <MaskLine at={fr(o.headlineAt)}>
            <Headline size={92}>GOOD ENERGY<span style={{ color: C.pink }}>.</span></Headline>
          </MaskLine>
          <MaskLine at={fr(o.headlineAt) + 3}>
            <Headline size={92}>NATURALLY<span style={{ color: C.lime }}>.</span></Headline>
          </MaskLine>
          <div style={{ height: 22 }} />
          <MaskLine at={fr(o.sloganAt)}>
            <span style={{ fontFamily: F.label, fontWeight: 700, fontSize: 52, color: C.white }}>
              {o.slogan.slice(0, -1)}<span style={{ color: C.pink }}>.</span>
            </span>
          </MaskLine>
          <div style={{ height: 26 }} />
          {o.details.map((line: string, i: number) => (
            <MaskLine key={i} at={fr(o.detailsAt) + i * 3}>
              <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: 38, letterSpacing: '0.02em', color: i === 0 ? C.white : C.lime, lineHeight: 1.35 }}>{line}</span>
            </MaskLine>
          ))}
        </Center>
        <Sparkle at={6} len={24} x={850} y={200} size={78} color={C.lime} />
        <Sparkle at={30} len={24} x={190} y={560} size={54} color={C.pink} rot={15} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
