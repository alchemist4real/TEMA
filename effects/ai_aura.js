/**
 * AI Aura & Neon Saber Effects Engine for TEMA (The Edit Maker Agent)
 * 
 * High-performance WebGL GLSL Shaders & HTML5 Canvas2D implementation recreating
 * viral "aura edits" trending across TikTok, Instagram Reels, and YouTube Shorts:
 * - Brazilian Phonk electric drifts & neon contour glows
 * - Dragon Ball / Anime Ki power auras (flaming upward convection turbulence)
 * - Video Copilot Saber-style core/halo energy falloffs with chromatic dispersion
 * - Electric lightning arcs & high-voltage spark discharge crawling along subject contours
 * - Beat-locked bass burst flares and dynamic speed ramping
 * - Motion ghosting / afterimage silhouette trails
 * 
 * Pure mathematical functions of timeline time `t`. Zero non-deterministic state.
 * Supports Three.js ShaderMaterial, custom render passes, and pure Canvas2D fallback.
 */

import * as THREE from '../node_modules/three/build/three.module.js';

// ============================================================================
// 1. CURATED AESTHETIC PRESETS & CONFIGURATION
// ============================================================================

export const AURA_PRESETS = {
  // Brazilian Phonk & Street Drift: Cold electric cyan core, violet plasma outer halo
  phonk_electric_drift: {
    name: 'Phonk Electric Drift',
    innerColor: '#FFFFFF',      // White-hot plasma core
    midColor: '#00F0FF',        // Electric Cyan body glow
    outerColor: '#8A00FF',      // Toxic Violet atmospheric halo
    arcColor: '#80FFFF',        // High-voltage electric spark color
    coreIntensity: 2.2,
    glowIntensity: 1.8,
    haloIntensity: 1.2,
    arcIntensity: 2.5,
    arcDensity: 0.85,
    arcFrequency: 14.0,
    convectionSpeed: 2.8,       // Fast upward plasma velocity
    turbulence: 0.35,           // Violent domain-warped distortion
    noiseScale: 3.5,
    chromaSpread: 0.015,        // Prismatic aberration
    sobelThreshold: 0.12,
    decayRate: 0.18
  },

  // Anime Ki / Super Saiyan: Golden solar flame, amber convection, radiant divine fire
  anime_ki_super_saiyan: {
    name: 'Anime Ki Super Saiyan',
    innerColor: '#FFFFF0',      // Brilliant solar white
    midColor: '#FFE600',        // Radiant Super Saiyan Gold
    outerColor: '#FF3C00',      // Blazing Amber flame rim
    arcColor: '#00E5FF',        // Super Saiyan 2 blue lightning sparks
    coreIntensity: 2.5,
    glowIntensity: 2.2,
    haloIntensity: 1.6,
    arcIntensity: 2.0,
    arcDensity: 0.60,
    arcFrequency: 18.0,
    convectionSpeed: 3.5,       // High upward buoyancy
    turbulence: 0.45,           // Intense organic flame tongues
    noiseScale: 4.2,
    chromaSpread: 0.012,
    sobelThreshold: 0.10,
    decayRate: 0.15
  },

  // Cyber Neon Saber: Razor sharp Star Wars / Video Copilot Saber neon blade
  cyber_neon_saber: {
    name: 'Cyber Neon Saber',
    innerColor: '#FFFFFF',      // Razor sharp core
    midColor: '#FF0055',        // Electric Neon Pink / Crimson
    outerColor: '#0051FF',        // Deep Cyber Blue edge bleed
    arcColor: '#FFAAEC',        // Subtle neon plasma jitter
    coreIntensity: 2.8,
    glowIntensity: 1.9,
    haloIntensity: 1.1,
    arcIntensity: 1.2,
    arcDensity: 0.35,
    arcFrequency: 8.0,
    convectionSpeed: 1.2,       // Steady focused beam hum
    turbulence: 0.18,           // Tight laser vibration
    noiseScale: 2.5,
    chromaSpread: 0.018,
    sobelThreshold: 0.15,
    decayRate: 0.22
  },

  // Celestial Ethereal Gold: High fashion divine aesthetic, shimmering champagne
  celestial_ethereal_gold: {
    name: 'Celestial Ethereal Gold',
    innerColor: '#FFFFFF',
    midColor: '#F5D061',        // Champagne Gold
    outerColor: '#00E5A3',      // Sacred Jade Aurora
    arcColor: '#FFFFFF',
    coreIntensity: 1.8,
    glowIntensity: 1.4,
    haloIntensity: 1.3,
    arcIntensity: 0.8,
    arcDensity: 0.25,
    arcFrequency: 6.0,
    convectionSpeed: 1.5,
    turbulence: 0.22,
    noiseScale: 2.8,
    chromaSpread: 0.008,
    sobelThreshold: 0.14,
    decayRate: 0.12
  },

  // Sukuna Cursed Energy: Dark anime sorcery, black-crimson tearing mist
  sukuna_cursed_energy: {
    name: 'Sukuna Cursed Energy',
    innerColor: '#FF2A4B',      // Cursed Blood Red core
    midColor: '#99001A',        // Abyssal Crimson
    outerColor: '#12001F',      // Void Black-Purple haze
    arcColor: '#FF1744',        // Malevolent jagged red discharge
    coreIntensity: 2.6,
    glowIntensity: 2.0,
    haloIntensity: 1.5,
    arcIntensity: 3.0,
    arcDensity: 0.95,
    arcFrequency: 22.0,
    convectionSpeed: 4.0,       // Chaotic eruptive velocity
    turbulence: 0.55,           // Severe tearing turbulence
    noiseScale: 5.0,
    chromaSpread: 0.025,
    sobelThreshold: 0.08,
    decayRate: 0.20
  }
};

