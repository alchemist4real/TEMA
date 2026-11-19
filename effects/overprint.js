/**
 * Serigraph & Risograph Overprint Blending Effect
 * Adapted from Codrops printmaking & multi-plate typography studies.
 * 
 * Features:
 * - Dual-plate offset rendering (Red & Blue separation)
 * - CSS mix-blend-mode: multiply registration simulation
 * - 100% Deterministic analog plate jitter (eliminates Math.random() frame tearing)
 * - Harmonic breathing curves for analog ink wetness / misregistration
 */

export function pseudoRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function setupOverprintPlate(container, options = {}) {
  const plateRed = options.plateRed;
  const plateBlue = options.plateBlue;
  if (!plateRed || !plateBlue) return;

  const t = options.time !== undefined ? options.time : 0;
  const baseRed = options.offRed || { x: 14, y: 4 };
  const baseBlue = options.offBlue || { x: -14, y: -4 };
  const jitterIntensity = options.jitter || 0;

  // Pure deterministic jitter calculated from timeline time t
  const timeInt = Math.floor(t * 24); // 24fps jitter step
  const jx = (pseudoRandom(timeInt * 13) - 0.5) * jitterIntensity;
  const jy = (pseudoRandom(timeInt * 17) - 0.5) * jitterIntensity;

  plateRed.style.transform = `translate(${baseRed.x + jx}px, ${baseRed.y + jy}px)`;
  plateBlue.style.transform = `translate(${baseBlue.x - jx}px, ${baseBlue.y - jy}px)`;
  plateRed.style.mixBlendMode = 'multiply';
  plateBlue.style.mixBlendMode = 'multiply';
}

export function animateOverprintPulse(plateRed, plateBlue, progress, t = 0) {
  if (!plateRed || !plateBlue) return;
  // Progress 0.0 to 1.0 with harmonic ease
  const phase = Math.sin(progress * Math.PI);
  
  // Harmonic subtle breathing
  const microBreath = Math.sin(t * 8.0) * 1.5;
  const spreadX = 14 + phase * 6 + microBreath;
  const spreadY = 4 + phase * 2 + microBreath * 0.4;

  plateRed.style.transform = `translate(${spreadX}px, ${spreadY}px)`;
  plateBlue.style.transform = `translate(${-spreadX}px, ${-spreadY}px)`;
  plateRed.style.mixBlendMode = 'multiply';
  plateBlue.style.mixBlendMode = 'multiply';
}
