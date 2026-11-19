/**
 * High-Impact GLSL Transitions Engine (Editorial & Brutalist Taste)
 * Curated from curated_sources/gl-transitions for high-velocity editorial cuts,
 * analog wave distortions, focal camera punches, and brutalist chromatic separations.
 * 
 * Clean ES Module exporting:
 * - Pure GLSL fragment code for each curated transition
 * - GL_TRANSITIONS dictionary with uniforms metadata & mathematical descriptions
 * - Three.js ShaderMaterial factory: createGLTransitionMaterial()
 * - Pure progress evaluator helper: renderGLTransition()
 */

import * as THREE from '../node_modules/three/build/three.module.js';

// ============================================================================
// 1. RAW GLSL TRANSITION FRAGMENT CHUNKS
// ============================================================================

/**
 * 1. DIRECTIONAL WARP (pschroen / MIT)
 * Diagonal speed warp with smeared edge scaling around center
 */
export const DIRECTIONAL_WARP_GLSL = `
uniform float smoothness; // = 0.1
uniform vec2 direction;   // = vec2(-1.0, 1.0)

const vec2 warpCenter = vec2(0.5, 0.5);

vec4 transition(vec2 uv) {
  vec2 v = normalize(direction);
  v /= abs(v.x) + abs(v.y);
  float d = v.x * warpCenter.x + v.y * warpCenter.y;
  float m = 1.0 - smoothstep(-smoothness, 0.0, v.x * uv.x + v.y * uv.y - (d - 0.5 + progress * (1.0 + smoothness)));
  return mix(
    getFromColor((uv - 0.5) * (1.0 - m) + 0.5),
    getToColor((uv - 0.5) * m + 0.5),
    m
  );
}
`;

/**
 * 2. CROSS ZOOM (rectalogic & evanw / MIT)
 * Aggressive camera zoom punch with exponential dissolve and sinusoidal radial motion blur
 */
export const CROSS_ZOOM_GLSL = `
uniform float strength; // = 0.4
const float CROSS_ZOOM_PI = 3.141592653589793;

float czLinearEase(in float begin, in float change, in float duration, in float time) {
  return change * time / duration + begin;
}

float czExponentialEaseInOut(in float begin, in float change, in float duration, in float time) {
  if (time == 0.0) return begin;
  if (time == duration) return begin + change;
  time = time / (duration / 2.0);
  if (time < 1.0) return change / 2.0 * pow(2.0, 10.0 * (time - 1.0)) + begin;
  return change / 2.0 * (-pow(2.0, -10.0 * (time - 1.0)) + 2.0) + begin;
}

float czSinusoidalEaseInOut(in float begin, in float change, in float duration, in float time) {
  return -change / 2.0 * (cos(CROSS_ZOOM_PI * time / duration) - 1.0) + begin;
}

float czRand(vec2 co) {
  return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
}

vec4 transition(vec2 uv) {
  vec2 texCoord = uv.xy;
  vec2 center = vec2(czLinearEase(0.25, 0.5, 1.0, progress), 0.5);
  float dissolve = czExponentialEaseInOut(0.0, 1.0, 1.0, progress);
  float str = czSinusoidalEaseInOut(0.0, strength, 0.5, progress);

  vec4 color = vec4(0.0);
  float total = 0.0;
  vec2 toCenter = center - texCoord;
  float offset = czRand(uv);

  for (float t = 0.0; t <= 30.0; t++) {
    float percent = (t + offset) / 30.0;
    float weight = 4.0 * (percent - percent * percent);
    vec2 sampleUv = texCoord + toCenter * percent * str;
    color += mix(getFromColor(sampleUv), getToColor(sampleUv), dissolve) * weight;
    total += weight;
  }
  return color / total;
}
`;

/**
 * 3. ZOOM IN CIRCLES (dycm8009 / MIT)
 * Concentric shockwave rings zooming at differential velocities before focal punch snap
 */
