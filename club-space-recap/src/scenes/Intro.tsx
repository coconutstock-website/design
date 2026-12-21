import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { C } from '../brand';
import { Box, Clip, Rect } from '../components/media';
import { Center, Headline, MaskLine, Support } from '../components/type';
import { Sparkle } from '../components/doodles';
import { EDL, fr, rectAt } from '../timeline';

// SECTION 01 (0.0-4.0 s). Progressive video collage in the manner of reference 01:
// one full-screen clip, then independently playing panels arrive one at a time
// from the top, the side and the bottom; the layout keeps re-composing; the
// centred title holds still on top; one panel finally expands to full screen.

const W = 1080;
const H = 1920;

// [frame, rect] keyframes, rect = [x, y, w, h]
const LAYOUT: Record<string, [number, Rect][]> = {
  P1: [[0, [0, 0, W, H]], [27, [0, 0, W, H]], [42, [0, 760, 540, 1160]], [45, [0, 760, 540, 1160]], [57, [0, 760, 540, 560]], [69, [0, 760, 540, 560]], [84, [0, 0, 540, 700]], [99, [0, 0, 500, 700]]],
  P2: [[12, [0, -760, W, 760]], [24, [0, 0, W, 760]], [69, [0, 0, W, 760]], [84, [0, 700, W, 620]], [99, [0, 700, W, 620]]],
  P3: [[27, [W, 760, 540, 1160]], [42, [540, 760, 540, 1160]], [45, [540, 760, 540, 1160]], [57, [540, 760, 540, 560]], [69, [540, 760, 540, 560]], [84, [540, 0, 540, 700]], [99, [500, 0, 580, 700]], [116, [0, 0, W, H]]],
  P4: [[45, [0, H, W, 600]], [57, [0, 1320, W, 600]], [69, [0, 1320, 640, 600]], [84, [0, 1320, 640, 600]], [99, [0, 1320, 600, 600]]],
  P5: [[57, [W, 1320, 440, 600]], [69, [640, 1320, 440, 600]], [84, [640, 1320, 440, 600]], [99, [600, 1320, 480, 600]]],
  P6: [[84, [60, 1380, 300, 420]], [99, [60, 1380, 300, 420]]],
};
// stacking: P2 slides over P1/P3 during the row swap; P3 tops everything while expanding
const Z = (id: string, f: number) => {
  if (id === 'P3') return f >= 99 ? 30 : 3;
  if (id === 'P2') return 5;
  if (id === 'P6') return 8;
  return 2;
};

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const panels: any[] = EDL.intro;
  const titleOut = 95;

  return (
    <AbsoluteFill style={{ background: C.black }}>
      {panels.map((p) => {
        const from = fr(p.start);
        const until = p.id === 'P3' ? fr(4.0) : fr(p.end);
        if (f < from || f >= until) return null;
        const r = rectAt(f, LAYOUT[p.id]);
        // the inset reveals upward through a mask with a small settle
        let clip: string | undefined;
        if (p.id === 'P6') {
          const k = interpolate(f, [84, 92], [100, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
          clip = `inset(${k}% 0 0 0)`;
        }
        return (
          <Box key={p.id} r={r} z={Z(p.id, f)} clip={clip}>
            <Sequence from={from} layout="none">
              <Clip id={p.clip} srcIn={p.srcIn} pos={p.pos} />
            </Sequence>
            {p.id === 'P6' && <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 4px ${C.cream}` }} />}
            {p.id === 'P2' && f >= 69 && (
              // soft local shade so the title reads on mobile; fades with the title
              <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0.48), rgba(0,0,0,0.12) 75%)', opacity: interpolate(f, [72, 80, titleOut, titleOut + 6], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }} />
            )}
          </Box>
        );
      })}

      {/* Main centred title, over the middle row (P2) */}
      {f < titleOut + 6 && (
        <Center top={870}>
          <MaskLine at={75} out={titleOut}>
            <Headline size={100}>RACE TO SPACE</Headline>
          </MaskLine>
          <div style={{ height: 18 }} />
          <MaskLine at={80} out={titleOut}>
            <Support size={36}>
              WITH COCONUT STOCK<span style={{ color: C.pink }}>.</span>
            </Support>
          </MaskLine>
          <MaskLine at={83} out={titleOut} dur={6}>
            <div style={{ width: 120, height: 7, borderRadius: 4, background: C.lime, marginTop: 20 }} />
          </MaskLine>
        </Center>
      )}
      <Sparkle at={78} len={18} x={930} y={845} size={90} color={C.lime} />
      <Sparkle at={82} len={14} x={150} y={1150} size={56} color={C.pink} rot={20} />
    </AbsoluteFill>
  );
};
