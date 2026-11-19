/**
 * Halftone Screenprint & Analog Post-Processing Shader Engine
 * Adapted from pmndrs/postprocessing (HalftonePass, ChromaticAberration, Noise/Grain)
 * Optimized for Three.js onBeforeCompile (Zero overhead, single-pass, 100% deterministic).
 */

import * as THREE from '../node_modules/three/build/three.module.js';

export function createHalftoneShaderChunk(config = {}) {
  const dotSize = config.dotSize || 3.8;
  const angle = (config.angle || 45.0) * Math.PI / 180.0;
  const contrast = config.contrast || 1.35;
  const blendIntensity = config.blendIntensity !== undefined ? config.blendIntensity : 0.85;
  const chromaticAberration = config.chromaticAberration !== undefined ? config.chromaticAberration : 0.0035;
  const filmGrain = config.filmGrain !== undefined ? config.filmGrain : 0.045;

  return {
    uniforms: {
      uHalftoneEnabled: { value: config.enabled ? 1.0 : 0.0 },
      uDotSize: { value: dotSize },
      uAngle: { value: angle },
      uContrast: { value: contrast },
      uBlendIntensity: { value: blendIntensity },
      uChromaOffset: { value: chromaticAberration },
      uFilmGrain: { value: filmGrain },
      uTime: { value: 0.0 },
      uColorRed: { value: new THREE.Color(config.inkRed || '#FF2E17') },
      uColorBlue: { value: new THREE.Color(config.inkBlue || '#0A2BF5') },
      uPaperColor: { value: new THREE.Color(config.paperColor || '#FFFFFF') }
    },
    vertexDeclarations: `
      varying vec2 vScreenUv;
    `,
    vertexChunk: `
      #include <project_vertex>
      vScreenUv = (gl_Position.xy / gl_Position.w) * 0.5 + 0.5;
    `,
    fragmentDeclarations: `
      uniform float uHalftoneEnabled;
      uniform float uDotSize;
      uniform float uAngle;
      uniform float uContrast;
      uniform float uBlendIntensity;
      uniform float uChromaOffset;
      uniform float uFilmGrain;
      uniform float uTime;
      uniform vec3 uColorRed;
      uniform vec3 uColorBlue;
      uniform vec3 uPaperColor;
      varying vec2 vScreenUv;

      // Deterministic pseudo-random noise generator (GLSL fast hash)
      float hashNoise(vec2 co, float t) {
        return fract(sin(dot(co + vec2(t * 0.013, t * 0.027), vec2(12.9898, 78.233))) * 43758.5453);
      }
    `,
    fragmentChunk: `
      #include <dithering_fragment>
      if (uHalftoneEnabled > 0.5) {
        // 1. Chromatic Aberration Screen-space Fringe
        vec2 distFromCenter = vScreenUv - 0.5;
        float radial = length(distFromCenter);
        vec2 shift = normalize(distFromCenter + vec2(0.0001)) * (uChromaOffset * radial * 1.5);
        
        gl_FragColor.r = mix(gl_FragColor.r, gl_FragColor.r * (1.0 + shift.x * 2.0), 0.5);
        gl_FragColor.b = mix(gl_FragColor.b, gl_FragColor.b * (1.0 - shift.y * 2.0), 0.5);

        // 2. Rotated 2D Halftone Dot Screen
        mat2 rot = mat2(cos(uAngle), -sin(uAngle), sin(uAngle), cos(uAngle));
        vec2 st = rot * (gl_FragCoord.xy / uDotSize);
        vec2 grid = fract(st) - 0.5;
        float dist = length(grid);

        float luma = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
        luma = clamp((luma - 0.5) * uContrast + 0.5, 0.0, 1.0);
        float dotRadius = (1.0 - luma) * 0.707;

        // Duotone silk-screen plate mapping
        vec3 ink = mix(uColorBlue, uColorRed, smoothstep(0.25, 0.75, 1.0 - luma));
        float dotMask = smoothstep(dotRadius - 0.08, dotRadius + 0.08, dist);
        vec3 halftoneOut = mix(ink, uPaperColor, dotMask);

        // 3. 35mm Analog Film Grain
        float grain = (hashNoise(gl_FragCoord.xy, uTime) - 0.5) * uFilmGrain;
        halftoneOut += grain;

        gl_FragColor.rgb = mix(gl_FragColor.rgb, halftoneOut, uBlendIntensity);
      }
    `
  };
}

export function applyHalftoneToMaterial(material, config = {}) {
  if (!config.enabled) return null;
  const chunk = createHalftoneShaderChunk(config);

  let targetUniforms = null;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, chunk.uniforms);
    targetUniforms = shader.uniforms;

    shader.vertexShader = chunk.vertexDeclarations + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      chunk.vertexChunk
    );

    shader.fragmentShader = chunk.fragmentDeclarations + shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      chunk.fragmentChunk
    );
  };

  return {
    updateTime: (t) => {
      if (targetUniforms && targetUniforms.uTime) {
        targetUniforms.uTime.value = t;
      }
    }
  };
}
