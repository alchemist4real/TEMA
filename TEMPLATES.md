# Official Curated Template Registry

This catalog formally documents all 11 curated aesthetic templates available in the **Kinetic Editorial Video Engine**. Each template provides a distinct creative identity—combining bespoke color hierarchies, screenprint halftone dot shaders, editorial typography choreography, Japanese poster graphics, and kinetic pacing.

---

## Template Matrix & Quick Index

| # | Template ID | Aesthetic Category | Primary / Accent | Halftone Shader | Quick Apply Command |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **01** | **`editorial-cobalt`** | **Swiss Editorial (Default)** | `#0A2BF5` / `#FF2E17` | `3.8px @ 45°` | `npm run template:editorial` |
| **02** | **`monochrome-tokyo`** | **Japanese Noir / Spatial** | `#151515` / `#E6002B` | `4.2px @ 90°` | `npm run template:monochrome` |
| **03** | **`acid-cyber`** | **Cyberpunk / Y2K Glitch** | `#00F0FF` / `#FF0055` | `3.0px @ 30°` | `npm run template:cyber` |
| **04** | **`earth-bauhaus`** | **Modernist / Architecture** | `#1B2E3D` / `#D65330` | `5.0px @ 45°` | `npm run template:earth` |
| **05** | **`luxury-vogue`** | **Haute Couture / Fashion** | `#0F172A` / `#C5A059` | `2.6px @ 60°` | `npm run template:luxury` |
| **06** | **`swiss-international`** | **Rational Grid Systems** | `#002FA7` / `#FF4500` | `3.5px @ 45°` | `npm run template:swiss` |
| **07** | **`y2k-camcorder`** | **Lo-Fi Street / VHS Tape** | `#00FF66` / `#8A2BE2` | `3.2px @ 15°` | `npm run template:y2k` |
| **08** | **`brutalist-hazard`** | **Industrial Strobe Signal** | `#FFE600` / `#E60000` | `4.8px @ 75°` | `npm run template:brutalist` |
| **09** | **`jpop-cyber-pv`** | **J-Pop / Cyber PV** | `#00FF66` / `#FF0055` | `2.5px @ 60°` | `npm run template:jpop` |
| **10** | **`spring-editorial-pro`** | **Editorial / Haute Couture** | `#162272` / `#7A1C29` | `2.8px @ 45°` | `npm run template:spring` |
| **11** | **`vertical-reels-hype`** | **Mobile / Vertical Reels** | `#0044FF` / `#CCFF00` | `3.4px @ 30°` | `npm run template:hype` |

---

## Detailed Template Specifications

### 01. `editorial-cobalt` (Template Bawaan / Default)
* **Design Philosophy:** Classic Swiss International Style. High-key white paper with intense electric cobalt blue and vermilion red double overprints.
* **Palette:** Electric Cobalt (`#0A2BF5`), Vermilion Red (`#FF2E17`), Pure White (`#FFFFFF`), Obsidian Black (`#000000`).
* **Halftone Shader:** 3.8px dots, 45° angle, contrast 1.35, blend intensity 0.85.
* **Moodboard Motif:** `嵐の海` (Stormy Sea) // STUDIO ARCHIVE 2026.
* **Best For:** Creative director reels, agency portfolios, modern design studios.
* **CLI Command:**
  ```bash
  node variant.js --template=editorial-cobalt
  ```

---

### 02. `monochrome-tokyo` (Japanese Noir & Minimal Spatial)
* **Design Philosophy:** Cinematic Japanese brutalism. Heavy graphite blacks with sharp crimson accents, tight 90° halftone raster lines, and kanji poster stamps.
* **Palette:** Graphite Noir (`#151515`), Tokyo Crimson (`#E6002B`), High-Key White (`#FFFFFF`), Deep Black (`#050505`).
* **Halftone Shader:** 4.2px dots, 90° angle, high contrast 1.60, blend intensity 0.95.
* **Moodboard Motif:** `静寂の夜` (Silent Night) // TOKYO ARCHIVE 2026.
* **Best For:** Architectural portfolios, monochrome photography showcases, high-end design ateliers.
* **CLI Command:**
  ```bash
  node variant.js --template=monochrome-tokyo
  ```

---

### 03. `acid-cyber` (Cyberpunk & Y2K High-Energy Glitch)
* **Design Philosophy:** Rave aesthetics and sub-harmonic frequencies. Neon electric cyan, laser magenta, fast micro-grid pixelation, and CRT scanlines.
* **Palette:** Electric Cyan (`#00F0FF`), Laser Magenta (`#FF0055`), Pure White (`#FFFFFF`), Deep Space (`#06060E`).
* **Halftone Shader:** 3.0px fine dots, 30° angle, contrast 1.45, blend intensity 0.90.
* **Moodboard Motif:** `電脳都市` (Cyber City) // CYBER ARCHIVE 2026.
* **Best For:** Creative technologists, shader programmers, electronic music producers, game directors.
* **CLI Command:**
  ```bash
  node variant.js --template=acid-cyber
  ```

