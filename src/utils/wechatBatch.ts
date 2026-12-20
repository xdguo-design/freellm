import type { PageId } from '../data/portalData.ts';
import { AGENT_SERIES, ORIGINAL_HOME_POSTS } from '../data/originalContent.ts';
import { MODEL_EVAL_DOCS } from '../data/modelDocs.ts';
import { SKILL_EVAL_DOCS } from '../data/skillDocs.ts';
import {
  buildFallbackWeChatArticle,
  clampWeChatArticle,
  countWeChatArticleChars,
  getDefaultCoverForChannel,
  validatePublishedWeChatUrl,
  type WeChatArticleSection,
  type WeChatDraftRecord,
  type WeChatStructuredArticle,
} from './wechatFormatter.ts';

export interface BatchCatalogItem {
  id: string;
  groupName: string;
  title: string;
  channel: PageId;
  subMenu: string;
  summary: string;
  points: string[];
  sections?: WeChatArticleSection[];
  cmd?: string;
  tags: string[];
  coverAssetPath: string;
  inlineGifPaths?: string[];
}

export interface MultiDraftBundle {
  bundleIndex: number;
  label: string;
  items: BatchCatalogItem[];
}

export interface PublishedWeChatArticleItem {
  articleId: string;
  title: string;
  digest: string;
  url: string;
  coverImage: string;
  author: string;
  updateTimeIso: string;
}

export interface MatchedPublishedImport {
  title: string;
  summary: string;
  url: string;
  coverImage: string;
  channel: PageId;
  subMenu: string;
  tags: string[];
  matchedCatalogId?: string;
  matchedDraftId?: string;
  alreadyInSite: boolean;
}

export interface BulkParsedUrlEntry {
  title: string;
  url: string;
  channel: PageId;
  subMenu: string;
  summary: string;
  tags: string[];
  matchedCatalogId?: string;
  matchedDraftId?: string;
}

export interface AuthErrorGuidance {
  code: string;
  isUnauthorizedDomain: boolean;
  hostname: string;
  message: string;
  consoleUrl: string;
}

const FIREBASE_PROJECT_ID = 'gen-lang-client-0775919495';

function normalizeMatchText(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/[\s\-_:：（）()【】[\]「」《》,，.。!?！？/\\|]+/g, '');
}

/**
 * Builds the deduplicated master catalog of all FreeLLM original & series articles
 * eligible for one-click automatic batch pushing to the user's WeChat Draft Box.
 */
export function buildAutoBatchCatalog(): BatchCatalogItem[] {
  const catalog: BatchCatalogItem[] = [];
  const seenIds = new Set<string>();

  // 1. All Agent multi-article series (Gemini, Orca, Claude Code, Codex/OSS, Multi-Agent)
  for (const series of AGENT_SERIES) {
    for (const art of series.articles) {
      if (seenIds.has(art.id)) continue;
      seenIds.add(art.id);
      catalog.push({
        id: art.id,
        groupName: series.shortName,
        title: art.title,
        channel: 'agents',
        subMenu: 'cli-agents',
        summary: art.summary,
        points: [
          ...art.points,
          ...(art.checklist.length > 0 ? [`自检清单：${art.checklist.join('；')}`] : []),
        ],
        sections: art.sections,
        cmd: art.cmd,
        tags: art.tags,
        coverAssetPath: getDefaultCoverForChannel('agents').assetPath,
      });
    }
  }

  // 2. Non-duplicate flagship editorial posts across Models, Skills, Ontology, VPS
  for (const post of ORIGINAL_HOME_POSTS) {
    // Skip orig-gemini-nosms because gemini-no-sms in AGENT_SERIES covers the exact same topic in deeper detail
    if (post.id === 'orig-gemini-nosms' || seenIds.has(post.id)) continue;
    seenIds.add(post.id);
    const groupLabelMap: Record<PageId, string> = {
      home: '首页精选',
      models: '模型评测室',
      agents: 'Agent 系列',
      skills: 'Skill 动效实验',
      ontology: '本体与 RAG 知识库',
      vps: 'VPS 与网关实测',
    };
    catalog.push({
      id: post.id,
      groupName: groupLabelMap[post.channel] || '原创专题',
      title: post.title,
      channel: post.channel,
      subMenu: post.subMenu,
      summary: post.summary,
      points: post.points,
      cmd: post.cmd,
      tags: post.tags,
      coverAssetPath: getDefaultCoverForChannel(post.channel).assetPath,
    });
  }

  // 3. Dedicated Models & Benchmarks deep documentation series (11 articles)
  for (const doc of MODEL_EVAL_DOCS) {
    if (seenIds.has(doc.id)) continue;
    seenIds.add(doc.id);
    catalog.push({
      id: doc.id,
      groupName: '模型与评测深度文档',
      title: doc.title,
      channel: 'models',
      subMenu: doc.subMenu,
      summary: doc.summary,
      points: doc.points,
      sections: doc.sections,
      cmd: doc.cmd,
      tags: doc.tags,
      coverAssetPath: getDefaultCoverForChannel('models').assetPath,
    });
  }

  // 4. Skill interactive motion & efficiency lab docs (3 articles with real animated GIFs + SMIL SVG)
  for (const sdoc of SKILL_EVAL_DOCS) {
    if (seenIds.has(sdoc.id)) continue;
    seenIds.add(sdoc.id);
    catalog.push({
      id: sdoc.id,
      groupName: 'Skill 动效与提效实测',
      title: sdoc.title,
      channel: 'skills',
      subMenu: sdoc.subMenu,
      summary: sdoc.summary,
      points: sdoc.points,
      sections: sdoc.sections,
      cmd: sdoc.cmd,
      tags: sdoc.tags,
      coverAssetPath: getDefaultCoverForChannel('skills').assetPath,
      inlineGifPaths: sdoc.inlineGifPaths,
    });
  }

  return catalog;
}

