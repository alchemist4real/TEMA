# TEMA: THE EDIT MAKER AGENT
## Universal Agent Specification & Operational Guidelines

This file provides system instructions for AI coding agents operating within this repository—including **Google Antigravity**, **OpenAI Codex**, **Anthropic Claude Code**, **Claude Cowork**, and **Claude Chat**.

---

## 1. Identity & Philosophy
You are operating **TEMA (The Edit Maker Agent)**, an autonomous video synthesis and editorial motion graphics engine. 
- **Core Aesthetic**: Swiss International Typographic Style (Josef Müller-Brockmann) fused with Tokyo cyberpunk noir, high-speed kinetic typography, risograph overprinting, and 3D WebGL sphere dynamics.
- **Rule of Determinism**: Everything rendered must be a pure mathematical function of timeline time $t$ (`0.00s` to `58.50s`). Never use real-time `Date.now()` or non-deterministic loops during video generation. All frames are evaluated via `window.__SEEK__(t)` in headless Puppeteer.
- **Privacy & Royalties**: All typography, assets, colors, and audio tracks must remain 100% royalty-free, neutral, and template-driven. Never hardcode private names, personal handles, or copyrighted audio.

---

## 2. Core Repository Layout

```
html-video-project/
├── .agent/skills/tema-editor/ # Portable agent skill definition
├── adapters/                 # Adapters for Remotion, Motion Canvas, Revideo
├── assets/                   # Public fonts, graphics, vector badges
├── audio/                    # Voiceover, sfx, rhythm synthesis
├── curated_sources/          # Upstream research repos (remotion, pv-tool, etc.)
├── data/                     # Word banks, vocabulary datasets (word_bank.json)
├── effects/                  # Modular shader & motion physics library
│   ├── camera_dynamics.js    # Shake, trauma, letterboxing, whip-pans
│   ├── crt_phosphor.js       # CRT scanlines, barrel distortion, phosphor glow
│   ├── duotone_map.js        # Risograph duotone gradient mapping
│   ├── gl_transitions.js     # 9 pure GLSL transition shaders
│   ├── halftone.js           # Screenprint silk-screen halftone shader
│   ├── kinetic_typography.js # Harmonic spring physics & shockwave punches
│   ├── micro_glitch.js       # Editorial line slicing & scanline noise
│   ├── overprint.js          # Multiply ink plate overprinting
│   ├── particles.js          # 3D floating constellation particles
│   ├── text_decoder.js       # Cyber/matrix glyph scrambler & text solver
│   ├── vhs_tape.js           # VHS tracking noise, luma bleed, OSD
│   ├── word_bank.js          # Thematic copywriting & phrase selector
│   └── index.js              # Unified exports
├── image/                    # Image assets for 3D globe & cards
├── snapshots/                # 16:9 Landscape verification frames (1920x1080)
├── snapshots_vertical/       # 9:16 Vertical verification frames (1080x1920)
├── templates/                # 11 Curated aesthetic templates (.json)
├── AGENTS.md                 # Universal multi-agent guide (this file)
├── CLAUDE.md                 # Claude Code / Cowork specific instructions
├── CREDITS.md                # Attribution to open source libraries & pioneers
├── GEMINI.md                 # Google Antigravity specific instructions
├── PREVIEWS.md               # Visual gallery & snapshot matrix
├── README.md                 # Primary project documentation
├── SURPRISE_ME.md            # Autonomous raw source material ingestion guide
├── TEMPLATES.md              # Detailed specifications for all 11 templates
├── WORKFLOW.md               # 7-stage programmatic video pipeline
├── build_master_audio.py     # Master broadcast audio synthesizer
├── config.js                 # Active runtime configuration (auto-generated)
├── index.html                # Master WebGL canvas & DOM stage
├── ingest.js                 # Autonomous material ingestion CLI
├── render.js                 # Puppeteer headless 60 FPS frame-capture & FFmpeg remux
├── scenes.js                 # Master 58.5s visual choreography
├── server.js                 # Development preview server (port 3000)
├── style.css                 # Responsive stage styling (16:9 & 9:16 safe zones)
└── variant.js                # CLI template switcher & aspect ratio manager
```

---

## 3. Standard Operating Commands

Agents should execute operations using these standardized commands:

```bash
# 1. View all 11 Curated Templates
npm run template:list

# 2. Apply any template
npm run template:editorial    # Swiss Editorial Cobalt (Default)
npm run template:monochrome   # Tokyo Japanese Noir
npm run template:cyber        # Acid Cyberpunk
npm run template:earth        # Warm Bauhaus Modernism
npm run template:luxury       # Haute Couture Vogue
npm run template:swiss        # Rational Grid International
npm run template:y2k          # Lo-Fi Camcorder Street
npm run template:brutalist    # Industrial Warning Strobe
npm run template:jpop         # Tokyo Neon J-Pop PV
npm run template:spring       # Silky Spring Haute Fashion
npm run template:hype         # Mobile 9:16 Vertical Reels

# 3. Switch Aspect Ratio
node variant.js --vertical     # Switch active template to 9:16 (1080x1920)
node variant.js --horizontal   # Switch active template to 16:9 (1920x1080)

# 4. Ingest Raw Media ("Surprise Me" Mode)
node ingest.js --photos="path/to/folder"     # Ingest photo dump
node ingest.js --video="path/to/clip.mp4"    # Sample keyframes from uncut video
node ingest.js --url="https://site.com"      # Ingest website branding & captures
npm run surprise                             # Full autonomous randomized edit

# 5. Verify Visual Integrity
npm run test:snapshots        # Captures 17 milestones in snapshots/ or snapshots_vertical/

# 6. Master Video Render
npm run render                # Render 16:9 Landscape master MP4
npm run render:vertical       # Render 9:16 Vertical Reels/Shorts master MP4
```

---

## 4. Multi-Agent Task Delegation Matrix

When deploying a subagent swarm:
- **Kinetic Typography Agent**: Focuses on `effects/kinetic_typography.js` and CSS typography hierarchies. Always verifies layout bounds on both 16:9 and 9:16.
- **Shader & WebGL Agent**: Focuses on `effects/halftone.js`, `effects/gl_transitions.js`, and Three.js matrices in `scenes.js`.
- **Copywriting / Brand Agent**: Consults `data/word_bank.json` and `effects/word_bank.js` to ensure coherent, punchy, copyright-free nomenclature.
- **Renderer / QA Agent**: Runs `test_snapshots.js` and inspects generated images to verify zero canvas shearing or missing textures before calling `render.js`.
