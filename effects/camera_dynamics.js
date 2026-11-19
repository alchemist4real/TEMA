/**
 * Camera Dynamics, Screen Trauma & Cinematic Optical Motion Engine
 * Adapted from Remotion, Revideo, Squirrel Eiserloh GDC Trauma Shake, and J-Pop PV camera choreography.
 * 
 * Features:
 * 1. Screen Trauma & Camera Shake:
 *    - Analytical continuous 1D/2D Perlin gradient noise & fractal Brownian motion (fBm)
 *    - Pure deterministic pseudo-random hash generator (100% frame-accurate across Puppeteer renders)
 *    - Quadratic/cubic non-linear trauma intensity scaling (Shake = Trauma^2 or Trauma^2.5)
 *    - Exponential multi-event trauma decay (explosions, snare/kick bass drops, impact punches)
 *    - Multi-axis displacement: X/Y translation, rotational wobble, and FOV/scale pulse
 * 
 * 2. Dynamic Cinematic Letterboxing & Aspect Ratio Breathing:
 *    - Cinematic aspect ratio presets (2.39:1 Anamorphic, 2.35:1 Scope, 1.85:1 Flat, 4:3 Academy, 1:1 Square, 9:16 Vertical, 1.43:1 IMAX)
 *    - Beat-synchronized breathing (sinusoidal pulse modulated by audio BPM)
 *    - Bass-drop punch contract / snap outward (instant expansion to full bleed frame with exponential settle)
 *    - Hardware-accelerated CSS clip-path inset calculation (zero layout thrashing)
 * 
 * 3. Rotational Recoil & Whip-Pan Motion Blur Easing:
 *    - Hyper-accelerated whip-pan easing curves with closed-form analytical velocity derivative
 *    - Velocity-proportional directional motion blur estimation
 *    - Damped harmonic spring rotational recoil after sudden impacts or whip stops
 * 
 * All functions are pure deterministic functions of time `t` or `progress` [0.0 .. 1.0].
 */

// ============================================================================
// 1. DETERMINISTIC NOISE & PSEUDO-RANDOM GENERATOR
// ============================================================================

/**
 * 32-bit integer Murmur/xxHash-inspired deterministic integer hash
 * @param {number} x - Coordinate or index
 * @param {number} seed - Random seed
 * @returns {number} Unsigned 32-bit integer
 */
export function hash32(x, seed = 1337) {
  let h = ((x | 0) * 374761393) ^ ((seed | 0) * 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Deterministic pseudo-random float in range [-1.0, 1.0]
 * @param {number} x - Input coordinate
 * @param {number} seed - Random seed
 * @returns {number} Float between -1 and 1
 */
export function pseudoRandomUnit(x, seed = 1337) {
  return (hash32(x, seed) / 2147483648.0) - 1.0;
}

/**
 * 1D Coherent Gradient Noise with Quintic Smoothstep Interpolation (Ken Perlin standard)
 * Guarantees C2-continuous smooth motion without sudden jerk or static jitter.
 * 
 * @param {number} x - Continuous 1D coordinate (e.g. t * frequency)
 * @param {number} [seed=1337] - Random seed
 * @returns {number} Smooth noise value in range [-1.0, 1.0]
 */
export function coherentNoise1D(x, seed = 1337) {
  const i0 = Math.floor(x);
  const i1 = i0 + 1;
  const f = x - i0;

  // Quintic Hermite interpolant: 6f^5 - 15f^4 + 10f^3
  const u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);

  // Gradient values at integer lattice points
  const g0 = pseudoRandomUnit(i0, seed);
  const g1 = pseudoRandomUnit(i1, seed);

  // Extrapolate distance vectors
  const v0 = g0 * f;
  const v1 = g1 * (f - 1.0);

  // Interpolate and scale to [-1, 1] range
  return (v0 + u * (v1 - v0)) * 2.0;
}

/**
 * 1D Fractal Brownian Motion (Multi-octave Perlin noise)
 * Blends low-frequency camera drift with high-frequency organic tremor.
 * 
 * @param {number} x - Continuous coordinate
 * @param {Object} [options]
 * @param {number} [options.octaves=3] - Number of frequency octaves
 * @param {number} [options.lacunarity=2.15] - Frequency multiplier per octave
 * @param {number} [options.gain=0.48] - Amplitude multiplier per octave
 * @param {number} [options.seed=1337] - Seed
 * @returns {number} Normalized noise value in range [-1.0, 1.0]
 */
export function fBmNoise1D(x, options = {}) {
  const octaves = Math.max(1, options.octaves ?? 3);
  const lacunarity = options.lacunarity ?? 2.15;
  const gain = options.gain ?? 0.48;
  const seed = options.seed ?? 1337;

  let sum = 0.0;
  let amp = 1.0;
  let freq = 1.0;
  let maxAmp = 0.0;

  for (let i = 0; i < octaves; i++) {
    sum += coherentNoise1D(x * freq, seed + i * 1013) * amp;
    maxAmp += amp;
    freq *= lacunarity;
    amp *= gain;
  }

  return maxAmp > 0 ? sum / maxAmp : 0;
}

// ============================================================================
// 2. SCREEN TRAUMA & CAMERA SHAKE ENGINE
// ============================================================================

/**
 * Calculates decayed trauma intensity from one or more impulse events.
 * 
 * Formula:
 *   Trauma_i(t) = peakTrauma * exp(-decayRate * (t - impactTime))
 *   TotalTrauma(t) = clamp(sum(Trauma_i(t)), 0, 1)
 * 
 * @param {number} t - Current timeline time in seconds
 * @param {Array<Object>} events - Array of impulse events:
 *   - time: timestamp of impact (seconds)
 *   - trauma: peak trauma value (0.0 to 1.0, default 1.0)
 *   - decay: decay rate in s^-1 (default 2.8 s^-1)
 * @returns {number} Combined trauma level in range [0.0, 1.0]
 */
export function calculateCombinedTrauma(t, events = []) {
  if (!events || events.length === 0) return 0.0;

  let totalTrauma = 0.0;
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const dt = t - e.time;
    if (dt >= 0) {
      const decay = e.decay ?? 2.8;
      const peak = e.trauma ?? 1.0;
      const current = peak * Math.exp(-decay * dt);
      if (current > 0.001) {
        totalTrauma += current;
      }
    }
  }

  return Math.max(0.0, Math.min(1.0, totalTrauma));
}

