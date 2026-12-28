import React from 'react';
import {Img, OffthreadVideo, staticFile} from 'remotion';

/** Speed of every video clip, unless the clip has its own `rate`. */
export const RATE = 1.5;
/** `in` = seconds into the clip. x/y (0-1) choose which part stays when the frame trims an edge. Nothing zooms. */
export type Clip = {src: string; x: number; y: number; in?: number; rate?: number};

export const Media: React.FC<{c: Clip}> = ({c}) => {
  const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${c.x * 100}% ${c.y * 100}%`, display: 'block'};
  const src = staticFile(`media/${c.src}`);
  return c.in === undefined ? <Img src={src} style={style} /> : <OffthreadVideo src={src} trimBefore={Math.round(c.in * 30)} playbackRate={c.rate ?? RATE} muted style={style} />;
};
