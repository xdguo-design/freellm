import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import dns from 'dns/promises';
import net from 'net';
import { GoogleGenAI } from '@google/genai';
import {
  clampWeChatArticle,
  DEFAULT_WECHAT_PROFILE_CARD_HTML,
  getDefaultCoverForChannel,
  normalizeCoverAssetPath,
  normalizeInlineGifAssetPath,
  renderWeChatArticleHtml,
  translateWeChatApiError,
  WECHAT_INLINE_GIF_CHOICES,
  type WeChatInlineFigure,
  type WeChatStructuredArticle,
} from './src/utils/wechatFormatter.ts';
import type { PageId } from './src/data/portalData.ts';
import {
  buildArticleFromCatalogItem,
  buildAutoBatchCatalog,
  chunkArticlesForMultiDraftBundles,
  matchPublishedWeChatToSite,
  normalizeTitleForWeChatDedup,
  selectUnpushedCatalogItems,
  type PublishedWeChatArticleItem,
} from './src/utils/wechatBatch.ts';

const ADMIN_EMAIL = 'cindywang8812@gmail.com';
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const ALLOWED_IMAGES_DIR = path.resolve(ROOT_DIR, 'src/assets/images');
const AUTO_SYNC_STATE_FILE = path.resolve(ROOT_DIR, '.wechat-sync-state.json');
const SYNCED_BASELINE_FILE = path.resolve(ROOT_DIR, 'src/data/wechatSyncedBaseline.json');
const STATIC_WECHAT_LINKS_FILE = path.resolve(ROOT_DIR, 'public/data/wechat-links.json');
const CURRENT_DRAFT_TEMPLATE_VERSION = 2;

interface WeChatAutoSyncBundleRecord {
  bundleIndex: number;
  label: string;
  mediaId: string;
  count: number;
  titles: string[];
  pushedAtIso: string;
}

interface DiscoveredWeChatWidgets {
  profileHtml?: string;
  topicSamples?: string[];
  adSamples?: string[];
  newsItemKeys?: string[];
  inspectedTitle?: string;
}

interface PublishedWeChatSyncSummary {
  ok: boolean;
  permissionLimited: boolean;
  errcode?: number;
  fetchedCount: number;
  addedToSiteCount: number;
  totalStaticLinksCount: number;
  checkedAtIso: string;
  note: string;
}

interface WeChatAutoSyncState {
  lastRunAtIso: string;
  status: 'idle' | 'running' | 'completed' | 'partial' | 'error';
  templateVersion: number;
  totalCatalogCount: number;
  existingDraftTitlesCount: number;
  skippedCount: number;
  pushedArticlesCount: number;
  upgradedInPlaceCount?: number;
  upgradedCatalogIds?: string[];
  pushedCatalogIds: string[];
  bundles: WeChatAutoSyncBundleRecord[];
  discoveredWidgets?: DiscoveredWeChatWidgets;
  uploadedInlineImages?: Record<string, string>;
  publishedSync?: PublishedWeChatSyncSummary;
  errors: string[];
}

interface FirebaseConfig {
  apiKey: string;
  projectId: string;
}

function loadFirebaseConfig(): FirebaseConfig {
  try {
    const cfgPath = path.resolve(ROOT_DIR, 'firebase-applet-config.json');
    const raw = fs.readFileSync(cfgPath, 'utf-8');
    return JSON.parse(raw) as FirebaseConfig;
  } catch (err) {
    console.warn('[FreeLLM Server] firebase-applet-config.json unavailable, falling back to env:', err);
    return {
      apiKey: process.env.FIREBASE_API_KEY || '',
      projectId: process.env.FIREBASE_PROJECT_ID || '',
    };
  }
}

const firebaseConfig = loadFirebaseConfig();

// Cached WeChat access_token (in-memory, server-side only)
let cachedWeChatToken: { token: string; expiresAt: number; appId: string } | null = null;
// Cached permanent cover thumb_media_id by `${appId}:${coverKey}` to avoid re-uploading identical covers during batch runs
const cachedThumbMediaIds = new Map<string, string>();
// Cached WeChat CDN inline image URLs (`mmbiz.qpic.cn`) uploaded via `cgi-bin/media/uploadimg`
const cachedInlineImageUrls = new Map<string, string>();
// Cached outbound server IP hint (for user's WeChat IP whitelist setup)
let cachedOutboundIp: { ip: string | null; checkedAt: number } | null = null;

function getWeChatApiBaseUrl(): string {
  const raw = (process.env.WECHAT_API_BASE_URL || 'https://api.weixin.qq.com').trim();
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') {
      return 'https://api.weixin.qq.com';
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, '');
  } catch {
    return 'https://api.weixin.qq.com';
  }
}

function isPrivateIpAddress(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return (
      lower === '::1' ||
      lower === '::' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80') ||
      lower.startsWith('::ffff:127.') ||
      lower.startsWith('::ffff:10.') ||
      lower.startsWith('::ffff:192.168.') ||
      lower.startsWith('::ffff:169.254.')
    );
  }
  return true;
}

async function assertSafeExternalImageUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl.trim());
  if (parsed.protocol !== 'https:') {
    throw new Error('自定义封面图链接必须使用 https:// 协议');
  }
  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname.endsWith('.local') ||
    hostname.endsWith('.internal') ||
    hostname === 'metadata.google.internal'
  ) {
    throw new Error('不允许访问内部网络地址');
  }
  if (net.isIP(hostname) && isPrivateIpAddress(hostname)) {
    throw new Error('不允许访问私网或回环 IP 地址');
  }
  const records = await dns.lookup(hostname, { all: true });
  if (!records.length || records.some((r) => isPrivateIpAddress(r.address))) {
    throw new Error('目标域名解析到了受限网络地址');
  }
  return parsed;
}

async function getOutboundIpHint(): Promise<string | null> {
  const now = Date.now();
  if (cachedOutboundIp && now - cachedOutboundIp.checkedAt < 5 * 60 * 1000) {
    return cachedOutboundIp.ip;
  }
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const resp = await fetch('https://api.ipify.org?format=json', {
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) {
      cachedOutboundIp = { ip: null, checkedAt: now };
      return null;
    }
    const data = (await resp.json()) as { ip?: string };
    const ip = typeof data.ip === 'string' && net.isIP(data.ip) ? data.ip : null;
    cachedOutboundIp = { ip, checkedAt: now };
    return ip;
  } catch {
    cachedOutboundIp = { ip: null, checkedAt: now };
    return null;
  }
}

/**
 * Verifies the Firebase Auth ID token from Authorization: Bearer <token>
 * and confirms the signed-in user is the verified site admin.
 */
async function requireAdminAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({
      error: '请先使用管理员 Google 账号登录后再执行此操作。',
      code: 'AUTH_REQUIRED',
    });
    return;
  }

  const idToken = match[1].trim();
  try {
    const lookupResp = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookupResp.ok) {
      res.status(401).json({
        error: '管理员登录凭证已过期或无效，请重新登录。',
        code: 'INVALID_TOKEN',
      });
      return;
    }
    const payload = (await lookupResp.json()) as {
      users?: Array<{ email?: string; emailVerified?: boolean; localId?: string }>;
    };
    const account = payload.users?.[0];
    const email = (account?.email || '').toLowerCase();
    if (!account || !account.emailVerified || email !== ADMIN_EMAIL.toLowerCase()) {
      res.status(403).json({
        error: '仅已验证的站长管理员账号可调用公众号生成与草稿箱推送接口。',
        code: 'FORBIDDEN',
      });
      return;
    }
    next();
  } catch (err) {
    console.error('Firebase token verification failed:', err);
    res.status(502).json({
      error: '管理员身份校验服务暂时不可用，请稍后重试。',
      code: 'AUTH_SERVICE_ERROR',
    });
  }
}