export const ZOOM_IN_CIRCLES_GLSL = `
vec2 zicZoom(vec2 uv, float amount) {
  return 0.5 + ((uv - 0.5) * amount);
}

vec4 transition(vec2 uv) {
  vec2 ratio2 = vec2(1.0, 1.0 / max(ratio, 0.001));
  vec2 r = 2.0 * ((vec2(uv.xy) - 0.5) * ratio2);
  float pro = progress / 0.8;
  float z = pro * 0.2;
  float t = 0.0;
  if (pro > 1.0) {
    z = 0.2 + (pro - 1.0) * 5.0;
    t = clamp((progress - 0.8) / 0.07, 0.0, 1.0);
  }
  if (length(r) < 0.5 + z) {
  } else if (length(r) < 0.8 + z * 1.5) {
    uv = zicZoom(uv, 1.0 - 0.15 * pro);
    t = t * 0.5;
  } else if (length(r) < 1.2 + z * 2.5) {
    uv = zicZoom(uv, 1.0 - 0.20 * pro);
    t = t * 0.2;
  } else {
    uv = zicZoom(uv, 1.0 - 0.25 * pro);
  }
  return mix(getFromColor(uv), getToColor(uv), t);
}
`;

/**
 * 4. COLOR PHASE (gre / MIT)
 * Staggered temporal channel separation wipe (Red -> Green -> Blue)
 */
export const COLOR_PHASE_GLSL = `
uniform vec4 fromStep; // = vec4(0.0, 0.2, 0.4, 0.0)
uniform vec4 toStep;   // = vec4(0.6, 0.8, 1.0, 1.0)

vec4 transition(vec2 uv) {
  vec4 a = getFromColor(uv);
  vec4 b = getToColor(uv);
  return mix(a, b, smoothstep(fromStep, toStep, vec4(progress)));
}
`;

/**
 * 5. CHROMATIC ABERRATION WIPE (Editorial Brutalist Spec)
 * Simultaneous spatial RGB prism dispersion and temporal phase wipe
 */
export const CHROMATIC_GLSL = `
uniform float chromaSpread;    // = 0.035
uniform vec2 chromaDirection;  // = vec2(1.0, 0.0)

vec4 transition(vec2 uv) {
  vec2 dir = normalize(chromaDirection);
  float p = progress;
  float split = sin(p * 3.141592653589793) * chromaSpread;

  vec2 uvR = uv - dir * split;
  vec2 uvG = uv;
  vec2 uvB = uv + dir * split;

  float pR = clamp((p - 0.00) / 0.82, 0.0, 1.0);
  float pG = clamp((p - 0.09) / 0.82, 0.0, 1.0);
  float pB = clamp((p - 0.18) / 0.82, 0.0, 1.0);

  float r = mix(getFromColor(uvR).r, getToColor(uvR).r, smoothstep(0.0, 1.0, pR));
  float g = mix(getFromColor(uvG).g, getToColor(uvG).g, smoothstep(0.0, 1.0, pG));
  float b = mix(getFromColor(uvB).b, getToColor(uvB).b, smoothstep(0.0, 1.0, pB));
  float a = mix(getFromColor(uv).a, getToColor(uv).a, p);

  return vec4(r, g, b, a);
}
`;

/**
 * 6. RIPPLE (gre / MIT)
 * Analog sinusoidal water shockwave propagating outward from center
 */
export const RIPPLE_GLSL = `
uniform float amplitude; // = 100.0
uniform float speed;     // = 50.0

vec4 transition(vec2 uv) {
  vec2 dir = uv - vec2(0.5);
  float dist = length(dir);
  vec2 offset = dir * (sin(progress * dist * amplitude - progress * speed) + 0.5) / 30.0 * progress;
  return mix(
    getFromColor(uv + offset),
    getToColor(uv),
    smoothstep(0.2, 1.0, progress)
  );
}
`;

