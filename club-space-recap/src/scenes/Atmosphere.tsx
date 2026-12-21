import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C } from '../brand';
import { CutList } from '../components/Shots';
import { Center, Headline, MaskLine } from '../components/type';
import { Sparkle, Underline } from '../components/doodles';
import { fr, shotsFor } from '../timeline';

// SECTION 02 (4.0-7.0 s). Six full-screen cuts on the beat (0.4-0.6 s each).
export const Atmosphere: React.FC = () => {
  const offset = fr(4.0);
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <CutList shots={shotsFor('S2')} offset={offset} punch />
      <Center top={300}>
        <MaskLine at={15} out={66}>
          <Headline size={112}>MIAMI ENERGY</Headline>
        </MaskLine>
      </Center>
      <Underline at={21} len={45} x={600} y={430} width={420} color={C.pink} />
      <Sparkle at={24} len={20} x={938} y={270} size={84} color={C.lime} />
      <Sparkle at={48} len={16} x={150} y={460} size={56} color={C.lime} rot={18} />
    </AbsoluteFill>
  );
};