/**
 * Builds a structured WeChat article deterministically from a catalog item.
 */
export function buildArticleFromCatalogItem(
  item: BatchCatalogItem,
  author: string
): WeChatStructuredArticle {
  const cleanAuthor = author.trim() || '吃饭不刷郭同学';
  if (item.sections && item.sections.length > 0) {
    const channelCta =
      item.channel === 'agents'
        ? '觉得这份 AI Agent 实战手册有帮助的话，欢迎点赞、在看并收藏备用！更多完整系列与可执行配置模板已同步至 FreeLLM (freellm.top)。'
        : item.channel === 'skills'
        ? '想在浏览器里亲自点击体验文中的水波纹、3D 磁吸粒子、流体玻璃与 Token 压缩交互开关？欢迎访问 FreeLLM Skill 实验室 (freellm.top/#skills) 在线试玩并一键复制安装命令！'
        : '觉得这份实测文档有帮助的话，欢迎点赞、在看并收藏备用！更多免费模型五维评测与双模型竞技场已同步至 FreeLLM (freellm.top)。';
    const sections: WeChatArticleSection[] = [...item.sections];
    let built = clampWeChatArticle({
      title: item.title,
      author: cleanAuthor,
      digest: item.summary,
      lead: item.summary,
      sections,
      cta: channelCta,
      tags: item.tags,
    });
    if (countWeChatArticleChars(built) < 1200 && item.points.length > 0) {
      sections.push({
        heading: '实操要点速查与上手自检清单',
        paragraphs: [
          `在实际落地「${item.title}」时，建议不要一上来就照搬全套重配置，而是先把核心路径跑通、确认免费额度与本地权限边界，再按团队或个人节奏逐步扩展自动化能力。`,
          '每次切换模型路由、升级客户端版本或把任务交给多代理执行前，先用下面几条关键结论对照检查，能避免绝大多数限流报错、上下文跑偏与意外扣费问题：',
        ],
        bullets: item.points,
        code: item.cmd,
        callout:
          '工程建议：先在独立测试分支或小仓库跑通端到端闭环（安装 → 接入免费模型 → 审阅 Diff → 运行构建/测试），再逐步应用到主力项目。',
      });
      built = clampWeChatArticle({
        title: item.title,
        author: cleanAuthor,
        digest: item.summary,
        lead: item.summary,
        sections,
        cta: channelCta,
        tags: item.tags,
      });
    }
    return built;
  }
  return buildFallbackWeChatArticle({
    topic: item.title,
    channel: item.channel,
    subMenu: item.subMenu,
    author: cleanAuthor,
    summary: item.summary,
    points: item.points,
    cmd: item.cmd,
    tags: item.tags,
  });
}

/**
 * Splits selected catalog items into WeChat multi-article draft bundles.
 * WeChat `cgi-bin/draft/add` officially supports up to 8 articles per draft bundle,
 * allowing a personal subscription account to publish an entire batch with 1 click.
 */
