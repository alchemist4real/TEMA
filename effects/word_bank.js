/**
 * Curated Kinetic Word Bank & Copywriting Engine
 * 
 * Specialized kinetic typography, copywriting vocabulary, and thematic word chains
 * adapted for high-aesthetic motion graphic video templates.
 * 
 * Domains:
 * 1. swiss_editorial      - International Typographic Style, grid discipline, objective rationalism
 * 2. japanese_kanji_romaji - Tokyo cyberpunk, Shibuya neon, paired Kanji/Romaji kinetic lyrics
 * 3. cyber_glitch         - Y2K net culture, voltage surges, CRT scanlines, hardware overclocking
 * 4. bauhaus_modernist    - Weimar/Dessau modernist vocabulary, elemental geometry, form/function
 * 5. haute_couture        - French runway silhouettes, Paris atelier craftsmanship, luxury Vogue
 * 6. viral_hooks          - Short-form TikTok/Reels retention hooks (first 1.5s visual capture)
 * 7. saas_tech_launch     - Developer-first SaaS drops, agentic intelligence, zero-latency cloud
 * 8. credits_outro        - Cinematic credits, audio mixing citations, studio epilogues
 */

import { WORD_BANK as RAW_WORD_BANK } from '../data/word_bank_data.js';

let _cachedWordBank = RAW_WORD_BANK;

/**
 * Load and cache the curated Word Bank JSON
 * @returns {object} The complete word bank dataset
 */
export function getWordBank() {
  return _cachedWordBank || RAW_WORD_BANK;
}

/**
 * Get all available aesthetic category keys
 * @returns {string[]} List of 8 category IDs
 */
export function getCategories() {
  const bank = getWordBank();
  return Object.keys(bank.categories || {});
}

/**
 * Normalize and resolve category alias or template ID to a valid category key
 * @param {string} input - Category name, template ID, or alias
 * @returns {string} Canonical category key
 */
export function resolveCategory(input) {
  if (!input) return 'swiss_editorial';
  const clean = String(input).toLowerCase().trim().replace(/[- ]/g, '_');

  const aliases = {
    // Swiss Editorial
    'swiss': 'swiss_editorial',
    'editorial': 'swiss_editorial',
    'swiss_editorial': 'swiss_editorial',
    'editorial_cobalt': 'swiss_editorial',
    'swiss_international': 'swiss_editorial',
    'spring_editorial_pro': 'swiss_editorial',
    'grid': 'swiss_editorial',

    // Japanese / Tokyo / Cyberpunk
    'japanese': 'japanese_kanji_romaji',
    'kanji': 'japanese_kanji_romaji',
    'romaji': 'japanese_kanji_romaji',
    'japanese_kanji_romaji': 'japanese_kanji_romaji',
    'tokyo': 'japanese_kanji_romaji',
    'monochrome_tokyo': 'japanese_kanji_romaji',
    'jpop': 'japanese_kanji_romaji',
    'jpop_cyber_pv': 'japanese_kanji_romaji',
    'shibuya': 'japanese_kanji_romaji',

    // Cyber Glitch
    'cyber': 'cyber_glitch',
    'glitch': 'cyber_glitch',
    'cyber_glitch': 'cyber_glitch',
    'acid_cyber': 'cyber_glitch',
    'y2k': 'cyber_glitch',
    'y2k_camcorder': 'cyber_glitch',
    'brutalist_hazard': 'cyber_glitch',
    'hazard': 'cyber_glitch',

    // Bauhaus Modernist
    'bauhaus': 'bauhaus_modernist',
    'modernist': 'bauhaus_modernist',
    'bauhaus_modernist': 'bauhaus_modernist',
    'earth_bauhaus': 'bauhaus_modernist',
    'dessau': 'bauhaus_modernist',
    'gestalt': 'bauhaus_modernist',

    // Haute Couture
    'couture': 'haute_couture',
    'haute': 'haute_couture',
    'haute_couture': 'haute_couture',
    'luxury': 'haute_couture',
    'luxury_vogue': 'haute_couture',
    'vogue': 'haute_couture',
    'paris': 'haute_couture',

    // Viral Hooks
    'viral': 'viral_hooks',
    'hooks': 'viral_hooks',
    'viral_hooks': 'viral_hooks',
    'reels': 'viral_hooks',
    'shorts': 'viral_hooks',
    'tiktok': 'viral_hooks',
    'vertical_reels_hype': 'viral_hooks',
    'hype': 'viral_hooks',

    // SaaS Tech Launch
    'saas': 'saas_tech_launch',
    'tech': 'saas_tech_launch',
    'launch': 'saas_tech_launch',
    'saas_tech_launch': 'saas_tech_launch',
    'agentic': 'saas_tech_launch',
    'developer': 'saas_tech_launch',

    // Credits Outro
    'credits': 'credits_outro',
    'outro': 'credits_outro',
    'credits_outro': 'credits_outro',
    'colophon': 'credits_outro',
    'epilogue': 'credits_outro'
  };

  if (aliases[clean]) return aliases[clean];

  // Fuzzy check
  const cats = getCategories();
  for (const cat of cats) {
    if (clean.includes(cat) || cat.includes(clean)) return cat;
  }

  return 'swiss_editorial';
}

