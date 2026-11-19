/**
 * TEMA: Comprehensive Animated GIF Generator for All Effects & Animations
 * 
 * Generates frame-by-frame animated GIFs for every single GitHub-curated effect,
 * word bank animation, 3D dynamics, and shaders.
 */

import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PREVIEWS_DIR = path.join(__dirname, 'previews');
const TEMP_DIR = path.join(__dirname, 'temp_gif_frames');

if (!fs.existsSync(PREVIEWS_DIR)) fs.mkdirSync(PREVIEWS_DIR, { recursive: true });
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR, { recursive: true });

function cleanTempDir() {
  if (fs.existsSync(TEMP_DIR)) {
    const files = fs.readdirSync(TEMP_DIR);
    for (const f of files) fs.unlinkSync(path.join(TEMP_DIR, f));
  }
}

async function renderGifFromFrames(page, renderFrameFn, totalFrames, fps, outGifPath) {
  cleanTempDir();
  const framePaths = [];

  for (let i = 0; i < totalFrames; i++) {
    const t = i / fps;
    await renderFrameFn(t, i);
    const frameFile = `frame_${String(i).padStart(3, '0')}.png`;
    const framePath = path.join(TEMP_DIR, frameFile);
    await page.screenshot({ path: framePath });
    framePaths.push(frameFile);
  }

  // Create concat file for FFmpeg
  const concatPath = path.join(TEMP_DIR, 'concat.txt');
  const frameDuration = (1 / fps).toFixed(3);
  const concatContent = framePaths.map(f => `file '${f}'\nduration ${frameDuration}`).join('\n') +
    `\nfile '${framePaths[framePaths.length - 1]}'\n`;
  fs.writeFileSync(concatPath, concatContent);

  // Compile high-quality animated GIF using palettegen + paletteuse
  const ffmpegCmd = `ffmpeg -y -f concat -safe 0 -i "${concatPath.replace(/\\/g, '/')}" -vf "fps=${fps},scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" "${outGifPath}"`;
  execSync(ffmpegCmd, { stdio: 'ignore' });
  cleanTempDir();
}