export function chunkArticlesForMultiDraftBundles(
  items: BatchCatalogItem[],
  maxPerBundle = 8
): MultiDraftBundle[] {
  const safeMax = Math.max(1, Math.min(8, Math.floor(maxPerBundle) || 8));
  if (items.length === 0) return [];

  const bundles: MultiDraftBundle[] = [];
  for (let i = 0; i < items.length; i += safeMax) {
    const slice = items.slice(i, i + safeMax);
    const uniqueGroups = Array.from(new Set(slice.map((s) => s.groupName)));
    const groupSummary =
      uniqueGroups.length <= 2
        ? uniqueGroups.join(' + ')
        : `${uniqueGroups[0]} 等 ${uniqueGroups.length} 个专题`;
    bundles.push({
      bundleIndex: bundles.length + 1,
      label: `合集草稿 #${bundles.length + 1}（${slice.length} 篇 · ${groupSummary}）`,
      items: slice,
    });
  }
  return bundles;
}

/**
 * Normalizes a WeChat title for idempotent deduplication against existing draft box entries
 * (clamped to WeChat's 64-character title ceiling and stripped of punctuation/whitespace).
 */
export function normalizeTitleForWeChatDedup(title: string): string {
  return normalizeMatchText(String(title || '').trim().slice(0, 64));
}

/**
 * Filters a site catalog down to articles that have NOT yet been pushed to the WeChat Draft Box
 * (matching either by catalog ID in persisted sync state or by normalized title already in WeChat).
 */
export function selectUnpushedCatalogItems(
  catalog: BatchCatalogItem[],
  existingWeChatDraftTitles: Iterable<string>,
  pushedCatalogIds: Iterable<string> = []
): { unpushed: BatchCatalogItem[]; skippedIds: string[] } {
  const existingNormTitles = new Set<string>();
  for (const t of existingWeChatDraftTitles) {
    const norm = normalizeTitleForWeChatDedup(t);
    if (norm) existingNormTitles.add(norm);
  }
  const pushedIdSet = new Set<string>(pushedCatalogIds);

  const unpushed: BatchCatalogItem[] = [];
  const skippedIds: string[] = [];

  for (const item of catalog) {
    const normTitle = normalizeTitleForWeChatDedup(item.title);
    if (pushedIdSet.has(item.id) || (normTitle && existingNormTitles.has(normTitle))) {
      skippedIds.push(item.id);
    } else {
      unpushed.push(item);
    }
  }

  return { unpushed, skippedIds };
}

function inferChannelFromKeywords(text: string): { channel: PageId; subMenu: string; tags: string[] } {
  const lower = text.toLowerCase();
  if (/gemini|claude|codex|agent|openhands|orca|dify|manus|短信验证/.test(lower)) {
    return { channel: 'agents', subMenu: 'cli-agents', tags: ['Agent', 'AI实战'] };
  }
  if (/skill|水波纹|shader|动效|mcp|插件|context-mode/.test(lower)) {
    return { channel: 'skills', subMenu: 'verified-skills', tags: ['Skill', 'MCP'] };
  }
  if (/本体|ontology|owl|shacl|rag|graphrag|知识库|检索/.test(lower)) {
    return { channel: 'ontology', subMenu: 'dynamic-graph', tags: ['本体知识库', 'GraphRAG'] };
  }
  if (/vps|cn2|as9929|延迟|rtt|软路由|rk3588|网关/.test(lower)) {
    return { channel: 'vps', subMenu: 'route-lab', tags: ['VPS', 'API网关'] };
  }
  if (/模型|deepseek|qwen|llama|glm|评测|免费\s*api|额度|token/.test(lower)) {
    return { channel: 'models', subMenu: 'all-offers', tags: ['免费模型', '实测'] };
  }
  return { channel: 'home', subMenu: 'wechat-pool', tags: ['公众号原创', 'FreeLLM'] };
}

function scoreTitleSimilarity(a: string, b: string): number {
  const na = normalizeMatchText(a);
  const nb = normalizeMatchText(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) {
    return Math.min(na.length, nb.length) / Math.max(na.length, nb.length) + 0.35;
  }
  // Bigram overlap (robust for Chinese titles)
  const bigramsA = new Set<string>();
  for (let i = 0; i < na.length - 1; i++) bigramsA.add(na.slice(i, i + 2));
  let hits = 0;
  let totalB = 0;
  for (let i = 0; i < nb.length - 1; i++) {
    totalB++;
    if (bigramsA.has(nb.slice(i, i + 2))) hits++;
  }
  if (totalB === 0 || bigramsA.size === 0) return 0;
  return (2 * hits) / (bigramsA.size + totalB);
}