/**
 * 7. DISPLACEMENT (Editorial Brutalist Spec)
 * Multi-frequency harmonic analog wave deformation with peak mid-transition warp
 */
export const DISPLACEMENT_GLSL = `
uniform float dispStrength;  // = 0.12
uniform float dispFrequency; // = 18.0
uniform float dispSpeed;     // = 10.0

vec4 transition(vec2 uv) {
  float warpFactor = sin(progress * 3.141592653589793);
  vec2 wave = vec2(
    sin(uv.y * dispFrequency + progress * dispSpeed) * cos(uv.x * (dispFrequency * 0.5)),
    cos(uv.x * dispFrequency + progress * dispSpeed) * sin(uv.y * (dispFrequency * 0.5))
  ) * (dispStrength * warpFactor);

  vec2 uvFrom = uv + wave * (1.0 - progress);
  vec2 uvTo = uv - wave * progress;
  return mix(getFromColor(uvFrom), getToColor(uvTo), progress);
}
`;

/**
 * 8. DIRECTIONAL WIPE (gre / MIT)
 * High-velocity camera shutter swipe with variable edge softness
 */
export const DIRECTIONAL_WIPE_GLSL = `
uniform vec2 wipeDirection;   // = vec2(1.0, -1.0)
uniform float wipeSmoothness; // = 0.4
const vec2 wipeCenter = vec2(0.5, 0.5);

vec4 transition(vec2 uv) {
  vec2 v = normalize(wipeDirection);
  v /= abs(v.x) + abs(v.y);
  float d = v.x * wipeCenter.x + v.y * wipeCenter.y;
  float m = (1.0 - step(progress, 0.0)) * 
            (1.0 - smoothstep(-wipeSmoothness, 0.0, v.x * uv.x + v.y * uv.y - (d - 0.5 + progress * (1.0 + wipeSmoothness))));
  return mix(getFromColor(uv), getToColor(uv), m);
}
`;

/**
 * 9. LINEAR BLUR (Editorial Brutalist Spec)
 * High-velocity camera shutter linear directional motion blur swipe
 */
export const LINEAR_BLUR_GLSL = `
uniform float blurIntensity; // = 0.08
uniform vec2 blurDirection;  // = vec2(1.0, 0.0)

vec4 transition(vec2 uv) {
  vec2 dir = normalize(blurDirection);
  float amount = sin(progress * 3.141592653589793) * blurIntensity;
  vec4 colorFrom = vec4(0.0);
  vec4 colorTo = vec4(0.0);
  float totalWeight = 0.0;

  for (int i = -8; i <= 8; i++) {
    float stepFrac = float(i) / 8.0;
    vec2 offset = dir * (stepFrac * amount);
    float weight = 1.0 - abs(stepFrac) * 0.75;
    colorFrom += getFromColor(uv + offset) * weight;
    colorTo += getToColor(uv - offset) * weight;
    totalWeight += weight;
  }

  return mix(colorFrom / totalWeight, colorTo / totalWeight, progress);
}
`;

// ============================================================================
// 2. REGISTRY OF TRANSITIONS WITH UNIFORM METADATA
// ============================================================================

