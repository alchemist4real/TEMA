# TEMA: THE EDIT MAKER AGENT

> **Kinetic Editorial Video Synthesis & Automated Editing Agent Engine**  
> *Transform raw footage, photo dumps, web snapshots, and code assets into broadcast-grade 1080p 60 FPS editorial motion graphics.*

---

## 🚀 Overview

**TEMA (The Edit Maker Agent)** is an autonomous, code-driven video synthesis and editing agent engine. It bridges Swiss International editorial typography, Japanese neo-noir styling, procedural 3D WebGL (Three.js), and high-throughput headless browser rendering (Puppeteer + FFmpeg).

Whether operated interactively by a human creator or invoked autonomously by AI agent harnesses (**Google Antigravity, OpenAI Codex, Claude Code, Claude Cowork, or Claude Chat**), TEMA can digest unedited, raw source materials and synthesize synchronized, rhythmically locked, broadcast-ready videos in both **16:9 Landscape** and **9:16 Vertical Mobile Reels / TikTok** formats.

---

## 🌟 Key Capabilities

- 🤖 **Autonomous "Surprise Me" Ingestion:** Feed raw photos, uncut video, live web URLs, code screenshots, or voiceovers. TEMA auto-detects visual entropy, rolls thematic word chains, and builds a complete film.
- 📐 **Dual Native Aspect Ratios:** Seamlessly renders 16:9 Landscape Full HD (`1920x1080`) for YouTube/desktop and 9:16 Vertical (`1080x1920`) with mobile safe-zones for Reels, Shorts, and TikTok.
- 🎨 **11 Curated Aesthetic Templates:** Production-ready art directions ranging from Swiss Cobalt to Tokyo Noir, Acid Cyber, Warm Bauhaus, Luxury Vogue, and Y2K Camcorder.
- ⚡ **15-Module Shaders & Effects Suite:** 100% deterministic WebGL and Canvas2D effects including AI Aura, Cel-Shaded Manga, Scribble Doodles, Retro CRT, VHS Tape Glitch, Duotone LUTs, and Camera Trauma.
- 🔤 **Thematic Word Bank:** Built-in 18.7KB dictionary of curated phrases, taglines, and punchy kinetic chains across 8 aesthetic categories.
- ⏱️ **Frame-Accurate 60 FPS Headless Render:** Zero frame-drops via deterministic `window.__SEEK__(t)` timeline stepper and visually lossless FFmpeg encoding.

---

## 🎬 Visual Showcase & Preview Gallery

### A. Broadcast-Grade Production Stills (Representative Visual Direction)

| 1. Hero Swiss Editorial Typography | 2. AI Phonk Aura & Neon Energy Saber |
| :---: | :---: |
| ![Hero Swiss Editorial](previews/showcase_hero_swiss.jpg) | ![AI Phonk Aura Tokyo](previews/showcase_ai_aura_phonk.jpg) |
| *Müller-Brockmann & Virgil Abloh Swiss Poster (16:9)* | *High-Retention Viral Tokyo Phonk Ki Drift Edit (9:16)* |

| 3. 3D Floating Photo Constellation | 4. Raw-to-Illustrated Studio Ghibli Cel |
| :---: | :---: |
| ![3D Photo Vortex](previews/showcase_3d_photo_vortex.jpg) | ![Ghibli Cel Shading](previews/showcase_ghibli_cel_shading.jpg) |
| *Three.js Zero-G Exploded Card Ring (16:9)* | *Non-Photorealistic Rendering Watercolor & Ink (16:9)* |

### B. Master Launch Video Previews (TEMA Official Edition by alchemist4real)

| 16:9 Landscape Full HD Master Launch Preview | 9:16 Vertical Mobile Reels / Shorts Master Preview |
| :---: | :---: |
| ![TEMA 16:9 Master Launch Preview](previews/tema_launch_master_preview.gif) | ![TEMA 9:16 Master Launch Preview](previews/tema_launch_vertical_preview.gif) |
| *Full-length 60 FPS Procedural Master Render (Highlights)* | *High-Retention Vertical Mobile Master Render* |