---

### 04. `earth-bauhaus` (Warm Geometric Modernism)
* **Design Philosophy:** Inspired by the Dessau Bauhaus workshops. Warm terracotta clay, slate navy, unbleached linen paper, and large organic 5px screenprint dots.
* **Palette:** Slate Navy (`#1B2E3D`), Terracotta Clay (`#D65330`), Linen Cream (`#F7F3EE`), Charcoal (`#11161B`).
* **Halftone Shader:** 5.0px organic dots, 45° angle, contrast 1.25, blend intensity 0.80.
* **Moodboard Motif:** `造形美` (Beauty of Form) // BAUHAUS ARCHIVE 2026.
* **Best For:** Furniture designers, ceramicists, editorial publishers, traditional printmakers.
* **CLI Command:**
  ```bash
  node variant.js --template=earth-bauhaus
  ```

---

### 05. `luxury-vogue` (Haute Couture Fashion Lookbook)
* **Design Philosophy:** Understated Paris/Milan luxury. Champagne satin gold, midnight slate, alabaster white paper, and fine silk-screen dots.
* **Palette:** Midnight Slate (`#0F172A`), Champagne Gold (`#C5A059`), Alabaster (`#FAF8F5`), Onyx (`#0A0A0C`).
* **Halftone Shader:** 2.6px micro-dots, 60° angle, contrast 1.50, blend intensity 0.78.
* **Moodboard Motif:** `美の極致` (Pinnacle of Beauty) // MAISON ARCHIVE 2026.
* **Best For:** Fashion houses, lookbooks, jewelry designers, luxury editorial campaigns.
* **CLI Command:**
  ```bash
  node variant.js --template=luxury-vogue
  ```

---

### 06. `swiss-international` (Rational Grid Systems)
* **Design Philosophy:** Strict mathematical typography following Josef Müller-Brockmann. International Klein blue, safety signal orange, and modular grid discipline.
* **Palette:** Klein Blue (`#002FA7`), Signal Orange (`#FF4500`), Pure White (`#FFFFFF`), Lead Black (`#121212`).
* **Halftone Shader:** 3.5px dots, 45° angle, contrast 1.40, blend intensity 0.88.
* **Moodboard Motif:** `厳格な格子` (Rigorous Grid) // SWISS ARCHIVE 2026.
* **Best For:** Typographers, UI/UX system designers, graphic design researchers.
* **CLI Command:**
  ```bash
  node variant.js --template=swiss-international
  ```

---

### 07. `y2k-camcorder` (Lo-Fi VHS Street Diary)
* **Design Philosophy:** Street-level nostalgia. Phosphor matrix green, electric violet, on-screen display (OSD) tape meters, and analog magnetic cassette vibes.
* **Palette:** Matrix Green (`#00FF66`), Electric Violet (`#8A2BE2`), CRT White (`#FFFFFF`), VCR Black (`#101014`).
* **Halftone Shader:** 3.2px dots, 15° angle, contrast 1.40, blend intensity 0.85.
* **Moodboard Motif:** `録画中` (Recording / REC) // CAMCORDER ARCHIVE 2026.
* **Best For:** Skate videographers, street photographers, indie game devs, lo-fi musicians.
* **CLI Command:**
  ```bash
  node variant.js --template=y2k-camcorder
  ```

---

### 08. `brutalist-hazard` (Industrial Strobe Signal)
* **Design Philosophy:** Raw industrial warning signage. Caution hazard yellow, safety signal red, high-contrast strobe typography, and underground zine layout.
* **Palette:** Caution Yellow (`#FFE600`), Signal Red (`#E60000`), Pure White (`#FFFFFF`), Tar Black (`#0A0A0A`).
* **Halftone Shader:** 4.8px heavy dots, 75° angle, contrast 1.70, blend intensity 0.92.
* **Moodboard Motif:** `高電圧警告` (High Voltage Danger) // HAZARD ARCHIVE 2026.
* **Best For:** Sound engineers, industrial brutalist artists, club flyers, experimental labels.
* **CLI Command:**
  ```bash
  node variant.js --template=brutalist-hazard
  ```

---

