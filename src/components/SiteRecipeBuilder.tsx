import React, { useEffect, useMemo, useState } from 'react';
import type { PageId } from '../data/portalData';
import {
  CREATION_UNIVERSES,
  FEATURE_BLOCKS,
  getThemeById,
  THEME_SCENE_CATS,
  THEME_STYLE_GENRES,
  THEME_UNIVERSE,
  type CreationUniverseId,
  type FontPersonalityId,
  type LayoutDensityId,
  type MotionLevelId,
  type ThemeSceneCat,
  type ThemeStyleGenre,
  type ThemeUniverseItem,
} from '../data/themeUniverse';
import {
  buildDesignTokensOutput,
  buildFullLaunchBundle,
  buildLaunchChecklist,
  buildShareRecipeUrl,
  buildSitePrd,
  buildSiteSkillPack,
  buildStepByStepPrompts,
  CURATED_RECIPE_SKILL_SLUGS,
  DENSITY_LABELS,
  detectRecipeWarnings,
  FONT_LABELS,
  getAllSkillMetas,
  getRecommendedStorageForUniverse,
  matchCompanionArticles,
  MOTION_LABELS,
  PUBLISH_MODES,
  RECIPE_AGENTS,
  RECIPE_DEPLOYS,
  resolveRecipeSkills,
  STORAGE_OPTIONS,
  type SiteRecipeState,
} from '../utils/siteRecipe';
import {
  ThemeCompareModal,
  ThemePreviewModal,
  ThemeWireframePreview,
} from './ThemeWireframePreview';
import { PublishWizardPanel } from './PublishWizardPanel';

type OutputTab = 'prd' | 'prompts' | 'tokens' | 'skills' | 'launch';

