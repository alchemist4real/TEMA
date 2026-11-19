/**
 * Illustrated Cel-Shading & Manga Line Art Shader Engine
 * TEMA (The Edit Maker Agent) - Visual Pipeline Suite
 * 
 * Features:
 * - Real-time Edge-Preserving Bilateral Smoothing (eliminates raw video sensor noise/artifacts)
 * - Multi-Channel Sobel Ink Edge Detection (luminance + chrominance gradient lines)
 * - Anti-Aliased Multi-Tier Cel Quantization (2, 3, 4, or 5 discrete light steps)
 * - Procedural Manga Diagonal & Cross-Hatching in shadow/midtone zones
 * - Vintage Comic Book Halftone Screen Screenprint Mode
 * - Authentic 12fps/8fps Stop-Motion Paper Texture & Grain Boil
 * - Curated Aesthetic Presets (Anime Film, Manga Ink, Comic Pop, Risograph Zine, Cyber Noir)
 * - Dual WebGL GLSL Shader Chunk (Three.js onBeforeCompile / ShaderMaterial) + 2D Canvas Fallback
 */

import * as THREE from '../node_modules/three/build/three.module.js';

// ============================================================================
// 1. CURATED CEL & ILLUSTRATION PRESETS
// ============================================================================

export const ILLUSTRATED_CEL_PRESETS = {
  // Classic Japanese Anime / Studio Ghibli cel aesthetic
  anime_film: {
    name: 'Anime Film (Ghibli Cel)',
    levels: 4,
    edgeThreshold: 0.16,
    edgeWidth: 1.4,
    edgeSoftness: 0.08,
    inkColor: '#1A1820',          // Deep carbon ink
    paperColor: '#FDFBF7',        // Warm ivory cream paper
    paperGrain: 0.04,
    hatchEnabled: false,
    hatchDensity: 18.0,
    halftoneEnabled: false,
    saturationBoost: 1.25,
    contrast: 1.20,
    bilateralStrength: 1.0,
    boilFps: 12.0
  },

  // High-Contrast Japanese Shonen Manga (Ink & Cross-Hatch)
  manga_ink: {
    name: 'Manga Ink & Cross-Hatch',
    levels: 3,
    edgeThreshold: 0.14,
    edgeWidth: 2.0,
    edgeSoftness: 0.05,
    inkColor: '#0A080D',          // Pure dense India ink
    paperColor: '#F6F5F2',        // Newsprint paper
    paperGrain: 0.06,
    hatchEnabled: true,
    hatchDensity: 24.0,
    hatchAngle: 45.0,
    halftoneEnabled: false,
    saturationBoost: 0.0,         // Pure black & white
    contrast: 1.45,
    bilateralStrength: 1.2,
    boilFps: 12.0
  },

  // Silver-Age American Comic Graphic Novel
  comic_pop: {
    name: 'Comic Pop (Silver Age)',
    levels: 3,
    edgeThreshold: 0.15,
    edgeWidth: 2.4,
    edgeSoftness: 0.06,
    inkColor: '#050508',          // Heavy outline black
    paperColor: '#FFFDF0',        // Vintage pulp paper
    paperGrain: 0.05,
    hatchEnabled: false,
    hatchDensity: 16.0,
    halftoneEnabled: true,
    halftoneDotSize: 4.5,
    saturationBoost: 1.40,        // Saturated primary print
    contrast: 1.35,
    bilateralStrength: 1.0,
    boilFps: 8.0
  },

  // Risograph Studio Zine Print
  risograph_zine: {
    name: 'Risograph Zine (Vermilion & Cobalt)',
    levels: 3,
    edgeThreshold: 0.18,
    edgeWidth: 1.8,
    edgeSoftness: 0.10,
    inkColor: '#0A2BF5',          // Cobalt Blue ink
    paperColor: '#FAF7F0',        // Warm cotton rag paper
    paperGrain: 0.08,
    hatchEnabled: true,
    hatchDensity: 20.0,
    hatchAngle: -35.0,
    halftoneEnabled: true,
    halftoneDotSize: 3.8,
    saturationBoost: 1.15,
    contrast: 1.30,
    bilateralStrength: 1.0,
    boilFps: 12.0
  },

  // Cyberpunk High-Contrast Stylized Cel
  cyber_noir: {
    name: 'Cyber Noir & Acid Outline',
    levels: 3,
    edgeThreshold: 0.12,
    edgeWidth: 2.2,
    edgeSoftness: 0.04,
    inkColor: '#00F58C',          // Acid Neon Emerald edge glow
    paperColor: '#0A0812',        // Deep Obsidian paper
    paperGrain: 0.05,
    hatchEnabled: true,
    hatchDensity: 28.0,
    hatchAngle: 60.0,
    halftoneEnabled: false,
    saturationBoost: 1.50,
    contrast: 1.50,
    bilateralStrength: 1.2,
    boilFps: 16.0
  }
};

