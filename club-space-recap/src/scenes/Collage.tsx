import React from 'react';
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from 'remotion';
import { C, F } from '../brand';
import { Box, Clip, Photo, Rect } from '../components/media';
import { EDL, fr, panelEase } from '../timeline';

// SECTION 05 (15.0-19.0 s). Edge-to-edge moving contact sheet (reference 02):
// three columns drift independently (left up, centre down, right up), tiles change
// on the beat, column widths re-balance at 17.0, and the CO2 crowd clip expands to
// full screen to hand over to the peak section.

const GAP = 6;
const H = 1920;
const LEN = 120; // 4 s
const WIDTHS_A = [380, 340, 360];
const WIDTHS_B = [330, 420, 330];

const TextTile: React.FC<{ text: string; bg: string; appearAt: number }> = ({ text, bg, appearAt }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [appearAt, appearAt + 6], [1.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  const fg = bg === C.pink ? C.white : C.lime;
  const words = text.split(' ');
  return (
    <AbsoluteFill style={{ background: bg, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ transform: `scale(${s})`, textAlign: 'center', fontFamily: F.display, fontWeight: 800, color: fg, fontSize: 64, lineHeight: 1.02, letterSpacing: '0.01em' }}>
        {words.map((w, i) => (
          <div key={i}>{w}{i === words.length - 1 && <span style={{ color: bg === C.pink ? C.darkGreen : C.pink }}>.</span>}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Collage: React.FC = () => {
  const f = useCurrentFrame();
  const cols: any[] = EDL.collage.columns;
  const shiftAt = fr(EDL.collage.layoutShift) - fr(15.0);
  const expandAt = fr(EDL.collage.expandStart) - fr(15.0);

  // column widths with a beat-timed layout shift
  const k = interpolate(f, [shiftAt, shiftAt + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: panelEase });
  const widths = WIDTHS_A.map((w, i) => w + (WIDTHS_B[i] - w) * k);
  const xs = [0, widths[0] + GAP / 2, widths[0] + widths[1] + GAP];
  const ws = [widths[0] - GAP / 2, widths[1] - GAP, widths[2] - GAP / 2];

  let expandRect: Rect | null = null;
  let expandTile: any = null;

  const columns = cols.map((col, ci) => {
    // drift: continuous, linear, each column its own direction
    const start = col.drift > 0 ? -col.drift - 60 : 0;
    const drift = start + col.drift * (f / LEN);
    // entry: columns slide in from alternating ends, staggered by 2 frames
    const dir = ci % 2 === 0 ? 1 : -1;
    const entry = interpolate(f, [ci * 2, ci * 2 + 10], [dir * 900, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: panelEase });
    const total = col.tiles.reduce((a: number, t: any) => a + t.h + GAP, 0);
    // three copies of the stack (above / main / below) so a sliding column never exposes empty space
    const copies = [-1, 0, 1].flatMap((c) => col.tiles.map((t: any, ti: number) => ({ t, ti, c })));
    const pos0 = drift + entry;
    let acc = 0;
    return copies.map(({ t, ti, c }: any) => {
      if (ti === 0) acc = 0;
      const r: Rect = [xs[ci], pos0 + c * total + acc, ws[ci], t.h];
      acc += t.h + GAP;
      if (t.expand && c === 0) {
        expandTile = t;
        expandRect = r;
      }
      if (r[1] > H || r[1] + r[3] < 0) return null;
      const appear = t.at !== undefined ? fr(t.at) - fr(15.0) : -1;
      return (
        <Box key={`${ci}-${c}-${ti}`} r={r}>
          {t.clip && <Clip id={t.clip} srcIn={t.srcIn} />}
          {t.photo && <Photo id={t.photo} durationInFrames={LEN} push={0.1} />}
          {t.text && f < appear && t.before && <Photo id={t.before} durationInFrames={LEN} push={0.1} />}
          {t.text && f >= appear && <TextTile text={t.text} bg={t.bg} appearAt={appear} />}
        </Box>
      );
    });
  });

  // hand-off: the expanding tile grows from its live position to full screen
  let overlay: React.ReactNode = null;
  if (expandRect && f >= expandAt) {
    const p = interpolate(f, [expandAt, LEN - 3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: panelEase });
    const er = expandRect as Rect;
    const r = er.map((v: number, i: number) => v + ([0, 0, 1080, H][i] - v) * p) as Rect;
    overlay = (
      <Box r={r} z={20}>
        {/* same Sequence context as the tile underneath, so playback stays in sync */}
        <Clip id={(expandTile as any).clip} srcIn={(expandTile as any).srcIn} />
      </Box>
    );
  }

  return (
    <AbsoluteFill style={{ background: C.black }}>
      {columns}
      {overlay}
    </AbsoluteFill>
  );
};