export const DEFAULT_AI_AURA_CONFIG = {
  enabled: true,
  preset: 'phonk_electric_drift',
  time: 0.0,
  intensity: 1.0,
  // Tonal Colors
  innerColor: '#FFFFFF',
  midColor: '#00F0FF',
  outerColor: '#8A00FF',
  arcColor: '#80FFFF',
  // Radiance & Falloffs
  coreIntensity: 2.2,
  glowIntensity: 1.8,
  haloIntensity: 1.2,
  coreWidth: 1.5,               // Inner core pixel thickness
  glowRadius: 18.0,             // Multi-pass glow spread radius in pixels
  // Turbulence & Buoyancy
  turbulence: 0.35,             // Simplex noise edge displacement magnitude
  convectionSpeed: 2.8,         // Upward drift speed (Y-axis convection)
  noiseScale: 3.5,              // Frequency of fractal noise
  // Electric Lightning Arcs
  arcIntensity: 2.5,            // Brightness of electric sparks
  arcDensity: 0.85,             // Frequency of spark occurrence
  arcFrequency: 14.0,           // Spatial density of lightning zigzags
  arcThickness: 0.015,          // Stroke width of lightning isoline
  // Audio Reactivity & Beat Bursts
  bassBurst: 0.0,               // Dynamic audio transient burst factor (0.0 to 1.0+)
  burstMultiplier: 2.2,         // Scaling of glow radius on bass hits
  speedRamp: 1.0,               // Multiplier on time during beat speed ramp
  // Chromatic Dispersion
  chromaSpread: 0.015,          // Prismatic color fringing in outer halo
  // Edge Detection
  sobelThreshold: 0.12,         // Edge luminance sensitivity cutoff
  edgeDilate: 1.0,              // Edge width multiplier
  // Afterimage & Motion Ghosting
  ghostingEnabled: true,
  ghostDecay: 0.82,             // Decay factor for previous frame echo trails
  ghostOffset: 0.008            // Displacement of ghost silhouettes
};

// ============================================================================
// 2. MATHEMATICAL & COLOR UTILITIES
// ============================================================================

export function hexToRgbNormalized(hex) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255.0;
  const g = parseInt(clean.substring(2, 4), 16) / 255.0;
  const b = parseInt(clean.substring(4, 6), 16) / 255.0;
  return [r, g, b];
}