/**
 * Evaluates Screen Trauma & Multi-Axis Camera Shake at time `t`.
 * 
 * Squirrel Eiserloh Shake Equation:
 *   Shake = Trauma^traumaPower (non-linear punch curve, default exponent 2.2)
 *   Offset_X = maxOffsetX * Shake * fBm(t * freq, seedX)
 *   Offset_Y = maxOffsetY * Shake * fBm(t * freq, seedY)
 *   Rotation = maxAngleDeg * Shake * fBm(t * freq, seedRot)
 *   Scale    = 1.0 + maxScaleOffset * Shake * |fBm(t * freq, seedScale)|
 * 
 * @param {number} t - Timeline time in seconds
 * @param {Object} [config] - Shake configuration
 * @param {number} [config.trauma] - Explicit current trauma [0..1]
 * @param {Array<Object>} [config.traumaEvents] - Array of { time, trauma, decay }
 * @param {number} [config.traumaPower=2.2] - Non-linear trauma exponent (2.0 - 3.0)
 * @param {number} [config.frequency=22.0] - Primary oscillation frequency in Hz
 * @param {number} [config.maxOffsetX=36.0] - Maximum horizontal displacement in px
 * @param {number} [config.maxOffsetY=26.0] - Maximum vertical displacement in px
 * @param {number} [config.maxAngle=3.8] - Maximum camera roll/rotation in degrees
 * @param {number} [config.maxScale=0.06] - Maximum camera zoom punch (scale offset)
 * @param {number} [config.seed=1337] - Base random seed
 * @param {Object} [config.kick] - Optional initial directional kick vector
 * @param {number} [config.kick.x=0] - Directional X kick px
 * @param {number} [config.kick.y=0] - Directional Y kick px
 * @param {number} [config.kick.time=0] - Kick start timestamp
 * @param {number} [config.kick.decay=4.5] - Kick decay rate
 * @returns {Object} Camera shake state:
 *   - x: number (px)
 *   - y: number (px)
 *   - rotation: number (deg)
 *   - scale: number
 *   - trauma: number (0..1)
 *   - shakeIntensity: number (0..1)
 *   - transformCSS: string ready for element.style.transform
 */
