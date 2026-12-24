import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {DREAM, MONTSERRAT, QUICKSAND} from './fonts';

const BLUSH = '#FEDDE2';
const PINK = '#FF3294';
const LIME = '#DEFA85';
const GROUND = '#101010';

/** Word onsets, measured frame by frame in the reference (30 fps). */
export const CUES = {
  and: 12, with: 16, that: 24, the: 35, year: 45, season: 79,
  comes: 116, to: 127, an: 131, end: 135,
  good: 164, night: 171, pictures: 225,
} as const;

type Word = {text: string; family: string; weight: number; size: number; x: number; y: number; at: number; tail?: string};
type Ink = {l: number; r: number; a: number; d: number; adv: number};

let ctx: CanvasRenderingContext2D | null = null;
const ink = (text: string, family: string, weight: number, size: number): Ink => {
  ctx ??= document.createElement('canvas').getContext('2d')!;
  ctx.font = `${weight} 1000px "${family}"`;
  const m = ctx.measureText(text);
  const k = size / 1000;
  return {l: -m.actualBoundingBoxLeft * k, r: m.actualBoundingBoxRight * k, a: m.actualBoundingBoxAscent * k, d: m.actualBoundingBoxDescent * k, adv: m.width * k};
};

/** Dream Coast is sized by real glyph height, then limited by line width, so any cut of the face fits. */
const fit = (text: string, height: number, maxWidth: number, sample = text) => {
  const s = ink(sample, DREAM, 400, 1000);
  const w = ink(text, DREAM, 400, 1000);
  return Math.min((height / s.a) * 1000, (maxWidth / (w.r - w.l)) * 1000);
};

const YEAR = 520; // 48% of frame: starts from the reference's 42%, widened for Montserrat ExtraBold
const YEAR_AT = {start: [45, 47, 49, 51], settle: [54, 59, 64, 69]};

type Stack = {words: Word[]; year?: {x: number; y: number; size: number; slot: number; cap: number; dy: number}; from: number; to: number};

/** Place words by ink bounds, then centre the finished stack once. Nothing moves afterwards. */
const centre = (s: Stack): Stack => {
  let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
  const grow = (x0: number, x1: number, y0: number, y1: number) => { l = Math.min(l, x0); r = Math.max(r, x1); t = Math.min(t, y0); b = Math.max(b, y1); };
  for (const w of s.words) { const i = ink(w.text + (w.tail ?? ''), w.family, w.weight, w.size); grow(w.x + i.l, w.x + i.r, w.y - i.a, w.y + i.d); }
  if (s.year) grow(s.year.x, s.year.x + s.year.slot * 4, s.year.y - s.year.cap, s.year.y);
  const dx = 540 - (l + r) / 2, dy = 960 - (t + b) / 2;
  return {...s, words: s.words.map((w) => ({...w, x: w.x + dx, y: w.y + dy})), year: s.year && {...s.year, x: s.year.x + dx, y: s.year.y + dy}};
};

