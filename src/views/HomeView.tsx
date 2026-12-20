import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppIcon } from '../components/AppIcon';
import type { BriefItem, PageId } from '../data/portalData';
import { filterUserOwnWeChatLinks } from '../data/originalContent';
import {
  isTemplateNew,
  SJ_STYLE_OPTIONS,
  SJ_TEMPLATES,
  type SjAisleKey,
  type SjTemplate,
} from '../data/sjGalleryData';
import type { FontPersonalityId, LayoutDensityId } from '../data/themeUniverse';
import {
  buildStepByStepPrompts,
  DEFAULT_SITE_RECIPE,
  type PublishModeId,
  type RecipeDeployId,
  type RecipeStorageId,
  type SiteRecipeState,
} from '../utils/siteRecipe';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { SiteRecipeBuilder } from '../components/SiteRecipeBuilder';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { CopyButton } from '../components/PortalUI';
import { TemplateDetailModal } from '../components/TemplateDetailModal';
import { DynamicCardCover } from '../components/DynamicCardCover';
import type { WeChatLinkEntry } from '../lib/firebase';

const AISLE_TABS: Array<{ key: SjAisleKey; label: string }> = [
  { key: 'featured', label: '精选' },
  { key: 'life-personal', label: '个人主页·工作台' },
  { key: 'family-k9', label: '家庭·K-9' },
  { key: 'business', label: '商业·餐饮' },
  { key: 'ecommerce', label: '电商零售' },
  { key: 'medical', label: '医疗健康' },
  { key: 'dashboard', label: '智慧大屏' },
  { key: 'industrial', label: '工业·B2B' },
  { key: '3d-event', label: '3D·活动' },
];

const MY_PRODUCTS = [
  {
    id: 'ai-assistant',
    name: 'AI 智能助手平台',
    icon: 'smart_toy',
    cover: '/assets/products/ai-assistant-home.png',
    desc: '面向团队与业务场景的多模型对话、知识检索与流程协同工作台。',
    note: '私有化演示环境 · 联系获取体验',
  },
  {
    id: 'ehr-platform',
    name: 'EHR 电子病历工作台',
    icon: 'clinical_notes',
    cover: '',
    desc: '临床结构化病历录入、语义质控与辅助诊疗工作台。',
    note: '私有化演示环境 · 联系获取体验',
  },
  {
    id: 'appointment-platform',
    name: '智能预约挂号平台',
    icon: 'calendar_month',
    cover: '',
    desc: '多院区号源排班、患者分时段预约与智能分诊服务。',
    note: '私有化演示环境 · 联系获取体验',
  },
  {
    id: 'internet-hospital',
    name: '互联网医院服务平台',
    icon: 'local_hospital',
    cover: '',
    desc: '在线复诊、处方流转与全病程随访管理一体化系统。',
    note: '私有化演示环境 · 联系获取体验',
  },
] as const;

const K9_STAGE_FILTERS = [
  { key: 'all', label: '全部学段' },
  { key: '幼儿园', label: '幼儿园' },
  { key: '幼小衔接', label: '幼小衔接' },
  { key: '小学', label: '小学' },
  { key: '初中', label: '初中' },
] as const;

const QUIZ_QUESTIONS = [
  {
    q: '1 / 3 你最想先做出什么？',
    options: [
      { label: '给家人/孩子的相册或绘本', tplId: 'polaroid-baby' },
      { label: '帮生意接单的官网或门店页', tplId: 'pour-over-cafe' },
      { label: '炫酷的 AI 产品发布页', tplId: 'dark-ai-saas' },
      { label: '安静写作的花园或作品集', tplId: 'song-dynasty-garden' },
    ],
  },
  {
    q: '2 / 3 你更喜欢哪种视觉氛围？',
    options: [
      { label: '清爽留白、克制高级', font: 'modern' as FontPersonalityId, density: 'airy' as LayoutDensityId },
      { label: '温润人文、像杂志一样', font: 'serif' as FontPersonalityId, density: 'airy' as LayoutDensityId },
      { label: '圆润亲切、柔和好读', font: 'rounded' as FontPersonalityId, density: 'balanced' as LayoutDensityId },
      { label: '深色极客、有科技感', font: 'mono' as FontPersonalityId, density: 'compact' as LayoutDensityId },
    ],
  },
  {
    q: '3 / 3 做好以后打算给谁看？',
    options: [
      { label: '公网公开，发朋友圈/客户', publishMode: 'public-web' as PublishModeId, deployId: 'cloudflare-pages' as RecipeDeployId, storageId: 'github-json' as RecipeStorageId },
      { label: '仅家人看 / 放家里 NAS', publishMode: 'private-home' as PublishModeId, deployId: 'home-nas' as RecipeDeployId, storageId: 'self-hosted-nas' as RecipeStorageId },
      { label: '先在自己电脑上玩一玩', publishMode: 'local-only' as PublishModeId, deployId: 'github-pages' as RecipeDeployId, storageId: 'local-browser' as RecipeStorageId },
    ],
  },
];