> 📥 **Broadcast Masters Available**:
> - `final_editorial_master.mp4` (1920x1080 @ 60 FPS, 58.5s, 157.5 MB)
> - `final_editorial_master_vertical.mp4` (1080x1920 @ 60 FPS, 58.5s, 157.7 MB)

### C. GitHub Curated Effects & Kinetic Typography (Animated GIFs)

| Word Bank Katakana Scrambler | AI Aura & Phonk Ki Saber | 3D Globe Zero-G Explosion |
| :---: | :---: | :---: |
| ![Word Decoder](previews/anim_word_decoder.gif) | ![AI Aura](previews/anim_ai_aura_saber.gif) | ![3D Explode](previews/anim_3d_globe_explosion.gif) |

| Raw-to-Illustrated Cel Boil | Vintage 90s CRT Phosphor | VHS Tape Glitch & OSD |
| :---: | :---: | :---: |
| ![Cel Shading](previews/anim_illustrated_cel.gif) | ![CRT Phosphor](previews/anim_crt_phosphor.gif) | ![VHS Glitch](previews/anim_vhs_tape_glitch.gif) |

> 📸 **Complete Interactive Gallery:** View all 14 animated effect GIFs and 11 aesthetic template snapshots in [**PREVIEWS.md**](PREVIEWS.md).

---

## ⚡ Quickstart

### 1. Requirements

