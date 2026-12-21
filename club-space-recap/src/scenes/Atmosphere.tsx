import React from 'react';
import { AbsoluteFill } from 'remotion';
import { C } from '../brand';
import { CutList } from '../components/Shots';
import { fr, shotsFor } from '../timeline';

// SECTION 02 (6.0-7.0 s). The expanded corridor tile plays on full screen, then a
// beat cut (with punch-in) to the "Portal to Club Space" neon sign.
export const Atmosphere: React.FC = () => (
  <AbsoluteFill style={{ background: C.black }}>
    <CutList shots={shotsFor('S2')} offset={fr(6.0)} punch />
  </AbsoluteFill>
);
