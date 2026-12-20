import React, { useEffect, useMemo, useState } from 'react';
import type { PageId } from '../data/portalData';
import { getThemeById } from '../data/themeUniverse';
import {
  buildDesignTokensOutput,
  buildFullLaunchBundle,
  buildLaunchChecklist,
  buildSitePrd,
  buildSiteSkillPack,
  buildStepByStepPrompts,
  DENSITY_LABELS,
  detectRecipeWarnings,
  FONT_LABELS,
  MOTION_LABELS,
  PUBLISH_MODES,
  RECIPE_AGENTS,
  RECIPE_DEPLOYS,
  resolveRecipeSkills,
  STORAGE_OPTIONS,
  type SiteRecipeState,
} from '../utils/siteRecipe';

type PackTabId = 'prompt' | 'prd' | 'tokens' | 'skills' | 'deploy';

function renderMarkdownPreview(text: string): React.ReactNode[] {
  return text.split('\n').map((rawLine, lineIdx) => {
    const line = rawLine.startsWith('> ') ? rawLine.slice(2) : rawLine;
    const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <span key={lineIdx} className="block min-h-[1.25em]">
        {tokens.map((tok, i) => {
          if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
            return (
              <strong key={i} className="font-semibold text-white">
                {tok.slice(2, -2)}
              </strong>
            );
          }
          if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
            return (
              <code key={i} className="px-1 py-0.5 rounded bg-white/10 text-terminal-accent">
                {tok.slice(1, -1)}
              </code>
            );
          }
          return tok;
        })}
      </span>
    );
  });
}

const QUICK_REWRITE_NOTES = [
  '再柔和一点',
  '字大一点',
  '手机优先',
  '更有科技感',
  '留白更多',
  '加一点动效',
];

const TARGETED_TWEAK_PROMPTS = [
  {
    label: '只改字号留白',
    text: '请只调整首屏标题字号与模块上下留白，禁止改动配色、组件结构和已有文案，改完后说明改动了哪几行。',
  },
  {
    label: '只换图与文案',
    text: '请只替换我指定的图片路径和摘要文案，保持原有宽高比、圆角、阴影与响应式布局不变。',
  },
  {
    label: '修手机端横滑',
    text: '请只针对 390px 手机宽度修复横向溢出或按钮折行，不要改动桌面端（lg 及以上）样式。',
  },
  {
    label: '急救白屏/裂图',
    text: '当前页面出现白屏或图片裂开，请先排查控制台报错、图片路径大小写与 base 配置，仅做最小修复。',
  },
];

