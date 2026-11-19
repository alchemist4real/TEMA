# TEMA: "Surprise Me" Autonomous Source Ingestion Guide

**"Surprise Me"** is TEMA's autonomous agent mode. Instead of configuring timelines, templates, or color values manually, the user (or caller agent) simply provides **raw source materials**, and TEMA's intelligent ingestion engine automatically analyzes the assets, extracts visual DNA, picks or crafts the ideal aesthetic template, and compiles a finished editorial master video.

---

## 1. Supported Source Material Types

You can feed TEMA any combination of the following raw inputs:

| Source Type | Examples | What TEMA Does Autonomously |
| :--- | :--- | :--- |
| **Raw Photo Dump** | A folder of 10–50 JPG/PNG photos, product lookbooks, architecture stills, event photos | Crops, optimizes, and populates the 3D Photo Globe, Exploded Constellation, Carousel Ring, Moodboard, and Pinterest Masonry board. |
| **Uncut Video Footage** | 1 or more MP4/MOV uncut clips (screen recordings, drone shots, b-roll, reels) | Samples rhythmic keyframes using FFmpeg scene-detection, extracts dominant colors, and inserts them into the 3D card meshes. |
| **Website / App Assets** | Webpage URL, HTML/CSS DOM export, app screenshots, UI kit SVG/PNGs | Puppeteer takes full-page & element captures, extracts brand hex codes, fonts, and typography headers, and maps them to editorial badges. |
| **Code / Developer Project** | A git repository, source files, README, terminal output | Generates high-contrast brutalist tech badges, terminal typewriter sequences, and code-aesthetic title cards. |
| **Audio Voiceover / Track** | MP3/WAV narration or musical track | Detects beat transients, durations, and key drop moments, and rescales the master timeline pacing to match. |

---

## 2. Quick Usage via CLI

### A. Raw Photo Directory
```bash
# Ingest photos from any local folder and generate a video:
node ingest.js --photos="C:/path/to/my_photos"

# Or with automatic vertical mode:
node ingest.js --photos="C:/path/to/my_photos" --vertical
```

### B. Uncut Video File
```bash
# Sample keyframes from uncut video and build an editorial reel:
node ingest.js --video="C:/path/to/footage.mp4" --surprise
```

### C. Live Website or Web App URL
```bash
# Ingest aesthetic & screenshots from a website:
node ingest.js --url="https://stripe.com" --name="STRIPE DEV" --handle="@stripe"
```

### D. Pure Surprise Mode (Zero arguments)
```bash
# Let TEMA inspect the `assets/` and `image/` folders, randomize words & effects, and create an unexpected edit:
npm run surprise
```

---

## 3. How the Autonomous Ingestion Agent Works

```
[Raw User Input]
       │
       ▼
1. ASSET DISCOVERY & OPTIMIZATION (`ingest.js`)
   • Normalizes images to standard 4:5 and 16:9 card aspect ratios.
   • Generates WebP/JPG cached assets in `image/generated/`.
   • Samples video frames at high-contrast scene boundaries.
       │
       ▼
2. COLOR DNA & PALETTE EXTRACTION
   • Computes image luminance and dominant color clusters.
   • Selects complementary primary ink (e.g. Cobalt, Noir, Cyan, Forest) and accent ink.
   • Matches palette with one of the 11 Curated Templates (or generates a bespoke palette).
       │
       ▼
3. TYPOGRAPHIC PUNCHLINE GENERATION
   • Consults `data/word_bank.json` across 8 aesthetic categories.
   • Pairs punchy hero verbs, Japanese Kanji sub-badges, and technical copyright marks.
       │
       ▼
4. CONFIGURATION COMPILATION
   • Writes atomic `config.js` with all ingested image paths, color plates, and typography.
       │
       ▼
5. VERIFICATION & MASTER RENDER
   • Executes `node test_snapshots.js` to verify zero visual glitches.
   • Executes `npm run render` (or `npm run render:vertical`) for final 60 FPS delivery.
```

---

## 4. Multi-Agent Prompting Examples

When working inside **Google Antigravity**, **OpenAI Codex**, **Claude Code**, or **Claude Chat**, you can prompt the agent naturally:

### Example Prompt 1 (Photos):
> *"TEMA, look at my travel photos in `./my_tokyo_trip/`. Use the 'Surprise Me' pipeline to make a 9:16 vertical TikTok/Reel with Japanese noir aesthetics."*

### Example Prompt 2 (Website Launch):
> *"TEMA, ingest our app at `https://linear.app`. Extract the brand colors and typography, make an editorial kinetic promo video, and render both 16:9 and 9:16 versions."*

### Example Prompt 3 (Raw Video):
> *"Here is uncut b-roll footage `drone_coastal.mp4`. Extract the best frames, apply the Earth Bauhaus template, and build a 60 FPS master video."*
