import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { C } from '../brand';

// All doodles are original SVG paths, drawn with a stroke-reveal and timed in
// frames relative to their parent <Sequence>. Each lives ~0.3-0.8 s on screen.

const ease = Easing.bezier(0.33, 0, 0.2, 1);

type Life = { at: number; len?: number }; // start frame, lifetime in frames

const useLife = ({ at, len = 18 }: Life, drawFrames = 7) => {
  const f = useCurrentFrame() - at;
  const draw = interpolate(f, [0, drawFrames], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const out = interpolate(f, [len - 5, len], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const pop = interpolate(f, [0, 5, 9], [0.6, 1.08, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return { f, draw, out, pop, visible: f >= 0 && f <= len };
};

const Svg: React.FC<{ x: number; y: number; size: number; rot?: number; scale?: number; opacity?: number; children: React.ReactNode; vb?: number }> = ({ x, y, size, rot = 0, scale = 1, opacity = 1, children, vb = 100 }) => (
  <svg
    viewBox={`0 0 ${vb} ${vb}`}
    width={size}
    height={size}
    style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `rotate(${rot}deg) scale(${scale})`, opacity, overflow: 'visible', zIndex: 50, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.35))' }}
  >
    {children}
  </svg>
);

const stroke = (color: string, w: number, draw: number) => ({
  fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const,
  pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw,
});

// Four-point sparkle, slightly hand-wobbled.
export const Sparkle: React.FC<Life & { x: number; y: number; size?: number; color?: string; rot?: number }> = ({ x, y, size = 110, color = C.lime, rot = 0, ...life }) => {
  const { draw, out, pop, visible } = useLife(life, 6);
  if (!visible) return null;
  return (
    <Svg x={x} y={y} size={size} rot={rot} scale={pop} opacity={out}>
      <path d="M50 4 C53 33 60 44 96 50 C61 55 53 66 50 96 C47 66 39 56 4 50 C40 45 47 33 50 4 Z" {...stroke(color, 5.5, draw)} />
    </Svg>
  );
};

// Small hand-drawn five-point star.
export const Star: React.FC<Life & { x: number; y: number; size?: number; color?: string; rot?: number }> = ({ x, y, size = 70, color = C.pink, rot = -8, ...life }) => {
  const { draw, out, pop, visible } = useLife(life, 7);
  if (!visible) return null;
  return (
    <Svg x={x} y={y} size={size} rot={rot} scale={pop} opacity={out}>
      <path d="M50 6 L61 37 L94 38 L67 58 L78 92 L50 71 L21 91 L33 58 L6 37 L39 37 Z" {...stroke(color, 6, draw)} />
    </Svg>
  );
};

// Minimal water-droplet outline.
export const Droplet: React.FC<Life & { x: number; y: number; size?: number; color?: string }> = ({ x, y, size = 90, color = C.lime, ...life }) => {
  const { f, draw, out, pop, visible } = useLife(life, 8);
  if (!visible) return null;
  const bob = Math.sin(f / 4) * 4;
  return (
    <Svg x={x} y={y + bob} size={size} scale={pop} opacity={out}>
      <path d="M50 6 C62 30 82 48 82 66 C82 84 67 95 50 95 C33 95 18 84 18 66 C18 48 38 30 50 6 Z" {...stroke(color, 5.5, draw)} />
      <path d="M33 66 C33 75 39 81 46 82" {...stroke(color, 5, Math.max(0, draw * 1.4 - 0.4))} />
    </Svg>
  );
};

// Curved motion trails (three arcs).
export const MotionLines: React.FC<Life & { x: number; y: number; size?: number; color?: string; rot?: number }> = ({ x, y, size = 200, color = C.pink, rot = 0, ...life }) => {
  const { draw, out, visible } = useLife(life, 7);
  if (!visible) return null;
  return (
    <Svg x={x} y={y} size={size} rot={rot} opacity={out}>
      <path d="M8 30 C35 14 62 14 92 26" {...stroke(color, 5, draw)} />
      <path d="M14 52 C40 40 64 40 88 50" {...stroke(color, 5, Math.max(0, draw * 1.2 - 0.15))} />
      <path d="M22 74 C44 64 64 64 82 72" {...stroke(color, 5, Math.max(0, draw * 1.4 - 0.3))} />
    </Svg>
  );
};

// Energetic hand-drawn underline (swoosh).
export const Underline: React.FC<Life & { x: number; y: number; width: number; color?: string }> = ({ x, y, width, color = C.pink, ...life }) => {
  const { draw, out, visible } = useLife(life, 8);
  if (!visible) return null;
  return (
    <svg viewBox="0 0 400 40" width={width} height={width / 10} style={{ position: 'absolute', left: x - width / 2, top: y, opacity: out, overflow: 'visible', zIndex: 50 }}>
      <path d="M6 26 C90 10 190 8 300 16 C340 19 370 22 394 14" {...stroke(color, 9, draw)} />
    </svg>
  );
};

// Branded starburst: rays start outside radius `r` so the product and logo stay clear.
export const Starburst: React.FC<Life & { x: number; y: number; r: number; color?: string; rays?: number }> = ({ x, y, r, color = C.lime, rays = 12, ...life }) => {
  const { f, draw, out, visible } = useLife(life, 6);
  if (!visible) return null;
  const grow = interpolate(f, [0, 8], [0.85, 1.05], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const size = r * 3.4;
  const c = size / 2;
  return (
    <svg width={size} height={size} style={{ position: 'absolute', left: x - c, top: y - c, opacity: out, overflow: 'visible', zIndex: 50, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.4))' }}>
      {Array.from({ length: rays }).map((_, i) => {
        const a = (i / rays) * Math.PI * 2 + 0.13;
        const r0 = r * grow * 1.08;
        const r1 = r * grow * (i % 2 ? 1.38 : 1.58);
        return (
          <line key={i} x1={c + Math.cos(a) * r0} y1={c + Math.sin(a) * r0} x2={c + Math.cos(a) * r1} y2={c + Math.sin(a) * r1}
            stroke={i % 3 === 0 ? C.pink : color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        );
      })}
    </svg>
  );
};

// Hand-drawn pink brush stroke that sweeps across the frame. Returns the stroke's
// leading-edge x (0..1) so the caller can reveal the next clip behind it.
export const brushProgress = (frame: number, at: number, dur: number) =>
  interpolate(frame, [at, at + dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.6, 0, 0.3, 1) });

export const BrushStroke: React.FC<{ at: number; dur: number }> = ({ at, dur }) => {
  const frame = useCurrentFrame();
  const p = brushProgress(frame, at, dur);
  const tail = brushProgress(frame, at + dur * 0.55, dur * 0.75);
  if (frame < at || tail >= 1) return null;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0, zIndex: 60, overflow: 'visible' }}>
      <path
        d="M-120 1500 C200 1300 380 1080 560 960 C760 830 900 640 1200 420"
        fill="none" stroke={C.pink} strokeWidth={190} strokeLinecap="round"
        pathLength={1} strokeDasharray={`${Math.max(0.0001, p - tail)} 2`} strokeDashoffset={-tail}
      />
    </svg>
  );
};

