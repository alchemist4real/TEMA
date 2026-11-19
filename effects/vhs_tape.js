/**
 * VHS Tape Glitch, Head Switching & Vintage Camcorder OSD Engine
 * High-authenticity analog magnetic tape artifact and playback degradation suite.
 * 
 * Features:
 * - Tape Tracking Glitch: Horizontal band displacement, sync loss wave, and jitter
 * - Horizontal Luma Sync Noise Tear: Sharp line dropouts, high-frequency luma streaks, chromatic tear
 * - Head Switching Noise Band: Helical video head motor phase jump at bottom of frame (jagged rainbow snow)
 * - Vintage Timestamp / REC OSD: Blinking REC indicator, battery HUD, SP tape speed, vintage 90s date/time
 * - Magnetic Tape Grain & Chroma Bleed: YIQ analog color sub-sampling simulation
 * 
 * Fully deterministic: all noise and tracking pulses are mathematical functions of time `t`.
 * Supports both Three.js WebGL / GLSL shaders and pure HTML5 2D Canvas rendering.
 */

import * as THREE from '../node_modules/three/build/three.module.js';

// ============================================================================
// 1. DEFAULT CONFIGURATION & DETERMINISTIC HELPERS
// ============================================================================

export const DEFAULT_VHS_CONFIG = {
  enabled: true,
  time: 0.0,
  intensity: 1.0,
  // Tracking
  trackingGlitch: 0.35,      // Strength of rolling tracking wave glitch (0.0 - 1.0)
  trackingSpeed: 0.25,       // Speed of vertical tracking bar crawl
  // Sync Tear
  lumaSyncTear: 0.40,        // Horizontal line dropouts & luma streaks
  tearFrequency: 0.65,       // Likelihood/density of horizontal sync tears
  chromaDrift: 0.006,        // Horizontal chromatic offset / color bleed
  // Head Switching
  headSwitchingHeight: 26,   // Height in pixels of bottom head switching band
  headSwitchingNoise: 0.85,  // Intensity of bottom phase noise / snow
  // OSD Overlay
  showOSD: true,             // Enable vintage camcorder / VCR HUD
  osdDate: 'OCT. 24 1998',   // Vintage date string
  osdMode: 'SP',             // Tape speed: 'SP', 'LP', 'EP'
  osdBattery: true,          // Draw battery indicator icon
  osdPlayStatus: 'PLAY ▶',   // Play / Rec status: 'PLAY ▶', 'REC ●', 'PAUSE ❚❚'
  tapeNoise: 0.04            // Magnetic tape grain density
};

/**
 * Fast deterministic pseudo-random generator
 */
export function pseudoRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Format video time into vintage VCR timecode (HH:MM:SS:FF)
 */
