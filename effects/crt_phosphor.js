/**
 * CRT & Phosphor Luminescence Shader & Canvas Engine
 * High-end analog cathode-ray tube screen simulation.
 * 
 * Features:
 * - Curved barrel distortion (spherical glass bulb tube bulge)
 * - Horizontal raster scanlines with customizable frequency, intensity, and vertical sync roll
 * - RGB aperture grille / shadow mask subpixel dot triads (Sony Trinitron style)
 * - Phosphor decay luminescence & persistence glow (P1 green / P22 multi / P4 monochrome)
 * - Glass bezel shadow falloff & corner vignette
 * - AC power line 50Hz/60Hz micro-flicker
 * 
 * Fully parameterized by time `t`, intensity, scanline frequency, and curvature.
 * Supports both Three.js WebGL / GLSL shaders and pure HTML5 2D Canvas rendering.
 */

import * as THREE from '../node_modules/three/build/three.module.js';

// ============================================================================
// 1. CONFIGURATION & COLOR UTILITIES
// ============================================================================

export const DEFAULT_CRT_CONFIG = {
  enabled: true,
  time: 0.0,
  intensity: 1.0,
  curvature: 0.12,          // Spherical tube bulge (0.0 = flat screen, 0.35 = deep bubble)
  scanlineFrequency: 540.0, // Raster lines count (e.g. 240p, 480i, 540p, 1080p)
  scanlineIntensity: 0.35,  // Depth of scanline troughs (0.0 to 1.0)
  scanlineSpeed: 0.3,       // Vertical scanline rolling sync speed
  apertureGrille: 0.28,     // RGB phosphor aperture grille mask intensity (0.0 to 1.0)
  apertureScale: 1.0,       // Density scale of RGB subpixel triads
  phosphorDecay: 0.22,      // Phosphor decay luminescence / persistence bloom
  phosphorColor: '#44FF88', // Phosphor decay emission tint
  vignette: 0.40,           // Bezel rim edge darkening
  flicker: 0.035,           // 50/60Hz AC frame sync micro-flicker
  screenNoise: 0.02         // Subtle thermal electron beam grain
};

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

// ============================================================================
// 2. GLSL SHADER DEFINITIONS
// ============================================================================

/**
 * Raw GLSL fragment shader implementation for CRT phosphor rendering.
 * Can be used in Custom ShaderPass or Three.js ShaderMaterial.
 */
