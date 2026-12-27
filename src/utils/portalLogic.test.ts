import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (/\.(jpe?g|png|webp|gif|svg)(\?.*)?$/i.test(url)) {
      return { format: 'module', shortCircuit: true, source: 'export default "";' };
    }
    return nextLoad(url, context);
  },
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { assignUniqueCovers, BESPOKE_IMAGES } from './mediaRegistry';
import {
  BENCHMARK_MODELS,
  computeWeightedScore,
  filterActiveLatestOffers,
  rankModelsByWeights,
  SCENARIO_PRESETS,
} from './modelBenchmarks';
import { buildPageJsonLd, ROUTE_SEO_META } from './seoGeo';
import {
  AGENT_SERIES,
  filterUserOwnWeChatLinks,
  ORIGINAL_HOME_POSTS,
  seriesArticleToBrief,
} from '../data/originalContent';
import type { PageId } from '../data/portalData';
import type { WeChatLinkEntry } from '../lib/firebase';

test('assignUniqueCovers guarantees zero duplicate photos or art motif+palette pairs across 24 items', () => {
  const items = Array.from({ length: 24 }, (_, idx) => ({
    id: `item-${idx}`,
    title: `测试专题文章 ${idx} · 水波纹与跨本体映射`,
    categoryLabel: idx % 2 === 0 ? 'Skill 动效' : '本体知识库',
    // Simulate a duplicate cover image URL being passed on items 0 and 1
    coverImage: idx <= 1 ? 'https://mmbiz.qpic.cn/same-cover.jpg' : undefined,
  }));

  const preferred: Record<string, string> = {
    'item-2': BESPOKE_IMAGES.geminiSeries,
    'item-3': BESPOKE_IMAGES.geminiSeries, // Intentionally duplicated preferred photo
    'item-4': BESPOKE_IMAGES.modelBench,
  };

  const assigned = assignUniqueCovers(items, preferred);
  assert.equal(assigned.size, 24);

  const seenPhotos = new Set<string>();
  const seenArtSigs = new Set<string>();

  for (const item of items) {
    const cover = assigned.get(item.id);
    assert.ok(cover, `Missing cover for ${item.id}`);
    if (cover.kind === 'photo') {
      assert.equal(seenPhotos.has(cover.src), false, `Duplicate photo URL detected: ${cover.src}`);
      seenPhotos.add(cover.src);
    } else {
      const sig = `${cover.motif}:${cover.paletteIndex}`;
      assert.equal(seenArtSigs.has(sig), false, `Duplicate art signature detected: ${sig}`);
      seenArtSigs.add(sig);
    }
  }

  // item-0 keeps its real WeChat cover; item-1 must NOT repeat the same photo URL
  assert.equal(assigned.get('item-0')?.kind, 'photo');
  assert.equal(assigned.get('item-1')?.kind, 'editorial-art');
  // item-2 gets preferred photo; item-3 must NOT repeat geminiSeries
  assert.equal(assigned.get('item-2')?.kind, 'photo');
  assert.equal(assigned.get('item-3')?.kind, 'editorial-art');
});

test('ORIGINAL_HOME_POSTS each resolve to a distinct topic-matched editorial schematic with zero repetition', () => {
  const covers = assignUniqueCovers(
    ORIGINAL_HOME_POSTS.map((p) => ({ id: p.id, title: p.title, categoryLabel: p.tags[0] }))
  );
  const sigs = new Set<string>();
  for (const post of ORIGINAL_HOME_POSTS) {
    const c = covers.get(post.id);
    assert.ok(c && c.kind === 'editorial-art', `Post ${post.id} should render bespoke schematic`);
    const sig = `${c.motif}:${c.paletteIndex}`;
    assert.equal(sigs.has(sig), false, `Duplicate home post schematic signature: ${sig}`);
    sigs.add(sig);
  }
});