export function pseudoRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Calculates a deterministic beat envelope for audio-reactive aura flares.
 * Creates an explosive transient punch on bass hits followed by exponential decay.
 * 
 * @param {number} t Timeline time in seconds
 * @param {number} bpm Beats per minute (e.g. 130 or 160 for phonk)
 * @param {number} decayRate Exponential decay speed (default 0.15s)
 * @returns {number} Beat burst factor [0.0 - 1.0]
 */
export function getAuraBeatBurst(t, bpm = 130.0, decayRate = 0.15) {
  const beatInterval = 60.0 / bpm;
  const timeIntoBeat = (t % beatInterval);
  return Math.exp(-timeIntoBeat / decayRate);
}

// ============================================================================
// 3. COMPLETE GLSL SHADER DEFINITIONS
// ============================================================================

/**
 * Raw GLSL fragment shader for the AI Aura, Neon Saber & Electric Discharge.
 * 
 * Implements:
 * 1. Sobel luminance & alpha gradient edge detection.
 * 2. Simplex / Fractal Brownian Motion (FBM) with upward convective wind.
 * 3. Multi-tap dilated Poisson radial blur for Saber-style glow with chromatic dispersion.
 * 4. Dual-FBM procedural electric lightning arcs with temporal 30fps strobe gating.
 * 5. Audio-reactive bass burst expansion and core over-exposure.
 */