export function HomeView({
  searchQuery,
  activeSubMenu: _activeSubMenu,
  onNavigate,
  onOpenBrief,
  onOpenCustomBrief,
  wechatLinks,
  onOpenPoolManager,
  recipe = DEFAULT_SITE_RECIPE,
  onRecipeChange,
  onToggleRecipeSkill,
  onOpenRecipeDrawer,
  onOpenCommunity,
  onClearSearch,
  expandBuilderSignal = 0,
}: {
  searchQuery: string;
  onClearSearch?: () => void;
  activeSubMenu: string;
  onNavigate: (page: PageId, subMenu?: string, anchor?: string) => void;
  onOpenBrief: (id: string) => void;
  onOpenCustomBrief: (brief: BriefItem) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
  recipe?: SiteRecipeState;
  onRecipeChange?: (next: SiteRecipeState) => void;
  onToggleRecipeSkill?: (slug: string) => void;
  onOpenRecipeDrawer?: () => void;
  onOpenCommunity?: () => void;
  expandBuilderSignal?: number;
}) {
  const [activeAisle, setActiveAisle] = useState<SjAisleKey>('featured');
  const [activeStage, setActiveStage] = useState<string>('all');
  const [activeStyle, setActiveStyle] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<SjTemplate | null>(null);
  const [previewTpl, setPreviewTpl] = useState<SjTemplate | null>(null);
  const [assemblyOpen, setAssemblyOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [showBuilder, setShowBuilder] = useState<boolean>(() => expandBuilderSignal > 0);
  const [showProducts, setShowProducts] = useState<boolean>(false);

  useEffect(() => {
    if (expandBuilderSignal > 0) {
      setShowBuilder(true);
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          document.getElementById('section-site-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      });
    }
  }, [expandBuilderSignal]);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [onlySaved, setOnlySaved] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('freellm_saved_templates_v1');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const toggleSaveTemplate = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem('freellm_saved_templates_v1', JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

// Strict quality gate: hide templates whose real bespoke covers are still pending regeneration
// so every visible homepage card strictly matches its image, title, and motion effect.
const PENDING_ARTWORK_IDS = new Set<string>([
  'internet-hospital',
  'pet-hospital',
  'ontology-device-monitor',
  'logistics-cold-chain',
  'smart-farm-iot',
  '3d-drink-menu',
  'home-renovation',
  'nori-shopify',
  '3d-loose-thread',
  'b2b-quote-deal',
  'christmas-qr-tree',
  'advent-calendar',
  // Also hidden until bespoke unique covers replace reused skill/site artwork
  'smart-factory-iot',
  'alpine-camp-booking',
  'pc-tower-launch',
]);

const VETTED_TEMPLATES = SJ_TEMPLATES.filter((t) => !PENDING_ARTWORK_IDS.has(t.id));

  const styleCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of VETTED_TEMPLATES) {
      map[t.style] = (map[t.style] || 0) + 1;
    }
    return map;
  }, []);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = VETTED_TEMPLATES.filter((t) => {
      if (onlySaved && !savedSet.has(t.id)) return false;
      // On default Featured tab, show ALL templates ordered with curated featured items first so infinite scroll loads the entire gallery seamlessly
      if (!q && !onlySaved && activeAisle !== 'featured') {
        if (t.aisle !== activeAisle) return false;
      }
      if (!q && activeAisle === 'family-k9' && activeStage !== 'all') {
        const hay = `${t.gradeStage || ''} ${t.tags.join(' ')} ${t.title}`;
        if (!hay.includes(activeStage)) return false;
      }
      if (activeStyle !== 'all' && t.style !== activeStyle) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.shortTitle.toLowerCase().includes(q) ||
        t.style.toLowerCase().includes(q) ||
        t.sceneLabel.toLowerCase().includes(q) ||
        t.featureLabel.toLowerCase().includes(q) ||
        (t.gradeStage || '').toLowerCase().includes(q) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
    if (!q && activeAisle === 'featured') {
      return [...list].sort(
        (a, b) =>
          Number(isTemplateNew(b)) - Number(isTemplateNew(a)) ||
          Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      );
    }
    return list;
  }, [activeAisle, activeStage, activeStyle, searchQuery, onlySaved, savedSet]);

  // Reset visible window whenever filters or search change
  useEffect(() => {
    setVisibleCount(12);
  }, [activeAisle, activeStage, activeStyle, searchQuery]);

  const visibleTemplates = useMemo(
    () => filteredTemplates.slice(0, visibleCount),
    [filteredTemplates, visibleCount]
  );
  const hasMore = visibleCount < filteredTemplates.length;

  // Smooth, bulletproof infinite-scroll dynamic loading (re-observes after each batch + scroll fallback)
  useEffect(() => {
    if (!hasMore) return;
    const node = loadMoreRef.current;
    if (!node) return;

    const loadNextBatch = () => {
      setVisibleCount((prev) =>
        prev < filteredTemplates.length ? Math.min(prev + 12, filteredTemplates.length) : prev
      );
    };

    const checkAndLoad = () => {
      const rect = node.getBoundingClientRect();
      if (rect.top <= window.innerHeight + 360) {
        loadNextBatch();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            loadNextBatch();
          }
        },
        { rootMargin: '360px 0px' }
      );
      observer.observe(node);
    }

    const onScroll = () => checkAndLoad();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    // Re-check immediately in case the sentinel is already in view after the previous batch rendered
    const rafId = window.requestAnimationFrame(checkAndLoad);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      observer?.disconnect();
    };
  }, [hasMore, visibleCount, filteredTemplates.length]);

  const homeWeChatLinks = useMemo(
    () => filterUserOwnWeChatLinks(wechatLinks).filter((l) => l.channel === 'home'),
    [wechatLinks]
  );

  const applyTemplateToRecipe = (tpl: SjTemplate, paletteIdx?: number) => {
    setSelectedTemplate(tpl);
    if (onRecipeChange) {
      const nextUniverse: 'family-fun' | 'personal-ip' | 'business' | 'tool-game' =
        tpl.aisle === 'family-k9'
          ? 'family-fun'
          : tpl.aisle === 'life-personal'
          ? 'personal-ip'
          : tpl.aisle === '3d-event'
          ? 'tool-game'
          : 'business';
      const nextFont: FontPersonalityId =
        tpl.style === '暗夜电影'
          ? 'mono'
          : tpl.style === '暖调杂志' || tpl.style === '东方宋韵'
          ? 'serif'
          : tpl.style === '日系绘本'
          ? 'rounded'
          : 'modern';
      const nextDeploy: RecipeDeployId = tpl.deploy.includes('Vercel')
        ? 'vercel'
        : tpl.deploy.includes('GitHub')
        ? 'github-pages'
        : 'cloudflare-pages';
      const nextPublish: PublishModeId = tpl.privacy.includes('私密')
        ? 'private-home'
        : 'public-web';
      const nextStorage: RecipeStorageId = tpl.privacy.includes('私密')
        ? 'self-hosted-nas'
        : 'github-json';
      onRecipeChange({
        ...recipe,
        creationType: nextUniverse,
        themeId: tpl.recipeThemeId,
        paletteIndex: typeof paletteIdx === 'number' ? paletteIdx : 0,
        fontStyle: nextFont,
        density: tpl.aisle === 'dashboard' || tpl.aisle === 'industrial' ? 'compact' : 'airy',
        motionLevel: tpl.effectsCount >= 3 ? 'lively' : 'smooth',
        siteName: tpl.shortTitle.slice(0, 16),
        siteGoal: tpl.prompt,
        skillSlugs: tpl.recommendedSkills.slice(0, 4),
        storageId: nextStorage,
        publishMode: nextPublish,
        deployId: nextDeploy,
        selectedTemplateId: tpl.id,
        selectedTemplateTitle: tpl.shortTitle,
      });
    }
  };

  const handleRandomPick = () => {
    const pool = filteredTemplates.length > 0 ? filteredTemplates : VETTED_TEMPLATES;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setPreviewTpl(next);
  };

  const handleQuizSelect = (idx: number) => {
    const q = QUIZ_QUESTIONS[quizStep];
    const opt = q.options[idx];
    if (quizStep === 0 && 'tplId' in opt) {
      const tpl = SJ_TEMPLATES.find((t) => t.id === opt.tplId);
      if (tpl) applyTemplateToRecipe(tpl);
    } else if (quizStep === 1 && 'font' in opt && onRecipeChange) {
      onRecipeChange({ ...recipe, fontStyle: opt.font, density: opt.density });
    } else if (quizStep === 2 && 'publishMode' in opt && onRecipeChange) {
      onRecipeChange({
        ...recipe,
        publishMode: opt.publishMode,
        deployId: opt.deployId,
        storageId: opt.storageId,
      });
    }

    if (quizStep < QUIZ_QUESTIONS.length - 1) {
      setQuizStep((s) => s + 1);
    } else {
      setQuizOpen(false);
      setQuizStep(0);
      onOpenRecipeDrawer?.();
    }
  };

  const livePromptPreview = useMemo(() => buildStepByStepPrompts(recipe), [recipe]);

  return (
    <div className="flex flex-col gap-8">
      {/* Ultra-compact gallery header — zero clutter, immediately showcases Row 1 */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
        <div className="flex flex-col gap-1 min-w-0">
          <h1 className="font-headline text-[26px] leading-[1.2] md:text-[34px] font-semibold text-slate-900 tracking-tight text-balance">
            先喜欢上一个样子，再把它变成你的。
          </h1>
          <p className="text-sm text-slate-500">
            精选 12 套高频可交互样板，按分类浏览共 {VETTED_TEMPLATES.length} 套图文逐一核验模板，点开即可在线体验并复制同款提示词。
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setQuizStep(0);
              setQuizOpen(true);
            }}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/90 border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-400 transition-colors whitespace-nowrap"
          >
            <AppIcon name="help_outline" className="text-[15px]" />
            <span>帮我挑</span>
          </button>
          <button
            type="button"
            onClick={handleRandomPick}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <AppIcon name="shuffle" className="text-[15px]" />
            <span>随便看看</span>
          </button>
        </div>
      </section>

      {/* Clean category bar matching reference screenshot */}
      <section
        id="gallery"
        aria-label="灵感分类筛选"
        className="flex flex-col gap-2.5 scroll-mt-20"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {AISLE_TABS.map((tab) => {
              const active = activeAisle === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveAisle(tab.key);
                    if (tab.key !== 'family-k9') setActiveStage('all');
                  }}
                  className={`px-3.5 py-1.5 rounded-lg text-[13.5px] transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-200/85 text-slate-950 font-semibold'
                      : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setOnlySaved((v) => !v)}
              aria-pressed={onlySaved}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap tabular-nums ${
                onlySaved
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-white/90 border-slate-200 text-slate-600 hover:text-slate-950'
              }`}
            >
              <AppIcon
                name="star"
                className={`text-[15px] ${
                  onlySaved ? 'text-amber-500 fill-amber-400' : 'text-slate-400'
                }`}
              />
              <span>收藏{savedIds.length > 0 ? ` (${savedIds.length})` : ''}</span>
            </button>

            <select
              aria-label="按审美流派筛选"
              value={activeStyle}
              onChange={(e) => setActiveStyle(e.target.value)}
              className="w-fit px-3 py-1.5 rounded-lg bg-white/90 border border-slate-200 text-xs font-medium text-slate-700 focus:border-slate-400 focus:ring-0 shrink-0 tabular-nums"
            >
              <option value="all">全部风格 ({VETTED_TEMPLATES.length})</option>
              {SJ_STYLE_OPTIONS.map((style) => (
                <option key={style} value={style}>
                  {style} ({styleCounts[style] || 0})
                </option>
              ))}
            </select>
          </div>
        </div>

        {searchQuery.trim() && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg bg-light-primary/5 border border-light-primary/20 text-xs text-slate-700">
            <span className="tabular-nums">
              当前搜索：<strong className="font-semibold text-light-primary">「{searchQuery.trim()}」</strong> · 共匹配 {filteredTemplates.length} 套模板
            </span>
            <button
              type="button"
              onClick={() => onClearSearch?.()}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-slate-200 hover:border-light-primary text-slate-700 hover:text-light-primary font-medium whitespace-nowrap"
            >
              <span>清除搜索</span>
              <span aria-hidden="true">×</span>
            </button>
          </div>
        )}

        {activeStyle !== 'all' && !searchQuery.trim() && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-slate-600">
            <span className="tabular-nums">
              {activeAisle === 'featured'
                ? `已跨全部分类筛选「${activeStyle}」风格 · 共 ${filteredTemplates.length} 套`
                : `当前分类下「${activeStyle}」风格 · 共 ${filteredTemplates.length} 套（全部共 ${styleCounts[activeStyle] || 0} 套）`}
            </span>
            <button
              type="button"
              onClick={() => setActiveStyle('all')}
              className="text-slate-700 underline underline-offset-4 hover:text-slate-950 font-medium whitespace-nowrap"
            >
              清除风格筛选
            </button>
          </div>
        )}

        {/* Sub-filter shown only inside Family K-9 tab */}
        {activeAisle === 'family-k9' && (
          <div className="flex flex-wrap items-center gap-1.5 pl-0.5">
            {K9_STAGE_FILTERS.map((st) => {
              const active = activeStage === st.key;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setActiveStage(st.key)}
                  className={`px-3 py-1 rounded-full text-xs transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-white font-semibold'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-light-primary/60'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Clean 4-Column Infinite-Scroll Gallery Grid (Manus-grade hairline borders + ruler-aligned tags) */}
      <section aria-label="场景模板作品画廊" className="-mx-2 px-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-7 items-start">
        {visibleTemplates.map((tpl, idx) => {
          const isPicked = selectedTemplate?.id === tpl.id;
          const isNew = idx < 6 && isTemplateNew(tpl);
          const isSaved = savedSet.has(tpl.id);
          const isFeaturedStar = tpl.featuredBadge === '编辑精选' && !isNew;
          return (
            <article
              key={tpl.id}
              onClick={() => setPreviewTpl(tpl)}
              onMouseEnter={() => setHoveredCardId(tpl.id)}
              onMouseLeave={() => setHoveredCardId((prev) => (prev === tpl.id ? null : prev))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPreviewTpl(tpl);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`查看 ${tpl.title} 详情`}
              className="group flex flex-col gap-2 cursor-pointer focus:outline-none"
            >
              <div
                className={`relative aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200/70 transition-all duration-300 ease-out ${
                  isPicked
                    ? 'ring-2 ring-light-primary shadow-md'
                    : 'shadow-[0_0_0_0.5px_rgba(15,23,42,0.10)] group-hover:shadow-[0_8px_24px_rgba(15,23,42,0.10)] group-focus-visible:ring-2 group-focus-visible:ring-light-primary'
                }`}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] text-slate-400 animate-pulse"
                >
                  预览加载中...
                </div>
                <div className="relative z-[1] w-full h-full">
                  <DynamicCardCover template={tpl} hovered={hoveredCardId === tpl.id} eager={idx < 4} />
                </div>

                {/* Interactive Favorite / Star button (visible on hover/focus or when saved) */}
                <button
                  type="button"
                  aria-label={isSaved ? `取消收藏 ${tpl.shortTitle}` : `收藏 ${tpl.shortTitle}`}
                  title={isSaved ? '取消收藏' : '收藏模板'}
                  onClick={(e) => toggleSaveTemplate(e, tpl.id)}
                  className={`absolute top-2 left-2 z-20 inline-flex items-center justify-center w-7 h-7 rounded-full backdrop-blur-md shadow-sm transition-all duration-200 ${
                    isSaved
                      ? 'bg-slate-950/75 text-amber-400 opacity-100 scale-100'
                      : 'bg-slate-950/45 text-white/90 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-slate-950/75 hover:text-amber-300'
                  }`}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="w-3.5 h-3.5 shrink-0"
                    fill={isSaved ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.3l-5.8 3.07 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z" />
                  </svg>
                </button>

                {isNew && (
                  <span
                    title={tpl.publishedAt ? `上线日期：${tpl.publishedAt}（7 天内自动标记）` : '本周新上线'}
                    className="pointer-events-none absolute top-2 right-2 z-20 inline-flex items-center px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold tracking-wider leading-none shadow-sm"
                  >
                    NEW
                  </span>
                )}

                {isFeaturedStar && (
                  <span
                    title={tpl.featuredBadge || '精选'}
                    aria-label={tpl.featuredBadge || '精选'}
                    className="pointer-events-none absolute top-2 right-2 z-20 inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-950/45 backdrop-blur-md shadow-sm"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-3.5 h-3.5 text-amber-400 shrink-0"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M12 2.5l2.9 5.88 6.49.94-4.7 4.58 1.11 6.47L12 17.3l-5.8 3.07 1.11-6.47-4.7-4.58 6.49-.94L12 2.5z" />
                    </svg>
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1 px-0.5">
                <h2 className="font-title text-[14px] font-semibold leading-[20px] text-slate-900 group-hover:underline group-hover:decoration-1 group-hover:underline-offset-2 transition-colors truncate">
                  {tpl.shortTitle}
                </h2>
                <div className="flex h-6 flex-wrap items-start gap-x-1 gap-y-2 overflow-hidden">
                  {tpl.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex h-5 shrink-0 items-center rounded-[6px] border border-black/10 px-1.5 text-[11px] text-slate-500 leading-none"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}

        {filteredTemplates.length === 0 && (
          <div className="col-span-full py-12 rounded-xl border border-dashed border-slate-300 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-slate-500">
              {activeStyle !== 'all' && (styleCounts[activeStyle] || 0) > 0
                ? `当前分类下暂无「${activeStyle}」风格模板，其他分类中共有 ${styleCounts[activeStyle]} 套。`
                : '没有找到匹配当前筛选条件的模板。'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {activeStyle !== 'all' && (styleCounts[activeStyle] || 0) > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveAisle('featured')}
                  className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  查看全部 {styleCounts[activeStyle]} 套「{activeStyle}」模板
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveAisle('featured');
                  setActiveStage('all');
                  setActiveStyle('all');
                }}
                className="px-4 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:border-slate-500 transition-colors"
              >
                重置筛选
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Infinite-Scroll Sentinel / Load More Status */}
      {filteredTemplates.length > 0 && (
        <div
          ref={loadMoreRef}
          className="flex flex-col items-center justify-center gap-3 py-4 text-center"
        >
          {hasMore ? (
            <>
              <div className="inline-flex items-center gap-2 text-xs text-slate-500">
                <span className="w-2 h-2 rounded-full bg-light-primary/70 animate-pulse" aria-hidden="true" />
                <span>
                  正在展示 {visibleTemplates.length} / {filteredTemplates.length} 套模板 · 可点击下方按钮或下拉继续加载
                </span>
              </div>
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => Math.min(prev + 12, filteredTemplates.length))}
                className="px-5 py-2 rounded-full border border-sj-outline-variant bg-white text-xs font-semibold text-slate-700 hover:border-light-primary hover:text-light-primary transition-colors shadow-sm"
              >
                立即加载更多（剩余 {filteredTemplates.length - visibleTemplates.length} 套）
              </button>
            </>
          ) : (
            <p className="text-xs text-slate-500">
              已加载全部 {filteredTemplates.length} 套创意网页模板 · 点击任意卡片即可实时互动体验
            </p>
          )}
        </div>
      )}

      {/* Preserved Existing Section 1: 进阶 7 步选配台（可展开完整版 SiteRecipeBuilder） */}
      <section
        id="section-site-builder"
        className="rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant p-6 flex flex-col gap-4 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              想精细定制？展开完整 7 步建站选配台
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              包含主题色板切换、功能积木勾选、AI 搭档与存储策略配置，与右上角「我的起飞包」实时同步。
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBuilder((v) => !v)}
            className="px-4 py-2 rounded-lg border border-light-primary text-light-primary font-label text-label-md hover:bg-sj-primary-container/40 whitespace-nowrap shrink-0"
          >
            {showBuilder ? '收起完整选配台' : '展开完整选配台'}
          </button>
        </div>

        {showBuilder && onRecipeChange && onToggleRecipeSkill && onOpenRecipeDrawer && onOpenCommunity && (
          <div className="pt-4 border-t border-sj-outline-variant">
            <SiteRecipeBuilder
              recipe={recipe}
              onChange={onRecipeChange}
              onToggleSkill={onToggleRecipeSkill}
              onOpenDrawer={onOpenRecipeDrawer}
              onOpenCommunity={onOpenCommunity}
              onNavigate={onNavigate}
            />
          </div>
        )}
      </section>

      {/* 作者自研行业系统案例（默认折叠，移出首屏且不暴露裸 IP HTTPS 链接） */}
      <section
        id="section-my-products"
        aria-label="作者自研行业系统案例"
        className="rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant p-5 flex flex-col gap-4 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline text-lg font-semibold text-slate-900">作者自研行业系统案例（4 款）</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-mono text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                私有化演示环境 · 联系体验
              </span>
            </div>
            <p className="font-body text-xs text-slate-500">
              覆盖 AI 智能助手、EHR 电子病历、预约挂号与互联网医院系统；部署于独立私有环境，避免浏览器证书告警，欢迎联系获取正式演示账号。
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-expanded={showProducts}
              onClick={() => setShowProducts((v) => !v)}
              className="px-3.5 py-1.5 rounded-lg border border-sj-outline-variant bg-white text-slate-700 font-label text-xs hover:border-light-primary hover:text-light-primary whitespace-nowrap transition-colors"
            >
              {showProducts ? '收起产品列表' : '查看 4 款行业产品'}
            </button>
            {onOpenCommunity && (
              <button
                type="button"
                onClick={onOpenCommunity}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 whitespace-nowrap transition-colors"
              >
                <AppIcon name="mail" className="text-[15px]" />
                <span>预约演示 / 合作</span>
              </button>
            )}
          </div>
        </div>

        {showProducts && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-sj-outline-variant">
            {MY_PRODUCTS.map((product) => (
              <article
                key={product.id}
                className="rounded-xl border border-sj-outline-variant bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-gradient-to-br from-slate-50 to-sky-50 border-b border-sj-outline-variant overflow-hidden">
                    {product.cover ? (
                      <img
                        src={product.cover}
                        alt={`${product.name} 界面预览`}
                        loading="lazy"
                        className="w-full h-full object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-light-primary px-3 text-center">
                        <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white border border-sj-outline-variant shadow-sm">
                          <AppIcon name={product.icon} className="text-[24px]" />
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">私有化演示系统</span>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 border border-sj-outline-variant font-mono text-[10px] text-slate-600">
                      行业案例
                    </span>
                  </div>
                  <div className="p-3 flex flex-col gap-1">
                    <h3 className="font-title text-sm font-semibold text-slate-900">{product.name}</h3>
                    <p className="font-body text-xs text-slate-600 leading-relaxed">{product.desc}</p>
                  </div>
                </div>
                <div className="px-3 py-2.5 border-t border-sj-outline-variant/70 bg-slate-50/70 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-emerald-700 font-medium">{product.note}</span>
                  {onOpenCommunity && (
                    <button
                      type="button"
                      onClick={onOpenCommunity}
                      className="text-[11px] font-semibold text-light-primary hover:underline shrink-0"
                    >
                      联系体验 →
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {homeWeChatLinks.length > 0 && (
        <section id="section-wechat-pool" className="flex flex-col gap-4 scroll-mt-20">
          <WeChatLinkGrid
            links={homeWeChatLinks.slice(0, 6)}
            searchQuery={searchQuery}
            title="主页综合公众号更新"
            subtitle="仅展示标记为「主页」频道的公众号文章"
            onOpenPoolManager={onOpenPoolManager}
          />
        </section>
      )}

      <AdSenseSlot placement="feed" slotId="home-mid-feed" />

      {/* Split-Screen Editorial Detail Modal with Live Interactive Demos */}
      <TemplateDetailModal
        template={previewTpl}
        onClose={() => setPreviewTpl(null)}
        selectedSkillSlugs={recipe.skillSlugs}
        onToggleSkill={onToggleRecipeSkill}
        onApplyTemplate={(tpl, paletteIdx) => {
          applyTemplateToRecipe(tpl, paletteIdx);
          setPreviewTpl(null);
        }}
        onOpenTakeoffPack={(tpl, paletteIdx) => {
          applyTemplateToRecipe(tpl, paletteIdx);
          setPreviewTpl(null);
          onOpenRecipeDrawer?.();
        }}
      />

      {/* Modal 1B: Live Assembly Preview */}
      {assemblyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="assembly-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAssemblyOpen(false);
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-light-scrim/45 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant shadow-2xl">
            <header className="px-6 py-4 border-b border-sj-outline-variant flex items-center justify-between gap-4">
              <h2
                id="assembly-dialog-title"
                className="font-headline text-headline-sm text-light-on-surface"
              >
                实时拼装预览
              </h2>
              <button
                type="button"
                aria-label="关闭拼装预览"
                onClick={() => setAssemblyOpen(false)}
                className="w-9 h-9 rounded hover:bg-sj-surface-low inline-flex items-center justify-center text-light-on-surface-variant"
              >
                <AppIcon name="close" className="text-[20px]" />
              </button>
            </header>
            <div className="p-6 flex flex-col gap-4">
              <pre className="p-4 rounded-xl bg-terminal-bg text-on-terminal font-mono text-mono-sm leading-relaxed overflow-auto max-h-96 whitespace-pre-wrap">
                {livePromptPreview}
              </pre>
              <div className="flex flex-wrap items-center justify-end gap-2">
                <CopyButton
                  text={livePromptPreview}
                  label="复制拼装提示词"
                  copiedLabel="已复制提示词"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary font-label text-label-md hover:opacity-92"
                />
                <button
                  type="button"
                  onClick={() => {
                    setAssemblyOpen(false);
                    onOpenRecipeDrawer?.();
                  }}
                  className="px-4 py-2 rounded-lg border border-sj-outline-variant text-light-on-surface hover:border-light-primary font-label text-label-md"
                >
                  打开完整 5 件套
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: 3-Question Reverse Quiz */}
      {quizOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="quiz-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuizOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/45 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-xl rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant shadow-2xl overflow-hidden">
            <header className="px-6 py-4 border-b border-sj-outline-variant flex items-center justify-between gap-4">
              <h2 id="quiz-dialog-title" className="font-headline text-headline-sm text-light-on-surface">
                不知道怎么说？反向问我 3 题
              </h2>
              <button
                type="button"
                aria-label="关闭问答"
                onClick={() => setQuizOpen(false)}
                className="w-9 h-9 rounded hover:bg-sj-surface-low inline-flex items-center justify-center text-light-on-surface-variant"
              >
                <AppIcon name="close" className="text-[20px]" />
              </button>
            </header>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex gap-1.5">
                {QUIZ_QUESTIONS.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 flex-1 rounded-full ${
                      idx <= quizStep ? 'bg-light-primary' : 'bg-sj-outline-variant'
                    }`}
                  />
                ))}
              </div>
              <p className="font-title text-title-lg text-light-on-surface">
                {QUIZ_QUESTIONS[quizStep].q}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {QUIZ_QUESTIONS[quizStep].options.map((opt, idx) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleQuizSelect(idx)}
                    className="p-4 rounded-xl bg-sj-surface border border-sj-outline-variant hover:border-light-primary hover:bg-sj-primary-container/30 text-left font-label text-label-md text-light-on-surface transition-colors"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
