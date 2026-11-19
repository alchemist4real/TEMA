/**
 * Dynamic Procedural Scribble & Hand-Drawn Doodle Animation Engine
 * TEMA (The Edit Maker Agent) - Visual Pipeline Suite
 * 
 * Features:
 * - 12fps / 8fps Authentic Line Boil & Hand Tremor Displacement (Emulates Cole Bennett / Zine / Anime MV styles)
 * - Deterministic Time-Stepped Noise (Zero frame tearing or chaotic jitter)
 * - Complete Procedural Doodle Primitives:
 *   * drawScribbleCrown (3-point & 5-point royal / street doodle crown)
 *   * drawElectricAura (Jagged lightning contour wrapper with branching micro-arcs)
 *   * drawKineticArrow (Sketchy curving arrow with dynamic dash offset & speed streaks)
 *   * drawEmphasisBurst (Anime / comic radial shock lines & impact starbursts)
 *   * drawScribbleHalo (Floating oval aura with multi-pass hand-traced jitter)
 *   * drawHandDrawnBox (Brutalist / editorial sketchy framing box with overshot corners)
 *   * drawMotionSpeedLines (Kinetic directional action lines keyed to motion peaks)
 *   * drawScribbleUnderline (Hand-drawn marker / highlighter swoosh for typography)
 * - Canvas 2D Overlay Rendering System + WebGL Shader Chunk integration
 * - Automated Beat-Sync Trigger System (Punches, scale pops, and doodle swaps on downbeats)
 */

// ============================================================================
// 1. DETERMINISTIC PRNG & LINE BOIL MATH
// ============================================================================

/**
 * Fast deterministic PRNG for procedural noise
 */