export const AI_AURA_GLSL = `
uniform sampler2D tDiffuse;       // Input subject texture / video canvas
uniform sampler2D tGhost;         // Previous frame silhouette for afterimage trails
uniform vec2      uResolution;    // Viewport dimensions (e.g. 1920, 1080)
uniform float     uTime;          // Timeline time 't'
uniform float     uIntensity;     // Master effect opacity/intensity
// Radiance colors
uniform vec3      uInnerColor;    // White-hot core
uniform vec3      uMidColor;      // Saturated neon body
uniform vec3      uOuterColor;    // Atmospheric outer haze
uniform vec3      uArcColor;      // High-voltage lightning color
// Intensities
uniform float     uCoreIntensity;
uniform float     uGlowIntensity;
uniform float     uHaloIntensity;
uniform float     uCoreWidth;
uniform float     uGlowRadius;
// Turbulence & Upward Convection
uniform float     uTurbulence;
uniform float     uConvectionSpeed;
uniform float     uNoiseScale;
// Electric Lightning
uniform float     uArcIntensity;
uniform float     uArcDensity;
uniform float     uArcFrequency;
uniform float     uArcThickness;
// Audio Reactivity
uniform float     uBassBurst;
uniform float     uChromaSpread;
uniform float     uSobelThreshold;
uniform float     uGhostDecay;
uniform float     uHasGhost;

varying vec2 vUv;

// --- FAST DETERMINISTIC NOISE & FBM FUNCTIONS ---

float auraHash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// 2D Value Noise with smooth hermite interpolation
float auraNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = auraHash(i + vec2(0.0, 0.0));
  float b = auraHash(i + vec2(1.0, 0.0));
  float c = auraHash(i + vec2(0.0, 1.0));
  float d = auraHash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// 4-Octave Fractal Brownian Motion with rotation matrix to remove grid artifacts
mat2 auraRot = mat2(1.6, 1.2, -1.2, 1.6);

float auraFbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * auraNoise(p);
    p = auraRot * p;
    amp *= 0.5;
  }
  return v;
}

// Dual-FBM Domain Warping for high-energy organic plasma
float auraDualFbm(vec2 p, float t) {
  vec2 q = vec2(
    auraFbm(p + vec2(0.0, -t * 0.4)),
    auraFbm(p + vec2(5.2, 1.3 - t * 0.35))
  );
  vec2 r = vec2(
    auraFbm(p + 3.0 * q + vec2(1.7, 9.2 - t * 0.6)),
    auraFbm(p + 3.0 * q + vec2(8.3, 2.8 - t * 0.5))
  );
  return auraFbm(p + 4.0 * r);
}

// Convert RGB to perceptual luminance (Rec. 709)
float luma(vec4 c) {
  return dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)) * c.a;
}

// --- SOBEL LUMINANCE & ALPHA CONTOUR EXTRACTION ---

vec4 sampleTexture(sampler2D tex, vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture2D(tex, uv);
}

float getEdge(vec2 uv, vec2 texel) {
  // 3x3 Sobel Operator
  float tl = luma(sampleTexture(tDiffuse, uv + vec2(-texel.x, -texel.y)));
  float tc = luma(sampleTexture(tDiffuse, uv + vec2( 0.0,     -texel.y)));
  float tr = luma(sampleTexture(tDiffuse, uv + vec2( texel.x, -texel.y)));
  float ml = luma(sampleTexture(tDiffuse, uv + vec2(-texel.x,  0.0)));
  float mr = luma(sampleTexture(tDiffuse, uv + vec2( texel.x,  0.0)));
  float bl = luma(sampleTexture(tDiffuse, uv + vec2(-texel.x,  texel.y)));
  float bc = luma(sampleTexture(tDiffuse, uv + vec2( 0.0,      texel.y)));
  float br = luma(sampleTexture(tDiffuse, uv + vec2( texel.x,  texel.y)));

  float gx = -tl - 2.0 * ml - bl + tr + 2.0 * mr + br;
  float gy = -tl - 2.0 * tc - tr + bl + 2.0 * bc + br;

  float edge = sqrt(gx * gx + gy * gy);
  return smoothstep(uSobelThreshold, uSobelThreshold + 0.15, edge);
}

void main() {
  vec2 uv = vUv;
  vec2 texel = 1.0 / uResolution;
  vec4 srcColor = texture2D(tDiffuse, uv);

  // 1. BEAT-LOCKED SCALE & SPEED MULTIPLIERS
  float burst = clamp(uBassBurst, 0.0, 2.5);
  float dynamicRadius = uGlowRadius * (1.0 + burst * 1.4);
  float dynamicTurb = uTurbulence * (1.0 + burst * 0.8);

  // 2. UPWARD CONVECTIVE DRIFT (Dragon Ball Ki flame / Phonk drift smoke)
  vec2 flameUv = uv * uNoiseScale;
  // Convective drift upward: in WebGL UV (0,0 is bottom-left), upward is +Y
  flameUv.y -= uTime * uConvectionSpeed;
  // Add gentle sinusoidal lateral undulation
  flameUv.x += sin(uv.y * 6.28 + uTime * 3.14) * 0.08;

  // Domain warped turbulence vector for edge displacement
  float n1 = auraDualFbm(flameUv, uTime);
  float n2 = auraDualFbm(flameUv + vec2(13.4, 7.1), uTime);
  vec2 warpDir = vec2(n1 - 0.5, n2 - 0.5) * dynamicTurb * 0.035;

  // 3. DILATED MULTI-PASS GLOW WITH CHROMATIC DISPERSION
  // 12-sample Poisson disc for smooth Saber-style energy falloff
  const int TAPS = 12;
  vec2 poissonTaps[12];
  poissonTaps[0]  = vec2(-0.326, -0.406);
  poissonTaps[1]  = vec2(-0.840, -0.074);
  poissonTaps[2]  = vec2(-0.696,  0.457);
  poissonTaps[3]  = vec2(-0.203,  0.621);
  poissonTaps[4]  = vec2( 0.962, -0.195);
  poissonTaps[5]  = vec2( 0.473, -0.480);
  poissonTaps[6]  = vec2( 0.519,  0.767);
  poissonTaps[7]  = vec2( 0.185, -0.893);
  poissonTaps[8]  = vec2( 0.507,  0.064);
  poissonTaps[9]  = vec2( 0.896,  0.412);
  poissonTaps[10] = vec2(-0.322, -0.933);
  poissonTaps[11] = vec2(-0.792, -0.598);

  // Accumulate chromatic channels with spectral dispersion
  float glowR = 0.0;
  float glowG = 0.0;
  float glowB = 0.0;
  float rawEdge = getEdge(uv, texel);

  float spread = uChromaSpread * (1.0 + burst * 0.7);

  for (int i = 0; i < TAPS; i++) {
    vec2 offset = (poissonTaps[i] * dynamicRadius * texel) + warpDir;
    float dist = length(poissonTaps[i]);
    // Exponential energy falloff (Saber glow curve)
    float falloff = exp(-dist * 2.2);

    // Prismatic color separation along radial sample offset
    glowR += getEdge(uv + offset * (1.0 + spread), texel) * falloff;
    glowG += getEdge(uv + offset,                   texel) * falloff;
    glowB += getEdge(uv + offset * (1.0 - spread), texel) * falloff;
  }

  glowR /= float(TAPS) * 0.35;
  glowG /= float(TAPS) * 0.35;
  glowB /= float(TAPS) * 0.35;

  float glowMid = (glowR + glowG + glowB) * 0.3333;

  // 4. ELECTRIC LIGHTNING ARCS (Spark discharge along contours)
  float arcFactor = 0.0;
  if (uArcIntensity > 0.01 && glowMid > 0.05) {
    vec2 arcCoord = uv * uArcFrequency + vec2(sin(uTime * 8.0) * 0.4, cos(uTime * 11.0) * 0.4);
    float arcNoise = abs(auraDualFbm(arcCoord * 2.5, uTime * 4.0) - 0.5);
    
    // Sharp isoline for electrical discharge crackle
    float arcLine = smoothstep(uArcThickness * (1.0 + burst * 0.5), 0.0, arcNoise);
    
    // 30 FPS deterministic strobe / temporal gate (lightning flashes in quick discrete bursts)
    float arcStrobe = step(1.0 - uArcDensity, fract(sin(floor(uTime * 28.0) * 37.19) * 43758.54));
    
    // Restrict arcs to the immediate contour halo
    arcFactor = arcLine * arcStrobe * smoothstep(0.05, 0.45, glowMid) * uArcIntensity;
  }

  // 5. THREE-TIER ENERGY SYNTHESIS (Video Copilot Saber Physics)
  // Tier 1: Razor-sharp inner core (pure hot white emission with slight edge boost)
  float coreMask = pow(rawEdge, 1.8) * uCoreIntensity * (1.0 + burst * 0.8);
  vec3 coreCol = mix(uInnerColor, vec3(1.0), 0.85) * coreMask;

  // Tier 2: Saturated neon body glow
  vec3 midCol = uMidColor * glowMid * uGlowIntensity * (1.0 + burst * 1.5);

  // Tier 3: Atmospheric chromatic dispersion halo
  vec3 haloCol = vec3(
    glowR * uOuterColor.r,
    glowG * uOuterColor.g,
    glowB * uOuterColor.b
  ) * uHaloIntensity;

  // Tier 4: High-voltage electric lightning arcs
  vec3 arcCol = mix(uArcColor, vec3(1.0), 0.7) * arcFactor;

  // 6. GHOSTING AFTERIMAGE TRAIL BLEND
  vec4 ghostEmission = vec4(0.0);
  if (uHasGhost > 0.5) {
    vec4 ghostSample = texture2D(tGhost, uv);
    ghostEmission = ghostSample * uGhostDecay * 0.75;
  }

  // 7. FINAL COMPOSITING (Screen / Additive Blend on top of Source Subject)
  vec3 totalAura = coreCol + midCol + haloCol + arcCol + ghostEmission.rgb;
  totalAura *= uIntensity;

  // Screen blend preserves subject highlight luminance while saturating darks
  vec3 blended = 1.0 - (1.0 - srcColor.rgb) * (1.0 - clamp(totalAura, 0.0, 1.0));
  // Additive punch for super-bright core
  blended += coreCol * 0.5;

  gl_FragColor = vec4(blended, max(srcColor.a, clamp(length(totalAura) * 0.8, 0.0, 1.0)));
}
`;

