# GEMINI.md - TEMA: The Edit Maker Agent Guide

This file provides project-specific context and instructions for Google Antigravity and Gemini CLI sessions.

## Project Summary
**TEMA (The Edit Maker Agent)** is an autonomous programmatic motion graphics and video synthesis engine developed for Google Antigravity and modern agentic coding environments.

## Core Capabilities
- **Programmatic Video Synthesis**: Frame-accurate seeking via Puppeteer and hardware-accelerated WebGL (`scenes.js`).
- **Harmonic Spring Physics**: Analytical 2nd-order ODE damped harmonic oscillator solution ($m x'' + c x' + k (x - 1) = 0$) in `effects/kinetic_typography.js`.
- **Pure GLSL Transitions**: 9 progress-driven ($0.0 \to 1.0$) shaders in `effects/gl_transitions.js`.
- **11 Curated Aesthetic Templates**: Documented in `TEMPLATES.md`, selectable via `variant.js`.
- **Dual Aspect Ratio Engine**: 16:9 Landscape (`1920x1080`) and 9:16 Vertical (`1080x1920`) with mobile safe margins in `style.css`.
- **Autonomous Source Ingestion**: Raw photos, uncut video, and live website DOM ingestion via `ingest.js` ("Surprise Me" mode).

## Recommended Agent Workflow
1. When asked to adjust aesthetic style: run `node variant.js --template=<id>`.
2. When asked to make a vertical reel/short: run `node variant.js --vertical`.
3. When asked to ingest user material: run `node ingest.js [options]`.
4. Always verify output visually with `node test_snapshots.js` before executing `node render.js`.
5. Keep all assets, text, and audio 100% royalty-free and template-driven.
