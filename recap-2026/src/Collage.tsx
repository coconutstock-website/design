import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import raw from './collage.json';
import {Clip, Media} from './Media';

/** Three full-width rows of half-width tiles gliding left together, as in the collage reference (about 11 px per frame). */
const W = 540, H = 640;
/** A tile flips through its pictures; `at` = frames from the start of the collage. */
const rows = raw as (Clip & {at: number})[][][];
const COLS = rows[0].length;

export const Collage: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const speed = (W * COLS - 1080) / (len - 1);
  // The reference has a slight handheld sway on top of the glide.
  const sway = Math.sin(f / 34) * 0.55;
  return (
    <AbsoluteFill style={{backgroundColor: '#101010', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `rotate(${sway}deg) scale(1.03)`}}>
        {rows.map((row, r) => row.map((tile, c) => {
          const enter = Math.max(0, Math.floor((c * W - 1080 - 60) / speed));
          const leave = Math.min(len, Math.ceil(((c + 1) * W + 60) / speed));
          return (
            <div key={`${r}-${c}`} style={{position: 'absolute', left: 0, top: r * H, width: W + 1, height: H + 1, overflow: 'hidden', transform: `translateX(${c * W - f * speed}px)`}}>
              {tile.map((clip, i) => {
                const from = Math.max(enter, clip.at);
                return (
                  <Sequence key={clip.src} from={from} durationInFrames={(tile[i + 1]?.at ?? leave) - from} layout="none">
                    <Media c={clip} />
                  </Sequence>
                );
              })}
            </div>
          );
        }))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
