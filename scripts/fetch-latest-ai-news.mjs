#!/usr/bin/env node
/**
 * Periodic AI News & Release Enrichment Script for freellm.top
 * Fetches latest LLM API news (Hacker News Algolia) and key open-source releases,
 * deduplicates, and writes data/news-feed.json to keep content & GEO signals fresh.
 */
import fs from 'node:fs';
import path from 'node:path';

async function fetchJson(url, headers = {}) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function run() {
  const keywords = ['LLM', 'Gemini', 'DeepSeek', 'Claude', 'OpenAI'];
  const seenIds = new Set();
  const hnItems = [];

  for (const kw of keywords) {
    try {
      const hn = await fetchJson(
        `https://hn.algolia.com/api/v1/search_by_date?query=${encodeURIComponent(kw)}&tags=story&numericFilters=points%3E25&hitsPerPage=6`
      );
      for (const h of hn.hits || []) {
        if (!h.title || seenIds.has(h.objectID)) continue;
        seenIds.add(h.objectID);
        hnItems.push({
          id: `hn-${h.objectID}`,
          title: h.title,
          url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
          source: 'Hacker News',
          publishedAt: h.created_at,
          points: h.points || 0,
        });
      }
    } catch (err) {
      console.warn(`HN keyword fetch failed for ${kw}:`, err.message);
    }
  }

  const repos = ['ollama/ollama', 'cline/cline', 'Aider-AI/aider'];
  const ghItems = [];
  for (const r of repos) {
    const rels = await fetchJson(`https://api.github.com/repos/${r}/releases?per_page=3`, {
      Accept: 'application/vnd.github+json',
    });
    for (const rel of rels) {
      ghItems.push({
        id: `gh-${r}-${rel.id}`,
        title: `${r.split('/')[1]} ${rel.tag_name}`,
        url: rel.html_url,
        source: 'GitHub Releases',
        publishedAt: rel.published_at,
      });
    }
  }

  const merged = [...ghItems, ...hnItems]
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
    .slice(0, 30);

  const outPath = path.resolve(process.cwd(), 'data/news-feed.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(
    outPath,
    JSON.stringify({ updatedAt: new Date().toISOString(), count: merged.length, items: merged }, null, 2) + '\n',
    'utf8'
  );
  console.log(`Wrote ${merged.length} fresh AI news items to data/news-feed.json`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