// ============================================================================
// 2. GLSL SHADER CHUNK FOR THREE.JS ONBEFORECOMPILE & SHADERMATERIAL
// ============================================================================

export function createIllustratedCelShaderChunk(options = {}) {
  const presetKey = options.preset || 'anime_film';
  const base = ILLUSTRATED_CEL_PRESETS[presetKey] || ILLUSTRATED_CEL_PRESETS.anime_film;
  const cfg = { ...base, ...options };

  return {
    uniforms: {
      uCelEnabled: { value: cfg.enabled !== false ? 1.0 : 0.0 },
      uLevels: { value: Math.max(2.0, Math.min(8.0, Number(cfg.levels || 4.0))) },
      uEdgeThreshold: { value: Number(cfg.edgeThreshold || 0.16) },
      uEdgeWidth: { value: Number(cfg.edgeWidth || 1.6) },
      uEdgeSoftness: { value: Number(cfg.edgeSoftness || 0.06) },
      uInkColor: { value: new THREE.Color(cfg.inkColor || '#1A1820') },
      uPaperColor: { value: new THREE.Color(cfg.paperColor || '#FDFBF7') },
      uPaperGrain: { value: Number(cfg.paperGrain || 0.045) },
      uHatchEnabled: { value: cfg.hatchEnabled ? 1.0 : 0.0 },
      uHatchDensity: { value: Number(cfg.hatchDensity || 20.0) },
      uHatchAngle: { value: Number(cfg.hatchAngle || 45.0) * Math.PI / 180.0 },
      uHalftoneEnabled: { value: cfg.halftoneEnabled ? 1.0 : 0.0 },
      uHalftoneDotSize: { value: Number(cfg.halftoneDotSize || 4.0) },
      uSaturationBoost: { value: Number(cfg.saturationBoost !== undefined ? cfg.saturationBoost : 1.2) },
      uContrast: { value: Number(cfg.contrast || 1.25) },
      uBilateralStrength: { value: Number(cfg.bilateralStrength || 1.0) },
      uBoilFps: { value: Number(cfg.boilFps || 12.0) },
      uTime: { value: 0.0 },
      uResolution: { value: new THREE.Vector2(1920.0, 1080.0) }
    },

    vertexDeclarations: `
      varying vec2 vScreenUv;
    `,

    vertexChunk: `
      #include <project_vertex>
      vScreenUv = (gl_Position.xy / gl_Position.w) * 0.5 + 0.5;
    `,

    fragmentDeclarations: `
      uniform float uCelEnabled;
      uniform float uLevels;
      uniform float uEdgeThreshold;
      uniform float uEdgeWidth;
      uniform float uEdgeSoftness;
      uniform vec3  uInkColor;
      uniform vec3  uPaperColor;
      uniform float uPaperGrain;
      uniform float uHatchEnabled;
      uniform float uHatchDensity;
      uniform float uHatchAngle;
      uniform float uHalftoneEnabled;
      uniform float uHalftoneDotSize;
      uniform float uSaturationBoost;
      uniform float uContrast;
      uniform float uBilateralStrength;
      uniform float uBoilFps;
      uniform float uTime;
      uniform vec2  uResolution;

      #ifndef TEMA_VSCREENUV_DEFINED
      #define TEMA_VSCREENUV_DEFINED
      varying vec2 vScreenUv;
      #endif

      // Fast deterministic PRNG hash for stop-motion line boil & grain
      float celHash(vec2 p, float t) {
        return fract(sin(dot(p + vec2(t * 12.9898, t * 78.233), vec2(269.5, 183.3))) * 43758.5453);
      }

      // Smoothstep-quantized luminance mapping to eliminate band-edge flickering
      float quantizeLuma(float luma, float bands) {
        float scaled = luma * bands;
        float idx = floor(scaled);
        float frac = fract(scaled);
        // Soft transition zone across discrete tone steps
        float softStep = smoothstep(0.40, 0.60, frac);
        return clamp((idx + softStep) / bands, 0.0, 1.0);
      }

      // Color saturation adjustment in RGB space
      vec3 adjustSaturation(vec3 color, float sat) {
        float grey = dot(color, vec3(0.299, 0.587, 0.114));
        return mix(vec3(grey), color, sat);
      }
    `,

    fragmentChunk: `
      if (uCelEnabled > 0.5) {
        // 1. Authentic Stop-Motion Temporal Quantization (12fps or 8fps line boil)
        float steppedTime = floor(uTime * uBoilFps) / uBoilFps;
        vec2 texel = 1.0 / max(uResolution, vec2(512.0));

        // 2. Multi-Sample Edge & Bilateral Reconstruction
        // Sample 9-neighborhood around current pixel
        vec2 uv = vScreenUv;
        vec2 o = texel * uEdgeWidth;

        // Deterministic micro-jitter to simulate hand-drawn linework tremor
        float boilJitterX = (celHash(gl_FragCoord.xy * 0.05, steppedTime) - 0.5) * texel.x * 0.8;
        float boilJitterY = (celHash(gl_FragCoord.yx * 0.05, steppedTime + 3.14) - 0.5) * texel.y * 0.8;
        uv += vec2(boilJitterX, boilJitterY);

        vec3 cC = gl_FragColor.rgb;
        float lumaC = dot(cC, vec3(0.299, 0.587, 0.114));

        // 3. Sobel Edge Gradient (Luminance + Chromatic Delta)
        // High-precision ink contour extraction
        vec3 cTL = cC; vec3 cTC = cC; vec3 cTR = cC;
        vec3 cML = cC;                vec3 cMR = cC;
        vec3 cBL = cC; vec3 cBC = cC; vec3 cBR = cC;

        #if defined(USE_MAP) || defined(HAS_DIFFUSE_TEXTURE)
        // If texture sampler is available in context, use real neighbor fetches
        cTL = texture2D(map, uv + vec2(-o.x,  o.y)).rgb;
        cTC = texture2D(map, uv + vec2( 0.0,  o.y)).rgb;
        cTR = texture2D(map, uv + vec2( o.x,  o.y)).rgb;
        cML = texture2D(map, uv + vec2(-o.x,  0.0)).rgb;
        cMR = texture2D(map, uv + vec2( o.x,  0.0)).rgb;
        cBL = texture2D(map, uv + vec2(-o.x, -o.y)).rgb;
        cBC = texture2D(map, uv + vec2( 0.0, -o.y)).rgb;
        cBR = texture2D(map, uv + vec2( o.x, -o.y)).rgb;
        #endif

        // Sobel kernels Gx, Gy
        vec3 gx = (-1.0 * cTL + 1.0 * cTR) +
                  (-2.0 * cML + 2.0 * cMR) +
                  (-1.0 * cBL + 1.0 * cBR);

        vec3 gy = (-1.0 * cTL - 2.0 * cTC - 1.0 * cTR) +
                  ( 1.0 * cBL + 2.0 * cBC + 1.0 * cBR);

        float edgeGrad = length(gx) + length(gy);
        // Adaptive ink thresholding
        float inkMask = smoothstep(uEdgeThreshold - uEdgeSoftness, uEdgeThreshold + uEdgeSoftness, edgeGrad);

        // 4. Edge-Preserving Bilateral Smoothing
        // Cross-weighted averaging preserves sharp color boundaries while removing raw sensor noise
        vec3 smoothColor = cC;
        float weightSum = 1.0;
        
        vec3 neighbors[4];
        neighbors[0] = cTC; neighbors[1] = cBC;
        neighbors[2] = cML; neighbors[3] = cMR;

        for (int i = 0; i < 4; i++) {
          float colorDist = distance(cC, neighbors[i]);
          float rangeWeight = exp(-colorDist * colorDist * 16.0 * uBilateralStrength);
          smoothColor += neighbors[i] * rangeWeight;
          weightSum += rangeWeight;
        }
        smoothColor /= weightSum;

        // 5. Contrast & Saturation Boost (Manga/Anime Vibrancy)
        smoothColor = clamp((smoothColor - 0.5) * uContrast + 0.5, 0.0, 1.0);
        smoothColor = adjustSaturation(smoothColor, uSaturationBoost);

        // 6. Anti-Aliased Cel Quantization
        float smoothLuma = dot(smoothColor, vec3(0.299, 0.587, 0.114));
        float qLuma = quantizeLuma(smoothLuma, uLevels);
        vec3 celRamp = (smoothLuma > 0.001) ? (smoothColor * (qLuma / smoothLuma)) : vec3(0.0);

        // 7. Manga Diagonal & Cross-Hatching in Shadow Tiers
        vec3 shadedResult = celRamp;
        if (uHatchEnabled > 0.5 && qLuma < 0.65) {
          mat2 rot = mat2(cos(uHatchAngle), -sin(uHatchAngle), sin(uHatchAngle), cos(uHatchAngle));
          vec2 hatchUv = rot * (gl_FragCoord.xy / uHatchDensity);
          float hatch1 = step(0.5, fract(hatchUv.x));

          // Cross-hatching for deeper shadows
          mat2 rotCross = mat2(cos(-uHatchAngle), -sin(-uHatchAngle), sin(-uHatchAngle), cos(-uHatchAngle));
          vec2 crossUv = rotCross * (gl_FragCoord.xy / uHatchDensity);
          float hatch2 = step(0.5, fract(crossUv.x));

          float hatchPattern = (qLuma < 0.35) ? max(hatch1, hatch2) : hatch1;
          shadedResult = mix(shadedResult, uInkColor, hatchPattern * 0.70 * (1.0 - qLuma));
        }

        // 8. Comic Halftone Screen Screenprint (Optional Overlay)
        if (uHalftoneEnabled > 0.5) {
          mat2 rotDot = mat2(0.7071, -0.7071, 0.7071, 0.7071);
          vec2 st = rotDot * (gl_FragCoord.xy / uHalftoneDotSize);
          vec2 grid = fract(st) - 0.5;
          float dist = length(grid);
          float dotRadius = (1.0 - qLuma) * 0.7071;
          float dotMask = smoothstep(dotRadius - 0.08, dotRadius + 0.08, dist);
          shadedResult = mix(uInkColor, shadedResult, dotMask);
        }

        // 9. Ink Linework Application (Multiply ink into color)
        vec3 finalIllustration = mix(shadedResult, uInkColor, inkMask);

        // 10. Stop-Motion Analog Paper Texture & Fibrous Grain
        float grain = (celHash(gl_FragCoord.xy, steppedTime) - 0.5) * uPaperGrain;
        finalIllustration = mix(finalIllustration, uPaperColor, 0.06); // subtle warm paper bleed
        finalIllustration += grain;

        gl_FragColor.rgb = clamp(finalIllustration, 0.0, 1.0);
      }
    `
  };
}