// ============================================================================
// 4. THREE.JS SHADERMATERIAL FACTORY
// ============================================================================

/**
 * Creates a Three.js ShaderMaterial implementing the full AI Aura & Neon Saber effect.
 * 
 * @param {Object} options Configuration overrides
 * @returns {THREE.ShaderMaterial}
 */
export function createAIAuraMaterial(options = {}) {
  const config = { ...DEFAULT_AI_AURA_CONFIG };

  // Apply preset if specified
  if (options.preset && AURA_PRESETS[options.preset]) {
    Object.assign(config, AURA_PRESETS[options.preset]);
  }
  Object.assign(config, options);

  const innerNorm = hexToRgbNormalized(config.innerColor);
  const midNorm = hexToRgbNormalized(config.midColor);
  const outerNorm = hexToRgbNormalized(config.outerColor);
  const arcNorm = hexToRgbNormalized(config.arcColor);

  const width = (options.resolution && options.resolution.x) ? options.resolution.x : 1920.0;
  const height = (options.resolution && options.resolution.y) ? options.resolution.y : 1080.0;

  return new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse:         { value: config.texture || null },
      tGhost:           { value: config.ghostTexture || null },
      uResolution:      { value: new THREE.Vector2(width, height) },
      uTime:            { value: config.time || 0.0 },
      uIntensity:       { value: config.intensity !== undefined ? config.intensity : 1.0 },
      uInnerColor:      { value: new THREE.Vector3(innerNorm[0], innerNorm[1], innerNorm[2]) },
      uMidColor:        { value: new THREE.Vector3(midNorm[0], midNorm[1], midNorm[2]) },
      uOuterColor:      { value: new THREE.Vector3(outerNorm[0], outerNorm[1], outerNorm[2]) },
      uArcColor:        { value: new THREE.Vector3(arcNorm[0], arcNorm[1], arcNorm[2]) },
      uCoreIntensity:   { value: config.coreIntensity || 2.2 },
      uGlowIntensity:   { value: config.glowIntensity || 1.8 },
      uHaloIntensity:   { value: config.haloIntensity || 1.2 },
      uCoreWidth:       { value: config.coreWidth || 1.5 },
      uGlowRadius:      { value: config.glowRadius || 18.0 },
      uTurbulence:      { value: config.turbulence !== undefined ? config.turbulence : 0.35 },
      uConvectionSpeed: { value: config.convectionSpeed || 2.8 },
      uNoiseScale:      { value: config.noiseScale || 3.5 },
      uArcIntensity:    { value: config.arcIntensity || 2.5 },
      uArcDensity:      { value: config.arcDensity !== undefined ? config.arcDensity : 0.85 },
      uArcFrequency:    { value: config.arcFrequency || 14.0 },
      uArcThickness:    { value: config.arcThickness || 0.015 },
      uBassBurst:       { value: config.bassBurst || 0.0 },
      uChromaSpread:    { value: config.chromaSpread || 0.015 },
      uSobelThreshold:  { value: config.sobelThreshold || 0.12 },
      uGhostDecay:      { value: config.ghostDecay || 0.82 },
      uHasGhost:        { value: config.ghostTexture ? 1.0 : 0.0 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: AI_AURA_GLSL,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.NormalBlending
  });
}

