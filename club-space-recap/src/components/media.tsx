import React from 'react';
import { Img, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

// Light, selective correction only. The red / purple Club Space lighting is kept.
// Values are small exposure lifts for the darkest red-room clips; no colour filter.
const GRADE: Record<string, string> = {
  IMG_6031: 'brightness(1.14) contrast(1.04)',
  IMG_6048: 'brightness(1.10) contrast(1.03)',
  IMG_6084: 'brightness(1.10) contrast(1.03)',
  IMG_6093: 'brightness(1.08) contrast(1.03)',
  IMG_6095: 'brightness(1.12) contrast(1.04)',
  IMG_6096: 'brightness(1.12) contrast(1.04)',
  IMG_6099: 'brightness(1.08) contrast(1.03)',
  IMG_6109: 'brightness(1.10) contrast(1.03)',
  IMG_6110: 'brightness(1.06)',
  IMG_6136: 'brightness(1.10) contrast(1.03)',
  IMG_6172: 'brightness(1.18) contrast(1.04)',
  IMG_6174: 'brightness(1.16) contrast(1.04)',
  IMG_6179: 'brightness(1.10) contrast(1.03)',
  IMG_6215: 'brightness(1.14) contrast(1.04)',
};

export const clipSrc = (id: string) => staticFile(`raw-footage/${id}.mp4`);
export const photoSrc = (id: string) => staticFile(`photos/${id}.jpg`);

type MediaProps = {
  pos?: string;
  scale?: number;
  origin?: string;
  style?: React.CSSProperties;
};

// A real event clip, always muted (music + ambient beds are mixed separately).
// Never mirrored: no negative scale is ever applied to footage.
export const Clip: React.FC<MediaProps & { id: string; srcIn: number }> = ({ id, srcIn, pos = '50% 50%', scale = 1, origin = '50% 50%', style }) => {
  const { fps } = useVideoConfig();
  return (
    <OffthreadVideo
      src={clipSrc(id)}
      trimBefore={Math.round(srcIn * fps)}
      muted
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: pos,
        transform: `scale(${Math.abs(scale)})`,
        transformOrigin: origin,
        filter: GRADE[id] ?? 'none',
        ...style,
      }}
    />
  );
};

// A still photo with a controlled digital push-in over its on-screen life.
export const Photo: React.FC<MediaProps & { id: string; durationInFrames: number; push?: number }> = ({
  id, durationInFrames, push = 0.07, pos = '50% 50%', origin = '50% 50%', style,
}) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, durationInFrames], [1, 1 + push], { extrapolateRight: 'clamp' });
  return (
    <Img
      src={photoSrc(id)}
      style={{
        position: 'absolute', inset: 0, width: '100%', height: '100%',
        objectFit: 'cover', objectPosition: pos,
        transform: `scale(${s})`, transformOrigin: origin, ...style,
      }}
    />
  );
};

// Rect helper used by the panel layouts.
export type Rect = [number, number, number, number];
export const Box: React.FC<{ r: Rect; z?: number; clip?: string; children: React.ReactNode; bg?: string }> = ({ r, z = 1, clip, children, bg = '#101010' }) => (
  <div
    style={{
      position: 'absolute', left: r[0], top: r[1], width: r[2], height: r[3],
      overflow: 'hidden', zIndex: z, clipPath: clip, background: bg,
    }}
  >
    {children}
  </div>
);
