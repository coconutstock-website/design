import React, {useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {Stickers} from './Stickers';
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

/** The display face is sized by real glyph height, then limited by line width, so any cut of the face fits. */
type Face = {family: string; weight: number};
const fit = (face: Face, text: string, height: number, maxWidth: number, sample = text) => {
  const s = ink(sample, face.family, face.weight, 1000);
  const w = ink(text, face.family, face.weight, 1000);
  return Math.min((height / s.a) * 1000, (maxWidth / (w.r - w.l)) * 1000);
};

const YEAR = 520; // 48% of frame: starts from the reference's 42%, widened for Montserrat ExtraBold
// One digit resolves before the next takes over, left to right, as in the reference.
const YEAR_AT = {start: [45, 51, 57, 63], settle: [54, 60, 66, 72]};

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
  // Review copies use Montserrat ExtraBold, the brand guide's stand-in for display type. The final requires Dream Coast.
  const face: Face = dream ? {family: DREAM, weight: 400} : {family: MONTSERRAT, weight: 800};
  const q = (text: string, size: number, at: number) => ({text, family: QUICKSAND, weight: 500, size, at});
  const d = (text: string, size: number, at: number, tail?: string) => ({text, ...face, size, at, tail});
  const left = (w: Omit<Word, 'x' | 'y'>, edge: number, y: number): Word => ({...w, x: edge - ink(w.text, w.family, w.weight, w.size).l, y});
  const right = (w: Omit<Word, 'x' | 'y'>, edge: number, y: number): Word => ({...w, x: edge - ink(w.text, w.family, w.weight, w.size).r, y});

  const withH = 122, endH = 142, goodH = 128;
  const withS = fit(face, 'With', withH, 440);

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
    left(d('With', withS, CUES.with), 0, yWith),
    right(q('that', 50, CUES.that), theL - 18, yThe - 26),
    the,
    left(q('season…', 64, CUES.season), 4, ySeason),
  ];

  // 2. Comes / to an / End
  const yEnd = 28 + endH;
  const an = left(q('an', 50, CUES.an), 74, yEnd);
  const s2: Word[] = [
    left(q('Comes', 112, CUES.comes), 0, 0),
    left(q('to', 50, CUES.to), 46, yEnd - 58),
    an,
    left(d('End', fit(face, 'End', endH, 370), CUES.end), an.x + ink('an', QUICKSAND, 500, 50).r + 26, yEnd),
  ];

  // 3. Good / Night!
  const goodS = Math.min(fit(face, 'Good', goodH, 440, 'G'), fit(face, 'Night!', goodH, 480, 'N'));
  const goodD = ink('Good', face.family, face.weight, goodS).d;
  const s3: Word[] = [left(d('Good', goodS, CUES.good), 0, 0), left(d('Night', goodS, CUES.night, '!'), 14, goodD + 20 + goodH)];

  return [
    {words: s1, year: {x: 0, y: yYear, size, slot: YEAR / 4, cap, dy: over}, from: 0, to: CUES.comes},
    {words: s2, from: CUES.comes, to: CUES.good},
    {words: s3, from: CUES.good, to: CUES.pictures},
  ].map(centre);
};

const REELS = ['012', '890', '012', '456']; // each reel ends on its digit of 2026

const Year: React.FC<{y: NonNullable<Stack['year']>}> = ({y}) => {
  const frame = useCurrentFrame();
  const pitch = y.cap * 1.3;
  const pos = (i: number, f: number) => interpolate(f, [YEAR_AT.start[i], YEAR_AT.settle[i]], [-0.45, REELS[i].length - 1], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic),
  });
  // Feathered slot: solid across the digit, soft above and below it.
  const feather = y.cap * 0.13;
  const top = y.y - y.cap - y.dy - feather, height = y.cap + (y.dy + feather) * 2;
  const edge = feather / height;
  return (
    <>
      <linearGradient id="feather" x1="0" y1="0" x2="0" y2="1">
        <stop offset={0} stopColor="#000" /><stop offset={edge} stopColor="#fff" />
        <stop offset={1 - edge} stopColor="#fff" /><stop offset={1} stopColor="#000" />
      </linearGradient>
      {REELS.map((reel, i) => {
        if (frame < YEAR_AT.start[i]) return null;
        const p = pos(i, frame);
        const speed = Math.abs(p - pos(i, frame - 1)) * pitch;
        const alpha = interpolate(frame, [YEAR_AT.start[i], YEAR_AT.start[i] + 5], [0.3, 1], {extrapolateRight: 'clamp'});
        const x = y.x + y.slot * i;
        return (
          <React.Fragment key={i}>
            <mask id={`slot${i}`} maskUnits="userSpaceOnUse" x={x} y={top} width={y.slot} height={height}>
              <rect x={x} y={top} width={y.slot} height={height} fill="url(#feather)" />
            </mask>
            <filter id={`blur${i}`} filterUnits="userSpaceOnUse" x={x - 20} y={top - 200} width={y.slot + 40} height={height + 400} colorInterpolationFilters="sRGB">
              <feGaussianBlur stdDeviation={`0 ${speed * 0.16}`} />
            </filter>
            <g mask={`url(#slot${i})`} opacity={alpha}>
              <g filter={speed > 1.5 ? `url(#blur${i})` : undefined}>
                {reel.split('').map((c, n) => {
                  const g = ink(c, MONTSERRAT, 800, y.size);
                  return (
                    <text key={n} x={x + y.slot / 2 - (g.l + g.r) / 2} y={y.y + (n - p) * pitch} fontFamily={MONTSERRAT} fontWeight={800} fontSize={y.size} fill={PINK}>{c}</text>
                  );
                })}
              </g>
            </g>
          </React.Fragment>
        );
      })}
    </>
  );
};

/** Lands on the voice onset, then settles upward into its final place within six frames. */
const Reveal: React.FC<{w: Word}> = ({w}) => {
  const f = useCurrentFrame() - w.at;
  if (f < 0) return null;
  const opts = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)} as const;
  return (
    <text x={w.x} y={w.y + interpolate(f, [0, 6], [w.size * 0.16, 0], opts)} opacity={interpolate(f, [0, 4], [0.4, 1], opts)} fontFamily={w.family} fontWeight={w.weight} fontSize={w.size} fill={BLUSH}>
      {w.text}{w.tail ? <tspan fill={LIME}>{w.tail}</tspan> : null}
    </text>
  );
};

export const Opening: React.FC<{dream: boolean; stickers: boolean}> = ({dream, stickers}) => {
  const frame = useCurrentFrame();
  const stacks = useMemo(() => build(dream), [dream]);
  const s = stacks.find((k) => frame >= k.from && frame < k.to);
  return (
    <AbsoluteFill style={{backgroundColor: GROUND}}>
      {stickers ? <Stickers /> : null}
      <svg width={1080} height={1920} style={{position: 'absolute', fontKerning: 'normal'}}>
        {s?.words.map((w) => <Reveal key={w.text} w={w} />)}
        {s?.year && frame >= CUES.year ? <Year y={s.year} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
