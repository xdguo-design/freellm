#!/usr/bin/env node
/**
 * P0-1 Migration Script for xdguo-design/freellm
 * Batch-injects <meta name="robots" content="noindex, follow" /> into legacy
 * non-AI utility pages under tools/tools/*.html so Google AdSense and Googlebot
 * stop penalizing the main AI directory for off-topic thin pages, while keeping
 * existing bookmarks functional without 404 errors.
 */
import fs from 'node:fs';
import path from 'node:path';

const TOOLS_DIR = path.resolve(process.cwd(), 'tools/tools');
const KEEP_AI_TOOLS = new Set([
  'json-format.html',
  'json-schema.html',
  'token-counter.html',
  'markdown-preview.html',
  'base64.html',
]);

if (!fs.existsSync(TOOLS_DIR)) {
  console.log('No tools/tools directory found; skipping.');
  process.exit(0);
}

const files = fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith('.html'));
let updated = 0;
let alreadyMarked = 0;
let kept = 0;

for (const file of files) {
  if (KEEP_AI_TOOLS.has(file)) {
    kept++;
    continue;
  }
  const fullPath = path.join(TOOLS_DIR, file);
  const html = fs.readFileSync(fullPath, 'utf8');

  if (/name=["']robots["'][^>]*noindex/i.test(html)) {
    alreadyMarked++;
    continue;
  }

  const metaTag = '  <meta name="robots" content="noindex, follow" />\n';
  const nextHtml = html.includes('</head>')
    ? html.replace('</head>', metaTag + '</head>')
    : metaTag + html;

  fs.writeFileSync(fullPath, nextHtml, 'utf8');
  updated++;
}

console.log(
  JSON.stringify({ totalScanned: files.length, injectedNoindex: updated, alreadyMarked, keptAiTools: kept }, null, 2)
);