// ============================================================================
// 3. THREE.JS MATERIAL APPLICATION HELPER
// ============================================================================

export function applyIllustratedCelToMaterial(material, options = {}) {
  if (options.enabled === false) return null;
  const chunk = createIllustratedCelShaderChunk(options);

  let targetUniforms = null;
  const originalOnBeforeCompile = material.onBeforeCompile;

  material.onBeforeCompile = (shader) => {
    if (typeof originalOnBeforeCompile === 'function') {
      originalOnBeforeCompile(shader);
    }
    Object.assign(shader.uniforms, chunk.uniforms);
    targetUniforms = shader.uniforms;

    // Inject Vertex declarations and chunk
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>\n${chunk.vertexDeclarations}`
    );
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      chunk.vertexChunk
    );

    // Inject Fragment declarations and chunk
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>\n${chunk.fragmentDeclarations}`
    );
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#include <dithering_fragment>\n${chunk.fragmentChunk}`
    );
  };

  material.needsUpdate = true;

  return {
    uniforms: chunk.uniforms,
    update: (time, resX = 1920, resY = 1080) => {
      if (targetUniforms) {
        targetUniforms.uTime.value = time;
        if (targetUniforms.uResolution) {
          targetUniforms.uResolution.value.set(resX, resY);
        }
      }
    },
    setPreset: (presetKey) => {
      const p = ILLUSTRATED_CEL_PRESETS[presetKey];
      if (!p || !targetUniforms) return;
      targetUniforms.uLevels.value = p.levels;
      targetUniforms.uEdgeThreshold.value = p.edgeThreshold;
      targetUniforms.uEdgeWidth.value = p.edgeWidth;
      targetUniforms.uEdgeSoftness.value = p.edgeSoftness;
      targetUniforms.uInkColor.value.set(p.inkColor);
      targetUniforms.uPaperColor.value.set(p.paperColor);
      targetUniforms.uPaperGrain.value = p.paperGrain;
      targetUniforms.uHatchEnabled.value = p.hatchEnabled ? 1.0 : 0.0;
      targetUniforms.uHatchDensity.value = p.hatchDensity;
      if (p.hatchAngle !== undefined) targetUniforms.uHatchAngle.value = p.hatchAngle * Math.PI / 180.0;
      targetUniforms.uHalftoneEnabled.value = p.halftoneEnabled ? 1.0 : 0.0;
      if (p.halftoneDotSize !== undefined) targetUniforms.uHalftoneDotSize.value = p.halftoneDotSize;
      targetUniforms.uSaturationBoost.value = p.saturationBoost;
      targetUniforms.uContrast.value = p.contrast;
      targetUniforms.uBilateralStrength.value = p.bilateralStrength;
      targetUniforms.uBoilFps.value = p.boilFps;
    }
  };
}