export const CRT_PHOSPHOR_GLSL = `
uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uIntensity;
uniform float uCurvature;
uniform float uScanlineFrequency;
uniform float uScanlineIntensity;
uniform float uScanlineSpeed;
uniform float uApertureGrille;
uniform float uApertureScale;
uniform float uPhosphorDecay;
uniform vec3  uPhosphorColor;
uniform float uVignette;
uniform float uFlicker;
uniform float uScreenNoise;

varying vec2 vUv;

// Barrel distortion algorithm simulating spherical glass curve
vec2 crtCurve(vec2 uv, float curvature) {
  vec2 st = uv * 2.0 - 1.0;
  vec2 offset = abs(st.yx) / vec2(6.0, 4.0);
  st = st + st * offset * offset * curvature * 4.0;
  return st * 0.5 + 0.5;
}

// Deterministic fast hash for beam noise
float crtHash(vec2 p, float t) {
  return fract(sin(dot(p + vec2(t * 0.017, t * 0.043), vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  
  // 1. Barrel Curvature Distortion
  if (uCurvature > 0.001) {
    uv = crtCurve(uv, uCurvature * uIntensity);
  }

  // Bezel cut-off: dark cathode mask outside active phosphors
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.01, 0.01, 0.015, 1.0);
    return;
  }

  // 2. Base Sample with slight Chromatic Aberration near edges
  vec2 distFromCenter = uv - 0.5;
  float radial = length(distFromCenter);
  float chroma = 0.0035 * radial * uIntensity;
  
  vec4 col;
  col.r = texture2D(tDiffuse, uv + vec2(chroma, 0.0)).r;
  col.g = texture2D(tDiffuse, uv).g;
  col.b = texture2D(tDiffuse, uv - vec2(chroma, 0.0)).b;
  col.a = 1.0;

  // 3. Raster Scanlines (Sine modulation along Y axis + vertical rolling hum)
  float scanPhase = (uv.y * uScanlineFrequency * 6.2831853) + (uTime * uScanlineSpeed * 12.0);
  float scanline = sin(scanPhase);
  // Shape the scanline waveform (sharpen troughs)
  scanline = clamp(0.5 + 0.5 * scanline, 0.0, 1.0);
  scanline = pow(scanline, 1.25);
  float scanDim = mix(1.0, 1.0 - uScanlineIntensity * (1.0 - scanline), uIntensity);
  col.rgb *= scanDim;

  // 4. RGB Aperture Grille / Phosphor Triads (Sony Trinitron vertical stripes)
  if (uApertureGrille > 0.001) {
    float subX = mod(gl_FragCoord.x * uApertureScale, 3.0);
    vec3 triadMask = vec3(0.5);
    if (subX < 1.0) {
      triadMask = vec3(1.4, 0.7, 0.7);
    } else if (subX < 2.0) {
      triadMask = vec3(0.7, 1.4, 0.7);
    } else {
      triadMask = vec3(0.7, 0.7, 1.4);
    }
    col.rgb = mix(col.rgb, col.rgb * triadMask, uApertureGrille * uIntensity);
  }

  // 5. Phosphor Decay Luminescence & Glow Halo
  float luma = dot(col.rgb, vec3(0.299, 0.587, 0.114));
  vec3 phosphorGlow = uPhosphorColor * pow(luma, 1.7) * (uPhosphorDecay * uIntensity);
  col.rgb += phosphorGlow;

  // 6. AC Power Line Frame Sync Micro-Flicker (60Hz pulse)
  float flicker = 1.0 + sin(uTime * 120.0 * 3.14159) * (uFlicker * uIntensity);
  col.rgb *= flicker;

  // 7. Thermal Electron Grain
  if (uScreenNoise > 0.001) {
    float noise = (crtHash(gl_FragCoord.xy, uTime) - 0.5) * (uScreenNoise * uIntensity);
    col.rgb += vec3(noise);
  }

  // 8. Bezel Glass Vignette Falloff
  float vignette = uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
  vignette = clamp(pow(16.0 * vignette, uVignette), 0.0, 1.0);
  col.rgb *= mix(1.0, vignette, uIntensity);

  gl_FragColor = col;
}
`;

// ============================================================================
// 3. THREE.JS SHADERMATERIAL FACTORY & ONBEFORECOMPILE INTEGRATION
// ============================================================================

/**
 * Creates a Three.js ShaderMaterial implementing full CRT phosphor post-processing.
 * @param {Object} options Configuration parameters
 * @returns {THREE.ShaderMaterial}
 */
