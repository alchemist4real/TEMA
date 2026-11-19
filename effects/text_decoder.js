/**
 * High-Speed Hacker, Cyber & Editorial Text Scrambler / Glyph Decoder
 * Inspired by Baffle.js, pv-tool (Japanese PV / Lyric Motion Design), Remotion TextScramble,
 * and Codrops Modernist Kinetic Typography.
 * 
 * Features:
 * 1. Curated Typography & Cyber Glyph Sets:
 *    - KATAKANA: Full Japanese PV / Anime MV glyphs with dakuten & handakuten
 *    - KATAKANA_HALF: Authentic Matrix digital rain half-width characters
 *    - BINARY & HEX: Cyberpunk terminal / machine code
 *    - CYBER / MATRIX: High-density tech ASCII & bracket clusters
 *    - SWISS: International Typographic Style (Helvetica/Akzidenz-Grotesk accents, section marks, math symbols)
 *    - MINIMAL_ASCII & ALPHANUMERIC
 * 
 * 2. 100% Deterministic & Frame-Accurate:
 *    - Pure mathematical function of timeline time `t` or `progress` [0.0 .. 1.0] and `seed`
 *    - Zero Math.random() usage for perfect pixel-for-pixel reproducibility in Puppeteer rendering
 *    - 32-bit fast integer hashing (Murmur/xxHash inspired)
 * 
 * 3. Versatile Motion & Reveal Modes:
 *    - 'left-to-right': Classic typewriter decode (Tokyo cyber aesthetic)
 *    - 'right-to-left': Inverted reveal
 *    - 'center-out': Symmetrical outward bloom
 *    - 'random-order': Seeded deterministic shuffle resolve
 *    - 'simultaneous': Full-word simultaneous scramble with sharp beat snap
 *    - 'wave': Sinusoidal ripple resolve
 * 
 * 4. Rich Render Targets:
 *    - Plain string output (`decodeText`)
 *    - Character glyph descriptors with resolve & scramble metadata (`decodeTextToGlyphs`)
 *    - GPU-accelerated HTML markup with semantic classes and strobe flash tags (`renderDecodedTextHTML`)
 *    - Direct DOM applicator with layout preservation (`applyDecodedText`)
 *    - Functional timeline evaluator (`createDecodedTimeline`)
 */

// ============================================================================
// 1. CURATED GLYPH CHARSETS
// ============================================================================

export const CHARSETS = Object.freeze({
  /** Japanese Katakana - Authentic Tokyo J-Pop PV / Vocaloid MV style */
  KATAKANA: 'ァアィイゥウェエォオカガキギクグケゲコゴサザシジスズセゼソゾタダチヂッツヅテデトドナニヌネノハバパヒビピフブプヘベペホボポマミムメモャヤュユョヨラリルレロヮワヰヱヲンヴヵヶ',

  /** Half-width Matrix digital rain Katakana & digits */
  KATAKANA_HALF: 'ｦｧｨｩｪｫｬｭｮｯｰｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ1234567890',

  /** Binary machine code */
  BINARY: '01',

  /** Hexadecimal memory dump */
  HEX: '0123456789ABCDEF',

  /** Cyberpunk terminal symbols & operators */
  CYBER: '0123456789!@#$%^&*<>[]{}/*~_+-=|\\:;?',

  /** Swiss International Editorial & Modernist symbols */
  SWISS: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789§¶†‡•—–/\\[]()≠±≈',

  /** Minimalist alphanumeric */
  ALPHANUMERIC: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',

  /** Clean uppercase editorial */
  UPPERCASE_NUMBERS: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',

  /** Full ASCII printable */
  ASCII_PRINTABLE: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;:,.<>?'
});

// ============================================================================
// 2. DETERMINISTIC HASHING & PSEUDO-RANDOM PRNG
// ============================================================================

/**
 * 32-bit fast integer hash combining character index, frame cycle, and seed.
 * Guarantees uniform distribution and zero platform floating-point drift.
 * 
 * @param {number} charIdx - Character index in string
 * @param {number} cycle - Temporal cycle/frame counter
 * @param {number} seed - Animation seed
 * @returns {number} Unsigned 32-bit integer
 */