test('filterActiveLatestOffers excludes expired and paid-subscription-only offers', () => {
  const sampleOffers = [
    {
      id: 'claude-max-team-api-credits',
      name: 'Claude Max / Team API Credits',
      provider: 'Anthropic',
      productType: 'api',
      validity: '周期末过期',
      lastVerifiedAt: '2026-10-01',
    },
    {
      id: 'old-expired-promo',
      name: 'Legacy Promo',
      provider: 'OldVendor',
      productType: 'api',
      freeSummary: '已过期活动',
      lastVerifiedAt: '2026-12-01',
    },
    {
      id: 'stale-offer',
      name: 'Stale API',
      provider: 'StaleVendor',
      productType: 'api',
      freeSummary: 'Free tier',
      lastVerifiedAt: '2025-11-01',
    },
    {
      id: 'past-oct-promo',
      name: 'Unisound U2 Flash free month',
      provider: 'Unisound',
      productType: 'api',
      validity: '限时免费至 2026-10-31',
      lastVerifiedAt: '2026-10-10',
    },
    {
      id: 'valid-latest-offer',
      name: 'Intern-S2 397B Free API',
      provider: '书生大模型',
      productType: 'api',
      freeSummary: '每日免费调用',
      lastVerifiedAt: '2026-12-15',
    },
  ];

  const { active, filteredOutCount } = filterActiveLatestOffers(sampleOffers);
  assert.equal(filteredOutCount, 4);
  assert.equal(active.length, 1);
  assert.equal(active[0].id, 'valid-latest-offer');
});

test('computeWeightedScore & rankModelsByWeights react to scenario presets and chinaOnly', () => {
  const speedPreset = SCENARIO_PRESETS.find((p) => p.id === 'fast-router')!;
  const rankedSpeed = rankModelsByWeights(BENCHMARK_MODELS, speedPreset.weights, false);
  assert.equal(rankedSpeed[0].id, 'llama-4-scout');

  const chinaPreset = SCENARIO_PRESETS.find((p) => p.id === 'china-direct')!;
  const rankedChina = rankModelsByWeights(BENCHMARK_MODELS, chinaPreset.weights, true);
  assert.ok(rankedChina.length >= 3);
  assert.ok(rankedChina.every((m) => m.accessRegion === 'china'));

  const score = computeWeightedScore(
    { coding: 100, longContext: 80, toolCall: 90, speed: 70, quota: 60 },
    { coding: 50, longContext: 50, toolCall: 0, speed: 0, quota: 0 }
  );
  assert.equal(score, 90);
});

test('buildPageJsonLd generates valid CollectionPage + FAQPage schema for every route', () => {
  const pages: PageId[] = ['home', 'models', 'agents', 'vps', 'skills', 'ontology'];
  for (const page of pages) {
    assert.ok(ROUTE_SEO_META[page], `Missing SEO meta for ${page}`);
    const ld = buildPageJsonLd(page, 'https://freellm.top') as {
      '@context': string;
      '@graph': Array<{ '@type': string; url?: string; mainEntity?: unknown[] }>;
    };
    assert.equal(ld['@context'], 'https://schema.org');
    assert.equal(ld['@graph'].length, 2);
    assert.equal(ld['@graph'][0]['@type'], 'CollectionPage');
    assert.equal(ld['@graph'][0].url, `https://freellm.top/#${page}`);
    assert.equal(ld['@graph'][1]['@type'], 'FAQPage');
    assert.ok(
      Array.isArray(ld['@graph'][1].mainEntity) && ld['@graph'][1].mainEntity.length >= 3,
      `Expected >= 3 FAQ items on ${page}`
    );
  }
});

test('AGENT_SERIES contains multi-article topic series including expanded Gemini (8) and dedicated Orca (5) series', () => {
  assert.ok(AGENT_SERIES.length >= 5);
  for (const series of AGENT_SERIES) {
    assert.ok(series.articles.length >= 2, `Series ${series.id} must contain at least 2 articles`);
  }

  const geminiSeries = AGENT_SERIES.find((s) => s.id === 'gemini-series');
  assert.ok(geminiSeries, 'Missing gemini-series');
  assert.ok(geminiSeries.articles.length >= 8, `Expected >= 8 Gemini articles, got ${geminiSeries.articles.length}`);
  const smsGuide = geminiSeries.articles.find((a) => a.id === 'gemini-no-sms');
  assert.ok(smsGuide, 'Missing Gemini phone/SMS avoidance guide');
  assert.match(smsGuide.title, /电话短信验证/);

  const orcaSeries = AGENT_SERIES.find((s) => s.id === 'orca-series');
  assert.ok(orcaSeries, 'Missing dedicated orca-series');
  assert.ok(orcaSeries.articles.length >= 5, `Expected >= 5 Orca articles, got ${orcaSeries.articles.length}`);

  const brief = seriesArticleToBrief(smsGuide);
  assert.equal(brief.id, 'gemini-no-sms');
  assert.ok(brief.points.length >= 4);
});

