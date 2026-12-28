import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {loadFonts} from './fonts';
import {Montage} from './Montage';
import {CUES, Opening} from './Opening';

export const Recap: React.FC<{wip: boolean; stickers: boolean}> = ({wip, stickers}) => {
  const [handle] = useState(() => delayRender('Loading brand fonts'));
  const [dream, setDream] = useState<boolean | null>(null);
  useEffect(() => { loadFonts(wip).then(setDream).catch(cancelRender); }, [wip]);
  useEffect(() => { if (dream !== null) continueRender(handle); }, [dream, handle]);
  return (
    <AbsoluteFill style={{backgroundColor: '#101010'}}>
      {dream === null ? null : <Sequence durationInFrames={CUES.pictures} name="Opening"><Opening dream={dream} stickers={stickers} /></Sequence>}
      {dream === null ? null : <Montage />}
      <Audio src={staticFile('audio/reference.m4a')} />
    </AbsoluteFill>
  );
};
