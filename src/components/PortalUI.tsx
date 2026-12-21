import React, { useState, useEffect, useRef } from 'react';
import { BriefItem, PageId } from '../data/portalData';
import { PoeticBackdrop } from './PoeticBackdrop';
import {
  isSafeExternalUrl,
  resolveProxiedImageUrl,
  saveSubscriberPreference,
} from '../lib/firebase';
import { useI18n } from '../contexts/I18nContext';

export function CopyButton({
  text,
  label,
  copiedLabel = '已复制',
  icon = 'content_copy',
  className = '',
}: {
  text: string;
  label: string;
  copiedLabel?: string;
  icon?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard && text) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" onClick={handleCopy} className={className}>
      {icon && (
        <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
          {copied ? 'check' : icon}
        </span>
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveProxiedImageUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`${className} bg-gradient-to-br from-dark-surface-container-lowest via-dark-surface-container to-light-primary/20 flex flex-col items-center justify-center gap-1.5 text-dark-on-surface-variant p-3`}
      >
        <span
          className="material-symbols-outlined text-headline-md text-dark-secondary"
          aria-hidden="true"
        >
          hub
        </span>
        <span className="font-mono text-mono-sm text-center text-dark-on-surface-variant line-clamp-1">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function BriefDrawer({
  brief,
  onClose,
  onGenerateWeChat,
}: {
  brief: BriefItem | null;
  onClose: () => void;
  onGenerateWeChat?: (brief: BriefItem) => void;
}) {
  const { t } = useI18n();
  const [copiedKey, setCopiedKey] = useState<'cmd' | 'prompt' | 'skill' | 'svg' | 'react' | 'html' | null>(null);
  const [drawerCodeTab, setDrawerCodeTab] = useState<'react' | 'html' | 'skill'>('react');
  const [tuneSpeed, setTuneSpeed] = useState(1.0);
  const [tuneAccent, setTuneAccent] = useState('#38BDF8');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (brief) {
      window.addEventListener('keydown', onKeyDown);
    }
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [brief, onClose]);

  useEffect(() => {
    setCopiedKey(null);
    setDrawerCodeTab('react');
    setTuneSpeed(1.0);
  }, [brief?.id]);

  if (!brief) return null;

  const copyValue = (key: 'cmd' | 'prompt' | 'skill' | 'svg' | 'react' | 'html', text?: string) => {
    if (!text) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  const reactSnippet = brief.skillMdText
    ? `// 可上线级组件骨架（自动响应 reduced-motion）\n// 调参：速率 ${tuneSpeed.toFixed(1)}x · 主色 ${tuneAccent}\nexport function ReadyMotionWrapper({ children }: { children: React.ReactNode }) {\n  return (\n    <div\n      style={{ ['--fx-speed' as string]: '${(1 / tuneSpeed).toFixed(2)}s', ['--fx-accent' as string]: '${tuneAccent}' }}\n      className="relative overflow-hidden rounded-md motion-reduce:animate-none"\n    >\n      {children}\n    </div>\n  );\n}`
    : '';

  const htmlSnippet = brief.skillMdText
    ? `<!-- 纯 HTML / CSS 单文件即拷版（零框架依赖） -->\n<style>\n  :root { --fx-speed: ${(1 / tuneSpeed).toFixed(2)}s; --fx-accent: ${tuneAccent}; }\n  .fx-stage { position: relative; overflow: hidden; border: 1px solid var(--fx-accent); }\n  @media (prefers-reduced-motion: reduce) { .fx-stage * { animation: none !important; transition: none !important; } }\n</style>\n<section class="fx-stage" aria-label="${brief.title}">\n  <!-- 将 AI 按 SKILL.md 生成的装饰层放在 pointer-events: none 容器内 -->\n</section>`
    : '';

  const hasValidUrl = Boolean(brief.url && isSafeExternalUrl(brief.url));
  const hasSkillMdUrl = Boolean(brief.skillMdUrl && (brief.skillMdUrl.startsWith('/') || isSafeExternalUrl(brief.skillMdUrl)));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-light-scrim/40 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-lg h-full bg-light-surface-container-lowest border-l border-light-outline-variant shadow-xl p-6 flex flex-col justify-between gap-6 overflow-y-auto">
        <div className="flex flex-col gap-5">
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <div className="flex items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant">
              <span className="tabular-nums">{brief.code}</span>
              <span aria-hidden="true">·</span>
              <span className="text-light-secondary font-semibold">{brief.cat}</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭摘要抽屉"
              className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-surface-container text-light-on-surface-variant transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
              {brief.meta}
            </span>
            <h2
              id="drawer-title"
              className="font-headline text-headline-md text-light-on-surface text-balance"
            >
              {brief.title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              {brief.summary}
            </p>
          </div>

          {(brief.cmd || brief.promptExample) && (
            <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant">
              {brief.cmd && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-light-on-surface">
                      安装 / 接入命令
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue('cmd', brief.cmd)}
                      className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                    >
                      {copiedKey === 'cmd' ? '已复制命令' : '复制命令'}
                    </button>
                  </div>
                  <pre className="p-3 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
                    {brief.cmd}
                  </pre>
                </>
              )}

              {brief.promptExample && (
                <>
                  <div className="flex items-center justify-between mt-1">
                    <span className="font-label text-label-md text-light-on-surface">
                      AI 对话触发示例
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue('prompt', brief.promptExample)}
                      className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                    >
                      {copiedKey === 'prompt' ? '已复制提示词' : '复制提示词'}
                    </button>
                  </div>
                  <p className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    {brief.promptExample}
                  </p>
                </>
              )}
            </div>
          )}

          {brief.skillMdText && (
            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  可上线调参与多框架代码包
                </span>
                <span className="font-mono text-[11px] text-light-secondary">
                  60fps · Reduced Motion · 移动端实测
                </span>
              </div>

              <div className="p-3 rounded-md bg-light-surface-container-low border border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 font-label text-[12px] text-light-on-surface">
                  <span>速率</span>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={tuneSpeed}
                    onChange={(e) => setTuneSpeed(parseFloat(e.target.value))}
                    className="w-24 accent-light-primary"
                  />
                  <span className="font-mono text-[11px] tabular-nums">{tuneSpeed.toFixed(1)}x</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <span className="font-label text-[12px] text-light-on-surface">主色</span>
                  {['#38BDF8', '#1D4ED8', '#10B981', '#F59E0B', '#EC4899'].map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`选择主色 ${hex}`}
                      onClick={() => setTuneAccent(hex)}
                      className={`w-4 h-4 rounded-sm border ${
                        tuneAccent === hex ? 'border-light-on-surface scale-110' : 'border-black/15'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="rounded-md overflow-hidden border border-dark-outline-variant/60 bg-[#0B111A]">
                <div className="px-2.5 pt-2 flex items-center justify-between border-b border-white/10">
                  <div className="flex items-center gap-1">
                    {(
                      [
                        { id: 'react', label: 'React 组件' },
                        { id: 'html', label: '纯 HTML/CSS' },
                        { id: 'skill', label: 'SKILL.md' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setDrawerCodeTab(t.id)}
                        className={`px-2.5 py-1 text-[11px] font-label border-b-2 transition-colors ${
                          drawerCodeTab === t.id
                            ? 'text-white border-dark-secondary'
                            : 'text-dark-on-surface-variant border-transparent hover:text-white'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(
                        drawerCodeTab,
                        drawerCodeTab === 'react'
                          ? reactSnippet
                          : drawerCodeTab === 'html'
                            ? htmlSnippet
                            : brief.skillMdText
                      )
                    }
                    className="font-label text-[11px] text-dark-secondary hover:underline pb-1 whitespace-nowrap"
                  >
                    {copiedKey === drawerCodeTab ? '已复制' : '复制代码'}
                  </button>
                </div>
                <pre className="p-3 max-h-44 overflow-auto font-mono text-[11px] leading-relaxed text-dark-on-surface/95 whitespace-pre-wrap">
                  {drawerCodeTab === 'react'
                    ? reactSnippet
                    : drawerCodeTab === 'html'
                      ? htmlSnippet
                      : brief.skillMdText}
                </pre>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-3">
            <span className="font-label text-label-md text-light-primary">使用要点与优化</span>
            <ol className="flex flex-col gap-2.5">
              {brief.points.map((pt, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded bg-light-surface-container-low border border-light-outline-variant"
                >
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                    0{idx + 1}.
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface">{pt}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {brief.skillMdText && (
              <button
                type="button"
                onClick={() => copyValue('skill', brief.skillMdText)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-secondary/45 bg-light-secondary/10 text-light-secondary hover:bg-light-secondary/20 font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  {copiedKey === 'skill' ? 'check' : 'description'}
                </span>
                <span>{copiedKey === 'skill' ? '已复制 SKILL.md' : '复制 SKILL.md'}</span>
              </button>
            )}
            {brief.wechatSvgCode && (
              <button
                type="button"
                onClick={() => copyValue('svg', brief.wechatSvgCode)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-primary/40 bg-light-primary/10 text-light-primary hover:bg-light-primary/15 font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  {copiedKey === 'svg' ? 'check' : 'code'}
                </span>
                <span>{copiedKey === 'svg' ? '已复制 SVG' : '复制公众号 SVG'}</span>
              </button>
            )}
            {hasSkillMdUrl && (
              <a
                href={brief.skillMdUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded border border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-sm whitespace-nowrap"
              >
                <span>SKILL.md</span>
                <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            )}
            {!brief.skillMdText && brief.cmd && (
              <button
                type="button"
                onClick={() => copyValue('cmd', brief.cmd)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  {copiedKey === 'cmd' ? 'check' : 'content_copy'}
                </span>
                <span>{copiedKey === 'cmd' ? '已复制' : '复制命令'}</span>
              </button>
            )}
            {hasValidUrl && (
              <a
                href={brief.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md"
              >
                <span>打开原文链接</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            )}
            {onGenerateWeChat && (
              <button
                type="button"
                onClick={() => onGenerateWeChat(brief)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-secondary bg-light-secondary-container/40 text-light-on-secondary-container hover:bg-light-secondary-container font-label text-label-md transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  edit_document
                </span>
                <span>{t('生成公众号推草稿箱', 'Send to WeChat Drafts')}</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
          >
            {t('完成阅读', 'Done')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SubscribeModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [topics, setTopics] = useState<string[]>(['免费模型', '公众号日报']);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const availableTopics = ['免费模型', '公众号日报', 'Agent & MCP', 'VPS 延迟实测', '本体知识库'];

  const toggleTopic = (topic: string) => {
    setTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('请输入有效的电子邮箱地址');
      return;
    }
    setError('');
    try {
      localStorage.setItem(
        'freellm_newsletter',
        JSON.stringify({ email: trimmed, topics, subscribedAt: new Date().toISOString() })
      );
      await saveSubscriberPreference(trimmed, topics);
    } catch {
      // ignore offline or unauthenticated storage errors
    }
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscribe-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                mail
              </span>
            </span>
            <h2 id="subscribe-title" className="font-headline text-headline-sm text-light-on-surface">
              {t('订阅 FreeLLM 技术周报', 'Subscribe to FreeLLM Weekly')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('关闭订阅弹窗', 'Close subscribe dialog')}
            className="inline-flex items-center justify-center w-8 h-8 rounded hover:bg-light-surface-container text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4 py-2">
            <div className="p-4 rounded bg-light-secondary-container/40 border border-light-secondary/30 flex items-start gap-3">
              <span
                className="material-symbols-outlined text-title-lg text-light-secondary"
                aria-hidden="true"
              >
                check_circle
              </span>
              <div className="flex flex-col gap-1">
                <span className="font-title text-title-sm text-light-on-surface">订阅成功</span>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  每周将向 <span className="font-mono text-light-on-surface">{email}</span>{' '}
                  发送免费模型额度变动、公众号新文章精选与 MCP/Skill 雷达。
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="w-full py-2 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
            >
              返回浏览
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <p className="font-body text-body-sm text-light-on-surface-variant">
              同步 freellm.top 与微信公众号文章池：第一时间获取免费 API 额度、热门 Skills 与实战指南。
            </p>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="newsletter-email" className="font-label text-label-md text-light-on-surface">
                接收邮箱
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-body-md text-light-on-surface focus:border-light-primary focus:ring-0"
              />
              {error && <span className="font-body text-body-sm text-light-error">{error}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-light-on-surface">关注频道</span>
              <div className="flex flex-wrap gap-2">
                {availableTopics.map((t) => {
                  const active = topics.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTopic(t)}
                      className={`px-3 py-1.5 rounded-full font-label text-label-md transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md"
              >
                {t('取消', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg"
              >
                {t('确认订阅', 'Subscribe')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const SEARCH_PLACEHOLDERS: Record<PageId, { zh: string; en: string }> = {
  home: {
    zh: '搜作品模板、审美流派、公众号文章、免费模型...',
    en: 'Search templates, styles, articles, free models...',
  },
  models: {
    zh: '筛选最新免费模型、国内免梯、开源权重...',
    en: 'Filter free models, China-direct APIs, open weights...',
  },
  agents: {
    zh: '搜 AI 助手接力教程、Gemini、Claude Code、Codex...',
    en: 'Search agent guides, Gemini, Claude Code, Codex...',
  },
  vps: {
    zh: '搜免费托管、多国出口、API 延迟、VPS...',
    en: 'Search free hosting, regions, API latency, VPS...',
  },
  skills: {
    zh: '搜水波纹动效、局部 Skill 特效、编程工坊...',
    en: 'Search motion effects, skills, coding playground...',
  },
  ontology: {
    zh: '搜本体词典、RAG、GraphRAG、医嘱科普...',
    en: 'Search ontology, RAG, GraphRAG, semantic guides...',
  },
};

export function PortalShell({
  activePage,
  activeSubMenu: _activeSubMenu,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenSubscribe,
  onOpenWeChatPool,
  poolCount,
  recipeCount = 0,
  onOpenRecipeDrawer,
  onOpenCommunity,
  children,
}: {
  activePage: PageId;
  activeSubMenu: string;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenSubscribe: () => void;
  onOpenWeChatPool?: () => void;
  poolCount: number;
  recipeCount?: number;
  onOpenRecipeDrawer?: () => void;
  onOpenCommunity?: () => void;
  children: React.ReactNode;
}) {
  const { lang, toggleLang, t } = useI18n();
  const [moreOpen, setMoreOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setMobileMenuOpen(false);
        setSearchOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const isMoreActive = activePage === 'skills' || activePage === 'vps' || activePage === 'ontology';

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 font-label text-label-lg py-5 border-b-2 transition-colors duration-100 ${
      active
        ? 'text-light-primary border-light-primary font-semibold'
        : 'text-light-on-surface-variant border-transparent hover:text-light-on-surface'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-sj-surface text-light-on-surface relative overflow-x-clip">
      <PoeticBackdrop />

      {/* 3-Tier Sticky Header matching sj.html */}
      <header className="sticky top-0 z-40 bg-light-surface-container-lowest/95 backdrop-blur-md border-b border-sj-outline-variant">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Brand wordmark + 4-square building-blocks icon */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              setMoreOpen(false);
              setMobileMenuOpen(false);
              onNavigate('home');
            }}
            className="flex items-center gap-2.5 min-w-0 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <span
              className="w-8 h-8 rounded bg-light-primary text-light-on-primary flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="3" width="8" height="8" rx="2" fill="currentColor" />
                <rect x="13" y="3" width="8" height="8" rx="2" fill="currentColor" opacity="0.6" />
                <rect x="3" y="13" width="8" height="8" rx="2" fill="currentColor" opacity="0.6" />
                <rect x="13" y="13" width="8" height="8" rx="2" fill="#A0F1E8" />
              </svg>
            </span>
            <span className="font-headline text-[21px] leading-none font-semibold text-light-on-surface tracking-tight whitespace-nowrap shrink-0">
              FreeLLM
            </span>
          </a>

          {/* Zone 2: Simplified Primary Navigation */}
          <nav aria-label={t('主导航', 'Main navigation')} className="hidden md:flex items-center gap-7 shrink-0">
            <button
              type="button"
              aria-current={activePage === 'home' ? 'page' : undefined}
              onClick={() => {
                setMoreOpen(false);
                onNavigate('home');
              }}
              className={navLinkClass(activePage === 'home')}
            >
              {t('画廊', 'Gallery')}
            </button>
            <button
              type="button"
              aria-current={activePage === 'models' ? 'page' : undefined}
              onClick={() => {
                setMoreOpen(false);
                onNavigate('models');
              }}
              className={navLinkClass(activePage === 'models')}
            >
              {t('模型介绍', 'Models')}
            </button>
            <button
              type="button"
              aria-current={activePage === 'agents' ? 'page' : undefined}
              onClick={() => {
                setMoreOpen(false);
                onNavigate('agents');
              }}
              className={navLinkClass(activePage === 'agents')}
            >
              {t('教程与技巧', 'Guides')}
            </button>

            <div
              ref={moreRef}
              className="relative"
              onMouseEnter={() => setMoreOpen(true)}
              onMouseLeave={() => setMoreOpen(false)}
            >
              <button
                type="button"
                aria-expanded={moreOpen}
                aria-haspopup="menu"
                onClick={() => setMoreOpen((v) => !v)}
                className={`inline-flex items-center gap-1 ${navLinkClass(isMoreActive)}`}
              >
                <span>{t('更多', 'More')}</span>
                <span
                  className={`material-symbols-outlined text-[16px] transition-transform ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {moreOpen && (
                <div role="menu" aria-label={t('更多栏目', 'More sections')} className="absolute right-0 lg:left-0 top-full pt-1.5 w-48 z-50">
                  <div className="rounded-lg bg-light-surface-container-lowest border border-sj-outline-variant shadow-xl py-1.5 flex flex-col">
                    {(
                      [
                        { id: 'skills', icon: 'auto_awesome', label: t('风格与特效', 'Effects & Skills') },
                        { id: 'vps', icon: 'cloud_upload', label: t('上线部署', 'Deploy') },
                        { id: 'ontology', icon: 'menu_book', label: t('AI 知识库', 'Knowledge Base') },
                      ] as const
                    ).map((item) => {
                      const active = activePage === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMoreOpen(false);
                            onNavigate(item.id);
                          }}
                          className={`flex items-center gap-2.5 px-4 py-2.5 text-left font-label text-label-md transition-colors ${
                            active
                              ? 'bg-sj-primary-container/60 text-sj-on-primary-container'
                              : 'text-light-on-surface hover:bg-sj-surface-low'
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-[18px] text-light-secondary"
                            aria-hidden="true"
                          >
                            {item.icon}
                          </span>
                          <span className="whitespace-nowrap">{item.label}</span>
                        </button>
                      );
                    })}
                    {onOpenWeChatPool && (
                      <>
                        <div className="my-1 border-t border-sj-outline-variant" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMoreOpen(false);
                            onOpenWeChatPool();
                          }}
                          className="flex items-center justify-between gap-2 px-4 py-2.5 text-left font-label text-label-md text-light-secondary hover:bg-sj-surface-low"
                        >
                          <span className="inline-flex items-center gap-2 whitespace-nowrap">
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              rss_feed
                            </span>
                            <span>{t('公众号链接池', 'WeChat Pool')}</span>
                          </span>
                          <span className="font-mono text-mono-sm tabular-nums">{poolCount}</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Language toggle + Search icon + Starter Pack + mobile menu toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === 'zh' ? 'Switch to English' : '切换为中文'}
              title={lang === 'zh' ? 'Switch to English' : '切换为中文'}
              className="h-8 px-2.5 rounded border border-sj-outline-variant bg-light-surface-container-lowest hover:border-light-primary hover:text-light-primary text-light-on-surface-variant font-mono text-[11.5px] font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'zh' ? 'EN' : '中'}
            </button>

            <button
              type="button"
              aria-label={t('打开站内搜索', 'Open search')}
              onClick={() => setSearchOpen(true)}
              className="w-9 h-9 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface hover:bg-sj-surface-low transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                search
              </span>
            </button>

            {onOpenRecipeDrawer && (
              <button
                type="button"
                onClick={onOpenRecipeDrawer}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-92 transition-opacity font-label text-label-sm sm:text-label-md whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[16px] sm:text-[17px]" aria-hidden="true">
                  inventory_2
                </span>
                <span className="hidden sm:inline">
                  {recipeCount > 0 ? t('我的起飞包', 'My Pack') : t('示例起飞包', 'Starter Pack')}
                </span>
                <span className="sm:hidden">{t('起飞包', 'Pack')}</span>
                {recipeCount > 0 && (
                  <span className="font-mono text-[11px] sm:text-[12px] tabular-nums opacity-90">({recipeCount})</span>
                )}
              </button>
            )}

            <button
              type="button"
              aria-expanded={mobileMenuOpen}
              aria-label={t('展开导航菜单', 'Toggle navigation menu')}
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden w-9 h-9 rounded border border-sj-outline-variant inline-flex items-center justify-center text-light-on-surface shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label={t('移动端导航', 'Mobile navigation')}
            className="md:hidden px-4 pb-4 pt-2 border-t border-sj-outline-variant bg-light-surface-container-lowest flex flex-col gap-1.5"
          >
            {(
              [
                { id: 'home', label: t('画廊', 'Gallery'), icon: 'dashboard' },
                { id: 'models', label: t('模型介绍', 'Models'), icon: 'neurology' },
                { id: 'agents', label: t('教程与技巧', 'Guides'), icon: 'menu_book' },
                { id: 'skills', label: t('风格与特效', 'Effects & Skills'), icon: 'auto_awesome' },
                { id: 'vps', label: t('上线部署', 'Deploy'), icon: 'cloud_upload' },
                { id: 'ontology', label: t('AI 知识库', 'Knowledge Base'), icon: 'account_tree' },
              ] as const
            ).map((item) => {
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate(item.id);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded text-left font-label text-label-lg ${
                    active
                      ? 'bg-sj-primary-container text-sj-on-primary-container'
                      : 'text-light-on-surface-variant hover:bg-sj-surface-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="mt-1 pt-2 border-t border-sj-outline-variant flex flex-wrap gap-2">
              {onOpenWeChatPool && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenWeChatPool();
                  }}
                  className="px-3 py-1.5 rounded border border-light-secondary text-light-secondary font-label text-label-md"
                >
                  {t('公众号链接池', 'WeChat Pool')} ({poolCount})
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenSubscribe();
                }}
                className="px-3 py-1.5 rounded border border-sj-outline-variant text-light-on-surface font-label text-label-md"
              >
                {t('订阅周报', 'Subscribe')}
              </button>
              <button
                type="button"
                onClick={() => toggleLang()}
                className="px-3 py-1.5 rounded border border-sj-outline-variant text-light-on-surface font-mono text-label-md"
              >
                {lang === 'zh' ? 'English' : '中文'}
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Lightweight Search Dialog */}
      {searchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="全站检索"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
          className="fixed inset-0 z-[60] flex items-start justify-center pt-16 sm:pt-20 px-4 bg-light-scrim/35 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-sj-outline-variant">
              <span className="material-symbols-outlined text-[20px] text-light-primary" aria-hidden="true">
                search
              </span>
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={SEARCH_PLACEHOLDERS[activePage][lang]}
                className="w-full bg-transparent border-0 p-0 font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface whitespace-nowrap"
                >
                  {t('清空', 'Clear')}
                </button>
              )}
              <button
                type="button"
                aria-label={t('关闭搜索', 'Close search')}
                onClick={() => setSearchOpen(false)}
                className="w-8 h-8 rounded hover:bg-sj-surface-low inline-flex items-center justify-center text-light-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              {searchQuery.trim() && (
                <div className="rounded-lg bg-sj-surface border border-sj-outline-variant p-3 flex items-center justify-between gap-2 text-xs">
                  <span className="text-light-on-surface-variant truncate">
                    {t('当前筛选关键词：', 'Active query: ')}
                    <strong className="text-light-on-surface">{searchQuery.trim()}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSearchChange('');
                      setSearchOpen(false);
                    }}
                    className="text-light-primary font-semibold whitespace-nowrap hover:underline"
                  >
                    {t('清除并关闭', 'Clear & close')}
                  </button>
                </div>
              )}
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {t('快捷直达栏目', 'Quick jump')}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: 'home', label: t('画廊首页', 'Gallery Home') },
                    { id: 'models', label: t('模型介绍', 'Models') },
                    { id: 'agents', label: t('AI 助手教程', 'Agent Guides') },
                    { id: 'skills', label: t('风格与特效', 'Effects & Skills') },
                    { id: 'vps', label: t('零成本部署', 'Free Deploy') },
                    { id: 'ontology', label: t('AI 知识库', 'Knowledge Base') },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      onNavigate(item.id);
                    }}
                    className="px-3 py-2 rounded-md border border-sj-outline-variant bg-sj-surface hover:border-light-primary text-left font-label text-label-md text-light-on-surface transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-sj-outline-variant">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  {t('输入关键词实时筛选，点「清除并关闭」恢复全部', 'Type to filter live, or clear to reset.')}
                </span>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
                >
                  {t('查看结果', 'View results')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content (no z-index here so modals/drawers inside views stack properly above sticky header) */}
      <main
        id="top"
        className={`relative flex-1 max-w-[1400px] w-full mx-auto px-4 md:px-8 pt-7 md:pt-9 flex flex-col gap-10 ${
          activePage === 'home' || activePage === 'skills' ? 'pb-48 md:pb-44' : 'pb-28 md:pb-24'
        }`}
      >
        {children}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="relative z-10 border-t border-sj-outline-variant bg-light-surface-container-lowest/90 backdrop-blur-sm">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-sm text-light-on-surface">
              FreeLLM · freellm.top
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {t(
                '不会写提示词，也能做出好看的东西 · 自有公众号文章池与原创实测持续更新。',
                'Build polished sites without writing prompts · Curated guides & benchmarks updated regularly.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-label text-label-md text-light-on-surface-variant">
            <button type="button" onClick={() => onNavigate('home')} className="hover:text-light-primary">
              {t('画廊', 'Gallery')}
            </button>
            <button type="button" onClick={() => onNavigate('models')} className="hover:text-light-primary">
              {t('模型介绍', 'Models')}
            </button>
            <button type="button" onClick={() => onNavigate('agents')} className="hover:text-light-primary">
              {t('教程与技巧', 'Guides')}
            </button>
            <button type="button" onClick={() => onNavigate('skills')} className="hover:text-light-primary">
              {t('风格与特效', 'Effects & Skills')}
            </button>
            <button type="button" onClick={() => onNavigate('vps')} className="hover:text-light-primary">
              {t('上线部署', 'Deploy')}
            </button>
            <button type="button" onClick={() => onNavigate('ontology')} className="hover:text-light-primary">
              {t('AI 知识库', 'Knowledge Base')}
            </button>
            {onOpenCommunity && (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={onOpenCommunity}
                className="hover:text-light-primary transition-colors cursor-pointer"
              >
                {t('一起玩', 'Community')}
              </button>
            )}
            <button type="button" onClick={onOpenSubscribe} className="hover:text-light-primary">
              {t('订阅周报', 'Subscribe')}
            </button>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-mono-sm hover:text-light-primary"
            >
              llms.txt
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