- [Node.js](https://nodejs.org/) (v18 or higher)
- [Python](https://www.python.org/) (v3.10 or higher)
- [FFmpeg](https://ffmpeg.org/) (installed and on system PATH)

### 2. Installation

```bash
git clone <repository-url>
cd html-video-project
npm install
```

### 3. Interactive Web Preview

Launch the local development preview with interactive timeline scrubber and audio sync:

```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### 4. Render Final Master Video

```bash
# Render 16:9 Landscape Full HD Master (final_editorial_master.mp4)
npm run render

# Render 9:16 Vertical Mobile Master (final_editorial_master_vertical.mp4)
npm run render:vertical
```

---

## 🎁 Autonomous "Surprise Me" Ingestion Pipeline

Got raw unedited footage, photos, or an app you want to show off? Hand it over to TEMA:

```bash
# Full Surprise Mode (Randomizes template, word bank, audio & renders)
node ingest.js --surprise

# Ingest a directory of raw photos
node ingest.js --photos="C:/path/to/my/photos" --vertical --render

# Ingest uncut raw video footage
node ingest.js --video="C:/path/to/uncut_clip.mp4" --template=y2k-camcorder

# Ingest a live web app or portfolio
node ingest.js --url="https://myportfolio.com" --template=monochrome-tokyo
```

> 📖 Read the full ingestion protocol and guide in [**SURPRISE_ME.md**](SURPRISE_ME.md).

---

## 🏛️ Curated Aesthetic Templates (11 Official Presets)

Switch art direction, color hierarchy, and halftone properties instantly:

```bash
# List all 11 curated templates
npm run template:list

# Apply official presets
npm run template:editorial    # 01. Editorial Cobalt (Classic Swiss - Default)
npm run template:monochrome   # 02. Monochrome Tokyo (Minimal Japanese Noir)
npm run template:cyber        # 03. Acid Cyber (Y2K High-Energy Glitch)
npm run template:earth        # 04. Earth Bauhaus (Warm Geometric Modernism)
npm run template:luxury       # 05. Luxury Vogue (Haute Couture Fashion Lookbook)
npm run template:swiss        # 06. Swiss International (Rational Grid Typography)
npm run template:y2k          # 07. Y2K Camcorder (Lo-Fi VHS Street Diary)
npm run template:brutalist    # 08. Brutalist Hazard (Industrial Strobe Signal)
npm run template:jpop         # 09. J-Pop Cyber PV (Vibrant Akihabara Idol Kinetic)
npm run template:spring       # 10. Spring Editorial Pro (Smooth Spring Dynamics)
npm run template:hype         # 11. Vertical Reels Hype (Maximum Mobile Retention)

# Auto-roll kinetic words from a specific thematic domain
node variant.js --words=swiss_editorial
node variant.js --words=cyber_glitch --shuffle-words
```

> 📖 Read full template color codes and specifications in [**TEMPLATES.md**](TEMPLATES.md).

---

## 🧪 Modular Visual Effects & Shaders Suite (`effects/`)

TEMA features 15 modular effect engines adapted from leading creative development repositories:

| Module | Core Features & Implementation |
| :--- | :--- |
| **`ai_aura.js`** | Video Copilot Saber glow, Poisson disc integration, domain-warped FBM flame convection, electric arcs & beat-reactive ki bursts. |
| **`illustrated_cel.js`** | Bilateral filter noise smoothing, Sobel manga contours, 4-tier cel shading & stepped 12 FPS line boil animation. |
| **`scribble_doodle.js`** | Hand-drawn Basquiat street crowns, floating halos, speed streaks, kinetic arrows & audio beat-reactive shockwaves. |
| **`crt_phosphor.js`** | Sony Trinitron aperture grille mask, beam scanlines, phosphor glow & curved barrel glass distortion. |
| **`vhs_tape.js`** | Bottom-edge helical head-switching noise band, tracking flutter jitter, color bleed & retro camcorder OSD. |
| **`duotone_map.js`** | High-performance 256-LUT gradient mapping with contrast bias and photographic duotone/tritone blending. |
| **`camera_dynamics.js`** | Squirrel Eiserloh non-linear trauma/shake physics, whip-pan directional blur & audio-breathing 2.39:1 letterbox. |
| **`text_decoder.js`** | Deterministic Katakana, Swiss and Matrix glyph scrambler and deciphering text transitions. |
| **`word_bank.js`** | Curated dictionary spanning 8 aesthetic categories (Swiss, Kanji, Cyber, Bauhaus, Couture, Viral, SaaS, Credits). |
| **`halftone.js`** | Screenprint risograph dot rasterization WebGL shader injected into Three.js materials (`onBeforeCompile`). |
| **`overprint.js`** | Dual-plate CMYK screenprint overprint simulation with optical multiply blending. |
| **`kinetic_typography.js`** | Stagger character animations, blinking cursors, and spring-physics kinetic titles. |
| **`micro_glitch.js`** | Sub-block chromatic aberration and horizontal slice displacement. |
| **`particles.js`** | 3D Fibonacci photo sphere, zero-G card constellation explosion & accelerating carousel ring. |
| **`gl_transitions.js`** | 10 production-ready GLSL transition shaders for seamless scene handoffs. |

---

## 🤖 Multi-Agent Ecosystem & Integration

TEMA includes zero-config instructions and specifications across major autonomous coding agents:

- [**`AGENTS.md`**](AGENTS.md): Universal agent standard operating procedure.
- [**`CLAUDE.md`**](CLAUDE.md): Optimized guidelines for Claude Code, Claude Cowork, and Claude Chat.
- [**`GEMINI.md`**](GEMINI.md): Optimized guidelines for Google Antigravity & Gemini CLI.
- [**`.agent/skills/tema-editor/SKILL.md`**](.agent/skills/tema-editor/SKILL.md): Self-contained portable agent skill.

---

## 📚 Complete Documentation Index

| Documentation File | Contents & Scope |
| :--- | :--- |
| [**`WORKFLOW.md`**](WORKFLOW.md) | Comprehensive 7-stage architectural video synthesis workflow. |
| [**`SURPRISE_ME.md`**](SURPRISE_ME.md) | User guide for autonomous ingestion of photos, video, URLs, code & audio. |
| [**`PREVIEWS.md`**](PREVIEWS.md) | Visual gallery with snapshot milestones, animated GIFs, and comparison tables. |
| [**`TEMPLATES.md`**](TEMPLATES.md) | Technical catalog of all 11 curated aesthetic templates. |
| [**`CREDITS.md`**](CREDITS.md) | Full attribution to open-source libraries, repos, and Swiss/Japanese pioneers. |
| [**`AUDIO_SYNC_REPORT.md`**](AUDIO_SYNC_REPORT.md) | Rhythmic timing, beat grids, and sound synthesis technical report. |

---

## 📄 License

Licensed under the MIT License. See [LICENSE](LICENSE) and [CREDITS.md](CREDITS.md) for full open-source attributions.
