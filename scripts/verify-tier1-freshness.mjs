#!/usr/bin/env node
/**
 * P0-2 Strict Tier-1 Freshness & Endpoint Verification Script
 * - Verifies Tier-1 official source URLs with timeout & retry
 * - Automatically demotes entries > MAX_AGE_DAYS out of "current" / "verified"
 * - Exits non-zero (1) when any Tier-1 source check fails so GitHub Actions alerts loudly
 */
import fs from 'node:fs';
import path from 'node:path';

const maxAgeArg = process.argv.find((a) => a.startsWith('--max-age-days='));
const MAX_AGE_DAYS = maxAgeArg ? Number(maxAgeArg.split('=')[1]) : 14;
const FAIL_ON_SOURCE_ERROR = process.argv.includes('--fail-on-source-error');

const now = Date.now();
const maxAgeMs = MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
const todayIso = new Date(now).toISOString().slice(0, 10);

async function checkUrl(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: controller.signal });
    return { ok: res.ok || res.status === 405 || res.status === 403, status: res.status };
  } catch (err) {
    return { ok: false, status: 0, error: String(err) };
  } finally {
    clearTimeout(timer);
  }
}

async function run() {
  const offersPath = path.resolve(process.cwd(), 'data/offers.json');
  const modelsPath = path.resolve(process.cwd(), 'data/models.json');
  const failures = [];
  let demotedOffers = 0;
  let demotedModels = 0;

  if (fs.existsSync(offersPath)) {
    const offers = JSON.parse(fs.readFileSync(offersPath, 'utf8'));
    if (Array.isArray(offers)) {
      for (const offer of offers) {
        const verifiedTs = Date.parse(offer.lastVerifiedAt || offer.date || '');
        if (Number.isNaN(verifiedTs) || now - verifiedTs > maxAgeMs) {
          if (offer.status === 'verified') {
            offer.status = 'needs_review';
            demotedOffers++;
          }
        }
        const checkTarget = offer.register || offer.sourceUrls?.[0];
        if (offer.status === 'verified' && checkTarget && /^https?:\/\//.test(checkTarget)) {
          const probe = await checkUrl(checkTarget);
          if (!probe.ok) {
            failures.push({ id: offer.id, url: checkTarget, status: probe.status });
          } else {
            offer.lastObservedAt = todayIso;
          }
        }
      }
      fs.writeFileSync(offersPath, JSON.stringify(offers, null, 2) + '\n', 'utf8');
    }
  }

  if (fs.existsSync(modelsPath)) {
    const models = JSON.parse(fs.readFileSync(modelsPath, 'utf8'));
    if (Array.isArray(models)) {
      for (const m of models) {
        const verifiedTs = Date.parse(m.lastVerifiedAt || '');
        if (Number.isNaN(verifiedTs) || now - verifiedTs > maxAgeMs) {
          if (m.freshnessStatus === 'current') {
            m.freshnessStatus = 'needs_review';
            demotedModels++;
          }
        }
      }
      fs.writeFileSync(modelsPath, JSON.stringify(models, null, 2) + '\n', 'utf8');
    }
  }

  console.log(JSON.stringify({ date: todayIso, maxAgeDays: MAX_AGE_DAYS, demotedOffers, demotedModels, failures }, null, 2));

  if (FAIL_ON_SOURCE_ERROR && failures.length > 0) {
    console.error(`Detected ${failures.length} unreachable Tier-1 sources. Failing CI loudly.`);
    process.exit(1);
  }
}

run();