export function createCRTPhosphorMaterial(options = {}) {
  const config = { ...DEFAULT_CRT_CONFIG, ...options };
  const phosphorNorm = hexToRgbNormalized(config.phosphorColor);

  return new THREE.ShaderMaterial({
    uniforms: {
      tDiffuse: { value: config.texture || null },
      uTime: { value: config.time || 0.0 },
      uIntensity: { value: config.intensity !== undefined ? config.intensity : 1.0 },
      uCurvature: { value: config.curvature !== undefined ? config.curvature : 0.12 },
      uScanlineFrequency: { value: config.scanlineFrequency || 540.0 },
      uScanlineIntensity: { value: config.scanlineIntensity !== undefined ? config.scanlineIntensity : 0.35 },
      uScanlineSpeed: { value: config.scanlineSpeed !== undefined ? config.scanlineSpeed : 0.3 },
      uApertureGrille: { value: config.apertureGrille !== undefined ? config.apertureGrille : 0.28 },
      uApertureScale: { value: config.apertureScale || 1.0 },
      uPhosphorDecay: { value: config.phosphorDecay !== undefined ? config.phosphorDecay : 0.22 },
      uPhosphorColor: { value: new THREE.Vector3(phosphorNorm[0], phosphorNorm[1], phosphorNorm[2]) },
      uVignette: { value: config.vignette !== undefined ? config.vignette : 0.40 },
      uFlicker: { value: config.flicker !== undefined ? config.flicker : 0.035 },
      uScreenNoise: { value: config.screenNoise !== undefined ? config.screenNoise : 0.02 }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: CRT_PHOSPHOR_GLSL,
    depthTest: false,
    depthWrite: false
  });
}

/**
 * Injects CRT phosphor shader logic into existing Three.js materials via onBeforeCompile.
 */
export function applyCRTPhosphorShader(material, options = {}) {
  const config = { ...DEFAULT_CRT_CONFIG, ...options };
  const phosphorNorm = hexToRgbNormalized(config.phosphorColor);

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uCRTTime = { value: config.time || 0.0 };
    shader.uniforms.uCRTIntensity = { value: config.intensity !== undefined ? config.intensity : 1.0 };
    shader.uniforms.uCRTCurvature = { value: config.curvature !== undefined ? config.curvature : 0.12 };
    shader.uniforms.uCRTScanFrequency = { value: config.scanlineFrequency || 540.0 };
    shader.uniforms.uCRTScanIntensity = { value: config.scanlineIntensity !== undefined ? config.scanlineIntensity : 0.35 };
    shader.uniforms.uCRTScanSpeed = { value: config.scanlineSpeed !== undefined ? config.scanlineSpeed : 0.3 };
    shader.uniforms.uCRTAperture = { value: config.apertureGrille !== undefined ? config.apertureGrille : 0.28 };
    shader.uniforms.uCRTPhosphorDecay = { value: config.phosphorDecay !== undefined ? config.phosphorDecay : 0.22 };
    shader.uniforms.uCRTPhosphorColor = { value: new THREE.Vector3(phosphorNorm[0], phosphorNorm[1], phosphorNorm[2]) };
    shader.uniforms.uCRTVignette = { value: config.vignette !== undefined ? config.vignette : 0.40 };
    shader.uniforms.uCRTFlicker = { value: config.flicker !== undefined ? config.flicker : 0.035 };

    shader.fragmentShader = `
      uniform float uCRTTime;
      uniform float uCRTIntensity;
      uniform float uCRTCurvature;
      uniform float uCRTScanFrequency;
      uniform float uCRTScanIntensity;
      uniform float uCRTScanSpeed;
      uniform float uCRTAperture;
      uniform float uCRTPhosphorDecay;
      uniform vec3  uCRTPhosphorColor;
      uniform float uCRTVignette;
      uniform float uCRTFlicker;
      ${shader.fragmentShader}
    `;

    const targetChunk = '#include <dithering_fragment>';
    const crtChunk = `
      #include <dithering_fragment>
      if (uCRTIntensity > 0.01) {
        // Scanlines
        float scanPhase = (gl_FragCoord.y / 2.0 * uCRTScanFrequency * 0.02) + (uCRTTime * uCRTScanSpeed * 10.0);
        float sLine = sin(scanPhase);
        sLine = clamp(0.5 + 0.5 * sLine, 0.0, 1.0);
        gl_FragColor.rgb *= mix(1.0, 1.0 - uCRTScanIntensity * (1.0 - sLine), uCRTIntensity);

        // Aperture grille stripes
        float sub = mod(gl_FragCoord.x, 3.0);
        vec3 mask = (sub < 1.0) ? vec3(1.3, 0.8, 0.8) : ((sub < 2.0) ? vec3(0.8, 1.3, 0.8) : vec3(0.8, 0.8, 1.3));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * mask, uCRTAperture * uCRTIntensity);

        // Phosphor decay luminescence
        float luma = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
        gl_FragColor.rgb += uCRTPhosphorColor * pow(luma, 1.8) * (uCRTPhosphorDecay * uCRTIntensity);

        // Flicker
        gl_FragColor.rgb *= 1.0 + sin(uCRTTime * 120.0 * 3.14159) * (uCRTFlicker * uCRTIntensity);
      }
    `;
    shader.fragmentShader = shader.fragmentShader.replace(targetChunk, crtChunk);
    material.userData.shader = shader;
  };
}

// ============================================================================
// 4. PURE 2D CANVAS RENDERING ENGINE
// ============================================================================

/**
 * High-performance 2D Canvas CRT overlay & scanline renderer.
 * Operates over any HTMLCanvasElement 2D context with zero external dependencies.
 * 
 * @param {CanvasRenderingContext2D} ctx Target 2D canvas context
 * @param {Object} options Configuration parameters
 */
