import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { C, F } from '../brand';

// Die-cut stickers: bold black lettering + a small cartoon icon, wrapped in a
// white cut-out border (stacked drop-shadows follow the artwork's outline) with a
// soft shadow. They pop in on a beat with a small overshoot, settle with a
// gentle tilt, and pop out. All icons are original SVG drawings.

const INK = '#141414';
const ol = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const Icon: Record<string, React.FC<{ s: number }>> = {
  coconut: ({ s }) => (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <path d="M12 46 C12 78 30 94 50 94 C70 94 88 78 88 46 Z" fill={C.green} {...ol} />
      <path d="M22 60 C28 74 38 82 48 84" fill="none" stroke="#6CC27A" strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={50} cy={46} rx={38} ry={14} fill="#FFFFFF" {...ol} />
      <ellipse cx={50} cy={46} rx={24} ry={7} fill={C.cream} stroke="#8B6A4E" strokeWidth={3} />
    </svg>
  ),
  palm: ({ s }) => (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <path d="M50 40 C46 60 48 80 44 96 L56 96 C58 80 56 60 56 40 Z" fill="#B98A5C" {...ol} />
      <path d="M53 38 C40 20 20 20 6 34 C24 30 38 34 53 38 Z" fill={C.green} {...ol} />
      <path d="M53 38 C66 18 86 18 96 32 C80 28 66 32 53 38 Z" fill={C.green} {...ol} />
      <path d="M53 38 C44 26 40 12 48 4 C54 16 56 26 53 38 Z" fill="#4CAF50" {...ol} />
      <path d="M53 38 C34 40 22 52 20 66 C32 52 42 46 53 38 Z" fill="#4CAF50" {...ol} />
      <path d="M53 38 C72 40 84 52 84 66 C74 52 64 46 53 38 Z" fill={C.green} {...ol} />
    </svg>
  ),
  bolt: ({ s }) => (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <path d="M58 4 L22 56 L46 56 L36 96 L80 38 L54 38 Z" fill={C.brightYellow} {...ol} />
      <path d="M52 16 L34 48" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
    </svg>
  ),
  drops: ({ s }) => (
    <svg width={s * 1.6} height={s} viewBox="0 0 160 100">
      {[0, 52, 100].map((x, i) => {
        const k = [1, 0.9, 0.72][i];
        return (
          <g key={i} transform={`translate(${x + 6} ${18 + (1 - k) * 60}) scale(${k})`}>
            <path d="M28 4 C36 22 50 36 50 54 C50 70 40 80 28 80 C16 80 6 70 6 54 C6 36 20 22 28 4 Z" fill={C.blue} {...ol} />
            <path d="M18 52 C18 60 22 66 28 68" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  ),
  sparkle: ({ s }) => (
    <svg width={s} height={s} viewBox="0 0 100 100">
      <path d="M50 4 C54 34 64 46 96 50 C64 55 54 66 50 96 C46 66 36 55 4 50 C36 46 46 34 50 4 Z" fill={C.pink} {...ol} />
    </svg>
  ),
  cheers: ({ s }) => (
    <svg width={s * 1.3} height={s} viewBox="0 0 130 100">
      <g transform="rotate(-16 40 60)">
        <path d="M14 48 C14 76 26 92 42 92 C58 92 70 76 70 48 Z" fill={C.cream} {...ol} />
        <path d="M14 48 L28 30 L56 30 L70 48 Z" fill="#FFFFFF" {...ol} />
        <path d="M44 30 L50 4" {...ol} />
      </g>
      <g transform="rotate(16 90 60)">
        <path d="M60 48 C60 76 72 92 88 92 C104 92 116 76 116 48 Z" fill={C.cream} {...ol} />
        <path d="M60 48 L74 30 L102 30 L116 48 Z" fill="#FFFFFF" {...ol} />
        <path d="M84 30 L80 4" {...ol} />
      </g>
      <path d="M65 16 L65 6 M56 20 L50 12 M74 20 L80 12" stroke={C.pink} strokeWidth={5} strokeLinecap="round" />
    </svg>
  ),
};

export type StickerProps = {
  at: number; // start frame (local to parent Sequence)
  len?: number; // frames on screen
  x: number; // centre
  y: number;
  lines: string[];
  icon?: keyof typeof Icon;
  iconSide?: 'left' | 'right' | 'top' | 'bottom';
  size?: number; // font size of the lettering
  rot?: number;
  accent?: string; // optional colour for the last character (e.g. "!" or ".")
};

export const Sticker: React.FC<StickerProps> = ({ at, len = 30, x, y, lines, icon, iconSide = 'left', size = 76, rot = -5, accent }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > len) return null;
  const pop = interpolate(f, [0, 4, 7, 10], [0.2, 1.14, 0.96, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const out = interpolate(f, [len - 4, len], [1, 0.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const outScale = interpolate(f, [len - 4, len], [1, 0.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const wobble = Math.sin(f / 5) * 1.2;
  const IconC = icon ? Icon[icon] : null;
  const B = Math.round(size * 0.16); // die-cut border thickness
  const cut = [
    `drop-shadow(${B}px 0 0 #fff)`, `drop-shadow(-${B}px 0 0 #fff)`,
    `drop-shadow(0 ${B}px 0 #fff)`, `drop-shadow(0 -${B}px 0 #fff)`,
    'drop-shadow(0 8px 10px rgba(0,0,0,0.45))',
  ].join(' ');
  const vertical = iconSide === 'top' || iconSide === 'bottom';
  const text = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      {lines.map((l, i) => {
        const last = i === lines.length - 1 && accent;
        return (
          <div key={i} style={{ fontFamily: F.label, fontWeight: 900, fontSize: size, lineHeight: 0.92, letterSpacing: '-0.01em', color: INK, whiteSpace: 'nowrap' }}>
            {last ? l.slice(0, -1) : l}
            {last && <span style={{ color: accent }}>{l.slice(-1)}</span>}
          </div>
        );
      })}
    </div>
  );
  const ic = IconC ? <IconC s={size * 1.45} /> : null;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, zIndex: 70, opacity: out,
        transform: `translate(-50%, -50%) rotate(${rot + wobble}deg) scale(${pop * outScale})`,
        filter: cut,
      }}
    >
      <div style={{ display: 'flex', flexDirection: vertical ? 'column' : 'row', alignItems: 'center', gap: size * 0.12 }}>
        {(iconSide === 'left' || iconSide === 'top') && ic}
        {text}
        {(iconSide === 'right' || iconSide === 'bottom') && ic}
      </div>
    </div>
  );
};

// Photo sticker: a real image (e.g. the Club Space neon sign cut from an event
// photo) given the same die-cut white border, shadow and pop as the text stickers.
export const ImageSticker: React.FC<{ at: number; len?: number; x: number; y: number; src: string; size?: number; rot?: number }> = ({ at, len = 30, x, y, src, size = 300, rot = -5 }) => {
  const f = useCurrentFrame() - at;
  if (f < 0 || f > len) return null;
  const pop = interpolate(f, [0, 4, 7, 10], [0.2, 1.14, 0.96, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) });
  const out = interpolate(f, [len - 4, len], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const outScale = interpolate(f, [len - 4, len], [1, 0.6], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const wobble = Math.sin(f / 5) * 1.2;
  const B = Math.round(size * 0.04);
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 70, opacity: out,
      transform: `translate(-50%, -50%) rotate(${rot + wobble}deg) scale(${pop * outScale})`,
      filter: `drop-shadow(${B}px 0 0 #fff) drop-shadow(-${B}px 0 0 #fff) drop-shadow(0 ${B}px 0 #fff) drop-shadow(0 -${B}px 0 #fff) drop-shadow(0 8px 12px rgba(0,0,0,0.5))` }}>
      <img src={src} style={{ width: size, height: size, display: 'block' }} />
    </div>
  );
};
