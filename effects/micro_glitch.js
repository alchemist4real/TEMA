/**
 * Micro-Block Pixel Glitch Canvas Engine
 * Adapted from pmndrs/postprocessing GlitchPass principles for high-resolution 2D Canvas.
 * 
 * Features:
 * - Deterministic pseudo-random seed generation
 * - 10x high-density micro-blocks (sub-divided grid)
 * - Tri-color palette channel slicing (Blue, Red, White)
 */

export function pseudoRandom(seed) {
  const x = Math.sin(seed * 9999.123) * 10000;
  return x - Math.floor(x);
}

export function renderMicroGlitch(ctx, options = {}) {
  if (!ctx) return;
  const width = options.width || 1920;
  const height = options.height || 1080;
  const t = options.time || 0;
  const primaryColor = options.primaryColor || '#0A2BF5';
  const secondaryColor = options.secondaryColor || '#FF2E17';
  const whiteColor = options.whiteColor || '#FFFFFF';

  ctx.clearRect(0, 0, width, height);

  // 10x smaller blocks: 4px - 12px
  const blockSize = 6;
  const timeSeed = Math.floor(t * 24);

  // Cluster regions
  const clusters = [
    { cx: 320, cy: 380, count: 48 },
    { cx: 1600, cy: 340, count: 40 },
    { cx: 1540, cy: 820, count: 52 },
    { cx: 360, cy: 780, count: 36 }
  ];

  clusters.forEach((c, cIdx) => {
    for (let i = 0; i < c.count; i++) {
      const seed = timeSeed * 100 + cIdx * 50 + i;
      const rx = (pseudoRandom(seed) - 0.5) * 280;
      const ry = (pseudoRandom(seed + 1) - 0.5) * 280;
      const bx = Math.floor((c.cx + rx) / blockSize) * blockSize;
      const by = Math.floor((c.cy + ry) / blockSize) * blockSize;
      const bw = blockSize * (1 + Math.floor(pseudoRandom(seed + 2) * 2));
      const bh = blockSize * (1 + Math.floor(pseudoRandom(seed + 3) * 2));

      ctx.fillStyle = (i % 3 === 0) ? primaryColor : ((i % 3 === 1) ? secondaryColor : whiteColor);
      ctx.fillRect(bx, by, bw, bh);
    }
  });
}