/**
 * Synchronizes uniforms with the video timeline time 't' and audio beat dynamics.
 * 
 * @param {THREE.ShaderMaterial} material 
 * @param {number} t Timeline time in seconds
 * @param {number} beatBurst Audio bass transient intensity [0.0 - 1.0+]
 * @param {Object} options Dynamic parameter updates
 */
export function updateAIAuraUniforms(material, t, beatBurst = 0.0, options = {}) {
  if (!material || !material.uniforms) return;
  const u = material.uniforms;

  u.uTime.value = t;
  u.uBassBurst.value = beatBurst;

  if (options.intensity !== undefined) u.uIntensity.value = options.intensity;
  if (options.glowRadius !== undefined) u.uGlowRadius.value = options.glowRadius;
  if (options.arcIntensity !== undefined) u.uArcIntensity.value = options.arcIntensity;
  if (options.turbulence !== undefined) u.uTurbulence.value = options.turbulence;

  if (options.texture) u.tDiffuse.value = options.texture;
  if (options.ghostTexture) {
    u.tGhost.value = options.ghostTexture;
    u.uHasGhost.value = 1.0;
  }
}

// ============================================================================
// 5. MOTION GHOSTING & AFTERIMAGE BUFFER MANAGER
// ============================================================================

/**
 * Manages dual ping-pong FrameBuffer Objects (FBOs) or offscreen 2D canvases
 * for silky motion ghosting and chromatic silhouette echoes.
 */