async function fetchWeChatAccessToken(appId: string, appSecret: string, baseUrl: string): Promise<string> {
  const now = Date.now();
  if (
    cachedWeChatToken &&
    cachedWeChatToken.appId === appId &&
    cachedWeChatToken.expiresAt > now + 120_000
  ) {
    return cachedWeChatToken.token;
  }

  const tokenUrl = `${baseUrl}/cgi-bin/token?grant_type=client_credential&appid=${encodeURIComponent(
    appId
  )}&secret=${encodeURIComponent(appSecret)}`;

  const resp = await fetch(tokenUrl, { method: 'GET' });
  const data = (await resp.json()) as {
    access_token?: string;
    expires_in?: number;
    errcode?: number;
    errmsg?: string;
  };

  if (data.errcode || !data.access_token) {
    throw new Error(translateWeChatApiError(data.errcode || -1, data.errmsg));
  }

  const ttlMs = Math.max(300, Number(data.expires_in || 7200)) * 1000;
  cachedWeChatToken = {
    token: data.access_token,
    expiresAt: now + ttlMs,
    appId,
  };
  return data.access_token;
}

async function resolveCoverImageBytes(
  coverAssetPath: string | undefined,
  coverImageUrl: string | undefined
): Promise<{ buffer: Buffer; mimeType: string; fileName: string }> {
  // Prefer allowlisted local bespoke cover images
  const allowedLocal = normalizeCoverAssetPath(coverAssetPath);
  if (allowedLocal) {
    const resolvedPath = path.resolve(ALLOWED_IMAGES_DIR, allowedLocal.fileName);
    if (!resolvedPath.startsWith(ALLOWED_IMAGES_DIR + path.sep)) {
      throw new Error('非法封面路径');
    }
    const buffer = fs.readFileSync(resolvedPath);
    return {
      buffer,
      mimeType: 'image/jpeg',
      fileName: allowedLocal.fileName,
    };
  }

  // Optional external HTTPS cover image with strict SSRF checks
  if (coverImageUrl && coverImageUrl.trim()) {
    const safeUrl = await assertSafeExternalImageUrl(coverImageUrl);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const resp = await fetch(safeUrl.toString(), {
      redirect: 'error',
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!resp.ok) {
      throw new Error(`封面图片下载失败（HTTP ${resp.status}）`);
    }
    const contentType = (resp.headers.get('content-type') || 'image/jpeg').split(';')[0].trim();
    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(contentType.toLowerCase())) {
      throw new Error('微信草稿封面仅支持 JPG 或 PNG 格式图片');
    }
    const arr = await resp.arrayBuffer();
    if (arr.byteLength > 2 * 1024 * 1024) {
      throw new Error('封面图片不能超过 2MB');
    }
    return {
      buffer: Buffer.from(arr),
      mimeType: contentType === 'image/png' ? 'image/png' : 'image/jpeg',
      fileName: contentType === 'image/png' ? 'cover.png' : 'cover.jpg',
    };
  }

  // Default fallback to first local bespoke cover
  const fallback = getDefaultCoverForChannel('home');
  const fallbackPath = path.resolve(ALLOWED_IMAGES_DIR, fallback.fileName);
  return {
    buffer: fs.readFileSync(fallbackPath),
    mimeType: 'image/jpeg',
    fileName: fallback.fileName,
  };
}

async function getOrUploadWeChatThumb(
  appId: string,
  accessToken: string,
  baseUrl: string,
  coverAssetPath: string | undefined,
  coverImageUrl: string | undefined
): Promise<string> {
  const cacheKey = coverImageUrl?.trim()
    ? `${appId}:url:${coverImageUrl.trim()}`
    : `${appId}:asset:${(coverAssetPath || 'default').trim()}`;
  const cached = cachedThumbMediaIds.get(cacheKey);
  if (cached) {
    return cached;
  }

  const cover = await resolveCoverImageBytes(coverAssetPath, coverImageUrl);
  const mediaId = await uploadWeChatPermanentThumb(accessToken, baseUrl, cover);
  cachedThumbMediaIds.set(cacheKey, mediaId);
  return mediaId;
}

async function uploadWeChatInlineImage(
  accessToken: string,
  baseUrl: string,
  cover: { buffer: Buffer; mimeType: string; fileName: string }
): Promise<string> {
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(cover.buffer)], { type: cover.mimeType });
  formData.append('media', blob, cover.fileName);

  const uploadUrl = `${baseUrl}/cgi-bin/media/uploadimg?access_token=${encodeURIComponent(
    accessToken
  )}`;
  const resp = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });
  const data = (await resp.json()) as {
    url?: string;
    errcode?: number;
    errmsg?: string;
  };
  if (data.errcode || !data.url) {
    if (data.errcode === 40001 || data.errcode === 42001) {
      cachedWeChatToken = null;
    }
    throw new Error(translateWeChatApiError(data.errcode || -1, data.errmsg));
  }
  return data.url.replace(/^http:\/\//i, 'https://');
}

function resolveInlineGifBytes(
  gifAssetPath: string
): { buffer: Buffer; mimeType: string; fileName: string; label: string; assetPath: string } | null {
  const allowedGif = normalizeInlineGifAssetPath(gifAssetPath);
  if (!allowedGif) return null;
  const resolvedPath = path.resolve(ALLOWED_IMAGES_DIR, allowedGif.fileName);
  if (!resolvedPath.startsWith(ALLOWED_IMAGES_DIR + path.sep)) {
    throw new Error('非法动图路径');
  }
  const buffer = fs.readFileSync(resolvedPath);
  return {
    buffer,
    mimeType: 'image/gif',
    fileName: allowedGif.fileName,
    label: allowedGif.label,
    assetPath: allowedGif.assetPath,
  };
}

async function getOrUploadWeChatInlineImage(
  appId: string,
  accessToken: string,
  baseUrl: string,
  assetPath: string,
  persistedMap?: Record<string, string>
): Promise<{ url: string; label: string } | null> {
  const allowedGif = normalizeInlineGifAssetPath(assetPath);
  const allowedCover = normalizeCoverAssetPath(assetPath);
  const target = allowedGif || allowedCover;
  if (!target) return null;

  const cacheKey = `${appId}:${target.assetPath}`;
  const inMem = cachedInlineImageUrls.get(cacheKey);
  if (inMem) return { url: inMem, label: target.label };
  if (persistedMap && persistedMap[target.assetPath]) {
    cachedInlineImageUrls.set(cacheKey, persistedMap[target.assetPath]);
    return { url: persistedMap[target.assetPath], label: target.label };
  }
  try {
    const media = allowedGif
      ? resolveInlineGifBytes(allowedGif.assetPath)!
      : await resolveCoverImageBytes(allowedCover!.assetPath, undefined);
    const url = await uploadWeChatInlineImage(accessToken, baseUrl, media);
    cachedInlineImageUrls.set(cacheKey, url);
    if (persistedMap) {
      persistedMap[target.assetPath] = url;
    }
    return { url, label: target.label };
  } catch (err) {
    console.warn(`[FreeLLM WeChat] uploadimg skipped for ${target.fileName}:`, err);
    return null;
  }
}

async function buildInlineFiguresForArticle(
  appId: string,
  accessToken: string,
  baseUrl: string,
  channel: PageId,
  inlineGifPaths: string[] | undefined,
  articleTitle: string,
  persistedMap?: Record<string, string>
): Promise<WeChatInlineFigure[]> {
  // Only upload real animated effect GIFs for Skill dynamic showcase articles (or when explicitly supplied);
  // other channels embed content-derived WeChat-native SMIL SVG diagrams directly instead of unrelated JPGs.
  const defaultSkillGifs =
    channel === 'skills'
      ? [WECHAT_INLINE_GIF_CHOICES[0].assetPath, WECHAT_INLINE_GIF_CHOICES[1].assetPath]
      : [];
  const candidatePaths =
    Array.isArray(inlineGifPaths) && inlineGifPaths.length > 0
      ? inlineGifPaths.slice(0, 2)
      : defaultSkillGifs;

  if (candidatePaths.length === 0) {
    return [];
  }

  const figures: WeChatInlineFigure[] = [];
  for (const gifPath of candidatePaths) {
    const uploaded = await getOrUploadWeChatInlineImage(
      appId,
      accessToken,
      baseUrl,
      gifPath,
      persistedMap
    );
    if (uploaded && !figures.some((f) => f.url === uploaded.url)) {
      figures.push({
        url: uploaded.url,
        caption: `${uploaded.label} — ${articleTitle.slice(0, 24)}`,
        alt: uploaded.label,
      });
    }
  }
  return figures;
}

const CHANNEL_BADGE_MAP: Record<PageId, string> = {
  home: '原创深度实测',
  models: '模型与五维评测室',
  agents: 'Agent 工程系列',
  skills: 'Skill 与 MCP 实验室',
  ontology: '本体与 GraphRAG 专栏',
  vps: 'VPS 与网关架构实测',
};