// Quick lime-green graphic block wipe (~5 frames), sweeping bottom -> top.
export const BlockWipe: React.FC<{ at: number; dur?: number }> = ({ at, dur = 5 }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < 0 || f > dur) return null;
  const p = f / dur; // 0..1
  const top = interpolate(p, [0, 0.5, 1], [100, 0, 0]);
  const bottom = interpolate(p, [0, 0.5, 1], [0, 0, 100]);
  return <div style={{ position: 'absolute', left: 0, right: 0, top: `${top}%`, bottom: `${bottom}%`, background: C.lime, zIndex: 60 }} />;
};

// Hand-drawn curved arrow (shaft draws first, then the head).
export const Arrow: React.FC<Life & { x: number; y: number; size?: number; color?: string; rot?: number; flip?: boolean }> = ({ x, y, size = 200, color = C.lime, rot = 0, ...life }) => {
  const { draw, out, visible } = useLife(life, 8);
  if (!visible) return null;
  return (
    <Svg x={x} y={y} size={size} rot={rot} opacity={out}>
      <path d="M10 20 C30 60 55 78 86 82" {...stroke(color, 6, Math.min(1, draw * 1.25))} />
      <path d="M68 66 L88 82 L66 94" {...stroke(color, 6, Math.max(0, draw * 2.5 - 1.5))} />
    </Svg>
  );
};
