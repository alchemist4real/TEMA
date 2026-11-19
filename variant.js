/**
 * Video Variation Generator & Official Template Manager
 * 
 * Manages official curated editorial video templates from the `templates/` directory.
 * 
 * Usage:
 *   node variant.js --list
 *   node variant.js --template=editorial-cobalt
 *   node variant.js --template=monochrome-tokyo
 *   node variant.js --template=luxury-vogue --name="SOPHIA LOR" --handle="@sophialor"
 *   node variant.js --template=brutalist-hazard --render
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { TEMPLATE_IDS, getTemplate, getAllTemplates } from './templates/index.js';
import { rollThematicWordChain, getRandomTagline, getRandomWords, resolveCategory, getCategories } from './effects/word_bank.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CONFIG_PATH = path.join(__dirname, 'config.js');

export async function applyTemplate(templateId, customOverrides = {}) {
  // Normalize alias
  const normalizedId = templateId === 'default' ? 'editorial-cobalt' : templateId;

  let template;
  try {
    template = getTemplate(normalizedId);
  } catch (err) {
    console.error(`\n❌ Error: ${err.message}`);
    console.log(`\nAvailable templates:\n• ${TEMPLATE_IDS.join('\n• ')}\n`);
    process.exit(1);
  }

  // Determine aspect ratio (CLI override > template default > 16:9)
  const targetAspect = customOverrides.aspectRatio || template.aspectRatio || "16:9";

  // Clone template configuration
  const configModule = {
    aspectRatio: targetAspect,
    creator: { ...template.creator },
    theme: { ...template.theme },
    visuals: { ...template.visuals },
    intro: { ...template.intro },
    flankingSequence: [ ...template.flankingSequence ],
    moodboard: { ...template.moodboard },
    overprintBeats: [ ...template.overprintBeats ],
    finaleWords: [ ...template.finaleWords ],
    outro: { ...template.outro }
  };

  // Apply custom CLI overrides if provided
  if (customOverrides.name) {
    configModule.creator.fullName = customOverrides.name.toUpperCase();
    configModule.creator.displayName = customOverrides.name.toLowerCase().split(' ')[0];
  }
  if (customOverrides.handle) {
    configModule.creator.handle = customOverrides.handle;
  }
  if (customOverrides.tagline) {
    configModule.creator.tagline = customOverrides.tagline.toUpperCase();
  }
  if (customOverrides.halftone !== undefined) {
    if (!configModule.visuals) configModule.visuals = {};
    if (!configModule.visuals.halftone) configModule.visuals.halftone = {};
    configModule.visuals.halftone.enabled = customOverrides.halftone === 'true' || customOverrides.halftone === true;
  }

  // Apply curated word bank overrides if --words=<category> or --shuffle-words provided
  let appliedWordCategory = null;
  if (customOverrides.words || customOverrides.wordsCategory || customOverrides.shuffleWords) {
    const rawInput = customOverrides.words || customOverrides.wordsCategory;
    appliedWordCategory = rawInput 
      ? resolveCategory(rawInput) 
      : resolveCategory(template.id);

    // Roll dynamic kinetic finale words matching drum cadence
    configModule.finaleWords = rollThematicWordChain(appliedWordCategory, 16, {
      creatorName: configModule.creator.displayName,
      handle: configModule.creator.handle,
      casing: 'lower',
      includePunctuation: true
    });

    // If tagline was not explicitly overridden by user, roll fresh tagline from word bank
    if (!customOverrides.tagline) {
      configModule.creator.tagline = getRandomTagline(appliedWordCategory, { casing: 'upper' });
    }
  }

  // Re-sync intro names and credits if custom name provided
  if (customOverrides.name || customOverrides.handle) {
    const firstName = configModule.creator.displayName;
    const lastName = configModule.creator.fullName.split(' ').slice(1).join(' ').toLowerCase() || firstName;
    const handle = configModule.creator.handle;

    configModule.intro.names = [firstName, lastName, handle, configModule.creator.secondaryHandle];
    configModule.outro.creditsSequence = [
      firstName.charAt(0).toUpperCase() + firstName.slice(1),
      lastName.charAt(0).toUpperCase() + lastName.slice(1),
      handle,
      'creative',
      firstName.charAt(0).toUpperCase() + firstName.slice(1)
    ];
    configModule.outro.thanksSub = `${firstName} · ${lastName} · ${handle} · 2026`;
  }

  // Write back formatted config.js
  const content = `/**
 * Kinetic Editorial Video Engine - Template Configuration
 * 
 * Active Template: "${template.name}" [${template.id}]
 * Category: ${template.category}
 * Auto-applied via variant generator.
 */

