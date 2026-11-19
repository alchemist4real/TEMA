/**
 * Remotion Root Entry Point
 * 
 * Registers the 1080p 60FPS composition for the Kinetic Editorial Video Engine.
 */

import React from 'react';
import { Composition } from 'remotion';
import { EditorialComposition } from './VideoComposition';

export const RemotionRoot = () => {
  return (
    <>
      <Composition
        id="EditorialComposition"
        component={EditorialComposition}
        durationInFrames={3510} // 58.50s @ 60fps
        fps={60}
        width={1920}
        height={1080}
      />
    </>
  );
};
