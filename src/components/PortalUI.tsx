import React, { useState, useEffect, useRef } from 'react';
import { AppIcon } from './AppIcon';
import { BriefItem, PageId } from '../data/portalData';
import { WECHAT_INLINE_GIF_CHOICES } from '../utils/wechatFormatter';
import { PoeticBackdrop } from './PoeticBackdrop';
import {
  isSafeExternalUrl,
  resolveProxiedImageUrl,
  saveSubscriberPreference,
} from '../lib/firebase';
import { useI18n } from '../contexts/I18nContext';
import { trackPromptCopy } from '../utils/track';

export function CopyButton({
  text,
  label,
  copiedLabel = '已复制',
  icon = 'content_copy',
  className = '',
  trackSurface,
  trackItemId,
}: {
  text: string;
  label: string;
  copiedLabel?: string;
  icon?: string;
  className?: string;
  /** When set, fire a GA4 prompt_copy event for this surface. */
  trackSurface?: string;
  trackItemId?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard && text) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (trackSurface) trackPromptCopy(trackSurface, trackItemId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button type="button" onClick={handleCopy} className={`motion-pill ${className}`}>
      {icon && (
        <AppIcon
          key={copied ? 'check' : icon}
          name={copied ? 'check' : icon}
          className={`text-title-sm ${copied ? 'motion-copy-pop' : ''}`}
        />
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
        <AppIcon name="hub" className="text-headline-md text-dark-secondary" />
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

type InstallClientTab = 'claude-code' | 'cursor' | 'gemini-cli';

function isRealCliCommand(cmd?: string): boolean {
  if (!cmd) return false;
  const trimmed = cmd.trim();
  return /^(npx|npm|bun|pnpm|uvx|pip|git|mkdir|curl|docker|ollama|tailscale|riot|pyshacl|claude\s+plugin|code\s+--install)/i.test(
    trimmed
  );
}

function renderInlineMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-semibold text-light-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-light-surface-container text-light-primary font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function buildClientInstallGuide(
  brief: BriefItem,
  client: InstallClientTab
): { modeLabel: string; isCli: boolean; command: string; hint: string } {
  const slug = brief.slug || brief.id.replace(/^skill-/, '');
  const rawCmd = (brief.cmd || '').trim();
  const realCli = isRealCliCommand(rawCmd);
  const localSkillPath = brief.skillMdUrl?.startsWith('/skills/') ? brief.skillMdUrl : '';

  if (client === 'claude-code') {
    if (localSkillPath) {
      return {
        modeLabel: '跨平台 CLI 下载',
        isCli: true,
        command: `curl -fsSL --create-dirs https://freellm.top${localSkillPath} -o .claude/skills/${slug}/SKILL.md`,
        hint: `Windows (PowerShell/CMD) / macOS / Linux 通用命令：自动创建目录并写入 .claude/skills/${slug}/SKILL.md，重启或新会话即可识别。`,
      };
    }
    if (realCli) {
      return {
        modeLabel: '真实 CLI 命令',
        isCli: true,
        command: rawCmd,
        hint: '在项目根目录终端运行，Claude Code 会自动加载该 Skill 或工具依赖。',
      };
    }
    return {
      modeLabel: 'Prompt 规范导入',
      isCli: false,
      command:
        rawCmd ||
        `# 1. 在项目根目录新建文件：.claude/skills/${slug}/SKILL.md\n# 2. 点击下方「复制 SKILL.md」粘贴保存，或在对话中直接发送规范正文`,
      hint: `该条为声明式工程规范（无外部 npm 包）：Windows / macOS / Linux 均可直接复制下方 SKILL.md 存为 .claude/skills/${slug}/SKILL.md，或在对话中直接粘贴提示词。`,
    };
  }

  if (client === 'cursor') {
    if (localSkillPath) {
      return {
        modeLabel: 'Cursor Rules 导入',
        isCli: true,
        command: `curl -fsSL --create-dirs https://freellm.top${localSkillPath} -o .cursor/rules/${slug}.mdc`,
        hint: `跨平台通用命令：下载后即可在 Cursor Agent / Composer 中通过 @${slug} 显式调用或按规则自动生效。`,
      };
    }
    if (realCli && /^(npx\s+skills|npx\s+shadcn|git\s+clone)/i.test(rawCmd)) {
      return {
        modeLabel: '真实 CLI 命令',
        isCli: true,
        command: rawCmd,
        hint: `安装后可将对应 SKILL.md 复制到 .cursor/rules/${slug}.mdc，确保 Cursor Agent 全程遵守工程护栏。`,
      };
    }
    return {
      modeLabel: 'Cursor Rules 规范',
      isCli: false,
      command: `# 1. 在项目根目录新建文件：.cursor/rules/${slug}.mdc\n# 2. 点击下方「复制 SKILL.md」粘贴保存即可在 Cursor 中自动加载`,
      hint: '在 Cursor 设置或项目 .cursor/rules/ 目录保存为 .mdc 规则文件即可长期复用（全平台通用）。',
    };
  }

  // gemini-cli
  if (localSkillPath) {
    return {
      modeLabel: 'Gemini CLI 导入',
      isCli: true,
      command: `curl -fsSL --create-dirs https://freellm.top${localSkillPath} -o .gemini/skills/${slug}/SKILL.md`,
      hint: `跨平台通用命令：写入 .gemini/skills/${slug}/SKILL.md 后，Gemini CLI 在当前仓库会话中即可按需读取规范。`,
    };
  }
  if (realCli && /^(npx\s+skills|npx\s+shadcn|git\s+clone)/i.test(rawCmd)) {
    return {
      modeLabel: '真实 CLI 命令',
      isCli: true,
      command: rawCmd,
      hint: `拉取仓库或技能包后，在项目 GEMINI.md 中注明使用 ${slug} 规范即可生效。`,
    };
  }
  return {
    modeLabel: 'Gemini CLI 规范',
    isCli: false,
    command: `# 1. 在项目根目录新建文件：.gemini/skills/${slug}/SKILL.md\n# 2. 粘贴下方 SKILL.md 内容保存，并在 GEMINI.md 中注明引用`,
    hint: '适合 Gemini CLI / Antigravity 本地项目级规范挂载，零外部依赖（全平台通用）。',
  };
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
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [clientTab, setClientTab] = useState<InstallClientTab>('claude-code');
  const [specTab, setSpecTab] = useState<'skill-md' | 'wechat-svg'>('skill-md');
  const [fetchedSkillMd, setFetchedSkillMd] = useState<string | null>(null);
  const [skillMdLoading, setSkillMdLoading] = useState(false);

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
    setClientTab('claude-code');
    setSpecTab(brief?.wechatSvgCode ? 'wechat-svg' : 'skill-md');
    setFetchedSkillMd(null);

    const mdUrl = brief?.skillMdUrl;
    if (!mdUrl || !mdUrl.startsWith('/')) {
      setSkillMdLoading(false);
      return;
    }

    let cancelled = false;
    setSkillMdLoading(true);
    fetch(mdUrl)
      .then((res) => (res.ok ? res.text() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((text) => {
        if (!cancelled && text.trim().length > 0) {
          setFetchedSkillMd(text);
        }
      })
      .catch(() => {
        if (!cancelled) setFetchedSkillMd(null);
      })
      .finally(() => {
        if (!cancelled) setSkillMdLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [brief?.id, brief?.skillMdUrl, brief?.wechatSvgCode]);

  if (!brief) return null;

  const copyValue = (key: string, text?: string) => {
    if (!text) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    if (key === 'prompt') trackPromptCopy('brief_prompt', brief.id);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1500);
  };

  const resolvedSkillMd = fetchedSkillMd || brief.skillMdText || '';
  const hasValidUrl = Boolean(brief.url && isSafeExternalUrl(brief.url));
  const hasSkillMdUrl = Boolean(
    brief.skillMdUrl && (brief.skillMdUrl.startsWith('/') || isSafeExternalUrl(brief.skillMdUrl))
  );
  const hasSections = Boolean(brief.sections && brief.sections.length > 0);
  const hasSkillInstallGuide = Boolean(
    brief.skillMdText || brief.skillMdUrl || brief.wechatSvgCode || brief.compatibility?.length
  );
  const activeInstall = buildClientInstallGuide(brief, clientTab);

  const gifMetaByPath = new Map(WECHAT_INLINE_GIF_CHOICES.map((g) => [g.assetPath, g.label]));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="motion-modal-backdrop fixed inset-0 z-50 flex justify-end bg-light-scrim/45 backdrop-blur-[2px]"
    >
      <div
        className={`motion-drawer-panel w-full ${
          hasSections ? 'max-w-2xl' : 'max-w-xl'
        } h-full bg-light-surface-container-lowest border-l border-light-outline-variant shadow-2xl p-6 flex flex-col justify-between gap-6 overflow-y-auto`}
      >
        <div className="flex flex-col gap-5">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
            <div className="flex items-center gap-2 font-mono text-mono-sm text-light-on-surface-variant min-w-0">
              <span className="tabular-nums shrink-0">{brief.code}</span>
              <span aria-hidden="true">·</span>
              <span className="text-light-secondary font-semibold truncate">{brief.cat}</span>
              {brief.sourceRef && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  <span className="hidden sm:inline text-light-on-surface-variant truncate">
                    {brief.sourceRef}
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭摘要抽屉"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-light-surface-container text-light-on-surface-variant transition-colors duration-state-change shrink-0"
            >
              <AppIcon name="close" className="text-title-md" />
            </button>
          </div>

          {/* Title & Summary */}
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {brief.meta}
              </span>
              {brief.tags?.slice(0, 4).map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-full bg-sj-surface-low text-light-primary font-label text-[11px]"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <h2
              id="drawer-title"
              className="font-headline text-headline-md text-light-on-surface text-balance leading-snug"
            >
              {brief.title}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty leading-relaxed">
              {brief.summary}
            </p>
            {brief.compatibility && brief.compatibility.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-label text-light-on-surface-variant mr-1">
                  兼容客户端：
                </span>
                {brief.compatibility.map((c) => (
                  <span
                    key={c}
                    className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant/80 font-mono text-[11px] text-light-on-surface"
                  >
                    {c}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Inline Live GIFs (for SKILL_EVAL_DOCS long-form articles) */}
          {brief.inlineGifPaths && brief.inlineGifPaths.length > 0 && (
            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface inline-flex items-center gap-1.5">
                  <AppIcon name="gif_box" className="text-[16px] text-light-secondary" />
                  <span>本地实录动效演示 ({brief.inlineGifPaths.length})</span>
                </span>
                <span className="font-mono text-[11px] text-light-secondary">
                  60fps 逐帧录屏 · 真实输出
                </span>
              </div>
              <div
                className={`grid gap-3 ${
                  brief.inlineGifPaths.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {brief.inlineGifPaths.map((gifPath, idx) => {
                  const caption = gifMetaByPath.get(gifPath) || `实测动效录屏 #${idx + 1}`;
                  return (
                    <figure
                      key={gifPath}
                      className="rounded-xl overflow-hidden border border-sj-outline-variant bg-[#0B111A] flex flex-col"
                    >
                      <img
                        src={gifPath}
                        alt={caption}
                        loading="lazy"
                        className="w-full h-44 object-cover bg-[#0B111A]"
                      />
                      <figcaption className="px-3 py-2 text-[11px] font-mono text-on-terminal/85 border-t border-white/10">
                        {caption}
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            </div>
          )}

          {/* Client-switchable Install Guide (for Skills) OR plain cmd (for Articles/General Briefs) */}
          {hasSkillInstallGuide ? (
            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  分客户端安装引导
                </span>
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[11px] ${
                    activeInstall.isCli
                      ? 'bg-light-secondary-container/50 text-light-on-secondary-container'
                      : 'bg-sj-surface-low text-light-primary'
                  }`}
                >
                  {activeInstall.modeLabel}
                </span>
              </div>

              <div
                role="tablist"
                aria-label="选择 AI 编码客户端"
                className="inline-flex p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant self-start gap-1"
              >
                {(
                  [
                    { id: 'claude-code', label: 'Claude Code' },
                    { id: 'cursor', label: 'Cursor' },
                    { id: 'gemini-cli', label: 'Gemini CLI' },
                  ] as const
                ).map((tab) => {
                  const active = clientTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setClientTab(tab.id)}
                      className={`px-3 py-1 rounded-md text-xs font-label transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary shadow-xs'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl overflow-hidden border border-dark-outline-variant/60 bg-terminal-bg">
                <div className="px-3 py-2 border-b border-white/10 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-terminal-accent">
                    {clientTab} · {activeInstall.isCli ? 'terminal' : 'setup guide'}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue(`install-${clientTab}`, activeInstall.command)}
                    className="inline-flex items-center gap-1 font-label text-[11px] text-white/90 hover:text-terminal-accent whitespace-nowrap"
                  >
                    <AppIcon name={copiedKey === `install-${clientTab}` ? 'check' : 'content_copy'} className="text-[14px]" />
                    <span>{copiedKey === `install-${clientTab}` ? '已复制' : '一键复制'}</span>
                  </button>
                </div>
                <pre className="p-3.5 text-on-terminal font-mono text-mono-sm overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
                  {activeInstall.command}
                </pre>
              </div>
              <p className="text-xs text-light-on-surface-variant leading-relaxed">
                {activeInstall.hint}
              </p>

              {brief.promptExample && (
                <div className="flex flex-col gap-1.5 mt-1">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm text-light-on-surface">
                      对话触发提示词示例
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue('prompt', brief.promptExample)}
                      className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                    >
                      {copiedKey === 'prompt' ? '已复制提示词' : '复制提示词'}
                    </button>
                  </div>
                  <p className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    {brief.promptExample}
                  </p>
                </div>
              )}
            </div>
          ) : (
            (brief.cmd || brief.promptExample) && (
              <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant">
                {brief.cmd && (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-light-on-surface">
                        {isRealCliCommand(brief.cmd) ? '安装 / 接入命令' : '触发参考命令'}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyValue('cmd', brief.cmd)}
                        className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                      >
                        {copiedKey === 'cmd' ? '已复制命令' : '复制命令'}
                      </button>
                    </div>
                    <pre className="p-3 rounded-lg bg-terminal-bg text-on-terminal font-mono text-mono-sm overflow-x-auto leading-relaxed">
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
                    <p className="p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                      {brief.promptExample}
                    </p>
                  </>
                )}
              </div>
            )
          )}

          {/* Real SKILL.md Preview + Optional WeChat Zero-JS SVG Source */}
          {(resolvedSkillMd || brief.wechatSvgCode) && (
            <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface">
                  {brief.wechatSvgCode ? '零 JS SVG 源码 & SKILL.md 规范' : '真实 SKILL.md 规范预览'}
                </span>
                <span className="font-mono text-[11px] text-light-secondary">
                  {fetchedSkillMd
                    ? `已加载源文件 ${brief.skillMdUrl}`
                    : skillMdLoading
                      ? '正在加载 SKILL.md...'
                      : '结构化工程规范'}
                </span>
              </div>

              <div className="rounded-xl overflow-hidden border border-dark-outline-variant/60 bg-terminal-bg">
                <div className="px-3 pt-2 flex items-center justify-between border-b border-white/10">
                  <div className="flex items-center gap-1">
                    {brief.wechatSvgCode && (
                      <button
                        type="button"
                        onClick={() => setSpecTab('wechat-svg')}
                        className={`px-2.5 py-1.5 text-[11px] font-label border-b-2 transition-colors whitespace-nowrap ${
                          specTab === 'wechat-svg'
                            ? 'text-white border-terminal-accent'
                            : 'text-dark-on-surface-variant border-transparent hover:text-white'
                        }`}
                      >
                        公众号零 JS SVG 源码
                      </button>
                    )}
                    {resolvedSkillMd && (
                      <button
                        type="button"
                        onClick={() => setSpecTab('skill-md')}
                        className={`px-2.5 py-1.5 text-[11px] font-label border-b-2 transition-colors whitespace-nowrap ${
                          specTab === 'skill-md' || !brief.wechatSvgCode
                            ? 'text-white border-terminal-accent'
                            : 'text-dark-on-surface-variant border-transparent hover:text-white'
                        }`}
                      >
                        SKILL.md 原文
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      copyValue(
                        specTab === 'wechat-svg' && brief.wechatSvgCode ? 'svg' : 'skill',
                        specTab === 'wechat-svg' && brief.wechatSvgCode
                          ? brief.wechatSvgCode
                          : resolvedSkillMd
                      )
                    }
                    className="font-label text-[11px] text-terminal-accent hover:underline pb-1 whitespace-nowrap"
                  >
                    {specTab === 'wechat-svg' && brief.wechatSvgCode
                      ? copiedKey === 'svg'
                        ? '已复制 SVG'
                        : '复制 SVG 源码'
                      : copiedKey === 'skill'
                        ? '已复制 SKILL.md'
                        : '复制 SKILL.md'}
                  </button>
                </div>
                <pre className="p-3.5 max-h-64 overflow-auto font-mono text-[11.5px] leading-relaxed text-on-terminal/95 whitespace-pre-wrap">
                  {specTab === 'wechat-svg' && brief.wechatSvgCode
                    ? brief.wechatSvgCode
                    : resolvedSkillMd}
                </pre>
              </div>
            </div>
          )}

          {/* Key Takeaways / Points */}
          {brief.points.length > 0 && (
            <div className="pt-4 border-t border-light-outline-variant flex flex-col gap-3">
              <span className="font-label text-label-md text-light-primary">
                {hasSections ? '核心实测结论速览' : '使用要点与优化'}
              </span>
              <ol className="flex flex-col gap-2">
                {brief.points.map((pt, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant/80"
                  >
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="font-body text-body-sm text-light-on-surface leading-relaxed">
                      {renderInlineMarkdown(pt)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Full Structured Long-Form Sections (for SKILL_EVAL_DOCS) */}
          {hasSections && brief.sections && (
            <article className="pt-4 border-t border-light-outline-variant flex flex-col gap-7">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-secondary">
                  完整实测正文 ({brief.sections.length} 节)
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant">
                  含对比数据表 & 工程护栏代码
                </span>
              </div>

              {brief.sections.map((sec, sIdx) => (
                <section key={sIdx} className="flex flex-col gap-3.5">
                  <h3 className="font-headline text-headline-sm text-light-on-surface leading-snug flex items-baseline gap-2.5">
                    <span className="font-mono text-mono-sm text-light-primary shrink-0">
                      {String(sIdx + 1).padStart(2, '0')}
                    </span>
                    <span>{sec.heading}</span>
                  </h3>

                  <div className="flex flex-col gap-2.5">
                    {sec.paragraphs.map((p, pIdx) => (
                      <p
                        key={pIdx}
                        className="font-body text-body-md text-light-on-surface-variant leading-7 text-pretty"
                      >
                        {renderInlineMarkdown(p)}
                      </p>
                    ))}
                  </div>

                  {sec.table && (
                    <div className="overflow-x-auto rounded-xl border border-sj-outline-variant bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-sj-surface-low/80 border-b border-sj-outline-variant">
                            {sec.table.headers.map((h, hIdx) => (
                              <th
                                key={hIdx}
                                className="px-3 py-2.5 font-label font-semibold text-light-on-surface whitespace-nowrap"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sj-outline-variant/70">
                          {sec.table.rows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className={rIdx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'}
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className={`px-3 py-2.5 leading-relaxed align-top ${
                                    cIdx === 0
                                      ? 'font-medium text-light-on-surface whitespace-nowrap'
                                      : 'text-light-on-surface-variant'
                                  }`}
                                >
                                  {renderInlineMarkdown(cell)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {sec.bullets && sec.bullets.length > 0 && (
                    <ul className="flex flex-col gap-2 pl-1">
                      {sec.bullets.map((b, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-2 font-body text-body-sm text-light-on-surface leading-relaxed"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full bg-light-secondary mt-2 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{renderInlineMarkdown(b)}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {sec.code && (
                    <div className="rounded-xl overflow-hidden border border-dark-outline-variant/60 bg-terminal-bg">
                      <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between">
                        <span className="font-mono text-[11px] text-terminal-accent">
                          实测规范代码 / 命令
                        </span>
                        <button
                          type="button"
                          onClick={() => copyValue(`sec-code-${sIdx}`, sec.code)}
                          className="font-label text-[11px] text-white/85 hover:text-terminal-accent whitespace-nowrap"
                        >
                          {copiedKey === `sec-code-${sIdx}` ? '已复制' : '复制代码'}
                        </button>
                      </div>
                      <pre className="p-3.5 overflow-x-auto font-mono text-[12px] leading-relaxed text-on-terminal whitespace-pre">
                        {sec.code}
                      </pre>
                    </div>
                  )}

                  {sec.callout && (
                    <aside className="p-3.5 rounded-r-xl border-l-4 border-light-secondary bg-light-secondary-container/25 text-body-sm text-light-on-surface leading-relaxed">
                      <span className="font-label text-light-secondary mr-1.5">实测提示：</span>
                      {renderInlineMarkdown(sec.callout)}
                    </aside>
                  )}
                </section>
              ))}
            </article>
          )}
        </div>

        {/* Sticky-like Footer Actions */}
        <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            {resolvedSkillMd && (
              <button
                type="button"
                onClick={() => copyValue('skill', resolvedSkillMd)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-secondary/45 bg-light-secondary/10 text-light-secondary hover:bg-light-secondary/20 font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
              >
                <AppIcon name={copiedKey === 'skill' ? 'check' : 'description'} className="text-title-sm" />
                <span>{copiedKey === 'skill' ? '已复制 SKILL.md' : '复制 SKILL.md'}</span>
              </button>
            )}
            {brief.wechatSvgCode && (
              <button
                type="button"
                onClick={() => copyValue('svg', brief.wechatSvgCode)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-light-primary/40 bg-light-primary/10 text-light-primary hover:bg-light-primary/15 font-label text-label-sm whitespace-nowrap transition-colors duration-state-change"
              >
                <AppIcon name={copiedKey === 'svg' ? 'check' : 'code'} className="text-title-sm" />
                <span>{copiedKey === 'svg' ? '已复制 SVG' : '复制公众号 SVG'}</span>
              </button>
            )}
            {hasSkillMdUrl && (
              <a
                href={brief.skillMdUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-light-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-sm whitespace-nowrap"
              >
                <span>打开 SKILL.md</span>
                <AppIcon name="open_in_new" className="text-label-md" />
              </a>
            )}
            {!resolvedSkillMd && brief.cmd && (
              <button
                type="button"
                onClick={() => copyValue('cmd', brief.cmd)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-label text-label-md transition-colors duration-state-change"
              >
                <AppIcon name={copiedKey === 'cmd' ? 'check' : 'content_copy'} className="text-title-sm" />
                <span>{copiedKey === 'cmd' ? '已复制' : '复制命令'}</span>
              </button>
            )}
            {hasValidUrl && (
              <a
                href={brief.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-secondary text-light-on-secondary hover:opacity-90 font-label text-label-md"
              >
                <span>打开原文链接</span>
                <AppIcon name="open_in_new" className="text-title-sm" />
              </a>
            )}
            {onGenerateWeChat && (
              <button
                type="button"
                onClick={() => onGenerateWeChat(brief)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-light-secondary bg-light-secondary-container/40 text-light-on-secondary-container hover:bg-light-secondary-container font-label text-label-md transition-colors duration-state-change"
              >
                <AppIcon name="edit_document" className="text-title-sm" />
                <span>{t('生成公众号推草稿箱', 'Send to WeChat Drafts')}</span>
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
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
      className="motion-modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/40 backdrop-blur-[1px]"
    >
      <div className="motion-modal-panel w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-xl p-6 flex flex-col gap-5">
        <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded bg-light-primary text-light-on-primary">
              <AppIcon name="mail" className="text-title-md" />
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
            <AppIcon name="close" className="text-title-md" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col gap-4 py-2">
            <div className="p-4 rounded bg-light-secondary-container/40 border border-light-secondary/30 flex items-start gap-3">
              <AppIcon name="check_circle" className="text-title-lg text-light-secondary" />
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

  const isMoreActive = activePage === 'models' || activePage === 'agents' || activePage === 'skills' || activePage === 'ontology';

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
              title={t('一步步选好样式、功能和免费上线方式', 'Pick style, features and free hosting step by step')}
              onClick={() => {
                setMoreOpen(false);
                onNavigate('home', 'site-builder');
              }}
              className={navLinkClass(false)}
            >
              {t('建站方案', 'Site Plan')}
            </button>
            <button
              type="button"
              aria-current={activePage === 'vps' ? 'page' : undefined}
              title={t('不用买服务器，把页面免费发到网上', 'Put your page online free — no server to buy')}
              onClick={() => {
                setMoreOpen(false);
                onNavigate('vps');
              }}
              className={navLinkClass(activePage === 'vps')}
            >
              {t('免费上线', 'Launch Free')}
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
                <span>{t('进阶', 'Advanced')}</span>
                <AppIcon
                  name="expand_more"
                  className={`text-[16px] transition-transform ${
                    moreOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {moreOpen && (
                <div role="menu" aria-label={t('进阶栏目（给开发者和进阶用户）', 'Advanced sections')} className="absolute right-0 lg:left-0 top-full pt-1.5 w-56 z-50">
                  <div className="rounded-lg bg-light-surface-container-lowest border border-sj-outline-variant shadow-xl py-1.5 flex flex-col">
                    {(
                      [
                        { id: 'models', icon: 'neurology', label: t('模型介绍 · 免费额度', 'Models · free tiers') },
                        { id: 'agents', icon: 'menu_book', label: t('教程与技巧 · AI 助手', 'Guides · AI agents') },
                        { id: 'skills', icon: 'auto_awesome', label: t('风格与特效', 'Effects & Skills') },
                        { id: 'ontology', icon: 'account_tree', label: t('AI 知识库', 'Knowledge Base') },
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
                          <AppIcon name={item.icon} className="text-[18px] text-light-secondary" />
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
                            <AppIcon name="rss_feed" className="text-[18px]" />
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
              <AppIcon name="search" className="text-[20px]" />
            </button>

            {onOpenRecipeDrawer && (
              <button
                type="button"
                onClick={onOpenRecipeDrawer}
                title={t('你选好的样式、提示词和上线方式都在这里', 'Your chosen style, prompt and launch plan live here')}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-92 transition-opacity font-label text-label-sm sm:text-label-md whitespace-nowrap shrink-0"
              >
                <AppIcon name="inventory_2" className="text-[16px] sm:text-[17px]" />
                <span className="hidden sm:inline">
                  {recipeCount > 0 ? t('我的建站方案', 'My Site Plan') : t('示例建站方案', 'Sample Site Plan')}
                </span>
                <span className="sm:hidden">{t('建站方案', 'Plan')}</span>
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
              <AppIcon name={mobileMenuOpen ? 'close' : 'menu'} className="text-[20px]" />
            </button>
          </div>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label={t('移动端导航', 'Mobile navigation')}
            className="md:hidden px-4 pb-4 pt-2 border-t border-sj-outline-variant bg-light-surface-container-lowest flex flex-col gap-1.5"
          >
            <p className="px-3 pt-1 text-xs font-semibold text-light-on-surface-variant">
              {t('新手主线', 'Start here')}
            </p>
            {(
              [
                { id: 'home', label: t('画廊 · 选样子', 'Gallery · pick a look'), icon: 'dashboard' },
                { id: 'vps', label: t('免费上线 · 不用买服务器', 'Launch free · no server needed'), icon: 'cloud_upload' },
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
                  <AppIcon name={item.icon} className="text-[18px]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('home', 'site-builder');
              }}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded text-left font-label text-label-lg text-light-on-surface-variant hover:bg-sj-surface-low"
            >
              <AppIcon name="tune" className="text-[18px]" />
              <span>{t('建站方案 · 一步步选好', 'Site plan · step by step')}</span>
            </button>
            <p className="px-3 pt-2 text-xs font-semibold text-light-on-surface-variant">
              {t('进阶（开发者 / 进阶用户）', 'Advanced')}
            </p>
            {(
              [
                { id: 'models', label: t('模型介绍 · 免费额度', 'Models · free tiers'), icon: 'neurology' },
                { id: 'agents', label: t('教程与技巧 · AI 助手', 'Guides · AI agents'), icon: 'menu_book' },
                { id: 'skills', label: t('风格与特效', 'Effects & Skills'), icon: 'auto_awesome' },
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
                  <AppIcon name={item.icon} className="text-[18px]" />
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
              <AppIcon name="search" className="text-[20px] text-light-primary" />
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
                <AppIcon name="close" className="text-[18px]" />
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
              {t('进阶 · 模型介绍', 'Advanced · Models')}
            </button>
            <button type="button" onClick={() => onNavigate('agents')} className="hover:text-light-primary">
              {t('进阶 · 教程与技巧', 'Advanced · Guides')}
            </button>
            <button type="button" onClick={() => onNavigate('skills')} className="hover:text-light-primary">
              {t('进阶 · 风格与特效', 'Advanced · Effects')}
            </button>
            <a href="/personal-site/" className="hover:text-light-primary">
              {t('个人主页方案', 'Personal Site Plan')}
            </a>
            <a href="/shop-page/" className="hover:text-light-primary">
              {t('小店宣传页方案', 'Shop Page Plan')}
            </a>
            <a href="/student-resume/" className="hover:text-light-primary">
              {t('大学生简历专区', 'Student Resume')}
            </a>
            <button type="button" onClick={() => onNavigate('vps')} className="hover:text-light-primary">
              {t('免费上线', 'Launch Free')}
            </button>
            <button type="button" onClick={() => onNavigate('ontology')} className="hover:text-light-primary">
              {t('进阶 · AI 知识库', 'Advanced · Knowledge')}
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