export const CONFIG = ${JSON.stringify(configModule, null, 2)};
`;

  fs.writeFileSync(CONFIG_PATH, content, 'utf-8');

  console.log(`\n======================================================`);
  console.log(`✨ APPLIED TEMPLATE: ${template.name.toUpperCase()}`);
  console.log(`======================================================`);
  console.log(`📁 Template ID  : ${template.id}`);
  console.log(`🏷️  Category     : ${template.category}`);
  console.log(`📐 Aspect Ratio : ${configModule.aspectRatio} (${configModule.aspectRatio === '9:16' ? 'Vertical 1080x1920 Mobile / Reels' : 'Landscape 1920x1080 Full HD'})`);
  console.log(`🎨 Primary Color: ${configModule.theme.primaryBlue} | Accent: ${configModule.theme.accentRed}`);
  console.log(`🖨️  Halftone Dot : ${configModule.visuals.halftone.enabled ? `ENABLED (${configModule.visuals.halftone.dotSize}px @ ${configModule.visuals.halftone.angle}°)` : 'DISABLED'}`);
  console.log(`👤 Creator      : ${configModule.creator.fullName} (${configModule.creator.handle})`);
  console.log(`🎯 Tagline      : ${configModule.creator.tagline}`);
  if (appliedWordCategory) {
    console.log(`🔤 Word Bank     : ${appliedWordCategory} (Auto-filled finaleWords & tagline)`);
  }
  console.log(`📄 Saved to     : ${CONFIG_PATH}\n`);
}

// CLI Argument Handling (only when executed directly as main script)
const isMainScript = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainScript) {
  const args = process.argv.slice(2);
  const options = {};
  let selectedTemplate = null;
  let shouldRender = false;
  let shouldList = false;

  args.forEach(arg => {
    if (arg === '--list' || arg === '-l') shouldList = true;
    if (arg === '--render' || arg === '-r') shouldRender = true;
    if (arg === '--vertical' || arg === '-v') options.aspectRatio = '9:16';
    if (arg === '--horizontal' || arg === '-h') options.aspectRatio = '16:9';
    if (arg.startsWith('--aspect=')) {
      const val = arg.split('=')[1];
      options.aspectRatio = (val === '9:16' || val === 'vertical' || val === 'reels' || val === 'shorts') ? '9:16' : '16:9';
    }
    if (arg.startsWith('--template=')) selectedTemplate = arg.split('=')[1];
    if (arg.startsWith('--preset=')) selectedTemplate = arg.split('=')[1];
    if (arg.startsWith('--name=')) options.name = arg.split('=')[1];
    if (arg.startsWith('--handle=')) options.handle = arg.split('=')[1];
    if (arg.startsWith('--tagline=')) options.tagline = arg.split('=')[1];
    if (arg.startsWith('--words=')) options.words = arg.split('=')[1];
    if (arg === '--shuffle-words') options.shuffleWords = true;
    if (arg.startsWith('--halftone=')) options.halftone = arg.split('=')[1];
  });

  if (shouldList) {
    const templates = getAllTemplates();
    console.log('\n========================================================================');
    console.log('       OFFICIAL CURATED TEMPLATE LIST (KINETIC EDITORIAL VIDEO)        ');
    console.log('========================================================================\n');

    templates.forEach((t, i) => {
      const shortcutMap = {
        'acid-cyber': 'cyber',
        'vertical-reels-hype': 'hype'
      };
      const shortcut = shortcutMap[t.id] || t.id.split('-')[0];
      console.log(`${i + 1}. [${t.id}] - ${t.name}`);
      console.log(`   Category   : ${t.category} ${t.badge ? `[${t.badge}]` : ''}`);
      console.log(`   Colors     : Primary ${t.theme.primaryBlue} | Accent ${t.theme.accentRed}`);
      console.log(`   Halftone   : ${t.visuals.halftone.dotSize}px dots @ ${t.visuals.halftone.angle}° angle`);
      console.log(`   Aesthetic  : ${t.description}`);
      console.log(`   Apply via  : npm run template:${shortcut} OR node variant.js --template=${t.id}\n`);
    });
    process.exit(0);
  }

  if (!selectedTemplate && !options.name && !options.aspectRatio && !options.halftone && !options.handle && !options.tagline && !options.words && !options.shuffleWords) {
    console.log('Kinetic Editorial Video Engine - Template Selector');
    console.log('Usage:');
    console.log('  node variant.js --template=<template-id> [--aspect=9:16|16:9] [--vertical] [--name="<Name>"] [--render]');
    console.log('  node variant.js --words=<category>             (auto-fill finaleWords & tagline from word bank)');
    console.log('  node variant.js --shuffle-words                (shuffle finaleWords & tagline from template category)');
    console.log('  node variant.js --aspect=9:16  (generates vertical Reels / Shorts version of active template)');
    console.log('  node variant.js --vertical     (shortcut for --aspect=9:16)');
    console.log('  node variant.js --list');
    console.log(`\nAvailable Word Bank categories:\n  • ${getCategories().join('\n  • ')}`);
    console.log(`\nRun "node variant.js --list" to view all ${TEMPLATE_IDS.length} curated templates.`);
    process.exit(0);
  }

  // Preserve existing template from config.js if no explicit template passed
  let targetTemplateId = selectedTemplate;
  if (!targetTemplateId) {
    if (fs.existsSync(CONFIG_PATH)) {
      const content = fs.readFileSync(CONFIG_PATH, 'utf-8');
      const match = content.match(/\[([a-z0-9-]+)\]/);
      if (match && TEMPLATE_IDS.includes(match[1])) {
        targetTemplateId = match[1];
      }
    }
  }

  applyTemplate(targetTemplateId || 'editorial-cobalt', options).then(() => {
    if (shouldRender) {
      console.log('🎬 Spawning video render process (npm run render)...');
      const child = spawn('node', ['render.js'], { stdio: 'inherit', cwd: __dirname });
      child.on('close', code => process.exit(code));
    }
  });
}
