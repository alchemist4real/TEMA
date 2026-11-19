// ========================================================
// SCENE 1, 2 & 3 CONTROLLER (1080P 60FPS)
// With Editorial Symmetrical Layout & 3D Exploded Photo Globe
// ========================================================
import * as THREE from './node_modules/three/build/three.module.js';
import { CONFIG } from './config.js';
import * as EFFECTS from './effects/index.js';

const TOTAL_SCENE_DURATION = 58.50;

// Color Palette Utilities
const COLOR_BLUE  = { r: 10, g: 43, b: 245 };   // #0A2BF5
const COLOR_RED   = { r: 255, g: 46, b: 23 };   // #FF2E17
const COLOR_WHITE = { r: 255, g: 255, b: 255 }; // #FFFFFF

function lerpColor(c1, c2, factor) {
  const f = Math.max(0, Math.min(1, factor));
  const r = Math.round(c1.r + (c2.r - c1.r) * f);
  const g = Math.round(c1.g + (c2.g - c1.g) * f);
  const b = Math.round(c1.b + (c2.b - c1.b) * f);
  return `rgb(${r}, ${g}, ${b})`;
}

// DOM Elements & Aspect Ratio Setup
const elStage = document.getElementById('stage');
const isVertical = (CONFIG.aspectRatio === '9:16') || (new URLSearchParams(window.location.search).get('aspect') === '9:16');
if (elStage) {
  if (isVertical) {
    elStage.classList.remove('aspect-16-9');
    elStage.classList.add('aspect-9-16');
  } else {
    elStage.classList.remove('aspect-9-16');
    elStage.classList.add('aspect-16-9');
  }
}
const STAGE_WIDTH = isVertical ? 1080 : 1920;
const STAGE_HEIGHT = isVertical ? 1920 : 1080;

const elScene1 = document.getElementById('scene-1');
const elScene2 = document.getElementById('scene-2');
const elScene3 = document.getElementById('scene-3');

// Scene Elements
const elGlobeBgBeat = document.getElementById('globe-bg-beat');
const elGlobeBgBeatImg = document.getElementById('globe-bg-beat-img');

// Scene 1 Elements
const elBlock1 = document.getElementById('block-1');
const elBlock2 = document.getElementById('block-2');
const elBlock3 = document.getElementById('block-3');
const elKineticBox = document.getElementById('kinetic-box');
const elKineticText = document.getElementById('kinetic-text');

const b1_l1 = document.getElementById('b1-l1');
const b1_l2 = document.getElementById('b1-l2');
const b1_l3 = document.getElementById('b1-l3');
const c1_1 = document.getElementById('c1-1');
const c1_2 = document.getElementById('c1-2');
const c1_3 = document.getElementById('c1-3');

const b2_l1 = document.getElementById('b2-l1');
const b2_l2 = document.getElementById('b2-l2');
const c2_1 = document.getElementById('c2-1');
const c2_2 = document.getElementById('c2-2');

const b3_l1 = document.getElementById('b3-l1');
const b3_l2 = document.getElementById('b3-l2');
const b3_l3 = document.getElementById('b3-l3');
const c3_1 = document.getElementById('c3-1');
const c3_2 = document.getElementById('c3-2');
const c3_3 = document.getElementById('c3-3');

// Scene 2 Elements
const elBlockIsThis = document.getElementById('block-is-this');
const s2_l1 = document.getElementById('s2-l1');
const s2_l2 = document.getElementById('s2-l2');
const c2_is = document.getElementById('c2-is');
const c2_this = document.getElementById('c2-this');

const elKineticThisBox = document.getElementById('kinetic-this-box');
const elKineticThisText = document.getElementById('kinetic-this-text');

const elCameraRig = document.getElementById('scene2-camera-rig');
const elWordThis = document.getElementById('scene2-word-this');
const elScene2HdCircle = document.getElementById('scene2-hd-circle');
const elFTagTL = document.getElementById('f-tag-tl');
const elFTagTR = document.getElementById('f-tag-tr');
const elFTagBL = document.getElementById('f-tag-bl');
const elFTagBR = document.getElementById('f-tag-br');

// Scene 3 Elements
const elS3Left = document.getElementById('s3-left-container');
const elS3Right = document.getElementById('s3-right-container');
const s3_text_is = document.getElementById('s3-text-is');
const s3_text_word = document.getElementById('s3-text-word');
const c3_is = document.getElementById('c3-is');
const c3_word = document.getElementById('c3-word');

// Scene 3C Carousel UI Elements
const elS3CarouselUI = document.getElementById('s3-carousel-ui');
const elS3PhotoTL = document.getElementById('s3-photo-tl');
const elS3CaptionTL = document.getElementById('s3-caption-tl');
const elS3PhotoTR = document.getElementById('s3-photo-tr');
const elS3CaptionTR = document.getElementById('s3-caption-tr');
const elS3KeywordBL = document.getElementById('s3-keyword-bl');
const elS3KeywordBR = document.getElementById('s3-keyword-br');

// 3D Globe Elements
const elGlobeWrapper = document.getElementById('globe-wrapper');
const elGlobeShadow = document.getElementById('globe-floor-shadow');
const elGlobeCanvas = document.getElementById('globe-canvas');

// Scene 4 (Moodboard) Elements
const elSceneMoodboard = document.getElementById('scene-moodboard');
const elMbScatteredCards = document.getElementById('mb-scattered-cards');

// Scene 5 (Pinterest) Elements
const elScenePinterest = document.getElementById('scene-pinterest');
const elPtTrack = document.getElementById('pinterest-masonry-track');
const elPtCol1 = document.getElementById('pt-col-1');
const elPtCol2 = document.getElementById('pt-col-2');
const elPtCol3 = document.getElementById('pt-col-3');
const elPtCol4 = document.getElementById('pt-col-4');
const elPtCol5 = document.getElementById('pt-col-5');
const elPtCol6 = document.getElementById('pt-col-6');
const elPtDimOverlay = document.getElementById('pt-dim-overlay');

// Scene 6 (Micro-Block Glitch Background + Serigraph Overprint Text) Elements
const elSceneOverprint = document.getElementById('scene-overprint');
const elOpBgPhoto = document.getElementById('op-bg-photo');
const elOverprintCanvas = document.getElementById('overprint-canvas');
const overprintCtx = elOverprintCanvas ? elOverprintCanvas.getContext('2d') : null;
const elOverprintHeroBox = document.getElementById('overprint-hero-box');
const elOpSubTitle = document.getElementById('op-sub-title');
const elOpPlateRed = document.getElementById('op-plate-red');
const elOpPlateBlue = document.getElementById('op-plate-blue');
const elOpCaption = document.getElementById('op-caption');
const elCurtainWrapper = null;

// Scene 7 (Kinetic THIS IS Overprint) Elements
const elSceneKineticFinale = document.getElementById('scene-kinetic-finale');
const elFinaleBox = document.getElementById('finale-kinetic-box');
const elFinalePrefixRed = document.getElementById('finale-prefix-red');
const elFinalePrefixBlue = document.getElementById('finale-prefix-blue');
const elFinaleNameRed = document.getElementById('finale-name-red');
const elFinaleNameBlue = document.getElementById('finale-name-blue');

// Scene 8 (Thanks) Elements
const elSceneThanks = document.getElementById('scene-thanks');

// Scene 9 (Credits & Glitch Outro) Elements
const elSceneCredits = document.getElementById('scene-credits');
const elCreditsName = document.getElementById('credits-name');
const elEffectsOverlay = document.getElementById('effects-overlay');
const elEffectsCanvas = document.getElementById('effects-canvas');
const effectsCtx = elEffectsCanvas ? elEffectsCanvas.getContext('2d') : null;
const elGlitchOverlay = document.getElementById('glitch-overlay');
const elGlitchCanvas = document.getElementById('glitch-canvas');
const glitchCtx = elGlitchCanvas ? elGlitchCanvas.getContext('2d') : null;

// ========================================================
// AUDIO-SYNC TIMESTAMPS (ELECTRONIC TRAP BEAT LOCK)
// ========================================================
export const ALL_IMAGE_PATHS = Array.from({ length: 36 }, (_, i) => `./image/demo_${String(i + 1).padStart(2, '0')}.jpg`);
const GLOBE_BG_IMAGES = ALL_IMAGE_PATHS.slice(0, 16);

const T_S2_START       = 10.77; // Snare Hit #01 (audio AUDIO 02.02s)
const T_S2_KINETIC     = 12.60; // Snare Hit #05 (audio AUDIO 03.85s)
const T_S2_ZOOM_DOT    = 14.86; // Snare Hit #08 (audio AUDIO 06.11s)
const T_S2_GLOBE_MORPH = 16.30; // Snare Hit #11 (audio AUDIO 07.55s)
const T_S3_EXPLODE     = 26.42; // Transient Peak #19 (audio AUDIO 17.67s)

// KINETIC WHAT BEATS (SCENE 1)
const KINETIC_WHAT_BEATS = [
  { start: 8.75, end: 8.87, text: "WHAT?", weight: 700, style: "normal", spacing: "4px", scale: 1.0, textColor: "#FF2E17", bgColor: "#0A2BF5" },
  { start: 8.87, end: 8.99, text: "what?", weight: 700, style: "italic", spacing: "2px", scale: 1.15, textColor: "#0A2BF5", bgColor: "#FFFFFF" },
  { start: 8.99, end: 9.11, text: "W H A T ?", weight: 400, style: "normal", spacing: "24px", scale: 0.95, textColor: "#FFFFFF", bgColor: "#FF2E17" },
  { start: 9.11, end: 9.23, text: "wHaT?", weight: 700, style: "italic", spacing: "6px", scale: 1.25, textColor: "#FF2E17", bgColor: "#FFFFFF" },
  { start: 9.23, end: 9.35, text: "WHAT?!", weight: 700, style: "normal", spacing: "-2px", scale: 1.35, textColor: "#0A2BF5", bgColor: "#FF2E17" },
  { start: 9.35, end: 9.47, text: "WHAT.", weight: 400, style: "normal", spacing: "10px", scale: 1.10, textColor: "#FFFFFF", bgColor: "#0A2BF5" },
  { start: 9.47, end: 9.59, text: "what?!", weight: 700, style: "italic", spacing: "4px", scale: 1.30, textColor: "#FF2E17", bgColor: "#0A2BF5" },
  { start: 9.59, end: T_S2_START, text: "WHAT?", weight: 700, style: "italic", spacing: "16px", scale: 1.55, textColor: "#0A2BF5", bgColor: "#FFFFFF" }
];

// KINETIC THIS BEATS (SCENE 2: UNGU - HIJAU)
const KINETIC_THIS_BEATS = [
  { start: 12.60, end: 12.72, text: "this?", weight: 700, style: "normal", spacing: "4px", scale: 1.0, textColor: "#FF2E17", bgColor: "#0A2BF5" },
  { start: 12.72, end: 12.84, text: "this?", weight: 700, style: "italic", spacing: "2px", scale: 1.15, textColor: "#0A2BF5", bgColor: "#FFFFFF" },
  { start: 12.84, end: 12.96, text: "t h i s ?", weight: 400, style: "normal", spacing: "20px", scale: 0.95, textColor: "#FFFFFF", bgColor: "#FF2E17" },
  { start: 12.96, end: 13.08, text: "this?", weight: 700, style: "italic", spacing: "6px", scale: 1.25, textColor: "#FF2E17", bgColor: "#FFFFFF" },
  { start: 13.08, end: 13.20, text: "this?!", weight: 700, style: "normal", spacing: "-2px", scale: 1.35, textColor: "#0A2BF5", bgColor: "#FF2E17" },
  { start: 13.20, end: 13.34, text: "this.", weight: 400, style: "normal", spacing: "10px", scale: 1.10, textColor: "#FFFFFF", bgColor: "#0A2BF5" },
  { start: 13.34, end: 13.46, text: "this!", weight: 700, style: "italic", spacing: "4px", scale: 1.30, textColor: "#FF2E17", bgColor: "#0A2BF5" },
  { start: 13.46, end: 13.60, text: "this", weight: 700, style: "normal", spacing: "-2px", scale: 1.0, textColor: "#0A2BF5", bgColor: "#FFFFFF" }
];

// ========================================================
// THREE.JS 3D PHOTO GLOBE & EXPLODED CARDS SETUP
// ========================================================
const FOV = 40;
const CAM_BASE_Z = (STAGE_HEIGHT / 2) / Math.tan((FOV / 2) * Math.PI / 180); // Exact 1:1 pixel match at Z=0 for current aspect ratio
let globeRenderer, globeScene, globeCamera, globeMesh, floorMirrorMesh;
let globeAmbient, globeDirLight, globeRimLight;
let globeMosaicTexture;
let isGlobeReady = false;

// Exploded Cards Group
let cardsGroup;
const cardData = [];

// ALL_IMAGE_PATHS defined at top dynamically


// ========================================================
// HALFTONE SCREENPRINT SHADER PASS (RISOGRAPH SILK-SCREEN DOTS)
// ========================================================
function applyHalftoneShader(mat) {
  const halftoneConfig = CONFIG.visuals?.halftone;
  if (!halftoneConfig || !halftoneConfig.enabled) return;

  const hexToVec3 = (hex) => {
    const c = new THREE.Color(hex);
    return new THREE.Vector3(c.r, c.g, c.b);
  };

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uHalftoneEnabled = { value: 1.0 };
    shader.uniforms.uDotSize = { value: halftoneConfig.dotSize || 3.8 };
    shader.uniforms.uAngle = { value: (halftoneConfig.angle || 45.0) * Math.PI / 180.0 };
    shader.uniforms.uContrast = { value: halftoneConfig.contrast || 1.35 };
    shader.uniforms.uBlendIntensity = { value: halftoneConfig.blendIntensity !== undefined ? halftoneConfig.blendIntensity : 0.85 };
    shader.uniforms.uColorRed = { value: hexToVec3(halftoneConfig.inkRed || '#FF2E17') };
    shader.uniforms.uColorBlue = { value: hexToVec3(halftoneConfig.inkBlue || '#0A2BF5') };
    shader.uniforms.uPaperColor = { value: hexToVec3(halftoneConfig.paperColor || '#FFFFFF') };

    shader.fragmentShader = `
      uniform float uHalftoneEnabled;
      uniform float uDotSize;
      uniform float uAngle;
      uniform float uContrast;
      uniform float uBlendIntensity;
      uniform vec3 uColorRed;
      uniform vec3 uColorBlue;
      uniform vec3 uPaperColor;
    ` + shader.fragmentShader;

    const targetChunk = '#include <dithering_fragment>';
    const customHalftoneChunk = `
      #include <dithering_fragment>
      if (uHalftoneEnabled > 0.5) {
        mat2 rot = mat2(cos(uAngle), -sin(uAngle), sin(uAngle), cos(uAngle));
        vec2 st = rot * (gl_FragCoord.xy / uDotSize);
        vec2 grid = fract(st) - 0.5;
        float dist = length(grid);

        float luma = dot(gl_FragColor.rgb, vec3(0.299, 0.587, 0.114));
        luma = clamp((luma - 0.5) * uContrast + 0.5, 0.0, 1.0);
        float dotRadius = (1.0 - luma) * 0.707;

        vec3 ink = mix(uColorBlue, uColorRed, smoothstep(0.25, 0.75, 1.0 - luma));
        float dotMask = smoothstep(dotRadius - 0.08, dotRadius + 0.08, dist);
        vec3 halftoneOut = mix(ink, uPaperColor, dotMask);

        gl_FragColor.rgb = mix(gl_FragColor.rgb, halftoneOut, uBlendIntensity);
      }
    `;

    shader.fragmentShader = shader.fragmentShader.replace(targetChunk, customHalftoneChunk);
  };
}

