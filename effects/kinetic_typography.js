/**
 * Kinetic Typography Choreography, Spring Physics & Split-Text Engine
 * Adapted from Remotion (kinetic-titles), PV-Tool, and Codrops TypographyMotion / SplitType.
 * 
 * Features:
 * - Deterministic analytical harmonic oscillator spring equation (mass, stiffness, damping, velocity, overshoot)
 * - Kinetic letter shockwave punch & snap for snare/kick audio beats (Remotion KineticSlam + PV-Tool beat onset)
 * - Zero-layout-thrashing CSS transform applicator (GPU-accelerated translate3d + scale)
 * - Deterministic character and word span matrix
 * - Smooth typewriter with organic sinusoidal cursor pulse
 * - Elastic decay & breath letter-spacing equations
 */

export function splitTextToSpans(element) {
  if (!element) return [];
  const text = element.textContent;
  element.innerHTML = '';
  const chars = [];

  for (let i = 0; i < text.length; i++) {
    const span = document.createElement('span');
    span.textContent = text[i] === ' ' ? '\u00A0' : text[i];
    span.className = 'char-span';
    span.style.display = 'inline-block';
    span.style.willChange = 'transform, opacity';
    element.appendChild(span);
    chars.push(span);
  }
  return chars;
}

export function typeText(element, cursor, fullText, progress, t = 0) {
  if (!element) return;
  const p = Math.max(0, Math.min(1, progress));
  const charCount = Math.floor(p * fullText.length);
  element.textContent = fullText.slice(0, charCount);

  if (cursor) {
    // Deterministic organic breathing cursor: blink on beat
    const blink = Math.sin(t * 12.0) > -0.2 ? 1 : 0;
    cursor.style.opacity = (p < 1.0 || blink) ? '1' : '0';
  }
}

export function eraseText(element, cursor, fullText, progress, t = 0) {
  if (!element) return;
  const p = Math.max(0, Math.min(1, progress));
  const remainingCount = Math.max(0, Math.floor(fullText.length * (1 - p)));
  element.textContent = fullText.slice(0, remainingCount);

  if (cursor) {
    cursor.style.opacity = '1';
  }
}

/**
 * Elastic kinetic letter-spacing and scale curve
 * Computes an elastic spring punch followed by exponential settling
 */
export function calculateKineticBreath(progress) {
  const p = Math.max(0, Math.min(1, progress));
  // Elastic easeOut curve
  const c4 = (2 * Math.PI) / 3;
  const elastic = p === 0 ? 0 : p === 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - 0.75) * c4) + 1;
  
  return {
    scale: 0.94 + 0.12 * elastic,
    letterSpacing: `${(1 - p) * 16 - 2}px`,
    opacity: Math.min(1, p * 4.0)
  };
}

/**
 * Deterministic Analytical Spring Physics Engine
 * 
 * Solves the exact closed-form 2nd-order differential equation for a damped harmonic oscillator:
 *   m * x''(t) + c * x'(t) + k * (x(t) - 1) = 0
 * 
 * Initial conditions:
 *   x(0) = 0,  x'(0) = v0 (default 0),  equilibrium target = 1.0
 * 
 * Physical properties:
 *   Natural angular frequency: omega0 = sqrt(k / m)
 *   Damping ratio:             zeta   = c / (2 * sqrt(m * k))
 *   Decay envelope factor:     alpha  = c / (2 * m) = zeta * omega0
 * 
 * Regimes:
 * 1. Underdamped (zeta < 1):
 *    omega_d = omega0 * sqrt(1 - zeta^2)
 *    x(t) = 1 - e^(-alpha * t) * [ cos(omega_d * t) + ((alpha - v0) / omega_d) * sin(omega_d * t) ]
 *    -> Creates realistic mechanical bounce with natural momentum overshoot!
 * 
 * 2. Critically Damped (zeta == 1):
 *    x(t) = 1 - e^(-omega0 * t) * [ 1 + (omega0 - v0) * t ]
 *    -> Fastest approach to target without any overshoot.
 * 
 * 3. Overdamped (zeta > 1):
 *    omega_d* = omega0 * sqrt(zeta^2 - 1)
 *    x(t) = 1 - e^(-alpha * t) * [ cosh(omega_d* * t) + ((alpha - v0) / omega_d*) * sinh(omega_d* * t) ]
 *    -> Sluggish exponential settling without oscillation.
 * 
 * @param {number} progress - Animation progress / elapsed time t (>= 0)
 * @param {Object} [config] - Spring configuration
 * @param {number} [config.mass=1] - Mass m (m > 0)
 * @param {number} [config.stiffness=100] - Spring stiffness k (k > 0)
 * @param {number} [config.damping=10] - Damping coefficient c (c >= 0)
 * @param {number} [config.velocity=0] - Initial velocity v0
 * @param {number} [config.duration] - Optional duration multiplier mapping progress [0..1] to time in seconds
 * @param {boolean} [config.clamp=false] - Clamp output to 1.0 once overshoot crosses target
 * @returns {number} Current displacement value (0 at t=0, oscillates & settles around 1)
 */