export function calculateCameraShake(t, config = {}) {
  // 1. Resolve current trauma level
  let trauma = config.trauma !== undefined ? config.trauma : 0.0;
  if (config.traumaEvents && config.traumaEvents.length > 0) {
    trauma = Math.max(trauma, calculateCombinedTrauma(t, config.traumaEvents));
  }
  trauma = Math.max(0.0, Math.min(1.0, trauma));

  if (trauma <= 0.0005) {
    return {
      x: 0,
      y: 0,
      rotation: 0,
      scale: 1.0,
      trauma: 0,
      shakeIntensity: 0,
      transformCSS: 'translate3d(0px, 0px, 0px) rotate(0deg) scale(1)'
    };
  }

  // 2. Non-linear shake power law (Square/Cubic response)
  const power = config.traumaPower ?? 2.2;
  const shakeIntensity = Math.pow(trauma, power);

  // 3. Multi-axis noise coordinates
  const freq = config.frequency ?? 22.0;
  const seed = config.seed ?? 1337;
  const maxOffsetX = config.maxOffsetX ?? 36.0;
  const maxOffsetY = config.maxOffsetY ?? 26.0;
  const maxAngle = config.maxAngle ?? 3.8;
  const maxScale = config.maxScale ?? 0.06;

  const noiseX = fBmNoise1D(t * freq, { seed: seed + 101, octaves: 2 });
  const noiseY = fBmNoise1D(t * freq, { seed: seed + 307, octaves: 2 });
  const noiseRot = fBmNoise1D(t * freq * 0.85, { seed: seed + 509, octaves: 2 });
  const noiseScale = Math.abs(fBmNoise1D(t * freq * 0.7, { seed: seed + 719, octaves: 2 }));

  let x = maxOffsetX * shakeIntensity * noiseX;
  let y = maxOffsetY * shakeIntensity * noiseY;
  const rotation = maxAngle * shakeIntensity * noiseRot;
  const scale = 1.0 + maxScale * shakeIntensity * noiseScale;

  // 4. Directional kick vector (e.g. initial recoil from bass kick)
  if (config.kick) {
    const kickDt = t - (config.kick.time ?? 0);
    if (kickDt >= 0) {
      const kickDecay = config.kick.decay ?? 4.5;
      const kickEnv = Math.exp(-kickDecay * kickDt);
      x += (config.kick.x ?? 0) * kickEnv;
      y += (config.kick.y ?? 0) * kickEnv;
    }
  }

  const transformCSS = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) rotate(${rotation.toFixed(3)}deg) scale(${scale.toFixed(4)})`;

  return {
    x,
    y,
    rotation,
    scale,
    trauma,
    shakeIntensity,
    transformCSS
  };
}

/**
 * Direct DOM applicator for camera shake with GPU layer promotion
 * @param {HTMLElement} element - Target camera wrapper element
 * @param {Object} shakeData - Output from calculateCameraShake()
 */
export function applyCameraShake(element, shakeData) {
  if (!element || !shakeData) return;
  element.style.transform = shakeData.transformCSS;
}

// ============================================================================
// 3. DYNAMIC CINEMATIC LETTERBOXING & ASPECT RATIO BREATHING
// ============================================================================

/**
 * Standard industry aspect ratio dictionary
 */
export const ASPECT_RATIOS = Object.freeze({
  'ANAMORPHIC_2_39': 2.38695,
  'SCOPE_2_35': 2.35,
  'FLAT_1_85': 1.85,
  'WIDESCREEN_16_9': 16.0 / 9.0,
  'ACADEMY_4_3': 4.0 / 3.0,
  'SQUARE_1_1': 1.0,
  'VERTICAL_9_16': 9.0 / 16.0,
  'IMAX_1_43': 1.43,
  'ULTRAWIDE_21_9': 21.0 / 9.0
});

/**
 * Resolves an aspect ratio input (number or standard string alias)
 * @param {number|string} ratio
 * @returns {number} Numerical aspect ratio
 */
export function resolveAspectRatio(ratio) {
  if (typeof ratio === 'number' && !isNaN(ratio) && ratio > 0) {
    return ratio;
  }
  if (typeof ratio === 'string') {
    const upper = ratio.toUpperCase().trim();
    if (ASPECT_RATIOS[upper]) return ASPECT_RATIOS[upper];

    // Check aliases like "2.39:1", "16:9", "9:16", "4:3", "1:1"
    const parts = ratio.split(':');
    if (parts.length === 2) {
      const w = parseFloat(parts[0]);
      const h = parseFloat(parts[1]);
      if (!isNaN(w) && !isNaN(h) && h > 0) {
        return w / h;
      }
    }
    const val = parseFloat(ratio);
    if (!isNaN(val) && val > 0) return val;
  }
  return 16.0 / 9.0;
}

/**
 * Computes dynamic cinematic letterboxing and aspect ratio breathing.
 * 
 * Supports:
 * - Smooth interpolation between source and target aspect ratio via `progress` [0..1]
 * - Rhythmic musical breathing: bars expand/contract to audio BPM
 * - Snare/kick punch reaction: bars snap open on bass drops and smoothly settle
 * - CSS clip-path inset values and bar pixel heights/widths
 * 
 * @param {Object} [options]
 * @param {number|string} [options.aspectRatio='2.39:1'] - Target aspect ratio
 * @param {number|string} [options.fromAspectRatio] - Starting aspect ratio (default: container ratio)
 * @param {number} [options.progress=1.0] - Transition progress [0..1]
 * @param {number} [options.containerWidth=1920] - Stage width in px
 * @param {number} [options.containerHeight=1080] - Stage height in px
 * @param {Object} [options.breathing] - Musical breathing configuration
 * @param {boolean} [options.breathing.enabled=false] - Enable beat breathing
 * @param {number} [options.breathing.bpm=120] - Audio beats per minute
 * @param {number} [options.breathing.t=0] - Current timeline time in seconds
 * @param {number} [options.breathing.amplitude=14.0] - Bar breathing amplitude in px
 * @param {number} [options.breathing.phase=0] - Phase shift in radians
 * @param {Object} [options.beatPunch] - Snare/kick contraction punch
 * @param {number} [options.beatPunch.time=0] - Beat punch timestamp (seconds)
 * @param {number} [options.beatPunch.t=0] - Current timeline time (seconds)
 * @param {number} [options.beatPunch.intensity=28.0] - Punch retraction in px
 * @param {number} [options.beatPunch.decay=6.0] - Exponential settle rate
 * @returns {Object} Letterbox layout metrics:
 *   - barTop: number (px)
 *   - barBottom: number (px)
 *   - barLeft: number (px)
 *   - barRight: number (px)
 *   - visibleWidth: number (px)
 *   - visibleHeight: number (px)
 *   - clipPath: string CSS clip-path inset(...)
 *   - currentAspect: number
 *   - isLetterbox: boolean (top/bottom bars)
 *   - isPillarbox: boolean (left/right bars)
 */
export function calculateLetterbox(options = {}) {
  const containerW = options.containerWidth ?? 1920;
  const containerH = options.containerHeight ?? 1080;
  const containerAspect = containerW / containerH;

  const targetAspect = resolveAspectRatio(options.aspectRatio ?? 2.38695);
  const fromAspect = options.fromAspectRatio !== undefined ? resolveAspectRatio(options.fromAspectRatio) : containerAspect;
  const p = Math.max(0.0, Math.min(1.0, options.progress ?? 1.0));

  // 1. Smooth interpolation between aspect ratios
  // Smoothstep easing for cinematic aspect ratio changes
  const smoothP = p * p * (3.0 - 2.0 * p);
  const currentAspect = fromAspect + (targetAspect - fromAspect) * smoothP;

  let barTop = 0;
  let barBottom = 0;
  let barLeft = 0;
  let barRight = 0;
  let visibleW = containerW;
  let visibleH = containerH;

  // 2. Compute base bars based on geometry
  if (currentAspect > containerAspect) {
    // Letterboxing (wider than container -> bars at top & bottom)
    visibleH = containerW / currentAspect;
    const totalBars = Math.max(0, containerH - visibleH);
    barTop = totalBars / 2.0;
    barBottom = barTop;
  } else if (currentAspect < containerAspect) {
    // Pillarboxing (taller/narrower than container -> bars at left & right)
    visibleW = containerH * currentAspect;
    const totalBars = Math.max(0, containerW - visibleW);
    barLeft = totalBars / 2.0;
    barRight = barLeft;
  }

  // 3. Audio BPM breathing modulation
  if (options.breathing && options.breathing.enabled) {
    const bpm = options.breathing.bpm ?? 120.0;
    const t = options.breathing.t ?? 0.0;
    const amp = options.breathing.amplitude ?? 14.0;
    const phase = options.breathing.phase ?? 0.0;
    const freqRad = (2.0 * Math.PI * (bpm / 60.0));
    const breath = Math.sin(freqRad * t + phase) * amp;

    if (barTop > 0 || barBottom > 0) {
      barTop = Math.max(0, barTop + breath);
      barBottom = Math.max(0, barBottom + breath);
      visibleH = containerH - (barTop + barBottom);
    } else if (barLeft > 0 || barRight > 0) {
      barLeft = Math.max(0, barLeft + breath);
      barRight = Math.max(0, barRight + breath);
      visibleW = containerW - (barLeft + barRight);
    }
  }

  // 4. Snare/kick punch reaction (contract bars outward on beat drop)
  if (options.beatPunch) {
    const punchT = options.beatPunch.t ?? 0.0;
    const punchStart = options.beatPunch.time ?? 0.0;
    const dt = punchT - punchStart;
    if (dt >= 0) {
      const intensity = options.beatPunch.intensity ?? 28.0;
      const decay = options.beatPunch.decay ?? 6.0;
      const punchOffset = -intensity * Math.exp(-decay * dt);

      if (barTop > 0 || barBottom > 0) {
        barTop = Math.max(0, barTop + punchOffset);
        barBottom = Math.max(0, barBottom + punchOffset);
        visibleH = containerH - (barTop + barBottom);
      } else if (barLeft > 0 || barRight > 0) {
        barLeft = Math.max(0, barLeft + punchOffset);
        barRight = Math.max(0, barRight + punchOffset);
        visibleW = containerW - (barLeft + barRight);
      }
    }
  }

  const clipPath = `inset(${barTop.toFixed(2)}px ${barRight.toFixed(2)}px ${barBottom.toFixed(2)}px ${barLeft.toFixed(2)}px)`;

  return {
    barTop,
    barBottom,
    barLeft,
    barRight,
    visibleWidth: visibleW,
    visibleHeight: visibleH,
    clipPath,
    currentAspect,
    isLetterbox: barTop > 0.01,
    isPillarbox: barLeft > 0.01
  };
}

/**
 * Applies dynamic letterbox clip-path to container with zero layout thrashing
 * @param {HTMLElement} element
 * @param {Object} letterboxData - Output from calculateLetterbox()
 */
export function applyLetterbox(element, letterboxData) {
  if (!element || !letterboxData) return;
  element.style.clipPath = letterboxData.clipPath;
  element.style.webkitClipPath = letterboxData.clipPath;
}

// ============================================================================
// 4. ROTATIONAL RECOIL & WHIP-PAN MOTION BLUR EASING
// ============================================================================

/**
 * Hyper-accelerated S-curve easing function for whip-pans (Swish Pan)
 * Features an extreme velocity spike at the center (p = 0.5) while easing smoothly at the edges.
 * 
 * Formula:
 *   f(p) = p^k / (p^k + (1 - p)^k)  where k is the whip steepness exponent (typically 5 to 7).
 * 
 * Closed-form analytical velocity derivative:
 *   f'(p) = k * p^(k-1) * (1 - p)^(k-1) / [p^k + (1 - p)^k]^2
 * 
 * @param {number} progress - Animation progress in [0.0 .. 1.0]
 * @param {number} [steepness=6.0] - Whip steepness exponent (higher = more violent snap)
 * @returns {Object} Easing value and normalized velocity:
 *   - value: number in [0.0 .. 1.0]
 *   - velocity: instantaneous derivative f'(p)
 *   - normalizedVelocity: derivative normalized to [0.0 .. 1.0] (peaks at 1.0 at p = 0.5)
 */
export function calculateWhipPanEasing(progress, steepness = 6.0) {
  const p = Math.max(0.00001, Math.min(0.99999, progress));
  const k = Math.max(2.0, steepness);

  const pk = Math.pow(p, k);
  const qk = Math.pow(1.0 - p, k);
  const denom = pk + qk;

  const value = pk / denom;

  // Exact derivative
  const pkm1 = Math.pow(p, k - 1.0);
  const qkm1 = Math.pow(1.0 - p, k - 1.0);
  const velocity = (k * pkm1 * qkm1) / (denom * denom);

  // Peak velocity occurs at p = 0.5, where pk == qk, so maxDeriv = k
  const maxVelocity = k;
  const normalizedVelocity = Math.min(1.0, velocity / maxVelocity);

  return {
    value,
    velocity,
    normalizedVelocity
  };
}

/**
 * Whip-pan camera displacement and directional motion blur calculator.
 * 
 * @param {number} progress - Transition progress [0.0 .. 1.0]
 * @param {Object} [config]
 * @param {string|number} [config.direction='right'] - 'right', 'left', 'up', 'down', or angle in degrees
 * @param {number} [config.distance=1920] - Total translation travel in px
 * @param {number} [config.rotation=14.0] - Peak rotational tilt in degrees
 * @param {number} [config.steepness=6.0] - Whip acceleration power exponent
 * @param {number} [config.maxBlur=48.0] - Maximum directional motion blur in px
 * @param {number} [config.scaleDip=0.08] - Zoom-out sensation during whip (scale dips to 1 - scaleDip)
 * @returns {Object} Whip-pan transform state:
 *   - x: number (px)
 *   - y: number (px)
 *   - rotation: number (deg)
 *   - scale: number
 *   - blurPx: number (px)
 *   - blurAngle: number (deg)
 *   - filterCSS: string
 *   - transformCSS: string
 */
export function calculateWhipPan(progress, config = {}) {
  const p = Math.max(0.0, Math.min(1.0, progress));
  const steepness = config.steepness ?? 6.0;
  const distance = config.distance ?? 1920.0;
  const maxRot = config.rotation ?? 14.0;
  const maxBlur = config.maxBlur ?? 48.0;
  const scaleDip = config.scaleDip ?? 0.08;

  // Resolve direction angle in radians
  let angleDeg = 0;
  const dir = config.direction ?? 'right';
  if (typeof dir === 'number') {
    angleDeg = dir;
  } else if (typeof dir === 'string') {
    const d = dir.toLowerCase();
    if (d === 'left') angleDeg = 180;
    else if (d === 'up') angleDeg = -90;
    else if (d === 'down') angleDeg = 90;
    else angleDeg = 0; // right
  }
  const angleRad = (angleDeg * Math.PI) / 180.0;

  // 1. Calculate analytical whip-pan easing & velocity
  const { value, normalizedVelocity } = calculateWhipPanEasing(p, steepness);

  // 2. Translational offset (from 0 to distance along angle vector)
  const currentDist = value * distance;
  const x = currentDist * Math.cos(angleRad);
  const y = currentDist * Math.sin(angleRad);

  // 3. Dynamic rotational tilt: peaks during maximum velocity, vanishes at endpoints
  // Sinusoidal bell curve: sin(pi * p)
  const bellEnvelope = Math.sin(Math.PI * p);
  const rotation = maxRot * normalizedVelocity * (Math.cos(angleRad) >= 0 ? 1.0 : -1.0);

  // 4. Kinetic scale dip: camera pulls back slightly during violent motion
  const scale = 1.0 - scaleDip * bellEnvelope;

  // 5. Directional motion blur proportional to instantaneous velocity
  const blurPx = maxBlur * normalizedVelocity;
  const filterCSS = blurPx > 0.5 ? `blur(${blurPx.toFixed(1)}px)` : 'none';
  const transformCSS = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) rotate(${rotation.toFixed(3)}deg) scale(${scale.toFixed(4)})`;

  return {
    x,
    y,
    rotation,
    scale,
    blurPx,
    blurAngle: angleDeg,
    filterCSS,
    transformCSS,
    progress: p,
    value,
    normalizedVelocity
  };
}