/**
 * Finds the best matching published WeChat Official Account article URL for a given
 * site article/doc title (returns undefined if no strong match >= 0.48 exists).
 */
export function findPublishedWeChatUrlForTitle(
  title: string,
  links: Array<{ title: string; url: string; status?: string }>
): string | undefined {
  let bestUrl: string | undefined;
  let bestScore = 0;
  for (const link of links) {
    if (link.status && link.status !== 'published') continue;
    const check = validatePublishedWeChatUrl(link.url);
    if (!check.valid || !check.normalizedUrl) continue;
    const score = scoreTitleSimilarity(title, link.title);
    if (score >= 0.48 && score > bestScore) {
      bestScore = score;
      bestUrl = check.normalizedUrl;
    }
  }
  return bestUrl;
}

/**
 * Matches a list of published WeChat Official Account articles (fetched from WeChat API)
 * against the site catalog, local pushed drafts, and existing site URLs.
 */
export function matchPublishedWeChatToSite(
  publishedItems: PublishedWeChatArticleItem[],
  catalog: BatchCatalogItem[],
  drafts: WeChatDraftRecord[],
  existingSiteUrls: Set<string>
): MatchedPublishedImport[] {
  return publishedItems.map((item) => {
    let bestCatalog: BatchCatalogItem | undefined;
    let bestCatalogScore = 0;
    for (const c of catalog) {
      const s = scoreTitleSimilarity(item.title, c.title);
      if (s > bestCatalogScore) {
        bestCatalogScore = s;
        bestCatalog = c;
      }
    }

    let bestDraft: WeChatDraftRecord | undefined;
    let bestDraftScore = 0;
    for (const d of drafts) {
      const s = scoreTitleSimilarity(item.title, d.article.title);
      if (s > bestDraftScore) {
        bestDraftScore = s;
        bestDraft = d;
      }
    }

    const matchedDraft =
      bestDraft && bestDraftScore >= 0.45 && bestDraftScore >= bestCatalogScore
        ? bestDraft
        : undefined;
    const matchedCatalog = bestCatalog && bestCatalogScore >= 0.45 ? bestCatalog : undefined;
    const inferred = inferChannelFromKeywords(`${item.title} ${item.digest}`);

    const channel: PageId = matchedDraft
      ? matchedDraft.channel
      : matchedCatalog
      ? matchedCatalog.channel
      : inferred.channel;
    const subMenu = matchedDraft
      ? matchedDraft.subMenu
      : matchedCatalog
      ? matchedCatalog.subMenu
      : inferred.subMenu;
    const tags = matchedDraft
      ? matchedDraft.article.tags.slice(0, 6)
      : matchedCatalog
      ? matchedCatalog.tags.slice(0, 6)
      : inferred.tags;

    const normalizedCheck = validatePublishedWeChatUrl(item.url);
    const cleanUrl = normalizedCheck.normalizedUrl || item.url;

    return {
      title: item.title.trim(),
      summary:
        item.digest.trim() ||
        bestCatalog?.summary ||
        bestDraft?.article.digest ||
        item.title.trim(),
      url: cleanUrl,
      coverImage: item.coverImage.trim(),
      channel,
      subMenu,
      tags,
      matchedCatalogId: matchedCatalog?.id,
      matchedDraftId: bestDraft && bestDraftScore >= 0.45 ? bestDraft.id : undefined,
      alreadyInSite: existingSiteUrls.has(cleanUrl) || existingSiteUrls.has(item.url),
    };
  });
}

/**
 * Parses a multi-line text block where each line contains either:
 *   - `https://mp.weixin.qq.com/s/...` (auto-pairs with unlinked pushed drafts in order)
 *   - `文章标题 | https://mp.weixin.qq.com/s/...` or `文章标题 https://mp.weixin.qq.com/s/...`
 */