// ============================================================================
// 4. STANDALONE THREE.JS POSTPROCESSING / FULL-SCREEN SHADER MATERIAL
// ============================================================================

export function createIllustratedCelMaterial(videoTexture, options = {}) {
  const chunk = createIllustratedCelShaderChunk(options);
  const uniforms = {
    ...chunk.uniforms,
    map: { value: videoTexture || null }
  };

  const vertexShader = `
    varying vec2 vScreenUv;
    void main() {
      vScreenUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `;

  const fragmentShader = `
    uniform sampler2D map;
    ${chunk.fragmentDeclarations}

    void main() {
      vec4 baseColor = texture2D(map, vScreenUv);
      gl_FragColor = baseColor;
      ${chunk.fragmentChunk}
    }
  `;

  const mat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false
  });

  return {
    material: mat,
    uniforms,
    update: (time, resX = 1920, resY = 1080) => {
      uniforms.uTime.value = time;
      uniforms.uResolution.value.set(resX, resY);
    }
  };
}

// ============================================================================
// 5. 2D CANVAS OFFLINE / FALLBACK CPU CEL PROCESSOR
// ============================================================================

/**
 * Fast CPU fallback for 2D Canvas ImageData processing
 * Useful for static image extraction, snapshot testing, or non-WebGL environments.
 */