export function hashGlyph(charIdx, cycle, seed = 1337) {
  let h = ((charIdx | 0) * 374761393) ^ ((cycle | 0) * 668265263) ^ ((seed | 0) * 1274126177);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Picks a deterministic pseudo-random glyph from a charset
 * @param {string} charset - Available characters
 * @param {number} charIdx - Character index
 * @param {number} cycle - Frame/time cycle
 * @param {number} seed - Random seed
 * @returns {string} Single character
 */
export function pickDeterministicGlyph(charset, charIdx, cycle, seed = 1337) {
  if (!charset || charset.length === 0) return '?';
  const h = hashGlyph(charIdx, cycle, seed);
  const idx = h % charset.length;
  return charset[idx];
}

/**
 * Generates a deterministic permutation of array indices [0 .. length-1]
 * Used for seeded random-order text decoding.
 * 
 * @param {number} length - Number of items
 * @param {number} seed - Random seed
 * @returns {Array<number>} Shuffled index order array
 */
export function generateDeterministicShuffle(length, seed = 1337) {
  const indices = [];
  for (let i = 0; i < length; i++) indices.push(i);

  // Seeded Fisher-Yates shuffle
  for (let i = length - 1; i > 0; i--) {
    const h = hashGlyph(i, 0, seed);
    const j = h % (i + 1);
    const temp = indices[i];
    indices[i] = indices[j];
    indices[j] = temp;
  }
  return indices;
}

// ============================================================================
// 3. CORE DECODER ENGINE
// ============================================================================

/**
 * Resolves charset selection (named preset or custom character string)
 * @param {string} charsetInput - Preset name or raw characters
 * @returns {string} String of available glyphs
 */
export function resolveCharset(charsetInput) {
  if (!charsetInput) return CHARSETS.KATAKANA;
  const upper = typeof charsetInput === 'string' ? charsetInput.toUpperCase().trim() : '';
  if (CHARSETS[upper]) return CHARSETS[upper];
  return charsetInput;
}

/**
 * Computes individual character resolve thresholds across progression modes.
 * 
 * @param {number} length - Total string length
 * @param {string} mode - Reveal mode ('left-to-right', 'right-to-left', 'center-out', 'random-order', 'simultaneous', 'wave')
 * @param {number} seed - Random seed
 * @param {number} scrambleWindow - Fraction of time character actively scrambles before resolving
 * @returns {Array<Object>} Array of { charIndex, resolveThreshold, scrambleStart }
 */
export function calculateCharacterSchedule(length, mode = 'left-to-right', seed = 1337, scrambleWindow = 0.35) {
  const schedule = new Array(length);
  if (length === 0) return schedule;

  const w = Math.max(0.05, Math.min(0.95, scrambleWindow));

  if (mode === 'simultaneous') {
    // All characters scramble in unison and lock in together at 1.0
    for (let i = 0; i < length; i++) {
      schedule[i] = {
        charIndex: i,
        scrambleStart: 0.0,
        resolveThreshold: 1.0 - w * 0.2
      };
    }
    return schedule;
  }

  if (mode === 'right-to-left') {
    for (let i = 0; i < length; i++) {
      const order = (length - 1 - i) / Math.max(1, length - 1);
      const resolveT = w + (1.0 - w) * order;
      schedule[i] = {
        charIndex: i,
        scrambleStart: Math.max(0.0, resolveT - w),
        resolveThreshold: resolveT
      };
    }
    return schedule;
  }

  if (mode === 'center-out') {
    const center = (length - 1) / 2.0;
    const maxDist = Math.max(0.5, center);
    for (let i = 0; i < length; i++) {
      const dist = Math.abs(i - center) / maxDist;
      const resolveT = w + (1.0 - w) * dist;
      schedule[i] = {
        charIndex: i,
        scrambleStart: Math.max(0.0, resolveT - w),
        resolveThreshold: resolveT
      };
    }
    return schedule;
  }

  if (mode === 'random-order') {
    const shuffled = generateDeterministicShuffle(length, seed);
    for (let order = 0; order < length; order++) {
      const origIdx = shuffled[order];
      const normOrder = order / Math.max(1, length - 1);
      const resolveT = w + (1.0 - w) * normOrder;
      schedule[origIdx] = {
        charIndex: origIdx,
        scrambleStart: Math.max(0.0, resolveT - w),
        resolveThreshold: resolveT
      };
    }
    return schedule;
  }

  if (mode === 'wave') {
    for (let i = 0; i < length; i++) {
      const wave = Math.sin((i / Math.max(1, length - 1)) * Math.PI);
      const norm = 0.5 * (i / Math.max(1, length - 1)) + 0.5 * wave;
      const resolveT = w + (1.0 - w) * norm;
      schedule[i] = {
        charIndex: i,
        scrambleStart: Math.max(0.0, resolveT - w),
        resolveThreshold: resolveT
      };
    }
    return schedule;
  }

  // Default: 'left-to-right'
  for (let i = 0; i < length; i++) {
    const norm = i / Math.max(1, length - 1);
    const resolveT = w + (1.0 - w) * norm;
    schedule[i] = {
      charIndex: i,
      scrambleStart: Math.max(0.0, resolveT - w),
      resolveThreshold: resolveT
    };
  }

  return schedule;
}

/**
 * Evaluates the full decoded state of a text string at progress `progress` or time `t`.
 * Returns an array of detailed glyph descriptors.
 * 
 * @param {string} text - Target final text
 * @param {number} progress - Animation progress in [0.0 .. 1.0]
 * @param {Object} [options]
 * @param {number} [options.t=0] - Timeline time in seconds
 * @param {number} [options.speed=28] - Scramble frequency in cycles per second (Hz)
 * @param {number} [options.seed=1337] - Random seed
 * @param {string} [options.charset='KATAKANA'] - Charset preset or custom characters
 * @param {string} [options.mode='left-to-right'] - Progression mode
 * @param {number} [options.scrambleWindow=0.35] - Active scramble window per char
 * @param {boolean} [options.preserveSpaces=true] - Keep spaces intact
 * @param {boolean} [options.preservePunctuation=false] - Keep punctuation intact
 * @param {boolean} [options.hidePending=false] - Hide characters before their scramble starts
 * @param {string} [options.leadChar] - Optional active cursor at frontier
 * @param {number} [options.flashDuration=0.08] - Duration of strobe flash after resolve [0..1]
 * @returns {Array<Object>} Array of glyph descriptors:
 *   - char: string (rendered glyph)
 *   - targetChar: string (final resolved character)
 *   - isResolved: boolean
 *   - isScrambling: boolean
 *   - isPending: boolean
 *   - isFlash: boolean (just resolved strobe state)
 *   - isSpace: boolean
 *   - index: number
 *   - progress: number
 */
export function decodeTextToGlyphs(text, progress, options = {}) {
  if (typeof text !== 'string') text = String(text ?? '');
  const len = text.length;
  if (len === 0) return [];

  const p = Math.max(0.0, Math.min(1.0, progress ?? 0.0));
  const t = options.t ?? (p * 2.0); // fallback time estimation if t is omitted
  const speed = options.speed ?? 28.0;
  const seed = options.seed ?? 1337;
  const charset = resolveCharset(options.charset || options.charSet);
  const mode = options.mode ?? 'left-to-right';
  const scrambleWindow = options.scrambleWindow ?? 0.35;
  const preserveSpaces = options.preserveSpaces !== false;
  const preservePunctuation = options.preservePunctuation === true;
  const hidePending = options.hidePending === true;
  const flashDur = options.flashDuration ?? 0.08;

  // Frame cycle: temporal frequency
  const cycle = Math.floor(t * speed);

  // Pre-calculated resolve schedule for every character
  const schedule = calculateCharacterSchedule(len, mode, seed, scrambleWindow);

  const punctuationRegex = /^[.,\/#!$%\^&\*;:{}=\-_`~()?"']$/;
  const glyphs = new Array(len);

  for (let i = 0; i < len; i++) {
    const targetChar = text[i];
    const isSpace = targetChar === ' ' || targetChar === '\u00A0' || targetChar === '\t' || targetChar === '\n';
    const isPunct = preservePunctuation && punctuationRegex.test(targetChar);

    if (isSpace && preserveSpaces) {
      glyphs[i] = {
        char: targetChar,
        targetChar,
        isResolved: true,
        isScrambling: false,
        isPending: false,
        isFlash: false,
        isSpace: true,
        index: i,
        progress: 1.0
      };
      continue;
    }

    if (isPunct) {
      glyphs[i] = {
        char: targetChar,
        targetChar,
        isResolved: true,
        isScrambling: false,
        isPending: false,
        isFlash: false,
        isSpace: false,
        index: i,
        progress: 1.0
      };
      continue;
    }

    const { scrambleStart, resolveThreshold } = schedule[i];

    if (p >= resolveThreshold) {
      // Resolved!
      const timeSinceResolve = p - resolveThreshold;
      const isFlash = timeSinceResolve <= flashDur && flashDur > 0;
      glyphs[i] = {
        char: targetChar,
        targetChar,
        isResolved: true,
        isScrambling: false,
        isPending: false,
        isFlash,
        isSpace: false,
        index: i,
        progress: 1.0
      };
    } else if (p >= scrambleStart) {
      // Actively scrambling!
      const charProgress = (p - scrambleStart) / Math.max(0.001, resolveThreshold - scrambleStart);
      const glyph = pickDeterministicGlyph(charset, i, cycle, seed);
      glyphs[i] = {
        char: glyph,
        targetChar,
        isResolved: false,
        isScrambling: true,
        isPending: false,
        isFlash: false,
        isSpace: false,
        index: i,
        progress: charProgress
      };
    } else {
      // Pending
      if (hidePending) {
        glyphs[i] = {
          char: '\u00A0', // non-breaking space for layout stability
          targetChar,
          isResolved: false,
          isScrambling: false,
          isPending: true,
          isFlash: false,
          isSpace: false,
          index: i,
          progress: 0.0
        };
      } else {
        // Subtle slow background cycle before active scramble
        const slowCycle = Math.floor(t * 8.0);
        const glyph = pickDeterministicGlyph(charset, i, slowCycle, seed + 999);
        glyphs[i] = {
          char: glyph,
          targetChar,
          isResolved: false,
          isScrambling: false,
          isPending: true,
          isFlash: false,
          isSpace: false,
          index: i,
          progress: 0.0
        };
      }
    }
  }

  // Optional leading frontier cursor
  if (options.leadChar && p < 1.0) {
    for (let i = 0; i < len; i++) {
      if (glyphs[i].isScrambling) {
        glyphs[i].char = options.leadChar;
        break;
      }
    }
  }

  return glyphs;
}

/**
 * Returns plain decoded text string at progress `progress` or time `t`.
 * 
 * @param {string} text - Final string
 * @param {number} progress - Animation progress [0.0 .. 1.0]
 * @param {Object} [options] - Decoder options (same as decodeTextToGlyphs)
 * @returns {string} Decoded string
 */
export function decodeText(text, progress, options = {}) {
  const glyphs = decodeTextToGlyphs(text, progress, options);
  let result = '';
  for (let i = 0; i < glyphs.length; i++) {
    result += glyphs[i].char;
  }
  return result;
}

// ============================================================================
// 4. HTML MARKUP GENERATOR & DOM APPLICATOR
// ============================================================================

/**
 * Renders high-performance HTML markup with GPU-accelerated styling classes.
 * Perfect for Cyberpunk, J-Pop MV, and Swiss Modernist kinetic titles.
 * 
 * Markup structure:
 *   <span class="decoder-char is-resolved" data-char="A">A</span>
 *   <span class="decoder-char is-scrambling is-flash" data-char="B" style="color: #0A2BF5;">カ</span>
 * 
 * @param {string} text - Final text
 * @param {number} progress - Animation progress [0.0 .. 1.0]
 * @param {Object} [options]
 * @param {string} [options.scrambleColor] - Optional inline CSS color for scrambling glyphs (e.g. '#0A2BF5' or '#00FF66')
 * @param {string} [options.flashColor] - Optional inline CSS color for newly resolved flash characters
 * @param {string} [options.className='decoder-char'] - Base CSS class
 * @returns {string} HTML string
 */
export function renderDecodedTextHTML(text, progress, options = {}) {
  const glyphs = decodeTextToGlyphs(text, progress, options);
  const baseClass = options.className || 'decoder-char';
  const scrambleColor = options.scrambleColor;
  const flashColor = options.flashColor;

  let html = '';
  for (let i = 0; i < glyphs.length; i++) {
    const g = glyphs[i];
    let classList = baseClass;
    let style = '';

    if (g.isSpace) {
      classList += ' is-space';
      html += `<span class="${classList}">${g.char === ' ' ? '&nbsp;' : g.char}</span>`;
      continue;
    }

    if (g.isResolved) {
      classList += ' is-resolved';
      if (g.isFlash) {
        classList += ' is-flash';
        if (flashColor) style = ` style="color: ${flashColor}; text-shadow: 0 0 12px ${flashColor};"`;
      }
    } else if (g.isScrambling) {
      classList += ' is-scrambling';
      if (scrambleColor) style = ` style="color: ${scrambleColor};"`;
    } else {
      classList += ' is-pending';
      style = ' style="opacity: 0.35;"';
    }

    // Escape HTML special characters
    const displayChar = g.char === '&' ? '&amp;' : g.char === '<' ? '&lt;' : g.char === '>' ? '&gt;' : g.char;
    const targetCharEsc = g.targetChar === '"' ? '&quot;' : g.targetChar;

    html += `<span class="${classList}" data-target="${targetCharEsc}"${style}>${displayChar}</span>`;
  }

  return html;
}

/**
 * High-performance DOM text or HTML update utility
 * Prevents DOM thrashing by checking if rendered string changed.
 * 
 * @param {HTMLElement} element - Target container element
 * @param {string} text - Final text string
 * @param {number} progress - Animation progress [0.0 .. 1.0]
 * @param {Object} [options]
 * @param {boolean} [options.asHTML=false] - If true, sets innerHTML with spans, otherwise textContent
 */
export function applyDecodedText(element, text, progress, options = {}) {
  if (!element) return;
  const asHTML = options.asHTML === true;

  if (asHTML) {
    const html = renderDecodedTextHTML(text, progress, options);
    if (element.__lastDecodedHTML !== html) {
      element.innerHTML = html;
      element.__lastDecodedHTML = html;
    }
  } else {
    const str = decodeText(text, progress, options);
    if (element.__lastDecodedText !== str) {
      element.textContent = str;
      element.__lastDecodedText = str;
    }
  }
}

// ============================================================================
// 5. TIMELINE ANIMATION HELPER
// ============================================================================

/**
 * Creates a reusable timeline evaluator function for a given text clip.
 * 
 * @param {string} text - Final target text
 * @param {Object} config
 * @param {number} [config.startTime=0] - Timeline start timestamp (seconds)
 * @param {number} [config.duration=1.5] - Animation duration (seconds)
 * @param {string} [config.charset='KATAKANA'] - Charset
 * @param {string} [config.mode='left-to-right'] - Mode
 * @param {number} [config.seed=1337] - Seed
 * @returns {Function} Function (t) => { text, html, progress, isComplete }
 */
export function createDecodedTimeline(text, config = {}) {
  const start = config.startTime ?? 0.0;
  const dur = Math.max(0.001, config.duration ?? 1.5);

  return function evaluate(t) {
    const elapsed = t - start;
    const progress = Math.max(0.0, Math.min(1.0, elapsed / dur));
    const opts = { ...config, t };

    return {
      text: decodeText(text, progress, opts),
      html: renderDecodedTextHTML(text, progress, opts),
      glyphs: decodeTextToGlyphs(text, progress, opts),
      progress,
      isComplete: progress >= 1.0,
      isActive: elapsed >= 0 && elapsed <= dur
    };
  };
}
