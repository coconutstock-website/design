import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import raw from './collage.json';
import {Clip, Media} from './Media';
import {MONTSERRAT, QUICKSAND} from './fonts';

/** Three full-width rows of half-width tiles gliding left together, as in the collage reference (10.5 px per frame). */
const W = 540, H = 640;
type Tile = Clip[] | 'brands' | 'year';
const rows = raw as unknown as Tile[][];
const COLS = rows[0].length;
/** When flipping tiles change picture: frames from the start of the collage, on the soundtrack's beats. Keyed by column. */
const FLIPS: Record<number, number[]> = {1: [13, 26, 38, 51], 2: [51, 63, 82, 94], 4: [140, 153, 165]};

const BRANDS = ['Von Dutch', 'lululemon', 'Pepsi', 'tarte', 'Unwell', 'Bloomingdale’s', 'Nikki Beach', 'Club Space'];
const Words: React.FC<{kind: 'brands' | 'year'}> = ({kind}) =>
  kind === 'year' ? (
    <AbsoluteFill style={{background: '#FF3294', color: '#FEDDE2', justifyContent: 'center', paddingLeft: 44}}>
      <div style={{fontFamily: QUICKSAND, fontWeight: 500, fontSize: 62, lineHeight: 1}}>the</div>
      <div style={{fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 178, lineHeight: 1, letterSpacing: -5}}>2026</div>
      <div style={{fontFamily: QUICKSAND, fontWeight: 500, fontSize: 62, lineHeight: 1}}>season</div>
    </AbsoluteFill>
  ) : (
    <AbsoluteFill style={{background: '#012317', color: '#DEFA85', justifyContent: 'center', paddingLeft: 40}}>
      {BRANDS.map((b) => <div key={b} style={{fontFamily: MONTSERRAT, fontWeight: 800, fontSize: 54, lineHeight: 1.28, letterSpacing: -1.5, whiteSpace: 'nowrap'}}>{b}</div>)}
    </AbsoluteFill>
  );

export const Collage: React.FC<{len: number}> = ({len}) => {
  const f = useCurrentFrame();
  const speed = (W * COLS - 1080) / (len - 1);
  const x = -f * speed;
  // The reference has a slight handheld sway on top of the glide.
  const sway = Math.sin(f / 34) * 0.55;
  return (
    <AbsoluteFill style={{backgroundColor: '#101010', overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `rotate(${sway}deg) scale(1.03)`}}>
        {rows.map((row, r) => row.map((tile, c) => {
          const enter = Math.max(0, Math.floor((c * W - 1080 - 60) / speed));
          const leave = Math.min(len, Math.ceil(((c + 1) * W + 60) / speed));
          const flips = FLIPS[c] ?? [];
          const n = Array.isArray(tile) ? flips.slice(0, tile.length - 1).filter((t) => f >= t).length : 0;
          return (
            <Sequence key={`${r}-${c}`} from={enter} durationInFrames={leave - enter} layout="none">
              <div style={{position: 'absolute', left: 0, top: r * H, width: W + 1, height: H + 1, overflow: 'hidden', transform: `translateX(${c * W + x}px)`}}>
                {Array.isArray(tile) ? <Media c={tile[n]} /> : <Words kind={tile} />}
              </div>
            </Sequence>
          );
        }))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