test('filterUserOwnWeChatLinks removes third-party media accounts while retaining user own account links', () => {
  const mockLinks: WeChatLinkEntry[] = [
    {
      id: '1',
      title: '第三方搬运文章',
      url: 'https://mp.weixin.qq.com/s/thirdparty1',
      coverImage: '',
      mediaType: 'article',
      channel: 'home',
      subMenu: 'wechat-pool',
      sourceAccount: 'Datawhale',
      summary: 'test',
      tags: ['AI'],
      status: 'published',
      featured: false,
      authorId: 'u1',
      createdAtIso: '2026-12-15T00:00:00.000Z',
      updatedAtIso: '2026-12-15T00:00:00.000Z',
    },
    {
      id: '2',
      title: '第三方搬运文章2',
      url: 'https://mp.weixin.qq.com/s/thirdparty2',
      coverImage: '',
      mediaType: 'article',
      channel: 'home',
      subMenu: 'wechat-pool',
      sourceAccount: '机器之心',
      summary: 'test',
      tags: ['AI'],
      status: 'published',
      featured: false,
      authorId: 'u1',
      createdAtIso: '2026-12-15T00:00:00.000Z',
      updatedAtIso: '2026-12-15T00:00:00.000Z',
    },
    {
      id: '3',
      title: '我的公众号原创实测',
      url: 'https://mp.weixin.qq.com/s/myownpost',
      coverImage: 'https://mmbiz.qpic.cn/own-cover.jpg',
      mediaType: 'article',
      channel: 'agents',
      subMenu: 'cli-agents',
      sourceAccount: '我的AI实战笔记',
      summary: 'own post',
      tags: ['Gemini'],
      status: 'published',
      featured: true,
      authorId: 'u1',
      createdAtIso: '2026-12-16T00:00:00.000Z',
      updatedAtIso: '2026-12-16T00:00:00.000Z',
    },
  ];

  const filtered = filterUserOwnWeChatLinks(mockLinks);
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].sourceAccount, '我的AI实战笔记');
});

test('wechatFormatter escapes HTML/XSS cleanly, places profile card on top, renders native topics & inline figures, and enforces >=1200 chars', async () => {
  const {
    buildFallbackWeChatArticle,
    countWeChatArticleChars,
    escapeHtml,
    normalizeCoverAssetPath,
    renderWeChatArticleHtml,
    translateWeChatApiError,
    validatePublishedWeChatUrl,
    WECHAT_COVER_CHOICES,
  } = await import('./wechatFormatter');

  // XSS escaping
  assert.equal(
    escapeHtml('<script>alert("xss")</script>&\''),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&amp;&#39;'
  );

  // Deterministic article builder & safe WeChat HTML compiler
  const article = buildFallbackWeChatArticle({
    topic: 'Gemini 账号防短信验证实战',
    channel: 'agents',
    summary: '安全实操要点 <script>alert(1)</script> 汇总',
    points: ['步骤一：固定出口', '步骤二：开启 Passkey'],
    cmd: 'curl https://example.com?a=1&b=2',
  });
  assert.ok(article.title.length <= 64);
  assert.ok(article.digest.length <= 54);
  assert.ok(
    countWeChatArticleChars(article) >= 1200,
    `Fallback article must exceed 1200 chars, got ${countWeChatArticleChars(article)}`
  );

  const html = renderWeChatArticleHtml(article, {
    inlineFigures: [
      { url: 'https://mmbiz.qpic.cn/test-fig-1.jpg', caption: '测试图一' },
      { url: 'https://mmbiz.qpic.cn/test-fig-2.jpg', caption: '测试图二' },
    ],
  });
  assert.equal(html.includes('<script>'), false, 'Rendered WeChat HTML must never contain raw <script>');
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('style="'));
  // Profile card must appear BEFORE the FREELLM masthead banner (图1 放上面)
  const profilePos = html.indexOf('<mp-common-profile');
  const mastheadPos = html.indexOf('FREELLM ·');
  assert.ok(profilePos > 0 && mastheadPos > profilePos, 'Official profile card must be placed at the very top above the masthead');
  // Native WeChat topic card & clickable topic links (图2 设置成话题)
  assert.ok(html.includes('<mp-common-topic-card'));
  assert.ok(html.includes('class="wx_topic_link"'));
  assert.ok(html.includes('data-topic="1"'));
  // Both inline images embedded with captions
  assert.ok(html.includes('https://mmbiz.qpic.cn/test-fig-1.jpg'));
  assert.ok(html.includes('https://mmbiz.qpic.cn/test-fig-2.jpg'));

  // Cover path allowlist blocks traversal
  assert.equal(normalizeCoverAssetPath('../../.env'), null);
  assert.equal(normalizeCoverAssetPath('/etc/passwd'), null);
  const validCover = normalizeCoverAssetPath(WECHAT_COVER_CHOICES[0].assetPath);
  assert.ok(validCover && validCover.fileName.endsWith('.jpg'));

  // Published WeChat URL validation
  assert.equal(validatePublishedWeChatUrl('javascript:alert(1)').valid, false);
  assert.equal(validatePublishedWeChatUrl('https://example.com/post').valid, false);
  const goodUrl = validatePublishedWeChatUrl('http://mp.weixin.qq.com/s/abc123');
  assert.equal(goodUrl.valid, true);
  assert.equal(goodUrl.normalizedUrl, 'https://mp.weixin.qq.com/s/abc123');

  // WeChat error translator extracts IP on 40164
  const ipErr = translateWeChatApiError(40164, 'invalid ip 34.120.11.22 ipv6 ::ffff:34.120.11.22, not in whitelist');
  assert.match(ipErr, /34\.120\.11\.22/);
  assert.match(ipErr, /白名单/);
});