export function calculateSpring(progress, config = {}) {
  const m = Math.max(0.0001, config.mass ?? 1.0);
  const k = Math.max(0.0001, config.stiffness ?? 100.0);
  const c = Math.max(0.0, config.damping ?? 10.0);
  const v0 = config.velocity ?? 0.0;
  const clamp = Boolean(config.clamp || config.overshootClamping);

  // Time conversion: progress * duration if specified, else progress as time t
  const t = config.duration !== undefined ? Math.max(0, progress) * config.duration : Math.max(0, progress);

  if (t <= 0) {
    return 0.0;
  }

  // Natural undamped angular frequency
  const omega0 = Math.sqrt(k / m);

  // Damping ratio
  const zeta = c / (2.0 * Math.sqrt(m * k));

  // Decay envelope rate
  const alpha = c / (2.0 * m);

  let x;

  if (Math.abs(zeta - 1.0) < 1e-5) {
    // Critically Damped
    const decay = Math.exp(-omega0 * t);
    x = 1.0 - decay * (1.0 + (omega0 - v0) * t);
  } else if (zeta < 1.0) {
    // Underdamped (Oscillatory overshoot)
    const omegaD = omega0 * Math.sqrt(1.0 - zeta * zeta);
    const decay = Math.exp(-alpha * t);
    const b = (alpha - v0) / omegaD;
    x = 1.0 - decay * (Math.cos(omegaD * t) + b * Math.sin(omegaD * t));
  } else {
    // Overdamped
    const omegaDStar = omega0 * Math.sqrt(zeta * zeta - 1.0);
    const decay = Math.exp(-alpha * t);
    const b = (alpha - v0) / omegaDStar;
    x = 1.0 - decay * (Math.cosh(omegaDStar * t) + b * Math.sinh(omegaDStar * t));
  }

  if (clamp && x > 1.0) {
    return 1.0;
  }

  return x;
}

/**
 * Beat-Locked Kinetic Letter Punch & Shockwave Ripple Engine
 * Inspired by Remotion KineticSlam and PV-Tool audio onset detection.
 * 
 * On kick/snare audio beats:
 * 1. Attack Phase (0 <= progress <= attackFraction): Explosively punches outward to maxScale.
 * 2. Snap & Settle Phase: Violently snaps back to 1.0 using high-stiffness spring physics,
 *    overshooting into momentary compression before settling into equilibrium.
 * 3. Shockwave Ripple: Propagates a concentric ring ripple with exponential dissipation.
 * 
 * @param {number} progress - Beat interval progress (0.0 at beat hit to 1.0 at next beat)
 * @param {number} [maxScale=1.8] - Peak impact scale punch
 * @param {Object} [options] - Additional beat dynamics options
 * @param {number} [options.attackFraction=0.10] - Fraction of beat duration spent expanding
 * @param {number} [options.mass=1.0] - Spring mass for snap-back
 * @param {number} [options.stiffness=160.0] - Spring stiffness for rapid snappy response
 * @param {number} [options.damping=14.0] - Spring damping for tactile bounce
 * @returns {Object} Shockwave metrics { scale, shockwaveScale, shockwaveOpacity, flashOpacity, letterSpacing, textShadow, filter }
 */
export function calculateShockwaveText(progress, maxScale = 1.8, options = {}) {
  const p = Math.max(0, Math.min(1, progress));
  const peak = Math.max(1.0, maxScale);
  const attack = Math.max(0.001, Math.min(0.5, options.attackFraction ?? 0.10));

  let sText;
  if (p <= attack) {
    // Rapid non-linear explosive punch outwards
    const attackP = p / attack;
    sText = 1.0 + (peak - 1.0) * Math.sin(attackP * (Math.PI / 2));
  } else {
    // Elastic spring snap-back to 1.0 with mechanical overshoot
    const snapP = (p - attack) / (1.0 - attack);
    const springProgress = calculateSpring(snapP * 1.6, {
      mass: options.mass ?? 1.0,
      stiffness: options.stiffness ?? 160.0,
      damping: options.damping ?? 14.0
    });
    // Snapping from peak back to 1.0: when springProgress > 1, scale overshoots below 1.0
    sText = peak - (peak - 1.0) * springProgress;
  }

  // Shockwave ring expansion & opacity decay
  const shockwaveScale = 1.0 + p * 3.2 * peak;
  const shockwaveOpacity = Math.max(0, (1.0 - p) * Math.exp(-p * 4.5));

  // Impact flash on snare / kick hit
  const flashOpacity = Math.max(0, Math.exp(-p * 12.0) * 0.75);

  // Dynamic letter-spacing punch on expansion
  const deltaScale = Math.max(0, sText - 1.0);
  const letterSpacing = deltaScale * 20.0;

  // Impact glow blur
  const glowBlur = deltaScale * 35.0;

  return {
    scale: sText,
    shockwaveScale,
    shockwaveOpacity,
    flashOpacity,
    letterSpacing: `${letterSpacing.toFixed(2)}px`,
    textShadow: glowBlur > 0.5 ? `0 0 ${glowBlur.toFixed(1)}px rgba(255, 255, 255, ${(shockwaveOpacity * 0.85).toFixed(2)})` : 'none',
    filter: flashOpacity > 0.05 ? `brightness(${(1.0 + flashOpacity * 0.9).toFixed(2)})` : 'none'
  };
}