const build = (dream: boolean): Stack[] => {
  const q = (text: string, size: number, at: number) => ({text, family: QUICKSAND, weight: 500, size, at});
  const d = (text: string, size: number, at: number, tail?: string) => ({text, family: DREAM, weight: 400, size, at, tail});
  const left = (w: Omit<Word, 'x' | 'y'>, edge: number, y: number): Word => ({...w, x: edge - ink(w.text, w.family, w.weight, w.size).l, y});
  const right = (w: Omit<Word, 'x' | 'y'>, edge: number, y: number): Word => ({...w, x: edge - ink(w.text, w.family, w.weight, w.size).r, y});

  // Without Dream Coast (WIP only) sizes are reserved, not drawn.
  const withH = 122, endH = 142, goodH = 128;
  const withS = dream ? fit('With', withH, 480) : 0;

  // 1. And / With / that the / 2026 / season…
  const slotEm = Math.max(...'0123456789'.split('').map((c) => ink(c, MONTSERRAT, 800, 1).adv));
  const slotTight = slotEm * 0.955;
  const size = YEAR / (slotTight * 4);
  const cap = ink('2', MONTSERRAT, 800, size).a;
  const over = ink('0', MONTSERRAT, 800, size).d;
  const yAnd = 0, yWith = yAnd + 24 + withH, yThe = yWith + 92, yYear = yThe + 24 + cap, ySeason = yYear + 70;
  const the = right(q('the', 100, CUES.the), YEAR - 6, yThe);
  const theL = the.x + ink('the', QUICKSAND, 500, 100).l;
  const s1: Word[] = [
    left(q('And', 96, CUES.and), 6, yAnd),
    ...(dream ? [left(d('With', withS, CUES.with), 0, yWith)] : []),
    right(q('that', 50, CUES.that), theL - 18, yThe - 26),
    the,
    left(q('season…', 64, CUES.season), 4, ySeason),
  ];

  // 2. Comes / to an / End
  const comesI = ink('Comes', QUICKSAND, 500, 112);
  const yEnd = 28 + endH;
  const an = left(q('an', 50, CUES.an), 74, yEnd);
  const s2: Word[] = [
    left(q('Comes', 112, CUES.comes), 0, 0),
    left(q('to', 50, CUES.to), 46, yEnd - 58),
    an,
    ...(dream ? [left(d('End', fit('End', endH, 330), CUES.end), an.x + ink('an', QUICKSAND, 500, 50).r + 26, yEnd)] : []),
  ];
  void comesI;

  // 3. Good / Night!
  const goodS = dream ? Math.min(fit('Good', goodH, 420, 'G'), fit('Night!', goodH, 470, 'N')) : 0;
  const goodD = dream ? ink('Good', DREAM, 400, goodS).d : 0;
  const s3: Word[] = dream ? [left(d('Good', goodS, CUES.good), 0, 0), left(d('Night', goodS, CUES.night, '!'), 14, goodD + 20 + goodH)] : [];

  return [
    {words: s1, year: {x: 0, y: yYear, size, slot: YEAR / 4, cap, dy: over}, from: 0, to: CUES.comes},
    {words: s2, from: CUES.comes, to: CUES.good},
    {words: s3, from: CUES.good, to: CUES.pictures},
  ].map((s) => (s.words.length ? centre(s) : s));
};

const REELS = ['78902', '45670', '67012', '12456']; // each reel ends on its digit of 2026

const Year: React.FC<{y: NonNullable<Stack['year']>}> = ({y}) => {
  const frame = useCurrentFrame();
  const pad = y.dy + 3;
  const pitch = y.cap * 1.28;
  return (
    <>
      {REELS.map((reel, i) => {
        const p = interpolate(frame, [YEAR_AT.start[i] - 1, YEAR_AT.settle[i]], [-1, reel.length - 1], {
          extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
        });
        const x = y.x + y.slot * i;
        return (
          <React.Fragment key={i}>
            <clipPath id={`slot${i}`}>
              <rect x={x} y={y.y - y.cap - pad} width={y.slot} height={y.cap + pad * 2} />
            </clipPath>
            <g clipPath={`url(#slot${i})`}>
              {reel.split('').map((c, n) => {
                const g = ink(c, MONTSERRAT, 800, y.size);
                return (
                  <text key={n} x={x + y.slot / 2 - (g.l + g.r) / 2} y={y.y + (n - p) * pitch} fontFamily={MONTSERRAT} fontWeight={800} fontSize={y.size} fill={PINK}>{c}</text>
                );
              })}
            </g>
          </React.Fragment>
        );
      })}
    </>
  );
};

export const Opening: React.FC<{dream: boolean}> = ({dream}) => {
  const frame = useCurrentFrame();
  const stacks = useMemo(() => build(dream), [dream]);
  const s = stacks.find((k) => frame >= k.from && frame < k.to);
  return (
    <AbsoluteFill style={{backgroundColor: GROUND}}>
      <svg width={1080} height={1920} style={{fontKerning: 'normal'}}>
        {s?.words.filter((w) => frame >= w.at).map((w) => (
          <text key={w.text} x={w.x} y={w.y} fontFamily={w.family} fontWeight={w.weight} fontSize={w.size} fill={BLUSH}>
            {w.text}{w.tail ? <tspan fill={LIME}>{w.tail}</tspan> : null}
          </text>
        ))}
        {s?.year && frame >= CUES.year ? <Year y={s.year} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