test('wechatBatch builds deduplicated catalog, 8-article bundles, bulk URL parser, and auth error guidance', async () => {
  const {
    buildArticleFromCatalogItem,
    buildAutoBatchCatalog,
    chunkArticlesForMultiDraftBundles,
    formatFirebaseAuthError,
    matchPublishedWeChatToSite,
    parseBulkWeChatLinksInput,
  } = await import('./wechatBatch');
  const { countWeChatArticleChars, normalizeInlineGifAssetPath, renderWeChatArticleHtml } =
    await import('./wechatFormatter');
  const { MODEL_EVAL_DOCS, modelEvalDocToBrief } = await import('../data/modelDocs');
  const { SKILL_EVAL_DOCS, skillEvalDocToBrief } = await import('../data/skillDocs');

  const catalog = buildAutoBatchCatalog();
  assert.equal(MODEL_EVAL_DOCS.length, 12, 'Expected 12 Models & Benchmarks documentation articles (including DOC-12)');
  assert.equal(SKILL_EVAL_DOCS.length, 4, 'Expected 4 Skill dynamic-effect evaluation articles (SKL-01..04)');
  assert.equal(catalog.length, 58, 'Expected 58 deduplicated site articles (42 + 12 model docs + 4 skill docs)');
  assert.equal(new Set(catalog.map((c) => c.id)).size, 58);
  assert.equal(
    catalog.some((c) => c.id === 'orig-gemini-nosms'),
    false,
    'Duplicate Gemini SMS post should be deduplicated'
  );

  // Every single one of the 42 catalog articles must exceed 1,200 visible characters
  for (const item of catalog) {
    const built = buildArticleFromCatalogItem(item, '吃饭不刷郭同学');
    const len = countWeChatArticleChars(built);
    assert.ok(len >= 1200, `Catalog article ${item.id} is too short (${len} chars < 1200)`);
  }

  // Verify every Models & Benchmarks doc (including DOC-11 Gemini 4 Carbon/Hydrogen)
  for (const doc of MODEL_EVAL_DOCS) {
    const entry = catalog.find((c) => c.id === doc.id);
    assert.ok(entry, `Missing model doc in catalog: ${doc.id}`);
    assert.equal(entry.channel, 'models');
    assert.ok(entry.sections && entry.sections.length >= 2);
    const article = buildArticleFromCatalogItem(entry, '吃饭不刷郭同学');
    assert.equal(article.sections.length, doc.sections.length);
    assert.equal(article.sections[0].heading, doc.sections[0].heading);
    const brief = modelEvalDocToBrief(doc);
    assert.equal(brief.id, doc.id);
    assert.ok(brief.points.length >= 4);
  }
  assert.ok(MODEL_EVAL_DOCS.some((d) => d.id === 'model-doc-gemini4-carbon-hydrogen-20261217'));

  // Verify Skill GIF docs wire valid allowlisted GIF paths & render SMIL SVG cleanly
  for (const sdoc of SKILL_EVAL_DOCS) {
    const entry = catalog.find((c) => c.id === sdoc.id);
    assert.ok(entry, `Missing skill doc in catalog: ${sdoc.id}`);
    assert.equal(entry.channel, 'skills');
    assert.ok(entry.inlineGifPaths && entry.inlineGifPaths.length >= 1);
    for (const gifPath of entry.inlineGifPaths) {
      assert.ok(normalizeInlineGifAssetPath(gifPath), `Invalid Skill inline GIF path: ${gifPath}`);
    }
    const brief = skillEvalDocToBrief(sdoc);
    assert.equal(brief.id, sdoc.id);
    assert.ok(brief.points.length >= 4);
  }
  const skl03Entry = catalog.find((c) => c.id === 'skill-doc-context-security-workflow')!;
  const skl03Html = renderWeChatArticleHtml(buildArticleFromCatalogItem(skl03Entry, '吃饭不刷郭同学'), {
    channel: 'skills',
    inlineFigures: [{ url: 'https://mmbiz.qpic.cn/demo_beam.gif', caption: '边框流光动图' }],
  });
  assert.equal((skl03Html.match(/<svg\b/g) || []).length, 1, 'Single-GIF SKL-03 should render exactly 1 companion SMIL SVG');
  assert.ok(skl03Html.includes('128,400') || skl03Html.includes('128K'));

  // Non-skill articles without inlineFigures render content-aware SMIL SVG instead of static JPGs
  const doc11Entry = catalog.find((c) => c.id === 'model-doc-gemini4-carbon-hydrogen-20261217')!;
  const doc11Html = renderWeChatArticleHtml(buildArticleFromCatalogItem(doc11Entry, '吃饭不刷郭同学'), {
    channel: 'models',
    inlineFigures: [],
  });
  assert.ok(doc11Html.includes('<svg'), 'Non-skill article should render content-aware SMIL SVG diagrams');

  // Chunk into WeChat max-8 multi-article draft bundles (58 -> 8, 8, 8, 8, 8, 8, 8, 2)
  const bundles = chunkArticlesForMultiDraftBundles(catalog, 8);
  assert.equal(bundles.length, 8);
  assert.deepEqual(
    bundles.map((b) => b.items.length),
    [8, 8, 8, 8, 8, 8, 8, 2]
  );

  // Match published WeChat articles back to site channels & detect duplicates
  const matched = matchPublishedWeChatToSite(
    [
      {
        articleId: 'pub-1',
        title: 'Gemini 账号注册与 API 开通全攻略：如何避免触发海外电话短信验证',
        digest: '防短信风控指南',
        url: 'http://mp.weixin.qq.com/s/geminitest1',
        coverImage: 'https://mmbiz.qpic.cn/test1.jpg',
        author: '吃饭不刷郭同学',
        updateTimeIso: '2026-12-16T00:00:00.000Z',
      },
      {
        articleId: 'pub-2',
        title: '水波纹 Shader Skill 实测动态效果',
        digest: '前端交互动效',
        url: 'https://mp.weixin.qq.com/s/alreadyin',
        coverImage: '',
        author: '吃饭不刷郭同学',
        updateTimeIso: '2026-12-16T00:00:00.000Z',
      },
    ],
    catalog,
    [],
    new Set(['https://mp.weixin.qq.com/s/alreadyin'])
  );
  assert.equal(matched[0].channel, 'agents');
  assert.equal(matched[0].url, 'https://mp.weixin.qq.com/s/geminitest1');
  assert.equal(matched[0].alreadyInSite, false);
  assert.equal(matched[1].channel, 'skills');
  assert.equal(matched[1].alreadyInSite, true);

  // Bulk multi-line URL parser
  const bulk = parseBulkWeChatLinksInput(
    [
      '跨本体映射实战 | https://mp.weixin.qq.com/s/onto123',
      'https://not-wechat.example.com/bad',
      'https://mp.weixin.qq.com/s/bare456',
    ].join('\n'),
    catalog,
    []
  );
  assert.equal(bulk.entries.length, 2);
  assert.equal(bulk.invalidLines.length, 1);
  assert.equal(bulk.entries[0].channel, 'ontology');
  assert.equal(bulk.entries[0].title, '跨本体映射实战');

  // Firebase Auth unauthorized-domain formatter
  const authGuidance = formatFirebaseAuthError(
    new Error('Firebase: Error (auth/unauthorized-domain).'),
    'ais-dev-example.asia-northeast1.run.app'
  );
  assert.equal(authGuidance.isUnauthorizedDomain, true);
  assert.equal(authGuidance.hostname, 'ais-dev-example.asia-northeast1.run.app');
  assert.match(authGuidance.consoleUrl, /gen-lang-client-0775919495\/authentication\/settings/);
});

