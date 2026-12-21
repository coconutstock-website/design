import React from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, F } from '../brand';
import { Box, Clip, Photo, Rect } from '../components/media';
import { MaskLine } from '../components/type';
import { EDL, fr, panelEase } from '../timeline';
import { TextCard } from '../components/cards';

// SECTION 01 (0.0-6.0 s): the opening of reference 02, rebuilt from measurements of
// its frames. Three rows of flush 3:4 tiles (520 px, hairline gaps) slide left
// together at a constant 245 px/s, rows slightly out of phase, with new tiles
// entering from the right the whole time. Mostly stills; video tiles start playing
// as they slide in; one tile is a quick-cut montage. A large title holds still over
// the grid at the start; at 5.3 s the corridor tile grows to full screen.

const TITLE_IN = 6;
const TITLE_OUT = 105; // 3.5 s

// tile that cuts to a new shot every `every` frames (like the reference's montage tile)
const Montage: React.FC<{ items: [string, number][]; every: number; len: number }> = ({ items, every, len }) => {
  const n = Math.ceil(len / every);
  return (
    <>
      {Array.from({ length: n }).map((_, k) => {
        const [clip, s] = items[k % items.length];
        const lap = Math.floor(k / items.length);
        return (
          <Sequence key={k} from={k * every} durationInFrames={every} layout="none">
            <Clip id={clip} srcIn={s + lap * 0.3} />
          </Sequence>
        );
      })}
    </>
  );
};

export const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const I = EDL.intro;
  const LEN = fr(I.durationSec);
  const v = I.speed;
  const shift = (v * Math.min(f, LEN)) / fps;
  const expFrom = fr(I.expandFrom);
  const expTo = fr(I.expandTo);

  let expand: { r: Rect; t: any; from: number } | null = null;

  const tiles = I.rows.flatMap((row: any, ri: number) =>
    row.tiles.map((t: any, ti: number) => {
      const left0 = row.x0 + ti * I.tileW;
      // frame at which this tile enters from the right edge: videos start there
      const from = Math.max(0, Math.floor(((left0 - 1080) / v) * fps) - 2);
      const r: Rect = [left0 - shift + I.gap / 2, ri * I.rowH + I.gap / 2, I.tileW - I.gap, I.rowH - I.gap];
      if (t.expand) expand = { r, t, from };
      if (r[0] > 1080 || r[0] + r[2] < 0) return null;
      return (
        <Box key={`${ri}-${ti}`} r={r}>
          {t.clip && (
            <Sequence from={from} layout="none">
              <Clip id={t.clip} srcIn={t.srcIn} pos={t.pos} />
            </Sequence>
          )}
          {t.photo && <Photo id={t.photo} durationInFrames={LEN} push={0.06} pos={t.pos} />}
          {t.montage && <Montage items={t.montage} every={t.every} len={LEN} />}
          {t.card && <TextCard lines={t.card} bg={t.bg} width={r[2]} max={92} />}
        </Box>
      );
    }),
  );

  let overlay: React.ReactNode = null;
  if (expand && f >= expFrom) {
    const { r: er, t, from } = expand as { r: Rect; t: any; from: number };
    const p = interpolate(f, [expFrom, expTo], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: panelEase });
    const r = er.map((val, i) => val + ([0, 0, 1080, 1920][i] - val) * p) as Rect;
    overlay = (
      <Box r={r} z={30}>
        <Sequence from={from} layout="none">
          <Clip id={t.clip} srcIn={t.srcIn} pos={t.pos} />
        </Sequence>
      </Box>
    );
  }

  const shade = interpolate(f, [0, TITLE_IN + 4, TITLE_OUT, TITLE_OUT + 6], [0.4, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const big: React.CSSProperties = { fontFamily: F.display, fontWeight: 800, fontSize: 172, lineHeight: 0.95, color: C.white, letterSpacing: '0.005em', textAlign: 'center' };

  return (
    <AbsoluteFill style={{ background: C.black }}>
      {tiles}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 520, height: 880, zIndex: 10, opacity: shade,
        background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.62) 25%, rgba(0,0,0,0.62) 75%, rgba(0,0,0,0) 100%)' }} />
      {f < TITLE_OUT + 6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 640, height: 640, zIndex: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <MaskLine at={TITLE_IN} out={TITLE_OUT}><div style={big}>RACE TO</div></MaskLine>
          <MaskLine at={TITLE_IN + 3} out={TITLE_OUT}><div style={big}>SPACE<span style={{ color: C.pink }}>.</span></div></MaskLine>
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