async function setup3DGlobe() {
  const loadedImages = [];
  const cardTextures = [];

  const loadPromises = ALL_IMAGE_PATHS.map((src, idx) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = src;
      img.onload = () => resolve({ img, src, idx });
      img.onerror = () => {
        console.warn('Failed to load image:', src);
        resolve({ img: null, src, idx });
      };
    });
  });

  const results = await Promise.all(loadPromises);
  results.forEach(res => {
    if (res && res.img) {
      loadedImages.push(res.img);
      const tex = new THREE.Texture(res.img);
      tex.needsUpdate = true;
      tex.colorSpace = THREE.SRGBColorSpace;
      cardTextures.push(tex);
    }
  });

  // 1. Build Equirectangular Mosaic Texture Canvas (2048 x 1024)
  const mosaicCanvas = document.createElement('canvas');
  mosaicCanvas.width = 2048;
  mosaicCanvas.height = 1024;
  const mCtx = mosaicCanvas.getContext('2d');
  mCtx.fillStyle = '#0a0a0a';
  mCtx.fillRect(0, 0, 2048, 1024);

  const rows = 8;
  const cols = 16;
  const cellW = 2048 / cols;
  const cellH = 1024 / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const imgIdx = (r * 16 + c) % loadedImages.length;
      const img = loadedImages[imgIdx];
      const x = c * cellW;
      const y = r * cellH;

      if (img) {
        mCtx.drawImage(img, x + 3, y + 3, cellW - 6, cellH - 6);
      }
      mCtx.strokeStyle = 'rgba(20, 20, 20, 0.95)';
      mCtx.lineWidth = 3;
      mCtx.strokeRect(x + 1.5, y + 1.5, cellW - 3, cellH - 3);
    }
  }

  globeMosaicTexture = new THREE.CanvasTexture(mosaicCanvas);
  globeMosaicTexture.colorSpace = THREE.SRGBColorSpace;

  // 2. Initialize Three.js WebGL Renderer
  globeRenderer = new THREE.WebGLRenderer({
    canvas: elGlobeCanvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  globeRenderer.setSize(STAGE_WIDTH, STAGE_HEIGHT);
  globeRenderer.setPixelRatio(1);

  if (elGlobeCanvas) {
    elGlobeCanvas.width = STAGE_WIDTH;
    elGlobeCanvas.height = STAGE_HEIGHT;
  }
  if (elOverprintCanvas) {
    elOverprintCanvas.width = STAGE_WIDTH;
    elOverprintCanvas.height = STAGE_HEIGHT;
  }
  if (elGlitchCanvas) {
    elGlitchCanvas.width = STAGE_WIDTH;
    elGlitchCanvas.height = STAGE_HEIGHT;
  }
  if (elEffectsCanvas) {
    elEffectsCanvas.width = STAGE_WIDTH;
    elEffectsCanvas.height = STAGE_HEIGHT;
  }

  globeScene = new THREE.Scene();

  // 3. Perspective Camera: calibrated for exact 1:1 pixel match at Z=0 (786px diameter sphere)
  globeCamera = new THREE.PerspectiveCamera(FOV, STAGE_WIDTH / STAGE_HEIGHT, 10, 6000);
  globeCamera.position.set(0, 0, CAM_BASE_Z);
  globeCamera.lookAt(0, 0, 0);

  // 4. Solid Globe Sphere: Radius 393px -> Diameter 786px (Identical to 2D Zoomed Dot)
  const geometry = new THREE.SphereGeometry(393, 64, 64);
  const material = new THREE.MeshStandardMaterial({
    map: globeMosaicTexture,
    color: new THREE.Color(0xffffff),
    roughness: 0.35,
    metalness: 0.12
  });

  globeMesh = new THREE.Mesh(geometry, material);
  globeMesh.position.set(0, 0, 0);
  applyHalftoneShader(material);
  globeScene.add(globeMesh);

  // 5. Floor Reflection Mesh (Mirrored Globe with subtle opacity)
  const mirrorMaterial = new THREE.MeshStandardMaterial({
    map: globeMosaicTexture,
    roughness: 0.5,
    transparent: true,
    opacity: 0.18
  });
  floorMirrorMesh = new THREE.Mesh(geometry, mirrorMaterial);
  floorMirrorMesh.position.set(0, -786, 0);
  floorMirrorMesh.scale.set(1, -0.65, 1);
  globeScene.add(floorMirrorMesh);

  // 6. Exploded Cards Group (36 Floating Gallery Cards in Fibonacci Sphere & 3D Ring)
  const numCards = 36;
  cardsGroup = new THREE.Group();
  globeScene.add(cardsGroup);
  cardsGroup.visible = false;

  for (let i = 0; i < numCards; i++) {
    const phi = Math.acos(1 - 2 * (i + 0.5) / numCards);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);
    const normal = new THREE.Vector3(nx, ny, nz);

    const tex = cardTextures[i % cardTextures.length];
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;

    // Respect natural aspect ratio of real photos
    const imgObj = loadedImages[i];
    let cardW = 260, cardH = 175;
    if (imgObj && imgObj.naturalWidth && imgObj.naturalHeight) {
      const aspect = imgObj.naturalWidth / imgObj.naturalHeight;
      if (aspect > 1.25) {
        cardW = 260; cardH = Math.round(260 / aspect);
      } else if (aspect < 0.85) {
        cardH = 260; cardW = Math.round(260 * aspect);
      } else {
        cardW = 220; cardH = 220;
      }
    }

    const cardGeom = new THREE.PlaneGeometry(cardW, cardH);
    const cardMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.35,
      metalness: 0.05,
      side: THREE.FrontSide
    });
    applyHalftoneShader(cardMat);

    // Dual-sided un-mirrored card (both sides show upright, unmirrored photo)
    const cardRoot = new THREE.Group();
    const frontMesh = new THREE.Mesh(cardGeom, cardMat);
    const backMesh = new THREE.Mesh(cardGeom, cardMat);
    backMesh.rotation.y = Math.PI;

    cardRoot.add(frontMesh);
    cardRoot.add(backMesh);

    cardRoot.position.set(nx * 393, ny * 393, nz * 393);
    cardRoot.lookAt(nx * 493, ny * 493, nz * 493);

    cardsGroup.add(cardRoot);

    // Target 3D Carousel Ring Coordinates
    const ringAngle = (2 * Math.PI * i) / numCards;
    const ringRadius = 460;
    const ringPosX = ringRadius * Math.sin(ringAngle);
    const ringPosY = 25;
    const ringPosZ = ringRadius * Math.cos(ringAngle);
    const ringRotY = -ringAngle + Math.PI / 2 + 0.22;

    cardData.push({
      group: cardRoot,
      normal: normal,
      speedFactor: 0.88 + 0.24 * ((i * 19 + 7) % 11) / 10,
      flutterFreq: 1.8 + (i % 5) * 0.4,
      flutterPhase: (i * 1.7) % (2 * Math.PI),
      cardW: cardW,
      cardH: cardH,
      ringAngle: ringAngle,
      ringRadius: ringRadius,
      ringPosX: ringPosX,
      ringPosY: ringPosY,
      ringPosZ: ringPosZ,
      ringRotY: ringRotY
    });
  }

  // 7. Studio Lighting
  globeAmbient = new THREE.AmbientLight(0xffffff, 0.95);
  globeScene.add(globeAmbient);

  globeDirLight = new THREE.DirectionalLight(0xffffff, 1.35);
  globeDirLight.position.set(-450, 650, 850);
  globeScene.add(globeDirLight);

  globeRimLight = new THREE.DirectionalLight(0xffffff, 0.65);
  globeRimLight.position.set(600, -200, -400);
  globeScene.add(globeRimLight);

  isGlobeReady = true;
  window.__SCENE_READY__ = true;
  console.log('3D Photo Globe & Exploded Constellation initialized successfully!');
}

setup3DGlobe();

// ========================================================
// FINALE DATA STRUCTURES & CONTROLLERS (SCENES 4 - 9)
// ========================================================
const MOODBOARD_DATA = [
  {
    "img": "./image/demo_01.jpg",
    "text": "nature & wind",
    "targetX": 540,
    "targetY": 40,
    "rot": -1.5,
    "w": 350,
    "h": 220,
    "z": 12,
    "burstX": -40,
    "burstY": -60,
    "dRot": -8
  },
  {
    "img": "./image/demo_02.jpg",
    "text": "coastal notes",
    "targetX": 910,
    "targetY": 35,
    "rot": 1.5,
    "w": 360,
    "h": 230,
    "z": 11,
    "burstX": 30,
    "burstY": -80,
    "dRot": 10
  },
  {
    "img": "./image/demo_03.jpg",
    "text": "drawing sketchbook",
    "targetX": 1290,
    "targetY": 30,
    "rot": -2,
    "w": 340,
    "h": 240,
    "z": 13,
    "burstX": 80,
    "burstY": -50,
    "dRot": -12
  },
  {
    "img": "./image/demo_04.jpg",
    "text": "camcorder reflection",
    "targetX": 1640,
    "targetY": 35,
    "rot": 2,
    "w": 330,
    "h": 235,
    "z": 14,
    "burstX": 120,
    "burstY": -40,
    "dRot": 15
  },
  {
    "img": "./image/demo_05.jpg",
    "text": "archive polaroid",
    "targetX": 50,
    "targetY": 230,
    "rot": 1,
    "w": 320,
    "h": 220,
    "z": 10,
    "burstX": -100,
    "burstY": -20,
    "dRot": 12
  },
  {
    "img": "./image/demo_06.jpg",
    "text": "horizon ridge",
    "targetX": 390,
    "targetY": 230,
    "rot": -1,
    "w": 340,
    "h": 410,
    "z": 15,
    "burstX": -50,
    "burstY": 10,
    "dRot": -6
  },
  {
    "img": "./image/demo_07.jpg",
    "text": "seashore path",
    "targetX": 750,
    "targetY": 240,
    "rot": 2,
    "w": 360,
    "h": 255,
    "z": 16,
    "burstX": 20,
    "burstY": 10,
    "dRot": 8
  },
  {
    "img": "./image/demo_08.jpg",
    "text": "random eyes",
    "targetX": 1130,
    "targetY": 245,
    "rot": -1.5,
    "w": 380,
    "h": 270,
    "z": 15,
    "burstX": 70,
    "burstY": 15,
    "dRot": -10
  },
  {
    "img": "./image/demo_09.jpg",
    "text": "night fisheye",
    "targetX": 1530,
    "targetY": 240,
    "rot": 1.5,
    "w": 360,
    "h": 360,
    "z": 16,
    "burstX": 110,
    "burstY": 20,
    "dRot": 14
  },
  {
    "img": "./image/demo_10.jpg",
    "text": "editorial study",
    "targetX": 60,
    "targetY": 470,
    "rot": -2,
    "w": 310,
    "h": 230,
    "z": 11,
    "burstX": -80,
    "burstY": 30,
    "dRot": -12
  },
  {
    "img": "./image/demo_11.jpg",
    "text": "evening sky",
    "targetX": 745,
    "targetY": 510,
    "rot": -1,
    "w": 380,
    "h": 420,
    "z": 18,
    "burstX": -20,
    "burstY": 40,
    "dRot": -8
  },
  {
    "img": "./image/demo_12.jpg",
    "text": "sketch archive",
    "targetX": 1145,
    "targetY": 530,
    "rot": 2,
    "w": 390,
    "h": 390,
    "z": 17,
    "burstX": 50,
    "burstY": 50,
    "dRot": 11
  },
  {
    "img": "./image/demo_13.jpg",
    "text": "mirror camera",
    "targetX": 1555,
    "targetY": 620,
    "rot": -1.5,
    "w": 345,
    "h": 410,
    "z": 19,
    "burstX": 90,
    "burstY": 60,
    "dRot": -12
  },
  {
    "img": "./image/demo_14.jpg",
    "text": "macro fields",
    "targetX": 370,
    "targetY": 655,
    "rot": 1.5,
    "w": 360,
    "h": 245,
    "z": 14,
    "burstX": -40,
    "burstY": 70,
    "dRot": 9
  },
  {
    "img": "./image/demo_15.jpg",
    "text": "mountain outlook",
    "targetX": 40,
    "targetY": 720,
    "rot": 2,
    "w": 310,
    "h": 320,
    "z": 13,
    "burstX": -110,
    "burstY": 80,
    "dRot": 15
  },
  {
    "img": "./image/demo_16.jpg",
    "text": "cave shore",
    "targetX": 750,
    "targetY": 940,
    "rot": 1,
    "w": 380,
    "h": 160,
    "z": 15,
    "burstX": 0,
    "burstY": 90,
    "dRot": 6
  },
  {
    "img": "./image/demo_17.jpg",
    "text": "circle group",
    "targetX": 1150,
    "targetY": 930,
    "rot": -2,
    "w": 380,
    "h": 170,
    "z": 16,
    "burstX": 40,
    "burstY": 95,
    "dRot": -8
  },
  {
    "img": "./image/demo_18.jpg",
    "text": "fisheye trail",
    "targetX": 20,
    "targetY": 30,
    "rot": -1,
    "w": 280,
    "h": 180,
    "z": 9,
    "burstX": -120,
    "burstY": -80,
    "dRot": -15
  },
  {
    "img": "./image/demo_19.jpg",
    "text": "photo series",
    "targetX": 310,
    "targetY": 25,
    "rot": 1,
    "w": 220,
    "h": 190,
    "z": 9,
    "burstX": -60,
    "burstY": -70,
    "dRot": 8
  },
  {
    "img": "./image/demo_20.jpg",
    "text": "screen capture",
    "targetX": 380,
    "targetY": 915,
    "rot": -1,
    "w": 345,
    "h": 180,
    "z": 13,
    "burstX": -30,
    "burstY": 100,
    "dRot": -10
  },
  {
    "img": "./image/demo_21.jpg",
    "text": "gallery snapshot",
    "targetX": 1540,
    "targetY": 500,
    "rot": 2.5,
    "w": 360,
    "h": 220,
    "z": 13,
    "burstX": 130,
    "burstY": 40,
    "dRot": 16
  },
  {
    "img": "./image/demo_22.jpg",
    "text": "graphic textures",
    "targetX": 1130,
    "targetY": 490,
    "rot": -1,
    "w": 240,
    "h": 140,
    "z": 12,
    "burstX": 60,
    "burstY": 35,
    "dRot": -7
  }
];