export const GL_TRANSITIONS = {
  directionalWarp: {
    name: 'directionalWarp',
    aliases: ['directionalwarp', 'DirectionalWarp', 'warp'],
    author: 'pschroen',
    glsl: DIRECTIONAL_WARP_GLSL,
    description: 'Diagonal speed warp with smeared edge scaling around center',
    defaultParams: {
      smoothness: 0.1,
      direction: [-1.0, 1.0]
    }
  },
  crossZoom: {
    name: 'crossZoom',
    aliases: ['crosszoom', 'CrossZoom', 'zoom'],
    author: 'rectalogic & evanw',
    glsl: CROSS_ZOOM_GLSL,
    description: 'Focal camera zoom punch with exponential dissolve and sinusoidal radial blur',
    defaultParams: {
      strength: 0.4
    }
  },
  zoomInCircles: {
    name: 'zoomInCircles',
    aliases: ['zoomincircles', 'ZoomInCircles'],
    author: 'dycm8009',
    glsl: ZOOM_IN_CIRCLES_GLSL,
    description: 'Concentric shockwave rings zooming at differential velocities before snap',
    defaultParams: {}
  },
  colorPhase: {
    name: 'colorPhase',
    aliases: ['colorphase', 'ColorPhase'],
    author: 'gre',
    glsl: COLOR_PHASE_GLSL,
    description: 'Staggered temporal channel separation wipe (Red -> Green -> Blue)',
    defaultParams: {
      fromStep: [0.0, 0.2, 0.4, 0.0],
      toStep: [0.6, 0.8, 1.0, 1.0]
    }
  },
  chromatic: {
    name: 'chromatic',
    aliases: ['chromaticAberration', 'chromaticwipe', 'Chromatic'],
    author: 'Creative Engineering Studio',
    glsl: CHROMATIC_GLSL,
    description: 'Brutalist chromatic aberration & prism separation wipe with spatial/temporal split',
    defaultParams: {
      chromaSpread: 0.035,
      chromaDirection: [1.0, 0.0]
    }
  },
  ripple: {
    name: 'ripple',
    aliases: ['Ripple', 'wave'],
    author: 'gre',
    glsl: RIPPLE_GLSL,
    description: 'Analog sinusoidal water shockwave propagating outward from center',
    defaultParams: {
      amplitude: 100.0,
      speed: 50.0
    }
  },
  displacement: {
    name: 'displacement',
    aliases: ['Displacement', 'analogDistortion'],
    author: 'Creative Engineering Studio',
    glsl: DISPLACEMENT_GLSL,
    description: 'Multi-frequency harmonic analog wave deformation with peak mid-transition warp',
    defaultParams: {
      dispStrength: 0.12,
      dispFrequency: 18.0,
      dispSpeed: 10.0
    }
  },
  directionalWipe: {
    name: 'directionalWipe',
    aliases: ['directionalwipe', 'DirectionalWipe', 'wipe'],
    author: 'gre',
    glsl: DIRECTIONAL_WIPE_GLSL,
    description: 'High-velocity camera shutter swipe with variable edge softness',
    defaultParams: {
      wipeDirection: [1.0, -1.0],
      wipeSmoothness: 0.4
    }
  },
  linearBlur: {
    name: 'linearBlur',
    aliases: ['linearblur', 'LinearBlur', 'shutterBlur'],
    author: 'Creative Engineering Studio',
    glsl: LINEAR_BLUR_GLSL,
    description: 'High-velocity camera shutter linear directional motion blur swipe',
    defaultParams: {
      blurIntensity: 0.08,
      blurDirection: [1.0, 0.0]
    }
  }
};

/**
 * Resolves a transition definition by name (case-insensitive with alias resolution).
 */
export function resolveTransition(name = 'directionalWarp') {
  if (!name) return GL_TRANSITIONS.directionalWarp;
  if (GL_TRANSITIONS[name]) return GL_TRANSITIONS[name];

  const lower = String(name).toLowerCase().replace(/[-_\s]/g, '');
  for (const key of Object.keys(GL_TRANSITIONS)) {
    const item = GL_TRANSITIONS[key];
    if (key.toLowerCase() === lower) return item;
    if (item.aliases && item.aliases.some(a => a.toLowerCase().replace(/[-_\s]/g, '') === lower)) {
      return item;
    }
  }
  return GL_TRANSITIONS.directionalWarp;
}

// ============================================================================
// 3. FULL SHADER STRING GENERATOR
// ============================================================================