export function parseBulkWeChatLinksInput(
  rawText: string,
  catalog: BatchCatalogItem[],
  drafts: WeChatDraftRecord[]
): { entries: BulkParsedUrlEntry[]; invalidLines: string[] } {
  const lines = String(rawText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const entries: BulkParsedUrlEntry[] = [];
  const invalidLines: string[] = [];
  const seenUrls = new Set<string>();
  const unboundDrafts = drafts.filter((d) => d.status !== 'bound_to_site');
  let draftCursor = 0;

  for (const line of lines) {
    const urlMatch = line.match(/https?:\/\/[^\s|｜\t,，]+/i);
    if (!urlMatch) {
      invalidLines.push(line);
      continue;
    }
    const check = validatePublishedWeChatUrl(urlMatch[0]);
    if (!check.valid || !check.normalizedUrl) {
      invalidLines.push(line);
      continue;
    }
    if (seenUrls.has(check.normalizedUrl)) continue;
    seenUrls.add(check.normalizedUrl);

    const explicitTitle = line
      .replace(urlMatch[0], '')
      .replace(/^[\s|｜\-–—:：]+|[\s|｜\-–—:：]+$/g, '')
      .trim();

    if (explicitTitle.length >= 2) {
      const matched = matchPublishedWeChatToSite(
        [
          {
            articleId: `bulk-${entries.length}`,
            title: explicitTitle,
            digest: '',
            url: check.normalizedUrl,
            coverImage: '',
            author: '',
            updateTimeIso: new Date().toISOString(),
          },
        ],
        catalog,
        drafts,
        new Set()
      )[0];
      entries.push({
        title: matched.title,
        url: matched.url,
        channel: matched.channel,
        subMenu: matched.subMenu,
        summary: matched.summary,
        tags: matched.tags,
        matchedCatalogId: matched.matchedCatalogId,
        matchedDraftId: matched.matchedDraftId,
      });
    } else {
      const pairedDraft = unboundDrafts[draftCursor];
      draftCursor++;
      if (pairedDraft) {
        entries.push({
          title: pairedDraft.article.title,
          url: check.normalizedUrl,
          channel: pairedDraft.channel,
          subMenu: pairedDraft.subMenu,
          summary: pairedDraft.article.digest || pairedDraft.article.lead,
          tags: pairedDraft.article.tags.slice(0, 6),
          matchedDraftId: pairedDraft.id,
        });
      } else {
        entries.push({
          title: `公众号原创文章 #${entries.length + 1}`,
          url: check.normalizedUrl,
          channel: 'home',
          subMenu: 'wechat-pool',
          summary: '来自个人微信公众号已发布文章',
          tags: ['公众号原创', 'FreeLLM'],
        });
      }
    }
  }

  return { entries, invalidLines };
}

/**
 * Translates Firebase Auth client errors (especially `auth/unauthorized-domain`) into
 * actionable, persistent Chinese troubleshooting guidance with the exact hostname.
 */
export function formatFirebaseAuthError(error: unknown, hostname = ''): AuthErrorGuidance {
  const raw = error instanceof Error ? error.message : String(error || '');
  const codeMatch = raw.match(/auth\/[a-z0-9-]+/i);
  const code = codeMatch ? codeMatch[0].toLowerCase() : 'auth/unknown';
  const cleanHost = hostname.trim() || '当前预览域名';
  const consoleUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/authentication/settings`;

  if (code === 'auth/unauthorized-domain' || raw.includes('unauthorized-domain')) {
    return {
      code: 'auth/unauthorized-domain',
      isUnauthorizedDomain: true,
      hostname: cleanHost,
      consoleUrl,
      message: `当前预览域名（${cleanHost}）尚未加入 Firebase Auth 授权域名白名单，所以 Google 登录弹窗会一闪而过。请复制下方域名并添加到 Firebase 控制台「Authentication → Settings → Authorized domains」，添加后无需改代码即可立刻登录成功。`,
    };
  }

  if (code === 'auth/popup-blocked') {
    return {
      code,
      isUnauthorizedDomain: false,
      hostname: cleanHost,
      consoleUrl,
      message: '浏览器拦截了 Google 登录弹窗，请在浏览器地址栏右侧允许本站点弹窗后再点击登录。',
    };
  }

  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return {
      code,
      isUnauthorizedDomain: false,
      hostname: cleanHost,
      consoleUrl,
      message: '登录弹窗已关闭。如果弹窗是自动闪退而非手动关闭，请检查是否拦截了第三方 Cookie 或域名未授权。',
    };
  }

  return {
    code,
    isUnauthorizedDomain: false,
    hostname: cleanHost,
    consoleUrl,
    message: raw || 'Google 管理员登录失败，请允许弹窗后重试。',
  };
}
