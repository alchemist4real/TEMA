/**
 * Remotion Video Composition Adapter
 * 
 * Enables rendering the Kinetic Editorial Video Engine using Remotion's CLI:
 *   npx remotion render adapters/remotion/Root.jsx EditorialComposition out/video.mp4
 */

import React, { useEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig, AbsoluteFill, Audio, staticFile } from 'remotion';

export const EditorialComposition = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const iframeRef = useRef(null);

  const currentTime = frame / fps;

  useEffect(() => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      const win = iframeRef.current.contentWindow;
      if (typeof win.__SEEK__ === 'function') {
        win.__SEEK__(currentTime);
      }
    }
  }, [currentTime]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      <iframe
        ref={iframeRef}
        src={staticFile('index.html?mode=render')}
        style={{
          width: 1920,
          height: 1080,
          border: 'none',
          overflow: 'hidden'
        }}
        title="Kinetic Editorial Canvas"
      />
      <Audio src={staticFile('master_audio_mix.wav')} />
    </AbsoluteFill>
  );
};