export function formatVHSTimecode(t, baseSeconds = 864) {
  const total = Math.max(0, baseSeconds + t);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = Math.floor(total % 60);
  const frames = Math.floor((t % 1) * 30);

  const pad = (n, len = 2) => String(n).padStart(len, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}:${pad(frames)}`;
}

// ============================================================================
// 2. GLSL SHADER DEFINITIONS
// ============================================================================

/**
 * Raw GLSL fragment shader for VHS tape degradation & head switching.
 */
export const VHS_TAPE_GLSL = `
uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uIntensity;
uniform float uTrackingGlitch;
uniform float uTrackingSpeed;
uniform float uLumaSyncTear;
uniform float uChromaDrift;
uniform float uHeadSwitchingHeight;
uniform float uHeadSwitchingNoise;
uniform float uTapeNoise;
uniform vec2  uResolution;

varying vec2 vUv;

float vhsHash(vec2 p, float t) {
  return fract(sin(dot(p + vec2(t * 0.13, t * 0.37), vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  float t = uTime;
  float intensity = uIntensity;

  // 1. BOTTOM HEAD SWITCHING BAND (Mechanical VCR head drum jump)
  float bottomPx = (1.0 - uv.y) * uResolution.y;
  float isHeadSwitch = step(bottomPx, uHeadSwitchingHeight);
  
  if (isHeadSwitch > 0.5) {
    // Extreme horizontal sawtooth skew
    float row = floor(bottomPx);
    float skew = sin(row * 0.8 + t * 40.0) * (bottomPx / uHeadSwitchingHeight) * 0.08 * uHeadSwitchingNoise;
    uv.x += skew * intensity;
  }

  // 2. HORIZONTAL LUMA SYNC TEAR & TRACKING BANDS
  // Periodic tracking wave rolling vertically
  float trackPos = fract(t * uTrackingSpeed);
  float trackDist = abs(uv.y - trackPos);
  float inTrackingBand = smoothstep(0.12, 0.0, trackDist) * uTrackingGlitch * intensity;

  // Jitter wave inside tracking bar
  float waveOffset = sin(uv.y * 80.0 + t * 60.0) * 0.015 * inTrackingBand;
  uv.x += waveOffset;

  // Fast horizontal luma sync tears (sporadic glitch slices)
  float tearSlice = floor(uv.y * 90.0);
  float tearChance = vhsHash(vec2(tearSlice, floor(t * 12.0)), 0.0);
  if (tearChance > (1.0 - 0.15 * uLumaSyncTear * intensity)) {
    float shift = (vhsHash(vec2(tearSlice, floor(t * 24.0)), 1.0) - 0.5) * 0.06 * intensity;
    uv.x += shift;
  }

  // Clamping UV coordinates
  uv.x = clamp(uv.x, 0.0, 1.0);
  uv.y = clamp(uv.y, 0.0, 1.0);

  // 3. ANALOG CHROMA DRIFT (YIQ / VHS color bleeding: Red shifts right, Blue shifts left)
  float drift = (uChromaDrift + inTrackingBand * 0.01) * intensity;
  float colR = texture2D(tDiffuse, vec2(uv.x + drift, uv.y)).r;
  float colG = texture2D(tDiffuse, uv).g;
  float colB = texture2D(tDiffuse, vec2(uv.x - drift, uv.y)).b;
  vec4 color = vec4(colR, colG, colB, 1.0);

  // 4. HEAD SWITCHING COLOR & LUMA STATIC NOISE
  if (isHeadSwitch > 0.5) {
    float noiseSeed = vhsHash(gl_FragCoord.xy, t * 100.0);
    vec3 rainbowNoise = vec3(
      vhsHash(gl_FragCoord.xy, t * 30.0),
      vhsHash(gl_FragCoord.xy + vec2(1.0), t * 40.0),
      vhsHash(gl_FragCoord.xy + vec2(2.0), t * 50.0)
    );
    // Darken, distort and inject rainbow speckles
    color.rgb = mix(color.rgb * 0.35, rainbowNoise, 0.65 * uHeadSwitchingNoise * intensity);
  }

  // 5. TAPE LUMA DROP-OUT STREAKS (Sharp white needle lines)
  float dropoutSeed = vhsHash(vec2(floor(gl_FragCoord.y * 0.5), floor(t * 30.0)), 2.5);
  if (dropoutSeed > 0.992) {
    float streakX = fract(gl_FragCoord.x * 0.005 + t * 5.0);
    if (streakX < 0.25) {
      color.rgb += vec3(0.45 * intensity);
    }
  }

  // 6. MAGNETIC HIGH-FREQUENCY GRAIN
  if (uTapeNoise > 0.001) {
    float grain = (vhsHash(gl_FragCoord.xy, t * 120.0) - 0.5) * uTapeNoise * intensity;
    color.rgb += vec3(grain);
  }

  gl_FragColor = color;
}
`;

// ============================================================================
// 3. THREE.JS SHADERMATERIAL FACTORY & ONBEFORECOMPILE INTEGRATION
// ============================================================================

/**
 * Creates a Three.js ShaderMaterial for VHS tape post-processing.
 */
export function createVHSTapeMaterial(options = {}) {
  const config = { ...DEFAULT_VHS_CONFIG, ...options };
  const res = options.resolution || [1920, 1080];

  return new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: config.texture || null },
      uTime: { value: config.time || 0.0 },
      uIntensity: { value: config.intensity !== undefined ? config.intensity : 1.0 },
      uTrackingGlitch: { value: config.trackingGlitch !== undefined ? config.trackingGlitch : 0.35 },
      uTrackingSpeed: { value: config.trackingSpeed !== undefined ? config.trackingSpeed : 0.25 },
      uLumaSyncTear: { value: config.lumaSyncTear !== undefined ? config.lumaSyncTear : 0.40 },
      uChromaDrift: { value: config.chromaDrift !== undefined ? config.chromaDrift : 0.006 },
      uHeadSwitchingHeight: { value: config.headSwitchingHeight !== undefined ? config.headSwitchingHeight : 26.0 },
      uHeadSwitchingNoise: { value: config.headSwitchingNoise !== undefined ? config.headSwitchingNoise : 0.85 },
      uTapeNoise: { value: config.tapeNoise !== undefined ? config.tapeNoise : 0.04 },
      uResolution: { value: new THREE.Vector2(res[0], res[1]) }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: VHS_TAPE_GLSL,
    depthTest: false,
    depthWrite: false
  });
}

/**
 * Injects VHS tape shader logic into existing Three.js materials via onBeforeCompile.
 */
export function applyVHSTapeShader(material, options = {}) {
  const config = { ...DEFAULT_VHS_CONFIG, ...options };

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uVHSTime = { value: config.time || 0.0 };
    shader.uniforms.uVHSIntensity = { value: config.intensity !== undefined ? config.intensity : 1.0 };
    shader.uniforms.uVHSTracking = { value: config.trackingGlitch !== undefined ? config.trackingGlitch : 0.35 };
    shader.uniforms.uVHSChroma = { value: config.chromaDrift !== undefined ? config.chromaDrift : 0.006 };
    shader.uniforms.uVHSSync = { value: config.lumaSyncTear !== undefined ? config.lumaSyncTear : 0.40 };

    shader.fragmentShader = `
      uniform float uVHSTime;
      uniform float uVHSIntensity;
      uniform float uVHSTracking;
      uniform float uVHSChroma;
      uniform float uVHSSync;
      ${shader.fragmentShader}
    `;

    const targetChunk = '#include <dithering_fragment>';
    const vhsChunk = `
      #include <dithering_fragment>
      if (uVHSIntensity > 0.01) {
        // Subtle analog chroma separation
        float chromaShift = uVHSChroma * uVHSIntensity;
        gl_FragColor.r = mix(gl_FragColor.r, gl_FragColor.r * 1.15, chromaShift * 10.0);
        gl_FragColor.b = mix(gl_FragColor.b, gl_FragColor.b * 1.10, chromaShift * 8.0);
      }
    `;
    shader.fragmentShader = shader.fragmentShader.replace(targetChunk, vhsChunk);
    material.userData.shader = shader;
  };
}

// ============================================================================
// 4. PURE 2D CANVAS RENDERING ENGINE
// ============================================================================

/**
 * Renders the full VHS tape aesthetic composite on a 2D canvas context:
 * - Tracking glitch bars
 * - Luma sync tears
 * - Head switching noise band at bottom
 * - Vintage REC / timecode OSD overlay
 * 
 * @param {CanvasRenderingContext2D} ctx 
 * @param {Object} options Configuration parameters
 */
export function renderVHSTape(ctx, options = {}) {
  if (!ctx) return;
  const config = { ...DEFAULT_VHS_CONFIG, ...options };
  if (!config.enabled || config.intensity <= 0.001) return;

  const width = options.width || (ctx.canvas ? ctx.canvas.width : 1920);
  const height = options.height || (ctx.canvas ? ctx.canvas.height : 1080);
  const t = config.time !== undefined ? config.time : 0.0;
  const intensity = config.intensity;

  ctx.save();

  // 1. Horizontal Luma Sync Tears & Dropouts
  renderVHSLumaSyncTear(ctx, { width, height, time: t, intensity, ...config });

  // 2. Tracking Glitch Displacements & Static Bands
  renderVHSTracking(ctx, { width, height, time: t, intensity, ...config });

  // 3. Head Switching Noise Band (Helical Drum Switch at bottom)
  renderVHSHeadSwitching(ctx, { width, height, time: t, intensity, ...config });

  // 4. Vintage Timestamp / REC OSD HUD Overlay
  if (config.showOSD) {
    renderVHSOSD(ctx, { width, height, time: t, intensity, ...config });
  }

  ctx.restore();
}

/**
 * Renders high-frequency horizontal luma sync noise tears and tape dropouts.
 */
export function renderVHSLumaSyncTear(ctx, options = {}) {
  const width = options.width || 1920;
  const height = options.height || 1080;
  const t = options.time || 0.0;
  const intensity = options.intensity !== undefined ? options.intensity : 1.0;
  const syncStrength = options.lumaSyncTear !== undefined ? options.lumaSyncTear : 0.40;

  if (syncStrength * intensity <= 0.01) return;

  ctx.save();
  const timeStep = Math.floor(t * 18); // 18fps glitch frame step

  // Generate 8-16 deterministic tear slices
  const tearCount = Math.floor(8 + pseudoRandom(timeStep * 11) * 12 * syncStrength * intensity);

  for (let i = 0; i < tearCount; i++) {
    const seed = timeStep * 100 + i * 37;
    const yNorm = pseudoRandom(seed);
    const y = Math.floor(yNorm * height);
    const sliceH = Math.floor(2 + pseudoRandom(seed + 1) * 6);
    const sliceW = Math.floor((0.2 + pseudoRandom(seed + 2) * 0.8) * width);
    const startX = Math.floor(pseudoRandom(seed + 3) * (width - sliceW));

    const tearAlpha = (0.35 + pseudoRandom(seed + 4) * 0.5) * intensity;

    // Draw sharp bright white luma spike
    ctx.fillStyle = `rgba(255, 255, 255, ${tearAlpha.toFixed(3)})`;
    ctx.fillRect(startX, y, sliceW, sliceH);

    // Draw corresponding black sync dropout trough
    if (pseudoRandom(seed + 5) > 0.4) {
      ctx.fillStyle = `rgba(0, 0, 0, ${(tearAlpha * 0.7).toFixed(3)})`;
      ctx.fillRect(0, y + sliceH, width, 1.5);
    }

    // Secondary chromatic fringe (Cyan/Red luma misregistration)
    if (pseudoRandom(seed + 6) > 0.5) {
      ctx.fillStyle = `rgba(255, 30, 30, ${(tearAlpha * 0.45).toFixed(3)})`;
      ctx.fillRect(startX - 6, y, sliceW * 0.4, sliceH);
      ctx.fillStyle = `rgba(0, 240, 255, ${(tearAlpha * 0.45).toFixed(3)})`;
      ctx.fillRect(startX + sliceW * 0.6, y, sliceW * 0.4, sliceH);
    }
  }

  ctx.restore();
}

/**
 * Renders VHS tracking misregistration waves & static bands.
 */
export function renderVHSTracking(ctx, options = {}) {
  const width = options.width || 1920;
  const height = options.height || 1080;
  const t = options.time || 0.0;
  const intensity = options.intensity !== undefined ? options.intensity : 1.0;
  const trackingGlitch = options.trackingGlitch !== undefined ? options.trackingGlitch : 0.35;
  const speed = options.trackingSpeed || 0.25;

  if (trackingGlitch * intensity <= 0.01) return;

  ctx.save();
  // Rolling vertical position of tracking error bar
  const trackingYNorm = (t * speed) % 1.0;
  const trackingY = trackingYNorm * height;
  const barHeight = Math.max(28, Math.round(height * 0.065));

  // Outer tracking noise band
  const grad = ctx.createLinearGradient(0, trackingY - barHeight / 2, 0, trackingY + barHeight / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.0)');
  grad.addColorStop(0.2, `rgba(40, 40, 40, ${(0.25 * trackingGlitch * intensity).toFixed(3)})`);
  grad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.18 * trackingGlitch * intensity).toFixed(3)})`);
  grad.addColorStop(0.8, `rgba(15, 15, 20, ${(0.30 * trackingGlitch * intensity).toFixed(3)})`);
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, trackingY - barHeight / 2, width, barHeight);

  // Micro-static lines inside tracking bar
  const noiseSeed = Math.floor(t * 30);
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.32 * intensity).toFixed(3)})`;
  for (let j = 0; j < 18; j++) {
    const py = trackingY - barHeight / 2 + pseudoRandom(noiseSeed + j) * barHeight;
    const px = pseudoRandom(noiseSeed + j * 3) * width;
    const pw = (0.05 + pseudoRandom(noiseSeed + j * 7) * 0.35) * width;
    ctx.fillRect(px, py, pw, 1.5);
  }

  ctx.restore();
}

/**
 * Renders the iconic head switching noise band at the bottom of the screen.
 * Models the mechanical switching interval of helical VCR video heads.
 */
export function renderVHSHeadSwitching(ctx, options = {}) {
  const width = options.width || 1920;
  const height = options.height || 1080;
  const t = options.time || 0.0;
  const intensity = options.intensity !== undefined ? options.intensity : 1.0;
  const bandHeight = options.headSwitchingHeight !== undefined ? options.headSwitchingHeight : 26;
  const noiseIntensity = options.headSwitchingNoise !== undefined ? options.headSwitchingNoise : 0.85;

  if (bandHeight <= 0 || noiseIntensity * intensity <= 0.01) return;

  ctx.save();
  const startY = height - bandHeight;
  const timeSeed = Math.floor(t * 24);

  // 1. Dark bottom ground plane
  ctx.fillStyle = `rgba(5, 5, 8, ${(0.92 * intensity).toFixed(3)})`;
  ctx.fillRect(0, startY, width, bandHeight);

  // 2. High-frequency sawtooth jagged noise lines across the band
  const lineCount = Math.min(bandHeight, 14);
  const lineSpacing = bandHeight / lineCount;

  for (let i = 0; i < lineCount; i++) {
    const y = startY + i * lineSpacing;
    const seed = timeSeed * 30 + i * 17;
    const skew = (pseudoRandom(seed) - 0.45) * 60 * intensity;

    // Colorful rainbow speckles (analog chroma subcarrier noise)
    const hue = Math.floor(pseudoRandom(seed + 1) * 360);
    const isBright = pseudoRandom(seed + 2) > 0.45;

    ctx.fillStyle = isBright 
      ? `hsla(${hue}, 85%, 65%, ${(0.75 * noiseIntensity * intensity).toFixed(3)})`
      : `rgba(255, 255, 255, ${(0.85 * noiseIntensity * intensity).toFixed(3)})`;

    // Draw broken horizontal segments
    const segments = Math.floor(4 + pseudoRandom(seed + 3) * 8);
    for (let s = 0; s < segments; s++) {
      const segX = pseudoRandom(seed + s * 5) * width + skew;
      const segW = (0.04 + pseudoRandom(seed + s * 9) * 0.18) * width;
      ctx.fillRect(segX, y, segW, lineSpacing * 0.9);
    }
  }

  // 3. Top seam jagged divider
  ctx.fillStyle = `rgba(255, 255, 255, ${(0.45 * intensity).toFixed(3)})`;
  for (let x = 0; x < width; x += 16) {
    const h = (pseudoRandom(timeSeed * 50 + x) > 0.5) ? 2.5 : 1.0;
    ctx.fillRect(x, startY, 12, h);
  }

  ctx.restore();
}

/**
 * Renders the vintage camcorder / VCR On-Screen Display (OSD):
 * - Blinking "REC ●" with vibrant red tally dot
 * - Tape playback status: "PLAY ▶" / "SP"
 * - Dynamic / vintage timecode & date timestamp
 * - Camcorder battery status HUD icon
 */
export function renderVHSOSD(ctx, options = {}) {
  const width = options.width || 1920;
  const height = options.height || 1080;
  const t = options.time || 0.0;
  const intensity = options.intensity !== undefined ? options.intensity : 1.0;
  const dateStr = options.osdDate || 'OCT. 24 1998';
  const modeStr = options.osdMode || 'SP';
  const playStatus = options.osdPlayStatus || 'PLAY ▶';
  const showBattery = options.osdBattery !== false;

  ctx.save();
  ctx.globalAlpha = Math.min(1.0, 0.92 * intensity);

  // Scaled typography sizing for 4K / 1080p responsiveness
  const baseScale = Math.min(width / 1920, height / 1080);
  const fontSize = Math.max(22, Math.round(34 * baseScale));
  const marginX = Math.round(68 * baseScale);
  const marginY = Math.round(64 * baseScale);

  ctx.font = `bold ${fontSize}px "VCR OSD Mono", "Courier New", monospace`;
  ctx.textBaseline = 'top';

  // Helper for crisp high-contrast retro OSD text with thick black drop-shadow
  const drawRetroText = (text, x, y, color = '#FFFFFF', align = 'left') => {
    ctx.textAlign = align;
    // 8-way heavy outline drop shadow for maximum legibility over video
    ctx.fillStyle = '#000000';
    const shadowDist = Math.max(2, Math.round(3 * baseScale));
    ctx.fillText(text, x + shadowDist, y + shadowDist);
    ctx.fillText(text, x - shadowDist, y + shadowDist);
    ctx.fillText(text, x + shadowDist, y - shadowDist);
    ctx.fillText(text, x - shadowDist, y - shadowDist);
    ctx.fillText(text, x + shadowDist, y);
    ctx.fillText(text, x - shadowDist, y);
    ctx.fillText(text, x, y + shadowDist);
    ctx.fillText(text, x, y - shadowDist);

    // Foreground text
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  };

  // 1. TOP-LEFT: PLAY / REC STATUS
  const isBlinkingRec = playStatus.includes('REC') && ((t % 1.0) < 0.5);
  if (!isBlinkingRec) {
    if (playStatus.includes('REC')) {
      // Red tally dot
      drawRetroText('REC', marginX + Math.round(36 * baseScale), marginY, '#FFFFFF');
      // Red record dot
      ctx.fillStyle = '#FF2020';
      ctx.beginPath();
      ctx.arc(marginX + Math.round(14 * baseScale), marginY + fontSize * 0.48, Math.round(9 * baseScale), 0, Math.PI * 2);
      ctx.fill();
    } else {
      drawRetroText(playStatus, marginX, marginY, '#FFFFFF');
    }
  }

  // 2. TOP-RIGHT: TAPE MODE & TIMECODE
  const timecode = formatVHSTimecode(t);
  drawRetroText(`${modeStr}  ${timecode}`, width - marginX, marginY, '#FFFFFF', 'right');

  // 3. BOTTOM-LEFT: VINTAGE DATE & CLOCK
  const bottomY = height - marginY - fontSize - (options.headSwitchingHeight || 26);
  drawRetroText(dateStr, marginX, bottomY, '#FFFFFF', 'left');

  // 4. BOTTOM-RIGHT: CAMCORDER BATTERY ICON & TRACKING
  if (showBattery) {
    const battW = Math.round(44 * baseScale);
    const battH = Math.round(22 * baseScale);
    const battX = width - marginX - battW;
    const battY = bottomY + Math.round(4 * baseScale);

    // Battery outline
    ctx.lineWidth = Math.max(2, Math.round(3 * baseScale));
    ctx.strokeStyle = '#000000';
    ctx.strokeRect(battX + 2, battY + 2, battW, battH);
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeRect(battX, battY, battW, battH);

    // Battery terminal nipple
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(battX + battW, battY + battH * 0.25, Math.round(4 * baseScale), battH * 0.5);

    // Battery inner fill level (3 bars)
    const barW = Math.round(8 * baseScale);
    const barGap = Math.round(4 * baseScale);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(battX + barGap, battY + barGap, barW, battH - barGap * 2);
    ctx.fillRect(battX + barGap * 2 + barW, battY + barGap, barW, battH - barGap * 2);
    ctx.fillRect(battX + barGap * 3 + barW * 2, battY + barGap, barW, battH - barGap * 2);
  }

  ctx.restore();
}