async function generateAllGifs() {
  console.log(`\n======================================================`);
  console.log(`🎬 TEMA: ALL ANIMATIONS & GITHUB EFFECTS GIF GENERATOR`);
  console.log(`======================================================\n`);

  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--enable-gpu',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--allow-file-access-from-files',
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=d3d11'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 640, height: 360, deviceScaleFactor: 1 });

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));

  // ==========================================================================
  // PART 1: STANDALONE EFFECTS & WORD ANIMATIONS (anim_harness.html)
  // ==========================================================================
  console.log(`\n--- PART 1: STANDALONE EFFECTS & WORD ANIMATIONS ---`);
  const harnessUrl = `file://${path.resolve(__dirname, 'anim_harness.html')}`;
  await page.goto(harnessUrl, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__READY__ === true, { timeout: 15000 });

  const standaloneEffects = [
    {
      id: 'word_decoder',
      file: 'anim_word_decoder.gif',
      desc: 'Word Bank & Katakana/Matrix Scrambler Decoder',
      duration: 2.0, fps: 12
    },
    {
      id: 'ai_aura',
      file: 'anim_ai_aura_saber.gif',
      desc: 'AI Aura, Phonk Ki Flames & Neon Saber Glow',
      duration: 2.0, fps: 12
    },
    {
      id: 'illustrated_cel',
      file: 'anim_illustrated_cel.gif',
      desc: 'Raw-to-Illustrated Manga Ink & 12fps Line Boil',
      duration: 2.0, fps: 12
    },
    {
      id: 'scribble_doodles',
      file: 'anim_scribble_doodles.gif',
      desc: 'Basquiat Street Crowns, Floating Halo & Bursts',
      duration: 2.0, fps: 12
    },
    {
      id: 'vhs_tape',
      file: 'anim_vhs_tape_glitch.gif',
      desc: 'Analog VHS Tracking, Head Switching & Camcorder OSD',
      duration: 2.0, fps: 12
    },
    {
      id: 'crt_phosphor',
      file: 'anim_crt_phosphor.gif',
      desc: 'Sony Trinitron Aperture Grille & CRT Curvature',
      duration: 2.0, fps: 12
    },
    {
      id: 'halftone_dots',
      file: 'anim_halftone_dots.gif',
      desc: 'Screenprint Risograph Halftone Dot Rasterization',
      duration: 2.0, fps: 12
    },
    {
      id: 'duotone_lut',
      file: 'anim_duotone_lut.gif',
      desc: 'High-Contrast 256-LUT Duotone Gradient Mapping',
      duration: 2.0, fps: 12
    },
    {
      id: 'gl_transition',
      file: 'anim_gl_transition.gif',
      desc: 'GLSL Directional Warp & Seam Light Transition',
      duration: 2.0, fps: 12
    }
  ];

  for (const eff of standaloneEffects) {
    const totalFrames = Math.round(eff.duration * eff.fps);
    const outPath = path.join(PREVIEWS_DIR, eff.file);
    process.stdout.write(`Rendering [${eff.id}] -> previews/${eff.file}... `);
    await renderGifFromFrames(page, async (t) => {
      await page.evaluate((mode, time) => window.__RENDER_FRAME__(mode, time), eff.id, t);
    }, totalFrames, eff.fps, outPath);
    console.log(`✓ Done (${(fs.statSync(outPath).size / 1024).toFixed(0)} KB)`);
  }

  // ==========================================================================
  // PART 2: THREE.JS 3D SCENES & TIMELINE TYPOGRAPHY (index.html)
  // ==========================================================================
  console.log(`\n--- PART 2: THREE.JS 3D SCENES & KINETIC TYPOGRAPHY ---`);
  await page.setViewport({ width: 960, height: 540, deviceScaleFactor: 1 });
  const indexUrl = `file://${path.resolve(__dirname, 'index.html')}?mode=render`;
  await page.goto(indexUrl, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__SCENE_READY__ === true, { timeout: 15000 });

  const timelineScenes = [
    {
      name: 'anim_kinetic_typewriter.gif',
      desc: 'Scene 1: Kinetic Typewriter & Stagger Character Reveal',
      startT: 7.0, duration: 2.2, fps: 12
    },
    {
      name: 'anim_3d_globe_explosion.gif',
      desc: 'Scene 3: 3D Photo Sphere Detonating into Zero-G Cards',
      startT: 26.5, duration: 2.2, fps: 12
    },
    {
      name: 'anim_3d_carousel_ring.gif',
      desc: 'Scene 3: High-Angle Centrifugal 3D Vortex Ring',
      startT: 31.8, duration: 2.2, fps: 12
    },
    {
      name: 'anim_risograph_overprint.gif',
      desc: 'Scene 6: Risograph Plate Overprint & Color Shifting',
      startT: 45.4, duration: 2.0, fps: 12
    },
    {
      name: 'anim_word_strobe_finale.gif',
      desc: 'Scene 7: Monumental Word Bank Strobe Finale',
      startT: 48.2, duration: 2.0, fps: 12
    }
  ];

  for (const sc of timelineScenes) {
    const totalFrames = Math.round(sc.duration * sc.fps);
    const outPath = path.join(PREVIEWS_DIR, sc.name);
    process.stdout.write(`Rendering [${sc.name}] -> previews/${sc.name}... `);
    await renderGifFromFrames(page, async (t) => {
      const currentT = sc.startT + t;
      await page.evaluate(time => window.__SEEK__(time), currentT);
    }, totalFrames, sc.fps, outPath);
    console.log(`✓ Done (${(fs.statSync(outPath).size / 1024).toFixed(0)} KB)`);
  }

  await browser.close();

  // Clean up temp directory
  if (fs.existsSync(TEMP_DIR)) {
    cleanTempDir();
    fs.rmdirSync(TEMP_DIR);
  }

  console.log(`\n======================================================`);
  console.log(`✨ All ${standaloneEffects.length + timelineScenes.length} Animated Effect GIFs Successfully Generated!`);
  console.log(`======================================================\n`);
}

generateAllGifs().catch(err => {
  console.error('❌ Failed generating animated GIFs:', err);
  process.exit(1);
});
