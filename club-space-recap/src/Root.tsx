import React from 'react';
import { Composition } from 'remotion';
import { Recap } from './Recap';
import { EDL, TOTAL } from './timeline';
import { SIMPLE_RUNNERS_TOTAL, SIMPLE_TOTAL, SimpleCut } from './simple/SimpleCut';

export const Root: React.FC = () => (
  <>
  <Composition
    id="CoconutStockClubSpaceRecap"
    component={Recap}
    durationInFrames={TOTAL}
    fps={EDL.fps}
    width={EDL.width}
    height={EDL.height}
  />
  {/* 15 s simple cut: hard cuts only, no transitions / effects / text */}
  <Composition id="CoconutStockRunHydrate15" component={SimpleCut} defaultProps={{ version: 'main' as const }} durationInFrames={SIMPLE_TOTAL} fps={30} width={1080} height={1920} />
  {/* same 15 s simple cut, version that opens on the runners */}
  <Composition id="CoconutStockRunHydrate15Runners" component={SimpleCut} defaultProps={{ version: 'runners' as const }} durationInFrames={SIMPLE_RUNNERS_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
