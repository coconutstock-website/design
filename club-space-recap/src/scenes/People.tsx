import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { C, F } from '../brand';
import { Box, Clip } from '../components/media';
import { FullShot } from '../components/Shots';
import { MaskLine, Script } from '../components/type';
import { BlockWipe, BrushStroke, Sparkle, brushProgress } from '../components/doodles';
import { Shot, fr, shotsFor } from '../timeline';

// SECTION 04 (11.0-15.0 s). Full-screen moments alternating with two-panel splits.
// Transition A: pink hand-drawn brush stroke sweeps and reveals the split (on 12.0).
// Transition B: lime block wipe, 6 frames, centred on the 13.9 cut.

const Split: React.FC<{ s: Shot; lead?: number }> = ({ s, lead = 0 }) => {
  const [a, b] = s.clips!;
  const rows = s.split === 'rows';
  const A: [number, number, number, number] = rows ? [0, 0, 1080, 957] : [0, 0, 537, 1920];
  const B: [number, number, number, number] = rows ? [0, 963, 1080, 957] : [543, 0, 537, 1920];
  // `lead` = frames this split is shown before its EDL start (during a reveal)
  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Box r={A}><Clip id={a.clip} srcIn={Math.max(0, a.srcIn - lead / 30)} pos={a.pos} /></Box>
      <Box r={B}><Clip id={b.clip} srcIn={Math.max(0, b.srcIn - lead / 30)} pos={b.pos} /></Box>
    </AbsoluteFill>
  );
};

// diagonal half-plane that follows the brush stroke (bottom-left -> top-right)
const diagonalClip = (p: number) => {
  const d = [0.774, -0.633];
  const n = [0.633, 0.774];
  const t = -1215 + p * 2150;
  const o = [t * d[0], t * d[1]];
  const pt = (a: number, b: number) => `${o[0] + n[0] * a + d[0] * b}px ${o[1] + n[1] * a + d[1] * b}px`;
  return `polygon(${pt(4000, 0)}, ${pt(-4000, 0)}, ${pt(-4000, -4000)}, ${pt(4000, -4000)})`;
};

export const People: React.FC = () => {
  const f = useCurrentFrame();
  const offset = fr(11.0);
  const [s1, s2, s3, s4, s5] = shotsFor('S4');
  const rel = (sec: number) => fr(sec) - offset;

  const brushAt = rel(12.0) - 8; // stroke crosses the frame centre on the beat
  const brushDur = 12;
  const lead = rel(12.0) - brushAt;
  const reveal = brushProgress(f, brushAt + 1, brushDur);

  return (
    <AbsoluteFill style={{ background: C.black }}>
      <Sequence from={0} durationInFrames={rel(12.0) + 4}>
        <FullShot s={s1} />
      </Sequence>
      <Sequence from={brushAt} durationInFrames={rel(s2.end) - brushAt}>
        <AbsoluteFill style={{ clipPath: f < rel(12.0) + 4 ? diagonalClip(reveal) : undefined, zIndex: 2 }}>
          <Split s={s2} lead={lead} />
        </AbsoluteFill>
      </Sequence>
      <BrushStroke at={brushAt} dur={brushDur} />

      <Sequence from={rel(s3.start)} durationInFrames={rel(s3.end) - rel(s3.start)}>
        <FullShot s={s3} />
      </Sequence>
      <Sequence from={rel(s4.start)} durationInFrames={rel(s4.end) - rel(s4.start)}>
        <FullShot s={s4} />
      </Sequence>
      <BlockWipe at={rel(s4.start) - 3} dur={6} />
      <Sequence from={rel(s5.start)} durationInFrames={rel(s5.end) - rel(s5.start)}>
        <Split s={s5} />
      </Sequence>

      {/* accent line, centred on the seam between the two split panels, bold */}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', zIndex: 45 }}>
        <MaskLine at={rel(12.0) + 6} out={rel(13.0) + 20}>
          <Script size={92} style={{ fontFamily: F.body, fontWeight: 700 }}>
            Fresh sips<span style={{ color: C.pink }}>.</span> Big smiles<span style={{ color: C.lime }}>.</span>
          </Script>
        </MaskLine>
      </AbsoluteFill>
      <Sparkle at={rel(12.0) + 10} len={20} x={990} y={880} size={70} color={C.lime} />
    </AbsoluteFill>
  );
};
