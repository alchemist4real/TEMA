import puppeteer from 'puppeteer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { CONFIG } from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function captureSnapshots() {
  const isVertical = CONFIG.aspectRatio === '9:16';
  const width = isVertical ? 1080 : 1920;
  const height = isVertical ? 1920 : 1080;
  const snapshotsDir = path.join(__dirname, isVertical ? 'snapshots_vertical' : 'snapshots');
  if (!fs.existsSync(snapshotsDir)) {
    fs.mkdirSync(snapshotsDir, { recursive: true });
  }

  console.log(`📸 Capturing snapshots with Aspect Ratio: ${CONFIG.aspectRatio || '16:9'} (${width}x${height})...`);
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--allow-file-access-from-files', '--enable-webgl', '--use-gl=angle']
  });

  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });

  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR STACK:', err.stack || err.toString()));

  const url = `file://${path.resolve(__dirname, 'index.html')}?mode=render${isVertical ? '&aspect=9:16' : ''}`;
  console.log(`Loading URL: ${url}`);
  await page.goto(url, { waitUntil: 'networkidle0' });

  await page.evaluateHandle('document.fonts.ready');
  await page.waitForFunction(() => window.__SCENE_READY__ === true, { timeout: 15000 });

  const snapshots = [
    { time: 2.00, file: 'snap_s1_typewriter_intro.png' },
    { time: 9.00, file: 'snap_s1_kinetic_what.png' },
    { time: 11.50, file: 'snap_s2_editorial_is_this.png' },
    { time: 12.80, file: 'snap_s2_kinetic_this.png' },
    { time: 15.80, file: 'snap_s2_hd_focus_dot.png' },
    { time: 16.80, file: 'snap_s2_globe_morph.png' },
    { time: 19.00, file: 'snap_s2_globe_beat_bg.png' },
    { time: 24.00, file: 'snap_s3_globe_flanking.png' },
    { time: 28.00, file: 'snap_s3_globe_explode.png' },
    { time: 33.50, file: 'snap_s3_3d_carousel_ring.png' },
    { time: 38.50, file: 'snap_s4_japanese_moodboard.png' },
    { time: 43.00, file: 'snap_s5_pinterest_masonry.png' },
    { time: 46.40, file: 'snap_s6_risograph_overprint.png' },
    { time: 49.30, file: 'snap_s7_kinetic_finale.png' },
    { time: 54.00, file: 'snap_s8_thanks_card.png' },
    { time: 56.50, file: 'snap_s9_outro_credits.png' },
    { time: 58.20, file: 'snap_s9_glitch_loop.png' }
  ];

  for (const s of snapshots) {
    const outPath = path.join(snapshotsDir, s.file);
    console.log(`Capturing frame at ${s.time}s -> snapshots/${s.file}...`);
    await page.evaluate((t) => window.__SEEK__(t), s.time);
    await new Promise(r => setTimeout(r, 80));
    await page.screenshot({ path: outPath });
  }

  await browser.close();
  console.log('All snapshots captured successfully in ./snapshots/!');
}

captureSnapshots().catch(console.error);
