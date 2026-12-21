import edlJson from './edl.json';
import { Easing, interpolate } from 'remotion';
import type { Rect } from '../components/media';

export const EDL = edlJson as any;
export const FPS: number = EDL.fps;
export const fr = (sec: number) => Math.round(sec * FPS);
export const TOTAL = fr(EDL.durationSec);

export type Shot = {
  section: string; clip?: string; photo?: string; srcIn?: number; start: number; end: number;
  desc: string; zoomOut?: boolean; burst?: [number, number]; split?: 'rows' | 'cols';
  clips?: { clip: string; srcIn: number; pos?: string }[]; pos?: string;
};
export const shotsFor = (section: string): Shot[] => EDL.shots.filter((s: Shot) => s.section === section);
export const section = (id: string) => EDL.sections.find((s: any) => s.id === id);

// Editorial easing for panel moves: quick start, soft landing.
export const panelEase = Easing.bezier(0.75, 0, 0.18, 1);

// Interpolate a rectangle through keyframes [frame, rect].
export const rectAt = (frame: number, keys: [number, Rect][]): Rect => {
  if (frame <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [f0, r0] = keys[i];
    const [f1, r1] = keys[i + 1];
    if (frame <= f1) {
      const t = interpolate(frame, [f0, f1], [0, 1], { easing: panelEase, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      return r0.map((v, k) => v + (r1[k] - v) * t) as Rect;
    }
  }
  return keys[keys.length - 1][1];
};