async function submitWeChatDraftArticles(
  appId: string,
  appSecret: string,
  baseUrl: string,
  items: Array<{
    article: WeChatStructuredArticle;
    channel?: PageId;
    coverAssetPath?: string;
    coverImageUrl?: string;
    inlineGifPaths?: string[];
    needOpenComment?: boolean;
  }>,
  renderContext?: {
    profileCardHtml?: string;
    uploadedInlineImages?: Record<string, string>;
  }
): Promise<{ mediaId: string; thumbMediaIds: string[] }> {
  const accessToken = await fetchWeChatAccessToken(appId, appSecret, baseUrl);
  const thumbMediaIds: string[] = [];
  const draftArticles = [];
  const profileHtml = renderContext?.profileCardHtml || DEFAULT_WECHAT_PROFILE_CARD_HTML;

  for (const item of items) {
    const cleanArticle = clampWeChatArticle(item.article);
    const channel: PageId = item.channel || 'home';
    const inlineFigures = await buildInlineFiguresForArticle(
      appId,
      accessToken,
      baseUrl,
      channel,
      item.inlineGifPaths,
      cleanArticle.title,
      renderContext?.uploadedInlineImages
    );
    const wechatHtml = renderWeChatArticleHtml(cleanArticle, {
      profileCardHtml: profileHtml,
      inlineFigures,
      channelLabel: CHANNEL_BADGE_MAP[channel] || '原创深度实测',
      channel,
      includeProfileCard: true,
    });
    const thumbMediaId = await getOrUploadWeChatThumb(
      appId,
      accessToken,
      baseUrl,
      item.coverAssetPath,
      item.coverImageUrl
    );
    thumbMediaIds.push(thumbMediaId);
    draftArticles.push({
      title: cleanArticle.title,
      author: cleanArticle.author,
      digest: cleanArticle.digest,
      content: wechatHtml,
      thumb_media_id: thumbMediaId,
      need_open_comment: item.needOpenComment === true ? 1 : 0,
      only_fans_can_comment: 0,
    });
  }

  const draftUrl = `${baseUrl}/cgi-bin/draft/add?access_token=${encodeURIComponent(accessToken)}`;
  const draftResp = await fetch(draftUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ articles: draftArticles }),
  });
  const draftData = (await draftResp.json()) as {
    media_id?: string;
    errcode?: number;
    errmsg?: string;
  };

  if (draftData.errcode || !draftData.media_id) {
    if (draftData.errcode === 40001 || draftData.errcode === 42001) {
      cachedWeChatToken = null;
    }
    if (draftData.errcode === 40007) {
      cachedThumbMediaIds.clear();
    }
    throw new Error(translateWeChatApiError(draftData.errcode || -1, draftData.errmsg));
  }

  return { mediaId: draftData.media_id, thumbMediaIds };
}

async function updateWeChatDraftArticleInPlace(
  appId: string,
  accessToken: string,
  baseUrl: string,
  mediaId: string,
  index: number,
  item: {
    article: WeChatStructuredArticle;
    channel: PageId;
    coverAssetPath: string;
    inlineGifPaths?: string[];
    existingThumbMediaId?: string;
  },
  renderContext: {
    profileCardHtml?: string;
    uploadedInlineImages?: Record<string, string>;
  }
): Promise<void> {
  const cleanArticle = clampWeChatArticle(item.article);
  const inlineFigures = await buildInlineFiguresForArticle(
    appId,
    accessToken,
    baseUrl,
    item.channel,
    item.inlineGifPaths,
    cleanArticle.title,
    renderContext.uploadedInlineImages
  );
  const wechatHtml = renderWeChatArticleHtml(cleanArticle, {
    profileCardHtml: renderContext.profileCardHtml || DEFAULT_WECHAT_PROFILE_CARD_HTML,
    inlineFigures,
    channelLabel: CHANNEL_BADGE_MAP[item.channel] || '原创深度实测',
    channel: item.channel,
    includeProfileCard: true,
  });

  const thumbMediaId =
    item.existingThumbMediaId ||
    (await getOrUploadWeChatThumb(appId, accessToken, baseUrl, item.coverAssetPath, undefined));

  const updateUrl = `${baseUrl}/cgi-bin/draft/update?access_token=${encodeURIComponent(accessToken)}`;
  const resp = await fetch(updateUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      media_id: mediaId,
      index,
      articles: {
        title: cleanArticle.title,
        author: cleanArticle.author,
        digest: cleanArticle.digest,
        content: wechatHtml,
        thumb_media_id: thumbMediaId,
        need_open_comment: 0,
        only_fans_can_comment: 0,
      },
    }),
  });
  const rawText = await resp.text();
  let data: { errcode?: number; errmsg?: string };
  try {
    data = JSON.parse(rawText) as { errcode?: number; errmsg?: string };
  } catch {
    throw new Error(`微信代理返回非 JSON 响应（HTTP ${resp.status}）`);
  }
  if (data.errcode && data.errcode !== 0) {
    if (data.errcode === 40001 || data.errcode === 42001) {
      cachedWeChatToken = null;
    }
    throw new Error(translateWeChatApiError(data.errcode, data.errmsg));
  }
}

async function uploadWeChatPermanentThumb(
  accessToken: string,
  baseUrl: string,
  cover: { buffer: Buffer; mimeType: string; fileName: string }
): Promise<string> {
  const formData = new FormData();
  const blob = new Blob([new Uint8Array(cover.buffer)], { type: cover.mimeType });
  formData.append('media', blob, cover.fileName);

  const uploadUrl = `${baseUrl}/cgi-bin/material/add_material?access_token=${encodeURIComponent(
    accessToken
  )}&type=image`;
  const resp = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });
  const data = (await resp.json()) as {
    media_id?: string;
    url?: string;
    errcode?: number;
    errmsg?: string;
  };
  if (data.errcode || !data.media_id) {
    if (data.errcode === 40001 || data.errcode === 42001) {
      cachedWeChatToken = null;
    }
    throw new Error(translateWeChatApiError(data.errcode || -1, data.errmsg));
  }
  return data.media_id;
}

