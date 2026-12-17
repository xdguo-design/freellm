import React, { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  auth,
  isUserAdmin,
  signInWithGoogle,
  type WeChatLinkEntry,
} from '../lib/firebase';
import { getNavConfig, NAV_TREE } from '../data/navConfig';
import type { BriefItem, PageId } from '../data/portalData';
import {
  buildFallbackWeChatArticle,
  clampWeChatArticle,
  getDefaultCoverForChannel,
  renderWeChatArticleHtml,
  WECHAT_COVER_CHOICES,
  type WeChatDraftRecord,
  type WeChatStructuredArticle,
} from '../utils/wechatFormatter';
import {
  buildAutoBatchCatalog,
  formatFirebaseAuthError,
  type AuthErrorGuidance,
  type BatchCatalogItem,
} from '../utils/wechatBatch';
import { AuthErrorBanner } from './AuthErrorBanner';
import { WeChatBatchTab } from './WeChatBatchTab';
import { WeChatAutoSyncTab } from './WeChatAutoSyncTab';

const DRAFTS_STORAGE_KEY = 'freellm_wechat_studio_drafts_v1';
const ACCOUNT_NAME_STORAGE_KEY = 'freellm_wechat_account_name_v1';

interface WeChatServerStatus {
  geminiConfigured: boolean;
  hasAppId?: boolean;
  hasAppSecret?: boolean;
  wechatConfigured: boolean;
  usingCustomProxy: boolean;
  wechatApiBase: string;
  outboundIp: string | null;
  accountMode: string;
  tokenCheck?: {
    ok: boolean;
    error?: string;
    checkedAtIso: string;
  };
}

type StudioTab = 'batch' | 'single' | 'sync';

function loadSavedDrafts(): WeChatDraftRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WeChatDraftRecord[]) : [];
  } catch {
    return [];
  }
}

function saveDraftsToStorage(drafts: WeChatDraftRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts.slice(0, 60)));
  } catch {
    // Ignore storage quota errors
  }
}

function loadSavedAccountName(): string {
  if (typeof window === 'undefined') return '吃饭不刷郭同学';
  try {
    return window.localStorage.getItem(ACCOUNT_NAME_STORAGE_KEY) || '吃饭不刷郭同学';
  } catch {
    return '吃饭不刷郭同学';
  }
}