const mbScatterElements = [];

const PINTEREST_COL_DATA = [
  [
    {
      "img": "./image/demo_01.jpg",
      "title": "creative \u2014 creative direction 2026",
      "author": "visual diary",
      "h": 380
    },
    {
      "img": "./image/demo_02.jpg",
      "title": "horizon vantage point",
      "author": "studio perspective",
      "h": 320,
      "time": "0:54"
    },
    {
      "img": "./image/demo_03.jpg",
      "title": "highland trail // 2026",
      "author": "archive",
      "h": 350
    },
    {
      "img": "./image/demo_04.jpg",
      "title": "polaroid series // vol. 1",
      "author": "creative archive",
      "h": 310
    },
    {
      "img": "./image/demo_05.jpg",
      "title": "typography and editorial",
      "author": "curated fragments",
      "h": 360
    },
    {
      "img": "./image/demo_06.jpg",
      "title": "fisheye journey",
      "author": "outdoor journal",
      "h": 330
    }
  ],
  [
    {
      "img": "./image/demo_07.jpg",
      "title": "creative \u2014 motion & editorial",
      "author": "design portfolio",
      "h": 410
    },
    {
      "img": "./image/demo_08.jpg",
      "title": "relief sculpture study",
      "author": "stone craft",
      "h": 330
    },
    {
      "img": "./image/demo_09.jpg",
      "title": "analog camcorder mirror",
      "author": "vintage direction",
      "h": 360,
      "time": "0:45"
    },
    {
      "img": "./image/demo_10.jpg",
      "title": "green pattern studies",
      "author": "nature graphics",
      "h": 300
    },
    {
      "img": "./image/demo_11.jpg",
      "title": "coastal horizon view",
      "author": "visual study",
      "h": 340
    },
    {
      "img": "./image/demo_12.jpg",
      "title": "exhibition space",
      "author": "creative notes",
      "h": 320
    }
  ],
  [
    {
      "img": "./image/demo_13.jpg",
      "title": "creative \u2014 sleight of design",
      "author": "featured projects",
      "h": 340
    },
    {
      "img": "./image/demo_14.jpg",
      "title": "card spring tutorial & fluidity",
      "author": "sleight of hand 101",
      "h": 390,
      "time": "0:30"
    },
    {
      "img": "./image/demo_15.jpg",
      "title": "monochrome forest line",
      "author": "fine art",
      "h": 320
    },
    {
      "img": "./image/demo_16.jpg",
      "title": "mountain ascent",
      "author": "landscape notes",
      "h": 350
    },
    {
      "img": "./image/demo_17.jpg",
      "title": "industrial surface 308521",
      "author": "brutalist texture",
      "h": 310
    },
    {
      "img": "./image/demo_18.jpg",
      "title": "hand-drawn surreal eyes",
      "author": "illustration desk",
      "h": 360
    }
  ],
  [
    {
      "img": "./image/demo_19.jpg",
      "title": "historic playing cards",
      "author": "design studio",
      "h": 370
    },
    {
      "img": "./image/demo_20.jpg",
      "title": "@creative \u2014 concept board",
      "author": "personal archive",
      "h": 340
    },
    {
      "img": "./image/demo_21.jpg",
      "title": "cave shore waves",
      "author": "ocean perspective",
      "h": 380,
      "time": "0:18"
    },
    {
      "img": "./image/demo_22.jpg",
      "title": "beach cliffs & foam",
      "author": "seascape series",
      "h": 320
    },
    {
      "img": "./image/demo_23.jpg",
      "title": "graphic design prints",
      "author": "creative lab",
      "h": 350
    },
    {
      "img": "./image/demo_24.jpg",
      "title": "mirror self portrait",
      "author": "editorial log",
      "h": 360
    }
  ],
  [
    {
      "img": "./image/demo_25.jpg",
      "title": "drawing sketchbook notes",
      "author": "character art",
      "h": 350
    },
    {
      "img": "./image/demo_26.jpg",
      "title": "japanese wind chimes",
      "author": "travel diary",
      "h": 310
    },
    {
      "img": "./image/demo_27.jpg",
      "title": "macro crops aerial",
      "author": "texture research",
      "h": 360
    },
    {
      "img": "./image/demo_28.jpg",
      "title": "summit gathering // 1250",
      "author": "youth archive",
      "h": 380,
      "time": "0:25"
    },
    {
      "img": "./image/demo_29.jpg",
      "title": "analog film strips",
      "author": "darkroom notes",
      "h": 330
    },
    {
      "img": "./image/demo_30.jpg",
      "title": "ocean splash frames",
      "author": "movement study",
      "h": 340
    }
  ],
  [
    {
      "img": "./image/demo_31.jpg",
      "title": "creative visual research",
      "author": "brand direction",
      "h": 390
    },
    {
      "img": "./image/demo_32.jpg",
      "title": "editorial graphics & lines",
      "author": "poster layout",
      "h": 320
    },
    {
      "img": "./image/demo_33.jpg",
      "title": "annual assembly archive",
      "author": "editorial board",
      "h": 360
    },
    {
      "img": "./image/demo_34.jpg",
      "title": "digital memory stick ui",
      "author": "y2k interface",
      "h": 310
    },
    {
      "img": "./image/demo_35.jpg",
      "title": "horizon sunset rays",
      "author": "skyscape log",
      "h": 350
    },
    {
      "img": "./image/demo_36.jpg",
      "title": "creative anthology 2026",
      "author": "portfolio summary",
      "h": 330
    }
  ]
];


function initFinaleDOM() {
  // Apply configuration theme colors to CSS variables
  if (typeof document !== 'undefined' && CONFIG.theme) {
    if (CONFIG.theme.primaryBlue) document.documentElement.style.setProperty('--blue', CONFIG.theme.primaryBlue);
    if (CONFIG.theme.accentRed) document.documentElement.style.setProperty('--red', CONFIG.theme.accentRed);
    if (CONFIG.theme.pureWhite) document.documentElement.style.setProperty('--white', CONFIG.theme.pureWhite);
    if (CONFIG.theme.deepBlack) document.documentElement.style.setProperty('--black', CONFIG.theme.deepBlack);
  }

  // Apply configuration to DOM badges and headings
  const s1TagTL = document.getElementById('s1-tag-tl');
  const s1TagTR = document.getElementById('s1-tag-tr');
  const s1TagBL = document.getElementById('s1-tag-bl');
  const s1TagBR = document.getElementById('s1-tag-br');
  if (s1TagTL) s1TagTL.textContent = `©${CONFIG.creator.copyrightYear} ${CONFIG.creator.archiveTitle}`;
  if (s1TagTR) s1TagTR.textContent = `${CONFIG.creator.archiveTitle}`;
  if (s1TagBL) s1TagBL.textContent = `${CONFIG.creator.fullName}`;
  if (s1TagBR) s1TagBR.textContent = `${CONFIG.creator.tagline}`;

  if (elFTagTL) elFTagTL.textContent = `©${CONFIG.creator.copyrightYear} ${CONFIG.creator.archiveTitle}`;
  if (elFTagTR) elFTagTR.textContent = `${CONFIG.creator.archiveTitle}`;
  if (elFTagBL) elFTagBL.textContent = `${CONFIG.creator.fullName}`;
  if (elFTagBR) elFTagBR.textContent = `${CONFIG.creator.tagline}`;

  const mbPillText = document.getElementById('mb-pill-text');
  const mbJpTitle = document.getElementById('mb-jp-title');
  const mbJpSub = document.getElementById('mb-jp-sub');
  const mbCardTitle = document.getElementById('mb-card-title');
  const mbCardSub = document.getElementById('mb-card-sub');
  const thanksSub = document.getElementById('thanks-sub');

  if (mbPillText) mbPillText.textContent = CONFIG.moodboard.bannerSubtitle;
  if (mbJpTitle) mbJpTitle.textContent = CONFIG.moodboard.badgeKanji;
  if (mbJpSub) mbJpSub.textContent = CONFIG.moodboard.badgeSubtitle;
  if (mbCardTitle) mbCardTitle.textContent = CONFIG.moodboard.graphicCardTitle;
  if (mbCardSub) mbCardSub.textContent = CONFIG.moodboard.graphicCardSubtitle;
  if (thanksSub) thanksSub.textContent = CONFIG.outro.thanksSub;

  if (elMbScatteredCards) {
    elMbScatteredCards.innerHTML = '';
    mbScatterElements.length = 0;
    MOODBOARD_DATA.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'mb-scatter-item';
      card.style.width = `${item.w}px`;
      card.style.height = `${item.h}px`;
      card.style.zIndex = item.z;
      card.style.transform = `translate(${item.targetX}px, ${item.targetY}px) rotate(${item.rot}deg)`;

      const img = document.createElement('img');
      img.src = item.img;
      img.alt = item.text;

      const cap = document.createElement('div');
      cap.className = 'mb-scatter-caption';
      cap.textContent = item.text;

      card.appendChild(img);
      card.appendChild(cap);
      elMbScatteredCards.appendChild(card);

      mbScatterElements.push({
        el: card,
        ...item
      });
    });
  }

  const cols = [elPtCol1, elPtCol2, elPtCol3, elPtCol4, elPtCol5, elPtCol6];
  cols.forEach((colEl, colIdx) => {
    if (!colEl) return;
    colEl.innerHTML = '';
    const items = PINTEREST_COL_DATA[colIdx] || [];
    items.forEach(cardInfo => {
      const card = document.createElement('div');
      card.className = 'pt-card';

      const media = document.createElement('div');
      media.className = 'pt-card-media';
      media.style.height = `${cardInfo.h}px`;

      const img = document.createElement('img');
      img.src = cardInfo.img;
      img.alt = cardInfo.title;
      img.style.height = '100%';
      img.style.width = '100%';
      img.style.objectFit = 'cover';
      media.appendChild(img);

      if (cardInfo.time) {
        const timeBadge = document.createElement('div');
        timeBadge.className = 'pt-time-badge';
        timeBadge.textContent = cardInfo.time;
        media.appendChild(timeBadge);
      }

// No save button (pure editorial masonry feed)

      const body = document.createElement('div');
      body.className = 'pt-card-body';

      const title = document.createElement('div');
      title.className = 'pt-card-title';
      title.textContent = cardInfo.title;

      const author = document.createElement('div');
      author.className = 'pt-card-author';
      author.textContent = cardInfo.author;

      body.appendChild(title);
      body.appendChild(author);

      card.appendChild(media);
      card.appendChild(body);
      colEl.appendChild(card);
    });
  });
}

initFinaleDOM();

// Micro-Block Micro-Pixel Block Glitch Engine (10x smaller, 4px micro-blocks for ultra-fine detail)
function renderVirgilGlitch(t, intensity = 1.0, colorOverride = null) {
  if (!overprintCtx) return;
  overprintCtx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  if (intensity <= 0) return;

  const blockSize = 4; // 10x smaller micro-pixel blocks
  const stepIdx = Math.floor(t * 8.5);

  const primaryColor = colorOverride ? colorOverride.primary : (CONFIG.theme?.primaryBlue || '#0A2BF5');
  const secondaryColor = colorOverride ? colorOverride.secondary : (CONFIG.theme?.accentRed || '#FF2E17');
  const whiteColor = CONFIG.theme?.pureWhite || '#FFFFFF';

  // Seeded cluster distribution framing Template's center portrait
  const numClusters = 16;
  for (let cl = 0; cl < numClusters; cl++) {
    const seed = cl * 17.3 + stepIdx * 11.1;
    const isLeft = (cl % 2 === 0);
    const cx = isLeft ? (pseudoRandom(seed) * (STAGE_WIDTH * 0.28)) : (STAGE_WIDTH * 0.72 + pseudoRandom(seed) * (STAGE_WIDTH * 0.28));
    const cy = pseudoRandom(seed + 1.7) * STAGE_HEIGHT;
    const clusterW = (60 + pseudoRandom(seed + 2.3) * 200) * intensity;
    const clusterH = (40 + pseudoRandom(seed + 3.1) * 180) * intensity;

    const count = Math.floor((clusterW * clusterH) / 60);
    for (let i = 0; i < count; i++) {
      const rx = Math.floor((cx + (pseudoRandom(seed + i * 0.17) - 0.5) * clusterW) / blockSize) * blockSize;
      const ry = Math.floor((cy + (pseudoRandom(seed + i * 0.31) - 0.5) * clusterH) / blockSize) * blockSize;
      if (rx < 0 || rx >= STAGE_WIDTH || ry < 0 || ry >= STAGE_HEIGHT) continue;

      const colRand = pseudoRandom(seed + i * 0.53);
      overprintCtx.fillStyle = colRand < 0.65 ? primaryColor : (colRand < 0.88 ? secondaryColor : whiteColor);
      overprintCtx.fillRect(rx, ry, blockSize, blockSize);
    }
  }

  // Micro-pixel horizontal scan slices
  const numSlices = Math.floor(20 * intensity);
  for (let s = 0; s < numSlices; s++) {
    const sSeed = stepIdx * 29.1 + s * 9.7;
    const sy = Math.floor(pseudoRandom(sSeed) * (STAGE_HEIGHT - 16) / blockSize) * blockSize;
    const isLeft = (s % 2 === 0);
    const sx = isLeft ? 0 : Math.floor((STAGE_WIDTH * 0.65 + pseudoRandom(sSeed + 1) * (STAGE_WIDTH * 0.25)) / blockSize) * blockSize;
    const sw = Math.floor((120 + pseudoRandom(sSeed + 2) * 420) / blockSize) * blockSize;
    const sh = blockSize * (1 + Math.floor(pseudoRandom(sSeed + 3) * 2));

    overprintCtx.fillStyle = (s % 3 === 0) ? primaryColor : ((s % 3 === 1) ? secondaryColor : whiteColor);
    overprintCtx.fillRect(sx, sy, sw, sh);
  }
}

