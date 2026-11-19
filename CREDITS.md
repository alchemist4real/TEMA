# CREDITS & ATTRIBUTION

**TEMA (The Edit Maker Agent)** is an autonomous kinetic motion graphics and editorial video synthesis engine. It stands on the shoulders of brilliant open-source creative developers, motion design researchers, GLSL shader authors, and classical Swiss graphic design pioneers.

We formally acknowledge, credit, and express gratitude to the following repositories, authors, and projects:

---

## 1. Programmatic Video Frameworks & Video-as-Code Engines
* **[Remotion (`remotion-dev/remotion`)](https://github.com/remotion-dev/remotion)**
  * *Created by Jonny Burger and the Remotion community.*
  * *Contribution:* Standardized the concept of frame-accurate browser rendering via headless Chrome + FFmpeg. Our seek timeline (`window.__SEEK__(t)`) and headless frame-capturing architecture draw direct conceptual inspiration from Remotion's determinism.
* **[Motion Canvas (`motion-canvas/motion-canvas`)](https://github.com/motion-canvas/motion-canvas)**
  * *Created by Jakub Florkiewicz and the Motion Canvas contributors.*
  * *Contribution:* Inspiration for visual programming of kinetic vectors, linear interpolation curves, and real-time canvas scrubbing.
* **[Revideo (`midrender/revideo`)](https://github.com/midrender/revideo)**
  * *Created by the Revideo team.*
  * *Contribution:* Architectural paradigms for multi-aspect ratio video compilation (16:9 Landscape vs 9:16 Vertical Shorts/Reels) and mobile safe zones.
* **[Theatre.js (`theatre-js/theatre`)](https://github.com/theatre-js/theatre)**
  * *Created by Aria Minaei and the Theatre.js team.*
  * *Contribution:* Visual motion choreographies, 3D camera timeline pacing, and keyframe coordinate mapping.

---

## 2. GLSL Shaders & Postprocessing
* **[GL-Transitions (`gl-transitions/gl-transitions`)](https://github.com/gl-transitions/gl-transitions)**
  * *Created by Gaëtan Renaudeau (@gre) and open-source shader artists worldwide.*
  * *Contribution:* The pure mathematical transition shaders ($0.0 \to 1.0$ progress-based GLSL) in `effects/gl_transitions.js` (`directionalWarp`, `crossZoom`, `zoomInCircles`, `colorPhase`, `chromatic`, `ripple`, `displacement`, `directionalWipe`, `linearBlur`).
* **[pmndrs postprocessing (`pmndrs/postprocessing`)](https://github.com/pmndrs/postprocessing)**
  * *Maintained by the Poimandres creative developer collective.*
  * *Contribution:* Algorithms for screenprint halftone screen projection, chromatic aberration dispersion, and film grain synthesis.
* **[Codrops (`codrops/OverprintEffects` & `codrops/KineticTypography`)](https://github.com/codrops)**
  * *Created by Codrops & creative dev contributors (Manoela Ilic, Pedro Veneziano, Yuriy Artyukh).*
  * *Contribution:* Risograph plate overprinting (`mix-blend-mode: multiply`), duotone color separation, and Swiss typographic rhythm.

---

## 3. Kinetic Typography & Spring Dynamics
* **[Kinetic Titles (`bsewell/kinetic-titles`)](https://github.com/bsewell/kinetic-titles)**
  * *Created by Brian Sewell.*
  * *Contribution:* Analytical harmonic oscillator ODE spring mathematics ($m, k, c, \zeta$) adapted into zero-dependency pure JavaScript functions.
* **[PV Tool (`DanteAlighieri13210914/pv-tool`)](https://github.com/DanteAlighieri13210914/pv-tool)**
  * *Created by DanteAlighieri13210914.*
  * *Contribution:* High-velocity J-Pop lyric video kinetic choreography, beat-locked shockwave text expansion, and CRT phosphor aesthetic.
* **[SplitType (`lukePeavey/SplitType`)](https://github.com/lukePeavey/SplitType)**
  * *Created by Luke Peavey.*
  * *Contribution:* DOM-level character/word slicing techniques for typewriter and stagger text animations.

---

## 4. 3D WebGL & Animation Core
* **[Three.js (`mrdoob/three.js`)](https://github.com/mrdoob/three.js)**
  * *Created by Ricardo Cabello (Mr.doob) and the Three.js contributors.*
  * *Contribution:* Real-time 3D spherical point cloud, card mesh transforms, perspective camera projection, and WebGL rendering.
* **[GSAP (`greensock/gsap`)](https://greensock.com/gsap/)**
  * *Created by GreenSock.*
  * *Contribution:* Industry-standard timeline sequencing principles and cubic bezier easing curves.

---

## 5. Design Traditions & Typographic Lineage
* **The Swiss Style (International Typographic Style)**: Josef Müller-Brockmann, Emil Ruder, Armin Hofmann — for mathematical grid discipline, high-key contrast, and asymmetric balance.
* **Japanese Editorial & Poster Design**: Ikko Tanaka, Tadanori Yokoo, Kazumasa Nagai — for monumental kanji stamps, bold spatial tension, and high-density micro-badges.
* **The Bauhaus Atelier**: Herbert Bayer, László Moholy-Nagy — for geometric functionalism, terracotta-slate palettes, and tactile halftone screenprints.

---

## License Notice
All third-party mathematical equations, shader algorithms, and concepts adapted into TEMA have been rewritten in pure deterministic modern JavaScript/GLSL under their respective MIT/Open-Source licenses. All sample media assets, photography, and sound synthesis are 100% royalty-free.
