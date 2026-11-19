/**
 * Official Curated Template Registry
 * 
 * Auto-generated registry loading all curated aesthetic motion graphic templates.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const TEMPLATE_IDS = [
  "launch-alchemist4real",
  "editorial-cobalt",
  "monochrome-tokyo",
  "acid-cyber",
  "earth-bauhaus",
  "luxury-vogue",
  "swiss-international",
  "y2k-camcorder",
  "brutalist-hazard",
  "jpop-cyber-pv",
  "spring-editorial-pro",
  "vertical-reels-hype"
];

export function getTemplate(id) {
  const filePath = path.join(__dirname, `${id}.json`);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Template "${id}" not found. Available: ${TEMPLATE_IDS.join(', ')}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

export function getAllTemplates() {
  return TEMPLATE_IDS.map(id => getTemplate(id));
}