function loadSyncedBaseline(): { templateVersion: number; pushedCatalogIds: string[] } {
  try {
    if (fs.existsSync(SYNCED_BASELINE_FILE)) {
      const raw = fs.readFileSync(SYNCED_BASELINE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as {
        templateVersion?: number;
        pushedCatalogIds?: string[];
      };
      return {
        templateVersion: Number(parsed.templateVersion) || CURRENT_DRAFT_TEMPLATE_VERSION,
        pushedCatalogIds: Array.isArray(parsed.pushedCatalogIds) ? parsed.pushedCatalogIds : [],
      };
    }
  } catch {
    // Ignore malformed baseline file
  }
  return { templateVersion: 1, pushedCatalogIds: [] };
}

interface StaticWeChatLinkRecord {
  id: string;
  title: string;
  summary: string;
  url: string;
  coverImage: string;
  mediaType: 'article' | 'image' | 'video' | 'tool';
  channel: PageId;
  subMenu: string;
  sourceAccount: string;
  tags: string[];
  status: 'published' | 'draft';
  featured: boolean;
  authorId: string;
  createdAtIso: string;
  updatedAtIso: string;
}

interface StaticWeChatLinksFilePayload {
  schemaVersion: number;
  description: string;
  repository: string;
  lastSyncedAt?: string;
  items: StaticWeChatLinkRecord[];
}

function loadStaticWeChatLinksFile(): StaticWeChatLinksFilePayload {
  try {
    if (fs.existsSync(STATIC_WECHAT_LINKS_FILE)) {
      const raw = fs.readFileSync(STATIC_WECHAT_LINKS_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<StaticWeChatLinksFilePayload>;
      return {
        schemaVersion: Number(parsed.schemaVersion) || 1,
        description:
          parsed.description ||
          'FreeLLM 静态微信公众号链接池（支持文章、图片、视频链接；自动同步或手动导入后立即在前台生效）',
        repository: parsed.repository || 'https://github.com/xdguo-design/freellm',
        lastSyncedAt: parsed.lastSyncedAt,
        items: Array.isArray(parsed.items) ? (parsed.items as StaticWeChatLinkRecord[]) : [],
      };
    }
  } catch {
    // Fallback to clean empty payload
  }
  return {
    schemaVersion: 1,
    description:
      'FreeLLM 静态微信公众号链接池（支持文章、图片、视频链接；自动同步或手动导入后立即在前台生效）',
    repository: 'https://github.com/xdguo-design/freellm',
    items: [],
  };
}

function saveStaticWeChatLinksFile(payload: StaticWeChatLinksFilePayload): void {
  try {
    fs.mkdirSync(path.dirname(STATIC_WECHAT_LINKS_FILE), { recursive: true });
    fs.writeFileSync(STATIC_WECHAT_LINKS_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf-8');
  } catch (err) {
    console.warn('[FreeLLM WeChat] Failed to update public/data/wechat-links.json:', err);
  }
}

function loadAutoSyncState(): WeChatAutoSyncState {
  const baseline = loadSyncedBaseline();
  try {
    if (fs.existsSync(AUTO_SYNC_STATE_FILE)) {
      const raw = fs.readFileSync(AUTO_SYNC_STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<WeChatAutoSyncState>;
      const mergedPushedIds = Array.from(
        new Set([
          ...baseline.pushedCatalogIds,
          ...(Array.isArray(parsed.pushedCatalogIds) ? parsed.pushedCatalogIds : []),
        ])
      );
      return {
        lastRunAtIso: parsed.lastRunAtIso || '',
        status: parsed.status || 'idle',
        templateVersion: Math.max(Number(parsed.templateVersion) || 1, baseline.templateVersion),
        totalCatalogCount: Number(parsed.totalCatalogCount) || 0,
        existingDraftTitlesCount: Number(parsed.existingDraftTitlesCount) || 0,
        skippedCount: Number(parsed.skippedCount) || 0,
        pushedArticlesCount: Math.max(Number(parsed.pushedArticlesCount) || 0, mergedPushedIds.length),
        upgradedInPlaceCount: Number(parsed.upgradedInPlaceCount) || 0,
        upgradedCatalogIds: Array.isArray(parsed.upgradedCatalogIds) ? parsed.upgradedCatalogIds : [],
        pushedCatalogIds: mergedPushedIds,
        bundles: Array.isArray(parsed.bundles) ? parsed.bundles : [],
        discoveredWidgets: parsed.discoveredWidgets,
        uploadedInlineImages: parsed.uploadedInlineImages || {},
        publishedSync: parsed.publishedSync,
        errors: Array.isArray(parsed.errors) ? parsed.errors : [],
      };
    }
  } catch {
    // Ignore malformed local state file and recreate cleanly
  }
  return {
    lastRunAtIso: '',
    status: 'idle',
    templateVersion: baseline.templateVersion,
    totalCatalogCount: 0,
    existingDraftTitlesCount: 0,
    skippedCount: 0,
    pushedArticlesCount: baseline.pushedCatalogIds.length,
    upgradedInPlaceCount: 0,
    pushedCatalogIds: [...baseline.pushedCatalogIds],
    bundles: [],
    uploadedInlineImages: {},
    errors: [],
  };
}

function saveAutoSyncState(state: WeChatAutoSyncState): void {
  try {
    fs.writeFileSync(AUTO_SYNC_STATE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[FreeLLM Auto-Sync] Failed to write non-sensitive sync state file:', err);
  }
}

async function syncPublishedWeChatArticlesToStaticFile(
  accessToken: string,
  baseUrl: string,
  defaultAuthor = '吃饭不刷郭同学'
): Promise<{
  summary: PublishedWeChatSyncSummary;
  publishedTitles: string[];
}> {
  const checkedAtIso = new Date().toISOString();
  const staticPayload = loadStaticWeChatLinksFile();
  const existingUrls = new Set(staticPayload.items.map((it) => it.url.trim()));
  const publishedItems: PublishedWeChatArticleItem[] = [];
  const pageSize = 20;

  let permissionLimited = false;
  let lastErrCode: number | undefined;
  let lastErrMsg: string | undefined;

  for (let offset = 0; offset < 100; offset += pageSize) {
    try {
      const resp = await fetch(
        `${baseUrl}/cgi-bin/freepublish/batchget?access_token=${encodeURIComponent(accessToken)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify({ offset, count: pageSize, no_content: 1 }),
        }
      );
      const data = (await resp.json()) as {
        total_count?: number;
        item_count?: number;
        item?: Array<{
          article_id?: string;
          update_time?: number;
          content?: {
            news_item?: Array<{
              title?: string;
              author?: string;
              digest?: string;
              url?: string;
              thumb_url?: string;
            }>;
          };
        }>;
        errcode?: number;
        errmsg?: string;
      };

      if (data.errcode) {
        lastErrCode = data.errcode;
        lastErrMsg = data.errmsg;
        if (data.errcode === 40001 || data.errcode === 42001) {
          cachedWeChatToken = null;
        }
        if (data.errcode === 48001) {
          permissionLimited = true;
        }
        break;
      }

      const entries = Array.isArray(data.item) ? data.item : [];
      for (const entry of entries) {
        const updateTimeIso = entry.update_time
          ? new Date(entry.update_time * 1000).toISOString()
          : checkedAtIso;
        const newsList = entry.content?.news_item || [];
        newsList.forEach((news, idx) => {
          const url = String(news.url || '').trim();
          if (!url) return;
          publishedItems.push({
            articleId: `${entry.article_id || 'pub'}-${idx}`,
            title: String(news.title || '公众号文章').trim(),
            digest: String(news.digest || '').trim(),
            url,
            coverImage: String(news.thumb_url || '').trim(),
            author: String(news.author || defaultAuthor).trim(),
            updateTimeIso,
          });
        });
      }

      if (entries.length < pageSize) break;
    } catch (err) {
      lastErrMsg = err instanceof Error ? err.message : '拉取已发布文章失败';
      break;
    }
  }

  if (permissionLimited) {
    return {
      summary: {
        ok: true,
        permissionLimited: true,
        errcode: 48001,
        fetchedCount: 0,
        addedToSiteCount: 0,
        totalStaticLinksCount: staticPayload.items.length,
        checkedAtIso,
        note: '微信官方对未认证个人订阅号限制了 freepublish/batchget 已发布列表接口 (errcode 48001)，请在微信后台复制已发布文章链接后直接粘贴导入。',
      },
      publishedTitles: staticPayload.items.map((it) => it.title),
    };
  }

  if (lastErrCode && publishedItems.length === 0) {
    return {
      summary: {
        ok: false,
        permissionLimited: false,
        errcode: lastErrCode,
        fetchedCount: 0,
        addedToSiteCount: 0,
        totalStaticLinksCount: staticPayload.items.length,
        checkedAtIso,
        note: translateWeChatApiError(lastErrCode, lastErrMsg),
      },
      publishedTitles: staticPayload.items.map((it) => it.title),
    };
  }

  const catalog = buildAutoBatchCatalog();
  const matched = matchPublishedWeChatToSite(publishedItems, catalog, [], existingUrls);
  let addedToSiteCount = 0;
  const newRecords: StaticWeChatLinkRecord[] = [];

  matched.forEach((item, idx) => {
    if (item.alreadyInSite || existingUrls.has(item.url)) return;
    existingUrls.add(item.url);
    addedToSiteCount += 1;
    const rawSource = publishedItems[idx];
    newRecords.push({
      id: `wx-pub-${item.matchedCatalogId || rawSource?.articleId || `${Date.now()}-${idx}`}`,
      title: item.title,
      summary: item.summary,
      url: item.url,
      coverImage: item.coverImage.replace(/^http:\/\//i, 'https://'),
      mediaType: 'article',
      channel: item.channel,
      subMenu: item.subMenu,
      sourceAccount: rawSource?.author || defaultAuthor,
      tags: item.tags,
      status: 'published',
      featured: idx < 6,
      authorId: 'wechat-auto-sync',
      createdAtIso: rawSource?.updateTimeIso || checkedAtIso,
      updatedAtIso: checkedAtIso,
    });
  });

  if (newRecords.length > 0) {
    staticPayload.items = [...newRecords, ...staticPayload.items];
    staticPayload.lastSyncedAt = checkedAtIso;
    saveStaticWeChatLinksFile(staticPayload);
    console.log(
      `[FreeLLM WeChat] Synced ${newRecords.length} published WeChat articles into public/data/wechat-links.json (total: ${staticPayload.items.length}).`
    );
  }

  const publishedTitles = [
    ...publishedItems.map((p) => p.title),
    ...staticPayload.items.map((it) => it.title),
  ];

  return {
    summary: {
      ok: true,
      permissionLimited: false,
      fetchedCount: publishedItems.length,
      addedToSiteCount,
      totalStaticLinksCount: staticPayload.items.length,
      checkedAtIso,
      note:
        publishedItems.length > 0
          ? `已从公众号自动拉取 ${publishedItems.length} 篇已发布文章，本次新增回填 ${addedToSiteCount} 条到站点链接池。`
          : 'freepublish/batchget 接口返回 0 篇（微信群发文章有时不出现在自由发布列表，可在后台或聊天中直接贴出已发文章链接）。',
    },
    publishedTitles,
  };
}

interface ExistingDraftArticleLocation {
  mediaId: string;
  index: number;
  title: string;
  thumbMediaId?: string;
}

async function fetchExistingWeChatDraftInfo(
  accessToken: string,
  baseUrl: string
): Promise<{
  titles: string[];
  locations: ExistingDraftArticleLocation[];
  discoveredWidgets: DiscoveredWeChatWidgets;
}> {
  const titles: string[] = [];
  const locations: ExistingDraftArticleLocation[] = [];
  const discoveredWidgets: DiscoveredWeChatWidgets = {};
  const topicSamples: string[] = [];
  const adSamples: string[] = [];
  const pageSize = 10;

  for (let offset = 0; offset < 40; offset += pageSize) {
    try {
      const resp = await fetch(
        `${baseUrl}/cgi-bin/draft/batchget?access_token=${encodeURIComponent(accessToken)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify({ offset, count: pageSize, no_content: 0 }),
        }
      );
      const data = (await resp.json()) as {
        total_count?: number;
        item_count?: number;
        item?: Array<{
          media_id?: string;
          content?: {
            news_item?: Array<Record<string, unknown>>;
          };
        }>;
        errcode?: number;
      };
      if (data.errcode || !Array.isArray(data.item)) {
        break;
      }
      for (const entry of data.item) {
        const mediaId = typeof entry.media_id === 'string' ? entry.media_id : '';
        const newsItems = entry.content?.news_item || [];
        newsItems.forEach((news, idx) => {
          const title = typeof news.title === 'string' ? news.title.trim() : '';
          if (title) {
            titles.push(title);
            if (mediaId) {
              locations.push({
                mediaId,
                index: idx,
                title,
                thumbMediaId:
                  typeof news.thumb_media_id === 'string' ? news.thumb_media_id : undefined,
              });
            }
          }
          const content = typeof news.content === 'string' ? news.content : '';
          if (!content) return;

          if (!discoveredWidgets.profileHtml) {
            const profileMatch = content.match(
              /<(?:section|p)[^>]*class="[^"]*mp_profile_iframe_wrp[^"]*"[^>]*>[\s\S]*?<\/(?:section|p)>|<mp-common-profile[\s\S]*?<\/mp-common-profile>/i
            );
            if (profileMatch) {
              discoveredWidgets.profileHtml = profileMatch[0];
              discoveredWidgets.inspectedTitle = title;
              discoveredWidgets.newsItemKeys = Object.keys(news);
            }
          }

          const customTags = content.match(
            /<mp-[a-z0-9-]+[\s\S]*?<\/mp-[a-z0-9-]+>|<a[^>]*class="[^"]*wx_topic_link[^"]*"[\s\S]*?<\/a>|<span[^>]*class="[^"]*wx_topic[^"]*"[\s\S]*?<\/span>/gi
          );
          if (customTags) {
            for (const tag of customTags) {
              if (!tag.toLowerCase().includes('mp-common-profile') && topicSamples.length < 6) {
                topicSamples.push(tag.slice(0, 1200));
              }
            }
          }

          const adMatches = content.match(
            /[^<>]{0,40}(?:返利占位|智能广告|mp-common-cps|cpc|ad_type)[\s\S]{0,400}/gi
          );
          if (adMatches) {
            for (const m of adMatches) {
              if (adSamples.length < 4) adSamples.push(m.slice(0, 600));
            }
          }
        });
      }
      if (data.item.length < pageSize) break;
    } catch {
      break;
    }
  }
  if (topicSamples.length > 0) discoveredWidgets.topicSamples = topicSamples;
  if (adSamples.length > 0) discoveredWidgets.adSamples = adSamples;
  return { titles, locations, discoveredWidgets };
}

let autoSyncInFlight: Promise<WeChatAutoSyncState> | null = null;

async function runAutomaticWeChatDraftSync(options?: {
  force?: boolean;
}): Promise<WeChatAutoSyncState> {
  if (autoSyncInFlight) {
    return autoSyncInFlight;
  }

  autoSyncInFlight = (async () => {
    const prev = loadAutoSyncState();
    const appId = process.env.WECHAT_APP_ID?.trim();
    const appSecret = process.env.WECHAT_APP_SECRET?.trim();
    const author =
      (process.env.WECHAT_DEFAULT_AUTHOR || '吃饭不刷郭同学').trim().slice(0, 8) || '吃饭不刷郭同学';

    if (!appId || !appSecret) {
      return prev;
    }

    const catalog = buildAutoBatchCatalog();
    const baseUrl = getWeChatApiBaseUrl();
    const uploadedInlineImages: Record<string, string> = {
      ...(prev.uploadedInlineImages || {}),
    };
    const state: WeChatAutoSyncState = {
      ...prev,
      lastRunAtIso: new Date().toISOString(),
      status: 'running',
      totalCatalogCount: catalog.length,
      uploadedInlineImages,
      errors: [],
    };
    saveAutoSyncState(state);

    try {
      const accessToken = await fetchWeChatAccessToken(appId, appSecret, baseUrl);

      // 1. Auto-pull published articles from WeChat into public/data/wechat-links.json
      const { summary: publishedSync, publishedTitles } =
        await syncPublishedWeChatArticlesToStaticFile(accessToken, baseUrl, author);
      state.publishedSync = publishedSync;

      const {
        titles: existingTitles,
        locations: existingLocations,
        discoveredWidgets,
      } = await fetchExistingWeChatDraftInfo(accessToken, baseUrl);
      state.existingDraftTitlesCount = existingTitles.length;
      if (
        discoveredWidgets.profileHtml ||
        discoveredWidgets.topicSamples?.length ||
        discoveredWidgets.adSamples?.length
      ) {
        state.discoveredWidgets = {
          ...(prev.discoveredWidgets || {}),
          ...discoveredWidgets,
        };
      }

      const renderContext = {
        profileCardHtml: state.discoveredWidgets?.profileHtml || DEFAULT_WECHAT_PROFILE_CARD_HTML,
        uploadedInlineImages,
      };

      // In-place template upgrade (e.g., v1 -> v2: top profile card, native topics, >=1200 chars, 2 inline images)
      if ((prev.templateVersion || 1) < CURRENT_DRAFT_TEMPLATE_VERSION || options?.force) {
        const locationByNormTitle = new Map<string, ExistingDraftArticleLocation>();
        for (const loc of existingLocations) {
          const norm = normalizeTitleForWeChatDedup(loc.title);
          if (norm && !locationByNormTitle.has(norm)) {
            locationByNormTitle.set(norm, loc);
          }
        }

        const upgradedIdSet = new Set<string>(options?.force ? [] : prev.upgradedCatalogIds || []);
        for (const item of catalog) {
          if (upgradedIdSet.has(item.id)) continue;
          const norm = normalizeTitleForWeChatDedup(item.title);
          const loc = locationByNormTitle.get(norm);
          if (!loc) continue;
          try {
            await updateWeChatDraftArticleInPlace(
              appId,
              accessToken,
              baseUrl,
              loc.mediaId,
              loc.index,
              {
                article: buildArticleFromCatalogItem(item, author),
                channel: item.channel,
                coverAssetPath: item.coverAssetPath,
                inlineGifPaths: item.inlineGifPaths,
                existingThumbMediaId: loc.thumbMediaId,
              },
              renderContext
            );
            upgradedIdSet.add(item.id);
            state.upgradedCatalogIds = Array.from(upgradedIdSet);
            state.upgradedInPlaceCount = upgradedIdSet.size;
            state.uploadedInlineImages = uploadedInlineImages;
            saveAutoSyncState(state);
          } catch (err) {
            const msg = err instanceof Error ? err.message : '更新草稿失败';
            state.errors.push(`更新《${item.title.slice(0, 18)}》: ${msg}`);
            console.error(`[FreeLLM Auto-Sync] In-place update failed for ${item.id}:`, msg);
          }
        }
        state.upgradedCatalogIds = Array.from(upgradedIdSet);
        state.upgradedInPlaceCount = upgradedIdSet.size;
        if (state.errors.length === 0) {
          state.templateVersion = CURRENT_DRAFT_TEMPLATE_VERSION;
        }
        state.uploadedInlineImages = uploadedInlineImages;
        saveAutoSyncState(state);
        console.log(
          `[FreeLLM Auto-Sync] Upgraded ${upgradedIdSet.size} existing WeChat draft articles in-place to template v${CURRENT_DRAFT_TEMPLATE_VERSION}.`
        );
      }

      const combinedExistingTitles = [...existingTitles, ...publishedTitles];
      const { unpushed, skippedIds } = selectUnpushedCatalogItems(
        catalog,
        combinedExistingTitles,
        options?.force ? [] : prev.pushedCatalogIds
      );

      state.skippedCount = skippedIds.length;
      const pushedIdSet = new Set<string>(prev.pushedCatalogIds);
      for (const id of skippedIds) {
        pushedIdSet.add(id);
      }

      if (unpushed.length === 0) {
        state.pushedCatalogIds = Array.from(pushedIdSet);
        state.pushedArticlesCount = state.pushedCatalogIds.length;
        state.status = state.errors.length === 0 ? 'completed' : 'partial';
        state.lastRunAtIso = new Date().toISOString();
        saveAutoSyncState(state);
        console.log(
          `[FreeLLM Auto-Sync] All ${catalog.length} site articles are synced (existing WeChat drafts: ${existingTitles.length}).`
        );
        return state;
      }

      const bundles = chunkArticlesForMultiDraftBundles(unpushed, 8);
      let newlyPushedArticles = 0;

      for (const bundle of bundles) {
        try {
          const payloadItems = bundle.items.map((item) => ({
            article: buildArticleFromCatalogItem(item, author),
            channel: item.channel,
            coverAssetPath: item.coverAssetPath,
            inlineGifPaths: item.inlineGifPaths,
            needOpenComment: false,
          }));
          const { mediaId } = await submitWeChatDraftArticles(
            appId,
            appSecret,
            baseUrl,
            payloadItems,
            renderContext
          );
          const nowIso = new Date().toISOString();
          newlyPushedArticles += bundle.items.length;
          for (const item of bundle.items) {
            pushedIdSet.add(item.id);
          }
          state.bundles = [
            {
              bundleIndex: bundle.bundleIndex,
              label: bundle.label,
              mediaId,
              count: bundle.items.length,
              titles: bundle.items.map((it) => it.title),
              pushedAtIso: nowIso,
            },
            ...state.bundles,
          ].slice(0, 30);
          state.pushedCatalogIds = Array.from(pushedIdSet);
          state.pushedArticlesCount = state.pushedCatalogIds.length;
          state.uploadedInlineImages = uploadedInlineImages;
          state.lastRunAtIso = nowIso;
          saveAutoSyncState(state);
          console.log(
            `[FreeLLM Auto-Sync] Pushed bundle #${bundle.bundleIndex} (${bundle.items.length} articles) -> media_id=${mediaId}`
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : '自动推送分组草稿失败';
          state.errors.push(`合集 #${bundle.bundleIndex}: ${msg}`);
          console.error(`[FreeLLM Auto-Sync] Bundle #${bundle.bundleIndex} failed:`, msg);
        }
      }

      state.status =
        state.errors.length === 0
          ? 'completed'
          : newlyPushedArticles > 0 || (state.upgradedInPlaceCount || 0) > 0
          ? 'partial'
          : 'error';
      if (state.errors.length === 0) {
        state.templateVersion = CURRENT_DRAFT_TEMPLATE_VERSION;
      }
      state.lastRunAtIso = new Date().toISOString();
      saveAutoSyncState(state);
      return state;
    } catch (err) {
      const msg = err instanceof Error ? err.message : '自动同步微信草稿箱失败';
      state.status = 'error';
      state.errors.push(msg);
      state.lastRunAtIso = new Date().toISOString();
      saveAutoSyncState(state);
      console.error('[FreeLLM Auto-Sync] Sync failed:', msg);
      return state;
    }
  })().finally(() => {
    autoSyncInFlight = null;
  });

  return autoSyncInFlight;
}

const WECHAT_ARTICLE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: '微信公众号文章标题，吸引点击且专业务实，严格控制在 32 个汉字以内（最多 64 字符）。',
    },
    author: {
      type: 'string',
      description: '作者署名，控制在 8 个汉字以内。',
    },
    digest: {
      type: 'string',
      description: '公众号分享卡片摘要，精炼概括亮点，严格控制在 60 个汉字以内。',
    },
    lead: {
      type: 'string',
      description: '文章开篇导读（2-3 句话），点出读者痛点与本文实测价值。',
    },
    sections: {
      type: 'array',
      description: '文章正文分节，包含 3 到 5 个逻辑清晰的小节。',
      items: {
        type: 'object',
        properties: {
          heading: { type: 'string', description: '小节标题，清晰有力' },
          paragraphs: {
            type: 'array',
            items: { type: 'string' },
            description: '2-3 段中文正文，通俗干货、面向个人开发者，不要空话套话',
          },
          bullets: {
            type: 'array',
            items: { type: 'string' },
            description: '可选：2-4 条实操清单或核心对比要点',
          },
          code: {
            type: 'string',
            description: '可选：可直接复制运行的命令、配置片段或代码（无则省略）',
          },
          callout: {
            type: 'string',
            description: '可选：1 句关键避坑提示或实测结论',
          },
        },
        required: ['heading', 'paragraphs'],
      },
    },
    cta: {
      type: 'string',
      description: '文末互动引导语（引导点赞、在看、收藏及回访 freellm.top）。',
    },
    tags: {
      type: 'array',
      items: { type: 'string' },
      description: '3 到 5 个公众号话题标签（不带 # 号）。',
    },
  },
  required: ['title', 'author', 'digest', 'lead', 'sections', 'cta', 'tags'],
};

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '2mb' }));

  let lastTokenVerify: { checkedAt: number; ok: boolean; error?: string } | null = null;

  // 1. Public capability & IP whitelist hint endpoint (never exposes secrets or tokens)
  app.get('/api/wechat/status', async (req: Request, res: Response) => {
    const hasAppId = Boolean(process.env.WECHAT_APP_ID?.trim());
    const hasAppSecret = Boolean(process.env.WECHAT_APP_SECRET?.trim());
    const wechatConfigured = hasAppId && hasAppSecret;
    const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
    const wechatApiBase = getWeChatApiBaseUrl();
    const outboundIp = await getOutboundIpHint();

    let tokenCheck: { ok: boolean; error?: string; checkedAtIso: string } | undefined;
    if (req.query.verify === '1' && wechatConfigured) {
      const now = Date.now();
      if (!lastTokenVerify || now - lastTokenVerify.checkedAt > 30_000) {
        try {
          await fetchWeChatAccessToken(
            process.env.WECHAT_APP_ID!.trim(),
            process.env.WECHAT_APP_SECRET!.trim(),
            wechatApiBase
          );
          lastTokenVerify = { checkedAt: now, ok: true };
        } catch (err) {
          lastTokenVerify = {
            checkedAt: now,
            ok: false,
            error: err instanceof Error ? err.message : '微信接口连通性校验失败',
          };
        }
      }
      tokenCheck = {
        ok: lastTokenVerify.ok,
        error: lastTokenVerify.error,
        checkedAtIso: new Date(lastTokenVerify.checkedAt).toISOString(),
      };
    }

    res.json({
      geminiConfigured,
      hasAppId,
      hasAppSecret,
      wechatConfigured,
      usingCustomProxy: wechatApiBase !== 'https://api.weixin.qq.com',
      wechatApiBase,
      outboundIp,
      accountMode: 'personal-subscription-draft-box',
      ...(tokenCheck ? { tokenCheck } : {}),
    });
  });

  // 2. AI Generate WeChat Official Account Article (server-side Gemini Interactions API)
  app.post('/api/wechat/generate', requireAdminAuth, async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      res.status(503).json({
        error: '服务端尚未配置 GEMINI_API_KEY，当前可使用「快速本地模板生成」或稍后重试。',
        code: 'GEMINI_NOT_CONFIGURED',
      });
      return;
    }

    const body = (req.body || {}) as {
      topic?: string;
      channel?: string;
      author?: string;
      sourceSummary?: string;
      sourcePoints?: string[];
      sourceNotes?: string;
      cmd?: string;
      tone?: string;
    };

    const topic = String(body.topic || '').trim().slice(0, 200);
    if (topic.length < 2) {
      res.status(400).json({ error: '请输入至少 2 个字的公众号选题或标题。' });
      return;
    }

    const author = String(body.author || 'FreeLLM').trim().slice(0, 16) || 'FreeLLM';
    const sourceSummary = String(body.sourceSummary || '').trim().slice(0, 800);
    const sourceNotes = String(body.sourceNotes || '').trim().slice(0, 3500);
    const sourcePoints = Array.isArray(body.sourcePoints)
      ? body.sourcePoints.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 8)
      : [];
    const cmd = String(body.cmd || '').trim().slice(0, 800);
    const tone = String(body.tone || '硬核实测干货').trim().slice(0, 40);

    const promptLines = [
      `请为个人技术微信公众号撰写一篇可直接发布的高质量原创长文。`,
      `【选题主题】${topic}`,
      `【所属频道】${String(body.channel || 'home')}`,
      `【文章风格】${tone}（适合手机端微信阅读：短段落、层次清晰、有实操步骤与避坑提示）`,
      `【署名作者】${author}`,
    ];
    if (sourceSummary) promptLines.push(`【核心摘要参考】${sourceSummary}`);
    if (sourcePoints.length > 0) {
      promptLines.push(`【必含实测要点】\n${sourcePoints.map((p, i) => `${i + 1}. ${p}`).join('\n')}`);
    }
    if (cmd) promptLines.push(`【参考命令/代码】\n${cmd}`);
    if (sourceNotes) promptLines.push(`【补充素材/笔记】\n${sourceNotes}`);
    promptLines.push(
      `要求：1) 全文总字数必须不少于 1400 个中文字符（4 到 5 个充实小节，每节包含深度分析、真实参数/对比与避坑细节，绝不敷衍凑字）；2) 严格按 JSON Schema 返回结构化内容，不要输出 Markdown 围栏；3) 保持 2026 年视角，不要捏造过期旧优惠。`
    );

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        system_instruction:
          '你是资深中文 AI 工程专栏主编，擅长将免费大模型、Agent、Skill 与知识库实战写成节奏明快、干货扎实、零水词的个人微信公众号原创技术文章。严格输出合法 JSON。',
        input: promptLines.join('\n\n'),
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: WECHAT_ARTICLE_JSON_SCHEMA,
        },
        store: false,
      });

      const rawText = (interaction.output_text || '').trim();
      if (!rawText) {
        throw new Error('模型返回内容为空，请重试');
      }
      const parsed = JSON.parse(rawText) as WeChatStructuredArticle;
      const article = clampWeChatArticle({
        ...parsed,
        author: parsed.author || author,
      });
      const reqChannel = (String(body.channel || 'home') as PageId) || 'home';
      const wechatHtml = renderWeChatArticleHtml(article, {
        channel: reqChannel,
        channelLabel: CHANNEL_BADGE_MAP[reqChannel] || '原创深度实测',
      });

      res.json({
        article,
        wechatHtml,
        model: 'gemini-4-hydrogen',
      });
    } catch (err) {
      console.error('Gemini WeChat article generation error:', err);
      res.status(502).json({
        error:
          err instanceof Error
            ? `AI 生成公众号文章失败：${err.message}`
            : 'AI 生成公众号文章失败，请稍后重试。',
      });
    }
  });

  // 3. Push structured article to personal WeChat Official Account Draft Box
  app.post('/api/wechat/push-draft', requireAdminAuth, async (req: Request, res: Response) => {
    const appId = process.env.WECHAT_APP_ID?.trim();
    const appSecret = process.env.WECHAT_APP_SECRET?.trim();
    if (!appId || !appSecret) {
      res.status(503).json({
        code: 'WECHAT_NOT_CONFIGURED',
        error:
          '尚未在服务端环境变量配置 WECHAT_APP_ID 和 WECHAT_APP_SECRET。请在 AI Studio 右上角 Settings → Secrets 中添加后重试，或先点击「复制公众号排版」手动粘贴到微信后台。',
      });
      return;
    }

    const body = (req.body || {}) as {
      article?: WeChatStructuredArticle;
      coverAssetPath?: string;
      coverImageUrl?: string;
      needOpenComment?: boolean;
    };

    if (!body.article || typeof body.article !== 'object') {
      res.status(400).json({ error: '缺少文章内容，请先生成或填写公众号文章。' });
      return;
    }

    try {
      const baseUrl = getWeChatApiBaseUrl();
      const syncState = loadAutoSyncState();
      const uploadedInlineImages = { ...(syncState.uploadedInlineImages || {}) };
      const { mediaId, thumbMediaIds } = await submitWeChatDraftArticles(
        appId,
        appSecret,
        baseUrl,
        [
          {
            article: body.article,
            coverAssetPath: body.coverAssetPath,
            coverImageUrl: body.coverImageUrl,
            needOpenComment: body.needOpenComment === true,
          },
        ],
        {
          profileCardHtml:
            syncState.discoveredWidgets?.profileHtml || DEFAULT_WECHAT_PROFILE_CARD_HTML,
          uploadedInlineImages,
        }
      );
      syncState.uploadedInlineImages = uploadedInlineImages;
      saveAutoSyncState(syncState);

      res.json({
        ok: true,
        mediaId,
        thumbMediaId: thumbMediaIds[0],
        pushedAt: new Date().toISOString(),
        message: '已成功推送至你的微信公众号草稿箱！请打开微信公众平台手动确认发布，随后回填或自动同步正式链接。',
      });
    } catch (err) {
      console.error('WeChat push-draft error:', err);
      res.status(400).json({
        error: err instanceof Error ? err.message : '推送微信草稿箱失败，请检查公众号配置与 IP 白名单。',
      });
    }
  });

  // 4. Push a multi-article bundle (1..8 articles) as ONE combined draft into WeChat Draft Box
  app.post('/api/wechat/push-bundle', requireAdminAuth, async (req: Request, res: Response) => {
    const appId = process.env.WECHAT_APP_ID?.trim();
    const appSecret = process.env.WECHAT_APP_SECRET?.trim();
    if (!appId || !appSecret) {
      res.status(503).json({
        code: 'WECHAT_NOT_CONFIGURED',
        error: '尚未在服务端环境变量配置 WECHAT_APP_ID 和 WECHAT_APP_SECRET。',
      });
      return;
    }

    const body = (req.body || {}) as {
      items?: Array<{
        article?: WeChatStructuredArticle;
        coverAssetPath?: string;
        coverImageUrl?: string;
      }>;
      needOpenComment?: boolean;
    };

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0 || rawItems.length > 8) {
      res.status(400).json({
        error: '微信单组多图文草稿仅支持 1 到 8 篇文章，请检查批量分组参数。',
      });
      return;
    }

    const validItems = rawItems
      .filter((it): it is { article: WeChatStructuredArticle; coverAssetPath?: string; coverImageUrl?: string } =>
        Boolean(it && it.article && typeof it.article === 'object')
      )
      .map((it) => ({
        article: it.article,
        coverAssetPath: it.coverAssetPath,
        coverImageUrl: it.coverImageUrl,
        needOpenComment: body.needOpenComment === true,
      }));

    if (validItems.length === 0) {
      res.status(400).json({ error: '缺少有效的文章列表。' });
      return;
    }

    try {
      const baseUrl = getWeChatApiBaseUrl();
      const syncState = loadAutoSyncState();
      const uploadedInlineImages = { ...(syncState.uploadedInlineImages || {}) };
      const { mediaId, thumbMediaIds } = await submitWeChatDraftArticles(
        appId,
        appSecret,
        baseUrl,
        validItems,
        {
          profileCardHtml:
            syncState.discoveredWidgets?.profileHtml || DEFAULT_WECHAT_PROFILE_CARD_HTML,
          uploadedInlineImages,
        }
      );
      syncState.uploadedInlineImages = uploadedInlineImages;
      saveAutoSyncState(syncState);

      res.json({
        ok: true,
        mediaId,
        count: validItems.length,
        thumbMediaIds,
        pushedAt: new Date().toISOString(),
        message: `已将 ${validItems.length} 篇文章打包推送为 1 组微信多图文草稿！去微信后台只需点 1 次「发表」即可整组上线。`,
      });
    } catch (err) {
      console.error('WeChat push-bundle error:', err);
      res.status(400).json({
        error: err instanceof Error ? err.message : '批量多图文推送失败，请检查代理与公众号配置。',
      });
    }
  });

  // 5. Auto-fetch published articles from WeChat Official Account (`freepublish/batchget`) + draft box count
  app.post('/api/wechat/sync-published', requireAdminAuth, async (req: Request, res: Response) => {
    const appId = process.env.WECHAT_APP_ID?.trim();
    const appSecret = process.env.WECHAT_APP_SECRET?.trim();
    if (!appId || !appSecret) {
      res.status(503).json({
        code: 'WECHAT_NOT_CONFIGURED',
        error: '尚未配置 WECHAT_APP_ID 和 WECHAT_APP_SECRET。',
      });
      return;
    }

    const reqBody = (req.body || {}) as { offset?: number; count?: number };
    const offset = Math.max(0, Math.min(200, Number(reqBody.offset) || 0));
    const count = Math.max(1, Math.min(20, Number(reqBody.count) || 20));

    try {
      const baseUrl = getWeChatApiBaseUrl();
      const accessToken = await fetchWeChatAccessToken(appId, appSecret, baseUrl);

      // Query Draft Box total count as helpful live status (works for personal accounts)
      let draftBoxCount: number | null = null;
      try {
        const draftCountResp = await fetch(
          `${baseUrl}/cgi-bin/draft/count?access_token=${encodeURIComponent(accessToken)}`,
          { method: 'GET' }
        );
        const draftCountData = (await draftCountResp.json()) as {
          total_count?: number;
          errcode?: number;
        };
        if (typeof draftCountData.total_count === 'number') {
          draftBoxCount = draftCountData.total_count;
        }
      } catch {
        // Non-blocking
      }

      // Attempt official freepublish/batchget to auto-pull published article URLs
      const pubResp = await fetch(
        `${baseUrl}/cgi-bin/freepublish/batchget?access_token=${encodeURIComponent(accessToken)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body: JSON.stringify({ offset, count, no_content: 1 }),
        }
      );
      const pubData = (await pubResp.json()) as {
        total_count?: number;
        item_count?: number;
        item?: Array<{
          article_id?: string;
          update_time?: number;
          content?: {
            news_item?: Array<{
              title?: string;
              author?: string;
              digest?: string;
              url?: string;
              thumb_url?: string;
            }>;
          };
        }>;
        errcode?: number;
        errmsg?: string;
      };

      if (pubData.errcode) {
        if (pubData.errcode === 40001 || pubData.errcode === 42001) {
          cachedWeChatToken = null;
        }
        // Personal uncertified subscription accounts often get 48001 on freepublish/batchget
        if (pubData.errcode === 48001) {
          res.json({
            ok: true,
            permissionLimited: true,
            draftBoxCount,
            items: [],
            note: '微信官方对未认证个人订阅号限制了「已发布列表拉取接口 (errcode 48001)」，但推送草稿箱完全不受影响！你可以把发表后的多条 mp.weixin.qq.com 链接一次性粘贴到下方「批量粘贴自动匹配框」一键全部导入。',
          });
          return;
        }
        throw new Error(translateWeChatApiError(pubData.errcode, pubData.errmsg));
      }

      const items: Array<{
        articleId: string;
        title: string;
        digest: string;
        url: string;
        coverImage: string;
        author: string;
        updateTimeIso: string;
      }> = [];

      for (const entry of pubData.item || []) {
        const updateTimeIso = entry.update_time
          ? new Date(entry.update_time * 1000).toISOString()
          : new Date().toISOString();
        const newsList = entry.content?.news_item || [];
        newsList.forEach((news, idx) => {
          if (!news.url) return;
          items.push({
            articleId: `${entry.article_id || 'pub'}-${idx}`,
            title: String(news.title || '公众号文章').trim(),
            digest: String(news.digest || '').trim(),
            url: String(news.url).trim(),
            coverImage: String(news.thumb_url || '').trim(),
            author: String(news.author || '').trim(),
            updateTimeIso,
          });
        });
      }

      res.json({
        ok: true,
        permissionLimited: false,
        totalCount: pubData.total_count ?? items.length,
        draftBoxCount,
        items,
        note:
          items.length > 0
            ? `已自动从公众号拉取 ${items.length} 篇已发布文章，可直接一键批量同步到本站对应频道！`
            : '当前公众号已发布列表中暂无通过发布接口可见的文章，请确认在微信后台已完成发表，或使用下方批量粘贴框一键导入。',
      });
    } catch (err) {
      console.error('WeChat sync-published error:', err);
      res.status(400).json({
        error: err instanceof Error ? err.message : '拉取公众号已发布列表失败',
      });
    }
  });

  // 6. Admin-authenticated Automatic Server-Side Draft Sync status & trigger
  app.get('/api/wechat/auto-sync', requireAdminAuth, (_req: Request, res: Response) => {
    res.json(loadAutoSyncState());
  });

  app.post('/api/wechat/auto-sync', requireAdminAuth, async (req: Request, res: Response) => {
    const force = Boolean((req.body as { force?: boolean } | undefined)?.force);
    const result = await runAutomaticWeChatDraftSync({ force });
    res.json(result);
  });

  // Instant healthcheck endpoint so container readiness probes always pass immediately
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, port: PORT, prod: IS_PROD });
  });

  // Ensure static text/markdown docs (e.g. /llms.txt, /skills/README.md) always serve with UTF-8 charset
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path.endsWith('.md')) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
    } else if (req.path.endsWith('.txt')) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    next();
  });

  // Legacy SEO path 301 redirects -> SPA hash routes
  const LEGACY_REDIRECTS: Record<string, string> = {
    '/offers/groq-free': '/#models',
    '/offers/google-ai-studio-free': '/#models',
    '/offers/openrouter-free': '/#models',
    '/offers/cerebras-free': '/#models',
    '/offers/siliconflow-free-models': '/#models',
    '/offers/modelscope-api-inference-free': '/#models',
    '/offers/aliyun-qwen-free-quota': '/#models',
    '/offers/zhipu-glm-4-7-flash-free-api': '/#models',
    '/offers/deepseek': '/#models',
    '/offers/github-copilot-free': '/#agents',
    '/offers/cursor-hobby': '/#agents',
    '/offers/google-antigravity-free': '/#agents',
    '/guides/china-free-ai-api': '/#models',
    '/models/all': '/#models',
    '/models/center': '/#models',
    '/providers': '/#models',
    '/skills/lab': '/#skills',
    '/logs': '/#models',
  };
  app.use((req: Request, res: Response, next: NextFunction) => {
    const cleanPath = req.path.length > 1 && req.path.endsWith('/') ? req.path.slice(0, -1) : req.path;
    const target = LEGACY_REDIRECTS[cleanPath];
    if (target) {
      res.redirect(301, target);
      return;
    }
    next();
  });

  // Frontend mounting: lazy-ready Vite middleware in dev so port 3000 binds immediately without cold-start timeouts
  if (!IS_PROD) {
    const vitePromise = import('vite').then(({ createServer: createViteServer }) =>
      createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      })
    );
    app.use((req: Request, res: Response, next: NextFunction) => {
      vitePromise
        .then((vite) => vite.middlewares(req, res, next))
        .catch(next);
    });
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FreeLLM server listening on http://0.0.0.0:${PORT}`);

    // Background sync: pull published WeChat links into public/data/wechat-links.json and push only genuinely new catalog items
    const hasWeChat = Boolean(process.env.WECHAT_APP_ID?.trim() && process.env.WECHAT_APP_SECRET?.trim());
    const autoPushEnabled = process.env.WECHAT_AUTO_PUSH !== 'false';
    if (hasWeChat && autoPushEnabled) {
      setTimeout(() => {
        void runAutomaticWeChatDraftSync();
      }, 2500);
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start FreeLLM server:', err);
  process.exit(1);
});