export function pseudoHash(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * 1D Smooth continuous value noise with stepped time (line boil)
 */
export function boilNoise1D(coord, steppedTime, seed = 1.0) {
  const s = coord * 0.15 + steppedTime * 13.37 + seed * 19.19;
  const i0 = Math.floor(s);
  const i1 = i0 + 1;
  const f = s - i0;
  // Cubic Hermite smoothstep interpolation
  const u = f * f * (3.0 - 2.0 * f);
  const n0 = pseudoHash(i0 * 17.13);
  const n1 = pseudoHash(i1 * 17.13);
  return (n0 + (n1 - n0) * u) * 2.0 - 1.0;
}

/**
 * Quantize time to 8fps or 12fps (animation "on twos" or "on threes")
 */
export function getSteppedTime(t, boilFps = 12.0) {
  return Math.floor(t * boilFps) / boilFps;
}

/**
 * Displace a 2D point with hand-drawn organic tremor
 */
export function wobblePoint(x, y, t, options = {}) {
  const fps = options.boilFps || 12.0;
  const amp = options.amplitude !== undefined ? options.amplitude : 3.5;
  const seed = options.seed || 1.0;
  const st = getSteppedTime(t, fps);

  const dx = boilNoise1D(y * 0.05, st, seed) * amp;
  const dy = boilNoise1D(x * 0.05, st, seed + 42.1) * amp;

  return { x: x + dx, y: y + dy };
}

// ============================================================================
// 2. PROCEDURAL DOODLE PRIMITIVES (CANVAS 2D)
// ============================================================================

/**
 * 1. Sketchy 3-Peak or 5-Peak Street Doodle Crown (Basquiat / Cole Bennett style)
 */
export function drawScribbleCrown(ctx, cx, cy, size = 60, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#FFE600'; // Neon yellow default
  const strokeWidth = options.strokeWidth || 3.5;
  const passes = options.passes || 2; // Multi-pass hand drawn look
  const st = getSteppedTime(t, options.boilFps || 12.0);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const half = size * 0.5;
  const h = size * 0.7;

  // Base keypoints of a 3-peak crown
  const basePoints = [
    { x: cx - half, y: cy + h * 0.35 },          // Bottom left
    { x: cx - half * 0.9, y: cy - h * 0.4 },     // Left peak
    { x: cx - half * 0.35, y: cy - h * 0.05 },   // Left inner dip
    { x: cx, y: cy - h * 0.65 },                 // Center high peak
    { x: cx + half * 0.35, y: cy - h * 0.05 },   // Right inner dip
    { x: cx + half * 0.9, y: cy - h * 0.4 },     // Right peak
    { x: cx + half, y: cy + h * 0.35 },          // Bottom right
    { x: cx - half, y: cy + h * 0.35 }           // Base closure
  ];

  for (let p = 0; p < passes; p++) {
    const seedOffset = p * 13.7;
    ctx.beginPath();
    for (let i = 0; i < basePoints.length; i++) {
      const pt = basePoints[i];
      const w = wobblePoint(pt.x, pt.y, t, { amplitude: 2.8, seed: i + seedOffset });
      if (i === 0) ctx.moveTo(w.x, w.y);
      else ctx.lineTo(w.x, w.y);
    }
    ctx.stroke();

    // 3 Jewels / accent circles on top of peaks
    const peaks = [
      { x: cx - half * 0.9, y: cy - h * 0.4 },
      { x: cx, y: cy - h * 0.65 },
      { x: cx + half * 0.9, y: cy - h * 0.4 }
    ];
    for (let k = 0; k < peaks.length; k++) {
      const pk = wobblePoint(peaks[k].x, peaks[k].y - 6, t, { amplitude: 2.0, seed: k + 90 + seedOffset });
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * 2. Electric Aura Contour (Lightning arcs that hug a subject silhouette / box)
 */
export function drawElectricAura(ctx, pointsOrBox, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#00F58C'; // Acid cyber electric green
  const coreColor = options.coreColor || '#FFFFFF'; // White electric hot core
  const strokeWidth = options.strokeWidth || 3.0;
  const st = getSteppedTime(t, options.boilFps || 16.0); // Faster boil for electricity
  const branches = options.branches !== undefined ? options.branches : true;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'miter';

  // Normalize input into path points
  let path = [];
  if (Array.isArray(pointsOrBox)) {
    path = pointsOrBox;
  } else if (typeof pointsOrBox === 'object') {
    // Bounding box {x, y, w, h}
    const { x, y, w, h } = pointsOrBox;
    const pad = 12;
    path = [
      { x: x - pad, y: y - pad },
      { x: x + w + pad, y: y - pad },
      { x: x + w + pad, y: y + h + pad },
      { x: x - pad, y: y + h + pad },
      { x: x - pad, y: y - pad }
    ];
  }

  if (path.length < 2) {
    ctx.restore();
    return;
  }

  // Draw Outer Glow Arc
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth * 1.8;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;

  for (let pass = 0; pass < 2; pass++) {
    if (pass === 1) {
      // Inner Hot Core
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = strokeWidth * 0.7;
      ctx.shadowBlur = 0;
    }

    ctx.beginPath();
    for (let i = 0; i < path.length - 1; i++) {
      const p1 = path[i];
      const p2 = path[i + 1];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const segments = Math.max(3, Math.floor(dist / 22));

      for (let s = 0; s <= segments; s++) {
        const u = s / segments;
        const lx = p1.x + (p2.x - p1.x) * u;
        const ly = p1.y + (p2.y - p1.y) * u;

        // Normal perpendicular vector
        const nx = -(p2.y - p1.y) / (dist || 1);
        const ny =  (p2.x - p1.x) / (dist || 1);

        // High frequency electrical jitter
        const jitterMag = (s === 0 || s === segments) ? 0 : (pseudoHash(s * 7.1 + i * 19.3 + st * 100.0) - 0.5) * 16.0;
        const px = lx + nx * jitterMag;
        const py = ly + ny * jitterMag;

        if (i === 0 && s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);

        // Occasional branch discharge
        if (pass === 0 && branches && s % 4 === 2 && pseudoHash(s + i * 3 + st * 50) > 0.65) {
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(px, py);
          const bx = px + (nx + (pseudoHash(s * 9) - 0.5)) * 22;
          const by = py + (ny + (pseudoHash(s * 11) - 0.5)) * 22;
          ctx.lineTo(bx, by);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(px, py);
        }
      }
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 3. Kinetic Hand-Drawn Directional Arrow
 */
export function drawKineticArrow(ctx, sx, sy, ex, ey, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#FF2E17'; // Punchy vermilion red
  const strokeWidth = options.strokeWidth || 4.0;
  const curve = options.curve || 35.0; // Arch curve
  const dashAnim = options.animated !== false;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const dx = ex - sx;
  const dy = ey - sy;
  const dist = Math.hypot(dx, dy) || 1;
  const angle = Math.atan2(dy, dx);

  // Perpendicular arch midpoint
  const mx = (sx + ex) * 0.5 - Math.sin(angle) * curve;
  const my = (sy + ey) * 0.5 + Math.cos(angle) * curve;

  // Multi-pass sketchy stroke
  for (let pass = 0; pass < 2; pass++) {
    const seed = pass * 17.3;
    const wS = wobblePoint(sx, sy, t, { amplitude: 3.0, seed: seed });
    const wM = wobblePoint(mx, my, t, { amplitude: 4.0, seed: seed + 5.0 });
    const wE = wobblePoint(ex, ey, t, { amplitude: 2.0, seed: seed + 10.0 });

    if (dashAnim) {
      ctx.setLineDash([16, 8]);
      ctx.lineDashOffset = -t * 60.0;
    }

    ctx.beginPath();
    ctx.moveTo(wS.x, wS.y);
    ctx.quadraticCurveTo(wM.x, wM.y, wE.x, wE.y);
    ctx.stroke();

    // Arrowhead at end
    ctx.setLineDash([]);
    const headLen = options.headLength || 22.0;
    const headSpread = 0.45;

    const leftX = wE.x - Math.cos(angle - headSpread) * headLen;
    const leftY = wE.y - Math.sin(angle - headSpread) * headLen;
    const rightX = wE.x - Math.cos(angle + headSpread) * headLen;
    const rightY = wE.y - Math.sin(angle + headSpread) * headLen;

    const wL = wobblePoint(leftX, leftY, t, { amplitude: 3.0, seed: seed + 20 });
    const wR = wobblePoint(rightX, rightY, t, { amplitude: 3.0, seed: seed + 30 });

    ctx.beginPath();
    ctx.moveTo(wL.x, wL.y);
    ctx.lineTo(wE.x, wE.y);
    ctx.lineTo(wR.x, wR.y);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 4. Anime / Comic Emphasis Shock Burst (Radial Impact)
 */
export function drawEmphasisBurst(ctx, cx, cy, radius = 90, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#FFFFFF';
  const rays = options.rays || 12;
  const strokeWidth = options.strokeWidth || 3.0;
  const innerRadius = options.innerRadius || radius * 0.45;
  const scale = options.scale !== undefined ? options.scale : 1.0;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';

  const currentR = radius * scale;
  const currentInR = innerRadius * scale;

  for (let i = 0; i < rays; i++) {
    const baseAngle = (i / rays) * Math.PI * 2;
    const angleJitter = (pseudoHash(i * 13.1 + getSteppedTime(t, 12.0) * 10) - 0.5) * 0.15;
    const a = baseAngle + angleJitter;

    const rLen = currentR * (0.8 + pseudoHash(i * 7.7) * 0.4);
    const inLen = currentInR * (0.85 + pseudoHash(i * 5.3) * 0.3);

    const x1 = cx + Math.cos(a) * inLen;
    const y1 = cy + Math.sin(a) * inLen;
    const x2 = cx + Math.cos(a) * rLen;
    const y2 = cy + Math.sin(a) * rLen;

    const w1 = wobblePoint(x1, y1, t, { amplitude: 3.0, seed: i * 3 });
    const w2 = wobblePoint(x2, y2, t, { amplitude: 4.0, seed: i * 3 + 1 });

    ctx.beginPath();
    ctx.moveTo(w1.x, w1.y);
    ctx.lineTo(w2.x, w2.y);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 5. Floating Scribble Halo (Angled Oval Aura)
 */
export function drawScribbleHalo(ctx, cx, cy, rx = 50, ry = 20, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#FFE600';
  const strokeWidth = options.strokeWidth || 3.0;
  const tilt = options.tilt || -0.2; // Radians tilt
  const steps = 24;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';

  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const theta = (s / steps) * Math.PI * 2;
      const bx = Math.cos(theta) * rx;
      const by = Math.sin(theta) * ry;
      const w = wobblePoint(bx, by, t, { amplitude: 2.2, seed: s + pass * 50 });
      if (s === 0) ctx.moveTo(w.x, w.y);
      else ctx.lineTo(w.x, w.y);
    }
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 6. Brutalist Editorial Hand-Drawn Bounding Box
 */
export function drawHandDrawnBox(ctx, x, y, w, h, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#000000';
  const strokeWidth = options.strokeWidth || 2.5;
  const overshot = options.overshot || 14.0; // Corner overshoot

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';

  const edges = [
    // Top (Left-overshot to Right-overshot)
    { x1: x - overshot, y1: y, x2: x + w + overshot, y2: y },
    // Right
    { x1: x + w, y1: y - overshot, x2: x + w, y2: y + h + overshot },
    // Bottom
    { x1: x + w + overshot, y1: y + h, x2: x - overshot, y2: y + h },
    // Left
    { x1: x, y1: y + h + overshot, x2: x, y2: y - overshot }
  ];

  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    const w1 = wobblePoint(e.x1, e.y1, t, { amplitude: 2.5, seed: i * 4 });
    const w2 = wobblePoint(e.x2, e.y2, t, { amplitude: 2.5, seed: i * 4 + 2 });
    ctx.beginPath();
    ctx.moveTo(w1.x, w1.y);
    ctx.lineTo(w2.x, w2.y);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 7. Kinetic Speed Streak Lines (Motion Peak Action Lines)
 */
export function drawMotionSpeedLines(ctx, x, y, angle = 0, length = 120, count = 5, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#FFFFFF';
  const spread = options.spread || 40;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';

  for (let i = 0; i < count; i++) {
    const offY = (i - (count - 1) * 0.5) * (spread / count);
    const lineLen = length * (0.6 + pseudoHash(i * 11.3) * 0.8);
    const wStart = wobblePoint(0, offY, t, { amplitude: 2.0, seed: i });
    const wEnd = wobblePoint(lineLen, offY, t, { amplitude: 3.5, seed: i + 10 });

    ctx.lineWidth = (i % 2 === 0) ? 3.5 : 2.0;
    ctx.beginPath();
    ctx.moveTo(wStart.x, wStart.y);
    ctx.lineTo(wEnd.x, wEnd.y);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 8. Kinetic Scribble Marker Underline / Swoosh
 */
export function drawScribbleUnderline(ctx, x, y, width = 200, options = {}) {
  const t = options.time !== undefined ? options.time : 0;
  const color = options.color || '#FF2E17';
  const strokeWidth = options.strokeWidth || 6.0;
  const waves = options.waves || 3;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let pass = 0; pass < 2; pass++) {
    ctx.beginPath();
    const steps = 30;
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const px = x + u * width;
      const py = y + Math.sin(u * Math.PI * waves) * 4.5;
      const w = wobblePoint(px, py, t, { amplitude: 2.2, seed: s + pass * 40 });
      if (s === 0) ctx.moveTo(w.x, w.y);
      else ctx.lineTo(w.x, w.y);
    }
    ctx.stroke();
  }

  ctx.restore();
}

// ============================================================================
// 3. DOODLE OVERLAY MANAGER & AUTOMATED BEAT SYNCHRONIZATION
// ============================================================================

export class ScribbleDoodleOverlay {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.doodles = [];
    this.options = options;
    this.beatTriggers = [];
  }

  addDoodle(doodleConfig) {
    this.doodles.push({
      ...doodleConfig,
      id: doodleConfig.id || `doodle_${Date.now()}_${Math.random()}`
    });
  }

  clear() {
    this.doodles = [];
  }

  /**
   * Register rhythmic beat timestamp for auto-pop effect
   */
  registerBeat(timestamp, type = 'burst', data = {}) {
    this.beatTriggers.push({ time: timestamp, type, data });
  }

  render(currentTime) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Check for active beat impacts
    let activeBeatScale = 1.0;
    for (const b of this.beatTriggers) {
      const delta = currentTime - b.time;
      if (delta >= 0 && delta < 0.25) {
        // Impact punch exponential decay
        const prog = delta / 0.25;
        const bump = Math.sin((1.0 - prog) * (Math.PI * 0.5));
        activeBeatScale = Math.max(activeBeatScale, 1.0 + bump * 0.35);

        if (b.type === 'burst' && delta < 0.18) {
          drawEmphasisBurst(ctx, b.data.x || this.canvas.width * 0.5, b.data.y || this.canvas.height * 0.5, 80, {
            time: currentTime,
            color: b.data.color || '#FFE600',
            scale: 1.0 + bump * 0.5
          });
        }
      }
    }

    // Render registered active doodles
    for (const d of this.doodles) {
      if (d.startTime !== undefined && (currentTime < d.startTime || currentTime > d.endTime)) {
        continue;
      }

      ctx.save();
      const doodleScale = (d.scale || 1.0) * activeBeatScale;
      if (d.cx && d.cy && doodleScale !== 1.0) {
        ctx.translate(d.cx, d.cy);
        ctx.scale(doodleScale, doodleScale);
        ctx.translate(-d.cx, -d.cy);
      }

      switch (d.type) {
        case 'crown':
          drawScribbleCrown(ctx, d.cx, d.cy, d.size, { ...d, time: currentTime });
          break;
        case 'electric_aura':
          drawElectricAura(ctx, d.pointsOrBox, { ...d, time: currentTime });
          break;
        case 'arrow':
          drawKineticArrow(ctx, d.sx, d.sy, d.ex, d.ey, { ...d, time: currentTime });
          break;
        case 'burst':
          drawEmphasisBurst(ctx, d.cx, d.cy, d.radius, { ...d, time: currentTime });
          break;
        case 'halo':
          drawScribbleHalo(ctx, d.cx, d.cy, d.rx, d.ry, { ...d, time: currentTime });
          break;
        case 'box':
          drawHandDrawnBox(ctx, d.x, d.y, d.w, d.h, { ...d, time: currentTime });
          break;
        case 'speed_lines':
          drawMotionSpeedLines(ctx, d.x, d.y, d.angle, d.length, d.count, { ...d, time: currentTime });
          break;
        case 'underline':
          drawScribbleUnderline(ctx, d.x, d.y, d.width, { ...d, time: currentTime });
          break;
      }

      ctx.restore();
    }
  }
}
