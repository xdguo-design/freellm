import React, { useMemo, useRef, useState } from 'react';
import { auth } from '../lib/firebase';
import { getNavConfig } from '../data/navConfig';
import type { PageId } from '../data/portalData';
import type { WeChatDraftRecord, WeChatStructuredArticle } from '../utils/wechatFormatter';
import {
  buildArticleFromCatalogItem,
  chunkArticlesForMultiDraftBundles,
  type BatchCatalogItem,
} from '../utils/wechatBatch';

type BatchPushMode = 'bundle' | 'individual';
type BatchEngineMode = 'template' | 'ai';

export interface BatchItemRunState {
  status: 'idle' | 'generating' | 'pushing' | 'done' | 'error';
  message?: string;
}

export function WeChatBatchTab({
  catalog,
  drafts,
  isAdmin,
  geminiConfigured,
  wechatConfigured,
  accountName,
  onAccountNameChange,
  onSavePushedRecords,
  onOpenSingleEdit,
  onGoToSyncTab,
  onGlobalFeedback,
  onGlobalError,
}: {
  catalog: BatchCatalogItem[];
  drafts: WeChatDraftRecord[];
  isAdmin: boolean;
  geminiConfigured: boolean;
  wechatConfigured: boolean;
  accountName: string;
  onAccountNameChange: (name: string) => void;
  onSavePushedRecords: (records: WeChatDraftRecord[]) => void;
  onOpenSingleEdit: (item: BatchCatalogItem) => void;
  onGoToSyncTab: () => void;
  onGlobalFeedback: (msg: string) => void;
  onGlobalError: (msg: string) => void;
}) {
  const [channelFilter, setChannelFilter] = useState<'all' | PageId>('all');
  const [pushMode, setPushMode] = useState<BatchPushMode>('bundle');
  const [engineMode, setEngineMode] = useState<BatchEngineMode>('template');
  const [skipAlreadyPushed, setSkipAlreadyPushed] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(catalog.map((c) => c.id))
  );

  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number; label: string }>({
    current: 0,
    total: 0,
    label: '',
  });
  const [itemStates, setItemStates] = useState<Record<string, BatchItemRunState>>({});
  const cancelRef = useRef(false);

  // Map catalog title -> latest persisted draft record status
  const pushedStatusByTitle = useMemo(() => {
    const map = new Map<string, WeChatDraftRecord>();
    for (const d of drafts) {
      if (d.status === 'pushed_to_wechat' || d.status === 'bound_to_site') {
        const key = d.article.title.trim();
        if (!map.has(key)) map.set(key, d);
      }
    }
    return map;
  }, [drafts]);

  const filteredCatalog = useMemo(() => {
    if (channelFilter === 'all') return catalog;
    return catalog.filter((c) => c.channel === channelFilter);
  }, [catalog, channelFilter]);

  const effectiveQueue = useMemo(() => {
    return catalog.filter((item) => {
      if (!selectedIds.has(item.id)) return false;
      if (skipAlreadyPushed) {
        const existing = pushedStatusByTitle.get(item.title.trim());
        if (existing) return false;
      }
      return true;
    });
  }, [catalog, selectedIds, skipAlreadyPushed, pushedStatusByTitle]);

  const plannedBundles = useMemo(
    () => chunkArticlesForMultiDraftBundles(effectiveQueue, 8),
    [effectiveQueue]
  );

  const pushedCount = useMemo(
    () => catalog.filter((c) => pushedStatusByTitle.has(c.title.trim())).length,
    [catalog, pushedStatusByTitle]
  );

  const toggleItem = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllPending = () => {
    const next = new Set<string>();
    for (const item of filteredCatalog) {
      if (!pushedStatusByTitle.has(item.title.trim())) {
        next.add(item.id);
      }
    }
    setSelectedIds(next);
  };

  const selectAllVisible = () => {
    setSelectedIds(new Set(filteredCatalog.map((c) => c.id)));
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const generateArticleForItem = async (
    item: BatchCatalogItem,
    idToken: string
  ): Promise<WeChatStructuredArticle> => {
    const author = accountName.trim() || '吃饭不刷郭同学';
    if (engineMode === 'ai' && geminiConfigured) {
      try {
        const resp = await fetch('/api/wechat/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            topic: item.title,
            channel: item.channel,
            author,
            sourceSummary: item.summary,
            sourcePoints: item.points,
            cmd: item.cmd || '',
            tone: '硬核实测干货',
          }),
        });
        const data = (await resp.json()) as { article?: WeChatStructuredArticle };
        if (resp.ok && data.article) {
          return data.article;
        }
      } catch {
        // Auto-fallback to deterministic structured template so batch never stalls
      }
    }
    return buildArticleFromCatalogItem(item, author);
  };

  const handleRunAutoBatch = async () => {
    onGlobalError('');
    onGlobalFeedback('');

    if (effectiveQueue.length === 0) {
      onGlobalError('当前没有待推送的文章（请勾选至少 1 篇未推送文章，或取消「跳过已推送」）。');
      return;
    }
    if (!isAdmin || !auth.currentUser) {
      onGlobalError(
        '批量自动推送到微信公众号草稿箱需要先点击右上角「Google 管理员登录」完成站长验证。'
      );
      return;
    }
    if (!wechatConfigured) {
      onGlobalError('服务端尚未检测到 WECHAT_APP_ID / WECHAT_APP_SECRET，请先在 Settings → Secrets 配置。');
      return;
    }

    cancelRef.current = false;
    setRunning(true);
    setItemStates({});

    let successArticles = 0;
    let successDraftGroups = 0;
    let failedCount = 0;

    try {
      const idToken = await auth.currentUser.getIdToken();
      const author = accountName.trim() || '吃饭不刷郭同学';

      if (pushMode === 'bundle') {
        const bundles = chunkArticlesForMultiDraftBundles(effectiveQueue, 8);
        setProgress({ current: 0, total: bundles.length, label: '准备自动打包多图文草稿...' });

        for (let bIdx = 0; bIdx < bundles.length; bIdx++) {
          if (cancelRef.current) break;
          const bundle = bundles[bIdx];
          setProgress({
            current: bIdx + 1,
            total: bundles.length,
            label: `正在生成并推送 ${bundle.label}`,
          });

          // Mark items in this bundle as generating/pushing
          setItemStates((prev) => {
            const next = { ...prev };
            bundle.items.forEach((it) => {
              next[it.id] = { status: engineMode === 'ai' ? 'generating' : 'pushing' };
            });
            return next;
          });

          const preparedItems: Array<{
            catalogItem: BatchCatalogItem;
            article: WeChatStructuredArticle;
          }> = [];

          for (const it of bundle.items) {
            if (cancelRef.current) break;
            const art = await generateArticleForItem(it, idToken);
            preparedItems.push({ catalogItem: it, article: art });
          }
          if (cancelRef.current) break;

          setItemStates((prev) => {
            const next = { ...prev };
            bundle.items.forEach((it) => {
              next[it.id] = { status: 'pushing' };
            });
            return next;
          });

          try {
            const resp = await fetch('/api/wechat/push-bundle', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
              },
              body: JSON.stringify({
                items: preparedItems.map((p) => ({
                  article: p.article,
                  coverAssetPath: p.catalogItem.coverAssetPath,
                })),
                needOpenComment: false,
              }),
            });
            const data = (await resp.json()) as {
              ok?: boolean;
              mediaId?: string;
              thumbMediaIds?: string[];
              error?: string;
            };

            if (!resp.ok || !data.ok || !data.mediaId) {
              throw new Error(data.error || '多图文草稿推送失败');
            }

            const nowIso = new Date().toISOString();
            const createdRecords: WeChatDraftRecord[] = preparedItems.map((p, idx) => ({
              id: `wx-batch-${Date.now()}-${bIdx}-${idx}`,
              channel: p.catalogItem.channel,
              subMenu: p.catalogItem.subMenu,
              coverAssetPath: p.catalogItem.coverAssetPath,
              article: p.article,
              status: 'pushed_to_wechat',
              wechatMediaId: data.mediaId,
              thumbMediaId: data.thumbMediaIds?.[idx],
              sourceAccount: author,
              createdAtIso: nowIso,
              updatedAtIso: nowIso,
            }));
            onSavePushedRecords(createdRecords);

            successArticles += preparedItems.length;
            successDraftGroups += 1;

            setItemStates((prev) => {
              const next = { ...prev };
              bundle.items.forEach((it) => {
                next[it.id] = { status: 'done', message: `合集 #${bundle.bundleIndex}` };
              });
              return next;
            });
          } catch (err) {
            const msg = err instanceof Error ? err.message : '推送失败';
            failedCount += bundle.items.length;
            setItemStates((prev) => {
              const next = { ...prev };
              bundle.items.forEach((it) => {
                next[it.id] = { status: 'error', message: msg };
              });
              return next;
            });
            onGlobalError(`第 ${bundle.bundleIndex} 组合集推送中断：${msg}`);
            break;
          }
        }
      } else {
        // Individual queue mode
        setProgress({
          current: 0,
          total: effectiveQueue.length,
          label: '准备逐篇自动推送队列...',
        });

        for (let i = 0; i < effectiveQueue.length; i++) {
          if (cancelRef.current) break;
          const item = effectiveQueue[i];
          setProgress({
            current: i + 1,
            total: effectiveQueue.length,
            label: `正在自动推送 (${i + 1}/${effectiveQueue.length})：${item.title.slice(0, 26)}`,
          });

          setItemStates((prev) => ({
            ...prev,
            [item.id]: { status: engineMode === 'ai' ? 'generating' : 'pushing' },
          }));

          try {
            const article = await generateArticleForItem(item, idToken);
            setItemStates((prev) => ({ ...prev, [item.id]: { status: 'pushing' } }));

            const resp = await fetch('/api/wechat/push-draft', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${idToken}`,
              },
              body: JSON.stringify({
                article,
                coverAssetPath: item.coverAssetPath,
                needOpenComment: false,
              }),
            });
            const data = (await resp.json()) as {
              ok?: boolean;
              mediaId?: string;
              thumbMediaId?: string;
              error?: string;
            };
            if (!resp.ok || !data.ok || !data.mediaId) {
              throw new Error(data.error || '草稿推送失败');
            }

            const nowIso = new Date().toISOString();
            onSavePushedRecords([
              {
                id: `wx-batch-${Date.now()}-${i}`,
                channel: item.channel,
                subMenu: item.subMenu,
                coverAssetPath: item.coverAssetPath,
                article,
                status: 'pushed_to_wechat',
                wechatMediaId: data.mediaId,
                thumbMediaId: data.thumbMediaId,
                sourceAccount: author,
                createdAtIso: nowIso,
                updatedAtIso: nowIso,
              },
            ]);

            successArticles += 1;
            successDraftGroups += 1;
            setItemStates((prev) => ({
              ...prev,
              [item.id]: { status: 'done', message: '已入草稿箱' },
            }));
          } catch (err) {
            const msg = err instanceof Error ? err.message : '推送失败';
            failedCount += 1;
            setItemStates((prev) => ({
              ...prev,
              [item.id]: { status: 'error', message: msg },
            }));
            // Stop immediately on auth / whitelist / quota errors so we don't spam WeChat
            if (/白名单|AppSecret|AppID|上限|40164|40001|45009|48001/.test(msg)) {
              onGlobalError(`队列已自动暂停：${msg}`);
              break;
            }
          }
        }
      }

      if (successArticles > 0) {
        const cancelNote = cancelRef.current ? '（已按指令提前停止队列）' : '';
        onGlobalFeedback(
          `全自动批量推送完成${cancelNote}：共将 ${successArticles} 篇文章自动写入微信草稿箱（生成 ${successDraftGroups} 组草稿${
            failedCount > 0 ? `，${failedCount} 篇失败` : ''
          }）。前往 mp.weixin.qq.com 发表后，可到第③步一键回拉或批量引入本站！`
        );
      }
    } finally {
      setRunning(false);
    }
  };

  const handleStopBatch = () => {
    cancelRef.current = true;
    setProgress((p) => ({ ...p, label: '正在安全停止队列（当前请求完成后暂停）...' }));
  };

  const progressPct =
    progress.total > 0 ? Math.min(100, Math.round((progress.current / progress.total) * 100)) : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Automation Control Panel */}
      <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="font-title text-title-md text-light-on-surface">
              全站 {catalog.length} 篇原创与系列文章 · 一键全自动批量推送微信草稿箱
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              无需逐篇手动点击！系统自动排好图文、复用已上传封面，并支持将最多 8 篇打包为 1 组多图文草稿（微信后台点 1 次发表整组）。
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-mono-sm">
            <span className="px-2.5 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface">
              已推 {pushedCount} / {catalog.length}
            </span>
            <button
              type="button"
              onClick={onGoToSyncTab}
              className="px-2.5 py-1 rounded border border-light-primary/40 text-light-primary hover:bg-light-primary/5 font-label text-label-md"
            >
              去第③步自动回拉已发链接 →
            </button>
          </div>
        </div>

        {/* Mode & Engine Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">推送打包模式</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={running}
                onClick={() => setPushMode('bundle')}
                className={`px-2.5 py-2 rounded border text-left font-label text-label-sm transition-colors ${
                  pushMode === 'bundle'
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                }`}
              >
                <span className="block font-semibold">多图文合集 (推荐)</span>
                <span className="block text-[11px] opacity-85">每组 8 篇 · 少点发表</span>
              </button>
              <button
                type="button"
                disabled={running}
                onClick={() => setPushMode('individual')}
                className={`px-2.5 py-2 rounded border text-left font-label text-label-sm transition-colors ${
                  pushMode === 'individual'
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                }`}
              >
                <span className="block font-semibold">逐篇独立草稿</span>
                <span className="block text-[11px] opacity-85">1 篇 1 草稿 · 自动队列</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface">内容排版引擎</span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                disabled={running}
                onClick={() => setEngineMode('template')}
                className={`px-2.5 py-2 rounded border text-left font-label text-label-sm transition-colors ${
                  engineMode === 'template'
                    ? 'border-light-secondary bg-light-secondary text-light-on-secondary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary'
                }`}
              >
                <span className="block font-semibold">极速结构化模板</span>
                <span className="block text-[11px] opacity-85">100% 稳定 · 秒推</span>
              </button>
              <button
                type="button"
                disabled={running}
                onClick={() => setEngineMode('ai')}
                className={`px-2.5 py-2 rounded border text-left font-label text-label-sm transition-colors ${
                  engineMode === 'ai'
                    ? 'border-light-secondary bg-light-secondary text-light-on-secondary'
                    : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary'
                }`}
              >
                <span className="block font-semibold">AI 扩写 + 兜底</span>
                <span className="block text-[11px] opacity-85">
                  {geminiConfigured ? 'Gemini 已就绪' : '未配 Key 时自动降级'}
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="batch-account-name"
              className="font-label text-label-sm text-light-on-surface"
            >
              公众号署名 & 去重策略
            </label>
            <input
              id="batch-account-name"
              type="text"
              maxLength={16}
              disabled={running}
              value={accountName}
              onChange={(e) => onAccountNameChange(e.target.value)}
              placeholder="吃饭不刷郭同学"
              className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm text-light-on-surface"
            />
            <label className="inline-flex items-center gap-1.5 text-label-sm text-light-on-surface-variant cursor-pointer">
              <input
                type="checkbox"
                disabled={running}
                checked={skipAlreadyPushed}
                onChange={(e) => setSkipAlreadyPushed(e.target.checked)}
                className="rounded border-light-outline-variant text-light-primary"
              />
              <span>自动跳过已推送草稿箱的文章（防重复）</span>
            </label>
          </div>
        </div>

        {/* Primary Action Strip + Live Progress Bar */}
        <div className="pt-3 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-title text-title-sm text-light-on-surface">
              本次队列待推：<strong>{effectiveQueue.length} 篇</strong>
              {pushMode === 'bundle' && effectiveQueue.length > 0 && (
                <span className="font-mono text-mono-sm text-light-secondary ml-2">
                  → 自动打包为 {plannedBundles.length} 组多图文草稿
                </span>
              )}
            </span>
            <span className="font-body text-label-md text-light-on-surface-variant">
              封面图会在服务端自动缓存复用，不会重复占用微信永久素材库配额。
            </span>
          </div>

          <div className="flex items-center gap-2">
            {running ? (
              <button
                type="button"
                onClick={handleStopBatch}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-error text-white font-label text-label-md hover:opacity-90"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  stop_circle
                </span>
                <span>停止批量队列</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRunAutoBatch}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-lg"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  rocket_launch
                </span>
                <span>
                  {pushMode === 'bundle'
                    ? `一键打包自动推送 (${effectiveQueue.length} 篇 → ${plannedBundles.length} 组)`
                    : `一键逐篇自动推送 (${effectiveQueue.length} 篇)`}
                </span>
              </button>
            )}
          </div>
        </div>

        {running && (
          <div className="flex flex-col gap-1.5 pt-1">
            <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface">
              <span className="truncate">{progress.label}</span>
              <span className="shrink-0">
                {progress.current} / {progress.total} ({progressPct}%)
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
              <div
                className="h-full bg-light-secondary transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Filter & Bulk Select Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `全部 (${catalog.length})` },
              {
                id: 'agents',
                label: `Agent 系列 (${catalog.filter((c) => c.channel === 'agents').length})`,
              },
              { id: 'models', label: '模型评测' },
              { id: 'skills', label: 'Skill 动效' },
              { id: 'ontology', label: '本体与 RAG' },
              { id: 'vps', label: 'VPS 网关' },
            ] as const
          ).map((tab) => {
            const active = channelFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setChannelFilter(tab.id)}
                className={`px-2.5 py-1 rounded font-label text-label-sm transition-colors ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant hover:text-light-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 font-label text-label-sm">
          <button
            type="button"
            disabled={running}
            onClick={selectAllPending}
            className="text-light-primary hover:underline"
          >
            仅选未推送
          </button>
          <span className="text-light-outline-variant">|</span>
          <button
            type="button"
            disabled={running}
            onClick={selectAllVisible}
            className="text-light-on-surface-variant hover:text-light-primary"
          >
            全选当前
          </button>
          <span className="text-light-outline-variant">|</span>
          <button
            type="button"
            disabled={running}
            onClick={clearSelection}
            className="text-light-on-surface-variant hover:text-light-error"
          >
            全不选
          </button>
        </div>
      </div>

      {/* Article Queue Checklist */}
      <div className="flex flex-col gap-2">
        {filteredCatalog.map((item) => {
          const checked = selectedIds.has(item.id);
          const persisted = pushedStatusByTitle.get(item.title.trim());
          const runState = itemStates[item.id];
          const chLabel = getNavConfig(item.channel).label;

          return (
            <div
              key={item.id}
              className={`p-3 rounded-md border flex items-center justify-between gap-3 transition-colors ${
                checked
                  ? 'bg-light-surface-container-lowest border-light-primary/35'
                  : 'bg-light-surface-container-low/60 border-light-outline-variant opacity-80'
              }`}
            >
              <label className="flex items-start gap-2.5 min-w-0 flex-1 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={running}
                  checked={checked}
                  onChange={() => toggleItem(item.id)}
                  aria-label={`选择文章：${item.title}`}
                  className="mt-1 rounded border-light-outline-variant text-light-primary shrink-0"
                />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded bg-light-surface-container font-mono text-[11px] text-light-primary">
                      {item.groupName}
                    </span>
                    <span className="font-mono text-[11px] text-light-on-surface-variant">
                      {chLabel}
                    </span>
                    {runState?.status === 'generating' && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-mono text-[11px]">
                        AI 撰稿中...
                      </span>
                    )}
                    {runState?.status === 'pushing' && (
                      <span className="px-1.5 py-0.5 rounded bg-light-primary/15 text-light-primary font-mono text-[11px]">
                        推送草稿箱中...
                      </span>
                    )}
                    {runState?.status === 'done' && (
                      <span className="px-1.5 py-0.5 rounded bg-light-secondary text-light-on-secondary font-mono text-[11px]">
                        本次已推 ({runState.message})
                      </span>
                    )}
                    {runState?.status === 'error' && (
                      <span className="px-1.5 py-0.5 rounded bg-light-error-container text-light-on-error-container font-mono text-[11px]">
                        失败：{runState.message?.slice(0, 30)}
                      </span>
                    )}
                    {!runState && persisted?.status === 'bound_to_site' && (
                      <span className="px-1.5 py-0.5 rounded bg-light-secondary text-light-on-secondary font-mono text-[11px]">
                        已上线引入
                      </span>
                    )}
                    {!runState && persisted?.status === 'pushed_to_wechat' && (
                      <span className="px-1.5 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-mono text-[11px]">
                        已推草稿箱
                      </span>
                    )}
                  </div>
                  <span className="font-title text-title-sm text-light-on-surface line-clamp-1">
                    {item.title}
                  </span>
                </div>
              </label>

              <button
                type="button"
                disabled={running}
                onClick={() => onOpenSingleEdit(item)}
                aria-label={`单篇精修：${item.title}`}
                className="px-2.5 py-1 rounded border border-light-outline-variant hover:border-light-primary font-label text-label-sm text-light-on-surface-variant hover:text-light-primary shrink-0"
              >
                单篇精修
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
