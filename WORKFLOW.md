# TEMA Editorial Video Workflow Specification

**TEMA (The Edit Maker Agent)** follows a strict, battle-tested 7-stage programmatic video pipeline. Every stage is 100% deterministic, audio-reactive, and frame-accurate.

```
+-----------------------------------------------------------------------------------+
|                           TEMA PRODUCTION PIPELINE                                |
+-----------------------------------------------------------------------------------+
|  [01] INGESTION & TEMPLATE SELECTION                                              |
|       Select aesthetic template or pass raw materials (`node ingest.js`)          |
|                                                                                   |
|  [02] AUDIO TIME-MAPPING & BEAT SYNCHRONIZATION                                   |
|       Generate/sync voiceover, drum hits, risers, bass drops (`build_master_audio.py`)|
|                                                                                   |
|  [03] KINETIC EDITORIAL TYPOGRAPHY                                                |
|       Harmonic spring physics ($m, k, c, \zeta$), shockwave punches, typewriters  |
|                                                                                   |
|  [04] 3D PHOTOSPHERE & CONSTELLATION DYNAMICS                                     |
|       Zoom into dot -> 3D Globe -> Explosion -> High-Angle Carousel Ring          |
|                                                                                   |
|  [05] 2D MOODBOARD & CONTINUOUS PUSH MASONRY                                      |
|       Zero-fade dynamic card morph -> Pinterest push scroll                       |
|                                                                                   |
|  [06] RISOGRAPH OVERPRINT & POST-PROCESSING                                       |
|       Screenprint halftone dot shader, chromatic aberration, GLSL transitions     |
|                                                                                   |
|  [07] HEADLESS MASTER RENDERING & REMUX                                           |
|       Puppeteer frame-by-frame snapshot seeking + FFmpeg 60 FPS ProRes/H.264 mux  |
+-----------------------------------------------------------------------------------+
```

---

## Stage 1: Ingestion & Template Selection
1. Run `npm run template:list` to preview all 11 curated aesthetic styles.
2. Choose a template or create a custom variant:
   ```bash
   # Select Swiss Editorial (16:9 Landscape)
   npm run template:editorial

   # Or select Mobile Reels / TikTok (9:16 Vertical)
   npm run template:hype
   # or
   npm run template:vertical
   ```
3. Custom overrides can be supplied via CLI:
   ```bash
   node variant.js --template=luxury-vogue --name="VIVIENNE MOREAU" --handle="@viviennemoreau"
   ```

---

## Stage 2: Audio Synthesis & Beat Alignment
TEMA locks every visual transition to exact acoustic transients:
- **Audio Builder**: `build_master_audio.py` synthesizes or combines:
  - Voiceover track (`audio/audio_master.mp3`)
  - Mechanical typewriter clicks (Scene 1)
  - Sub-bass risers and impact booms (Scene 2-3 transition)
  - Dynamic 120/128 BPM electronic percussion (Scene 4-7)
  - Vinyl noise and CRT hum
- Outputs uncompressed broadcast-grade audio: `master_audio_mix.wav` (48kHz, 16-bit stereo).
- All timeline seeking in `scenes.js` coordinates strictly with timestamps from `AUDIO_SYNC_REPORT.md`.

---

## Stage 3: Kinetic Typography & Spring Dynamics
- Driven by `effects/kinetic_typography.js`.
- Utilizes closed-form damped harmonic oscillator math ($m x'' + c x' + k (x - 1) = 0$).
- High-velocity punchlines utilize `calculateShockwaveText(progress)` with perimeter glow.
- Letter stagger and dynamic line wrapping automatically avoid horizontal clipping on 9:16 vertical mobile screens.

---

## Stage 4: 3D Photosphere & Constellation Ring
- Handled by Three.js in `scenes.js`.
- **Phase A (0.0s - 16.5s)**: 2D vector dot of the letter 'i' morphs seamlessly into a 3D textured sphere at $Z = CAM\_BASE\_Z$.
- **Phase B (16.5s - 26.5s)**: Rotating 3D photo globe with floating editorial badge cards.
- **Phase C (26.5s - 29.5s)**: High-speed explosion where cards burst outward into zero-g dispersion while camera accelerates forward.
- **Phase D (29.5s - 36.5s)**: Cards magnetically self-assemble into a rotating 3D high-angle carousel ring.

---

## Stage 5: Zero-Fade Push Transitions
- **Phase A (36.5s - 40.5s)**: 3D carousel ring morphs into a flat Japanese editorial moodboard.
- **Phase B (40.5s - 46.0s)**: Continuous vertical push-scroll transition from the moodboard directly into a Pinterest masonry board without cross-dissolves or black frames.

---

## Stage 6: Tactile Print & GLSL Shaders
- Screen-space silk-screen halftone shader (`effects/halftone.js`):
  - Calibrated dot diameters (`2.5px - 5.0px`) and raster screen angles (`15° - 90°`).
  - Duotone plates with risograph overprint blending (`mix-blend-mode: multiply`).
- GLSL transitions (`effects/gl_transitions.js`):
  - Warp, cross-zoom, displacement, and ripple transitions at scene boundaries.

---

## Stage 7: Deterministic Headless Master Render
- Executed via `node render.js` (or `npm run render`).
- Launch arguments:
  ```bash
  # Render default 16:9 Landscape master:
  npm run render

  # Render 9:16 Vertical Reels/Shorts master:
  npm run render:vertical
  ```
- **How it renders**:
  1. Puppeteer launches Chromium with ANGLE WebGL enabled.
  2. Sets viewport to `1920x1080` (or `1080x1920` in vertical mode).
  3. Steps through the timeline frame-by-frame at 60 FPS via `window.__SEEK__(t)`.
  4. Pipes raw PNG buffers directly into FFmpeg stdin.
  5. Remuxes video with `master_audio_mix.wav` in a single pass with zero compression artifacts.
  6. Outputs `final_editorial_master.mp4` or `final_editorial_master_vertical.mp4`.
