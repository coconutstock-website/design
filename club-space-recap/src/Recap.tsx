import React from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from 'remotion';
import { C, loadBrandFonts } from './brand';
import { EDL, fr } from './timeline';
import { clipSrc } from './components/media';
import { Intro } from './scenes/Intro';
import { Atmosphere } from './scenes/Atmosphere';
import { Experience } from './scenes/Experience';
import { People } from './scenes/People';
import { Collage } from './scenes/Collage';
import { Peak } from './scenes/Peak';
import { Outro } from './scenes/Outro';

loadBrandFonts();

const SCENES: Record<string, React.FC> = { S1: Intro, S2: Atmosphere, S3: Experience, S4: People, S5: Collage, S6: Peak, S7: Outro };

export const Recap: React.FC = () => (
  <AbsoluteFill style={{ background: C.black }}>
    {EDL.sections.map((s: any) => {
      const Scene = SCENES[s.id];
      return (
        <Sequence key={s.id} name={`${s.id} ${s.name}`} from={fr(s.start)} durationInFrames={fr(s.end) - fr(s.start)}>
          <Scene />
        </Sequence>
      );
    })}

    {/* soundtrack */}
    <Html5Audio src={staticFile(EDL.music.file)} volume={0.92} />

    {/* authentic event audio, mixed low under the music */}
    {EDL.ambientAudio.map((a: any, i: number) => (
      <Sequence key={`amb${i}`} from={fr(a.start)} durationInFrames={fr(a.end) - fr(a.start)}>
        <Html5Audio src={clipSrc(a.clip)} trimBefore={fr(a.srcIn)} volume={(f) => a.volume * Math.min(1, f / 6, (fr(a.end) - fr(a.start) - f) / 6)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
