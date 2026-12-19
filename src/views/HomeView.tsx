import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem, PageId } from '../data/portalData';
import {
  AGENT_SERIES,
  filterUserOwnWeChatLinks,
  ORIGINAL_HOME_POSTS,
  originalPostToBrief,
} from '../data/originalContent';
import {
  SJ_STYLE_OPTIONS,
  SJ_TEMPLATES,
  type SjAisleKey,
  type SjTemplate,
} from '../data/sjGalleryData';
import type { FontPersonalityId, LayoutDensityId } from '../data/themeUniverse';
import { BENCHMARK_MODELS } from '../utils/modelBenchmarks';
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
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { CopyButton } from '../components/PortalUI';
import { TemplateDetailModal } from '../components/TemplateDetailModal';
import type { WeChatLinkEntry } from '../lib/firebase';

const AISLE_TABS: Array<{ key: SjAisleKey; label: string }> = [
  { key: 'all', label: '全部' },
  { key: 'family-k9', label: '家庭·K-9' },
  { key: 'medical', label: '医疗健康' },
  { key: 'dashboard', label: '智慧大屏' },
  { key: 'industrial', label: '工业·B2B' },
  { key: 'ecommerce', label: '电商零售' },
  { key: 'business', label: '商业主业' },
  { key: 'landing', label: '落地页' },
  { key: 'design', label: '设计与工具' },
  { key: '3d', label: '3D 互动' },
];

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
}: {
  searchQuery: string;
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
}) {
  const [activeAisle, setActiveAisle] = useState<SjAisleKey>('all');
  const [activeStage, setActiveStage] = useState<string>('all');
  const [activeStyle, setActiveStyle] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<SjTemplate | null>(null);
  const [previewTpl, setPreviewTpl] = useState<SjTemplate | null>(null);
  const [assemblyOpen, setAssemblyOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [showBuilder, setShowBuilder] = useState(false);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SJ_TEMPLATES.filter((t) => {
      if (activeAisle !== 'all' && t.aisle !== activeAisle) return false;
      if (activeAisle === 'family-k9' && activeStage !== 'all') {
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
  }, [activeAisle, activeStage, activeStyle, searchQuery]);

  const ownWeChatLinks = useMemo(() => filterUserOwnWeChatLinks(wechatLinks), [wechatLinks]);

  const filteredOriginalPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ORIGINAL_HOME_POSTS;
    return ORIGINAL_HOME_POSTS.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.originLabel.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const applyTemplateToRecipe = (tpl: SjTemplate, paletteIdx?: number) => {
    setSelectedTemplate(tpl);
    if (onRecipeChange) {
      onRecipeChange({
        ...recipe,
        themeId: tpl.recipeThemeId,
        paletteIndex: typeof paletteIdx === 'number' ? paletteIdx : recipe.paletteIndex,
        siteName: tpl.shortTitle.slice(0, 16),
        siteGoal: tpl.prompt,
        skillSlugs: tpl.recommendedSkills.slice(0, 4),
      });
    }
  };

  const handleRandomPick = () => {
    const pool = filteredTemplates.length > 0 ? filteredTemplates : SJ_TEMPLATES;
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
  const radarRepos = useMemo(() => (freellmData.radar || []).slice(0, 6), []);
  const topModels = useMemo(() => BENCHMARK_MODELS.slice(0, 5), []);

  return (
    <div className="flex flex-col gap-8">
      {/* Ultra-compact gallery header — zero clutter, immediately showcases Row 1 */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
        <div className="flex flex-col gap-1 min-w-0">
          <h1 className="font-headline text-[26px] leading-[1.2] md:text-[34px] font-semibold text-slate-900 tracking-tight">
            先喜欢上一个样子，再把它变成你的。
          </h1>
          <p className="text-sm text-slate-500">
            {SJ_TEMPLATES.length} 套真实场景模板（幼儿园至初中家庭学习 + 医疗 / 大屏 / 工业 / 电商），点开即可体验动态演示与复制同款提示词。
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
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              help_outline
            </span>
            <span>帮我挑</span>
          </button>
          <button
            type="button"
            onClick={handleRandomPick}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              shuffle
            </span>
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

          <select
            aria-label="按审美流派筛选"
            value={activeStyle}
            onChange={(e) => setActiveStyle(e.target.value)}
            className="w-fit px-3 py-1.5 rounded-lg bg-white/90 border border-slate-200 text-xs font-medium text-slate-700 focus:border-slate-400 focus:ring-0 shrink-0"
          >
            <option value="all">全部风格</option>
            {SJ_STYLE_OPTIONS.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>
        </div>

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

      {/* Clean 4-Column Gallery Grid matching image_8199af68.png */}
      <section aria-label="场景模板作品画廊" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-7 items-start">
        {filteredTemplates.map((tpl) => {
          const isPicked = selectedTemplate?.id === tpl.id;
          return (
            <article
              key={tpl.id}
              onClick={() => setPreviewTpl(tpl)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setPreviewTpl(tpl);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`查看 ${tpl.title} 详情`}
              className="group flex flex-col gap-2.5 cursor-pointer focus:outline-none"
            >
              <div
                className={`relative aspect-[16/10] w-full overflow-hidden rounded-xl border bg-slate-100 transition-all duration-200 ${
                  isPicked
                    ? 'border-light-primary ring-2 ring-light-primary/35 shadow-md'
                    : 'border-black/6 shadow-[0_2px_10px_rgba(15,23,42,0.04)] group-hover:shadow-[0_10px_24px_rgba(15,23,42,0.10)] group-hover:-translate-y-0.5'
                }`}
              >
                <img
                  src={tpl.img}
                  alt={tpl.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />

                {tpl.liveDemoKind && (
                  <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-slate-950/65 text-white text-[10px] font-semibold backdrop-blur-sm">
                    <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                      play_arrow
                    </span>
                    <span>可体验</span>
                  </span>
                )}

                {tpl.featuredBadge && (
                  <span
                    className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10.5px] font-semibold backdrop-blur-sm ${
                      tpl.featuredBadge === '新'
                        ? 'bg-light-primary text-white'
                        : 'bg-slate-900/75 text-white'
                    }`}
                  >
                    {tpl.featuredBadge}
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5 px-0.5">
                <h2 className="font-title text-[15px] font-semibold text-slate-900 group-hover:text-light-primary transition-colors truncate">
                  {tpl.shortTitle}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5">
                  {tpl.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded bg-slate-100/90 text-slate-500 text-[11px] leading-tight whitespace-nowrap"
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
            <p className="text-sm text-slate-500">没有找到匹配当前筛选条件的模板。</p>
            <button
              type="button"
              onClick={() => {
                setActiveAisle('all');
                setActiveStage('all');
                setActiveStyle('all');
              }}
              className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
            >
              重置筛选
            </button>
          </div>
        )}
      </section>

      {/* Secondary Quick Portal Strip (links directly to the other 5 redesigned pages) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            page: 'skills' as PageId,
            icon: 'auto_awesome',
            kicker: '局部特效展厅',
            title: '12 款实时舞台 + 64 款交互动效',
            desc: '选好挂载位置，复制锁定提示词不改乱整站。',
          },
          {
            page: 'models' as PageId,
            icon: 'neurology',
            kicker: '免费模型雷达',
            title: '五维能力对比与国内免梯通道',
            desc: '客观比对 GPT-5 / Claude / DeepSeek / Gemini / Qwen3。',
          },
          {
            page: 'agents' as PageId,
            icon: 'smart_toy',
            kicker: 'AI 助手教程',
            title: 'Trae / Cursor / DeepSeek 接力流',
            desc: '4 步把起飞包变成能打开的成品网页。',
          },
          {
            page: 'vps' as PageId,
            icon: 'cloud_upload',
            kicker: '零成本部署',
            title: 'Cloudflare Pages / EdgeOne 上线',
            desc: '境内外托管、多国出口路由与 30 秒安全自检。',
          },
        ].map((card) => (
          <button
            key={card.page}
            type="button"
            onClick={() => onNavigate(card.page)}
            className="text-left p-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant hover:border-light-primary transition-colors flex flex-col gap-2"
          >
            <div className="flex items-center justify-between text-light-secondary">
              <span className="font-label text-label-sm">{card.kicker}</span>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                {card.icon}
              </span>
            </div>
            <h3 className="font-title text-title-md text-light-on-surface">{card.title}</h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">{card.desc}</p>
          </button>
        ))}
      </section>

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
              包含主题色板切换、功能积木勾选、AI 搭档与存储策略配置，与底部造物栏和起飞包实时同步。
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

      {/* Preserved Existing Section 2: 我的公众号与灵感专题 */}
      <section id="section-wechat-pool" className="flex flex-col gap-5 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              做站顺便读：公众号精选与原创专题
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              同步自 Cloud Firestore 与静态基线，持续沉淀零基础造物、免费模型与实战笔记。
            </p>
          </div>
          {onOpenPoolManager && (
            <button
              type="button"
              onClick={onOpenPoolManager}
              className="px-3.5 py-1.5 rounded-lg border border-light-secondary text-light-secondary font-label text-label-sm hover:bg-sj-secondary-container/40 whitespace-nowrap"
            >
              管理公众号文章池
            </button>
          )}
        </div>

        <WeChatLinkGrid
          links={ownWeChatLinks.slice(0, 6)}
          searchQuery={searchQuery}
          title="自有公众号更新"
          subtitle="点击直接阅读最新公众号长文"
          onOpenPoolManager={onOpenPoolManager}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {filteredOriginalPosts.slice(0, 3).map((post, idx) => (
            <article
              key={post.id}
              className="rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant p-5 flex flex-col justify-between gap-3 hover:border-light-primary transition-colors"
            >
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-sm text-light-secondary">
                  {post.originLabel} · {post.readMinutes} 分钟阅读
                </span>
                <h3 className="font-title text-title-md text-light-on-surface leading-snug line-clamp-2">
                  {post.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                  {post.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenCustomBrief(originalPostToBrief(post, idx))}
                className="self-start font-label text-label-sm text-light-primary hover:underline"
              >
                展开全文摘要 →
              </button>
            </article>
          ))}
        </div>

        {AGENT_SERIES.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {AGENT_SERIES.slice(0, 4).map((series) => (
              <button
                key={series.id}
                type="button"
                onClick={() => onNavigate('agents', 'cli-agents')}
                className="text-left p-4 rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant hover:border-light-primary transition-colors flex flex-col gap-1.5"
              >
                <span className="font-label text-label-sm text-light-primary">
                  专题系列 · {series.articles.length} 篇
                </span>
                <span className="font-title text-title-sm text-light-on-surface">
                  {series.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Preserved Existing Section 3: 2026-12 免费模型实测速览 + 开源雷达 */}
      <section id="section-free-board" className="grid grid-cols-1 lg:grid-cols-12 gap-6 scroll-mt-20">
        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              2026-12 免费模型实测 Top 5
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('models')}
              className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
            >
              进入模型雷达 →
            </button>
          </div>
          <div className="divide-y divide-sj-outline-variant">
            {topModels.map((m) => (
              <div key={m.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-title text-title-sm text-light-on-surface">{m.name}</span>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {m.provider} · {m.contextLabel} · {m.accessRegion === 'china' ? '国内直连' : '需出海出口'}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  {m.ttftMs}ms 首字
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          id="section-github-radar"
          className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest border border-sj-outline-variant p-6 flex flex-col gap-4 scroll-mt-20"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              高潜开源雷达
            </h2>
            <button
              type="button"
              onClick={() => onOpenBrief('mcp-ctx')}
              className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
            >
              查看精选
            </button>
          </div>
          <div className="flex flex-col gap-2.5">
            {radarRepos.map((repo, idx) => (
              <a
                key={`${repo.id}-${idx}`}
                href={repo.repo || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 rounded-lg bg-sj-surface border border-sj-outline-variant hover:border-light-primary transition-colors flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-mono text-mono-sm text-light-on-surface truncate">
                    {repo.name}
                  </div>
                  <div className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                    {repo.summary}
                  </div>
                </div>
                <span className="font-mono text-mono-sm text-light-primary shrink-0">
                  {repo.license}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <AdSenseSlot placement="feed" slotId="home-mid-feed" />
      <GeoSummaryBand page="home" />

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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/45 backdrop-blur-[2px]"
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
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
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
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  close
                </span>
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
