---
name: tema-editor
description: Autonomous Editorial Video Synthesis & Motion Graphics Agent. Ingests raw source materials (photos, uncut video, URLs, code), applies 11 curated aesthetic templates (Swiss Editorial, Japanese Noir, Cyberpunk, Haute Couture, etc.), and renders 60 FPS broadcast-grade videos in 16:9 Landscape or 9:16 Vertical formats.
---

# TEMA: The Edit Maker Agent Skill

Activate this skill when the user wants to:
1. Generate an editorial or kinetic typography motion graphics video.
2. Create high-retention 9:16 vertical videos for YouTube Shorts, Instagram Reels, or TikTok.
3. Automatically ingest raw photos, uncut video, or websites into a polished video edit ("Surprise Me" pipeline).
4. Apply or customize any of the 11 curated templates (Swiss Cobalt, Tokyo Noir, Acid Cyber, Bauhaus, Luxury Vogue, J-Pop PV, etc.).
5. Render a frame-accurate 60 FPS MP4 video with synchronized broadcast audio.

## Quick CLI Reference
```bash
# 1. Ingest raw materials
node ingest.js --photos="path/to/folder"     # Photos
node ingest.js --video="path/to/clip.mp4"    # Uncut Video
node ingest.js --url="https://domain.com"    # Website
npm run surprise                             # Autonomous surprise edit

# 2. Select Template
npm run template:list                       # View all 11 templates
node variant.js --template=monochrome-tokyo # Apply Japanese Noir
node variant.js --template=spring-editorial-pro # Apply Haute Couture

# 3. Choose Format
node variant.js --vertical                   # 9:16 Vertical (1080x1920)
node variant.js --horizontal                 # 16:9 Landscape (1920x1080)

# 4. Verification & Render
npm run test:snapshots                       # Capture 17 milestone test frames
npm run render                               # Render 16:9 master MP4
npm run render:vertical                      # Render 9:16 vertical master MP4
```
