# CLAUDE.md - TEMA: The Edit Maker Agent Guide

This file provides project-specific context and instructions for Anthropic's Claude Code CLI, Claude Cowork, and Claude Chat sessions.

## Project Summary
**TEMA (The Edit Maker Agent)** is an autonomous programmatic editorial video engine. It synthesizes 58.5-second high-velocity kinetic typography, 3D WebGL photo globes, screenprint halftone shaders, risograph overprints, and continuous push transitions into broadcast-grade 60 FPS MP4 video.

## Technology Stack
- **Runtime**: Node.js v20+ (ES Modules, `"type": "module"`)
- **Graphics Core**: Three.js (`three`), HTML5 2D Canvas, CSS3 3D Transforms
- **Headless Renderer**: Puppeteer (`puppeteer` ^24.0.0) with ANGLE WebGL
- **Video & Audio Encoder**: FFmpeg (`ffmpeg -f image2pipe -c:v libx264 -pix_fmt yuv420p`) + Python 3 (`build_master_audio.py`)

## Key Commands
- Preview live: `npm start` (serves at `http://localhost:3000`)
- List templates: `npm run template:list`
- Switch template: `node variant.js --template=<template-id>`
- Switch aspect ratio: `node variant.js --vertical` (9:16) or `node variant.js --horizontal` (16:9)
- Ingest raw media: `node ingest.js --photos=<dir>` or `node ingest.js --video=<file>` or `node ingest.js --url=<url>`
- Surprise Me: `npm run surprise`
- Test snapshots: `npm run test:snapshots`
- Render master: `npm run render` (or `npm run render:vertical`)

## Architecture & Code Conventions
1. **Determinism Above All**: Visual state at timeline time $t$ must be identical across runs. Everything is driven by `window.__SEEK__(t)`.
2. **Never Use rAF in Render Mode**: When `?mode=render` is present, animations are advanced strictly through explicit seek calls.
3. **Multi-Aspect Ratio Rules**:
   - 16:9 Landscape (`1920x1080`): Primary canvas for desktop / YouTube.
   - 9:16 Vertical (`1080x1920`): Mobile reels mode (`#stage.aspect-9-16`). Respect 130px top and 200px bottom safe margins.
4. **Clean Code**: Zero hardcoded personal information. All creator names, social handles, colors, and assets are parameterized via `config.js`.
