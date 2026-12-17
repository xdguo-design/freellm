import React, { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  createWeChatLink,
  deleteWeChatLink,
  isUserAdmin,
  resolveProxiedImageUrl,
  signInWithGoogle,
  signOutUser,
  updateWeChatLink,
  type MediaType,
  type WeChatLinkEntry,
  type WeChatLinkInput,
} from '../lib/firebase';
import { getNavConfig, NAV_TREE } from '../data/navConfig';
import freellmData from '../data/freellmSyncedData.json';
import type { PageId } from '../data/portalData';
import { formatFirebaseAuthError, type AuthErrorGuidance } from '../utils/wechatBatch';
import { AuthErrorBanner } from './AuthErrorBanner';

const EMPTY_FORM: WeChatLinkInput = {
  title: '',
  summary: '',
  url: '',
  coverImage: '',
  mediaType: 'article',
  channel: 'home',
  subMenu: 'wechat-pool',
  sourceAccount: '吃饭不刷郭同学',
  tags: ['公众号精选'],
  status: 'published',
  featured: false,
};

export function WeChatPoolModal({
  open,
  onClose,
  user,
  links,
  onRefreshLinks,
  onOpenStudio,
}: {
  open: boolean;
  onClose: () => void;
  user: User | null;
  links: WeChatLinkEntry[];
  onRefreshLinks: () => Promise<void>;
  onOpenStudio?: () => void;
}) {
  const [form, setForm] = useState<WeChatLinkInput>(EMPTY_FORM);
  const [tagsText, setTagsText] = useState('公众号精选');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false);
  const [parseNote, setParseNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<AuthErrorGuidance | null>(null);
  const [syncInfo, setSyncInfo] = useState<string>('');

  const isAdmin = isUserAdmin(user);
  const currentChannelConfig = getNavConfig(form.channel);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleChannelChange = (channel: PageId) => {
    const cfg = getNavConfig(channel);
    setForm((prev) => ({
      ...prev,
      channel,
      subMenu: cfg.subMenus[0]?.id || 'wechat-pool',
    }));
  };

  const handleParseWeChatUrl = async () => {
    const targetUrl = form.url.trim();
    if (!targetUrl) {
      setErrorMsg('请先粘贴微信公众号文章、图片或视频链接');
      return;
    }
    setParsing(true);
    setErrorMsg('');
    setParseNote('');
    try {
      const parsed = new URL(targetUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setErrorMsg('请输入有效的 http/https 链接');
        return;
      }
      const host = parsed.hostname.toLowerCase();

      // 1. Direct WeChat image CDN link (mmbiz.qpic.cn / res.wx.qq.com)
      if (host === 'mmbiz.qpic.cn' || host === 'mmbiz.qlogo.cn' || host === 'res.wx.qq.com') {
        const httpsUrl = targetUrl.replace(/^http:\/\//i, 'https://');
        setForm((prev) => ({
          ...prev,
          url: httpsUrl,
          coverImage: httpsUrl,
          mediaType: 'image',
        }));
        setParseNote('已识别为微信公众号图床原图链接，已自动填入封面预览（纯静态免防盗链加载）。');
        return;
      }

      // 2. Check if this link already matches synced freellm.top daily news
      const matched = freellmData.wechatNews.find(
        (n) => n.url.trim() === targetUrl || (parsed.searchParams.get('sn') && n.url.includes(parsed.searchParams.get('sn') || ''))
      );
      if (matched) {
        setForm((prev) => ({
          ...prev,
          title: matched.title || prev.title,
          summary: matched.summary || prev.summary,
          sourceAccount: matched.account || prev.sourceAccount,
          mediaType: 'article',
        }));
        if (matched.tags && matched.tags.length > 0) {
          setTagsText(matched.tags.join(', '));
        }
        setParseNote(`已从 FreeLLM 日报库自动匹配「${matched.account}」的标题、摘要与标签！`);
        return;
      }

      // 3. Detect WeChat Official Account article / video URL structure
      if (host === 'mp.weixin.qq.com' || host === 'weixin.qq.com') {
        const isVideo =
          parsed.pathname.includes('video') ||
          targetUrl.includes('wxv_') ||
          parsed.searchParams.has('vid');
        setForm((prev) => ({
          ...prev,
          mediaType: isVideo ? 'video' : prev.mediaType,
        }));
        setParseNote(
          isVideo
            ? '已验证为微信公众号视频链接（纯静态站点无需后端）。请补全标题与封面图链接即可发布。'
            : '已验证为有效的微信公众号链接（纯静态站点直接外链直达）。请粘贴文章标题、封面图（mmbiz.qpic.cn 可直显）与摘要后保存。'
        );
        return;
      }

      setForm((prev) => ({ ...prev, mediaType: 'tool' }));
      setParseNote('已识别为外部资源链接，可直接填写标题与简介后入库。');
    } catch {
      setErrorMsg('链接格式无效，请确认是以 https:// 开头的完整地址。');
    } finally {
      setParsing(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setErrorMsg('仅已验证的管理员账号可发布或修改链接池');
      return;
    }
    setSaving(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const parsedTags = tagsText
        .split(/[,，、\s]+/)
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 8);
      const payload: WeChatLinkInput = { ...form, tags: parsedTags };

      if (editingId) {
        await updateWeChatLink(editingId, payload);
        setStatusMsg('已更新该公众号链接，前端页面已实时刷新。');
      } else {
        await createWeChatLink(payload);
        setStatusMsg('已成功入库并发布到对应频道与二级菜单！');
      }
      setForm(EMPTY_FORM);
      setTagsText('公众号精选');
      setEditingId(null);
      setParseNote('');
      await onRefreshLinks();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '保存失败，请检查表单字段');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item: WeChatLinkEntry) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      summary: item.summary,
      url: item.url,
      coverImage: item.coverImage,
      mediaType: item.mediaType,
      channel: item.channel,
      subMenu: item.subMenu,
      sourceAccount: item.sourceAccount,
      tags: item.tags,
      status: item.status,
      featured: item.featured,
    });
    setTagsText(item.tags.join(', '));
    setStatusMsg('');
    setErrorMsg('');
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    setErrorMsg('');
    try {
      await deleteWeChatLink(id);
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setStatusMsg('已从公众号链接池中删除该条目。');
      await onRefreshLinks();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : '删除失败');
    }
  };

  const handleExportJson = () => {
    const jsonStr = JSON.stringify(
      {
        schemaVersion: 1,
        exportedAt: new Date().toISOString(),
        repository: 'https://github.com/xdguo-design/freellm',
        items: links,
      },
      null,
      2
    );
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wechat-links-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCheckGitSync = async () => {
    setSyncInfo('正在从浏览器直连检测 xdguo-design/freellm 最新数据...');
    try {
      const [radarResp, statusResp] = await Promise.all([
        fetch(
          'https://raw.githubusercontent.com/xdguo-design/freellm/main/data/github-daily-radar.json',
          { cache: 'no-cache' }
        ),
        fetch(
          'https://raw.githubusercontent.com/xdguo-design/freellm/main/daily-update-status.json',
          { cache: 'no-cache' }
        ),
      ]);
      const radar = radarResp.ok ? await radarResp.json() : [];
      const status = statusResp.ok ? await statusResp.json() : null;
      const radarCount = Array.isArray(radar) ? radar.length : 0;
      const dateLabel = status?.date || status?.updatedAt || '最新';
      setSyncInfo(
        `已直连 GitHub (xdguo-design/freellm · 纯静态模式)：状态 ${String(dateLabel).slice(0, 10)} · GitHub 雷达 ${radarCount} 条`
      );
    } catch {
      setSyncInfo('浏览器暂时无法直连 GitHub Raw，当前使用打包内置数据快照。');
    }
  };

  const previewCover = resolveProxiedImageUrl(form.coverImage);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="wechat-pool-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-light-scrim/45 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-3xl h-full bg-light-surface-container-lowest border-l border-light-outline-variant shadow-2xl flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="px-6 py-4 border-b border-light-outline-variant flex items-center justify-between gap-3 bg-light-surface-container-low">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-secondary text-light-on-secondary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                rss_feed
              </span>
            </span>
            <div>
              <h2
                id="wechat-pool-title"
                className="font-headline text-headline-sm text-light-on-surface"
              >
                微信公众号内容池 · 链接采集与发布台
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                文章 / 图片 / 视频先存入微信公众号，此处粘贴链接即可解析并同步到各频道与二级菜单
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭内容池管理台"
            className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-surface-container text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {/* Auth & Git Sync Strip */}
          <div className="p-4 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isAdmin ? 'bg-light-secondary' : 'bg-light-outline'
                }`}
              />
              <div className="flex flex-col">
                <span className="font-title text-title-sm text-light-on-surface">
                  {user
                    ? isAdmin
                      ? `管理员已登录：${user.email}`
                      : `当前登录：${user.email}（只读访客）`
                    : '管理员未登录（登录后可实时新增 / 编辑公众号链接）'}
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  Firestore 已连接 · 当前自定义链接池共 {links.length} 条
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCheckGitSync}
                className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-md text-light-on-surface"
              >
                检测 GitHub 同步
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-md text-light-on-surface"
              >
                导出 JSON (Git 归档)
              </button>
              {user ? (
                <button
                  type="button"
                  onClick={() => signOutUser()}
                  className="px-3 py-1.5 rounded bg-light-surface-container text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md"
                >
                  退出登录
                </button>
              ) : (
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={handleSignIn}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    login
                  </span>
                  <span>{authLoading ? '登录中...' : 'Google 管理员登录'}</span>
                </button>
              )}
            </div>
          </div>

          <AuthErrorBanner guidance={authError} onDismiss={() => setAuthError(null)} />

          {onOpenStudio && (
            <div className="p-4 rounded-md bg-light-primary/5 border border-light-primary/30 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="font-title text-title-sm text-light-on-surface">
                  个人公众号自动闭环：AI 生成全文 → 自动推送微信草稿箱 → 手动发布后回填本站
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  支持直接选用本站原创专题或外部笔记生成排版，推送到你的个人订阅号草稿箱，发表后再一键引入。
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md shrink-0"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  edit_document
                </span>
                <span>进入公众号创作与推草稿工作台 →</span>
              </button>
            </div>
          )}

          {syncInfo && (
            <div className="px-4 py-2.5 rounded bg-light-secondary-container/40 border border-light-secondary/30 font-mono text-mono-sm text-light-on-surface">
              {syncInfo}
            </div>
          )}

          {/* Add / Edit WeChat Link Form */}
          <form
            onSubmit={handleSubmit}
            className="p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2.5">
              <h3 className="font-title text-title-md text-light-on-surface">
                {editingId ? '编辑公众号链接条目' : '新增微信公众号内容链接'}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_FORM);
                    setTagsText('公众号精选');
                  }}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  取消编辑
                </button>
              )}
            </div>

            {/* Step 1: Paste WeChat URL & Parse */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="wx-url"
                className="font-label text-label-md text-light-on-surface"
              >
                1. 粘贴微信公众号链接（支持 mp.weixin.qq.com 文章 / 图文 / 视频或外部链接）
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  id="wx-url"
                  type="url"
                  required
                  value={form.url}
                  onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))}
                  placeholder="https://mp.weixin.qq.com/s/..."
                  className="flex-1 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm font-mono text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  disabled={parsing}
                  onClick={handleParseWeChatUrl}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md shrink-0 disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    auto_fix_high
                  </span>
                  <span>{parsing ? '解析中...' : '自动解析公众号元数据'}</span>
                </button>
              </div>
              {parseNote && (
                <span className="font-body text-body-sm text-light-secondary">{parseNote}</span>
              )}
            </div>

            {/* Step 2: Media Type, Channel, SubMenu */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="flex flex-col gap-1">
                <label htmlFor="wx-media" className="font-label text-label-md text-light-on-surface">
                  素材类型
                </label>
                <select
                  id="wx-media"
                  value={form.mediaType}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, mediaType: e.target.value as MediaType }))
                  }
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                >
                  <option value="article">公众号文章</option>
                  <option value="image">公众号图片素材</option>
                  <option value="video">公众号视频号/视频</option>
                  <option value="tool">外部工具 / GitHub 链接</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="wx-channel"
                  className="font-label text-label-md text-light-on-surface"
                >
                  投放一级频道
                </label>
                <select
                  id="wx-channel"
                  value={form.channel}
                  onChange={(e) => handleChannelChange(e.target.value as PageId)}
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                >
                  {NAV_TREE.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="wx-submenu"
                  className="font-label text-label-md text-light-on-surface"
                >
                  归属二级菜单
                </label>
                <select
                  id="wx-submenu"
                  value={form.subMenu}
                  onChange={(e) => setForm((p) => ({ ...p, subMenu: e.target.value }))}
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                >
                  {currentChannelConfig.subMenus.map((sm) => (
                    <option key={sm.id} value={sm.id}>
                      {sm.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Step 3: Title & Account */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 flex flex-col gap-1">
                <label htmlFor="wx-title" className="font-label text-label-md text-light-on-surface">
                  文章 / 素材标题 *
                </label>
                <input
                  id="wx-title"
                  type="text"
                  required
                  maxLength={160}
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="例如：DeepSeek 免费 API 实测与 OpenCode 配置教程"
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="wx-account"
                  className="font-label text-label-md text-light-on-surface"
                >
                  来源公众号名称
                </label>
                <input
                  id="wx-account"
                  type="text"
                  maxLength={80}
                  value={form.sourceAccount}
                  onChange={(e) => setForm((p) => ({ ...p, sourceAccount: e.target.value }))}
                  placeholder="我的公众号"
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
            </div>

            {/* Cover image URL + live proxy preview */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="wx-cover" className="font-label text-label-md text-light-on-surface">
                封面图 / 公众号图片链接（自动通过无防盗链代理渲染 mmbiz.qpic.cn）
              </label>
              <input
                id="wx-cover"
                type="url"
                maxLength={1000}
                value={form.coverImage}
                onChange={(e) => setForm((p) => ({ ...p, coverImage: e.target.value }))}
                placeholder="https://mmbiz.qpic.cn/mmbiz_jpg/..."
                className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm font-mono text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              {previewCover && (
                <div className="mt-1 flex items-center gap-3 p-2 rounded bg-light-surface-container-low border border-light-outline-variant">
                  <img
                    src={previewCover}
                    alt="公众号封面预览"
                    className="w-24 h-14 object-cover rounded border border-light-outline-variant"
                  />
                  <span className="font-mono text-mono-sm text-light-secondary">
                    封面图已通过无防盗链代理就绪
                  </span>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="flex flex-col gap-1">
              <label htmlFor="wx-summary" className="font-label text-label-md text-light-on-surface">
                摘要简介（展示在卡片和导读抽屉）
              </label>
              <textarea
                id="wx-summary"
                rows={2}
                maxLength={600}
                value={form.summary}
                onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
                placeholder="简要概括核心亮点、免费额度或实操结论..."
                className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>

            {/* Tags + Status + Featured */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div className="flex flex-col gap-1">
                <label htmlFor="wx-tags" className="font-label text-label-md text-light-on-surface">
                  标签（逗号分隔，最多 8 个）
                </label>
                <input
                  id="wx-tags"
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="免费模型, MCP, 视频教程"
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label htmlFor="wx-status" className="font-label text-label-md text-light-on-surface">
                  发布状态
                </label>
                <select
                  id="wx-status"
                  value={form.status}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      status: e.target.value as 'published' | 'draft',
                    }))
                  }
                  className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface"
                >
                  <option value="published">立即公开发布</option>
                  <option value="draft">保存为草稿（仅管理员可见）</option>
                </select>
              </div>

              <label className="flex items-center gap-2 px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="rounded border-light-outline-variant text-light-primary"
                />
                <span className="font-label text-label-md text-light-on-surface">置顶精选</span>
              </label>
            </div>

            {errorMsg && (
              <div className="px-3 py-2 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm">
                {errorMsg}
              </div>
            )}
            {statusMsg && (
              <div className="px-3 py-2 rounded bg-light-secondary-container/60 text-light-on-secondary-container font-body text-body-sm">
                {statusMsg}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="submit"
                disabled={saving || !isAdmin}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg disabled:opacity-50"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  publish
                </span>
                <span>
                  {saving
                    ? '保存中...'
                    : editingId
                    ? '保存修改'
                    : isAdmin
                    ? '发布到网站'
                    : '请先登录管理员账号'}
                </span>
              </button>
            </div>
          </form>

          {/* Existing Firestore Pool List */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
              <h3 className="font-title text-title-md text-light-on-surface">
                已入库的公众号链接池 ({links.length})
              </h3>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                实时云端存储 · 跨设备同步
              </span>
            </div>

            {links.length === 0 ? (
              <div className="p-6 rounded-md bg-light-surface-container-low border border-light-outline-variant text-center font-body text-body-sm text-light-on-surface-variant">
                当前云端链接池暂无自定义条目。登录后粘贴您的微信公众号文章/图片/视频链接，即可实时发布到全站对应频道。
              </div>
            ) : (
              <div className="flex flex-col gap-2.5">
                {links.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                          {item.mediaType === 'article'
                            ? '文章'
                            : item.mediaType === 'image'
                            ? '图片'
                            : item.mediaType === 'video'
                            ? '视频'
                            : '工具'}
                        </span>
                        <span className="font-mono text-mono-sm text-light-primary">
                          {getNavConfig(item.channel).label} / {item.subMenu}
                        </span>
                        {item.status === 'draft' && (
                          <span className="px-2 py-0.5 rounded-full bg-light-surface-variant text-light-on-surface-variant font-label text-label-sm">
                            草稿
                          </span>
                        )}
                      </div>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-title text-title-sm text-light-on-surface hover:text-light-primary truncate"
                      >
                        {item.title}
                      </a>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                        {item.sourceAccount} · {item.url}
                      </span>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          className="px-2.5 py-1 rounded border border-light-outline-variant hover:border-light-primary font-label text-label-md text-light-on-surface"
                        >
                          编辑
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="px-2.5 py-1 rounded border border-light-error/30 text-light-error hover:bg-light-error-container/40 font-label text-label-md"
                        >
                          删除
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