// Scene 6 Overprint Double Typography Rhythmic Beats (Image 1 style)
const OVERPRINT_SCENE_BEATS = [
  {
    start: 46.00,
    end: 46.75,
    sub: CONFIG.overprintBeats[0]?.sub || "editorial anthology // 2026",
    word: CONFIG.overprintBeats[0]?.word || "editorial",
    caption: CONFIG.overprintBeats[0]?.caption || "vol. 2026 · creative direction // archive",
    offRed: { x: 14, y: 4 },
    offBlue: { x: -14, y: -4 }
  },
  {
    start: 46.75,
    end: 47.50,
    sub: CONFIG.overprintBeats[1]?.sub || "visual direction // 2026",
    word: CONFIG.overprintBeats[1]?.word || "creative",
    caption: CONFIG.overprintBeats[1]?.caption || "visual balance · studio archive",
    offRed: { x: 16, y: -5 },
    offBlue: { x: -16, y: 5 }
  },
  {
    start: 47.50,
    end: 48.25,
    sub: CONFIG.overprintBeats[2]?.sub || "design notes // 2026",
    word: CONFIG.overprintBeats[2]?.word || "direction",
    caption: CONFIG.overprintBeats[2]?.caption || "creative direction · chapter 06",
    offRed: { x: -18, y: 6 },
    offBlue: { x: 18, y: -6 }
  },
  {
    start: 48.25,
    end: 49.00,
    sub: CONFIG.overprintBeats[3]?.sub || "final chapter // approaching climax",
    word: CONFIG.overprintBeats[3]?.word || "vision",
    caption: CONFIG.overprintBeats[3]?.caption || "studio archive · climax imminent",
    offRed: { x: 20, y: 6 },
    offBlue: { x: -20, y: -6 }
  }
];

