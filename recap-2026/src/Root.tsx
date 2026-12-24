import React from 'react';
import {Composition} from 'remotion';
import {END} from './Montage';
import {Recap} from './Recap';

const base = {component: Recap, durationInFrames: END, fps: 30, width: 1080, height: 1920} as const;

export const Root: React.FC = () => (
  <>
    {/* Final. Refuses to render until public/fonts/DreamCoast.(otf|ttf|woff2) is present. */}
    <Composition id="Recap" {...base} defaultProps={{wip: false, stickers: true}} />
    {/* Review copy only: Montserrat ExtraBold stands in for Dream Coast. */}
    <Composition id="RecapWIP" {...base} defaultProps={{wip: true, stickers: true}} />
  </>
);
