import React from 'react';
import { AbsoluteFill, Html5Audio, OffthreadVideo, Sequence, staticFile } from 'remotion';
import EDL_MAIN from '../timeline/edl_simple.json';
import EDL_RUNNERS from '../timeline/edl_simple_runners.json';
import { clipSrc } from '../components/media';

// Simple 15 s cut: full-screen shots joined by straight cuts on the beat.
// No transitions, no effects, no zooms, no text, no stickers, no photos.
// Event clips keep their original look (only cropped to 9:16 by cover-fit).
const fps = EDL_MAIN.fps;
const f = (s: number) => Math.round(s * fps);

type Shot = { src?: string; clip?: string; srcIn: number; start: number; end: number };

export const SIMPLE_TOTAL = f(EDL_MAIN.durationSec);
export const SIMPLE_RUNNERS_TOTAL = f(EDL_RUNNERS.durationSec);

const TIMELINES = { main: EDL_MAIN, runners: EDL_RUNNERS };

export const SimpleCut: React.FC<{ version?: 'main' | 'runners' }> = ({ version = 'main' }) => {
  const EDL = TIMELINES[version];
  return (
  <AbsoluteFill style={{ background: '#000' }}>
    {(EDL.shots as Shot[]).map((s, i) => (
      <Sequence key={i} from={f(s.start)} durationInFrames={f(s.end) - f(s.start)}>
        <OffthreadVideo
          src={s.clip ? clipSrc(s.clip) : staticFile(s.src!)}
          trimBefore={f(s.srcIn)}
          muted
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </Sequence>
    ))}
    <Html5Audio src={staticFile(EDL.music.file)} volume={0.85} />
    {EDL.ambientAudio.map((a, i) => (
      <Sequence key={`a${i}`} from={f(a.start)} durationInFrames={f(a.end) - f(a.start)}>
        <Html5Audio src={clipSrc(a.clip)} trimBefore={f(a.srcIn)} volume={a.volume} />
      </Sequence>
    ))}
  </AbsoluteFill>
  );
};