export function TakeoffPackDrawer({
  open,
  recipe,
  onClose,
  onNavigate,
  onRemoveSkill,
  onOpenCommunity,
  onChangeRecipe,
}: {
  open: boolean;
  recipe: SiteRecipeState;
  onClose: () => void;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  onRemoveSkill: (slug: string) => void;
  onOpenCommunity: () => void;
  onChangeRecipe?: (next: SiteRecipeState) => void;
}) {
  const [activeTab, setActiveTab] = useState<PackTabId>('prompt');
  const [rewriteNotes, setRewriteNotes] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const theme = useMemo(() => getThemeById(recipe.themeId), [recipe.themeId]);
  const palette = theme.palettes[recipe.paletteIndex] || theme.palettes[0];
  const skills = useMemo(() => resolveRecipeSkills(recipe.skillSlugs), [recipe.skillSlugs]);
  const warnings = useMemo(() => detectRecipeWarnings(recipe), [recipe]);
  const agent = useMemo(
    () => RECIPE_AGENTS.find((a) => a.id === recipe.agentId) || RECIPE_AGENTS[0],
    [recipe.agentId]
  );
  const storage = useMemo(
    () => STORAGE_OPTIONS.find((s) => s.id === recipe.storageId) || STORAGE_OPTIONS[0],
    [recipe.storageId]
  );
  const publishMode = useMemo(
    () => PUBLISH_MODES.find((p) => p.id === recipe.publishMode) || PUBLISH_MODES[0],
    [recipe.publishMode]
  );
  const deploy = useMemo(
    () => RECIPE_DEPLOYS.find((d) => d.id === recipe.deployId) || RECIPE_DEPLOYS[0],
    [recipe.deployId]
  );

  const noteSuffix =
    rewriteNotes.length > 0 ? `\n\n【附加微调感觉】\n- ${rewriteNotes.join('\n- ')}` : '';

  const tabOutput = useMemo(() => {
    switch (activeTab) {
      case 'prompt':
        return buildStepByStepPrompts(recipe) + noteSuffix;
      case 'prd':
        return buildSitePrd(recipe) + noteSuffix;
      case 'tokens':
        return buildDesignTokensOutput(recipe);
      case 'skills':
        return buildSiteSkillPack(recipe);
      case 'deploy':
        return buildLaunchChecklist(recipe);
    }
  }, [activeTab, recipe, noteSuffix]);

  const fullBundle = useMemo(
    () => buildFullLaunchBundle(recipe) + noteSuffix,
    [recipe, noteSuffix]
  );

  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
  };

  const downloadBundle = () => {
    const safeName = (recipe.siteName || 'freellm-site').replace(/[\\/:*?"<>|\s]+/g, '-');
    const blob = new Blob([fullBundle], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeName}-5件套起飞包.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setCopiedKey('download');
    window.setTimeout(() => setCopiedKey((prev) => (prev === 'download' ? null : prev)), 1800);
  };

  const toggleNote = (note: string) => {
    setRewriteNotes((prev) =>
      prev.includes(note) ? prev.filter((n) => n !== note) : [...prev, note]
    );
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="takeoff-pack-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] flex justify-end bg-light-scrim/40 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-[780px] h-full bg-light-surface-container-lowest border-l border-sj-outline-variant shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <header className="px-6 py-4 border-b border-sj-outline-variant flex items-center justify-between gap-4 shrink-0">
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2
                id="takeoff-pack-title"
                className="font-headline text-headline-md text-light-on-surface"
              >
                我的 5 件套起飞包
              </h2>
              {skills.length === 0 && (
                <span className="px-2 py-0.5 rounded-full bg-sj-surface-low border border-sj-outline-variant text-[11px] font-medium text-light-on-surface-variant whitespace-nowrap">
                  默认示例方案
                </span>
              )}
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              把人话自动翻译成结构化视觉方案，直接粘给任意 AI 编程助手即可开跑。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭起飞包"
            className="w-9 h-9 rounded hover:bg-sj-surface-low inline-flex items-center justify-center text-light-on-surface-variant shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3.5">
          {/* 5-Piece Overview Card */}
          <div className="rounded-xl bg-sj-surface border border-sj-outline-variant p-3 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {[
              { k: '01 模板骨架', v: recipe.selectedTemplateTitle || theme.name },
              { k: '02 配色板', v: palette.label },
              { k: '03 动效积木', v: `${skills.length} 款` },
              { k: '04 数据存储', v: storage.name.split('（')[0] },
              { k: '05 上线通道', v: deploy.name.split('（')[0], target: 'vps' as const },
            ].map((item) => (
              <div key={item.k} className="flex flex-col gap-1 min-w-0">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {item.k}
                </span>
                {item.target ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate('vps');
                    }}
                    title="前往上线部署查看步骤"
                    className="text-left font-title text-title-sm text-light-primary hover:underline leading-snug line-clamp-2 break-words"
                  >
                    {item.v} →
                  </button>
                ) : (
                  <span
                    title={item.v}
                    className="font-title text-title-sm text-light-on-surface leading-snug line-clamp-2 break-words"
                  >
                    {item.v}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* 3-Column Translation Flow */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="rounded-lg bg-sj-surface border border-sj-outline-variant p-3.5 flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-secondary">人话便签</span>
              <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
                {recipe.siteGoal || '想做一个好看、好用、手机打开也舒服的网站。'}
              </p>
            </div>
            <div className="rounded-lg bg-sj-surface-low border border-sj-outline-variant p-3.5 flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-primary">AI 正在补齐</span>
              <p className="font-body text-body-sm text-light-on-surface leading-relaxed">
                {FONT_LABELS[recipe.fontStyle]} · {DENSITY_LABELS[recipe.density]} ·{' '}
                {MOTION_LABELS[recipe.motionLevel]} · {publishMode.label.replace(/（.*?）/g, '')}
              </p>
            </div>
            <div className="rounded-lg bg-light-surface-container-lowest border border-sj-outline-variant p-3.5 flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                视觉方案模块
              </span>
              <div className="flex items-center gap-2">
                <span
                  className="w-4 h-4 rounded-sm border border-black/10 shrink-0"
                  style={{ backgroundColor: palette.bg }}
                  title={`背景 ${palette.bg}`}
                />
                <span
                  className="w-4 h-4 rounded-sm border border-black/10 shrink-0"
                  style={{ backgroundColor: palette.accent }}
                  title={`强调色 ${palette.accent}`}
                />
                <span className="font-mono text-mono-sm text-light-on-surface truncate">
                  {agent.name}
                </span>
              </div>
              {skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {skills.map((sk) => (
                    <button
                      key={sk.slug}
                      type="button"
                      onClick={() => onRemoveSkill(sk.slug)}
                      title="点击移除该动效"
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sj-primary-container/60 text-sj-on-primary-container font-label text-label-sm hover:opacity-80"
                    >
                      <span className="max-w-[180px] text-left leading-tight break-words">{sk.name}</span>
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        close
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Gentle Pitfall Reminders */}
          {warnings.length > 0 && (
            <div className="rounded-lg bg-sj-secondary-container/25 border border-light-secondary/30 p-3.5 flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-secondary">温柔避坑提醒</span>
              {warnings.map((w, idx) => (
                <p key={idx} className="font-body text-body-sm text-light-on-surface">
                  {w.message}
                </p>
              ))}
            </div>
          )}

          {/* Beginner Quick-Fill Personalization Card */}
          {onChangeRecipe && (
            <div className="rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-sm text-light-on-surface">
                  我的真实信息快速填空（自动写入 PRD 与分步剧本）
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  选填 · 15 秒搞定
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={recipe.siteName}
                  onChange={(e) => onChangeRecipe({ ...recipe, siteName: e.target.value.slice(0, 48) })}
                  placeholder="网站名称，如：阿木手作咖啡"
                  className="px-3 py-1.5 rounded-lg border border-sj-outline-variant bg-sj-surface text-xs text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary"
                />
                <input
                  type="text"
                  value={recipe.creatorName || ''}
                  onChange={(e) => onChangeRecipe({ ...recipe, creatorName: e.target.value.slice(0, 48) })}
                  placeholder="我是谁 / 店名 / 品牌署名"
                  className="px-3 py-1.5 rounded-lg border border-sj-outline-variant bg-sj-surface text-xs text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary"
                />
                <input
                  type="text"
                  value={recipe.contactInfo || ''}
                  onChange={(e) => onChangeRecipe({ ...recipe, contactInfo: e.target.value.slice(0, 120) })}
                  placeholder="联系方式 / 行动按钮（微信号 / 邮箱 / 预约）"
                  className="px-3 py-1.5 rounded-lg border border-sj-outline-variant bg-sj-surface text-xs text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary"
                />
                <input
                  type="text"
                  value={recipe.keyHighlights || ''}
                  onChange={(e) => onChangeRecipe({ ...recipe, keyHighlights: e.target.value.slice(0, 240) })}
                  placeholder="想放的板块/代表作（如：招牌豆单、价目表、关于我）"
                  className="px-3 py-1.5 rounded-lg border border-sj-outline-variant bg-sj-surface text-xs text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:outline-none focus:border-light-primary"
                />
              </div>
            </div>
          )}

          {/* Quick Tweak Pills */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              微调再说一句（点击追加到提示词末尾）
            </span>
            <div className="flex flex-wrap gap-2">
              {QUICK_REWRITE_NOTES.map((note) => {
                const active = rewriteNotes.includes(note);
                return (
                  <button
                    key={note}
                    type="button"
                    onClick={() => toggleNote(note)}
                    className={`px-3 py-1 rounded-full font-label text-label-sm border transition-colors ${
                      active
                        ? 'bg-light-primary text-light-on-primary border-light-primary'
                        : 'bg-sj-surface text-light-on-surface-variant border-sj-outline-variant hover:border-light-primary'
                    }`}
                  >
                    {note}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Round-2 Targeted Tweak Prompts */}
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              第 2 轮防改乱咒语（点一下直接复制局部修改指令）
            </span>
            <div className="flex flex-wrap gap-2">
              {TARGETED_TWEAK_PROMPTS.map((item) => {
                const isCopied = copiedKey === `tweak-${item.label}`;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => copyText(`tweak-${item.label}`, item.text)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sj-outline-variant bg-light-surface-container-lowest hover:border-light-primary text-xs text-light-on-surface transition-colors"
                  >
                    <span className="material-symbols-outlined text-[13px] text-light-primary" aria-hidden="true">
                      {isCopied ? 'check' : 'content_copy'}
                    </span>
                    <span>{isCopied ? '已复制' : item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Why use Takeoff Pack + file layout hint for Cursor/Trae */}
          <p className="font-body text-[11px] text-light-on-surface-variant leading-relaxed">
            为什么要用起飞包：把模板、配色、特效、存储与上线清单打包成可直接投喂 AI 的结构化上下文。下载后的 <code className="font-mono">5件套起飞包.md</code> 内含分步剧本、<code className="font-mono">PRD.md</code>、<code className="font-mono">DESIGN.css</code> 与上线清单，放进 Cursor / Trae 项目根目录按节执行即可。
          </p>

          {/* 5-Tab Dark Terminal Console (#0B111A) */}
          <div className="rounded-xl overflow-hidden border border-white/10 bg-terminal-bg text-on-terminal">
            <div className="px-3 pt-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-white/10">
              <div className="flex items-center gap-1 overflow-x-auto">
                {(
                  [
                    { id: 'prompt', label: '01 分步剧本' },
                    { id: 'prd', label: '02 PRD.md' },
                    { id: 'tokens', label: '03 DESIGN.css' },
                    { id: 'skills', label: '04 特效清单' },
                    { id: 'deploy', label: '05 上线清单' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-3 py-2 font-label text-label-sm border-b-2 whitespace-nowrap transition-colors ${
                      activeTab === t.id
                        ? 'border-terminal-accent text-terminal-accent'
                        : 'border-transparent text-on-terminal/70 hover:text-on-terminal'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => copyText('tab', tabOutput)}
                className="px-3 py-1.5 mb-1.5 rounded bg-white/10 hover:bg-white/20 text-on-terminal font-label text-label-sm whitespace-nowrap"
              >
                {copiedKey === 'tab' ? '已复制当前页' : '复制当前页'}
              </button>
            </div>
            <pre className="p-4 max-h-72 overflow-auto font-mono text-mono-sm leading-relaxed whitespace-pre-wrap text-on-terminal/95">
              {activeTab === 'tokens' ? tabOutput : renderMarkdownPreview(tabOutput)}
            </pre>
          </div>
        </div>

        {/* Footer Actions */}
        <footer className="px-6 py-4 border-t border-sj-outline-variant bg-sj-surface flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('skills');
              }}
              className="px-3 py-2 rounded border border-sj-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary font-label text-label-sm whitespace-nowrap"
            >
              去挑局部特效
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onNavigate('agents');
              }}
              className="px-3 py-2 rounded border border-sj-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary font-label text-label-sm whitespace-nowrap"
            >
              看接力教程
            </button>
            <button
              type="button"
              onClick={onOpenCommunity}
              className="px-3 py-2 rounded border border-sj-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary font-label text-label-sm whitespace-nowrap"
            >
              分享与联系
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadBundle}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-primary text-light-primary bg-white hover:bg-sj-primary-container/30 font-label text-label-md whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {copiedKey === 'download' ? 'check' : 'download'}
              </span>
              <span>{copiedKey === 'download' ? '已下载 .md 文件' : '导出 5 件套文件'}</span>
            </button>
            <button
              type="button"
              onClick={() => copyText('full', fullBundle)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-92 font-label text-label-md whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {copiedKey === 'full' ? 'check' : 'content_copy'}
              </span>
              <span>{copiedKey === 'full' ? '已复制完整 5 件套' : '一键复制全部 5 件套'}</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