function downloadMarkdown(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function RecipeOutputConsole({
  recipe,
  onNavigate,
  onCloseDrawer,
  onOpenCommunity,
}: {
  recipe: SiteRecipeState;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  onCloseDrawer?: () => void;
  onOpenCommunity?: () => void;
}) {
  const [tab, setTab] = useState<OutputTab>('prompts');
  const [copiedState, setCopiedState] = useState<'idle' | 'content' | 'share'>('idle');

  const prdText = useMemo(() => buildSitePrd(recipe), [recipe]);
  const promptText = useMemo(() => buildStepByStepPrompts(recipe), [recipe]);
  const tokensText = useMemo(() => buildDesignTokensOutput(recipe), [recipe]);
  const skillPackText = useMemo(() => buildSiteSkillPack(recipe), [recipe]);
  const launchText = useMemo(() => buildLaunchChecklist(recipe), [recipe]);
  const companionArticles = useMemo(() => matchCompanionArticles(recipe), [recipe]);
  const warnings = useMemo(() => detectRecipeWarnings(recipe), [recipe]);

  const activeText =
    tab === 'prd'
      ? prdText
      : tab === 'prompts'
        ? promptText
        : tab === 'tokens'
          ? tokensText
          : tab === 'skills'
            ? skillPackText
            : launchText;

  const theme = getThemeById(recipe.themeId);
  const palette = theme.palettes[recipe.paletteIndex] || theme.palettes[0];
  const deploy = RECIPE_DEPLOYS.find((d) => d.id === recipe.deployId) || RECIPE_DEPLOYS[0];

  const handleCopy = async (text: string, kind: 'content' | 'share') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(kind);
      window.setTimeout(() => setCopiedState('idle'), 2000);
    } catch {
      setCopiedState('idle');
    }
  };

  const handleDownloadCurrent = () => {
    const safeName = (recipe.siteName.trim() || 'my-ai-site').replace(/[\\/:*?"<>|\s]+/g, '-');
    downloadMarkdown(`${safeName}-${tab}.md`, activeText);
  };

  const handleDownloadFullBundle = () => {
    const safeName = (recipe.siteName.trim() || 'my-ai-site').replace(/[\\/:*?"<>|\s]+/g, '-');
    downloadMarkdown(`${safeName}-起飞包-完整版.md`, buildFullLaunchBundle(recipe));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg bg-[#0B111A] text-dark-on-surface border border-dark-primary/35 overflow-hidden flex flex-col">
        {/* Console Header */}
        <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-mono text-[11px] text-dark-secondary">
              5-PIECE LAUNCH KIT · 7 步起飞包已实时生成
            </div>
            <div className="font-title text-title-sm text-white truncate mt-0.5 flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-sm border border-white/25 shrink-0"
                style={{ backgroundColor: palette.accent }}
              />
              <span className="truncate">
                {theme.name} · {palette.label} · {recipe.skillSlugs.length} 动效 · {recipe.blockIds.length} 积木
              </span>
            </div>
          </div>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="关闭配方抽屉"
              className="w-7 h-7 rounded flex items-center justify-center text-dark-on-surface-variant hover:text-white hover:bg-white/10"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </div>

        {/* Compatibility Warnings inside Console */}
        {warnings.length > 0 && (
          <div className="px-4 py-2 bg-white/[0.04] border-b border-white/10 flex flex-col gap-1">
            {warnings.slice(0, 2).map((w, idx) => (
              <div
                key={idx}
                className={`font-body text-[11px] leading-snug ${
                  w.level === 'warn' ? 'text-amber-300' : 'text-dark-secondary'
                }`}
              >
                {w.level === 'warn' ? '⚠ ' : '· '}
                {w.message}
              </div>
            ))}
          </div>
        )}

        {/* 5-Tab Launch Kit Strip */}
        <div
          role="tablist"
          aria-label="5 件套起飞包文档切换"
          className="px-2.5 pt-2 flex items-center gap-1 border-b border-white/10 bg-black/25 overflow-x-auto"
        >
          {(
            [
              { id: 'prompts', label: '分步 Prompt' },
              { id: 'prd', label: 'PRD.md' },
              { id: 'tokens', label: '设计 Tokens' },
              { id: 'skills', label: `SKILL (${recipe.skillSlugs.length})` },
              { id: 'launch', label: '上线清单' },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`px-2.5 py-1.5 rounded-t font-label text-label-sm whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                  active
                    ? 'text-white border-dark-secondary bg-white/5'
                    : 'text-dark-on-surface-variant border-transparent hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Content Viewport */}
        <div className="p-4 max-h-[390px] overflow-y-auto">
          <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-dark-on-surface/95">
            {activeText}
          </pre>
        </div>

        {/* Primary Action Footer */}
        <div className="px-4 py-3 border-t border-white/10 bg-black/30 flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(activeText, 'content')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-dark-primary text-dark-on-primary hover:opacity-90 font-label text-label-sm whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {copiedState === 'content' ? 'check' : 'content_copy'}
                </span>
                <span>{copiedState === 'content' ? '已复制' : '复制当前件'}</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadCurrent}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-white/20 text-white hover:bg-white/10 font-label text-label-sm whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  download
                </span>
                <span>下载本件</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadFullBundle}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-dark-secondary/50 text-dark-secondary hover:bg-dark-secondary/10 font-label text-label-sm whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  inventory_2
                </span>
                <span>打包下载 5 件套</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-[11px]">
            <span className="font-mono text-dark-on-surface-variant truncate">
              部署：{deploy.name}
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(buildShareRecipeUrl(recipe), 'share')}
                className="inline-flex items-center gap-1 text-dark-secondary hover:underline whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  {copiedState === 'share' ? 'check' : 'share'}
                </span>
                <span>{copiedState === 'share' ? '已复制链接' : '分享配方'}</span>
              </button>
              {onOpenCommunity && (
                <button
                  type="button"
                  onClick={onOpenCommunity}
                  className="text-white/85 hover:text-white hover:underline whitespace-nowrap"
                >
                  邀请一起玩 →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Contextual Companion Reading */}
      <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-title text-title-sm text-light-on-surface">
            边做边读 · 为你匹配 3 篇灵感文章
          </span>
          <span className="font-mono text-[11px] text-light-on-surface-variant">
            丰富思想
          </span>
        </div>
        <div className="flex flex-col divide-y divide-light-outline-variant/75">
          {companionArticles.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => {
                onCloseDrawer?.();
                onNavigate(art.page, art.subMenu, art.anchor);
              }}
              className="py-2.5 first:pt-1 last:pb-0.5 text-left group flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="font-mono text-[11px] text-light-secondary">{art.tag}</div>
                <div className="font-title text-title-sm text-light-on-surface group-hover:text-light-primary transition-colors line-clamp-1 mt-0.5">
                  {art.title}
                </div>
                <p className="font-body text-label-md text-light-on-surface-variant line-clamp-1 mt-0.5">
                  {art.reason}
                </p>
              </div>
              <span
                className="material-symbols-outlined text-title-sm text-light-primary mt-1 shrink-0"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function RecipeDrawer({
  open,
  recipe,
  onClose,
  onNavigate,
  onRemoveSkill,
  onOpenCommunity,
}: {
  open: boolean;
  recipe: SiteRecipeState;
  onClose: () => void;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  onRemoveSkill: (slug: string) => void;
  onOpenCommunity?: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedSkills = resolveRecipeSkills(recipe.skillSlugs);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="我的 7 步起飞包抽屉"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex justify-end bg-light-scrim/45 backdrop-blur-[1px]"
    >
      <div className="w-full max-w-2xl h-full overflow-y-auto bg-light-surface border-l border-light-outline-variant shadow-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-light-outline-variant">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              我的 7 步建站起飞包
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              所有选择已自动本地保存，随时复制分步剧本、PRD 或分享给朋友二创。
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('home', 'site-builder', 'section-site-builder');
            }}
            className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-primary whitespace-nowrap shrink-0"
          >
            回首页修改 7 步
          </button>
        </div>

        {selectedSkills.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
              已选动效：
            </span>
            {selectedSkills.map((s) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => onRemoveSkill(s.slug)}
                title="点击移出配方"
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-error text-light-on-surface font-mono text-[11px] whitespace-nowrap"
              >
                <span>{s.name.replace(/ Skill$/i, '')}</span>
                <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                  close
                </span>
              </button>
            ))}
          </div>
        )}

        <RecipeOutputConsole
          recipe={recipe}
          onNavigate={onNavigate}
          onCloseDrawer={onClose}
          onOpenCommunity={onOpenCommunity}
        />
      </div>
    </div>
  );
}

export function SiteRecipeBuilder({
  recipe,
  onChange,
  onToggleSkill,
  onNavigate,
  onOpenDrawer,
  onOpenCommunity,
}: {
  recipe: SiteRecipeState;
  onChange: (next: SiteRecipeState) => void;
  onToggleSkill: (slug: string) => void;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  onOpenDrawer: () => void;
  onOpenCommunity: () => void;
}) {
  const [sceneFilter, setSceneFilter] = useState<ThemeSceneCat>('all');
  const [styleFilter, setStyleFilter] = useState<ThemeStyleGenre>('all');
  const [universeFilterOnly, setUniverseFilterOnly] = useState<boolean>(false);
  const [visibleThemeCount, setVisibleThemeCount] = useState<number>(9);
  const [previewTheme, setPreviewTheme] = useState<ThemeUniverseItem | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState<boolean>(false);
  const [blockFilter, setBlockFilter] = useState<'all' | 'family' | 'practical' | 'growth'>('all');

  const curatedSkills = useMemo(() => {
    const all = getAllSkillMetas();
    const bySlug = new Map(all.map((s) => [s.slug, s]));
    return CURATED_RECIPE_SKILL_SLUGS.map((slug) => bySlug.get(slug)).filter(
      (item): item is NonNullable<typeof item> => Boolean(item)
    );
  }, []);

  const extraSelectedSkills = useMemo(() => {
    const curatedSet = new Set(CURATED_RECIPE_SKILL_SLUGS);
    return resolveRecipeSkills(recipe.skillSlugs.filter((slug) => !curatedSet.has(slug)));
  }, [recipe.skillSlugs]);

  const filteredThemes = useMemo(() => {
    return THEME_UNIVERSE.filter((t) => {
      const uniOk = !universeFilterOnly || t.universe === recipe.creationType;
      const sceneOk = sceneFilter === 'all' || t.scene === sceneFilter;
      const styleOk = styleFilter === 'all' || t.style === styleFilter;
      return uniOk && sceneOk && styleOk;
    });
  }, [universeFilterOnly, recipe.creationType, sceneFilter, styleFilter]);

  const visibleThemes = filteredThemes.slice(0, visibleThemeCount);
  const recommendedStorageId = getRecommendedStorageForUniverse(recipe.creationType);

  const selectUniverse = (universeId: CreationUniverseId) => {
    const meta = CREATION_UNIVERSES.find((u) => u.id === universeId);
    if (!meta) return;
    const defaultTheme = getThemeById(meta.defaultThemeId);
    onChange({
      ...recipe,
      creationType: universeId,
      siteName: meta.defaultSiteName,
      siteGoal: meta.defaultGoal,
      themeId: defaultTheme.id,
      paletteIndex: 0,
      fontStyle: defaultTheme.defaultFont,
      density: defaultTheme.defaultDensity,
      motionLevel: defaultTheme.defaultMotion,
      skillSlugs: [...defaultTheme.recommendedSkills],
      blockIds: [...meta.defaultBlocks],
      storageId: getRecommendedStorageForUniverse(universeId),
    });
    setSceneFilter('all');
    setStyleFilter('all');
    setUniverseFilterOnly(false);
  };

  const applyThemeChoice = (
    themeId: string,
    paletteIndex = 0,
    fontOverride?: FontPersonalityId
  ) => {
    const theme = getThemeById(themeId);
    onChange({
      ...recipe,
      themeId: theme.id,
      paletteIndex,
      fontStyle: fontOverride || theme.defaultFont,
      density: theme.defaultDensity,
      motionLevel: theme.defaultMotion,
    });
  };

  const handleRandomTheme = () => {
    const pool = filteredThemes.length > 0 ? filteredThemes : THEME_UNIVERSE;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    const randPalette = Math.floor(Math.random() * pick.palettes.length);
    applyThemeChoice(pick.id, randPalette);
  };

  const toggleCompare = (themeId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(themeId)) return prev.filter((id) => id !== themeId);
      if (prev.length >= 3) return prev;
      return [...prev, themeId];
    });
  };

  const toggleBlock = (blockId: string) => {
    const exists = recipe.blockIds.includes(blockId);
    const next = exists
      ? recipe.blockIds.filter((id) => id !== blockId)
      : [...recipe.blockIds, blockId].slice(0, 10);
    onChange({ ...recipe, blockIds: next });
  };

  const toggleWizardStep = (stepId: string) => {
    const exists = recipe.completedWizardSteps.includes(stepId);
    const next = exists
      ? recipe.completedWizardSteps.filter((id) => id !== stepId)
      : [...recipe.completedWizardSteps, stepId];
    onChange({ ...recipe, completedWizardSteps: next });
  };

  const filteredBlocks =
    blockFilter === 'all'
      ? FEATURE_BLOCKS
      : FEATURE_BLOCKS.filter((b) => b.group === blockFilter);

  const currentTheme = getThemeById(recipe.themeId);

  return (
    <section
      id="section-site-builder"
      aria-label="7 步零基础 AI 造物发射台"
      className="flex flex-col gap-5 scroll-mt-24"
    >
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-light-outline-variant pb-4">
        <div>
          <div className="font-mono text-[11px] text-light-secondary">
            7-STEP AI CREATION LAUNCHPAD · 第一次用 AI 做东西的首选起点
          </div>
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface mt-0.5">
            7 步零基础 AI 造物发射台
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            从 <strong>个人 IP / 家庭娱乐 / 亲子游戏 / 商业官网</strong> 到 <strong>28×3 套样板主题</strong>、<strong>GitHub 上传与免费 VPS</strong>，右侧实时打包 5 件套起飞包。
          </p>
        </div>
        <div className="flex items-center gap-2">
          {compareIds.length > 0 && (
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="px-3 py-1.5 rounded bg-light-secondary text-white font-label text-label-sm whitespace-nowrap shrink-0"
            >
              主题 PK 对比 ({compareIds.length}/3)
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCommunity}
            className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-primary whitespace-nowrap shrink-0"
          >
            邀请朋友一起玩
          </button>
        </div>
      </header>

      {/* Main Split: 7 cols 7-Step Studio + 5 cols Sticky 5-Piece Output Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* === STEP 01: 选风格（6 大作品宇宙 + 28 套主题 × 3 配色 = 84 种样板）=== */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">
                <span className="font-mono text-light-primary mr-2">01</span>
                选风格：你想造什么 & 逛主题宇宙（28 套 × 3 配色）
              </h3>
              <button
                type="button"
                onClick={handleRandomTheme}
                className="inline-flex items-center gap-1 font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  casino
                </span>
                <span>随机灵光一现</span>
              </button>
            </div>

            {/* 6 Creation Universes */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {CREATION_UNIVERSES.map((u) => {
                const active = recipe.creationType === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => selectUniverse(u.id)}
                    aria-pressed={active}
                    className={`text-left p-2.5 rounded-md border transition-colors flex flex-col gap-1 ${
                      active
                        ? 'border-light-primary bg-light-primary/5 ring-1 ring-light-primary/25'
                        : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary/60'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`material-symbols-outlined text-[16px] ${
                          active ? 'text-light-primary' : 'text-light-secondary'
                        }`}
                        aria-hidden="true"
                      >
                        {u.icon}
                      </span>
                      <span className="font-title text-label-lg text-light-on-surface truncate">
                        {u.shortLabel}
                      </span>
                    </div>
                    <span className="font-body text-[11px] text-light-on-surface-variant line-clamp-1">
                      {u.examples}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Site Name & Goal Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-1">
              <input
                type="text"
                aria-label="作品名称"
                value={recipe.siteName}
                onChange={(e) => onChange({ ...recipe, siteName: e.target.value.slice(0, 48) })}
                placeholder="作品名称（如：小橙子成长纪念馆）"
                className="sm:col-span-4 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <input
                type="text"
                aria-label="一句话想法"
                value={recipe.siteGoal}
                onChange={(e) => onChange({ ...recipe, siteGoal: e.target.value.slice(0, 140) })}
                placeholder="一句话描述你想做成什么样..."
                className="sm:col-span-8 px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant text-body-sm text-light-on-surface focus:border-light-primary focus:outline-none"
              />
            </div>

            {/* Filter Bar: 12 Scenes + 16 Aesthetic Genres */}
            <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/75">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setUniverseFilterOnly((v) => !v)}
                  className={`px-2.5 py-1 rounded text-[11px] font-label whitespace-nowrap border transition-colors ${
                    universeFilterOnly
                      ? 'bg-light-secondary text-white border-light-secondary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
                  }`}
                >
                  只看当前类型推荐
                </button>
                <select
                  aria-label="按场景筛选主题"
                  value={sceneFilter}
                  onChange={(e) => {
                    setSceneFilter(e.target.value as ThemeSceneCat);
                    setVisibleThemeCount(9);
                  }}
                  className="px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant text-[12px] font-body text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {THEME_SCENE_CATS.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="按审美流派筛选主题"
                  value={styleFilter}
                  onChange={(e) => {
                    setStyleFilter(e.target.value as ThemeStyleGenre);
                    setVisibleThemeCount(9);
                  }}
                  className="px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant text-[12px] font-body text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  {THEME_STYLE_GENRES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
                <span className="font-mono text-[11px] text-light-on-surface-variant ml-auto tabular-nums">
                  匹配 {filteredThemes.length} 套样板（{filteredThemes.length * 3} 种配色）
                </span>
              </div>
            </div>

            {/* 3-Column Live Theme Specimen Grid */}
            {visibleThemes.length === 0 ? (
              <div className="p-6 text-center rounded-md border border-light-outline-variant bg-light-surface-container-low/40 flex flex-col items-center gap-2">
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  当前筛选组合下暂无样板主题，点下面重置看全部 28 套。
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSceneFilter('all');
                    setStyleFilter('all');
                    setUniverseFilterOnly(false);
                  }}
                  className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  显示全部 28 套主题
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 items-stretch">
                {visibleThemes.map((t) => {
                  const active = recipe.themeId === t.id;
                  const compared = compareIds.includes(t.id);
                  const activePalIdx = active ? recipe.paletteIndex : 0;
                  return (
                    <article
                      key={t.id}
                      className={`h-full rounded-md border p-2 flex flex-col justify-between gap-2 transition-colors ${
                        active
                          ? 'border-light-primary bg-light-primary/[0.04] ring-1 ring-light-primary/25'
                          : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary/60'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewTheme(t)}
                        className="text-left w-full group"
                        aria-label={`预览主题 ${t.name}`}
                      >
                        <ThemeWireframePreview theme={t} paletteIndex={activePalIdx} />
                      </button>

                      <div className="px-0.5 flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <span className="font-title text-[13px] text-light-on-surface truncate">
                            {t.name}
                          </span>
                          <div className="flex items-center gap-0.5 shrink-0">
                            {t.palettes.map((p, idx) => (
                              <button
                                key={p.id}
                                type="button"
                                title={`切配色：${p.label}`}
                                onClick={() => applyThemeChoice(t.id, idx)}
                                className={`w-3 h-3 rounded-sm border transition-transform ${
                                  active && recipe.paletteIndex === idx
                                    ? 'border-light-on-surface scale-110'
                                    : 'border-black/15'
                                }`}
                                style={{ backgroundColor: p.accent }}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="font-body text-[11px] text-light-on-surface-variant line-clamp-1">
                          {t.tagline}
                        </p>
                      </div>

                      <div className="px-0.5 pt-1.5 border-t border-light-outline-variant/60 flex items-center justify-between gap-1.5 text-[11px]">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewTheme(t)}
                            className="font-label text-light-primary hover:underline whitespace-nowrap"
                          >
                            预览
                          </button>
                          <span aria-hidden="true" className="text-light-outline-variant">·</span>
                          <button
                            type="button"
                            onClick={() => toggleCompare(t.id)}
                            disabled={!compared && compareIds.length >= 3}
                            className={`font-label whitespace-nowrap disabled:opacity-40 ${
                              compared ? 'text-light-secondary font-semibold' : 'text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            {compared ? '已加PK' : 'PK'}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => applyThemeChoice(t.id, activePalIdx)}
                          className={`px-2 py-0.5 rounded font-label whitespace-nowrap ${
                            active
                              ? 'bg-light-primary text-light-on-primary'
                              : 'border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                          }`}
                        >
                          {active ? '已选' : '套用'}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {filteredThemes.length > visibleThemeCount ? (
              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setVisibleThemeCount((n) => n + 9)}
                  className="px-4 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-sm text-light-on-surface whitespace-nowrap"
                >
                  再看 {Math.min(9, filteredThemes.length - visibleThemeCount)} 套主题 →
                </button>
                <button
                  type="button"
                  onClick={() => setVisibleThemeCount(filteredThemes.length)}
                  className="px-3 py-1.5 rounded font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                >
                  展开全部 {filteredThemes.length} 套
                </button>
              </div>
            ) : (
              filteredThemes.length > 9 && (
                <button
                  type="button"
                  onClick={() => setVisibleThemeCount(9)}
                  className="mx-auto px-3 py-1 rounded font-label text-label-sm text-light-on-surface-variant hover:text-light-on-surface"
                >
                  收起至前 9 套
                </button>
              )
            )}

            {/* Fine-tune Knobs for Selected Theme */}
            <div className="pt-3 border-t border-light-outline-variant/75 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px]">
              <span className="font-mono text-[11px] text-light-secondary">
                换装旋钮（当前：{currentTheme.name}）：
              </span>
              <select
                aria-label="字体性格"
                value={recipe.fontStyle}
                onChange={(e) => onChange({ ...recipe, fontStyle: e.target.value as FontPersonalityId })}
                className="px-2 py-1 rounded bg-light-surface-container-low border border-light-outline-variant text-[12px]"
              >
                {(Object.keys(FONT_LABELS) as FontPersonalityId[]).map((k) => (
                  <option key={k} value={k}>
                    字体：{FONT_LABELS[k]}
                  </option>
                ))}
              </select>
              <select
                aria-label="版式密度"
                value={recipe.density}
                onChange={(e) => onChange({ ...recipe, density: e.target.value as LayoutDensityId })}
                className="px-2 py-1 rounded bg-light-surface-container-low border border-light-outline-variant text-[12px]"
              >
                {(Object.keys(DENSITY_LABELS) as LayoutDensityId[]).map((k) => (
                  <option key={k} value={k}>
                    密度：{DENSITY_LABELS[k]}
                  </option>
                ))}
              </select>
              <select
                aria-label="动效强度"
                value={recipe.motionLevel}
                onChange={(e) => onChange({ ...recipe, motionLevel: e.target.value as MotionLevelId })}
                className="px-2 py-1 rounded bg-light-surface-container-low border border-light-outline-variant text-[12px]"
              >
                {(Object.keys(MOTION_LABELS) as MotionLevelId[]).map((k) => (
                  <option key={k} value={k}>
                    动效：{MOTION_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* === STEP 02: 选样式与动效（可上线 Skill）=== */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">
                <span className="font-mono text-light-primary mr-2">02</span>
                选样式与可上线动效（多选）
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('skills', 'verified-skills', 'section-mcp-radar')}
                className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
              >
                去展厅逛全部 64 款 & 实时调参 →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {curatedSkills.map((skill) => {
                const selected = recipe.skillSlugs.includes(skill.slug);
                return (
                  <button
                    key={skill.slug}
                    type="button"
                    onClick={() => onToggleSkill(skill.slug)}
                    aria-pressed={selected}
                    className={`text-left px-3 py-2.5 rounded-md border transition-colors flex items-start justify-between gap-2.5 ${
                      selected
                        ? 'border-light-primary bg-light-primary/5'
                        : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary/60'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-title text-title-sm text-light-on-surface truncate">
                        {skill.name.replace(/ Skill$/i, '')}
                      </div>
                      <div className="font-body text-label-md text-light-on-surface-variant line-clamp-1 mt-0.5">
                        {skill.categoryLabel} · {skill.tagline}
                      </div>
                    </div>
                    <span
                      className={`w-5 h-5 rounded flex items-center justify-center shrink-0 mt-0.5 border ${
                        selected
                          ? 'bg-light-primary border-light-primary text-light-on-primary'
                          : 'border-light-outline-variant text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <span className="material-symbols-outlined text-[14px]">check</span>
                    </span>
                  </button>
                );
              })}
            </div>

            {extraSelectedSkills.length > 0 && (
              <div className="pt-2 border-t border-light-outline-variant/75 flex flex-wrap items-center gap-1.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  从展厅追加：
                </span>
                {extraSelectedSkills.map((s) => (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() => onToggleSkill(s.slug)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-light-primary/10 border border-light-primary/35 text-light-primary font-mono text-[11px] whitespace-nowrap"
                  >
                    <span>{s.name.replace(/ Skill$/i, '')}</span>
                    <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* === STEP 03: 选功能（实用 & 家庭娱乐积木）=== */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">
                <span className="font-mono text-light-primary mr-2">03</span>
                选功能积木（家庭娱乐 + 实用标配 + 传播）
              </h3>
              <div className="flex items-center gap-1 text-[11px]">
                {(
                  [
                    { id: 'all', label: '全部' },
                    { id: 'family', label: '家庭娱乐' },
                    { id: 'practical', label: '实用标配' },
                    { id: 'growth', label: '传播变现' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setBlockFilter(g.id)}
                    className={`px-2 py-0.5 rounded font-label whitespace-nowrap ${
                      blockFilter === g.id
                        ? 'bg-light-on-surface text-light-surface'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredBlocks.map((b) => {
                const selected = recipe.blockIds.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleBlock(b.id)}
                    aria-pressed={selected}
                    className={`text-left px-3 py-2 rounded-md border transition-colors flex items-start gap-2.5 ${
                      selected
                        ? 'border-light-secondary bg-light-secondary-container/25'
                        : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-secondary/60'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${
                        selected ? 'text-light-secondary' : 'text-light-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    >
                      {b.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-title text-[13px] text-light-on-surface truncate">
                          {b.name}
                        </span>
                        <span className="font-mono text-[10px] text-light-on-surface-variant shrink-0">
                          {selected ? '✓' : '+'}
                        </span>
                      </div>
                      <p className="font-body text-[11px] text-light-on-surface-variant line-clamp-1 mt-0.5">
                        {b.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* === STEP 04: 选 LLM 和 Agent === */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">
                <span className="font-mono text-light-primary mr-2">04</span>
                选 LLM 和 Agent 搭档（单选）
              </h3>
              <div className="flex items-center gap-2 font-label text-label-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('models', 'china-api', 'section-benchmark-lab')}
                  className="text-light-primary hover:underline whitespace-nowrap"
                >
                  免费模型榜
                </button>
                <span aria-hidden="true" className="text-light-outline-variant">·</span>
                <button
                  type="button"
                  onClick={() => onNavigate('agents', 'cli-agents', 'section-cli-agents')}
                  className="text-light-secondary hover:underline whitespace-nowrap"
                >
                  Agent 教程
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {RECIPE_AGENTS.map((agent) => {
                const active = recipe.agentId === agent.id;
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => onChange({ ...recipe, agentId: agent.id })}
                    aria-pressed={active}
                    className={`text-left px-3.5 py-2.5 rounded-md border transition-colors flex flex-wrap items-center justify-between gap-2 ${
                      active
                        ? 'border-light-primary bg-light-primary/5'
                        : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary/60'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-title text-title-sm text-light-on-surface">
                          {agent.name}
                        </span>
                        <span className="font-mono text-[11px] text-light-secondary">
                          {agent.tag} · {agent.modelPair}
                        </span>
                      </div>
                      <p className="font-body text-label-md text-light-on-surface-variant mt-0.5 line-clamp-1">
                        {agent.summary}
                      </p>
                    </div>
                    <span
                      className={`w-4 h-4 rounded-full border shrink-0 ${
                        active
                          ? 'border-[5px] border-light-primary bg-white'
                          : 'border-light-outline-variant bg-white'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* === STEP 05: 如何存储（按场景推荐四选一）=== */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">
                <span className="font-mono text-light-primary mr-2">05</span>
                如何存储数据（按场景推荐四选一）
              </h3>
              <span className="font-body text-label-md text-light-on-surface-variant">
                不用怕术语，看「推荐」选就行
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {STORAGE_OPTIONS.map((opt) => {
                const active = recipe.storageId === opt.id;
                const isRec = opt.id === recommendedStorageId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...recipe, storageId: opt.id })}
                    aria-pressed={active}
                    className={`text-left p-3 rounded-md border transition-colors flex flex-col gap-1.5 ${
                      active
                        ? 'border-light-primary bg-light-primary/5'
                        : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-title text-title-sm text-light-on-surface">
                        {opt.name}
                      </span>
                      {isRec && (
                        <span className="font-mono text-[10px] text-light-secondary font-semibold shrink-0 whitespace-nowrap">
                          推荐
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[11px] text-light-primary">
                      {opt.badge} · {opt.cost}
                    </div>
                    <p className="font-body text-label-md text-light-on-surface-variant line-clamp-2">
                      {opt.summary}
                    </p>
                    <div className="text-[11px] font-body text-light-on-surface-variant pt-1 border-t border-light-outline-variant/60">
                      适合：{opt.bestFor}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* === STEP 06: 是不是要发布 & 交互式 GitHub / 免费 VPS 向导 === */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-title text-title-md text-light-on-surface">
                <span className="font-mono text-light-primary mr-2">06</span>
                是不是要发布 & 如何发布（GitHub + 免费 VPS）
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('vps', 'route-lab', 'section-route-lab')}
                className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
              >
                进阶 VPS 与测速 →
              </button>
            </div>

            {/* Publish Intent Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PUBLISH_MODES.map((m) => {
                const active = recipe.publishMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...recipe,
                        publishMode: m.id,
                        deployId: m.recommendedDeploy,
                      })
                    }
                    aria-pressed={active}
                    className={`text-left p-2.5 rounded-md border transition-colors ${
                      active
                        ? 'border-light-primary bg-light-primary/5'
                        : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary/60'
                    }`}
                  >
                    <div className="font-title text-[13px] text-light-on-surface">{m.label}</div>
                    <div className="font-body text-[11px] text-light-on-surface-variant mt-0.5 line-clamp-2">
                      {m.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Specific Hosting Platform Picker */}
            {recipe.publishMode !== 'local-only' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {RECIPE_DEPLOYS.map((dep) => {
                    const active = recipe.deployId === dep.id;
                    return (
                      <button
                        key={dep.id}
                        type="button"
                        onClick={() => onChange({ ...recipe, deployId: dep.id })}
                        aria-pressed={active}
                        className={`text-left p-2.5 rounded-md border transition-colors flex flex-col gap-0.5 ${
                          active
                            ? 'border-light-primary bg-light-primary/5'
                            : 'border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary/60'
                        }`}
                      >
                        <span className="font-title text-[13px] text-light-on-surface truncate">
                          {dep.name}
                        </span>
                        <span className="font-mono text-[10px] text-light-secondary">
                          {dep.cost}
                        </span>
                        <span className="font-body text-[11px] text-light-on-surface-variant line-clamp-1 mt-0.5">
                          {dep.level}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Step-by-Step GitHub + Free VPS Wizard */}
                <PublishWizardPanel
                  deployId={recipe.deployId}
                  completedSteps={recipe.completedWizardSteps}
                  onToggleStep={toggleWizardStep}
                />
              </>
            )}

            {recipe.publishMode === 'local-only' && (
              <div className="p-3.5 rounded-md bg-light-surface-container-low border border-light-outline-variant font-body text-body-sm text-light-on-surface-variant">
                没问题！先在自己电脑运行 <code className="font-mono text-light-primary">npm run dev</code> 玩起来；等做好满意了，随时切回「要发布到公网」，就能一键拿到 GitHub 上传和免费 VPS 上线命令。
              </div>
            )}
          </div>

          {/* === STEP 07: 要不要邀请大家一起来玩 / 联系我们 === */}
          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="max-w-lg">
              <h3 className="font-title text-title-md text-light-on-surface">
                <span className="font-mono text-light-primary mr-2">07</span>
                邀请大家一起来玩 · 联系我们
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                把你搭配好的 7 步方案发给朋友打开即还原二创；也欢迎进交流群晒作品、投稿你的主题，或通过公众号与邮箱联系我们。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenCommunity}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-md whitespace-nowrap"
              >
                打开联系与群二维码 →
              </button>
            </div>
          </div>
        </div>

        {/* Sticky 5-Piece Output Console (Desktop) */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20">
          <RecipeOutputConsole
            recipe={recipe}
            onNavigate={onNavigate}
            onOpenCommunity={onOpenCommunity}
          />
        </aside>
      </div>

      {/* Mobile Floating Quick-Open Output Bar */}
      <div className="lg:hidden sticky bottom-3 z-20 px-3 py-2.5 rounded-lg bg-[#0B111A] text-white border border-dark-primary/45 shadow-xl flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[11px] text-dark-secondary">7 步起飞包已就绪</div>
          <div className="font-label text-label-sm truncate">
            {currentTheme.name} · {recipe.skillSlugs.length} 动效 · {recipe.blockIds.length} 积木
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenDrawer}
          className="px-3.5 py-1.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm whitespace-nowrap shrink-0"
        >
          查看起飞包 →
        </button>
      </div>

      {/* Modals for Live Theme Specimen Preview & Side-by-Side PK Compare */}
      <ThemePreviewModal
        theme={previewTheme}
        initialPaletteIndex={previewTheme?.id === recipe.themeId ? recipe.paletteIndex : 0}
        initialFont={previewTheme?.id === recipe.themeId ? recipe.fontStyle : previewTheme?.defaultFont}
        isCompared={previewTheme ? compareIds.includes(previewTheme.id) : false}
        compareFull={compareIds.length >= 3}
        onClose={() => setPreviewTheme(null)}
        onApply={(tId, pIdx, f) => applyThemeChoice(tId, pIdx, f)}
        onToggleCompare={toggleCompare}
      />
      <ThemeCompareModal
        compareIds={compareOpen ? compareIds : []}
        onClose={() => setCompareOpen(false)}
        onPick={(tId) => applyThemeChoice(tId, 0)}
        onRemove={(tId) => setCompareIds((prev) => prev.filter((id) => id !== tId))}
      />
    </section>
  );
}