/**
 * Zero-Layout-Thrashing Spring Transform Applicator
 * 
 * Computes analytical spring displacement and directly mutates GPU-composited CSS transforms
 * (translate3d, scale, rotate) and opacity.
 * 
 * Guarantees ZERO layout thrashing:
 * - NEVER queries DOM geometry (no offsetWidth, clientHeight, getBoundingClientRect).
 * - Operates entirely on hardware-accelerated compositor properties.
 * - Sets willChange='transform, opacity' once.
 * 
 * @param {HTMLElement} element - Target DOM element to animate
 * @param {number} progress - Animation progress / time (>= 0)
 * @param {Object} [springConfig] - Spring physics and transform parameters
 * @param {number} [springConfig.mass=1.0] - Mass m
 * @param {number} [springConfig.stiffness=100.0] - Stiffness k
 * @param {number} [springConfig.damping=10.0] - Damping c
 * @param {number} [springConfig.velocity=0.0] - Initial velocity v0
 * @param {number} [springConfig.fromY=-60] - Starting translateY in px
 * @param {number} [springConfig.toY=0] - Target translateY in px
 * @param {number} [springConfig.fromScale=0.8] - Starting scale
 * @param {number} [springConfig.toScale=1.0] - Target scale
 * @param {number} [springConfig.fromRotate] - Starting rotation in deg
 * @param {number} [springConfig.toRotate=0] - Target rotation in deg
 * @param {number} [springConfig.fromOpacity] - Starting opacity [0..1]
 * @param {number} [springConfig.toOpacity=1.0] - Target opacity [0..1]
 * @returns {Object|null} State snapshot { springValue, translateY, scale, rotate, opacity }
 */
export function applySpringToElement(element, progress, springConfig = {}) {
  if (!element || !element.style) return null;

  // 1. Analytical spring evaluation
  const springValue = calculateSpring(progress, springConfig);

  // 2. Extract transform ranges
  const fromY = springConfig.fromY ?? springConfig.startY ?? -60;
  const toY = springConfig.toY ?? springConfig.targetY ?? 0;
  const fromScale = springConfig.fromScale ?? springConfig.startScale ?? 0.8;
  const toScale = springConfig.toScale ?? springConfig.targetScale ?? 1.0;

  // 3. Interpolate values
  const currentY = fromY + (toY - fromY) * springValue;
  const currentScale = fromScale + (toScale - fromScale) * springValue;

  // 4. Build GPU-composited transform string
  let transformStr = `translate3d(0, ${currentY.toFixed(3)}px, 0) scale(${currentScale.toFixed(4)})`;

  let currentRotate = 0;
  if (springConfig.fromRotate !== undefined || springConfig.toRotate !== undefined) {
    const fromRotate = springConfig.fromRotate ?? 0;
    const toRotate = springConfig.toRotate ?? 0;
    currentRotate = fromRotate + (toRotate - fromRotate) * springValue;
    transformStr += ` rotate(${currentRotate.toFixed(3)}deg)`;
  }

  // 5. Apply hardware compositing hint once without thrashing
  if (element.style.willChange !== 'transform, opacity') {
    element.style.willChange = 'transform, opacity';
  }

  element.style.transform = transformStr;

  // 6. Optional opacity mutation
  let currentOpacity;
  if (springConfig.fromOpacity !== undefined || springConfig.toOpacity !== undefined) {
    const fromOpacity = springConfig.fromOpacity ?? 0;
    const toOpacity = springConfig.toOpacity ?? 1;
    currentOpacity = Math.max(0, Math.min(1, fromOpacity + (toOpacity - fromOpacity) * springValue));
    element.style.opacity = currentOpacity.toFixed(3);
  }

  return {
    springValue,
    translateY: currentY,
    scale: currentScale,
    rotate: currentRotate,
    opacity: currentOpacity
  };
}