/**
 * Format string according to requested casing
 * @param {string} text - Input text
 * @param {'upper'|'lower'|'title'|'raw'} casing - Target casing
 * @returns {string}
 */
export function formatCasing(text, casing = 'raw') {
  if (!text) return '';
  switch (casing) {
    case 'upper':
      return text.toUpperCase();
    case 'lower':
      return text.toLowerCase();
    case 'title':
      return text.replace(/\w\S*/g, w => w.charAt(0).toUpperCase() + w.substr(1).toLowerCase());
    case 'raw':
    default:
      return text;
  }
}

/**
 * Pick a single random word from a specified category
 * @param {string} category - Category name or alias
 * @param {object} [options]
 * @param {'upper'|'lower'|'title'|'raw'} [options.casing='raw']
 * @returns {string}
 */
export function getRandomWord(category = 'swiss_editorial', options = {}) {
  const catKey = resolveCategory(category);
  const bank = getWordBank();
  const catData = bank.categories[catKey] || bank.categories['swiss_editorial'];
  const words = catData.words || [];

  if (words.length === 0) return 'KINETIC';
  const picked = words[Math.floor(Math.random() * words.length)];
  return formatCasing(picked, options.casing);
}

/**
 * Get multiple distinct random words from a category
 * @param {string} category - Category name or alias
 * @param {number} [count=10] - Number of words to return
 * @param {object} [options]
 * @returns {string[]}
 */
export function getRandomWords(category = 'swiss_editorial', count = 10, options = {}) {
  const catKey = resolveCategory(category);
  const bank = getWordBank();
  const catData = bank.categories[catKey] || bank.categories['swiss_editorial'];
  const words = [...(catData.words || ['KINETIC'])];

  // Fisher-Yates shuffle
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }

  const result = [];
  for (let i = 0; i < count; i++) {
    const word = words[i % words.length];
    result.push(formatCasing(word, options.casing));
  }
  return result;
}

/**
 * Roll a thematic kinetic word chain specifically tailored for CONFIG.finaleWords
 * 
 * Creates a rhythmic cadence of 16-17 words matching the drum beats, interleaving
 * creator identity, thematic vocabulary, and punctuation accents (e.g. trailing period).
 * 
 * @param {string} category - Aesthetic category or template ID
 * @param {number} [length=16] - Total sequence length (default 16 beats)
 * @param {object} [options]
 * @param {string} [options.creatorName] - Creator name to interleave
 * @param {string} [options.handle] - Creator handle (e.g., @alexrivera)
 * @param {boolean} [options.includePunctuation=true] - Add rhythmic periods (e.g. "word.")
 * @param {'lower'|'upper'|'raw'} [options.casing='lower']
 * @returns {string[]} Formatted word chain for CONFIG.finaleWords
 */
export function rollThematicWordChain(category = 'swiss_editorial', length = 16, options = {}) {
  let seqLength = length;
  let opts = options;
  if (typeof length === 'object' && length !== null) {
    opts = length;
    seqLength = opts.length || opts.count || 16;
  } else if (typeof seqLength !== 'number') {
    seqLength = 16;
  }

  const catKey = resolveCategory(category);
  const bank = getWordBank();
  const catData = bank.categories[catKey] || bank.categories['swiss_editorial'];
  const words = catData.words || ['kinetic', 'motion', 'archive', 'vision'];
  const casing = opts.casing || 'lower';
  const includePunctuation = opts.includePunctuation !== false;

  const creator = opts.creatorName ? opts.creatorName.split(' ')[0] : null;
  const handle = opts.handle || opts.creatorHandle || null;

  // Shuffle source words
  const shuffled = [...words].sort(() => 0.5 - Math.random());
  const chain = [];

  for (let i = 0; i < seqLength; i++) {
    // Interleave creator on anchor cadence beats (0, 7, 10, seqLength - 1) if available
    if (creator && (i === 0 || i === 7 || i === 10 || i === seqLength - 1)) {
      const punct = (includePunctuation && (i === 7 || i === 10)) ? '.' : '';
      chain.push(formatCasing(`${creator}${punct}`, casing));
      continue;
    }

    // Interleave handle on beat 3 or 9
    if (handle && (i === 3 || i === 9)) {
      chain.push(handle);
      continue;
    }

    // Otherwise grab thematic word from category
    let word = shuffled[i % shuffled.length];
    
    // Periodically add trailing period for kinetic punch
    if (includePunctuation && (i % 4 === 1) && !word.endsWith('.')) {
      word = `${word}.`;
    }

    chain.push(formatCasing(word, casing));
  }

  return chain;
}

/**
 * Retrieve paired bilingual subtitles (Kanji, Romaji, English)
 * @param {number} [count=5] - Number of pairs to retrieve
 * @param {object} [options]
 * @returns {Array<{kanji: string, romaji: string, english: string}>}
 */