### 09. `jpop-cyber-pv` (Tokyo Neon Lyric Motion)
* **Design Philosophy:** Inspired by modern Japanese music videos (PV Tool / Vocaloid / ZUTOMAYO style). Tokyo neon green against hot laser magenta and obsidian shadows, integrated with CRT scanline noise, ultra-fine 2.5px @ 60° halftone screen, and high-velocity kinetic lyric typography.
* **Palette:** Tokyo Neon Green (`#00FF66`), Hyper Magenta (`#FF0055`), Pure High-Key Mint (`#F5FFF8`), Deep Obsidian (`#0A0A0E`).
* **Halftone Shader:** 2.5px micro-dots, 60° angle, contrast 1.60, blend intensity 0.92, chromatic aberration 0.0055, film grain 0.065.
* **Moodboard Motif:** `超電導電脳` (Superconducting Cybernetics) // TOKYO PV ARCHIVE 2026.
* **Best For:** J-Pop music videos, anime lyric MV creators, hyperpop producers, VTuber promos.
* **CLI Command:**
  ```bash
  node variant.js --template=jpop-cyber-pv
  ```

---

### 10. `spring-editorial-pro` (Silky Physics & Haute Fashion)
* **Design Philosophy:** Understated haute couture runway editorial inspired by Remotion/Revideo silky spring physics (`spring()` damped oscillators). Warm unbleached ivory cream woven with regal royal cobalt and rich deep burgundy for silky smooth typography and refined elegance.
* **Palette:** Royal Cobalt (`#162272`), Deep Burgundy (`#7A1C29`), Ivory Cream (`#F6F3EB`), Velvet Noir (`#100C14`).
* **Halftone Shader:** 2.8px dots, 45° angle, contrast 1.38, blend intensity 0.82, chromatic aberration 0.0028, film grain 0.038.
* **Moodboard Motif:** `春季至高` (Spring Supreme) // ATELIER SPRING 2026.
* **Best For:** Luxury fashion lookbooks, Paris/Milan runway promos, high-end editorial portfolios.
* **CLI Command:**
  ```bash
  node variant.js --template=spring-editorial-pro
  ```

---

### 11. `vertical-reels-hype` (Mobile-First 9:16 Kinetic Shorts)
* **Design Philosophy:** Engineered specifically for mobile-first short-form video (TikTok, Instagram Reels, YouTube Shorts). Hyper-kinetic slam typography, punchy acid lime and high-frequency electric blue against pitch black, designed for maximum hook retention and instant visual capture.
* **Palette:** Electric Blue (`#0044FF`), Punchy Acid Lime (`#CCFF00`), Pure White (`#FFFFFF`), Pitch Black (`#000000`).
* **Halftone Shader:** 3.4px dots, 30° angle, contrast 1.65, blend intensity 0.95, chromatic aberration 0.0060, film grain 0.050.
* **Moodboard Motif:** `垂直衝撃` (Vertical Impact) // VERTICAL HYPE 2026.
* **Best For:** Viral TikTok & Reels creators, YouTube Shorts hooks, tech launch teasers, mobile ads.
* **CLI Command:**
  ```bash
  node variant.js --template=vertical-reels-hype
  ```

---

## How to Apply Any Template

### Via NPM Shortcuts
```bash
npm run template:editorial    # Apply template 1
npm run template:monochrome   # Apply template 2
npm run template:cyber        # Apply template 3
npm run template:earth        # Apply template 4
npm run template:luxury       # Apply template 5
npm run template:swiss        # Apply template 6
npm run template:y2k          # Apply template 7
npm run template:brutalist    # Apply template 8
npm run template:jpop         # Apply template 9 (Tokyo Neon Cyber PV)
npm run template:spring       # Apply template 10 (Silky Spring Haute Editorial)
npm run template:hype         # Apply template 11 (Mobile 9:16 Vertical Shorts)
```

### Multi-Aspect Ratio Generation (16:9 Landscape vs 9:16 Vertical Reels / Shorts)
Any template can now be instantly converted into a 9:16 vertical layout for YouTube Shorts, Instagram Reels, and TikTok:
```bash
# Convert current active template to 9:16 vertical mobile framing
node variant.js --aspect=9:16
node variant.js --vertical

# Switch back to 16:9 landscape Full HD
node variant.js --aspect=16:9
node variant.js --horizontal

# Apply any template directly in 9:16 vertical mode
node variant.js --template=editorial-cobalt --aspect=9:16
node variant.js --template=luxury-vogue --vertical --render
```

### Via CLI with Overrides
```bash
# Apply with custom creator name and social handle
node variant.js --template=luxury-vogue --name="VIVIENNE MOREAU" --handle="@viviennemoreau"

# Apply and immediately start local rendering
node variant.js --template=monochrome-tokyo --render
```

### Adding a New Template
To create your own custom template:
1. Copy an existing JSON template in `templates/` (e.g., `templates/custom-name.json`).
2. Add your template ID to `TEMPLATE_IDS` in `templates/index.js`.
3. Apply it anytime with `node variant.js --template=custom-name`.
