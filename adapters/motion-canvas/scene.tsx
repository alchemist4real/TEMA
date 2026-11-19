/**
 * Motion Canvas Scene Adapter
 * 
 * Maps the 9 scenes of the Kinetic Editorial Video Engine to Motion Canvas
 * generator functions and signals.
 */

import { makeScene2D } from '@motion-canvas/2d';
import { all, sequence, waitFor } from '@motion-canvas/core';

export default makeScene2D(function* (view) {
  // Scene 1: Typewriter Intro & Giant Kinetic WHAT? (0.00s - 10.77s)
  yield* waitFor(8.75); // Typing intro
  yield* waitFor(2.02); // Kinetic WHAT? fast strobe cuts

  // Scene 2: Is this & HD Camera Rig Zoom into 'i' (10.77s - 16.30s)
  yield* waitFor(1.83); // Is this
  yield* waitFor(2.26); // Kinetic THIS
  yield* waitFor(1.44); // Camera zoom to dot

  // Scene 3: 3D Photo Globe, Exploded Constellation & Carousel Ring (16.30s - 37.00s)
  yield* waitFor(5.62);  // Accelerating globe spin
  yield* waitFor(4.50);  // Flanking text cycle
  yield* waitFor(5.08);  // Transient peak explosion
  yield* waitFor(5.50);  // 3D Carousel ring assembly

  // Scene 4: Japanese Poster Collage Moodboard (37.00s - 40.50s)
  yield* waitFor(3.50);

  // Scene 5: Pinterest Masonry Infinite Scroll (40.50s - 46.00s)
  yield* waitFor(5.50);

  // Scene 6: Risograph / Serigraph Overprint Beats (46.00s - 49.00s)
  yield* waitFor(3.00);

  // Scene 7: Kinetic Climax Strobes (49.00s - 53.00s)
  yield* waitFor(4.00);

  // Scene 8 & 9: Thanks & Glitch Outro (53.00s - 58.50s)
  yield* waitFor(2.50);
  yield* waitFor(3.00);
});