export function getPairedSubtitles(count = 5, options = {}) {
  const bank = getWordBank();
  const jp = bank.categories.japanese_kanji_romaji;
  if (!jp || !jp.pairs) return [];

  const shuffled = [...jp.pairs].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

/**
 * Pick a single random paired subtitle
 * @returns {{kanji: string, romaji: string, english: string}}
 */
export function getRandomPairedSubtitle() {
  const pairs = getPairedSubtitles(1);
  return pairs[0] || { kanji: "嵐の海", romaji: "Arashi no Umi", english: "Sea of Storms" };
}

/**
 * Pick a punchy kinetic phrase from a category
 * @param {string} category - Category name or alias
 * @param {object} [options]
 * @returns {string}
 */
export function getRandomPhrase(category = 'swiss_editorial', options = {}) {
  const catKey = resolveCategory(category);
  const bank = getWordBank();
  const catData = bank.categories[catKey] || bank.categories['swiss_editorial'];
  const phrases = catData.phrases || [];

  if (phrases.length === 0) return 'KINETIC EDITORIAL // 2026';
  const picked = phrases[Math.floor(Math.random() * phrases.length)];
  return formatCasing(picked, options.casing || 'raw');
}

/**
 * Pick a curated tagline for CONFIG.creator.tagline
 * @param {string} category - Category name or alias
 * @param {object} [options]
 * @returns {string}
 */
export function getRandomTagline(category = 'swiss_editorial', options = {}) {
  const catKey = resolveCategory(category);
  const bank = getWordBank();
  const catData = bank.categories[catKey] || bank.categories['swiss_editorial'];
  const taglines = catData.taglines || [];

  if (taglines.length === 0) return 'EDITORIAL CREATIVE DIRECTION';
  const picked = taglines[Math.floor(Math.random() * taglines.length)];
  return formatCasing(picked, options.casing || 'upper');
}

/**
 * Pick a curated caption from a category
 * @param {string} category - Category name or alias
 * @param {object} [options]
 * @returns {string}
 */
export function getRandomCaption(category = 'swiss_editorial', options = {}) {
  const catKey = resolveCategory(category);
  const bank = getWordBank();
  const catData = bank.categories[catKey] || bank.categories['swiss_editorial'];
  const captions = catData.captions || [];

  if (captions.length === 0) return 'vol. 2026 · creative direction // studio archive';
  const picked = captions[Math.floor(Math.random() * captions.length)];
  return formatCasing(picked, options.casing || 'raw');
}

/**
 * Resolve contextual phrases, kinetic chains, and taglines for any template
 * 
 * @param {string} templateIdOrCategory - Template ID (e.g. 'jpop-cyber-pv') or category
 * @param {object} [options]
 * @param {string} [options.creatorName] - Creator name
 * @param {string} [options.handle] - Creator handle
 * @returns {object} High-aesthetic kinetic typography package
 */
export function resolveContextualPhrases(templateIdOrCategory, options = {}) {
  const category = resolveCategory(templateIdOrCategory);
  const bank = getWordBank();
  const catData = bank.categories[category] || bank.categories['swiss_editorial'];

  const finaleWords = rollThematicWordChain(category, 16, {
    creatorName: options.creatorName,
    handle: options.handle,
    casing: options.casing || 'lower'
  });

  const tagline = getRandomTagline(category, { casing: 'upper' });
  const phrases = catData.phrases ? [...catData.phrases].slice(0, 4) : [];
  const captions = catData.captions ? [...catData.captions].slice(0, 4) : [];

  // Generate overprint beats structure matching config.js
  const overprintWords = getRandomWords(category, 4, { casing: 'lower' });
  const overprintBeats = [
    {
      sub: phrases[0] ? phrases[0].toLowerCase() : "editorial anthology // 2026",
      word: overprintWords[0],
      caption: captions[0] || "vol. 2026 · creative direction // studio archive"
    },
    {
      sub: phrases[1] ? phrases[1].toLowerCase() : "visual direction // 2026",
      word: overprintWords[1],
      caption: captions[1] || "sleight of hand · creative archive"
    },
    {
      sub: `${options.handle || '@studio'} // notes`,
      word: overprintWords[2],
      caption: captions[2] || "creative direction · chapter 06"
    },
    {
      sub: "final chapter // approaching climax",
      word: overprintWords[3],
      caption: captions[3] || "studio archive · climax imminent"
    }
  ];

  let badgeKanji = "嵐の海";
  if (catData.pairs && catData.pairs.length > 0) {
    badgeKanji = catData.pairs[0].kanji;
  } else if (category === 'japanese_kanji_romaji') {
    badgeKanji = "超電導電脳";
  } else if (category === 'bauhaus_modernist') {
    badgeKanji = "幾何学構造";
  } else if (category === 'cyber_glitch') {
    badgeKanji = "超電子回路";
  }

  return {
    category,
    categoryName: catData.name,
    tagline,
    finaleWords,
    phrases,
    overprintBeats,
    badgeKanji,
    pairedSubtitles: getPairedSubtitles(4)
  };
}

// Export pre-loaded word bank for direct inspectability
export const WORD_BANK = getWordBank();