/**
 * Closed-form Rotational Recoil & Damped Oscillation Engine
 * Models the snappy angular overshoot and settling following an impact or whip stop.
 * 
 * Damped harmonic response:
 *   Angle(t) = amplitude * exp(-damping * dt) * cos(frequency * dt)
 * 
 * @param {number} t - Current timeline time (seconds)
 * @param {number} impactTime - Timestamp when the impact/stop occurred (seconds)
 * @param {Object} [options]
 * @param {number} [options.amplitude=8.5] - Initial recoil angle in degrees
 * @param {number} [options.frequency=20.0] - Angular oscillation frequency in rad/s
 * @param {number} [options.damping=4.5] - Exponential damping rate
 * @returns {Object} Recoil state:
 *   - angle: number (deg)
 *   - envelope: number (0..1)
 *   - transformCSS: string
 */
export function calculateRotationalRecoil(t, impactTime, options = {}) {
  const dt = t - impactTime;
  if (dt < 0) {
    return {
      angle: 0,
      envelope: 0,
      transformCSS: 'rotate(0deg)'
    };
  }

  const amp = options.amplitude ?? 8.5;
  const freq = options.frequency ?? 20.0;
  const damp = options.damping ?? 4.5;

  const envelope = Math.exp(-damp * dt);
  if (envelope < 0.001) {
    return {
      angle: 0,
      envelope: 0,
      transformCSS: 'rotate(0deg)'
    };
  }

  const angle = amp * envelope * Math.cos(freq * dt);
  const transformCSS = `rotate(${angle.toFixed(3)}deg)`;

  return {
    angle,
    envelope,
    transformCSS
  };
}