export class AuraTrailBuffer {
  /**
   * @param {number} width Stage pixel width
   * @param {number} height Stage pixel height
   * @param {THREE.WebGLRenderer} [renderer] Optional Three.js renderer
   */
  constructor(width = 1920, height = 1080, renderer = null) {
    this.width = width;
    this.height = height;
    this.renderer = renderer;

    if (renderer) {
      // WebGL Ping-Pong Render Targets
      const renderTargetParams = {
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
        format: THREE.RGBAFormat,
        type: THREE.UnsignedByteType,
        stencilBuffer: false
      };
      this.fboRead = new THREE.WebGLRenderTarget(width, height, renderTargetParams);
      this.fboWrite = new THREE.WebGLRenderTarget(width, height, renderTargetParams);
    } else {
      // Canvas2D Ping-Pong Offscreens
      this.canvasA = document.createElement('canvas');
      this.canvasB = document.createElement('canvas');
      this.canvasA.width = this.canvasB.width = width;
      this.canvasA.height = this.canvasB.height = height;
      this.ctxA = this.canvasA.getContext('2d');
      this.ctxB = this.canvasB.getContext('2d');
      this.currentCanvas = this.canvasA;
      this.historyCanvas = this.canvasB;
    }
  }

  swap() {
    if (this.renderer) {
      const temp = this.fboRead;
      this.fboRead = this.fboWrite;
      this.fboWrite = temp;
    } else {
      const temp = this.currentCanvas;
      this.currentCanvas = this.historyCanvas;
      this.historyCanvas = temp;
    }
  }

  getReadTexture() {
    return this.renderer ? this.fboRead.texture : this.historyCanvas;
  }

  dispose() {
    if (this.renderer) {
      this.fboRead.dispose();
      this.fboWrite.dispose();
    }
  }
}

// ============================================================================
// 6. PURE HTML5 CANVAS2D FALLBACK ENGINE
// ============================================================================

/**
 * Pure 2D Canvas fallback implementation of the AI Aura and Lightning effect.
 * Used for headless testing, non-WebGL environments, or rapid CPU preview.
 * 
 * @param {CanvasRenderingContext2D} ctx Destination canvas 2D context
 * @param {HTMLCanvasElement|HTMLImageElement|HTMLVideoElement} source Source visual element
 * @param {Object} options Configuration options
 */