test('selectUnpushedCatalogItems prevents duplicate drafts on repeated automatic runs', async () => {
  const { buildAutoBatchCatalog, selectUnpushedCatalogItems } = await import('./wechatBatch');
  const catalog = buildAutoBatchCatalog();
  assert.equal(catalog.length, 58);

  const first = catalog[0];
  const second = catalog[1];

  const { unpushed, skippedIds } = selectUnpushedCatalogItems(
    catalog,
    [first.title], // Already sitting in WeChat Draft Box
    [second.id] // Already recorded in local sync manifest
  );

  assert.equal(skippedIds.length, 2);
  assert.ok(skippedIds.includes(first.id));
  assert.ok(skippedIds.includes(second.id));
  assert.equal(unpushed.length, 56);
  assert.equal(unpushed.some((u) => u.id === first.id || u.id === second.id), false);
});

test('findPublishedWeChatUrlForTitle matches published articles and ignores drafts/invalid URLs', async () => {
  const { findPublishedWeChatUrlForTitle } = await import('./wechatBatch');

  const links = [
    {
      title: 'DeepSeek-V4.1-Flash 免费 API 深度评测：国内直连 112 tok/s 与中文重构实战',
      url: 'http://mp.weixin.qq.com/s/ds-v41-live',
      status: 'published',
    },
    {
      title: '草稿未发布文章',
      url: 'https://mp.weixin.qq.com/s/draft-only',
      status: 'draft',
    },
  ];

  assert.equal(
    findPublishedWeChatUrlForTitle('DeepSeek-V4.1-Flash 免费 API 深度评测：国内直连 112 tok/s', links),
    'https://mp.weixin.qq.com/s/ds-v41-live'
  );
  assert.equal(findPublishedWeChatUrlForTitle('草稿未发布文章', links), undefined);
  assert.equal(findPublishedWeChatUrlForTitle('完全不相关标题', links), undefined);
});