export function processCanvasCel(ctx, width, height, options = {}) {
  const imgData = ctx.getImageData(0, 0, width, height);
  const src = imgData.data;
  const output = ctx.createImageData(width, height);
  const dst = output.data;

  const levels = options.levels || 4;
  const threshold = (options.edgeThreshold || 0.16) * 255;
  const contrast = options.contrast || 1.25;

  // Pre-calculate luminance buffer
  const lumaBuf = new Float32Array(width * height);
  for (let i = 0; i < src.length; i += 4) {
    const l = 0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2];
    lumaBuf[i / 4] = l;
  }

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const pIdx = idx * 4;

      // Sobel 3x3 horizontal & vertical
      const gx = (-1 * lumaBuf[idx - width - 1] + 1 * lumaBuf[idx - width + 1]) +
                 (-2 * lumaBuf[idx - 1]         + 2 * lumaBuf[idx + 1]) +
                 (-1 * lumaBuf[idx + width - 1] + 1 * lumaBuf[idx + width + 1]);

      const gy = (-1 * lumaBuf[idx - width - 1] - 2 * lumaBuf[idx - width] - 1 * lumaBuf[idx - width + 1]) +
                 ( 1 * lumaBuf[idx + width - 1] + 2 * lumaBuf[idx + width] + 1 * lumaBuf[idx + width + 1]);

      const edgeMag = Math.sqrt(gx * gx + gy * gy);

      if (edgeMag > threshold) {
        // Ink edge
        dst[pIdx] = 26;
        dst[pIdx + 1] = 24;
        dst[pIdx + 2] = 32;
        dst[pIdx + 3] = 255;
      } else {
        // Quantize cel
        let r = src[pIdx] / 255;
        let g = src[pIdx + 1] / 255;
        let b = src[pIdx + 2] / 255;

        // Contrast
        r = Math.min(1, Math.max(0, (r - 0.5) * contrast + 0.5));
        g = Math.min(1, Math.max(0, (g - 0.5) * contrast + 0.5));
        b = Math.min(1, Math.max(0, (b - 0.5) * contrast + 0.5));

        // Quantize
        r = Math.floor(r * levels) / levels;
        g = Math.floor(g * levels) / levels;
        b = Math.floor(b * levels) / levels;

        dst[pIdx] = Math.round(r * 255);
        dst[pIdx + 1] = Math.round(g * 255);
        dst[pIdx + 2] = Math.round(b * 255);
        dst[pIdx + 3] = 255;
      }
    }
  }

  ctx.putImageData(output, 0, 0);
}
