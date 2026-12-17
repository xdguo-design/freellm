import React, { useMemo, useState } from 'react';
import { auth, createWeChatLink, type WeChatLinkEntry } from '../lib/firebase';
import { getNavConfig } from '../data/navConfig';
import type { PageId } from '../data/portalData';
import { validatePublishedWeChatUrl, type WeChatDraftRecord } from '../utils/wechatFormatter';
import {
  matchPublishedWeChatToSite,
  parseBulkWeChatLinksInput,
  type BatchCatalogItem,
  type MatchedPublishedImport,
  type PublishedWeChatArticleItem,
} from '../utils/wechatBatch';

export function WeChatAutoSyncTab({
  catalog,
  drafts,
  existingLinks,
  isAdmin,
  accountName,
  onPersistDrafts,
  onRefreshLinks,
  onLoadDraftIntoPreview,
  onDeleteDraft,
  onCloseAndNavigate,
  onGoToBatchTab,
  onGlobalFeedback,
  onGlobalError,
}: {
  catalog: BatchCatalogItem[];
  drafts: WeChatDraftRecord[];
  existingLinks: WeChatLinkEntry[];
  isAdmin: boolean;
  accountName: string;
  onPersistDrafts: (next: WeChatDraftRecord[]) => void;
  onRefreshLinks: () => Promise<void>;
  onLoadDraftIntoPreview: (draft: WeChatDraftRecord) => void;
  onDeleteDraft: (id: string) => void;
  onCloseAndNavigate: (page: PageId, subMenu?: string) => void;
  onGoToBatchTab: () => void;
  onGlobalFeedback: (msg: string) => void;
  onGlobalError: (msg: string) => void;
}) {
  // Auto-pull from WeChat Official Account (`freepublish/batchget`)
  const [pulling, setPulling] = useState(false);
  const [importingPulled, setImportingPulled] = useState(false);
  const [draftBoxCount, setDraftBoxCount] = useState<number | null>(null);
  const [pullNote, setPullNote] = useState('');
  const [pulledMatches, setPulledMatches] = useState<MatchedPublishedImport[]>([]);

  // Bulk multi-line paste import
  const [bulkText, setBulkText] = useState('');
  const [bulkImporting, setBulkImporting] = useState(false);

  // Per-draft manual bind fallback
  const [bindUrlMap, setBindUrlMap] = useState<Record<string, string>>({});
  const [bindCoverMap, setBindCoverMap] = useState<Record<string, string>>({});
  const [bindingId, setBindingId] = useState<string | null>(null);
  const [bindErrorMap, setBindErrorMap] = useState<Record<string, string>>({});

  const existingUrls = useMemo(() => new Set(existingLinks.map((l) => l.url.trim())), [existingLinks]);

  const parsedBulk = useMemo(
    () => parseBulkWeChatLinksInput(bulkText, catalog, drafts),
    [bulkText, catalog, drafts]
  );

  const handleAutoPullFromWeChat = async () => {
    onGlobalError('');
    onGlobalFeedback('');
    setPullNote('');

    if (!isAdmin || !auth.currentUser) {
      onGlobalError('拉取公众号已发布列表需要先点击右上角「Google 管理员登录」。');
      return;
    }

    setPulling(true);
    try {
      const idToken = await auth.currentUser.getIdToken();
      const resp = await fetch('/api/wechat/sync-published', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({ offset: 0, count: 20 }),
      });
      const data = (await resp.json()) as {
        ok?: boolean;
        permissionLimited?: boolean;
        draftBoxCount?: number | null;
        items?: PublishedWeChatArticleItem[];
        note?: string;
        error?: string;
      };
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || '拉取公众号列表失败');
      }

      if (typeof data.draftBoxCount === 'number') {
        setDraftBoxCount(data.draftBoxCount);
      }
      setPullNote(data.note || '');

      const matched = matchPublishedWeChatToSite(
        data.items || [],
        catalog,
        drafts,
        existingUrls
      );
      setPulledMatches(matched);
    } catch (err) {
      onGlobalError(err instanceof Error ? err.message : '自动拉取失败');
    } finally {
      setPulling(false);
    }
  };

  const handleImportAllPulled = async () => {
    const freshItems = pulledMatches.filter((m) => !m.alreadyInSite);
    if (freshItems.length === 0) {
      onGlobalFeedback('所有拉取到的公众号文章均已同步在本站中，无需重复导入。');
      return;
    }
    if (!isAdmin) {
      onGlobalError('写入本站云端公众号池需要先登录管理员账号。');
      return;
    }

    setImportingPulled(true);
    onGlobalError('');
    let importedCount = 0;
    const updatedDrafts = [...drafts];

    try {
      for (const item of freshItems) {
        const linkId = await createWeChatLink({
          title: item.title,
          summary: item.summary,
          url: item.url,
          coverImage: item.coverImage,
          mediaType: 'article',
          channel: item.channel,
          subMenu: item.subMenu,
          sourceAccount: accountName.trim() || '吃饭不刷郭同学',
          tags: item.tags,
          status: 'published',
          featured: true,
        });
        importedCount++;
        if (item.matchedDraftId) {
          const idx = updatedDrafts.findIndex((d) => d.id === item.matchedDraftId);
          if (idx >= 0) {
            updatedDrafts[idx] = {
              ...updatedDrafts[idx],
              status: 'bound_to_site',
              publishedUrl: item.url,
              publishedCoverUrl: item.coverImage || undefined,
              boundLinkId: linkId,
              updatedAtIso: new Date().toISOString(),
            };
          }
        }
      }
      onPersistDrafts(updatedDrafts);
      await onRefreshLinks();
      setPulledMatches((prev) => prev.map((m) => ({ ...m, alreadyInSite: true })));
      onGlobalFeedback(`已一键自动同步 ${importedCount} 篇公众号已发布文章至本站对应频道！`);
    } catch (err) {
      onGlobalError(err instanceof Error ? err.message : '批量同步导入失败');
    } finally {
      setImportingPulled(false);
    }
  };

  const handleBulkPasteImport = async () => {
    onGlobalError('');
    onGlobalFeedback('');

    if (parsedBulk.entries.length === 0) {
      onGlobalError('未检测到有效的 mp.weixin.qq.com 公众号链接，请确认每行包含完整链接。');
      return;
    }
    if (!isAdmin) {
      onGlobalError('批量导入本站需要管理员身份，请先点击右上角「Google 管理员登录」。');
      return;
    }

    setBulkImporting(true);
    let imported = 0;
    let skipped = 0;
    const updatedDrafts = [...drafts];

    try {
      for (const entry of parsedBulk.entries) {
        if (existingUrls.has(entry.url)) {
          skipped++;
          continue;
        }
        const linkId = await createWeChatLink({
          title: entry.title,
          summary: entry.summary,
          url: entry.url,
          coverImage: '',
          mediaType: 'article',
          channel: entry.channel,
          subMenu: entry.subMenu,
          sourceAccount: accountName.trim() || '吃饭不刷郭同学',
          tags: entry.tags,
          status: 'published',
          featured: true,
        });
        imported++;
        if (entry.matchedDraftId) {
          const idx = updatedDrafts.findIndex((d) => d.id === entry.matchedDraftId);
          if (idx >= 0) {
            updatedDrafts[idx] = {
              ...updatedDrafts[idx],
              status: 'bound_to_site',
              publishedUrl: entry.url,
              boundLinkId: linkId,
              updatedAtIso: new Date().toISOString(),
            };
          }
        }
      }
      onPersistDrafts(updatedDrafts);
      await onRefreshLinks();
      setBulkText('');
      onGlobalFeedback(
        `批量回填完成：成功引入 ${imported} 篇公众号文章到对应频道${
          skipped > 0 ? `（自动跳过 ${skipped} 条重复链接）` : ''
        }！`
      );
    } catch (err) {
      onGlobalError(err instanceof Error ? err.message : '批量导入失败');
    } finally {
      setBulkImporting(false);
    }
  };

  const handleBindSingleDraft = async (draft: WeChatDraftRecord) => {
    const rawUrl = bindUrlMap[draft.id] || '';
    const check = validatePublishedWeChatUrl(rawUrl);
    if (!check.valid || !check.normalizedUrl) {
      setBindErrorMap((prev) => ({
        ...prev,
        [draft.id]: check.error || '请输入有效的微信公众号发布链接',
      }));
      return;
    }
    setBindErrorMap((prev) => ({ ...prev, [draft.id]: '' }));

    if (!isAdmin) {
      setBindErrorMap((prev) => ({
        ...prev,
        [draft.id]: '写入本站云端公众号池需要先使用管理员 Google 账号登录。',
      }));
      return;
    }

    setBindingId(draft.id);
    try {
      const coverUrl = (bindCoverMap[draft.id] || '').trim();
      const linkId = await createWeChatLink({
        title: draft.article.title,
        summary: draft.article.digest || draft.article.lead,
        url: check.normalizedUrl,
        coverImage: coverUrl,
        mediaType: 'article',
        channel: draft.channel,
        subMenu: draft.subMenu,
        sourceAccount: draft.sourceAccount || accountName.trim() || '吃饭不刷郭同学',
        tags: draft.article.tags.slice(0, 6),
        status: 'published',
        featured: true,
      });

      const updated = drafts.map((item) =>
        item.id === draft.id
          ? {
              ...item,
              status: 'bound_to_site' as const,
              publishedUrl: check.normalizedUrl,
              publishedCoverUrl: coverUrl || undefined,
              boundLinkId: linkId,
              updatedAtIso: new Date().toISOString(),
            }
          : item
      );
      onPersistDrafts(updated);
      await onRefreshLinks();
      onGlobalFeedback(
        `已成功引入本站「${getNavConfig(draft.channel).label}」频道！`
      );
    } catch (err) {
      setBindErrorMap((prev) => ({
        ...prev,
        [draft.id]: err instanceof Error ? err.message : '回填绑定失败，请重试',
      }));
    } finally {
      setBindingId(null);
    }
  };

  const freshPulledCount = pulledMatches.filter((m) => !m.alreadyInSite).length;

  return (
    <div className="flex flex-col gap-5">
      {/* Section A: Auto-Pull Published Articles via WeChat API */}
      <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h3 className="font-title text-title-md text-light-on-surface">
              方式一：一键自动从微信公众号拉取已发布文章
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              直接调用微信官方接口读取你刚发表的文章链接、封面与标题，自动匹配归属频道后一次性写入本站。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {draftBoxCount !== null && (
              <span className="px-2.5 py-1 rounded bg-light-surface-container-lowest border border-light-outline-variant font-mono text-mono-sm text-light-on-surface">
                微信草稿箱现有 {draftBoxCount} 组
              </span>
            )}
            <button
              type="button"
              disabled={pulling}
              onClick={handleAutoPullFromWeChat}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                sync
              </span>
              <span>{pulling ? '正在拉取公众号列表...' : '一键自动拉取已发布文章'}</span>
            </button>
          </div>
        </div>

        {pullNote && (
          <div className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
            {pullNote}
          </div>
        )}

        {pulledMatches.length > 0 && (
          <div className="flex flex-col gap-2 pt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-light-on-surface">
                自动识别到 {pulledMatches.length} 篇已发布文章（其中 {freshPulledCount} 篇待引入）
              </span>
              <button
                type="button"
                disabled={importingPulled || freshPulledCount === 0}
                onClick={handleImportAllPulled}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  done_all
                </span>
                <span>
                  {importingPulled
                    ? '批量入库中...'
                    : `一键全部同步引入本站 (${freshPulledCount} 篇)`}
                </span>
              </button>
            </div>
            <div className="flex flex-col gap-1.5 max-h-52 overflow-y-auto">
              {pulledMatches.map((m) => (
                <div
                  key={m.url}
                  className="px-3 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-between gap-2 text-body-sm"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[11px] text-light-primary mr-2">
                      {getNavConfig(m.channel).label}
                    </span>
                    <span className="font-title text-title-sm text-light-on-surface">{m.title}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded font-mono text-[11px] shrink-0 ${
                      m.alreadyInSite
                        ? 'bg-light-surface-container text-light-on-surface-variant'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                    }`}
                  >
                    {m.alreadyInSite ? '已在本站' : '待一键引入'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section B: Bulk Paste Multi-Line WeChat Links */}
      <div className="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <label
            htmlFor="bulk-wechat-urls"
            className="font-title text-title-md text-light-on-surface"
          >
            方式二：批量粘贴多条公众号已发布链接 · 一键自动匹配引入（个人号 100% 通用）
          </label>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            每行粘贴 1 条 <code className="font-mono">https://mp.weixin.qq.com/s/...</code>（可附带标题，如 <code className="font-mono">Gemini避坑 https://mp.weixin.qq.com/s/xxx</code>），系统自动配对草稿标题与频道并一次性全部入库。
          </p>
        </div>

        <textarea
          id="bulk-wechat-urls"
          rows={4}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          placeholder={'https://mp.weixin.qq.com/s/xxxxxx1\nhttps://mp.weixin.qq.com/s/xxxxxx2\n或：Gemini 账号避坑实战 https://mp.weixin.qq.com/s/xxxxxx3'}
          className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            已解析有效链接：{parsedBulk.entries.length} 条
            {parsedBulk.invalidLines.length > 0 && (
              <span className="text-light-error ml-2">
                （{parsedBulk.invalidLines.length} 行非公众号链接已忽略）
              </span>
            )}
          </span>
          <button
            type="button"
            disabled={bulkImporting || parsedBulk.entries.length === 0}
            onClick={handleBulkPasteImport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              playlist_add_check
            </span>
            <span>
              {bulkImporting
                ? '正在批量导入...'
                : `一键批量引入 (${parsedBulk.entries.length} 条)`}
            </span>
          </button>
        </div>
      </div>

      {/* Section C: Local Pushed Draft History */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
          <h3 className="font-title text-title-md text-light-on-surface">
            已生成 / 已推微信草稿箱记录 ({drafts.length})
          </h3>
          <button
            type="button"
            onClick={onGoToBatchTab}
            className="font-label text-label-md text-light-primary hover:underline"
          >
            + 回到批量推送队列
          </button>
        </div>

        {drafts.length === 0 ? (
          <div className="p-6 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-3">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              目前还没有推送记录。去第①步可一键把全站 18 篇文章自动批量推送到你的微信草稿箱。
            </span>
            <button
              type="button"
              onClick={onGoToBatchTab}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              前往第①步一键批量推送
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {drafts.map((draft) => {
              const chLabel = getNavConfig(draft.channel).label;
              const bindErr = bindErrorMap[draft.id];
              return (
                <div
                  key={draft.id}
                  className="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      <img
                        src={draft.coverAssetPath}
                        alt={draft.article.title}
                        className="w-20 h-12 object-cover rounded border border-light-outline-variant shrink-0 hidden sm:block"
                      />
                      <div className="flex flex-col gap-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded font-label text-label-sm ${
                              draft.status === 'bound_to_site'
                                ? 'bg-light-secondary text-light-on-secondary'
                                : draft.status === 'pushed_to_wechat'
                                ? 'bg-light-primary text-light-on-primary'
                                : 'bg-light-surface-container text-light-on-surface-variant'
                            }`}
                          >
                            {draft.status === 'bound_to_site'
                              ? '已回填引入本站'
                              : draft.status === 'pushed_to_wechat'
                              ? '已推微信草稿箱 · 待发表'
                              : '已生成草稿'}
                          </span>
                          <span className="font-mono text-mono-sm text-light-primary">
                            {chLabel} / {draft.subMenu}
                          </span>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant">
                            {draft.updatedAtIso.slice(0, 10)}
                          </span>
                        </div>
                        <h4 className="font-title text-title-sm text-light-on-surface">
                          {draft.article.title}
                        </h4>
                        {draft.wechatMediaId && (
                          <span className="font-mono text-[11px] text-light-on-surface-variant">
                            微信草稿 media_id: {draft.wechatMediaId}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onLoadDraftIntoPreview(draft)}
                        aria-label={`重新预览和推送 ${draft.article.title}`}
                        className="px-2.5 py-1 rounded border border-light-outline-variant hover:border-light-primary font-label text-label-md text-light-on-surface"
                      >
                        预览 / 重推
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteDraft(draft.id)}
                        aria-label={`删除草稿 ${draft.article.title}`}
                        className="px-2.5 py-1 rounded border border-light-error/30 text-light-error hover:bg-light-error-container/40 font-label text-label-md"
                      >
                        删除
                      </button>
                    </div>
                  </div>

                  {draft.status === 'bound_to_site' && draft.publishedUrl ? (
                    <div className="p-3 rounded bg-light-secondary-container/40 border border-light-secondary/30 flex flex-wrap items-center justify-between gap-2">
                      <a
                        href={draft.publishedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-mono-sm text-light-secondary hover:underline truncate max-w-md"
                      >
                        已绑定公众号原文：{draft.publishedUrl} ↗
                      </a>
                      <button
                        type="button"
                        onClick={() => onCloseAndNavigate(draft.channel, draft.subMenu)}
                        className="px-3 py-1 rounded bg-light-secondary text-light-on-secondary font-label text-label-md"
                      >
                        前往「{chLabel}」查看展示效果
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant flex flex-col gap-2">
                      <div className="grid grid-cols-1 md:grid-cols-5 gap-2">
                        <div className="md:col-span-3 flex flex-col gap-1">
                          <label
                            htmlFor={`bind-url-${draft.id}`}
                            className="font-label text-label-sm text-light-on-surface"
                          >
                            单篇回填链接（也可直接用上方批量粘贴框一次性导入）
                          </label>
                          <input
                            id={`bind-url-${draft.id}`}
                            type="url"
                            value={bindUrlMap[draft.id] || ''}
                            onChange={(e) =>
                              setBindUrlMap((prev) => ({
                                ...prev,
                                [draft.id]: e.target.value,
                              }))
                            }
                            placeholder="https://mp.weixin.qq.com/s/..."
                            className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm font-mono text-light-on-surface"
                          />
                        </div>
                        <div className="md:col-span-2 flex flex-col gap-1">
                          <label
                            htmlFor={`bind-cover-${draft.id}`}
                            className="font-label text-label-sm text-light-on-surface-variant"
                          >
                            公众号封面图链接（可选）
                          </label>
                          <input
                            id={`bind-cover-${draft.id}`}
                            type="url"
                            value={bindCoverMap[draft.id] || ''}
                            onChange={(e) =>
                              setBindCoverMap((prev) => ({
                                ...prev,
                                [draft.id]: e.target.value,
                              }))
                            }
                            placeholder="https://mmbiz.qpic.cn/..."
                            className="px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant text-body-sm font-mono text-light-on-surface"
                          />
                        </div>
                      </div>
                      {bindErr && (
                        <span className="font-body text-body-sm text-light-error">{bindErr}</span>
                      )}
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          disabled={bindingId === draft.id}
                          onClick={() => handleBindSingleDraft(draft)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md disabled:opacity-60"
                        >
                          <span>{bindingId === draft.id ? '引入中...' : '回填并引入本站'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
