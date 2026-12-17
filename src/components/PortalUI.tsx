import React, { useState, useEffect, useRef } from 'react';
import { BriefItem, PageId } from '../data/portalData';
import { getNavConfig, NAV_TREE } from '../data/navConfig';
import {
  isSafeExternalUrl,
  resolveProxiedImageUrl,
  saveSubscriberPreference,
} from '../lib/firebase';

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
  const [copied, setCopied] = useState(false);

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
    setCopied(false);
  }, [brief?.id]);

  if (!brief) return null;

  const handleCopyCmd = () => {
    if (navigator.clipboard && brief.cmd) {
      navigator.clipboard.writeText(brief.cmd).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const hasValidUrl = Boolean(brief.url && isSafeExternalUrl(brief.url));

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

          {brief.cmd && (
            <div className="px-3 py-2 rounded bg-light-surface-container-low border border-light-outline-variant overflow-x-auto">
              <code className="font-mono text-mono-sm text-light-on-surface whitespace-nowrap">
                {brief.cmd}
              </code>
            </div>
          )}

          <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-3">
            <span className="font-label text-label-md text-light-primary">编辑提炼要点</span>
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
          <div className="flex items-center gap-2">
            {brief.cmd && (
              <button
                type="button"
                onClick={handleCopyCmd}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span>{copied ? '已复制' : '复制命令'}</span>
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
                <span>生成公众号推草稿箱</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md transition-colors duration-state-change"
          >
            完成阅读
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
              订阅 FreeLLM 技术周报
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭订阅弹窗"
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
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-lg"
              >
                确认订阅
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

const TICKER_CONTENT: Record<
  PageId,
  Array<{ text: string; accent?: 'secondary' | 'primary' }>
> = {
  home: [
    { text: '2026-12 核验 · 只留最新有效免费模型与原创深度实测' },
    { text: 'Gemini 防电话短信验证系列 · FreeLLM 专题上线', accent: 'primary' },
    { text: '前端美化水波纹 Skill 现场可点击互动演示', accent: 'secondary' },
    { text: '自有公众号文章池优先展示 · 零第三方通稿搬运' },
  ],
  models: [
    { text: '2026-12 模型自研五维评测室 · 已自动剔除过期促销' },
    { text: 'Gemini 3.8 Flash · DeepSeek-V4.1-Flash · Qwen3-Coder-Plus · Intern-S2', accent: 'primary' },
    { text: '支持自定义权重排行 + 双模型盲测对比 + 本地评测日志', accent: 'secondary' },
  ],
  agents: [
    { text: 'Agent 多篇专题系列架构 · 自有公众号 + 原创扩展 + 整理借鉴' },
    { text: 'Gemini 系列：避开电话短信验证、1M 上下文重构与免费限流降级', accent: 'primary' },
    { text: 'Claude Code · Codex · OpenHands 沙箱与 DAG 编排实测', accent: 'secondary' },
  ],
  vps: [
    { text: '20 家官方模型 API 端点大陆直连 RTT 实测' },
    { text: 'Tokyo CN2 GIA · 38ms · 丢包 0.1%', accent: 'secondary' },
    { text: 'Los Angeles AS9929 · 142ms · $39/年', accent: 'primary' },
    { text: 'RK3588 / N100 边缘推理软路由 · 满载 11W' },
  ],
  skills: [
    { text: '拒绝干瘪列表 · 每个精选 Skill 均经实测并附现场动态效果' },
    { text: '主推聚焦：水波纹交互 Shader 美化 Skill（现场点击激起物理波纹）', accent: 'primary' },
    { text: '涵盖 UI 美化 · 上下文压缩 · 安全审计 · 文档工作流 4 大分类', accent: 'secondary' },
  ],
  ontology: [
    { text: '多栏目 AI 知识库 · 不止 RAG，更关注本体之间的映射与桥接' },
    { text: 'owl:equivalentClass · skos:exactMatch · SHACL 跨本体约束实测', accent: 'primary' },
    { text: '融合 RAG / GraphRAG、Agent 长期记忆、自有公众号档案与 Prompt 库', accent: 'secondary' },
  ],
};

const SEARCH_PLACEHOLDERS: Record<PageId, string> = {
  home: '搜我的公众号文章、原创专题、免费模型、Skill 动效...',
  models: '筛选最新免费模型、国内免梯、开源权重...',
  agents: '搜 Gemini 避短信验证、Claude Code、Codex 系列...',
  vps: '搜服务商延迟、CN2 GIA、AS9929、RK3588...',
  skills: '搜水波纹动效、上下文压缩、安全审计 Skill...',
  ontology: '搜跨本体映射、GraphRAG、Agent 记忆、Prompt...',
};

export function PortalShell({
  activePage,
  activeSubMenu,
  onNavigate,
  searchQuery,
  onSearchChange,
  onOpenSubscribe,
  onOpenWeChatPool,
  poolCount,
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
  children: React.ReactNode;
}) {
  const [openDropdown, setOpenDropdown] = useState<PageId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const currentNav = getNavConfig(activePage);
  const tickerItems = TICKER_CONTENT[activePage];
  const repeatedTicker = [...tickerItems, ...tickerItems.slice(0, 3)];

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {/* Top Editorial Navigation Shell with Real Expandable 2nd-Level Menus */}
      <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
        {/* Desktop Header */}
        <div
          ref={navRef}
          className="hidden lg:flex max-w-7xl mx-auto px-4 xl:px-6 h-16 items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 xl:gap-5 min-w-0">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                setOpenDropdown(null);
                onNavigate('home');
              }}
              className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded shrink-0"
            >
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-light-primary text-light-on-primary font-mono text-label-md font-bold">
                FL
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-headline text-headline-sm text-light-on-surface tracking-tight whitespace-nowrap">
                  FreeLLM
                </span>
                <span className="font-mono text-[10px] text-light-on-surface-variant">
                  freellm.top
                </span>
              </div>
            </a>

            <nav aria-label="主导航与二级菜单" className="flex items-center gap-0.5 xl:gap-1">
              {NAV_TREE.map((item) => {
                const isActive = activePage === item.id;
                const isOpen = openDropdown === item.id;
                return (
                  <div
                    key={item.id}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(item.id)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      onClick={() => {
                        if (activePage === item.id) {
                          setOpenDropdown(isOpen ? null : item.id);
                        } else {
                          onNavigate(item.id, item.subMenus[0]?.id);
                          setOpenDropdown(null);
                        }
                      }}
                      className={`inline-flex items-center gap-0.5 px-2 py-1.5 rounded font-label text-label-md xl:text-label-lg whitespace-nowrap shrink-0 transition-colors duration-state-change ${
                        isActive
                          ? 'text-light-primary bg-light-surface-container-low'
                          : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low/60'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        className={`material-symbols-outlined text-body-sm transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      >
                        expand_more
                      </span>
                    </button>

                    {/* Real Working 2nd-Level Dropdown Menu */}
                    {isOpen && (
                      <div
                        role="menu"
                        aria-label={`${item.label}二级菜单`}
                        className="absolute left-0 top-full pt-1.5 z-40 w-72"
                      >
                        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-2 flex flex-col gap-1">
                          <div className="px-2.5 py-1.5 border-b border-light-outline-variant flex items-center justify-between">
                            <span className="font-label text-label-sm text-light-on-surface-variant">
                              {item.label} · 二级栏目
                            </span>
                            <span className="font-mono text-label-sm text-light-primary">
                              {item.subMenus.length} 项
                            </span>
                          </div>
                          {item.subMenus.map((sub) => {
                            const subActive = activePage === item.id && activeSubMenu === sub.id;
                            return (
                              <button
                                key={sub.id}
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenDropdown(null);
                                  onNavigate(item.id, sub.id, sub.anchor);
                                }}
                                className={`w-full text-left px-2.5 py-2 rounded flex items-start gap-2.5 transition-colors ${
                                  subActive
                                    ? 'bg-light-primary/10 text-light-primary'
                                    : 'hover:bg-light-surface-container-low text-light-on-surface'
                                }`}
                              >
                                <span
                                  className={`material-symbols-outlined text-title-md mt-0.5 shrink-0 ${
                                    subActive ? 'text-light-primary' : 'text-light-secondary'
                                  }`}
                                  aria-hidden="true"
                                >
                                  {sub.icon}
                                </span>
                                <span className="flex flex-col min-w-0">
                                  <span className="font-title text-title-sm leading-tight">
                                    {sub.label}
                                  </span>
                                  <span className="font-body text-label-md text-light-on-surface-variant font-normal mt-0.5 line-clamp-1">
                                    {sub.desc}
                                  </span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <form
              role="search"
              onSubmit={(e) => e.preventDefault()}
              className="flex items-center gap-1.5 w-40 xl:w-48 px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant focus-within:border-light-primary focus-within:bg-light-surface-container-lowest transition-colors duration-state-change"
            >
              <span
                className="material-symbols-outlined text-title-sm text-light-on-surface-variant shrink-0"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                aria-label="搜索全站资源与公众号链接"
                placeholder={SEARCH_PLACEHOLDERS[activePage]}
                className="w-full min-w-0 bg-transparent border-0 p-0 text-body-sm font-body text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none"
              />
            </form>

            {onOpenWeChatPool && (
              <button
                type="button"
                onClick={onOpenWeChatPool}
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded border border-light-secondary bg-light-secondary-container/40 text-light-on-secondary-container hover:bg-light-secondary-container transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  rss_feed
                </span>
                <span className="font-label text-label-md">公众号链接池</span>
                {poolCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-light-secondary text-light-on-secondary font-mono text-[11px] tabular-nums">
                    {poolCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSubscribe}
              className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change whitespace-nowrap shrink-0"
            >
              <span className="font-label text-label-md">订阅周报</span>
            </button>
          </div>
        </div>

        {/* Mobile Header with Expandable Full 2nd-Level Menu Drawer */}
        <div className="flex lg:hidden px-4 py-3 flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="flex items-center gap-2"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-light-primary text-light-on-primary font-mono text-label-sm font-bold">
                FL
              </span>
              <span className="font-headline text-headline-sm text-light-on-surface">FreeLLM</span>
            </a>

            <div className="flex items-center gap-1.5">
              {onOpenWeChatPool && (
                <button
                  type="button"
                  onClick={onOpenWeChatPool}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-secondary bg-light-secondary-container/50 text-light-on-secondary-container font-label text-label-md"
                >
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    rss_feed
                  </span>
                  <span>链接池</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenSubscribe}
                className="inline-flex items-center justify-center px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                订阅
              </button>
              <button
                type="button"
                aria-expanded={mobileMenuOpen}
                aria-label="展开全部二级菜单"
                onClick={() => setMobileMenuOpen((v) => !v)}
                className="inline-flex items-center justify-center w-8 h-8 rounded border border-light-outline-variant text-light-on-surface"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {mobileMenuOpen ? 'close' : 'menu'}
                </span>
              </button>
            </div>
          </div>

          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center gap-2 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant focus-within:border-light-primary"
          >
            <span
              className="material-symbols-outlined text-title-md text-light-on-surface-variant"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="搜索全站资源与公众号链接"
              placeholder={SEARCH_PLACEHOLDERS[activePage]}
              className="w-full bg-transparent border-0 p-0 text-body-sm font-body text-light-on-surface placeholder:text-light-on-surface-variant focus:ring-0 focus:outline-none"
            />
          </form>

          {mobileMenuOpen && (
            <nav
              aria-label="移动端完整二级菜单"
              className="pt-2 border-t border-light-outline-variant flex flex-col gap-3 max-h-[60vh] overflow-y-auto"
            >
              {NAV_TREE.map((cat) => (
                <div key={cat.id} className="flex flex-col gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onNavigate(cat.id, cat.subMenus[0]?.id);
                    }}
                    className={`flex items-center justify-between font-title text-title-sm ${
                      activePage === cat.id ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className="font-mono text-label-sm text-light-on-surface-variant">
                      进入频道 →
                    </span>
                  </button>
                  <div className="grid grid-cols-2 gap-1.5">
                    {cat.subMenus.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onNavigate(cat.id, sub.id, sub.anchor);
                        }}
                        className={`px-2.5 py-1.5 rounded text-left font-label text-label-md border ${
                          activePage === cat.id && activeSubMenu === sub.id
                            ? 'bg-light-primary text-light-on-primary border-light-primary'
                            : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant'
                        }`}
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Live Telemetry Ticker */}
      <div
        aria-label="FreeLLM 实时情报与更新流"
        className="bg-dark-surface-container-lowest text-dark-on-surface border-b border-dark-outline-variant overflow-hidden py-1.5 lg:py-2"
      >
        <div className="animate-ticker flex items-center gap-6 lg:gap-8 px-4 font-mono text-mono-sm tabular-nums">
          {repeatedTicker.map((item, idx) => (
            <React.Fragment key={idx}>
              <span
                className={`inline-flex items-center gap-2 shrink-0 ${
                  item.accent === 'primary'
                    ? 'text-dark-primary'
                    : item.accent === 'secondary'
                    ? 'text-dark-secondary'
                    : ''
                }`}
              >
                {item.text}
              </span>
              {idx < repeatedTicker.length - 1 && (
                <span className="text-dark-outline-variant hidden lg:inline">|</span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Contextual Second-Level Submenu Strip (Always-accessible active channel sub-navigation) */}
      <div className="bg-light-surface-container-low border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-6 py-2 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="font-mono text-label-md text-light-on-surface-variant shrink-0 hidden sm:inline">
              {currentNav.label} /
            </span>
            {currentNav.subMenus.map((sub) => {
              const isSubActive = activeSubMenu === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onNavigate(activePage, sub.id, sub.anchor)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-label-md whitespace-nowrap transition-colors ${
                    isSubActive
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:border-light-primary hover:text-light-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    {sub.icon}
                  </span>
                  <span>{sub.label}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://github.com/xdguo-design/freellm"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1 font-mono text-mono-sm text-light-on-surface-variant hover:text-light-primary shrink-0"
            >
              <span>GitHub: xdguo-design/freellm</span>
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                open_in_new
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main
        id="top"
        className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-6 py-5 lg:py-8 flex flex-col gap-6 lg:gap-10"
      >
        {children}
      </main>

      {/* Desktop Editorial Footer */}
      <footer className="hidden lg:block border-t border-light-outline-variant bg-light-surface-container-lowest mt-12">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-headline text-headline-sm text-light-on-surface">
              FreeLLM · freellm.top
            </span>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              自有公众号文章池 × 原创深度实测 · 支持 Schema.org / llms.txt GEO 与 Google AdSense。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-label text-label-md text-light-on-surface-variant">
            <button
              type="button"
              onClick={() => onNavigate('models', 'benchmark-lab')}
              className={activePage === 'models' ? 'text-light-primary' : 'hover:text-light-primary'}
            >
              模型评测室
            </button>
            <button
              type="button"
              onClick={() => onNavigate('agents', 'cli-agents')}
              className={activePage === 'agents' ? 'text-light-primary' : 'hover:text-light-primary'}
            >
              Agent 系列
            </button>
            <button
              type="button"
              onClick={() => onNavigate('vps', 'endpoint-latency')}
              className={activePage === 'vps' ? 'text-light-primary' : 'hover:text-light-primary'}
            >
              API 延迟与 VPS
            </button>
            <button
              type="button"
              onClick={() => onNavigate('skills', 'verified-skills')}
              className={activePage === 'skills' ? 'text-light-primary' : 'hover:text-light-primary'}
            >
              Skill 动效展厅
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ontology', 'dynamic-graph')}
              className={activePage === 'ontology' ? 'text-light-primary' : 'hover:text-light-primary'}
            >
              多栏目知识库
            </button>
            <a
              href="/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-mono-sm hover:text-light-primary"
            >
              llms.txt (GEO) ↗
            </a>
            <a
              href="https://github.com/xdguo-design/freellm"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-light-primary"
            >
              GitHub ↗
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="底部导航"
        className="lg:hidden sticky bottom-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-2 grid grid-cols-5 gap-1"
      >
        {(
          [
            { id: 'home', icon: 'home', label: '首页' },
            { id: 'models', icon: 'neurology', label: '模型' },
            { id: 'agents', icon: 'smart_toy', label: 'Agent' },
            { id: 'skills', icon: 'extension', label: 'MCP' },
            { id: 'ontology', icon: 'account_tree', label: '知识库' },
          ] as const
        ).map((tab) => {
          const isAct = activePage === tab.id || (tab.id === 'skills' && activePage === 'vps');
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center gap-0.5 ${
                isAct ? 'text-light-primary' : 'text-light-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                {tab.icon}
              </span>
              <span className="font-label text-label-md">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