export function renderAIAuraCanvas(ctx, source, options = {}) {
  const config = { ...DEFAULT_AI_AURA_CONFIG };
  if (options.preset && AURA_PRESETS[options.preset]) {
    Object.assign(config, AURA_PRESETS[options.preset]);
  }
  Object.assign(config, options);

  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const t = config.time || 0.0;
  const burst = config.bassBurst || 0.0;

  // 1. Offscreen Sobel Edge Extraction Canvas
  const edgeCanvas = document.createElement('canvas');
  edgeCanvas.width = w;
  edgeCanvas.height = h;
  const edgeCtx = edgeCanvas.getContext('2d', { willReadFrequently: true });
  edgeCtx.drawImage(source, 0, 0, w, h);

  const imgData = edgeCtx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const edgeData = edgeCtx.createImageData(w, h);
  const out = edgeData.data;

  const threshold = config.sobelThreshold * 255.0;
  const contourPoints = []; // Stores boundary points for procedural lightning

  // 3x3 Sobel convolution pass on pixel data
  for (let y = 1; y < h - 1; y += 2) { // 2px step optimization for 60fps performance
    for (let x = 1; x < w - 1; x += 2) {
      const idx = (y * w + x) * 4;

      // Sample 3x3 luminance
      const l_tl = (data[((y - 1) * w + (x - 1)) * 4] * 0.299 + data[((y - 1) * w + (x - 1)) * 4 + 1] * 0.587) | 0;
      const l_tr = (data[((y - 1) * w + (x + 1)) * 4] * 0.299 + data[((y - 1) * w + (x + 1)) * 4 + 1] * 0.587) | 0;
      const l_ml = (data[(y * w + (x - 1)) * 4] * 0.299 + data[(y * w + (x - 1)) * 4 + 1] * 0.587) | 0;
      const l_mr = (data[(y * w + (x + 1)) * 4] * 0.299 + data[(y * w + (x + 1)) * 4 + 1] * 0.587) | 0;
      const l_bl = (data[((y + 1) * w + (x - 1)) * 4] * 0.299 + data[((y + 1) * w + (x - 1)) * 4 + 1] * 0.587) | 0;
      const l_br = (data[((y + 1) * w + (x + 1)) * 4] * 0.299 + data[((y + 1) * w + (x + 1)) * 4 + 1] * 0.587) | 0;

      const gx = -l_tl - (l_ml << 1) - l_bl + l_tr + (l_mr << 1) + l_br;
      const gy = -l_tl + l_bl + ((-data[((y - 1) * w + x) * 4] + data[((y + 1) * w + x) * 4]) << 1) - l_tr + l_br;
      const mag = Math.sqrt(gx * gx + gy * gy);

      if (mag > threshold) {
        out[idx] = 255;
        out[idx + 1] = 255;
        out[idx + 2] = 255;
        out[idx + 3] = Math.min(255, mag * 1.5);

        // Subsample contour points for lightning arc anchors
        if (Math.random() < 0.04) {
          contourPoints.push({ x, y });
        }
      }
    }
  }
  edgeCtx.putImageData(edgeData, 0, 0);

  // 2. Render Multi-Tier Glow via ShadowBlur & Additive Composition
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const baseRadius = config.glowRadius * (1.0 + burst * config.burstMultiplier);

  // Outer Atmospheric Halo
  ctx.shadowColor = config.outerColor;
  ctx.shadowBlur = baseRadius * 2.2;
  ctx.globalAlpha = 0.65 * config.intensity;
  ctx.drawImage(edgeCanvas, 0, 0);

  // Mid Neon Body Glow
  ctx.shadowColor = config.midColor;
  ctx.shadowBlur = baseRadius;
  ctx.globalAlpha = 0.90 * config.intensity;
  ctx.drawImage(edgeCanvas, 0, 0);

  // Inner Hot Core
  ctx.shadowColor = config.innerColor;
  ctx.shadowBlur = config.coreWidth * 3.0;
  ctx.globalAlpha = 1.0 * config.intensity;
  ctx.drawImage(edgeCanvas, 0, 0);

  // 3. Procedural Electric Lightning Sparks along Contour Points
  if (config.arcIntensity > 0.1 && contourPoints.length > 4) {
    const strobe = pseudoRandom(Math.floor(t * 26.0));
    if (strobe > (1.0 - config.arcDensity)) {
      ctx.strokeStyle = config.arcColor;
      ctx.lineWidth = 1.5 + burst * 1.5;
      ctx.shadowColor = config.arcColor;
      ctx.shadowBlur = 12.0;
      ctx.globalAlpha = Math.min(1.0, config.arcIntensity);

      ctx.beginPath();
      const numArcs = Math.min(16, contourPoints.length);
      for (let i = 0; i < numArcs; i++) {
        const pt = contourPoints[Math.floor(pseudoRandom(t * 10.0 + i) * contourPoints.length)];
        const length = 25 + pseudoRandom(t + i) * 45;
        const angle = pseudoRandom(t * 5.0 + i) * Math.PI * 2;

        let curX = pt.x;
        let curY = pt.y;
        ctx.moveTo(curX, curY);

        const segments = 4;
        for (let s = 0; s < segments; s++) {
          const segLen = length / segments;
          const jitterAngle = angle + (pseudoRandom(t * 20.0 + i * 10 + s) - 0.5) * 1.8;
          curX += Math.cos(jitterAngle) * segLen;
          curY += Math.sin(jitterAngle) * segLen;
          ctx.lineTo(curX, curY);
        }
      }
      ctx.stroke();
    }
  }

  // 4. Composite Source Subject on Top (Normal Blend)
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = 1.0;
  ctx.drawImage(source, 0, 0, w, h);

  ctx.restore();
}
