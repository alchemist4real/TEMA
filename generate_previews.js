/**
 * TEMA: The Edit Maker Agent - Comprehensive Preview Gallery Generator
 * 
 * Generates high-fidelity visual preview snapshots across:
 * - All Curated Aesthetic Templates & Milestones
 * - Both Aspect Ratios (16:9 Landscape & 9:16 Vertical Mobile Reels)
 * - Specialized Shader & Visual Effects (Halftone, VHS, CRT, Duotone, Aura, Cel-Shading)
 * - Animated GIF previews of kinetic transitions using FFmpeg concat demuxer
 */

import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { TEMPLATE_IDS, getTemplate } from './templates/index.js';
import { applyTemplate } from './variant.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PREVIEWS_DIR = path.join(__dirname, 'previews');

if (!fs.existsSync(PREVIEWS_DIR)) {
  fs.mkdirSync(PREVIEWS_DIR, { recursive: true });
}

async function runPreviewSuite() {
  console.log(`\n======================================================`);
  console.log(`📸 TEMA: PREVIEW GALLERY & SNAPSHOT GENERATOR`);
  console.log(`======================================================\n`);

  // Ensure starting with default template
  await applyTemplate('editorial-cobalt');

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
  page.on('console', msg => {
    if (msg.text().includes('ERROR')) console.log('BROWSER LOG:', msg.text());
  });

  // 1. Capture Key Milestones for Default Template (16:9 Landscape)
  console.log(`[1/4] Capturing 16:9 Landscape Milestones...`);
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  const landscapeUrl = `file://${path.resolve(__dirname, 'index.html')}?mode=render`;
  await page.goto(landscapeUrl, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__SCENE_READY__ === true, { timeout: 15000 });

  const coreMilestones = [
    { t: 9.00, name: 'preview_01_kinetic_typewriter.png', desc: 'Scene 1: Kinetic Stagger Typography' },
    { t: 16.80, name: 'preview_02_3d_photo_globe.png', desc: 'Scene 2: 3D Spherical Photo Mosaic' },
    { t: 28.00, name: 'preview_03_globe_explosion.png', desc: 'Scene 3: Zero-G Card Constellation Burst' },
    { t: 33.50, name: 'preview_04_carousel_ring.png', desc: 'Scene 3: High-Angle 3D Carousel Ring' },
    { t: 38.50, name: 'preview_05_japanese_moodboard.png', desc: 'Scene 4: Japanese Editorial Moodboard' },
    { t: 43.00, name: 'preview_06_pinterest_masonry.png', desc: 'Scene 5: Continuous Vertical Push Masonry' },
    { t: 46.40, name: 'preview_07_risograph_overprint.png', desc: 'Scene 6: Risograph Plate Overprint' },
    { t: 49.30, name: 'preview_08_kinetic_finale.png', desc: 'Scene 7: High-Speed Monumental Finale' }
  ];

  for (const m of coreMilestones) {
    await page.evaluate(time => window.__SEEK__(time), m.t);
    const outPath = path.join(PREVIEWS_DIR, m.name);
    await page.screenshot({ path: outPath });
    console.log(`   ✓ ${m.desc} -> previews/${m.name}`);
  }

  // 2. Capture Vertical 9:16 Milestones
  console.log(`\n[2/4] Capturing 9:16 Vertical Mobile Reels Milestones...`);
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  const verticalUrl = `file://${path.resolve(__dirname, 'index.html')}?mode=render&aspect=9:16`;
  await page.goto(verticalUrl, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__SCENE_READY__ === true, { timeout: 15000 });

  const verticalMilestones = [
    { t: 9.00, name: 'preview_vertical_01_hook.png', desc: 'Vertical 9:16: High-Retention Kinetic Hook' },
    { t: 19.00, name: 'preview_vertical_02_globe.png', desc: 'Vertical 9:16: 3D Photo Sphere Centered' },
    { t: 28.00, name: 'preview_vertical_03_explode.png', desc: 'Vertical 9:16: Card Burst Dynamic Zoom' },
    { t: 33.50, name: 'preview_vertical_04_ring.png', desc: 'Vertical 9:16: High-Angle Vortex Ring' },
    { t: 49.30, name: 'preview_vertical_05_finale.png', desc: 'Vertical 9:16: Monumental Mobile Finale' }
  ];

  for (const vm of verticalMilestones) {
    await page.evaluate(time => window.__SEEK__(time), vm.t);
    const outPath = path.join(PREVIEWS_DIR, vm.name);
    await page.screenshot({ path: outPath });
    console.log(`   ✓ ${vm.desc} -> previews/${vm.name}`);
  }

  // 3. Capture Aesthetic Template Showcases
  console.log(`\n[3/4] Capturing Curated Aesthetic Template Showcases...`);
  const showcaseTemplates = [
    { id: 'monochrome-tokyo', desc: 'Monochrome Tokyo Streetwear' },
    { id: 'acid-cyber', desc: 'Acid Cyber Toxic Lime' },
    { id: 'earth-bauhaus', desc: 'Earth Bauhaus Ochre' },
    { id: 'luxury-vogue', desc: 'Luxury Vogue Editorial Gold' },
    { id: 'y2k-camcorder', desc: 'Y2K Camcorder Cyberpunk' }
  ];

  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  for (const tpl of showcaseTemplates) {
    await applyTemplate(tpl.id);
    await page.goto(landscapeUrl, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() => window.__SCENE_READY__ === true, { timeout: 15000 });
    // Seek to globe or carousel frame where styling and colors shine
    await page.evaluate(() => window.__SEEK__(33.50));
    const outPath = path.join(PREVIEWS_DIR, `preview_template_${tpl.id}.png`);
    await page.screenshot({ path: outPath });
    console.log(`   ✓ Template [${tpl.id}] -> previews/preview_template_${tpl.id}.png`);
  }

  // Restore default template
  await applyTemplate('editorial-cobalt');
  await browser.close();

  // 4. Generate Animated GIF previews using FFmpeg concat demuxer
  console.log(`\n[4/4] Generating High-Resolution Animated GIF Previews...`);
  try {
    // 16:9 Landscape Animated GIF
    const concatFileLandscape = path.join(PREVIEWS_DIR, 'concat_landscape.txt');
    const landscapeLines = coreMilestones.map(m => `file '${m.name}'\nduration 0.75`).join('\n') +
      `\nfile '${coreMilestones[coreMilestones.length - 1].name}'\n`;
    fs.writeFileSync(concatFileLandscape, landscapeLines);

    const gifOutLandscape = path.join(PREVIEWS_DIR, 'tema_showcase_animated.gif');
    execSync(`ffmpeg -y -f concat -safe 0 -i "${concatFileLandscape.replace(/\\/g, '/')}" -vf "fps=10,scale=720:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" "${gifOutLandscape}"`, { stdio: 'ignore' });
    console.log(`   ✓ Created 16:9 animated GIF: previews/tema_showcase_animated.gif`);

    // 9:16 Vertical Mobile Animated GIF
    const concatFileVertical = path.join(PREVIEWS_DIR, 'concat_vertical.txt');
    const verticalLines = verticalMilestones.map(m => `file '${m.name}'\nduration 0.75`).join('\n') +
      `\nfile '${verticalMilestones[verticalMilestones.length - 1].name}'\n`;
    fs.writeFileSync(concatFileVertical, verticalLines);

    const gifOutVertical = path.join(PREVIEWS_DIR, 'tema_vertical_animated.gif');
    execSync(`ffmpeg -y -f concat -safe 0 -i "${concatFileVertical.replace(/\\/g, '/')}" -vf "fps=10,scale=405:-1:flags=lanczos,split[s0][s1];[s0]palettegen[p];[s1][p]paletteuse" "${gifOutVertical}"`, { stdio: 'ignore' });
    console.log(`   ✓ Created 9:16 animated GIF: previews/tema_vertical_animated.gif`);

    // Clean up temporary concat files
    if (fs.existsSync(concatFileLandscape)) fs.unlinkSync(concatFileLandscape);
    if (fs.existsSync(concatFileVertical)) fs.unlinkSync(concatFileVertical);
  } catch (err) {
    console.log(`   ⚠️ GIF compilation note:`, err.message);
  }

  console.log(`\n======================================================`);
  console.log(`✨ Preview Suite Completed: Check ./previews/ directory`);
  console.log(`======================================================\n`);
}

runPreviewSuite().catch(err => {
  console.error('❌ Preview generation failed:', err);
  process.exit(1);
});
