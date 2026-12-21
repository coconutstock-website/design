import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F } from '../brand';
import { Box, Clip, Photo, Rect } from '../components/media';
import { EDL, panelEase } from '../timeline';
import { MaskLine } from '../components/type';

// SECTION 01 (0.0-4.0 s): the opening of reference 02, rebuilt from measurements
// of its frames. Three rows of flush 3:4 tiles (520 px, hairline gaps) all slide
// left at one constant speed (245 px/s), each row slightly out of phase. A large
// title holds still over the moving grid; at 3.3 s the RACE TO SPACE corridor
// tile grows to full screen.

const LEN = 120;
const EXPAND_FROM = 99;
const EXPAND_TO = 116;
const TITLE_IN = 6;
const TITLE_OUT = 95;

const TitleTile: React.FC<{ t: any }> = ({ t }) => (
  <AbsoluteFill style={{ background: t.bg, alignItems: 'center', justifyContent: 'center' }}>
    {t.title.map((line: string, i: number) => (
      <div key={i} style={{ fontFamily: F.display, fontWeight: 800, fontSize: 92, lineHeight: 0.98, color: C.white, letterSpacing: '0.01em' }}>
        {line}
        {i === t.title.length - 1 && <span style={{ color: C.pink }}>.</span>}
      </div>
    ))}
    <div style={{ width: 90, height: 7, borderRadius: 4, background: C.lime, margin: '26px 0 22px' }} />
    <div style={{ fontFamily: F.body, fontWeight: 600, fontSize: 26, letterSpacing: '0.24em', color: C.lime }}>{t.sub}</div>
  </AbsoluteFill>
);

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { rows, tileW, rowH, gap, speed } = EDL.intro;
  const shift = (speed * Math.min(f, LEN)) / fps;

  const shade = interpolate(f, [0, TITLE_IN + 4, TITLE_OUT, TITLE_OUT + 6], [0.4, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  let expand: { r: Rect; t: any } | null = null;

  const tiles = rows.flatMap((row: any, ri: number) =>
    row.tiles.map((t: any, ti: number) => {
      const r: Rect = [row.x0 + ti * tileW - shift + gap / 2, ri * rowH + gap / 2, tileW - gap, rowH - gap];
      if (t.expand) expand = { r, t };
      if (r[0] > 1080 || r[0] + r[2] < 0) return null;
      return (
        <Box key={`${ri}-${ti}`} r={r}>
          {t.clip && <Clip id={t.clip} srcIn={t.srcIn} pos={t.pos} />}
          {t.photo && <Photo id={t.photo} durationInFrames={LEN} push={0.06} pos={t.pos} />}
          {t.title && <TitleTile t={t} />}
        </Box>
      );
    }),
  );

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
      <div style={{ position: 'absolute', left: 0, right: 0, top: 520, height: 880, zIndex: 10, opacity: shade,
        background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.62) 25%, rgba(0,0,0,0.62) 75%, rgba(0,0,0,0) 100%)' }} />
      {f < TITLE_OUT + 6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, height: 640, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <MaskLine at={TITLE_IN} out={TITLE_OUT}>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 172, lineHeight: 0.95, color: C.white, letterSpacing: '0.005em', textAlign: 'center' }}>RACE TO</div>
          </MaskLine>
          <MaskLine at={TITLE_IN + 3} out={TITLE_OUT}>
            <div style={{ fontFamily: F.display, fontWeight: 800, fontSize: 172, lineHeight: 0.95, color: C.white, letterSpacing: '0.005em', textAlign: 'center' }}>
              SPACE<span style={{ color: C.pink }}>.</span>
            </div>
          </MaskLine>
          <MaskLine at={TITLE_IN + 7} out={TITLE_OUT} dur={6}>
            <div style={{ width: 150, height: 9, borderRadius: 5, background: C.lime, margin: '26px auto 22px' }} />
          </MaskLine>
          <MaskLine at={TITLE_IN + 9} out={TITLE_OUT}>
            <div style={{ fontFamily: F.body, fontWeight: 700, fontSize: 50, letterSpacing: '0.16em', color: C.white, textAlign: 'center' }}>WITH COCONUT STOCK</div>
          </MaskLine>
        </div>
      )}
      {overlay}
    </AbsoluteFill>
  );
};
