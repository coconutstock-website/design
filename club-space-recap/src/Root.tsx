import React from 'react';
import { Composition } from 'remotion';
import { Recap } from './Recap';
import { EDL, TOTAL } from './timeline';

export const Root: React.FC = () => (
  <Composition
    id="CoconutStockClubSpaceRecap"
    component={Recap}
    durationInFrames={TOTAL}
    fps={EDL.fps}
    width={EDL.width}
    height={EDL.height}
  />
);