// Kinetic Finale Beats (Scene 7)
const FINALE_KINETIC_BEATS = [
  {
    "start": 49.0,
    "end": 49.2,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[0 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "48px",
    "nSize": "200px",
    "bg": "#0A2BF5",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.4)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-left"
  },
  {
    "start": 49.2,
    "end": 49.4,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[1 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "44px",
    "nSize": "180px",
    "bg": "#FFFFFF",
    "pri": "#0A2BF5",
    "sec": "#FF2E17",
    "hero": "#FF2E17",
    "sub": "#0A2BF5",
    "layout": "layout-center"
  },
  {
    "start": 49.4,
    "end": 49.6,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[2 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "42px",
    "nSize": "165px",
    "bg": "#FF2E17",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.5)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-banner"
  },
  {
    "start": 49.6,
    "end": 49.8,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[3 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "44px",
    "nSize": "175px",
    "bg": "#000000",
    "pri": "#FFFFFF",
    "sec": "#0A2BF5",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-right"
  },
  {
    "start": 49.8,
    "end": 50.0,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[4 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "44px",
    "nSize": "168px",
    "bg": "#0A2BF5",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.4)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-center"
  },
  {
    "start": 50.0,
    "end": 50.25,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[5 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "48px",
    "nSize": "190px",
    "bg": "#FFFFFF",
    "pri": "#FF2E17",
    "sec": "#0A2BF5",
    "hero": "#0A2BF5",
    "sub": "#FF2E17",
    "layout": "layout-left"
  },
  {
    "start": 50.25,
    "end": 50.5,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[6 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "52px",
    "nSize": "220px",
    "bg": "#FF2E17",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.5)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-monumental"
  },
  {
    "start": 50.5,
    "end": 50.75,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[7 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "44px",
    "nSize": "180px",
    "bg": "#FFFFFF",
    "pri": "#0A2BF5",
    "sec": "#FF2E17",
    "hero": "#FF2E17",
    "sub": "#0A2BF5",
    "layout": "layout-center"
  },
  {
    "start": 50.75,
    "end": 51.0,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[8 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "46px",
    "nSize": "185px",
    "bg": "#0A2BF5",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.4)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-right"
  },
  {
    "start": 51.0,
    "end": 51.25,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[9 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "44px",
    "nSize": "172px",
    "bg": "#000000",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.5)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-center"
  },
  {
    "start": 51.25,
    "end": 51.5,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[10 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "50px",
    "nSize": "210px",
    "bg": "#FFFFFF",
    "pri": "#0A2BF5",
    "sec": "#FF2E17",
    "hero": "#FF2E17",
    "sub": "#0A2BF5",
    "layout": "layout-left"
  },
  {
    "start": 51.5,
    "end": 51.75,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[11 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "44px",
    "nSize": "185px",
    "bg": "#FF2E17",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.4)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-banner"
  },
  {
    "start": 51.75,
    "end": 52.0,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[12 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "42px",
    "nSize": "165px",
    "bg": "#0A2BF5",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.4)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-center"
  },
  {
    "start": 52.0,
    "end": 52.25,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[13 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "44px",
    "nSize": "170px",
    "bg": "#000000",
    "pri": "#FFFFFF",
    "sec": "#FF2E17",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-right"
  },
  {
    "start": 52.25,
    "end": 52.5,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[14 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "48px",
    "nSize": "190px",
    "bg": "#FFFFFF",
    "pri": "#0A2BF5",
    "sec": "#FF2E17",
    "hero": "#0A2BF5",
    "sub": "#FF2E17",
    "layout": "layout-center"
  },
  {
    "start": 52.5,
    "end": 52.75,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[15 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "48px",
    "nSize": "205px",
    "bg": "#FF2E17",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.5)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-left"
  },
  {
    "start": 52.75,
    "end": 53.0,
    "prefix": "this is",
    "name": (CONFIG.finaleWords[16 % CONFIG.finaleWords.length] || "creative"),
    "pSize": "54px",
    "nSize": "240px",
    "bg": "#0A2BF5",
    "pri": "#FFFFFF",
    "sec": "rgba(255,255,255,0.5)",
    "hero": "#FFFFFF",
    "sub": "#FFFFFF",
    "layout": "layout-monumental"
  }
];

// Scene 9 Credits Names
const CREDITS_NAMES = [
  { start: 55.80, end: 56.10, name: (CONFIG.outro?.creditsSequence && CONFIG.outro.creditsSequence[0]) || CONFIG.creator?.displayName || "alchemist4real" },
  { start: 56.10, end: 56.35, name: (CONFIG.outro?.creditsSequence && CONFIG.outro.creditsSequence[1]) || CONFIG.creator?.fullName || "TEMA" },
  { start: 56.35, end: 56.60, name: (CONFIG.outro?.creditsSequence && CONFIG.outro.creditsSequence[2]) || CONFIG.creator?.handle || "@alchemist4real" },
  { start: 56.60, end: 56.85, name: (CONFIG.outro?.creditsSequence && CONFIG.outro.creditsSequence[3]) || "director" },
  { start: 56.85, end: 58.50, name: (CONFIG.outro?.creditsSequence && CONFIG.outro.creditsSequence[4]) || CONFIG.creator?.displayName || "alchemist4real" }
];

function pseudoRandom(seed) {
  const x = Math.sin(seed * 9999.123) * 10000;
  return x - Math.floor(x);
}

function renderGlitchCanvas(t) {
  if (!glitchCtx) return;
  glitchCtx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  let intensity = 0;
  let seedTime = t;

  if (t < 0.75) {
    // INTRO LOOP (0.00s - 0.75s): Matches exactly the outro ending at 58.50s
    // At t = 0.00s, intensity is 1.0 (matching t = 58.50s)
    intensity = Math.max(0, 1.0 - (t / 0.75));
    seedTime = 58.50 + t; // Seamless seed transition from 58.50s
  } else if (t >= 57.20) {
    // OUTRO LOOP (57.20s - 58.50s): Builds up to 1.0 at 58.50s
    const progress = (t - 57.20) / 1.30;
    intensity = Math.min(1.0, Math.max(0, progress));
    seedTime = t;
  } else {
    return;
  }

  const numSlices = Math.floor((12 + pseudoRandom(seedTime * 11) * 16) * (0.6 + 0.4 * intensity));

  for (let i = 0; i < numSlices; i++) {
    const sliceY = pseudoRandom(seedTime * 13 + i * 7) * STAGE_HEIGHT;
    const sliceH = 8 + pseudoRandom(seedTime * 17 + i * 5) * 45;
    const shiftX = (pseudoRandom(seedTime * 23 + i * 3) - 0.5) * 130 * (0.4 + 0.6 * intensity);

    const isBlue = pseudoRandom(seedTime * 29 + i) > 0.5;
    glitchCtx.fillStyle = isBlue 
      ? `rgba(10, 43, 245, ${0.55 * intensity})` 
      : `rgba(255, 46, 23, ${0.55 * intensity})`;
    glitchCtx.fillRect(shiftX > 0 ? 0 : shiftX, sliceY, STAGE_WIDTH + Math.abs(shiftX), sliceH);
  }

  // Scanlines with matching intensity
  glitchCtx.fillStyle = `rgba(0, 0, 0, ${0.40 * intensity})`;
  for (let y = 0; y < STAGE_HEIGHT; y += 4) {
    glitchCtx.fillRect(0, y, STAGE_WIDTH, 1.5);
  }

  // Resolving color wash into Blue & Red & Black (strict 4-color loop)
  if (intensity > 0.15) {
    const washFactor = (intensity - 0.15) / 0.85;
    const cx = STAGE_WIDTH / 2;
    const cy = STAGE_HEIGHT / 2;
    const gradRadius = Math.max(cx, cy) * 1.15;
    const grad = glitchCtx.createRadialGradient(cx, cy, 50, cx, cy, gradRadius);
    grad.addColorStop(0, `rgba(10, 43, 245, ${0.90 * washFactor})`);
    grad.addColorStop(0.65, `rgba(255, 46, 23, ${0.75 * washFactor})`);
    grad.addColorStop(1, `rgba(0, 0, 0, ${0.98 * washFactor})`);
    glitchCtx.fillStyle = grad;
    glitchCtx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  }
}

// ========================================================
// MASTER EFFECTS OVERLAY RENDERER (LIVE CODE INTEGRATION)
// ========================================================
function renderEffectsOverlay(t) {
  if (!effectsCtx) return;
  effectsCtx.clearRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

  const cx = STAGE_WIDTH / 2;
  const cy = STAGE_HEIGHT / 2;

  // 1. Scene 3 Pre-Explosion Electric Aura & Charge (22.0s - 26.5s)
  if (t >= 22.0 && t < 26.5) {
    const chargeProgress = (t - 22.0) / 4.5;
    const box = { x: cx - 280, y: cy - 280, w: 560, h: 560 };
    if (EFFECTS.drawElectricAura) {
      EFFECTS.drawElectricAura(effectsCtx, box, {
        time: t,
        color: '#00F0FF',
        intensity: 0.5 + chargeProgress * 1.5,
        branchCount: Math.floor(4 + chargeProgress * 8),
        segmentLength: 14
      });
    }
  }

  // 2. Scene 3 Globe Explosion Detonation Shockwave (26.5s - 29.5s)
  if (t >= 26.5 && t < 29.5) {
    const explodeT = t - 26.5;
    const burstRadius = explodeT * 420;
    if (burstRadius < STAGE_WIDTH && EFFECTS.drawEmphasisBurst) {
      EFFECTS.drawEmphasisBurst(effectsCtx, cx, cy, burstRadius, {
        time: t,
        rays: 18,
        color: '#FFE600',
        strokeWidth: 3.5,
        decay: 1.0 - (explodeT / 3.0)
      });
    }
  }

  // 3. Scene 3C 3D Carousel Vortex Ring Scribble Doodles (31.5s - 36.5s)
  if (t >= 31.5 && t < 36.5) {
    if (EFFECTS.drawScribbleCrown) {
      EFFECTS.drawScribbleCrown(effectsCtx, cx, cy - 260, 85, {
        time: t,
        boilFps: 12.0,
        color: '#FFE600',
        strokeWidth: 4.5
      });
    }

    if (EFFECTS.drawScribbleHalo) {
      EFFECTS.drawScribbleHalo(effectsCtx, cx, cy, 380, 110, {
        time: t,
        boilFps: 12.0,
        color: '#00F0FF',
        strokeWidth: 3.5
      });
    }

    if (EFFECTS.drawKineticArrow) {
      const arrowEx = cx + 340 + Math.sin(t * 8.0) * 25;
      EFFECTS.drawKineticArrow(effectsCtx, cx + 180, cy + 240, arrowEx, cy + 180, {
        time: t,
        color: '#00FF66',
        strokeWidth: 3.5
      });
    }
  }

  // 4. Scene 6 Risograph Plate Overprint + VHS Analog Tape Glitch (45.4s - 48.0s)
  if (t >= 45.4 && t < 48.0) {
    if (EFFECTS.renderVHSTracking) {
      EFFECTS.renderVHSTracking(effectsCtx, {
        width: STAGE_WIDTH,
        height: STAGE_HEIGHT,
        time: t,
        intensity: 0.85,
        trackingGlitch: 0.40,
        trackingSpeed: 0.35
      });
    }

    if (EFFECTS.renderVHSHeadSwitching) {
      EFFECTS.renderVHSHeadSwitching(effectsCtx, {
        width: STAGE_WIDTH,
        height: STAGE_HEIGHT,
        time: t,
        headSwitchingHeight: 28,
        headSwitchingNoise: 0.95
      });
    }

    if (EFFECTS.renderVHSOSD) {
      EFFECTS.renderVHSOSD(effectsCtx, {
        width: STAGE_WIDTH,
        height: STAGE_HEIGHT,
        time: t,
        osdDate: 'OCT. 24 1998',
        osdMode: 'SP',
        osdPlayStatus: 'PLAY ▶',
        showBattery: true
      });
    }
  }

  // 5. Scene 7 Monumental Finale Decoded Katakana/Matrix Cyber Accents (48.5s - 53.0s)
  if (t >= 48.5 && t < 53.0) {
    const cycle = (t - 48.5) % 0.8;
    const progress = cycle / 0.8;
    if (EFFECTS.decodeText) {
      const decodedBadge = EFFECTS.decodeText('ALCHEMIST4REAL // TEMA SYNTHESIS', progress, {
        charset: 'KATAKANA',
        mode: 'left-to-right',
        seed: Math.floor(t * 4)
      });

      effectsCtx.save();
      effectsCtx.font = '700 16px "Space Mono", monospace';
      effectsCtx.fillStyle = '#00F0FF';
      effectsCtx.textAlign = 'center';
      effectsCtx.fillText(decodedBadge, cx, STAGE_HEIGHT - 60);
      effectsCtx.restore();
    }
  }
}

// ========================================================
// MASTER UPDATE SCENE TIMELINE
// ========================================================
function updateScene(t) {
  // Master Glitch Loop Handler (Intro 0.00s - 0.75s & Outro 57.20s - 58.50s)
  if (t < 0.75) {
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "1";
    renderGlitchCanvas(t);
  } else if (t >= 57.20) {
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "1";
    renderGlitchCanvas(t);
  } else {
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";
  }

  // Render Master Procedural Effects Overlay (Live Shaders & Doodles)
  renderEffectsOverlay(t);

  // ========================================================
  // SCENE 1: 0.00s s/d 10.77s (Snare Hit #01 Lock)
  // ========================================================
  if (t < T_S2_START) {
    elScene1.style.display = "flex";
    elScene2.style.display = "none";
    elScene3.style.display = "none";
    elGlobeWrapper.style.opacity = "0";
    elStage.style.backgroundColor = "#FFFFFF";

    // --- BLOCK 1: "hello, im" + CYCLING NAMES (0.00s - 4.50s) ---
    if (t < 4.50) {
      elBlock1.style.opacity = "1";
      elBlock2.style.opacity = "0";
      elBlock3.style.opacity = "0";
      elKineticBox.style.opacity = "0";

      let text1 = ""; let cur1 = false;
      if (t >= 0.20 && t < 0.90) {
        text1 = "hello,".slice(0, Math.floor(((t - 0.20) / 0.70) * 6)); cur1 = true;
      } else if (t >= 0.90 && t < 3.90) {
        text1 = "hello,"; cur1 = false;
      } else if (t >= 3.90) {
        const pErase = (t - 3.90) / 0.40;
        text1 = "hello,".slice(0, Math.max(0, Math.floor(6 * (1 - pErase)))); cur1 = true;
      }

      let text2 = ""; let cur2 = false;
      if (t >= 0.90 && t < 1.40) {
        text2 = "im".slice(0, Math.floor(((t - 0.90) / 0.50) * 2)); cur2 = true;
      } else if (t >= 1.40 && t < 3.90) {
        text2 = "im"; cur2 = false;
      } else if (t >= 3.90) {
        const pErase = (t - 3.90) / 0.40;
        text2 = "im".slice(0, Math.max(0, Math.floor(2 * (1 - pErase)))); cur2 = true;
      }

      let text3 = ""; let cur3 = false;
      if (t >= 1.40 && t < 1.85) {
        text3 = CONFIG.intro.names[0] || "alex"; cur3 = false;
        b1_l3.style.fontSize = "165px";
      } else if (t >= 1.85 && t < 2.30) {
        text3 = CONFIG.intro.names[1] || "rivera"; cur3 = false;
        b1_l3.style.fontSize = "165px";
      } else if (t >= 2.30 && t < 2.80) {
        text3 = CONFIG.intro.names[2] || "@alexrivera"; cur3 = false;
        b1_l3.style.fontSize = "155px";
      } else if (t >= 2.80 && t < 3.35) {
        text3 = CONFIG.intro.names[3] || "@visualstudio"; cur3 = false;
        b1_l3.style.fontSize = "130px";
      } else if (t >= 3.35 && t < 3.90) {
        text3 = CONFIG.intro.names[0] || "alex"; cur3 = Math.floor(t * 4) % 2 === 0;
        b1_l3.style.fontSize = "165px";
      } else if (t >= 3.90) {
        const pErase = (t - 3.90) / 0.40;
        const baseName = CONFIG.intro.names[0] || "alex";
        text3 = baseName.slice(0, Math.max(0, Math.floor(baseName.length * (1 - pErase)))); cur3 = true;
        b1_l3.style.fontSize = "165px";
      }

      b1_l1.textContent = text1;
      b1_l2.textContent = text2;
      b1_l3.textContent = text3;
      c1_1.style.opacity = cur1 ? "1" : "0";
      c1_2.style.opacity = cur2 ? "1" : "0";
      c1_3.style.opacity = cur3 ? "1" : "0";
      return;
    }

    // --- BLOCK 2: "and im" + "retired." (4.50s - 6.60s) ---
    if (t < 6.60) {
      elBlock1.style.opacity = "0";
      elBlock2.style.opacity = "1";
      elBlock3.style.opacity = "0";
      elKineticBox.style.opacity = "0";

      let text1 = ""; let cur1 = false;
      if (t >= 4.60 && t < 5.10) {
        text1 = "and im".slice(0, Math.floor(((t - 4.60) / 0.50) * 6)); cur1 = true;
      } else if (t >= 5.10 && t < 6.00) {
        text1 = "and im"; cur1 = false;
      } else if (t >= 6.00) {
        const pErase = (t - 6.00) / 0.40;
        text1 = "and im".slice(0, Math.max(0, Math.floor(6 * (1 - pErase)))); cur1 = true;
      }

      let text2 = ""; let cur2 = false;
      if (t >= 5.10 && t < 5.75) {
        text2 = "retired.".slice(0, Math.floor(((t - 5.10) / 0.65) * 8)); cur2 = true;
      } else if (t >= 5.75 && t < 6.00) {
        text2 = "retired."; cur2 = Math.floor(t * 4) % 2 === 0;
      } else if (t >= 6.00) {
        const pErase = (t - 6.00) / 0.40;
        text2 = "retired.".slice(0, Math.max(0, Math.floor(8 * (1 - pErase)))); cur2 = true;
      }

      b2_l1.textContent = text1;
      b2_l2.textContent = text2;
      c2_1.style.opacity = cur1 ? "1" : "0";
      c2_2.style.opacity = cur2 ? "1" : "0";
      return;
    }

    // --- BLOCK 3: "retired" + "from" + "what?" (6.60s - 8.75s) ---
    if (t < 8.75) {
      elBlock1.style.opacity = "0";
      elBlock2.style.opacity = "0";
      elBlock3.style.opacity = "1";
      elKineticBox.style.opacity = "0";

      let text1 = ""; let cur1 = false;
      if (t >= 6.70 && t < 7.15) {
        text1 = "retired".slice(0, Math.floor(((t - 6.70) / 0.45) * 7)); cur1 = true;
      } else if (t >= 7.15 && t < 8.15) {
        text1 = "retired"; cur1 = false;
      } else if (t >= 8.15) {
        const pErase = (t - 8.15) / 0.40;
        text1 = "retired".slice(0, Math.max(0, Math.floor(7 * (1 - pErase)))); cur1 = true;
      }

      let text2 = ""; let cur2 = false;
      if (t >= 7.15 && t < 7.60) {
        text2 = "from".slice(0, Math.floor(((t - 7.15) / 0.45) * 4)); cur2 = true;
      } else if (t >= 7.60 && t < 8.15) {
        text2 = "from"; cur2 = false;
      } else if (t >= 8.15) {
        const pErase = (t - 8.15) / 0.40;
        text2 = "from".slice(0, Math.max(0, Math.floor(4 * (1 - pErase)))); cur2 = true;
      }

      let text3 = ""; let cur3 = false;
      if (t >= 7.60 && t < 8.00) {
        text3 = "what?".slice(0, Math.floor(((t - 7.60) / 0.40) * 5)); cur3 = true;
      } else if (t >= 8.00 && t < 8.15) {
        text3 = "what?"; cur3 = Math.floor(t * 4) % 2 === 0;
      } else if (t >= 8.15) {
        const pErase = (t - 8.15) / 0.40;
        text3 = "what?".slice(0, Math.max(0, Math.floor(5 * (1 - pErase)))); cur3 = true;
      }

      b3_l1.textContent = text1;
      b3_l2.textContent = text2;
      b3_l3.textContent = text3;
      c3_1.style.opacity = cur1 ? "1" : "0";
      c3_2.style.opacity = cur2 ? "1" : "0";
      c3_3.style.opacity = cur3 ? "1" : "0";
      return;
    }

    // --- BLOCK 4: KINETIC "WHAT?" STROBE (8.75s - 10.90s) ---
    elBlock1.style.opacity = "0";
    elBlock2.style.opacity = "0";
    elBlock3.style.opacity = "0";
    elKineticBox.style.opacity = "1";

    let beat = KINETIC_WHAT_BEATS[KINETIC_WHAT_BEATS.length - 1];
    for (let i = 0; i < KINETIC_WHAT_BEATS.length; i++) {
      if (t >= KINETIC_WHAT_BEATS[i].start && t < KINETIC_WHAT_BEATS[i].end) {
        beat = KINETIC_WHAT_BEATS[i];
        break;
      }
    }

    elKineticText.textContent = beat.text;
    elKineticText.style.fontWeight = beat.weight;
    elKineticText.style.fontStyle = beat.style;
    elKineticText.style.letterSpacing = beat.spacing;
    elKineticText.style.color = beat.textColor;
    elKineticText.style.transform = `scale(${beat.scale})`;
    elStage.style.backgroundColor = beat.bgColor;
    return;
  }

  // ========================================================
  // SCENE 2: 10.77s s/d 21.92s (Audio Snare #01 to Kick Bass)
  // ========================================================
  elScene1.style.display = "none";

  // --- PART 2A: MENGETIK "is this" (10.77s - 12.60s) ---
  if (t < T_S2_KINETIC) {
    elScene2.style.display = "flex";
    elScene3.style.display = "none";
    elStage.style.backgroundColor = "#FFFFFF";
    elBlockIsThis.style.opacity = "1";
    elKineticThisBox.style.opacity = "0";
    elCameraRig.style.opacity = "0";
    elGlobeWrapper.style.opacity = "0";

    let text1 = ""; let cur1 = false;
    if (t >= 10.95 && t < 11.40) {
      text1 = "is".slice(0, Math.floor(((t - 10.95) / 0.45) * 2)); cur1 = true;
    } else if (t >= 11.40) {
      text1 = "is"; cur1 = false;
    }

    let text2 = ""; let cur2 = false;
    if (t >= 11.40 && t < 12.05) {
      text2 = "this".slice(0, Math.floor(((t - 11.40) / 0.65) * 4)); cur2 = true;
    } else if (t >= 12.05) {
      text2 = "this"; cur2 = Math.floor(t * 3) % 2 === 0;
    }

    s2_l1.textContent = text1;
    s2_l2.textContent = text2;
    c2_is.style.opacity = cur1 ? "1" : "0";
    c2_this.style.opacity = cur2 ? "1" : "0";
    return;
  }

  // --- PART 2B: KINETIC "THIS" GEDE (UNGU - HIJAU) (12.60s - 13.60s) ---
  if (t < 13.60) {
    elScene2.style.display = "flex";
    elScene3.style.display = "none";
    elBlockIsThis.style.opacity = "0";
    elKineticThisBox.style.opacity = "1";
    elCameraRig.style.opacity = "0";
    elGlobeWrapper.style.opacity = "0";

    let beat = KINETIC_THIS_BEATS[KINETIC_THIS_BEATS.length - 1];
    for (let i = 0; i < KINETIC_THIS_BEATS.length; i++) {
      if (t >= KINETIC_THIS_BEATS[i].start && t < KINETIC_THIS_BEATS[i].end) {
        beat = KINETIC_THIS_BEATS[i];
        break;
      }
    }

    elKineticThisText.textContent = beat.text;
    elKineticThisText.style.fontWeight = beat.weight;
    elKineticThisText.style.fontStyle = beat.style;
    elKineticThisText.style.letterSpacing = beat.spacing;
    elKineticThisText.style.color = beat.textColor;
    elKineticThisText.style.transform = `scale(${beat.scale})`;
    elStage.style.backgroundColor = beat.bgColor;
    return;
  }

  // --- PART 2C: SMOOTH COLOR TRANSITION (13.60s - 14.20s): Strobe -> Putih/Red ---
  if (t < 14.20) {
    elScene2.style.display = "flex";
    elScene3.style.display = "none";
    elBlockIsThis.style.opacity = "0";
    elKineticThisBox.style.opacity = "0";
    elCameraRig.style.opacity = "1";
    elGlobeWrapper.style.opacity = "0";
    if (elScene2HdCircle) elScene2HdCircle.style.opacity = "0";
    if (elWordThis) elWordThis.style.opacity = "1";

    elStage.style.backgroundColor = "#FFFFFF";
    elWordThis.style.color = "var(--red)";
    elCameraRig.style.transform = "translate(0px, 0px) scale(1)";
    return;
  }

  // --- PART 2D: STATIS RED & BACKGROUND PUTIH (14.20s - 14.86s) ---
  if (t < T_S2_ZOOM_DOT) {
    elScene2.style.display = "flex";
    elScene3.style.display = "none";
    elBlockIsThis.style.opacity = "0";
    elKineticThisBox.style.opacity = "0";
    elCameraRig.style.opacity = "1";
    elGlobeWrapper.style.opacity = "0";
    if (elScene2HdCircle) elScene2HdCircle.style.opacity = "0";
    if (elWordThis) elWordThis.style.opacity = "1";

    elStage.style.backgroundColor = "#FFFFFF";
    elWordThis.style.color = "var(--red)";
    elCameraRig.style.transform = "translate(0px, 0px) scale(1)";
    return;
  }

  // --- PART 2E: TRUE OPTICAL CAMERA ZOOM KE TITIK 'i' + HD VECTOR OVERLAY (14.86s - 15.50s) ---
  if (t < 15.50) {
    elScene2.style.display = "flex";
    elScene3.style.display = "none";
    elBlockIsThis.style.opacity = "0";
    elKineticThisBox.style.opacity = "0";
    elCameraRig.style.opacity = "1";
    elGlobeWrapper.style.opacity = "0";

    elStage.style.backgroundColor = "#FFFFFF";
    elWordThis.style.color = "var(--red)";
    elWordThis.style.opacity = "1";

    const zoomStart = T_S2_ZOOM_DOT;
    const zoomDuration = 15.50 - T_S2_ZOOM_DOT;
    const p = Math.min(1.0, (t - zoomStart) / zoomDuration);

    // Easing kamera optik halus & eksplosif
    const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

    const targetScale = 14.5;
    const currentScale = 1.0 + (targetScale - 1.0) * eased;

    // Kunci titik 'i' asli (1049.5, 423.5) tepat ke Center Layar (960, 540)
    const tx = -91.5 * eased;
    const ty = 111.0 * eased;

    elCameraRig.style.transform = `translate(${tx}px, ${ty}px) scale(${currentScale})`;

    // Cross-fade to razor sharp HD vector circle as scale reaches full size
    if (elScene2HdCircle) {
      const circleFade = (p > 0.65) ? (p - 0.65) / 0.35 : 0;
      elScene2HdCircle.style.opacity = circleFade.toString();
    }
    return;
  }

  // --- PART 2F: TITIK RED HD VECTOR STAY DI CENTER (15.50s - 16.30s) ---
  if (t < T_S2_GLOBE_MORPH) {
    elScene2.style.display = "flex";
    elScene3.style.display = "none";
    elBlockIsThis.style.opacity = "0";
    elKineticThisBox.style.opacity = "0";
    elCameraRig.style.opacity = "1";
    elGlobeWrapper.style.opacity = "0";

    elStage.style.backgroundColor = "#FFFFFF";
    if (elWordThis) elWordThis.style.opacity = "0";
    if (elScene2HdCircle) elScene2HdCircle.style.opacity = "1";
    elCameraRig.style.transform = "none";
    return;
  }

  // ========================================================
  // 3D GLOBE SEQUENCES (16.30s - 29.50s)
  // Continuous C1 Smooth Velocity - ZERO Stutter / Zero "Patah-Patah"
  // ========================================================
  elBlockIsThis.style.opacity = "0";
  elKineticThisBox.style.opacity = "0";
  elCameraRig.style.opacity = "0";
  if (elScene2HdCircle) elScene2HdCircle.style.opacity = "0";
  elStage.style.backgroundColor = "#FFFFFF";

  if (!isGlobeReady) return;

  elGlobeWrapper.style.opacity = "1";

  if (globeCamera && t < T_S3_EXPLODE) {
    globeCamera.position.set(0, 0, CAM_BASE_Z);
    globeCamera.lookAt(0, 0, 0);
  }

  // Continuous angular position with smooth acceleration:
  // theta(tau) = 0.877 * tau^2 (tau = t - 16.30). At tau = 5.7 (t = 22.00s), theta = 28.494 rad, omega = 10.0 rad/s
  const tau = t - 16.30;
  const globeTheta = (tau <= 5.70) ? (0.877 * tau * tau) : (28.494 + 10.0 * (t - 22.00));

    // Early Globe Beat Background (16.30s - 22.00s)
  // Rapid photo cycling on beat while globe accelerates
  if (t >= 16.30 && t < 22.00) {
    if (elGlobeBgBeat) elGlobeBgBeat.style.opacity = "1";
    if (elGlobeBgBeatImg && GLOBE_BG_IMAGES.length > 0) {
      const beatIdx = Math.floor((t - 16.30) / 0.35) % GLOBE_BG_IMAGES.length;
      if (elGlobeBgBeatImg.getAttribute('data-src') !== GLOBE_BG_IMAGES[beatIdx]) {
        elGlobeBgBeatImg.src = GLOBE_BG_IMAGES[beatIdx];
        elGlobeBgBeatImg.setAttribute('data-src', GLOBE_BG_IMAGES[beatIdx]);
      }
    }
  } else {
    if (elGlobeBgBeat) elGlobeBgBeat.style.opacity = "0";
  }

  // --- PART 2G: CHAMELEON MORPH TRANSITION Red (#FF2E17) -> 3D Mosaic Photo Globe (16.30s - 17.20s) ---
  if (t < 17.20) {
    elScene2.style.display = "none";
    elScene3.style.display = "none";

    globeMesh.visible = true;
    floorMirrorMesh.visible = true;
    cardsGroup.visible = false;

    const p = Math.min(1.0, Math.max(0, (t - T_S2_GLOBE_MORPH) / 0.90)); // 0 to 1

    // Color transforms from pure solid Red (#FF2E17) to pure White (#FFFFFF)
    const r = (255 + (255 - 255) * p) / 255;
    const g = (46 + (255 - 46) * p) / 255;
    const b = (23 + (255 - 23) * p) / 255;
    globeMesh.material.color.setRGB(r, g, b);

    // Studio lighting reveals photos
    globeAmbient.intensity = 0.85 + 0.10 * p;
    globeDirLight.intensity = 1.35;
    globeRimLight.intensity = 0.50;

    floorMirrorMesh.material.opacity = 0.18 * p;
    elGlobeShadow.style.opacity = (0.40 * p).toString();

    globeMesh.rotation.set(0.12, globeTheta, 0);
    floorMirrorMesh.rotation.set(-0.12, globeTheta, 0);

    globeRenderer.render(globeScene, globeCamera);
    return;
  }

  // --- PART 2H: GLOBE ACCELERATING SPIN (17.20s - 21.92s) ---
  if (t < 21.92) {
    elScene2.style.display = "flex";
    elScene3.style.display = "none";

    globeMesh.visible = true;
    floorMirrorMesh.visible = true;
    cardsGroup.visible = false;

    globeMesh.material.color.setRGB(1, 1, 1);
    globeAmbient.intensity = 0.85;
    globeDirLight.intensity = 1.35;
    globeRimLight.intensity = 0.5;

    floorMirrorMesh.material.opacity = 0.18;
    elGlobeShadow.style.opacity = "0.40";

    globeMesh.rotation.set(0.12, globeTheta, 0);
    floorMirrorMesh.rotation.set(-0.12, globeTheta, 0);

    globeRenderer.render(globeScene, globeCamera);
    return;
  }

  // ========================================================
  // SCENE 3: 21.92s s/d 29.50s
  // "is [GLOBE CEPAT] this -> CREATIVE -> STUDIO -> ALEX -> @alexrivera -> Template?"
  // Followed by SMOOTH EXPLODED CONSTELLATION & SLOW ORBIT
  // ========================================================
  elScene2.style.display = "none";

  // --- PART 3A: TYPING "is" & CYCLING NAMES BESIDE SPINNING GLOBE (21.92s - 26.42s) ---
  if (t < T_S3_EXPLODE) {
    elScene3.style.display = "flex";

    // Continuous high speed spin at ~10 rad/s
    const theta = 28.494 + 10.0 * (t - 22.00);

    globeMesh.visible = true;
    floorMirrorMesh.visible = true;
    cardsGroup.visible = false;

    globeMesh.material.color.setRGB(1, 1, 1);
    globeMesh.rotation.set(0.12, theta, 0);
    floorMirrorMesh.rotation.set(-0.12, theta, 0);

    // Typing "is" on the left flank
    let textLeft = ""; let curLeft = false;
    if (t >= 22.00 && t < 22.45) {
      textLeft = "is".slice(0, Math.floor(((t - 22.00) / 0.45) * 2)); curLeft = true;
    } else if (t >= 22.45) {
      textLeft = "is"; curLeft = false;
    }

    // Typing and cycling words on the right flank (mepet samping 70px, tidak overflow)
    let textRight = ""; let curRight = false;
    let rightFontSize = "72px";

    if (t >= 22.45 && t < 22.95) {
      const w0 = CONFIG.flankingSequence[0] || "this";
      textRight = w0.slice(0, Math.floor(((t - 22.45) / 0.50) * w0.length)); curRight = true;
      rightFontSize = "72px";
    } else if (t >= 22.95 && t < 23.40) {
      textRight = CONFIG.flankingSequence[0] || "this"; curRight = false;
      rightFontSize = "72px";
    } else if (t >= 23.40 && t < 23.90) {
      textRight = CONFIG.flankingSequence[1] || "creative"; curRight = false;
      rightFontSize = "68px";
    } else if (t >= 23.90 && t < 24.40) {
      textRight = CONFIG.flankingSequence[2] || "director"; curRight = false;
      rightFontSize = "72px";
    } else if (t >= 24.40 && t < 24.90) {
      textRight = CONFIG.flankingSequence[3] || "@alexrivera"; curRight = false;
      rightFontSize = "64px";
    } else if (t >= 24.90 && t < 25.40) {
      textRight = CONFIG.flankingSequence[4] || "visionary"; curRight = false;
      rightFontSize = "68px";
    } else if (t >= 25.40 && t < 26.00) {
      textRight = CONFIG.flankingSequence[5] || "alex?"; curRight = Math.floor(t * 3) % 2 === 0;
      rightFontSize = "72px";
    } else if (t >= 26.00) {
      textRight = CONFIG.flankingSequence[5] || "alex?"; curRight = false;
      rightFontSize = "72px";
    }

    // Fade out text at 26.00s - 26.45s
    let textOpacity = "1";
    if (t >= 26.00) {
      const pFade = (t - 26.00) / 0.45;
      textOpacity = Math.max(0, 1 - pFade).toString();
    }

    s3_text_is.textContent = textLeft;
    s3_text_is.style.fontSize = "72px";
    s3_text_word.textContent = textRight;
    s3_text_word.style.fontSize = rightFontSize;
    c3_is.style.opacity = curLeft ? "1" : "0";
    c3_word.style.opacity = curRight ? "1" : "0";
    elS3Left.style.opacity = textOpacity;
    elS3Right.style.opacity = textOpacity;

    globeRenderer.render(globeScene, globeCamera);
    return;
  }

  // ========================================================
  // SCENE 3B, 3C & 3D: EXPLODE -> 3D CAROUSEL RING -> CORNER UI (26.50s - 36.50s)
  // ========================================================
  elScene3.style.display = "none";
  cardsGroup.visible = true;

  // --- SUB-PHASE 1: EXPLOSION & CAMERA ZOOM FLY-THROUGH (26.42s - 29.50s) ---
  if (t < 29.50) {
    if (elS3CarouselUI) elS3CarouselUI.style.opacity = "0";

    const v = Math.min(3.0, Math.max(0, t - T_S3_EXPLODE));

    // 1. Physical Disintegration: solid globe collapses into cards which burst outward
    globeMesh.visible = false;
    floorMirrorMesh.visible = false;
    elGlobeShadow.style.opacity = "0";

    // 2. Smooth Continuous Rotational Deceleration from 10.0 rad/s to ~0.45 rad/s
    const deltaTheta = 0.45 * v + 9.55 * (1 - Math.pow(1 - v / 3.0, 3));
    const theta = 66.623 + deltaTheta;
    cardsGroup.rotation.set(0.12, theta, 0);

    // 3. Dynamic Camera Zoom-In ("explode semakin zooming... mepet ke kamera")
    const pZoom = Math.min(1.0, v / 3.0);
    const zoomTargetZ = isVertical ? (CAM_BASE_Z * 0.55) : 810;
    const currentCamZ = CAM_BASE_Z - (CAM_BASE_Z - zoomTargetZ) * Math.pow(pZoom, 1.30);
    globeCamera.position.set(0, 0, currentCamZ);
    globeCamera.lookAt(0, 0, 0);

    // 4. Organic Multi-Stage Dispersal ("explode natural, gambar semakin gede")
    const pBurst = Math.min(1.0, v / 1.0);
    const burstEase = 1 - Math.pow(1 - pBurst, 3);
    const driftProgress = v / 3.0;
    const baseExpansion = 393 + 260 * burstEase + 200 * driftProgress;

    const baseCardScale = 0.90 + 0.45 * Math.pow(pZoom, 1.25);

    // 5. Update individual cards with aerodynamic zero-g flutter & tilt
    for (let i = 0; i < cardData.length; i++) {
      const cd = cardData[i];
      const grp = cd.group;
      const n = cd.normal;

      const r = 393 + (baseExpansion - 393) * cd.speedFactor;
      const px = n.x * r;
      const py = n.y * r;
      const pz = n.z * r;
      grp.position.set(px, py, pz);

      grp.scale.set(baseCardScale, baseCardScale, baseCardScale);

      grp.lookAt(px + n.x * 200, py + n.y * 200, pz + n.z * 200);

      const flutterEnvelope = Math.min(1.0, v / 0.4) * (1 - v / 4.5);
      const flutterAngleX = Math.sin(v * cd.flutterFreq + cd.flutterPhase) * 0.22 * flutterEnvelope;
      const flutterAngleY = Math.cos(v * cd.flutterFreq * 0.85 + cd.flutterPhase * 1.4) * 0.18 * flutterEnvelope;
      const flutterAngleZ = Math.sin(v * cd.flutterFreq * 0.6 + i) * 0.12 * flutterEnvelope;

      grp.rotateX(flutterAngleX);
      grp.rotateY(flutterAngleY);
      grp.rotateZ(flutterAngleZ);
    }

    globeRenderer.render(globeScene, globeCamera);
    return;
  }

  // Globe and mirrors completely hidden in Ring Phase
  globeMesh.visible = false;
  floorMirrorMesh.visible = false;
  elGlobeShadow.style.opacity = "0";

  // --- SUB-PHASE 2: NATURAL ASSEMBLY INTO 3D CAROUSEL RING (29.50s - 31.50s) ---
  if (t < 31.50) {
    const w = (t - 29.50) / 2.00; // 0.0 to 1.0
    const easedW = w < 0.5 ? 4 * Math.pow(w, 3) : 1 - Math.pow(-2 * w + 2, 3) / 2;

    // Camera gracefully elevates & pulls back to high-angle 3D vantage
    const zoomTargetZ = isVertical ? (CAM_BASE_Z * 0.55) : 810;
    const baseRingCamZ = isVertical ? 2100 : 1550;
    const camY = (isVertical ? 560 : 480) * easedW;
    const camZ = zoomTargetZ + (baseRingCamZ - zoomTargetZ) * easedW;
    const targetY = 25 * easedW;
    globeCamera.position.set(0, camY, camZ);
    globeCamera.lookAt(0, targetY, 0);

    // Group tilt straightens up smoothly while continuing slow majestic rotation
    const theta = 77.623 + 0.45 * (t - 29.50);
    cardsGroup.rotation.set(0.12 * (1 - easedW), theta, 0);

    // Interpolate each card from its cloud coordinates into its exact ring slot
    for (let i = 0; i < cardData.length; i++) {
      const cd = cardData[i];
      const grp = cd.group;

      // Cloud position (at end of explosion)
      const rCloud = 393 + 460 * cd.speedFactor;
      const cpx = cd.normal.x * rCloud;
      const cpy = cd.normal.y * rCloud;
      const cpz = cd.normal.z * rCloud;

      // Smooth magnetic glide to Ring position
      const px = cpx + (cd.ringPosX - cpx) * easedW;
      const py = cpy + (cd.ringPosY - cpy) * easedW;
      const pz = cpz + (cd.ringPosZ - cpz) * easedW;
      grp.position.set(px, py, pz);

      // Scale transition from 1.35x -> 0.95x
      const s = 1.35 + (0.95 - 1.35) * easedW;
      grp.scale.set(s, s, s);

      // Orientation transition: seamlessly align with upright ring orientation
      const normAngleY = Math.atan2(cd.normal.x, cd.normal.z);
      const rotY = normAngleY + (cd.ringRotY - normAngleY) * easedW;
      grp.rotation.set(0, rotY, 0);
    }

    // Fade in Corner UI starting at 30.30s
    if (t >= 30.30) {
      const uiFade = Math.min(1.0, (t - 30.30) / 0.80);
      if (elS3CarouselUI) elS3CarouselUI.style.opacity = uiFade.toString();
      updateCarouselCornerUI(t);
    } else {
      if (elS3CarouselUI) elS3CarouselUI.style.opacity = "0";
    }

    globeRenderer.render(globeScene, globeCamera);
    return;
  }

  // ========================================================
  // SUB-PHASE 3: 3D CAROUSEL RING & ACCELERATION (31.50s - 37.00s)
  // "tambahin durasi ring, semakin cepat semakin bulat"
  // ========================================================
  if (t < 37.00) {
    elGlobeWrapper.style.opacity = "1";
    if (elSceneMoodboard) {
      elSceneMoodboard.style.opacity = "0";
      elSceneMoodboard.style.transform = "translateY(0px)";
    }
    if (elScenePinterest) {
      elScenePinterest.style.opacity = "0";
      elScenePinterest.style.transform = "translateY(0px)";
    }
    if (elSceneOverprint) elSceneOverprint.style.opacity = "0";
    if (elSceneKineticFinale) elSceneKineticFinale.style.opacity = "0";
    if (elSceneThanks) elSceneThanks.style.opacity = "0";
    if (elSceneCredits) elSceneCredits.style.opacity = "0";
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";

    if (t < 34.00) {
      // Normal majestic ring rotation at 0.38 rad/s
      if (elS3CarouselUI) elS3CarouselUI.style.opacity = "1";

      if (isVertical) {
        globeCamera.position.set(0, 480, 2100);
      } else {
        globeCamera.position.set(0, 320, 1420);
      }
      globeCamera.lookAt(0, 45, 0);

      const ringOrbit = 0.38 * (t - 31.50);
      const ringTheta = 77.623 + 0.45 * 2.0 + ringOrbit;
      cardsGroup.rotation.set(0, ringTheta, 0);

      for (let i = 0; i < cardData.length; i++) {
        const cd = cardData[i];
        const grp = cd.group;
        grp.position.set(cd.ringPosX, cd.ringPosY, cd.ringPosZ);
        grp.rotation.set(0, cd.ringRotY, 0);
        grp.scale.set(0.95, 0.95, 0.95);
      }

      updateCarouselCornerUI(t);
    } else {
      // Accelerating Ring ("semakin cepat semakin bulat")
      const u = t - 34.00; // 0 to 3.0 seconds
      const deltaTheta = 0.38 * u + 0.60 * Math.pow(u, 2) + 0.0875 * Math.pow(u, 4);
      const baseTheta = 77.623 + 0.45 * 2.0 + 0.38 * 2.50;
      const ringTheta = baseTheta + deltaTheta;

      // Camera pulls in and tilts steeper for a dynamic high-angle circular vortex view
      const pAcc = Math.pow(u / 3.0, 1.5);
      const camY = (isVertical ? 580 : 480) + 100 * pAcc;
      const camZ = (isVertical ? 2100 : 1550) - (isVertical ? 250 : 170) * pAcc;
      globeCamera.position.set(0, camY, camZ);
      globeCamera.lookAt(0, 25, 0);

      // Ring radius tightens into rounder ribbon
      const curRadius = 580 - 65 * Math.pow(u / 3.0, 2);
      const curScale = 0.95 + 0.10 * (u / 3.0);

      for (let i = 0; i < cardData.length; i++) {
        const cd = cardData[i];
        const grp = cd.group;
        const px = curRadius * Math.sin(cd.ringAngle);
        const pz = curRadius * Math.cos(cd.ringAngle);
        grp.position.set(px, cd.ringPosY, pz);
        grp.rotation.set(0, cd.ringRotY, 0);
        grp.scale.set(curScale, curScale, curScale);
      }

      cardsGroup.rotation.set(0, ringTheta, 0);

      if (t >= 36.20) {
        const cornerFade = Math.max(0, 1 - (t - 36.20) / 0.80);
        if (elS3CarouselUI) elS3CarouselUI.style.opacity = cornerFade.toString();
      } else {
        if (elS3CarouselUI) elS3CarouselUI.style.opacity = "1";
      }
      updateCarouselCornerUI(t);
    }

    globeRenderer.render(globeScene, globeCamera);
    return;
  }

  // ========================================================
  // SCENE 4: SCATTERED EDITORIAL MOODBOARD (37.00s - 40.50s)
  // ZERO FADE: Seamless kinetic fly-through from 3D ring!
  // ========================================================
  if (t < 40.50) {
    elGlobeWrapper.style.opacity = "0";
    if (elS3CarouselUI) elS3CarouselUI.style.opacity = "0";
    if (elScenePinterest) {
      elScenePinterest.style.opacity = "0";
      elScenePinterest.style.transform = "translateY(0px)";
    }
    if (elSceneOverprint) elSceneOverprint.style.opacity = "0";
    if (elSceneKineticFinale) elSceneKineticFinale.style.opacity = "0";
    if (elSceneThanks) elSceneThanks.style.opacity = "0";
    if (elSceneCredits) elSceneCredits.style.opacity = "0";
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";

    // 100% Solid Opacity - NO FADE IN
    if (elSceneMoodboard) {
      elSceneMoodboard.style.opacity = "1";
      elSceneMoodboard.style.transform = "translateY(0px)";
    }
    elStage.style.backgroundColor = "#FFFFFF";

    // Physical elastic fly-in from outside screen (matching ring explosion trajectories)
    const settleProgress = Math.min(1.0, (t - 37.00) / 0.75);
    const easeOutBack = 1 + 1.8 * Math.pow(settleProgress - 1, 3) + 0.8 * Math.pow(settleProgress - 1, 2);
    const factor = settleProgress >= 1 ? 1 : Math.max(0, easeOutBack);

    mbScatterElements.forEach((item, idx) => {
      const floatX = Math.sin((t - 37.00) * 1.6 + idx * 0.7) * 4.5;
      const floatY = Math.cos((t - 37.00) * 1.4 + idx * 0.9) * 4.5;
      const curX = item.targetX + item.burstX * 1.2 * (1 - factor) + floatX;
      const curY = item.targetY + item.burstY * 1.2 * (1 - factor) + floatY;
      const curRot = item.rot + item.dRot * (1 - factor) + Math.sin((t - 37.00) * 1.2 + idx) * 0.6;
      item.el.style.transform = `translate(${curX}px, ${curY}px) rotate(${curRot}deg)`;
    });

    return;
  }

  // ========================================================
  // SCENE 5: PINTEREST MASONRY BOARD (40.50s - 46.00s)
  // ZERO FADE: Seamless continuous vertical push scroll from Moodboard!
  // ========================================================
  if (t < 46.00) {
    elGlobeWrapper.style.opacity = "0";
    if (elSceneOverprint) elSceneOverprint.style.opacity = "0";
    if (elSceneKineticFinale) elSceneKineticFinale.style.opacity = "0";
    if (elSceneThanks) elSceneThanks.style.opacity = "0";
    if (elSceneCredits) elSceneCredits.style.opacity = "0";
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";

    // Continuous Push Transition: 40.50s to 41.30s (0.80s smooth push)
    if (t < 41.30) {
      const pPush = (t - 40.50) / 0.80;
      const easedPush = pPush < 0.5 ? 4 * Math.pow(pPush, 3) : 1 - Math.pow(-2 * pPush + 2, 3) / 2;

      // Moodboard slides up out of view
      if (elSceneMoodboard) {
        elSceneMoodboard.style.opacity = "1";
        elSceneMoodboard.style.transform = `translateY(${-STAGE_HEIGHT * easedPush}px)`;
      }

      // Pinterest slides in from bottom directly beneath Moodboard
      if (elScenePinterest) {
        elScenePinterest.style.opacity = "1";
        elScenePinterest.style.transform = `translateY(${STAGE_HEIGHT * (1 - easedPush)}px)`;
      }
      elStage.style.backgroundColor = "#FFFFFF";
      return;
    }

    // After push, Moodboard is offscreen
    if (elSceneMoodboard) {
      elSceneMoodboard.style.opacity = "0";
      elSceneMoodboard.style.transform = `translateY(-${STAGE_HEIGHT}px)`;
    }

    // Pinterest is locked at top: 0 and scrolls downward continuously
    if (elScenePinterest) {
      elScenePinterest.style.opacity = "1";
      elScenePinterest.style.transform = "translateY(0px)";
    }
    elStage.style.backgroundColor = "#FFFFFF";

    // Downward Pinterest fast scroll (41.30s - 44.80s), then hold static (44.80s - 46.00s) as glitch background takes over
    const scrollProgress = Math.min(1.0, Math.max(0, (Math.min(44.80, t) - 41.30) / 3.50));
    const scrollY = 1180 * Math.pow(scrollProgress, 1.30);
    if (elPtTrack) elPtTrack.style.transform = `translateY(-${scrollY}px)`;

    return;
  }

  // ========================================================
  // SCENE 6: GLITCH + OVERPRINT DOUBLE TYPOGRAPHY (46.00s - 49.00s)
  // REPLACES CURTAINS: Zero opacity fade, visceral digital print takeover!
  // ========================================================
  if (t < 49.00) {
    if (elSceneMoodboard) elSceneMoodboard.style.opacity = "0";
    if (elScenePinterest) {
      // Pinterest remains active underneath during initial glitch slice takeover
      if (t < 46.30) {
        elScenePinterest.style.opacity = "1";
        const scrollY = 560 + 80 * ((t - 46.00) / 3.00);
        if (elPtTrack) elPtTrack.style.transform = `translateY(-${scrollY}px)`;
      } else {
        elScenePinterest.style.opacity = "0";
      }
    }
    if (elSceneOverprint) elSceneOverprint.style.opacity = "1";
    if (elOverprintHeroBox) elOverprintHeroBox.style.display = "flex";
    if (elOpBgPhoto) elOpBgPhoto.style.opacity = "1";
    if (elSceneKineticFinale) elSceneKineticFinale.style.opacity = "0";
    if (elSceneThanks) elSceneThanks.style.opacity = "0";
    if (elSceneCredits) elSceneCredits.style.opacity = "0";
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";

    const beat = OVERPRINT_SCENE_BEATS.find(b => t >= b.start && t < b.end) || OVERPRINT_SCENE_BEATS[OVERPRINT_SCENE_BEATS.length - 1];

    // Populate Overprint Plates ("Tulisan Double" - Image 1 style)
    if (elOpPlateRed) elOpPlateRed.textContent = beat.word;
    if (elOpPlateBlue) elOpPlateBlue.textContent = beat.word;
    if (elOpSubTitle) elOpSubTitle.textContent = beat.sub;
    if (elOpCaption) elOpCaption.textContent = beat.caption;

    // Dynamic Micro-Jitter for Overprint Misregistration
    const jitX = (Math.sin(t * 120.0) * 2.2);
    const jitY = (Math.cos(t * 140.0) * 1.4);
    if (elOpPlateRed) {
      elOpPlateRed.style.transform = `translate(${beat.offRed.x + jitX}px, ${beat.offRed.y + jitY}px)`;
    }
    if (elOpPlateBlue) {
      elOpPlateBlue.style.transform = `translate(${beat.offBlue.x - jitX}px, ${beat.offBlue.y - jitY}px)`;
    }

    // Punch scale on beat attack
    const beatP = (t - beat.start) / (beat.end - beat.start);
    const punch = 1.0 + 0.08 * (1.0 - Math.min(1.0, beatP * 3.5));
    if (elOverprintHeroBox) {
      elOverprintHeroBox.style.transform = `translate(-50%, -50%) scale(${punch})`;
    }

    // Background: Micro-Block Chunky Pixel Block Glitch (Image 2 style)
    const glitchIntensity = (t >= 48.25) ? 1.4 : 1.0;
    renderVirgilGlitch(t, glitchIntensity);

    return;
  }

  // ========================================================
  // SCENE 7: GIANT KINETIC 'THIS IS CREATIVE' (SCENE 1 LAYOUT + OVERPRINT STROBE 49.00s - 53.00s)
  // Background: Solo Portrait + Virgil Glitch + Rapid Color Strobe Flipping
  // ========================================================
  if (t < 53.00) {
    if (elSceneMoodboard) elSceneMoodboard.style.opacity = "0";
    if (elScenePinterest) elScenePinterest.style.opacity = "0";
    if (elSceneOverprint) elSceneOverprint.style.opacity = "1";
    if (elOverprintHeroBox) elOverprintHeroBox.style.display = "none";
    if (elOpBgPhoto) elOpBgPhoto.style.opacity = "0";
    if (elSceneKineticFinale) elSceneKineticFinale.style.opacity = "1";
    if (elSceneThanks) elSceneThanks.style.opacity = "0";
    if (elSceneCredits) elSceneCredits.style.opacity = "0";
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";

    const beat = FINALE_KINETIC_BEATS.find(b => t >= b.start && t < b.end) || FINALE_KINETIC_BEATS[FINALE_KINETIC_BEATS.length - 1];

    // Rapid Color Strobe Flipping
    if (elSceneOverprint) elSceneOverprint.style.backgroundColor = beat.bg;
    if (elStage) elStage.style.backgroundColor = beat.bg;

    // Corner badges matching Scene 1 typography layout
    const cornerColor = (beat.bg === '#FFFFFF') ? '#0A2BF5' : '#FFFFFF';
    [elFTagTL, elFTagTR, elFTagBL, elFTagBR].forEach(tag => {
      if (tag) tag.style.color = cornerColor;
    });

    // Background: Micro-Pixel Glitch pulsing with beat
    renderVirgilGlitch(t, 1.15, { primary: beat.pri, secondary: beat.sec });

    // Strict 4-Color Contrast Rules:
    // If bg is Blue (#0A2BF5), Red (#FF2E17), or Black (#000000) -> text is ALWAYS crisp White (#FFFFFF)
    // If bg is White (#FFFFFF) -> text is bold Red & Blue overprint
    let prefixPri, prefixSec, namePri, nameSec;
    if (beat.bg === '#0A2BF5') {
      prefixPri = '#FFFFFF';
      prefixSec = 'rgba(255, 255, 255, 0.45)';
      namePri   = '#FFFFFF';
      nameSec   = '#000000';
    } else if (beat.bg === '#FF2E17') {
      prefixPri = '#FFFFFF';
      prefixSec = 'rgba(255, 255, 255, 0.45)';
      namePri   = '#FFFFFF';
      nameSec   = '#000000';
    } else if (beat.bg === '#000000') {
      prefixPri = '#FFFFFF';
      prefixSec = '#0A2BF5';
      namePri   = '#FFFFFF';
      nameSec   = '#FF2E17';
    } else {
      // White Background (#FFFFFF)
      prefixPri = '#0A2BF5';
      prefixSec = '#FF2E17';
      namePri   = '#FF2E17';
      nameSec   = '#0A2BF5';
    }

    if (elFinalePrefixBlue) {
      elFinalePrefixBlue.textContent = beat.prefix;
      elFinalePrefixBlue.style.fontSize = beat.pSize;
      elFinalePrefixBlue.style.color = prefixPri;
      elFinalePrefixBlue.style.fontFamily = "'Michelangelus', serif";
    }
    if (elFinalePrefixRed) {
      elFinalePrefixRed.textContent = beat.prefix;
      elFinalePrefixRed.style.fontSize = beat.pSize;
      elFinalePrefixRed.style.color = prefixSec;
      elFinalePrefixRed.style.fontFamily = "'Michelangelus', serif";
    }

    if (elFinaleNameRed) {
      elFinaleNameRed.textContent = beat.name;
      elFinaleNameRed.style.fontSize = beat.nSize;
      elFinaleNameRed.style.color = namePri;
      elFinaleNameRed.style.fontFamily = "'Michelangelus', serif";
      elFinaleNameRed.style.letterSpacing = beat.space || '2px';
    }
    if (elFinaleNameBlue) {
      elFinaleNameBlue.textContent = beat.name;
      elFinaleNameBlue.style.fontSize = beat.nSize;
      elFinaleNameBlue.style.color = nameSec;
      elFinaleNameBlue.style.fontFamily = "'Michelangelus', serif";
      elFinaleNameBlue.style.letterSpacing = beat.space || '2px';
    }

        // Dynamic Layout Switching
    if (elFinaleBox) {
      elFinaleBox.className = beat.layout || 'layout-center';
      const beatP = (t - beat.start) / (beat.end - beat.start);
      const punchScale = (1 + 0.08 * (1 - Math.min(1.0, beatP * 3.0)));
      const isCentered = !elFinaleBox.classList.contains('layout-left') && !elFinaleBox.classList.contains('layout-right');
      elFinaleBox.style.transform = isCentered
        ? `translate(-50%, -50%) scale(${punchScale})`
        : `translateY(-50%) scale(${punchScale})`;
    }

    // Dynamic Misregistration Jitter for Scene 7
    const jitX = (Math.sin(t * 130.0) * 1.5);
    const jitY = (Math.cos(t * 150.0) * 1.0);
    if (elFinalePrefixBlue) elFinalePrefixBlue.style.transform = `translate(${-4 - jitX * 0.4}px, ${-2 - jitY * 0.4}px)`;
    if (elFinalePrefixRed) elFinalePrefixRed.style.transform = `translate(${4 + jitX * 0.4}px, ${2 + jitY * 0.4}px)`;
    if (elFinaleNameRed) elFinaleNameRed.style.transform = `translate(${8 + jitX}px, ${2 + jitY}px)`;
    if (elFinaleNameBlue) elFinaleNameBlue.style.transform = `translate(${-8 - jitX}px, ${-2 - jitY}px)`;

    return;
  }

  // ========================================================
  // SCENE 8: STATIC 'THANKS FOR UR ATTENTION' (53.00s - 55.50s)
  // ========================================================
  if (t < 55.50) {
    if (elSceneOverprint) elSceneOverprint.style.opacity = "0";
    if (elSceneKineticFinale) elSceneKineticFinale.style.opacity = "0";
    if (elSceneThanks) elSceneThanks.style.opacity = "1";
    if (elSceneCredits) elSceneCredits.style.opacity = "0";
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";
    elStage.style.backgroundColor = "#FFFFFF";
    return;
  }

  // ========================================================
  // SCENE 9: FADE TO BLACK + EDITED BY CREATIVE + GLITCH OUTRO (55.50s - 58.50s)
  // ========================================================
  if (elSceneOverprint) elSceneOverprint.style.opacity = "0";
  if (elSceneKineticFinale) elSceneKineticFinale.style.opacity = "0";
  if (elSceneThanks) elSceneThanks.style.opacity = "0";
  if (elSceneCredits) elSceneCredits.style.opacity = "1";

  if (t < 57.00) {
    elStage.style.backgroundColor = "#000000";
    if (elGlitchOverlay) elGlitchOverlay.style.opacity = "0";
    // Cycling names
    const credit = CREDITS_NAMES.find(c => t >= c.start && t < c.end) || CREDITS_NAMES[0];
    if (elCreditsName) elCreditsName.textContent = credit.name;
    return;
  }

  // Final Glitch Outro (57.00s - 58.50s)
  elStage.style.backgroundColor = "#000000";
  if (elGlitchOverlay) elGlitchOverlay.style.opacity = "1";
  renderVirgilGlitch(t, 2.0);
}

// ========================================================
// CORNER UI CONTROLLER: SLOW PHOTOS & RAPID KEYWORDS
// ========================================================
const PHOTO_PLAYLIST = Array.from({ length: 16 }, (_, i) => ({
  tl: {
    src: ALL_IMAGE_PATHS[(i * 2) % ALL_IMAGE_PATHS.length],
    caption: `CURATED // ${String(i + 1).padStart(2, '0')}`
  },
  tr: {
    src: ALL_IMAGE_PATHS[(i * 2 + 1) % ALL_IMAGE_PATHS.length],
    caption: `ARCHIVE // ${String(i + 1).padStart(2, '0')}`
  }
}));

const KEYWORDS_BL = [
  "creative", "archive", "direction", "anthology", "editorial", 
  "vision", "what?", "this?", "design", "portfolio"
];
const KEYWORDS_BR = [
  "direction", "editorial", "creative", "vision", "archive", 
  "portfolio", "this?", "what?", "anthology", "design"
];

function updateCarouselCornerUI(t) {
  // 1. Rapid Photo Displays with rich variety (Change every 0.45s)
  const photoIdx = Math.floor((t - 30.20) / 0.45) % PHOTO_PLAYLIST.length;
  const curPhoto = PHOTO_PLAYLIST[photoIdx];
  if (elS3PhotoTL && !elS3PhotoTL.src.endsWith(curPhoto.tl.src.replace('./', ''))) {
    elS3PhotoTL.src = curPhoto.tl.src;
  }
  if (elS3CaptionTL) elS3CaptionTL.textContent = curPhoto.tl.caption;

  if (elS3PhotoTR && !elS3PhotoTR.src.endsWith(curPhoto.tr.src.replace('./', ''))) {
    elS3PhotoTR.src = curPhoto.tr.src;
  }
  if (elS3CaptionTR) elS3CaptionTR.textContent = curPhoto.tr.caption;

  // 2. Rapid Keyword Video Displays (Change every 0.18s)
  const kwIndex = Math.floor((t - 30.20) / 0.18);
  const safeIdxBL = ((kwIndex % KEYWORDS_BL.length) + KEYWORDS_BL.length) % KEYWORDS_BL.length;
  const safeIdxBR = ((kwIndex % KEYWORDS_BR.length) + KEYWORDS_BR.length) % KEYWORDS_BR.length;

  if (elS3KeywordBL) elS3KeywordBL.textContent = KEYWORDS_BL[safeIdxBL];
  if (elS3KeywordBR) elS3KeywordBR.textContent = KEYWORDS_BR[safeIdxBR];
}

// Master GSAP Timeline
const masterTimeline = gsap.timeline({ paused: true });

masterTimeline.to({}, {
  duration: TOTAL_SCENE_DURATION,
  ease: "none",
  onUpdate: () => {
    updateScene(masterTimeline.time());
  }
});

// Ekspos global untuk Puppeteer render
window.__TOTAL_DURATION__ = TOTAL_SCENE_DURATION;
window.__SEEK__ = (timeInSeconds) => {
  masterTimeline.seek(timeInSeconds, false);
  updateScene(timeInSeconds);
};

// ========================================================
// MODE DETECTOR: PREVIEW VS RENDER
// ========================================================
const isRender = new URLSearchParams(window.location.search).get('mode') === 'render';

if (isRender) {
  document.body.classList.add('render-mode');
} else {
  function scaleStage() {
    const stage = document.getElementById('stage');
    if (!stage) return;
    const isVert = stage.classList.contains('aspect-9-16') || isVertical;
    const targetW = isVert ? 1080 : 1920;
    const targetH = isVert ? 1920 : 1080;
    const scale = Math.min((window.innerWidth - 60) / targetW, (window.innerHeight - 150) / targetH);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', scaleStage);
  scaleStage();

  const slider = document.getElementById('time-slider');
  const timeDisplay = document.getElementById('time-display');
  const btnPlay = document.getElementById('btn-play');
  const masterAudio = document.getElementById('master-audio');

  slider.max = TOTAL_SCENE_DURATION;

  let isPlaying = false;

  function togglePlay() {
    if (isPlaying) {
      masterTimeline.pause();
      if (masterAudio) masterAudio.pause();
      btnPlay.textContent = '▶ Play';
      isPlaying = false;
    } else {
      if (masterTimeline.time() >= TOTAL_SCENE_DURATION) {
        masterTimeline.seek(0);
        if (masterAudio) masterAudio.currentTime = 0;
      }
      const t = masterTimeline.time();
      if (masterAudio) {
        masterAudio.currentTime = t;
        masterAudio.play().catch(e => console.log('Audio autoplay blocked, click page first:', e));
      }
      masterTimeline.play();
      btnPlay.textContent = '⏸ Pause';
      isPlaying = true;
    }
  }

  btnPlay.addEventListener('click', togglePlay);

  masterTimeline.eventCallback('onUpdate', () => {
    const t = masterTimeline.time();
    slider.value = t;
    timeDisplay.textContent = `${t.toFixed(2)}s / ${TOTAL_SCENE_DURATION.toFixed(2)}s`;
    updateScene(t);
    // Keep audio synced if drifting more than 0.25s
    if (isPlaying && masterAudio && !masterAudio.paused) {
      if (Math.abs(masterAudio.currentTime - t) > 0.25) {
        masterAudio.currentTime = t;
      }
    }
    if (t >= TOTAL_SCENE_DURATION && isPlaying) {
      isPlaying = false;
      btnPlay.textContent = '▶ Play';
      if (masterAudio) masterAudio.pause();
    }
  });

  slider.addEventListener('input', (e) => {
    const t = parseFloat(e.target.value);
    masterTimeline.seek(t);
    if (masterAudio) {
      masterAudio.currentTime = t;
    }
    updateScene(t);
    timeDisplay.textContent = `${t.toFixed(2)}s / ${TOTAL_SCENE_DURATION.toFixed(2)}s`;
  });

  // Keyboard Shortcuts: Space for Play/Pause, Left/Right for Seek
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
      e.preventDefault();
      togglePlay();
    } else if (e.code === 'ArrowRight') {
      e.preventDefault();
      const nextTime = Math.min(TOTAL_SCENE_DURATION, masterTimeline.time() + 2);
      masterTimeline.seek(nextTime);
      if (masterAudio) masterAudio.currentTime = nextTime;
      slider.value = nextTime;
      updateScene(nextTime);
      timeDisplay.textContent = `${nextTime.toFixed(2)}s / ${TOTAL_SCENE_DURATION.toFixed(2)}s`;
    } else if (e.code === 'ArrowLeft') {
      e.preventDefault();
      const prevTime = Math.max(0, masterTimeline.time() - 2);
      masterTimeline.seek(prevTime);
      if (masterAudio) masterAudio.currentTime = prevTime;
      slider.value = prevTime;
      updateScene(prevTime);
      timeDisplay.textContent = `${prevTime.toFixed(2)}s / ${TOTAL_SCENE_DURATION.toFixed(2)}s`;
    }
  });

  // Safe Jump Buttons Binding
  function bindJump(id, time) {
    const btn = document.getElementById(id);
    if (btn) {
      btn.onclick = () => {
        masterTimeline.seek(time);
        slider.value = time;
        if (masterAudio) {
          masterAudio.currentTime = time;
        }
        updateScene(time);
        timeDisplay.textContent = `${time.toFixed(2)}s / ${TOTAL_SCENE_DURATION.toFixed(2)}s`;
      };
    }
  }

  bindJump('jump-s1', 0);
  bindJump('jump-s1-what', 8.75);
  bindJump('jump-s2-type', 10.90);
  bindJump('jump-s2-kinetic', 12.70);
  bindJump('jump-s2-zoom', 14.90);
  bindJump('jump-s2-morph', 16.50);
  bindJump('jump-s3-type', 22.00);
  bindJump('jump-s3-names', 23.40);
  bindJump('jump-s3-explode', 26.50);
  bindJump('jump-s3-assemble', 31.50);
  bindJump('jump-s3-fast-ring', 35.00);
  bindJump('jump-s4-moodboard', 37.00);
  bindJump('jump-s5-pinterest', 40.50);
  bindJump('jump-s6-curtains', 46.00);
  bindJump('jump-s7-this-is', 49.00);
  bindJump('jump-s8-thanks', 53.00);
  bindJump('jump-s9-credits', 55.50);

  updateScene(0);
}
