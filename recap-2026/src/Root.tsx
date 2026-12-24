import React from 'react';
import {Composition} from 'remotion';
import {Recap} from './Recap';

const base = {component: Recap, durationInFrames: 720, fps: 30, width: 1080, height: 1920} as const;

export const Root: React.FC = () => (
  <>
    {/* Final. Refuses to render until public/fonts/DreamCoast.(otf|ttf|woff2) is present. */}
    <Composition id="Recap" {...base} defaultProps={{wip: false}} />
    {/* Review copy. Leaves the Dream Coast words blank; never substitutes a font. */}
    <Composition id="RecapWIP" {...base} defaultProps={{wip: true}} />
  </>
);