export function getTransitionFragmentShader(transitionName = 'directionalWarp') {
  const trans = resolveTransition(transitionName);
  return `
#ifdef GL_ES
precision highp float;
#endif

varying vec2 _uv;
varying vec2 vUv;

uniform sampler2D from;
uniform sampler2D to;
uniform float progress;
uniform float ratio;

vec4 getFromColor(vec2 uv) {
  return texture2D(from, clamp(uv, 0.0, 1.0));
}

vec4 getToColor(vec2 uv) {
  return texture2D(to, clamp(uv, 0.0, 1.0));
}

${trans.glsl}

void main() {
  vec2 uvCoord = _uv;
  #ifdef USE_VUV
  uvCoord = vUv;
  #endif
  gl_FragColor = transition(uvCoord);
}
`;
}

export const TRANSITION_VERTEX_SHADER = `
varying vec2 _uv;
varying vec2 vUv;

void main() {
  _uv = uv;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const SCREEN_QUAD_VERTEX_SHADER = `
attribute vec2 position;
varying vec2 _uv;
varying vec2 vUv;

void main() {
  _uv = position * 0.5 + 0.5;
  vUv = _uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// ============================================================================
// 4. THREE.JS SHADER MATERIAL FACTORY
// ============================================================================

/**
 * Creates a Three.js ShaderMaterial pre-configured for the selected transition.
 */
export function createGLTransitionMaterial(transitionName = 'directionalWarp', options = {}) {
  const trans = resolveTransition(transitionName);

  const uniforms = {
    from: { value: options.from || null },
    to: { value: options.to || null },
    progress: { value: options.progress !== undefined ? options.progress : 0.0 },
    ratio: { value: options.ratio || (1920.0 / 1080.0) }
  };

  // Populate default uniforms
  for (const [key, defVal] of Object.entries(trans.defaultParams)) {
    if (Array.isArray(defVal)) {
      if (defVal.length === 2) uniforms[key] = { value: new THREE.Vector2(defVal[0], defVal[1]) };
      else if (defVal.length === 3) uniforms[key] = { value: new THREE.Vector3(defVal[0], defVal[1], defVal[2]) };
      else if (defVal.length === 4) uniforms[key] = { value: new THREE.Vector4(defVal[0], defVal[1], defVal[2], defVal[3]) };
    } else {
      uniforms[key] = { value: defVal };
    }
  }

  // Override with user options if provided
  if (options.params) {
    for (const [key, val] of Object.entries(options.params)) {
      if (uniforms[key]) {
        if (typeof uniforms[key].value?.set === 'function' && Array.isArray(val)) {
          uniforms[key].value.set(...val);
        } else {
          uniforms[key].value = val;
        }
      }
    }
  }

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: TRANSITION_VERTEX_SHADER,
    fragmentShader: getTransitionFragmentShader(trans.name),
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
}

// ============================================================================
// 5. LIGHTWEIGHT PURE PROGRESS EVALUATOR HELPER
// ============================================================================

// Internal WebGL pipeline cache to eliminate GC allocations per frame
const webglPipelineCache = new WeakMap();

function getOrCreateWebGLPipeline(gl, transitionName) {
  let cache = webglPipelineCache.get(gl);
  if (!cache) {
    cache = { programs: {}, quadBuffer: null };
    webglPipelineCache.set(gl, cache);
  }

  if (!cache.quadBuffer) {
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1
    ]), gl.STATIC_DRAW);
    cache.quadBuffer = quad;
  }

  const trans = resolveTransition(transitionName);
  if (!cache.programs[trans.name]) {
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, SCREEN_QUAD_VERTEX_SHADER);
    gl.compileShader(vs);

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, getTransitionFragmentShader(trans.name));
    gl.compileShader(fs);

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    cache.programs[trans.name] = {
      program,
      locPosition: gl.getAttribLocation(program, 'position'),
      locFrom: gl.getUniformLocation(program, 'from'),
      locTo: gl.getUniformLocation(program, 'to'),
      locProgress: gl.getUniformLocation(program, 'progress'),
      locRatio: gl.getUniformLocation(program, 'ratio')
    };
  }

  return {
    pipeline: cache.programs[trans.name],
    quadBuffer: cache.quadBuffer
  };
}

