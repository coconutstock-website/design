import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C } from '../brand';
import { CutList } from '../components/Shots';
import { Center, Headline, MaskLine, Support } from '../components/type';
import { Arrow, Droplet, MotionLines, Sparkle, Star } from '../components/doodles';
import { fr, shotsFor } from '../timeline';

// SECTION 03 (7.0-11.0 s). Coconut close-up -> engraved pair (match cut on shape)
// -> push-out reveal of the activation station -> handover -> product close-up.
// Doodles sit in clear space; nothing touches an engraving or a logo.
export const Experience: React.FC = () => {
  const offset = fr(7.0);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CutList shots={shotsFor('S3')} offset={offset} />

      {/* 7.0 close-up */}
      <Sparkle at={3} len={18} x={890} y={330} size={100} color={C.lime} />
      <Star at={8} len={14} x={170} y={420} size={64} color={C.pink} />
      {/* 7.8 engraved pair */}
      <Sparkle at={27} len={16} x={920} y={1560} size={80} color={C.lime} rot={12} />
      {/* 8.5 station reveal + headline (top, over the dark ceiling) */}
      <Center top={210}>
        <MaskLine at={47} out={76}>
          <Headline size={112}>FRESH ENERGY</Headline>
        </MaskLine>
        <div style={{ height: 14 }} />
        <MaskLine at={52} out={76}>
          <Support size={40} style={{ letterSpacing: '0.06em', fontWeight: 500 }}>
            Naturally refreshing<span style={{ color: C.lime }}>.</span>
          </Support>
        </MaskLine>
      </Center>
      <Sparkle at={55} len={20} x={930} y={190} size={70} color={C.pink} />
      {/* 9.5 handover */}
      <MotionLines at={78} len={16} x={850} y={760} size={220} color={C.pink} rot={-14} />
      {/* 10.2 product close-up */}
      <Arrow at={100} len={20} x={300} y={760} size={190} color={C.lime} rot={-4} />
      <Droplet at={58} len={16} x={130} y={560} size={80} color={C.lime} />
      <Sparkle at={103} len={17} x={900} y={420} size={86} color={C.pink} />
    </AbsoluteFill>
  );
};
