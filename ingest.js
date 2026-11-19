/**
 * TEMA: The Edit Maker Agent - Autonomous Source Material Ingestion Engine
 * 
 * Ingests raw source materials:
 * - Local photo directories (--photos=<dir>)
 * - Uncut video footage (--video=<file>)
 * - Live website URLs (--url=<url>)
 * - Pure Surprise Me mode (--surprise)
 * 
 * Autonomously selects or generates an optimal template, maps media cards,
 * updates config.js, and optionally kicks off the master render.
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper: parse CLI arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    photos: null,
    video: null,
    url: null,
    surprise: false,
    template: null,
    aspect: null,
    vertical: false,
    horizontal: false,
    name: null,
    handle: null,
    render: false,
    help: false
  };

  for (const arg of args) {
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--surprise') options.surprise = true;
    else if (arg === '--render') options.render = true;
    else if (arg === '--vertical' || arg === '-v') {
      options.vertical = true;
      options.aspect = '9:16';
    } else if (arg === '--horizontal') {
      options.horizontal = true;
      options.aspect = '16:9';
    } else if (arg.startsWith('--photos=')) options.photos = arg.split('=')[1].replace(/^["']|["']$/g, '');
    else if (arg.startsWith('--video=')) options.video = arg.split('=')[1].replace(/^["']|["']$/g, '');
    else if (arg.startsWith('--url=')) options.url = arg.split('=')[1].replace(/^["']|["']$/g, '');
    else if (arg.startsWith('--template=')) options.template = arg.split('=')[1].replace(/^["']|["']$/g, '');
    else if (arg.startsWith('--aspect=')) options.aspect = arg.split('=')[1].replace(/^["']|["']$/g, '');
    else if (arg.startsWith('--name=')) options.name = arg.split('=')[1].replace(/^["']|["']$/g, '');
    else if (arg.startsWith('--handle=')) options.handle = arg.split('=')[1].replace(/^["']|["']$/g, '');
  }

  return options;
}

const TEMPLATE_IDS = [
  'editorial-cobalt',
  'monochrome-tokyo',
  'acid-cyber',
  'earth-bauhaus',
  'luxury-vogue',
  'swiss-international',
  'y2k-camcorder',
  'brutalist-hazard',
  'jpop-cyber-pv',
  'spring-editorial-pro',
  'vertical-reels-hype'
];

async function main() {
  const options = parseArgs();

  if (options.help) {
    console.log(`
========================================================================
     TEMA: THE EDIT MAKER AGENT - AUTONOMOUS INGESTION ENGINE          
========================================================================

Usage:
  node ingest.js [options]
  npm run ingest -- [options]
  npm run surprise

Options:
  --photos=<dir>        Ingest photos from directory into 3D globe & cards
  --video=<path>        Extract rhythmic keyframes from uncut video footage
  --url=<url>           Ingest palette and captures from a live website
  --surprise            Randomize template, typography, and aesthetic DNA
  --template=<id>       Force specific template (e.g. editorial-cobalt)
  --vertical, -v        Build 9:16 vertical video (Shorts / Reels / TikTok)
  --horizontal          Build 16:9 landscape video (YouTube standard)
  --name=<text>         Creator / Brand display name
  --handle=<text>       Creator / Brand social handle (e.g. @studio)
  --render              Immediately render 60 FPS master video after ingestion
  --help, -h            Show this help manual
`);
    process.exit(0);
  }

  console.log(`\n======================================================`);
  console.log(`🎬 TEMA: THE EDIT MAKER AGENT - INGESTION PIPELINE`);
  console.log(`======================================================`);

  // Target directory for ingested media assets
  const imageDir = path.join(__dirname, 'image');
  if (!fs.existsSync(imageDir)) fs.mkdirSync(imageDir, { recursive: true });

  const ingestedImages = [];

  // 1. Process Photos directory
  if (options.photos) {
    const photoPath = path.resolve(options.photos);
    if (!fs.existsSync(photoPath)) {
      console.error(`❌ Photos directory not found: ${photoPath}`);
      process.exit(1);
    }
    console.log(`📁 Scanning photo directory: ${photoPath}...`);
    const files = fs.readdirSync(photoPath).filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f));
    console.log(`   Found ${files.length} images.`);

    // Copy up to 30 photos into image/
    const takeCount = Math.min(files.length, 30);
    for (let i = 0; i < takeCount; i++) {
      const src = path.join(photoPath, files[i]);
      const destName = `ingested_photo_${String(i + 1).padStart(2, '0')}${path.extname(files[i])}`;
      const dest = path.join(imageDir, destName);
      fs.copyFileSync(src, dest);
      ingestedImages.push(`image/${destName}`);
    }
    console.log(`✅ Staged ${ingestedImages.length} photos into local image pipeline.`);
  }

  // 2. Process Video file
  if (options.video) {
    const videoPath = path.resolve(options.video);
    if (!fs.existsSync(videoPath)) {
      console.error(`❌ Video file not found: ${videoPath}`);
      process.exit(1);
    }
    console.log(`🎞️ Extracting rhythmic keyframes from video: ${videoPath}...`);
    try {
      // Extract 15 frames spaced across the video
      const outPattern = path.join(imageDir, 'video_frame_%02d.jpg');
      execSync(`ffmpeg -y -i "${videoPath}" -vf "fps=1/2,scale=1080:1350:force_original_aspect_ratio=increase,crop=1080:1350" -frames:v 20 "${outPattern}"`, { stdio: 'ignore' });
      const frames = fs.readdirSync(imageDir).filter(f => f.startsWith('video_frame_'));
      frames.forEach(f => ingestedImages.push(`image/${f}`));
      console.log(`✅ Extracted ${frames.length} keyframes from video footage.`);
    } catch (err) {
      console.warn(`⚠️ FFmpeg extraction notice: ${err.message}. Continuing with fallback cards.`);
    }
  }

  // 3. Process Website URL
  if (options.url) {
    console.log(`🌐 Ingesting live web experience from: ${options.url}...`);
    try {
      const puppeteer = (await import('puppeteer')).default;
      const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
      const page = await browser.newPage();
      await page.setViewport({ width: 1920, height: 1080 });
      await page.goto(options.url, { waitUntil: 'networkidle2', timeout: 30000 });

      const webDesktop = path.join(imageDir, 'web_desktop.png');
      const webMobile = path.join(imageDir, 'web_mobile.png');

      await page.screenshot({ path: webDesktop });
      await page.setViewport({ width: 414, height: 896 });
      await page.screenshot({ path: webMobile });
      await browser.close();

      ingestedImages.push('image/web_desktop.png', 'image/web_mobile.png');
      console.log(`✅ Captured desktop and mobile viewports from ${options.url}.`);

      if (!options.name) {
        try {
          const urlObj = new URL(options.url);
          options.name = urlObj.hostname.replace(/^www\./, '').toUpperCase();
          options.handle = `@${urlObj.hostname.replace(/^www\./, '').split('.')[0]}`;
        } catch (_) {}
      }
    } catch (err) {
      console.warn(`⚠️ URL screenshot notice: ${err.message}`);
    }
  }

  // 4. Surprise Me Template Selection
  let chosenTemplate = options.template;
  if (!chosenTemplate) {
    if (options.surprise || (!options.photos && !options.video && !options.url)) {
      chosenTemplate = TEMPLATE_IDS[Math.floor(Math.random() * TEMPLATE_IDS.length)];
      console.log(`🎲 [Surprise Me] Randomly selected template: ${chosenTemplate}`);
    } else if (options.vertical) {
      chosenTemplate = 'vertical-reels-hype';
    } else {
      chosenTemplate = 'editorial-cobalt';
    }
  }

  // 5. Apply chosen template via variant.js
  let variantCmd = `node variant.js --template=${chosenTemplate}`;
  if (options.aspect) variantCmd += ` --aspect=${options.aspect}`;
  else if (options.vertical) variantCmd += ` --vertical`;
  else if (options.horizontal) variantCmd += ` --horizontal`;

  if (options.name) variantCmd += ` --name="${options.name}"`;
  if (options.handle) variantCmd += ` --handle="${options.handle}"`;

  console.log(`\n⚙️ Compiling project configuration...`);
  execSync(variantCmd, { stdio: 'inherit' });

  // 6. If images were ingested, update config.js with the new media list
  if (ingestedImages.length > 0) {
    console.log(`🖼️ Wiring ${ingestedImages.length} ingested assets into config.js...`);
    const configPath = path.join(__dirname, 'config.js');
    let configContent = fs.readFileSync(configPath, 'utf8');

    // Replace cards with ingested images
    const newCardsCode = ingestedImages.slice(0, 16).map((img, idx) => {
      const titles = ['ARCHIVE', 'STUDIO', 'SYSTEM', 'KINETIC', 'EDITORIAL', 'COLLECTION', 'VISION', 'SERIES'];
      const sub = ['TOKYO', 'BERLIN', 'LONDON', 'PARIS', 'NEW YORK', 'BASEL', 'MILANO', 'KYOTO'];
      return `    {
      "id": ${idx + 1},
      "image": "${img.replace(/\\/g, '/')}",
      "title": "${titles[idx % titles.length]} 0${idx + 1}",
      "subtitle": "${sub[idx % sub.length]} // 2026",
      "year": "2026"
    }`;
    }).join(',\n');

    configContent = configContent.replace(/"cards":\s*\[[\s\S]*?\](?=,\s*"typography"|,\s*"moodboard")/, `"cards": [\n${newCardsCode}\n  ]`);
    fs.writeFileSync(configPath, configContent, 'utf8');
    console.log(`✅ Ingested assets successfully mapped to 3D Sphere & Carousel cards!`);
  }

  console.log(`\n======================================================`);
  console.log(`🎉 INGESTION COMPLETE: Ready for Preview & Render!`);
  console.log(`======================================================`);
  console.log(`Preview  : npm start (open http://localhost:3000)`);
  console.log(`Render   : npm run render (or npm run render:vertical)`);

  if (options.render) {
    console.log(`\n🚀 --render flag detected: Launching Puppeteer master render now...`);
    execSync(`node render.js`, { stdio: 'inherit' });
  }
}

main().catch(err => {
  console.error(`❌ Ingestion failed:`, err);
  process.exit(1);
});