export function WeChatStudioModal({
  open,
  onClose,
  user,
  seedBrief,
  defaultChannel,
  existingLinks,
  onRefreshLinks,
  onNavigate,
  onOpenPoolManager,
}: {
  open: boolean;
  onClose: () => void;
  user: User | null;
  seedBrief: BriefItem | null;
  defaultChannel: PageId;
  existingLinks: WeChatLinkEntry[];
  onRefreshLinks: () => Promise<void>;
  onNavigate: (page: PageId, subMenu?: string) => void;
  onOpenPoolManager?: () => void;
}) {
  const isAdmin = isUserAdmin(user);
  const catalog = useMemo(() => buildAutoBatchCatalog(), []);

  const [activeTab, setActiveTab] = useState<StudioTab>('batch');
  const [serverStatus, setServerStatus] = useState<WeChatServerStatus | null>(null);
  const [verifyingProxy, setVerifyingProxy] = useState(false);
  const [setupGuideOpen, setSetupGuideOpen] = useState(false);
  const [ipCopied, setIpCopied] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorGuidance | null>(null);

  // Shared account & drafts state
  const [accountName, setAccountName] = useState<string>(loadSavedAccountName);
  const [drafts, setDrafts] = useState<WeChatDraftRecord[]>(loadSavedDrafts);

  // Single-article compose & preview state (Tab 02)
  const [topic, setTopic] = useState('');
  const [channel, setChannel] = useState<PageId>(defaultChannel);
  const [subMenu, setSubMenu] = useState<string>(
    getNavConfig(defaultChannel).subMenus[0]?.id || 'wechat-pool'
  );
  const [tone, setTone] = useState('硬核实测干货');
  const [sourceSummary, setSourceSummary] = useState('');
  const [sourcePoints, setSourcePoints] = useState<string[]>([]);
  const [sourceCmd, setSourceCmd] = useState('');
  const [sourceNotes, setSourceNotes] = useState('');
  const [sourceTags, setSourceTags] = useState<string[]>(['FreeLLM', 'AI实战']);

  const [activeDraftId, setActiveDraftId] = useState<string | null>(null);
  const [editorArticle, setEditorArticle] = useState<WeChatStructuredArticle | null>(null);
  const [coverAssetPath, setCoverAssetPath] = useState<string>(
    getDefaultCoverForChannel(defaultChannel).assetPath
  );
  const [coverImageUrl, setCoverImageUrl] = useState('');

  // Async action states
  const [generating, setGenerating] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [copiedRichHtml, setCopiedRichHtml] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Clear auth error automatically once admin login succeeds
  useEffect(() => {
    if (isAdmin) {
      setAuthError(null);
    }
  }, [isAdmin]);

  // Fetch server WeChat API & proxy status only when opened by verified admin
  useEffect(() => {
    if (!open || !isAdmin) return;
    let cancelled = false;
    fetch('/api/wechat/status', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: WeChatServerStatus | null) => {
        if (!cancelled && data) {
          setServerStatus(data);
        }
      })
      .catch(() => {
        // Non-blocking status check
      });
    return () => {
      cancelled = true;
    };
  }, [open, isAdmin]);

  // Route to Tab 02 when opened from a specific BriefDrawer, otherwise Tab 01 Auto Batch
  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setFeedbackMsg('');
    if (seedBrief) {
      setTopic(seedBrief.title);
      setSourceSummary(seedBrief.summary);
      setSourcePoints(seedBrief.points || []);
      setSourceCmd(seedBrief.cmd || '');
      setSourceNotes('');
      setChannel(defaultChannel);
      setSubMenu(getNavConfig(defaultChannel).subMenus[0]?.id || 'wechat-pool');
      setCoverAssetPath(getDefaultCoverForChannel(defaultChannel).assetPath);
      setActiveTab('single');
    } else {
      setActiveTab('batch');
    }
  }, [open, seedBrief, defaultChannel]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const persistDrafts = (next: WeChatDraftRecord[]) => {
    setDrafts(next);
    saveDraftsToStorage(next);
  };

  const handleAccountNameChange = (val: string) => {
    setAccountName(val);
    try {
      window.localStorage.setItem(ACCOUNT_NAME_STORAGE_KEY, val);
    } catch {
      // Ignore storage errors
    }
  };

  const handleChannelChange = (nextChannel: PageId) => {
    const cfg = getNavConfig(nextChannel);
    setChannel(nextChannel);
    setSubMenu(cfg.subMenus[0]?.id || 'wechat-pool');
    setCoverAssetPath(getDefaultCoverForChannel(nextChannel).assetPath);
  };

  const handleVerifyProxy = async () => {
    setVerifyingProxy(true);
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      const resp = await fetch('/api/wechat/status?verify=1', { cache: 'no-cache' });
      if (!resp.ok) throw new Error('检测接口响应异常');
      const data = (await resp.json()) as WeChatServerStatus;
      setServerStatus(data);
      if (data.tokenCheck?.ok) {
        setFeedbackMsg(
          `代理与公众号连通测试通过！已通过 ${data.wechatApiBase} 成功获取微信 access_token，可直接一键批量推送草稿箱。`
        );
      } else if (data.tokenCheck?.error) {
        setErrorMsg(data.tokenCheck.error);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '代理连通性检测失败');
    } finally {
      setVerifyingProxy(false);
    }
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    setErrorMsg('');
    try {
      await signInWithGoogle();
    } catch (e) {
      const host = typeof window !== 'undefined' ? window.location.hostname : '';
      setAuthError(formatFirebaseAuthError(e, host));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOpenSingleEditFromCatalog = (item: BatchCatalogItem) => {
    setTopic(item.title);
    setChannel(item.channel);
    setSubMenu(item.subMenu);
    setSourceSummary(item.summary);
    setSourcePoints(item.points);
    setSourceCmd(item.cmd || '');
    setSourceNotes('');
    setSourceTags(item.tags);
    setCoverAssetPath(item.coverAssetPath);
    setErrorMsg('');
    setFeedbackMsg(`已载入「${item.title}」到单篇精修台，可直接生成预览或微调后推送。`);
    setActiveTab('single');
  };

  const upsertActiveDraft = (
    article: WeChatStructuredArticle,
    extra?: Partial<WeChatDraftRecord>
  ): WeChatDraftRecord => {
    const nowIso = new Date().toISOString();
    const cleanArticle = clampWeChatArticle(article);
    const existing = activeDraftId ? drafts.find((d) => d.id === activeDraftId) : undefined;

    if (existing) {
      const updated: WeChatDraftRecord = {
        ...existing,
        channel,
        subMenu,
        coverAssetPath,
        article: cleanArticle,
        sourceAccount: accountName.trim() || '吃饭不刷郭同学',
        updatedAtIso: nowIso,
        ...extra,
      };
      persistDrafts(drafts.map((d) => (d.id === existing.id ? updated : d)));
      setEditorArticle(cleanArticle);
      return updated;
    }

    const created: WeChatDraftRecord = {
      id: `wx-draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      channel,
      subMenu,
      coverAssetPath,
      article: cleanArticle,
      status: 'generated',
      sourceAccount: accountName.trim() || '吃饭不刷郭同学',
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      ...extra,
    };
    persistDrafts([created, ...drafts]);
    setActiveDraftId(created.id);
    setEditorArticle(cleanArticle);
    return created;
  };

  const handleTemplateGenerate = () => {
    if (topic.trim().length < 2) {
      setErrorMsg('请先输入至少 2 个字的选题标题，或从上方下拉框选择一个本站专题素材。');
      return;
    }
    setErrorMsg('');
    const built = buildFallbackWeChatArticle({
      topic: topic.trim(),
      channel,
      subMenu,
      author: accountName.trim() || '吃饭不刷郭同学',
      summary: sourceSummary.trim() || sourceNotes.trim().slice(0, 180),
      points:
        sourcePoints.length > 0
          ? sourcePoints
          : sourceNotes
              .split(/\n+/)
              .map((line) => line.replace(/^[-*•\d.]+\s*/, '').trim())
              .filter((line) => line.length >= 6)
              .slice(0, 6),
      cmd: sourceCmd.trim() || undefined,
      tags: sourceTags,
    });
    setActiveDraftId(null);
    upsertActiveDraft(built, { status: 'generated' });
    setFeedbackMsg('已生成公众号全文草稿！向下滚动可预览排版并推送到微信草稿箱。');
  };

  const handleAiGenerate = async () => {
    if (topic.trim().length < 2) {
      setErrorMsg('请先输入至少 2 个字的选题标题，或选择一个本站专题素材。');
      return;
    }
    if (!isAdmin || !auth.currentUser) {
      setErrorMsg(
        'AI 深度生成需要站长登录（未登录时可点击左侧「结构化模板即时生成」）。'
      );
      return;
    }

    setGenerating(true);
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      const idToken = await auth.currentUser.getIdToken();
      const resp = await fetch('/api/wechat/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          topic: topic.trim(),
          channel,
          author: accountName.trim() || '吃饭不刷郭同学',
          sourceSummary: sourceSummary.trim(),
          sourcePoints,
          sourceNotes: sourceNotes.trim(),
          cmd: sourceCmd.trim(),
          tone,
        }),
      });
      const data = (await resp.json()) as {
        article?: WeChatStructuredArticle;
        error?: string;
      };
      if (!resp.ok || !data.article) {
        throw new Error(data.error || 'AI 生成失败，请稍后重试');
      }

      setActiveDraftId(null);
      upsertActiveDraft(data.article, { status: 'generated' });
      setFeedbackMsg('AI 已生成完整公众号长文并完成排版！向下滚动确认后即可推送微信草稿箱。');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '生成失败');
    } finally {
      setGenerating(false);
    }
  };

  const handleCopyRichHtml = async () => {
    if (!editorArticle) return;
    const html = renderWeChatArticleHtml(editorArticle);
    const plain = `${editorArticle.title}\n\n${editorArticle.lead}\n\n${editorArticle.sections
      .map((s) => `${s.heading}\n${s.paragraphs.join('\n')}`)
      .join('\n\n')}`;
    try {
      if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        const item = new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([plain], { type: 'text/plain' }),
        });
        await navigator.clipboard.write([item]);
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(html);
      }
      setCopiedRichHtml(true);
      setFeedbackMsg('已复制微信公众号富文本排版！可直接打开 mp.weixin.qq.com 新建图文并粘贴。');
      setTimeout(() => setCopiedRichHtml(false), 2000);
    } catch {
      setErrorMsg('浏览器限制了富文本剪贴板写入，请允许剪贴板权限或直接使用 API 自动推送草稿箱。');
    }
  };

  const handlePushSingleToWeChat = async () => {
    if (!editorArticle) {
      setErrorMsg('请先生成一篇文章，再推送到微信草稿箱。');
      return;
    }
    if (!isAdmin || !auth.currentUser) {
      setErrorMsg('自动推送微信草稿箱需要管理员身份验证，请先点击上方「Google 管理员登录」。');
      return;
    }

    setPushing(true);
    setErrorMsg('');
    setFeedbackMsg('');
    try {
      const idToken = await auth.currentUser.getIdToken();
      const resp = await fetch('/api/wechat/push-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          article: editorArticle,
          coverAssetPath,
          coverImageUrl: coverImageUrl.trim() || undefined,
          needOpenComment: false,
        }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        mediaId?: string;
        thumbMediaId?: string;
        message?: string;
        error?: string;
      };
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || '推送至微信草稿箱失败');
      }

      upsertActiveDraft(editorArticle, {
        status: 'pushed_to_wechat',
        wechatMediaId: data.mediaId,
        thumbMediaId: data.thumbMediaId,
      });
      setFeedbackMsg(
        data.message ||
          `已自动推送到你的微信公众号草稿箱（media_id: ${data.mediaId}）！`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '推送草稿箱失败');
    } finally {
      setPushing(false);
    }
  };

  const handleDeleteDraft = (draftId: string) => {
    const next = drafts.filter((d) => d.id !== draftId);
    persistDrafts(next);
    if (activeDraftId === draftId) {
      setActiveDraftId(null);
      setEditorArticle(null);
    }
  };

  const handleLoadDraftIntoPreview = (draft: WeChatDraftRecord) => {
    setActiveDraftId(draft.id);
    setChannel(draft.channel);
    setSubMenu(draft.subMenu);
    setCoverAssetPath(draft.coverAssetPath);
    setEditorArticle(draft.article);
    setTopic(draft.article.title);
    setActiveTab('single');
  };

  const currentChannelCfg = getNavConfig(channel);
  const currentDraft = activeDraftId ? drafts.find((d) => d.id === activeDraftId) : null;

  // Private Admin Login Gate: never expose internal WeChat tools to unauthenticated visitors
  if (!isAdmin) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="private-admin-gate-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/60 backdrop-blur-[1px]"
      >
        <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary text-light-on-primary">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  lock
                </span>
              </span>
              <div className="flex flex-col">
                <h2
                  id="private-admin-gate-title"
                  className="font-headline text-headline-sm text-light-on-surface"
                >
                  站长私密后台
                </h2>
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  仅限管理员访问 · 前台已完全隐藏
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭站长登录窗口"
              className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-surface-container text-light-on-surface-variant"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
            此入口用于站长查看公众号自动推草稿状态、回拉正式链接与维护内容池。请使用管理员 Google 账号完成身份验证。
          </p>

          {authError && (
            <AuthErrorBanner guidance={authError} onDismiss={() => setAuthError(null)} />
          )}

          {user && !isAdmin && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container font-body text-body-sm"
            >
              当前登录账号（{user.email || '未知'}）不是站长管理员账号，无权进入后台。
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md"
            >
              返回网站
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={handleSignIn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                login
              </span>
              <span>{authLoading ? '验证中...' : 'Google 管理员登录'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wechat-studio-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-light-scrim/55"
    >
      <div className="w-full max-w-4xl h-full bg-light-surface-container-lowest border-l border-light-outline-variant shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary text-light-on-primary shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                auto_mode
              </span>
            </span>
            <div className="min-w-0">
              <h2
                id="wechat-studio-title"
                className="font-headline text-headline-sm text-light-on-surface truncate"
              >
                站长私密后台 · 公众号全自动推送与回拉
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                前台完全不可见 · 服务端已自动推送草稿箱，发表后在此一键回拉正式链接
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onOpenPoolManager && (
              <button
                type="button"
                onClick={onOpenPoolManager}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-on-surface"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  rss_feed
                </span>
                <span>链接池管理</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭公众号创作工作台"
              className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-surface-container text-light-on-surface-variant shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>

        {/* Status & Auth Bar */}
        <div className="px-5 py-2.5 border-b border-light-outline-variant bg-light-surface-container-lowest flex flex-wrap items-center justify-between gap-2 text-body-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border font-mono text-mono-sm ${
                serverStatus?.wechatConfigured
                  ? 'border-light-secondary/40 bg-light-secondary-container/40 text-light-on-secondary-container'
                  : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  serverStatus?.wechatConfigured ? 'bg-light-secondary' : 'bg-amber-500'
                }`}
              />
              {serverStatus?.wechatConfigured
                ? '公众号 API 已就绪'
                : serverStatus
                ? `待补充 Secrets：${!serverStatus.hasAppId ? 'WECHAT_APP_ID' : ''}${
                    !serverStatus.hasAppId && !serverStatus.hasAppSecret ? '、' : ''
                  }${!serverStatus.hasAppSecret ? 'WECHAT_APP_SECRET' : ''}`
                : '公众号 API 检测中...'}
            </span>

            {serverStatus?.usingCustomProxy && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-secondary/40 bg-light-secondary-container/30 font-mono text-mono-sm text-light-on-secondary-container">
                代理: {serverStatus.wechatApiBase}
              </span>
            )}

            {serverStatus?.wechatConfigured && (
              <button
                type="button"
                disabled={verifyingProxy}
                onClick={handleVerifyProxy}
                className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-secondary font-label text-label-sm text-light-on-surface disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  network_check
                </span>
                <span>{verifyingProxy ? '测试中...' : '测代理连通'}</span>
              </button>
            )}

            <button
              type="button"
              aria-expanded={setupGuideOpen}
              onClick={() => setSetupGuideOpen((v) => !v)}
              className="font-label text-label-sm text-light-primary hover:underline"
            >
              {setupGuideOpen ? '收起配置' : '配置说明'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {isAdmin ? (
              <span className="font-mono text-mono-sm text-light-secondary">
                站长已验证 ({user?.email})
              </span>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={handleSignIn}
                className="inline-flex items-center gap-1 px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  login
                </span>
                <span>{authLoading ? '登录中...' : 'Google 管理员登录'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Pinned Persistent Auth Error Banner (NEVER flashes away on tab switch or scrolls off-screen) */}
        {authError && (
          <div className="px-5 py-2.5 border-b border-light-outline-variant bg-light-surface-container-lowest">
            <AuthErrorBanner guidance={authError} onDismiss={() => setAuthError(null)} />
          </div>
        )}

        {/* Collapsible Personal WeChat Setup Checklist */}
        {setupGuideOpen && (
          <div className="px-5 py-3 border-b border-light-outline-variant bg-light-surface-container-low flex flex-col gap-2 text-body-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-title text-title-sm text-light-on-surface">
                个人订阅号全自动推草稿箱配置清单（0 元免认证）：
              </span>
              {serverStatus?.outboundIp && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(serverStatus.outboundIp || '').catch(() => {});
                    setIpCopied(true);
                    setTimeout(() => setIpCopied(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-light-outline-variant bg-light-surface-container-lowest font-mono text-mono-sm text-light-on-surface"
                >
                  <span>容器出口 IP: {serverStatus.outboundIp}</span>
                  <span className="text-light-primary">{ipCopied ? '已复制' : '复制'}</span>
                </button>
              )}
            </div>
            <ol className="list-decimal list-inside flex flex-col gap-1 text-light-on-surface-variant">
              <li>
                服务端 Secrets 配置 <code className="font-mono">WECHAT_APP_ID</code>、
                <code className="font-mono">WECHAT_APP_SECRET</code> 与固定 IP 代理{' '}
                <code className="font-mono">WECHAT_API_BASE_URL</code>（当前已就绪）。
              </li>
              <li>
                在第①步使用「多图文合集打包（每组最多 8 篇）」，全站 {catalog.length} 篇文章只需生成{' '}
                {Math.ceil(catalog.length / 8)} 组草稿，在微信公众平台点 {Math.ceil(catalog.length / 8)}{' '}
                次发表即可全部上线。
              </li>
              <li>
                发表后回到第③步，点击「一键自动拉取已发布文章」或把多条链接一次性粘贴导入，自动匹配归属频道。
              </li>
            </ol>
          </div>
        )}

        {/* 3-Tab Workflow Navigation */}
        <div
          role="tablist"
          aria-label="公众号全自动发文工作流"
          className="px-5 pt-2.5 border-b border-light-outline-variant bg-light-surface-container-lowest flex items-center gap-2 overflow-x-auto"
        >
          {(
            [
              {
                id: 'batch',
                step: '01',
                label: '一键批量自动推送',
                badge: `${catalog.length} 篇`,
              },
              {
                id: 'single',
                step: '02',
                label: '单篇精修与预览',
                badge: editorArticle ? '已载入' : undefined,
              },
              {
                id: 'sync',
                step: '03',
                label: '自动回拉与批量引入',
                badge: drafts.length > 0 ? String(drafts.length) : undefined,
              },
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setActiveTab(t.id);
                  setErrorMsg('');
                  setFeedbackMsg('');
                }}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 border-b-2 font-label text-label-lg whitespace-nowrap transition-colors ${
                  active
                    ? 'border-light-primary text-light-primary'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span className="font-mono text-mono-sm opacity-75">{t.step}</span>
                <span>{t.label}</span>
                {t.badge && (
                  <span className="px-1.5 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-mono text-[11px]">
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
          {errorMsg && (
            <div
              role="alert"
              className="px-4 py-3 rounded border border-light-error/30 bg-light-error-container text-light-on-error-container font-body text-body-sm"
            >
              {errorMsg}
            </div>
          )}
          {feedbackMsg && (
            <div className="px-4 py-3 rounded border border-light-secondary/35 bg-light-secondary-container/50 text-light-on-secondary-container font-body text-body-sm">
              {feedbackMsg}
            </div>
          )}

          {/* TAB 1: ONE-CLICK AUTOMATIC BATCH PUBLISHING */}
          {activeTab === 'batch' && (
            <WeChatBatchTab
              catalog={catalog}
              drafts={drafts}
              isAdmin={isAdmin}
              geminiConfigured={Boolean(serverStatus?.geminiConfigured)}
              wechatConfigured={Boolean(serverStatus?.wechatConfigured)}
              accountName={accountName}
              onAccountNameChange={handleAccountNameChange}
              onSavePushedRecords={(newRecords) => persistDrafts([...newRecords, ...drafts])}
              onOpenSingleEdit={handleOpenSingleEditFromCatalog}
              onGoToSyncTab={() => {
                setActiveTab('sync');
                setErrorMsg('');
                setFeedbackMsg('');
              }}
              onGlobalFeedback={setFeedbackMsg}
              onGlobalError={setErrorMsg}
            />
          )}

          {/* TAB 2: SINGLE ARTICLE REFINE & LIVE MOBILE PREVIEW */}
          {activeTab === 'single' && (
            <div className="flex flex-col gap-5">
              {/* Quick Compose / Load Form */}
              <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="studio-preset-select"
                    className="font-label text-label-md text-light-on-surface"
                  >
                    从本站 {catalog.length} 篇专题中选择单篇精修（或直接在下方输入自定义选题）
                  </label>
                  <select
                    id="studio-preset-select"
                    defaultValue=""
                    onChange={(e) => {
                      const found = catalog.find((c) => c.id === e.target.value);
                      if (found) handleOpenSingleEditFromCatalog(found);
                    }}
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
                  >
                    <option value="">-- 选择一篇本站原创或 Agent 系列文章 --</option>
                    {catalog.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        [{opt.groupName}] {opt.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2 flex flex-col gap-1">
                    <label
                      htmlFor="studio-topic"
                      className="font-label text-label-md text-light-on-surface"
                    >
                      公众号选题 / 拟定标题 *
                    </label>
                    <input
                      id="studio-topic"
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="例如：Gemini 账号开通避开海外电话短信验证的完整实操"
                      className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="studio-account-name"
                      className="font-label text-label-md text-light-on-surface"
                    >
                      公众号署名
                    </label>
                    <input
                      id="studio-account-name"
                      type="text"
                      maxLength={16}
                      value={accountName}
                      onChange={(e) => handleAccountNameChange(e.target.value)}
                      placeholder="吃饭不刷郭同学"
                      className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="studio-channel"
                      className="font-label text-label-sm text-light-on-surface"
                    >
                      归属频道
                    </label>
                    <select
                      id="studio-channel"
                      value={channel}
                      onChange={(e) => handleChannelChange(e.target.value as PageId)}
                      className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
                    >
                      {NAV_TREE.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="studio-submenu"
                      className="font-label text-label-sm text-light-on-surface"
                    >
                      归属二级栏目
                    </label>
                    <select
                      id="studio-submenu"
                      value={subMenu}
                      onChange={(e) => setSubMenu(e.target.value)}
                      className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
                    >
                      {currentChannelCfg.subMenus.map((sm) => (
                        <option key={sm.id} value={sm.id}>
                          {sm.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="studio-tone"
                      className="font-label text-label-sm text-light-on-surface"
                    >
                      写作风格
                    </label>
                    <select
                      id="studio-tone"
                      value={tone}
                      onChange={(e) => setTone(e.target.value)}
                      className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
                    >
                      <option value="硬核实测干货">硬核实测干货</option>
                      <option value="手把手避坑教程">手把手避坑教程</option>
                      <option value="深度横向评测">深度横向评测</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="studio-notes"
                    className="font-label text-label-sm text-light-on-surface"
                  >
                    补充素材 / 其他平台同步过来的笔记要点（可选）
                  </label>
                  <textarea
                    id="studio-notes"
                    rows={3}
                    value={sourceNotes || sourceSummary}
                    onChange={(e) => setSourceNotes(e.target.value)}
                    placeholder="可粘贴零散笔记、命令或踩坑记录，生成时自动排成适合微信手机端阅读的长文..."
                    className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div className="pt-2 border-t border-light-outline-variant flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleTemplateGenerate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-md text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      bolt
                    </span>
                    <span>结构化模板即时生成</span>
                  </button>
                  <button
                    type="button"
                    disabled={generating}
                    onClick={handleAiGenerate}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md disabled:opacity-60"
                  >
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      auto_awesome
                    </span>
                    <span>{generating ? 'AI 撰稿中...' : 'AI 深度生成全文'}</span>
                  </button>
                </div>
              </div>

              {/* Editor Metadata, Cover Picker & Safe Mobile Preview */}
              {editorArticle && (
                <>
                  <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="md:col-span-2 flex flex-col gap-1">
                        <label
                          htmlFor="preview-title"
                          className="font-label text-label-sm text-light-on-surface flex justify-between"
                        >
                          <span>公众号标题（上限 64 字）</span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            {editorArticle.title.length}/64
                          </span>
                        </label>
                        <input
                          id="preview-title"
                          type="text"
                          maxLength={64}
                          value={editorArticle.title}
                          onChange={(e) =>
                            setEditorArticle({ ...editorArticle, title: e.target.value })
                          }
                          className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor="preview-digest"
                          className="font-label text-label-sm text-light-on-surface flex justify-between"
                        >
                          <span>卡片摘要</span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            {editorArticle.digest.length}/120
                          </span>
                        </label>
                        <input
                          id="preview-digest"
                          type="text"
                          maxLength={120}
                          value={editorArticle.digest}
                          onChange={(e) =>
                            setEditorArticle({ ...editorArticle, digest: e.target.value })
                          }
                          className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                      {WECHAT_COVER_CHOICES.map((c) => {
                        const selected = coverAssetPath === c.assetPath && !coverImageUrl.trim();
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setCoverAssetPath(c.assetPath);
                              setCoverImageUrl('');
                            }}
                            className={`flex flex-col gap-1 p-1 rounded border text-left transition-colors ${
                              selected
                                ? 'border-light-primary bg-light-primary/10'
                                : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/60'
                            }`}
                          >
                            <img
                              src={c.assetPath}
                              alt={c.label}
                              className="w-full aspect-video object-cover rounded-sm"
                            />
                            <span className="font-label text-[11px] text-light-on-surface line-clamp-1">
                              {c.label.replace('封面', '')}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="pt-2 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                      <span className="font-body text-body-sm text-light-on-surface-variant">
                        {currentDraft?.wechatMediaId
                          ? `已推微信草稿箱 (media_id: ${currentDraft.wechatMediaId.slice(0, 16)}...)`
                          : '确认排版后可推送单篇草稿，或回到第①步一键全自动批量推送。'}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={handleCopyRichHtml}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-md text-light-on-surface"
                        >
                          <span>{copiedRichHtml ? '已复制富文本' : '复制排版'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={pushing}
                          onClick={handlePushSingleToWeChat}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md disabled:opacity-60"
                        >
                          <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                            cloud_upload
                          </span>
                          <span>{pushing ? '推送中...' : '推送此篇到微信草稿箱'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Safe JSX WeChat Mobile Article Preview */}
                  <div className="rounded-md border border-light-outline-variant bg-white p-5 sm:p-6 max-w-2xl mx-auto w-full shadow-sm flex flex-col gap-3.5">
                    <div className="flex items-center justify-between text-label-sm font-mono text-light-on-surface-variant border-b border-light-outline-variant pb-2">
                      <span>微信公众号手机端阅读预览</span>
                      <span>{currentChannelCfg.label}</span>
                    </div>
                    <h3 className="font-headline text-headline-md text-light-on-surface leading-snug">
                      {editorArticle.title}
                    </h3>
                    <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant">
                      <span className="text-light-primary font-medium">{editorArticle.author}</span>
                      <span>·</span>
                      <span>{accountName || '吃饭不刷郭同学'}</span>
                    </div>
                    <img
                      src={coverImageUrl.trim() || coverAssetPath}
                      alt={editorArticle.title}
                      className="w-full aspect-video object-cover rounded border border-light-outline-variant"
                    />
                    <div className="p-3 rounded bg-light-surface-container-low border-l-4 border-light-primary text-body-sm text-light-on-surface-variant leading-relaxed">
                      {editorArticle.lead}
                    </div>
                    {editorArticle.sections.map((sec, sIdx) => (
                      <section key={sIdx} className="flex flex-col gap-2 pt-1">
                        <h4 className="font-title text-title-md text-light-on-surface pb-1 border-b border-light-outline-variant flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-light-primary text-light-on-primary font-mono text-label-sm">
                            0{sIdx + 1}
                          </span>
                          <span>{sec.heading}</span>
                        </h4>
                        {sec.paragraphs.map((p, pIdx) => (
                          <p
                            key={pIdx}
                            className="font-body text-body-md text-light-on-surface leading-relaxed"
                          >
                            {p}
                          </p>
                        ))}
                        {sec.bullets && sec.bullets.length > 0 && (
                          <ul className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-1">
                            {sec.bullets.map((b, bIdx) => (
                              <li
                                key={bIdx}
                                className="font-body text-body-sm text-light-on-surface flex items-start gap-2"
                              >
                                <span className="text-light-secondary font-bold">▪</span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {sec.code && (
                          <pre className="p-3 rounded bg-dark-surface-container-lowest text-dark-on-surface font-mono text-mono-sm overflow-x-auto whitespace-pre-wrap break-all">
                            <code>{sec.code}</code>
                          </pre>
                        )}
                      </section>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: AUTO-SYNC PUBLISHED ARTICLES & BULK URL IMPORT */}
          {activeTab === 'sync' && (
            <WeChatAutoSyncTab
              catalog={catalog}
              drafts={drafts}
              existingLinks={existingLinks}
              isAdmin={isAdmin}
              accountName={accountName}
              onPersistDrafts={persistDrafts}
              onRefreshLinks={onRefreshLinks}
              onLoadDraftIntoPreview={handleLoadDraftIntoPreview}
              onDeleteDraft={handleDeleteDraft}
              onCloseAndNavigate={(p, sub) => {
                onClose();
                onNavigate(p, sub);
              }}
              onGoToBatchTab={() => {
                setActiveTab('batch');
                setErrorMsg('');
                setFeedbackMsg('');
              }}
              onGlobalFeedback={setFeedbackMsg}
              onGlobalError={setErrorMsg}
            />
          )}
        </div>
      </div>
    </div>
  );
}
