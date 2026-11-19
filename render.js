import puppeteer from 'puppeteer';
import { spawn, execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { CONFIG } from './config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function renderVideo() {
  const fps = 60;
  const isVertical = CONFIG.aspectRatio === '9:16';
  const width = isVertical ? 1080 : 1920;
  const height = isVertical ? 1920 : 1080;
  const outputFile = path.join(__dirname, isVertical ? 'output_raw_vertical.mp4' : 'output_raw.mp4');
  const masterAudioFile = path.join(__dirname, 'master_audio_mix.wav');
  const finalFile = path.join(__dirname, isVertical ? 'final_editorial_master_vertical.mp4' : 'final_editorial_master.mp4');

  console.log('🚀 Launching Headless Chromium with Hardware & GPU Acceleration (Direct3D 11 / Angle)...');
  console.log(`📐 Viewport Dimensions: ${width}x${height} (${isVertical ? '9:16 Vertical Mobile / Reels' : '16:9 Landscape Full HD'})`);
  const browser = await puppeteer.launch({
    headless: 'new',
    args: [
      '--enable-gpu',
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--allow-file-access-from-files',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--enable-gpu-rasterization',
      '--enable-zero-copy',
      '--use-gl=angle',
      '--use-angle=d3d11',
      '--enable-features=CanvasOopRasterization'
    ]
  });

  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });

  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
  page.on('pageerror', err => console.log('BROWSER ERROR:', err.toString()));

  const url = `file://${path.resolve(__dirname, 'index.html')}?mode=render${isVertical ? '&aspect=9:16' : ''}`;
  console.log(`🌐 Loading URL: ${url}`);
  await page.goto(url, { waitUntil: 'networkidle0' });

  // Wait until fonts and 3D scenes are completely initialized
  await page.evaluateHandle('document.fonts.ready');
  await page.waitForFunction(() => window.__SCENE_READY__ === true, { timeout: 15000 });

  // Get exact timeline duration from window.__TOTAL_DURATION__
  const duration = await page.evaluate(() => window.__TOTAL_DURATION__ || 58.50);
  const totalFrames = Math.ceil(duration * fps);
  console.log(`⏱️  Total Duration: ${duration.toFixed(2)}s (${totalFrames} frames @ ${fps}fps)`);

  // Spawn FFmpeg video encoding pipeline via stdin (CRF 16 visually lossless, 8 threads)
  console.log('🎬 Spawning FFmpeg high-throughput encoding stream...');
  const ffmpeg = spawn('ffmpeg', [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'mjpeg',
    '-r', `${fps}`,
    '-i', '-',
    '-c:v', 'libx264',
    '-preset', 'veryfast',
    '-crf', '16',
    '-threads', '8',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    outputFile
  ], {
    stdio: ['pipe', 'ignore', 'ignore']
  });

  const startTime = Date.now();

  for (let frame = 0; frame < totalFrames; frame++) {
    const currentTime = frame / fps;

    // Advance timeline to exact frame
    await page.evaluate((t) => window.__SEEK__(t), currentTime);

    // Capture hardware screenshot buffer
    const buffer = await page.screenshot({ type: 'jpeg', quality: 95 });

    // Stream directly to FFmpeg stdin with backpressure drain
    if (!ffmpeg.stdin.write(buffer)) {
      await new Promise(r => ffmpeg.stdin.once('drain', r));
    }

    if (frame % 30 === 0 || frame === totalFrames - 1) {
      const now = Date.now();
      const elapsedSec = (now - startTime) / 1000;
      const currentFps = ((frame + 1) / elapsedSec).toFixed(1);
      const remainingSec = Math.round((totalFrames - (frame + 1)) / (currentFps > 0 ? currentFps : 1));
      const pct = (((frame + 1) / totalFrames) * 100).toFixed(1);
      process.stdout.write(`\rRendering: ${pct}% [Frame ${frame + 1}/${totalFrames}] | Speed: ${currentFps} FPS | ETA: ${remainingSec}s  `);
    }
  }

  ffmpeg.stdin.end();

  await new Promise((resolve) => ffmpeg.on('close', resolve));
  await browser.close();

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\n\n🎉 Video frame rendering completed in ${elapsed}s!`);

  if (fs.existsSync(masterAudioFile)) {
    console.log('🎵 Muxing audio track with FFmpeg (master_audio_mix.wav)...');
    execSync(`ffmpeg -y -i "${outputFile}" -i "${masterAudioFile}" -c:v copy -c:a aac -b:a 320k -shortest "${finalFile}"`, { stdio: 'inherit' });
    console.log(`\n🎉 MASTER VIDEO COMPLETE! Output saved to:\n👉 ${finalFile}`);
    // Clean temporary video
    if (fs.existsSync(outputFile)) {
      try { fs.unlinkSync(outputFile); } catch (e) {}
    }
  } else {
    console.log(`\n⚠️ Master audio file not found. Raw video saved to:\n👉 ${outputFile}`);
  }
}

renderVideo().catch(console.error);
