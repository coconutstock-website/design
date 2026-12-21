import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { C } from '../brand';
import { Box, Clip, Rect } from '../components/media';
import { Center, Headline, MaskLine, Support } from '../components/type';
import { Sparkle } from '../components/doodles';
import { EDL, panelEase } from '../timeline';

// SECTION 01 (0.0-4.0 s), modelled on the opening of reference 02:
// from the very first frame the screen is three stacked rows of flush portrait
// tiles, every tile an independently playing event clip, every row sliding
// sideways at its own speed. The title holds still over the middle row, then the
// RACE TO SPACE corridor tile grows to full screen and hands over to section 02.

const LEN = 120; // 4 s
const EXPAND_FROM = 99; // 3.3 s
const EXPAND_TO = 116;
const TITLE_IN = 18;
const TITLE_OUT = 95;

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { rows, tileW, rowH, gap } = EDL.intro;

  let expand: { r: Rect; t: any } | null = null;

  const tiles = rows.flatMap((row: any, ri: number) => {
    // constant, linear slide: like a film strip, no easing
    const dx = row.x0 + row.travel * Math.min(f, LEN) / LEN;
    const y = ri * rowH;
    return row.tiles.map((t: any, ti: number) => {
      const r: Rect = [dx + ti * tileW + gap / 2, y + gap / 2, tileW - gap, rowH - gap];
      if (t.expand) expand = { r, t };
      if (r[0] > 1080 || r[0] + r[2] < 0) return null;
      return (
        <Box key={`${ri}-${ti}`} r={r}>
          <Clip id={t.clip} srcIn={t.srcIn} pos={t.pos} />
        </Box>
      );
    });
  });

  // title shade over the middle row (fades with the title)
  const shade = interpolate(f, [TITLE_IN - 4, TITLE_IN + 4, TITLE_OUT, TITLE_OUT + 6], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  let overlay: React.ReactNode = null;
  if (expand && f >= EXPAND_FROM) {
    const { r: er, t } = expand as { r: Rect; t: any };
    const p = interpolate(f, [EXPAND_FROM, EXPAND_TO], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: panelEase });
    const r = er.map((v, i) => v + ([0, 0, 1080, 1920][i] - v) * p) as Rect;
    overlay = (
      <Box r={r} z={30}>
        <Clip id={t.clip} srcIn={t.srcIn} pos={t.pos} />
      </Box>
    );
  }

  return (
    <AbsoluteFill style={{ background: C.black }}>
      {tiles}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 640, height: 640, zIndex: 10, opacity: shade,
        background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.55) 30%, rgba(0,0,0,0.55) 70%, rgba(0,0,0,0) 100%)' }} />
      {f < TITLE_OUT + 6 && (
        <Center top={860}>
          <MaskLine at={TITLE_IN} out={TITLE_OUT}>
            <Headline size={100}>RACE TO SPACE</Headline>
          </MaskLine>
          <div style={{ height: 18 }} />
          <MaskLine at={TITLE_IN + 5} out={TITLE_OUT}>
            <Support size={36}>
              WITH COCONUT STOCK<span style={{ color: C.pink }}>.</span>
            </Support>
          </MaskLine>
          <MaskLine at={TITLE_IN + 8} out={TITLE_OUT} dur={6}>
            <div style={{ width: 120, height: 7, borderRadius: 4, background: C.lime, marginTop: 20 }} />
          </MaskLine>
        </Center>
      )}
      <Sparkle at={TITLE_IN + 4} len={20} x={960} y={840} size={86} color={C.lime} />
      <Sparkle at={TITLE_IN + 34} len={16} x={120} y={1110} size={56} color={C.pink} rot={20} />
      {overlay}
    </AbsoluteFill>
  );
};
