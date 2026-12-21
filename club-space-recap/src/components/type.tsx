import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, F } from '../brand';

const ease = Easing.bezier(0.2, 0.8, 0.2, 1);

const shadow = '0 4px 24px rgba(0,0,0,0.55), 0 2px 4px rgba(0,0,0,0.5)';

// Line of text that rises out of a mask, then stays perfectly still.
export const MaskLine: React.FC<{
  at: number; children: React.ReactNode; style?: React.CSSProperties; out?: number; dur?: number;
}> = ({ at, children, style, out, dur = 9 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const o = out === undefined ? 1 : interpolate(f, [out, out + 5], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  if (f < at) return null;
  return (
    <div style={{ overflow: 'hidden', paddingBottom: 6, opacity: o }}>
      <div style={{ transform: `translateY(${(1 - p) * 105}%)`, textShadow: shadow, ...style }}>{children}</div>
    </div>
  );
};

export const Headline: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 104, color = C.white, style }) => (
  <span style={{ fontFamily: F.display, fontWeight: 800, fontSize: size, letterSpacing: '0.01em', lineHeight: 1, color, whiteSpace: 'nowrap', ...style }}>{children}</span>
);

export const Support: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 40, color = C.white, style }) => (
  <span style={{ fontFamily: F.body, fontWeight: 600, fontSize: size, letterSpacing: '0.28em', color, whiteSpace: 'nowrap', ...style }}>{children}</span>
);

export const Script: React.FC<{ children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties }> = ({ children, size = 72, color = C.white, style }) => (
  <span style={{ fontFamily: F.script, fontWeight: 600, fontSize: size, color, whiteSpace: 'nowrap', ...style }}>{children}</span>
);

export const Center: React.FC<{ top: number; children: React.ReactNode; z?: number }> = ({ top, children, z = 40 }) => (
  <div style={{ position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: z }}>{children}</div>
);
