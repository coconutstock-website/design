import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/** Die-cut photo stickers. x/y = centre, h = height, r = resting tilt. `at` sits on a voice or drum hit; `to` is the text cut. */
type Sticker = {name: string; x: number; y: number; h: number; r: number; at: number; to: number; move: 'slap' | 'pop' | 'spin'; from?: number};
export const stickers: Sticker[] = [
  // And With that the 2026 season…
  {name: 'wellup', x: 815, y: 480, h: 480, r: 9, at: 16, to: 116, move: 'slap'},
  {name: 'gaylord', x: 265, y: 1480, h: 440, r: -10, at: 35, to: 116, move: 'pop'},
  {name: 'vondutch', x: 800, y: 1450, h: 400, r: 8, at: 79, to: 116, move: 'spin', from: 1},
  {name: 'dog', x: 235, y: 420, h: 440, r: -7, at: 96, to: 116, move: 'slap'},
  // Comes to an End
  {name: 'evermore', x: 780, y: 1350, h: 460, r: 9, at: 135, to: 164, move: 'slap'},
  {name: 'guest', x: 310, y: 500, h: 500, r: -6, at: 146, to: 164, move: 'pop'},
  // Good Night! One per drum hit until the pictures arrive.
  {name: 'garnish', x: 270, y: 480, h: 480, r: -10, at: 181, to: 225, move: 'slap'},
  {name: 'pepsi', x: 800, y: 1440, h: 460, r: 10, at: 194, to: 225, move: 'slap'},
  {name: 'orebella', x: 810, y: 520, h: 420, r: 8, at: 200, to: 225, move: 'spin', from: 1},
  {name: 'bloomingdales', x: 280, y: 1420, h: 440, r: -8, at: 206, to: 225, move: 'pop'},
];

const One: React.FC<{s: Sticker}> = ({s}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const f = frame - s.at;
  if (f < 0 || frame >= s.to) return null;
  // Start one frame in, so the sticker is already visible on the hit.
  const p = spring({frame: f + 1, fps, config: {damping: 11, stiffness: 260, mass: 0.55}});
  const scale = s.move === 'slap' ? interpolate(p, [0, 1], [1.38, 1]) : interpolate(p, [0, 1], [0.15, 1]);
  const spin = interpolate(p, [0, 1], [s.move === 'spin' ? 70 * (s.from ?? 1) : s.move === 'slap' ? -14 : 10, 0]);
  const slide = s.move === 'spin' ? interpolate(p, [0, 1], [420 * (s.from ?? 1), 0]) : 0;
  // Hand-placed, stop-motion wobble: a new tilt every five frames once it has landed.
  const step = Math.floor(f / 5);
  const wobble = f < 10 ? 0 : [1.6, -1.4, 0.8, -1.8][step % 4];
  const lift = Math.abs(1 - p);
  return (
    <Img
      src={staticFile(`media/stickers/${s.name}.png`)}
      style={{
        position: 'absolute', left: s.x, top: s.y, height: s.h, maxWidth: 'none',
        opacity: s.move === 'slap' ? interpolate(f, [0, 2], [0.75, 1], {extrapolateRight: 'clamp'}) : 1,
        transform: `translate(-50%, -50%) translateX(${slide}px) rotate(${s.r + spin + wobble}deg) scale(${scale})`,
        filter: `drop-shadow(0 ${6 + lift * 40}px ${8 + lift * 30}px rgba(0,0,0,0.55))`,
      }}
    />
  );
};

export const Stickers: React.FC = () => <>{stickers.map((s) => <One key={s.name} s={s} />)}</>;
