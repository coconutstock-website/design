import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, F } from '../brand';

// Brand typography card (editorial text tile). Solid brand colour, heavy display
// lettering, the closing full stop in an accent colour. Text auto-fits the tile.
const PAIRS: Record<string, { fg: string; dot: string }> = {
  [C.darkGreen]: { fg: C.lime, dot: C.pink },
  [C.pink]: { fg: C.white, dot: C.darkGreen },
  [C.lime]: { fg: C.darkGreen, dot: C.pink },
  [C.sky]: { fg: C.darkGreen, dot: C.pink },
  [C.cream]: { fg: C.darkGreen, dot: C.pink },
};

export const TextCard: React.FC<{ lines: string[]; bg: string; width: number; appearAt?: number; max?: number }> = ({ lines, bg, width, appearAt = -100, max = 64 }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [appearAt, appearAt + 6], [1.25, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
  const { fg, dot } = PAIRS[bg] ?? { fg: C.white, dot: C.pink };
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(max, (width - 56) / (longest * 0.74));
  return (
    <AbsoluteFill style={{ background: bg, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ transform: `scale(${s})`, textAlign: 'center', fontFamily: F.display, fontWeight: 800, color: fg, fontSize: size, lineHeight: 1.02, letterSpacing: '0.01em' }}>
        {lines.map((l, i) => {
          const last = i === lines.length - 1 && l.endsWith('.');
          return (
            <div key={i} style={{ whiteSpace: 'nowrap' }}>
              {last ? l.slice(0, -1) : l}
              {last && <span style={{ color: dot }}>.</span>}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