/**
 * Lightweight helper function evaluating GL Transitions purely as a function of progress (0.0 to 1.0).
 * 
 * Supports:
 * - Three.js ShaderMaterial or Material with .uniforms
 * - HTMLCanvasElement or WebGLRenderingContext
 * - Headless / Node SSR testing
 * 
 * @param {HTMLCanvasElement|WebGLRenderingContext|THREE.ShaderMaterial|object} canvasOrShader
 * @param {any} fromTexture - Source texture (Three.js Texture, WebGLTexture, Canvas, Image)
 * @param {any} toTexture - Target texture
 * @param {number} progress - Transition progress [0.0 to 1.0]
 * @param {string} transitionName - Transition key (e.g. 'directionalWarp', 'crossZoom', 'chromatic')
 * @param {object} options - Optional uniform overrides (ratio, params, etc.)
 */
export function renderGLTransition(canvasOrShader, fromTexture, toTexture, progress, transitionName = 'directionalWarp', options = {}) {
  // Pure evaluation guarantee: strictly clamp progress to [0.0, 1.0]
  const p = Math.max(0.0, Math.min(1.0, typeof progress === 'number' ? progress : 0.0));
  const trans = resolveTransition(transitionName);

  // Case 1: Three.js Material or Uniforms Container
  if (canvasOrShader && canvasOrShader.uniforms) {
    const u = canvasOrShader.uniforms;
    if (u.progress) u.progress.value = p;
    if (fromTexture && u.from) u.from.value = fromTexture;
    if (toTexture && u.to) u.to.value = toTexture;
    if (options.ratio && u.ratio) u.ratio.value = options.ratio;

    if (options.params) {
      for (const [k, v] of Object.entries(options.params)) {
        if (u[k]) {
          if (typeof u[k].value?.set === 'function' && Array.isArray(v)) {
            u[k].value.set(...v);
          } else {
            u[k].value = v;
          }
        }
      }
    }
    return { type: 'three-material', progress: p, transition: trans.name };
  }

  // Case 2: Browser WebGL Canvas / Context
  const isCanvas = typeof HTMLCanvasElement !== 'undefined' && canvasOrShader instanceof HTMLCanvasElement;
  const isWebGLContext = typeof WebGLRenderingContext !== 'undefined' && (canvasOrShader instanceof WebGLRenderingContext || (typeof WebGL2RenderingContext !== 'undefined' && canvasOrShader instanceof WebGL2RenderingContext));

  if (isCanvas || isWebGLContext) {
    const gl = isCanvas ? (canvasOrShader.getContext('webgl2') || canvasOrShader.getContext('webgl')) : canvasOrShader;
    if (!gl) return { type: 'webgl-unavailable', progress: p, transition: trans.name };

    const { pipeline, quadBuffer } = getOrCreateWebGLPipeline(gl, trans.name);
    gl.useProgram(pipeline.program);

    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.enableVertexAttribArray(pipeline.locPosition);
    gl.vertexAttribPointer(pipeline.locPosition, 2, gl.FLOAT, false, 0, 0);

    const ratio = options.ratio || (gl.canvas ? (gl.canvas.width / (gl.canvas.height || 1)) : (1920 / 1080));
    gl.uniform1f(pipeline.locProgress, p);
    gl.uniform1f(pipeline.locRatio, ratio);
    gl.uniform1i(pipeline.locFrom, 0);
    gl.uniform1i(pipeline.locTo, 1);

    if (gl.canvas) {
      gl.viewport(0, 0, gl.drawingBufferWidth || gl.canvas.width, gl.drawingBufferHeight || gl.canvas.height);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    return { type: 'webgl-draw', progress: p, transition: trans.name };
  }

  // Case 3: Node / Headless / Test Evaluation
  return {
    type: 'evaluated',
    progress: p,
    transition: trans.name,
    author: trans.author,
    description: trans.description
  };
}