test('freellmSyncedData active offers include 2026-12 additions and exclude deprecated Mistral direct free tier', async () => {
  const syncedData = (await import('../data/freellmSyncedData')).default;
  const baseline = (await import('../data/wechatSyncedBaseline.json')).default;
  const { buildAutoBatchCatalog, selectUnpushedCatalogItems } = await import('./wechatBatch');

  const { active, filteredOutCount } = filterActiveLatestOffers(syncedData.offers);
  assert.ok(filteredOutCount >= 5, `Expected at least 5 filtered-out offers, got ${filteredOutCount}`);
  assert.equal(active.some((o) => o.id === 'mistral-free-mode'), false);
  assert.equal(active.some((o) => o.id === 'aliyun-bailian-dashscope-free'), true);
  assert.equal(active.some((o) => o.id === 'cloudflare-workers-ai-free'), true);
  assert.equal(active.some((o) => o.id === 'nvidia-nim-free-credits'), true);

  // Baseline covers the 26 already-synced articles; only the 11 new Orca & Gemini docs are pending auto-push (or 0 after baseline update)
  const catalog = buildAutoBatchCatalog();
  const { skippedIds } = selectUnpushedCatalogItems(catalog, [], baseline.pushedCatalogIds);
  assert.ok(skippedIds.length >= 26, `Expected at least 26 baseline-covered articles, got ${skippedIds.length}`);
});