export function renderCRTCanvas(ctx, options = {}) {
  if (!ctx) return;
  const config = { ...DEFAULT_CRT_CONFIG, ...options };
  if (!config.enabled || config.intensity <= 0.001) return;

  const width = options.width || (ctx.canvas ? ctx.canvas.width : 1920);
  const height = options.height || (ctx.canvas ? ctx.canvas.height : 1080);
  const t = config.time !== undefined ? config.time : 0.0;
  const intensity = config.intensity;

  ctx.save();

  // 1. CRT Scanlines Pass
  const scanFrequency = config.scanlineFrequency || 540;
  const scanSpacing = Math.max(2, Math.round(height / scanFrequency));
  const scanCount = Math.ceil(height / scanSpacing);
  const rollOffset = (t * config.scanlineSpeed * 60) % scanSpacing;

  ctx.fillStyle = `rgba(0, 0, 0, ${(config.scanlineIntensity * intensity * 0.75).toFixed(3)})`;
  for (let i = 0; i < scanCount; i++) {
    const y = i * scanSpacing + rollOffset;
    if (y < height) {
      ctx.fillRect(0, y, width, 1.2);
    }
  }

  // 2. Rolling Horizontal Electron Beam Sync Hum Bar
  const humHeight = Math.max(30, Math.round(height * 0.08));
  const humSpeed = 120; // Pixels per second
  const humY = (t * humSpeed) % (height + humHeight) - humHeight;
  const humGrad = ctx.createLinearGradient(0, humY, 0, humY + humHeight);
  humGrad.addColorStop(0, 'rgba(255, 255, 255, 0.0)');
  humGrad.addColorStop(0.5, `rgba(255, 255, 255, ${(0.05 * intensity).toFixed(3)})`);
  humGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = humGrad;
  ctx.fillRect(0, humY, width, humHeight);

  // 3. RGB Aperture Grille Subpixel Columns (Every 3 pixels: R, G, B tint)
  if (config.apertureGrille > 0.01) {
    const apertureAlpha = (config.apertureGrille * intensity * 0.12).toFixed(3);
    const subColWidth = 1.0 * (config.apertureScale || 1.0);
    // Draw optimized batched stripes across screen
    ctx.fillStyle = `rgba(255, 60, 60, ${apertureAlpha})`;
    for (let x = 0; x < width; x += subColWidth * 3) {
      ctx.fillRect(x, 0, subColWidth, height);
    }
    ctx.fillStyle = `rgba(60, 255, 60, ${apertureAlpha})`;
    for (let x = subColWidth; x < width; x += subColWidth * 3) {
      ctx.fillRect(x, 0, subColWidth, height);
    }
    ctx.fillStyle = `rgba(60, 60, 255, ${apertureAlpha})`;
    for (let x = subColWidth * 2; x < width; x += subColWidth * 3) {
      ctx.fillRect(x, 0, subColWidth, height);
    }
  }

  // 4. Phosphor Decay Luminescence (Phosphor persistence glow)
  if (config.phosphorDecay > 0.01) {
    const decayAlpha = (config.phosphorDecay * intensity * 0.08).toFixed(3);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = config.phosphorColor || '#44FF88';
    ctx.globalAlpha = parseFloat(decayAlpha);
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1.0;
    ctx.globalCompositeOperation = 'source-over';
  }

  // 5. 50/60Hz AC Power Line Sync Micro-Flicker
  if (config.flicker > 0.005) {
    const flick = (Math.sin(t * 120.0 * Math.PI) * 0.5 + 0.5) * config.flicker * intensity;
    ctx.fillStyle = `rgba(0, 0, 0, ${flick.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  // 6. CRT Spherical Curvature Bezel Vignette
  const curvature = config.curvature * intensity;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.sqrt(cx * cx + cy * cy);
  const vignetteRadius = radius * (1.0 - curvature * 0.6);

  const vigGrad = ctx.createRadialGradient(cx, cy, vignetteRadius * 0.65, cx, cy, radius);
  vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0.0)');
  vigGrad.addColorStop(0.75, `rgba(0, 0, 0, ${(0.35 * intensity).toFixed(3)})`);
  vigGrad.addColorStop(0.95, `rgba(0, 0, 0, ${(0.85 * intensity).toFixed(3)})`);
  vigGrad.addColorStop(1, `rgba(0, 0, 0, ${(0.98 * intensity).toFixed(3)})`);

  ctx.fillStyle = vigGrad;
  ctx.fillRect(0, 0, width, height);

  // 7. Bezel Outer Rounded Frame (Curved cathode glass boundary)
  if (curvature > 0.03) {
    ctx.lineWidth = Math.max(12, curvature * 60);
    ctx.strokeStyle = '#050508';
    const cornerR = Math.max(20, curvature * 140);
    
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(4, 4, width - 8, height - 8, cornerR) : ctx.rect(0, 0, width, height);
    ctx.stroke();
  }

  ctx.restore();
}