test('MEDICAL_SEMANTIC_ARTICLES mounts all 4 existing HTML narratives and syncs with GEO sitemap/llms/JSON-LD', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { MEDICAL_SEMANTIC_ARTICLES, medicalArticleToBrief } = await import('../data/medicalSeries');

  assert.equal(MEDICAL_SEMANTIC_ARTICLES.length, 4);
  const ids = new Set(MEDICAL_SEMANTIC_ARTICLES.map((a) => a.id));
  assert.equal(ids.size, 4);

  const sitemap = fs.readFileSync(path.resolve(process.cwd(), 'public/sitemap.xml'), 'utf8');
  const llmsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/llms.txt'), 'utf8');
  const llmsFull = fs.readFileSync(path.resolve(process.cwd(), 'public/llms-full.txt'), 'utf8');
  const robotsTxt = fs.readFileSync(path.resolve(process.cwd(), 'public/robots.txt'), 'utf8');

  assert.match(robotsTxt, /OAI-SearchBot/);
  assert.match(robotsTxt, /PerplexityBot/);
  assert.match(robotsTxt, /Sitemap: https:\/\/freellm\.top\/sitemap\.xml/);
  assert.match(llmsTxt, /llms-full\.txt/);
  assert.match(llmsFull, /科普篇 04/);

  for (const article of MEDICAL_SEMANTIC_ARTICLES) {
    assert.ok(article.htmlPath.startsWith('/assets/aistudio/'));
    const diskPath = path.resolve(process.cwd(), 'public', article.htmlPath.replace(/^\//, ''));
    assert.equal(fs.existsSync(diskPath), true, `Missing HTML file on disk: ${diskPath}`);
    assert.ok(sitemap.includes(article.canonicalUrl), `Missing canonical URL in sitemap: ${article.canonicalUrl}`);
    assert.ok(llmsTxt.includes(article.canonicalUrl), `Missing canonical URL in llms.txt: ${article.canonicalUrl}`);
    assert.ok(llmsFull.includes(article.canonicalUrl), `Missing canonical URL in llms-full.txt: ${article.canonicalUrl}`);

    const brief = medicalArticleToBrief(article);
    assert.equal(brief.id, article.id);
    assert.equal(brief.url, article.htmlPath);
    assert.ok(brief.points.length >= 4);
  }

  const ontoLd = buildPageJsonLd('ontology', 'https://freellm.top') as {
    '@graph': Array<{ hasPart?: Array<{ url: string }> }>;
  };
  assert.equal(ontoLd['@graph'][0].hasPart?.length, 4);
});

test('Self-authored FreeLLM Skill catalog provides valid SKILL.md files for every showcase', async () => {
  const fs = await import('node:fs');
  const path = await import('node:path');

  const readmePath = path.resolve(process.cwd(), 'public/skills/README.md');
  assert.equal(fs.existsSync(readmePath), true, 'Missing public/skills/README.md');

  const slugs = [
    'ui-water-ripple',
    'magnetic-cosine-dock',
    'decrypted-text-scramble',
    'hologram-foil-card',
    'kinetic-number-ticker',
    'glass-kinetic-surface',
    'aurora-mesh-stage',
    'border-beam-spotlight',
    'magnetic-constellation',
    'editorial-anti-slop',
  ];

  for (const slug of slugs) {
    const filePath = path.resolve(process.cwd(), `public/skills/${slug}/SKILL.md`);
    assert.equal(fs.existsSync(filePath), true, `Missing SKILL.md for ${slug}`);
    const content = fs.readFileSync(filePath, 'utf8');
    assert.match(content, new RegExp(`^---\\s*\\nname:\\s*${slug}`), `Invalid YAML frontmatter in ${slug}/SKILL.md`);
    assert.ok(content.length > 400, `SKILL.md for ${slug} looks too brief`);
  }
});

test('TESTED_SKILL_SHOWCASES defines 63 unique categorized showcases + Hero (64 total) covering all 42 VFX specs and 0-JS WeChat SVG / SKILL.md', async () => {
  const {
    TESTED_SKILL_SHOWCASES,
    WATER_RIPPLE_SHOWCASE,
    buildSkillMdDocument,
    buildWeChatSvgSnippet,
  } = await import('../data/skillShowcases');

  assert.equal(TESTED_SKILL_SHOWCASES.length, 63);
  assert.equal(WATER_RIPPLE_SHOWCASE.slug, 'ui-water-ripple');
  assert.equal(TESTED_SKILL_SHOWCASES.some((s) => s.slug === 'winter-frost-skaters-bar'), true);

  const ids = new Set(TESTED_SKILL_SHOWCASES.map((s) => s.id));
  const slugs = new Set(TESTED_SKILL_SHOWCASES.map((s) => s.slug));
  const demoKinds = new Set(TESTED_SKILL_SHOWCASES.map((s) => s.demoKind));
  assert.equal(ids.size, 63);
  assert.equal(slugs.size, 63);
  assert.equal(demoKinds.size, 63);

  const requiredNewSlugs = [
    'starfield-warp-scroll',
    'magnetic-repulsion-dust',
    'shine-button-sweep',
    'animated-gradient-border',
    'perspective-retro-grid',
    'radial-dot-fade-bg',
    'floating-grid-lines-pulse',
    'subtle-film-grain-overlay',
    'gradient-text-flow',
    'typewriter-caret-stream',
    'split-char-hover-wave',
    'shared-layout-tab-pill',
    'ripple-click-feedback',
    'morphing-icon-toggle',
    'floating-tooltip-spring',
    'copy-success-morph',
    'elastic-accordion-expand',
    'scroll-progress-hairline',
    'parallax-depth-layers',
    'sticky-card-stack',
    'velocity-skew-gallery',
    'section-curtain-reveal',
  ];
  for (const s of requiredNewSlugs) {
    assert.equal(slugs.has(s), true, `Missing required VFX skill slug: ${s}`);
  }

  const cats = new Set(TESTED_SKILL_SHOWCASES.map((s) => s.category));
  for (const expectedCat of ['shader', 'material', 'motion', 'scroll', 'wechat-svg', 'ops'] as const) {
    assert.equal(cats.has(expectedCat), true, `Missing skill category: ${expectedCat}`);
  }

  for (const skill of [WATER_RIPPLE_SHOWCASE, ...TESTED_SKILL_SHOWCASES]) {
    const doc = buildSkillMdDocument(skill);
    assert.match(doc, new RegExp(`^---\\s*\\nname:\\s*${skill.slug}\\b`), `Bad SKILL.md header for ${skill.slug}`);
    assert.ok(doc.includes(skill.pitfallTip), `SKILL.md missing pitfall tip for ${skill.slug}`);
  }

  const wechatItems = TESTED_SKILL_SHOWCASES.filter((s) => s.category === 'wechat-svg');
  assert.equal(wechatItems.length, 8);
  for (const wx of wechatItems) {
    const svg = buildWeChatSvgSnippet(wx);
    assert.match(svg, /<svg\b[^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.equal(/<script\b|\bonclick=/i.test(svg), false, `Found forbidden JS in WeChat SVG ${wx.slug}`);
  }
});

test('7-step Launchpad theme universe, storage advisor, free VPS guide, conflict detector, and 5-piece bundle are complete and consistent', async () => {
  const { CREATION_UNIVERSES, THEME_UNIVERSE } = await import('../data/themeUniverse');
  const {
    DEFAULT_SITE_RECIPE,
    FREE_VPS_GUIDE,
    GITHUB_UPLOAD_STEPS,
    STORAGE_OPTIONS,
    buildFullLaunchBundle,
    detectRecipeWarnings,
    getAllSkillMetas,
  } = await import('./siteRecipe');

  assert.equal(THEME_UNIVERSE.length, 28, 'Expected 28 distinct sample themes');
  assert.equal(new Set(THEME_UNIVERSE.map((t) => t.id)).size, 28, 'Theme IDs must be unique');

  const validSkillSlugs = new Set(getAllSkillMetas().map((s) => s.slug));
  const seenUniverses = new Set<string>();
  for (const theme of THEME_UNIVERSE) {
    assert.equal(theme.palettes.length, 3, `Theme ${theme.id} must define exactly 3 palette variants`);
    seenUniverses.add(theme.universe);
    for (const slug of theme.recommendedSkills) {
      assert.equal(validSkillSlugs.has(slug), true, `Theme ${theme.id} references unknown skill slug: ${slug}`);
    }
  }
  assert.equal(CREATION_UNIVERSES.length, 6);
  for (const u of CREATION_UNIVERSES) {
    assert.equal(seenUniverses.has(u.id), true, `No theme covers universe: ${u.id}`);
  }

  assert.equal(STORAGE_OPTIONS.length, 4, 'Expected 4 storage advisor options');
  assert.ok(GITHUB_UPLOAD_STEPS.length >= 4, 'Expected at least 4 GitHub upload steps');
  assert.equal(
    FREE_VPS_GUIDE.some((p) => p.tierType.includes('永久免费')),
    true,
    'Free VPS guide must clearly identify forever-free options'
  );
  assert.equal(
    FREE_VPS_GUIDE.some((p) => p.tierType.includes('限时试用')),
    true,
    'Free VPS guide must honestly label limited-time trial options'
  );

  const shaderSlugs = getAllSkillMetas()
    .filter((s) => s.category === 'shader')
    .slice(0, 2)
    .map((s) => s.slug);
  const shaderWarn = detectRecipeWarnings({ ...DEFAULT_SITE_RECIPE, skillSlugs: shaderSlugs });
  assert.equal(
    shaderWarn.some((w) => w.level === 'warn' && w.message.includes('画布')),
    true,
    'Selecting 2+ shader skills should trigger a performance warning'
  );

  const fiveSkillWarn = detectRecipeWarnings({
    ...DEFAULT_SITE_RECIPE,
    skillSlugs: Array.from(validSkillSlugs).slice(0, 5),
  });
  assert.equal(
    fiveSkillWarn.some((w) => w.level === 'warn' && w.message.includes('已选 5 款')),
    true,
    'Selecting >4 skills should trigger a restraint warning'
  );

  const bundle = buildFullLaunchBundle(DEFAULT_SITE_RECIPE);
  assert.match(bundle, /PRD/);
  assert.match(bundle, /Prompt/);
  assert.match(bundle, /--/);
  assert.match(bundle, /SKILL/i);
  assert.match(bundle, /GitHub|上线清单/);
});
