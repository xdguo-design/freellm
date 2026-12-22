import React, { useEffect, useMemo, useRef, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem } from '../data/portalData';
import { SKILL_EVAL_DOCS, skillEvalDocToBrief } from '../data/skillDocs';
import { ORIGINAL_HOME_POSTS, originalPostToBrief } from '../data/originalContent';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
import {
  SJ_EFFECTS,
  SJ_EFFECT_SLOTS,
  SJ_TEMPLATES,
  type SjEffectItem,
} from '../data/sjGalleryData';
import { PremiumEffectStage } from '../components/PremiumEffectStages';
import {
  AuroraMeshDemo,
  BorderBeamSpotlightDemo,
  ConstellationDemo,
  ContextCompressionDemo,
  DocxCraftDemo,
  EditorialBeforeAfterDemo,
  GlassKineticDemo,
  HologramFoilDemo,
  KineticNumberTickerDemo,
  MagneticDockDemo,
  SecurityScannerDemo,
  TextScrambleDemo,
} from '../components/SkillLiveDemos';
import {
  AudioSpectrumCanvasDemo,
  BentoTelemetryGridDemo,
  BlurTextRevealDemo,
  ConfettiBurstDemo,
  ConicBorderDemo,
  DualMarqueeDemo,
  FlipWordsDemo,
  GlitchCyberTextDemo,
  LampSpotlightDemo,
  LiquidBlobButtonDemo,
  MagneticPullButtonDemo,
  MatrixRainDemo,
  MeteorsDemo,
  OrbitingCirclesDemo,
  ShinyTextDemo,
  SkeletonBlurUpDemo,
  SonarRadarDemo,
  SplitCompareSliderDemo,
  ThreeDDepthCardDemo,
  WaveDotMatrixDemo,
  WeChatSvgAccordionDemo,
  WeChatSvgCarouselDemo,
  WeChatSvgDanmakuStampDemo,
  WeChatSvgEnvelopeDemo,
  WeChatSvgFlipLotDemo,
  WeChatSvgHotspotDemo,
  WeChatSvgScratchRevealDemo,
  WeChatSvgShutterDemo,
  WinterFrostSkatersDemo,
} from '../components/SkillExtraDemos';
import {
  CopySuccessMorphDemo,
  ElasticAccordionDemo,
  FilmGrainOverlayDemo,
  FloatingTooltipSpringDemo,
  GradientTextFlowDemo,
  GridPulseSquaresDemo,
  MaterialButtonRippleDemo,
  MorphingIconToggleDemo,
  MovingGradientBorderDemo,
  ParallaxDepthLayersDemo,
  PerspectiveRetroGridDemo,
  RadialDotFadeDemo,
  RepulsionDustDemo,
  ScrollProgressHairlineDemo,
  SectionCurtainRevealDemo,
  SharedLayoutTabPillDemo,
  ShineButtonSweepDemo,
  SplitCharHoverWaveDemo,
  StarfieldWarpDemo,
  StickyCardStackDemo,
  TypewriterCaretDemo,
  VelocitySkewGalleryDemo,
} from '../components/SkillCollectionDemos';
import {
  buildSkillMdDocument,
  buildWeChatSvgSnippet,
  TESTED_SKILL_SHOWCASES,
  WECHAT_TECH_GUIDE,
  type SkillFuncCat,
  type TestedSkillShowcase,
} from '../data/skillShowcases';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { SectionNav } from '../components/SectionNav';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { AiCodingPlayground } from '../components/AiCodingPlayground';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

export type { SkillFuncCat };

const INITIAL_BATCH_SIZE = 9;

const SJ_EFFECT_TABS: Array<{ id: 'all' | SjEffectItem['cat']; label: string }> = [
  { id: 'all', label: `全部精选 (${SJ_EFFECTS.length})` },
  { id: 'liquid', label: '液态与水波' },
  { id: 'mask', label: '遮罩与字效' },
  { id: 'interact', label: '交互反馈' },
  { id: 'ambient', label: '氛围光影' },
];

const FUNC_TABS: Array<{ id: SkillFuncCat; label: string; desc: string }> = [
  { id: 'all', label: `全部积木 (${TESTED_SKILL_SHOWCASES.length})`, desc: `首屏按需加载 9 款，扩展至 ${TESTED_SKILL_SHOWCASES.length} 款依然流畅` },
  { id: 'shader', label: '物理与粒子', desc: '星图连线 / 流星 / 星空穿梭 / 斥力微尘 / 纸屑 / 字符雨 / 雷达 / 频谱' },
  { id: 'material', label: '光影与边框', desc: '全息箔 / 玻璃 / 极光 / 流光按钮 / 旋转渐变框 / 3D 透视网格 / 胶片噪点' },
  { id: 'motion', label: '文字与微交互', desc: 'Dock / 解码 / 渐变字 / 打字机 / 逐字波浪 / 滑动指示器 / 水波按钮 / 折叠' },
  { id: 'scroll', label: '滚动与视差', desc: '顶部进度线 / 三层视差 / 堆叠卡片 / 双轨跑马灯 / 速度倾斜 / 遮罩揭开' },
  { id: 'wechat-svg', label: '公众号 SVG', desc: '零 JS 展开 / 滑动 / 热区标注 / 长按显影 / 翻牌抽签 / 信封 / 百叶窗 / 弹幕签章' },
  { id: 'ops', label: '布局与安全', desc: 'Bento 网格 / 骨架屏 Blur-Up / Token 压缩 / 安全审计 / 文档自动化' },
];

const CLIENT_FILTERS = ['全部客户端', 'Claude Code', 'Cursor', 'Gemini CLI', '微信公众号'] as const;

const MCP_CONFIG_JSON = `{
  "mcpServers": {
    "git-graph": {
      "command": "npx",
      "args": ["-y", "@freellm/mcp-git-graph-analyzer", "--repo", "."]
    },
    "worldmonitor": {
      "url": "https://worldmonitor.app/mcp"
    }
  }
}`;

interface FocusedPromptTarget {
  id: string;
  title: string;
  slug: string;
  prompt: string;
}

function SoftLazyStage({
  eager,
  label,
  children,
}: {
  eager: boolean;
  label: string;
  children: React.ReactNode;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [hydrated, setHydrated] = useState(eager);

  useEffect(() => {
    if (hydrated) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHydrated(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHydrated(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hydrated]);

  return (
    <div ref={hostRef} className="w-full h-56 bg-[#0B111A] overflow-hidden relative">
      {hydrated ? (
        <div className="w-full h-full [&>*]:!h-full [&>*]:!rounded-none [&>*]:!border-0">
          {children}
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-6 text-center bg-gradient-to-br from-[#0F172A] via-[#131F35] to-[#0D1A2B]">
          <span className="text-sm font-medium text-white/75">{label}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setHydrated(true);
            }}
            className="px-4 py-1.5 rounded-full bg-white/12 border border-white/20 text-white text-xs hover:bg-white/20 transition-colors"
          >
            点击预览动效
          </button>
        </div>
      )}
    </div>
  );
}

function renderLiveDemo(kind: TestedSkillShowcase['demoKind']) {
  switch (kind) {
    case 'constellation': return <ConstellationDemo />;
    case 'meteors': return <MeteorsDemo />;
    case 'confetti': return <ConfettiBurstDemo />;
    case 'matrix-rain': return <MatrixRainDemo />;
    case 'sonar-radar': return <SonarRadarDemo />;
    case 'wave-dots': return <WaveDotMatrixDemo />;
    case 'audio-eq-ring': return <AudioSpectrumCanvasDemo />;
    case 'starfield-warp': return <StarfieldWarpDemo />;
    case 'repulsion-dust': return <RepulsionDustDemo />;
    case 'hologram': return <HologramFoilDemo />;
    case 'glass': return <GlassKineticDemo />;
    case 'aurora': return <AuroraMeshDemo />;
    case 'beam': return <BorderBeamSpotlightDemo />;
    case 'orbiting': return <OrbitingCirclesDemo />;
    case 'lamp': return <LampSpotlightDemo />;
    case '3d-depth': return <ThreeDDepthCardDemo />;
    case 'conic-border': return <ConicBorderDemo />;
    case 'shine-button': return <ShineButtonSweepDemo />;
    case 'moving-border': return <MovingGradientBorderDemo />;
    case 'retro-grid': return <PerspectiveRetroGridDemo />;
    case 'radial-dot-fade': return <RadialDotFadeDemo />;
    case 'grid-pulse': return <GridPulseSquaresDemo />;
    case 'film-grain': return <FilmGrainOverlayDemo />;
    case 'dock': return <MagneticDockDemo />;
    case 'scramble': return <TextScrambleDemo />;
    case 'ticker': return <KineticNumberTickerDemo />;
    case 'editorial': return <EditorialBeforeAfterDemo />;
    case 'flip-words': return <FlipWordsDemo />;
    case 'blur-text': return <BlurTextRevealDemo />;
    case 'shiny-text': return <ShinyTextDemo />;
    case 'gradient-text-flow': return <GradientTextFlowDemo />;
    case 'typewriter-stream': return <TypewriterCaretDemo />;
    case 'split-char-wave': return <SplitCharHoverWaveDemo />;
    case 'marquee': return <DualMarqueeDemo />;
    case 'split-compare': return <SplitCompareSliderDemo />;
    case 'magnetic-btn': return <MagneticPullButtonDemo />;
    case 'glitch-text': return <GlitchCyberTextDemo />;
    case 'liquid-button': return <LiquidBlobButtonDemo />;
    case 'shared-tab-pill': return <SharedLayoutTabPillDemo />;
    case 'button-ripple': return <MaterialButtonRippleDemo />;
    case 'morph-icon': return <MorphingIconToggleDemo />;
    case 'spring-tooltip': return <FloatingTooltipSpringDemo />;
    case 'copy-morph': return <CopySuccessMorphDemo />;
    case 'elastic-accordion': return <ElasticAccordionDemo />;
    case 'scroll-progress': return <ScrollProgressHairlineDemo />;
    case 'parallax-layers': return <ParallaxDepthLayersDemo />;
    case 'sticky-stack': return <StickyCardStackDemo />;
    case 'velocity-skew': return <VelocitySkewGalleryDemo />;
    case 'curtain-reveal': return <SectionCurtainRevealDemo />;
    case 'winter-frost': return <WinterFrostSkatersDemo />;
    case 'wx-accordion': return <WeChatSvgAccordionDemo />;
    case 'wx-carousel': return <WeChatSvgCarouselDemo />;
    case 'wx-envelope': return <WeChatSvgEnvelopeDemo />;
    case 'wx-shutter': return <WeChatSvgShutterDemo />;
    case 'wx-hotspot': return <WeChatSvgHotspotDemo />;
    case 'wx-scratch': return <WeChatSvgScratchRevealDemo />;
    case 'wx-flip-lot': return <WeChatSvgFlipLotDemo />;
    case 'wx-danmaku': return <WeChatSvgDanmakuStampDemo />;
    case 'context': return <ContextCompressionDemo />;
    case 'security': return <SecurityScannerDemo />;
    case 'docx': return <DocxCraftDemo />;
    case 'bento-grid': return <BentoTelemetryGridDemo />;
    case 'skeleton-blur': return <SkeletonBlurUpDemo />;
  }
}

export function SkillsView({
  searchQuery,
  activeSubMenu: _activeSubMenu,
  onOpenBrief,
  onOpenCustomBrief,
  wechatLinks,
  onOpenPoolManager,
  selectedSkillSlugs = [],
  onToggleRecipeSkill,
  onOpenRecipeDrawer,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  onOpenCustomBrief: (brief: BriefItem) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
  selectedSkillSlugs?: string[];
  onToggleRecipeSkill?: (slug: string) => void;
  onOpenRecipeDrawer?: () => void;
}) {
  // Unified Target Page + Slot state governing BOTH the 12 featured artworks & the 64 interactive blocks
  const [sjCat, setSjCat] = useState<'all' | SjEffectItem['cat']>('all');
  const [targetPageId, setTargetPageId] = useState<string>(SJ_TEMPLATES[0].id);
  const [targetSlot, setTargetSlot] = useState<string>(SJ_EFFECT_SLOTS[0]);
  const [focusedItem, setFocusedItem] = useState<FocusedPromptTarget>({
    id: SJ_EFFECTS[0].id,
    title: SJ_EFFECTS[0].title,
    slug: SJ_EFFECTS[0].mappedSkillSlug,
    prompt: SJ_EFFECTS[0].lockedPrompt,
  });
  const [previewEffect, setPreviewEffect] = useState<SjEffectItem | null>(null);
  const [dockExpanded, setDockExpanded] = useState(false);

  React.useEffect(() => {
    if (!previewEffect) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewEffect(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewEffect]);

  // Full 64-demo catalog state
  const [funcCat, setFuncCat] = useState<SkillFuncCat>('all');
  const [clientFilter, setClientFilter] = useState<(typeof CLIENT_FILTERS)[number]>('全部客户端');
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_BATCH_SIZE);
  const [showIndexAppendix, setShowIndexAppendix] = useState(false);

  const q = searchQuery.trim().toLowerCase();

  const filteredSjEffects = useMemo(() => {
    return SJ_EFFECTS.filter((eff) => {
      const catOk = sjCat === 'all' || eff.cat === sjCat;
      const searchOk = !q || `${eff.title} ${eff.badge} ${eff.desc} ${eff.spec}`.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [sjCat, q]);

  const targetPage = SJ_TEMPLATES.find((t) => t.id === targetPageId) || SJ_TEMPLATES[0];
  const boundPrompt = `请仅在「${targetPage.title}」的「${targetSlot}」部位注入以下官方 Skill 特效，其余布局与配色保持原样：\n${focusedItem.prompt}`;

  const categoryCounts = useMemo(() => {
    const counts: Record<SkillFuncCat, number> = {
      all: TESTED_SKILL_SHOWCASES.length,
      shader: 0,
      material: 0,
      motion: 0,
      scroll: 0,
      'wechat-svg': 0,
      ops: 0,
    };
    for (const s of TESTED_SKILL_SHOWCASES) counts[s.category] += 1;
    return counts;
  }, []);

  const filteredShowcases = useMemo(() => {
    return TESTED_SKILL_SHOWCASES.filter((item) => {
      const catOk = funcCat === 'all' || item.category === funcCat;
      const clientOk =
        clientFilter === '全部客户端' ||
        item.compatibility.some((c) => c.toLowerCase() === clientFilter.toLowerCase());
      const searchOk =
        !q ||
        `${item.name} ${item.slug} ${item.sourceRef} ${item.tagline} ${item.categoryLabel} ${item.engineLabel} ${item.testedScenario} ${item.measuredOutcome}`
          .toLowerCase()
          .includes(q);
      return catOk && clientOk && searchOk;
    });
  }, [funcCat, clientFilter, q]);

  const shouldPaginate = funcCat === 'all' && !q && clientFilter === '全部客户端';
  const visibleShowcases = shouldPaginate ? filteredShowcases.slice(0, visibleLimit) : filteredShowcases;
  const remainingCount = shouldPaginate ? Math.max(0, filteredShowcases.length - visibleShowcases.length) : 0;

  const appendixSkills = useMemo(() => {
    return freellmData.skills
      .filter((s) => !q || `${s.name} ${s.category} ${s.description} ${(s.compatibility || []).join(' ')}`.toLowerCase().includes(q))
      .slice(0, 18);
  }, [q]);

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'skills');
  const skillOriginalPosts = useMemo(
    () => ORIGINAL_HOME_POSTS.filter((p) => p.channel === 'skills'),
    []
  );

  const openSkillBrief = (skill: Omit<TestedSkillShowcase, 'demoKind'>, index: number) => {
    onOpenCustomBrief({
      id: skill.id,
      code: String(index + 1).padStart(2, '0'),
      cat: `交互特效 · ${skill.categoryLabel}`,
      meta: `${skill.engineLabel} · 兼容 ${skill.compatibility.join(' / ')}`,
      title: skill.name,
      summary: `${skill.tagline}。实测结论：${skill.measuredOutcome}`,
      cmd: skill.installCmd,
      promptExample: `请仅在「${targetPage.title}」的「${targetSlot}」部位参考 ${skill.slug} 实现该效果（${skill.tagline}），并遵循：${skill.pitfallTip}`,
      skillMdText: buildSkillMdDocument(skill),
      skillMdUrl: skill.skillMdUrl,
      wechatSvgCode: skill.category === 'wechat-svg' ? buildWeChatSvgSnippet(skill) : undefined,
      points: [
        `实测场景：${skill.testedScenario}`,
        `量化效果：${skill.measuredOutcome}`,
        `避坑建议：${skill.pitfallTip}`,
        ...skill.briefPoints,
      ],
    });
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col gap-10 pb-32">
      {/* Unified Header + Target Page & Slot Control Deck */}
      <section className="rounded-2xl bg-white/95 border border-sj-outline-variant p-6 lg:p-8 flex flex-col gap-6 shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="flex flex-col gap-2 max-w-2xl">
            <p className="text-xs font-medium text-light-secondary tracking-wide">
              风格与特效 · 先选页面再插局部积木
            </p>
            <h1 className="font-headline text-3xl lg:text-[2.4rem] leading-tight text-slate-900 tracking-tight text-balance">
              把网页点活的 {SJ_EFFECTS.length} 款轻盈交互特效
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed text-pretty">
              全页 {SJ_EFFECTS.length + TESTED_SKILL_SHOWCASES.length} 款特效共用同一套选配栏与视觉风格。每一张卡片都能现场点击或悬停体验，选中目标页面与部位后自动锁定局部提示词。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('section-all-effects')}
              className="px-4 py-2 rounded-xl border border-sj-outline-variant bg-white text-slate-700 hover:border-light-primary hover:text-light-primary text-xs font-semibold transition-colors whitespace-nowrap"
            >
              全部 {TESTED_SKILL_SHOWCASES.length} 款积木 ↓
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-vibe-playground')}
              className="px-4 py-2 rounded-xl border border-sj-outline-variant bg-white text-slate-700 hover:border-light-primary hover:text-light-primary text-xs font-semibold transition-colors whitespace-nowrap"
            >
              8 关编程工坊 ↓
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-skill-articles')}
              className="px-4 py-2 rounded-xl border border-sj-outline-variant bg-white text-slate-700 hover:border-light-primary hover:text-light-primary text-xs font-semibold transition-colors whitespace-nowrap"
            >
              实测与工具 ↓
            </button>
          </div>
        </div>

        {/* Unified Target Page + Slot Selector Bar */}
        <div className="p-4 rounded-xl bg-sj-surface-low/75 border border-sj-outline-variant/80 flex flex-col lg:flex-row lg:items-center gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-xs font-semibold text-light-primary whitespace-nowrap">
              01 目标页面
            </span>
            <select
              aria-label="选择要加特效的页面"
              value={targetPageId}
              onChange={(e) => setTargetPageId(e.target.value)}
              className="min-w-0 max-w-[260px] px-3 py-1.5 rounded-lg bg-white border border-sj-outline-variant text-xs font-medium text-slate-800 focus:border-light-primary focus:ring-0"
            >
              {SJ_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 flex-1">
            <span className="text-xs font-semibold text-light-secondary mr-1 whitespace-nowrap">
              02 挂载部位
            </span>
            {SJ_EFFECT_SLOTS.map((slot) => {
              const active = targetSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTargetSlot(slot)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-primary text-white'
                      : 'bg-white border border-sj-outline-variant text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured 12 Filter Tabs */}
        <div role="tablist" aria-label="精选特效分类" className="flex flex-wrap items-center gap-2">
          {SJ_EFFECT_TABS.map((tab) => {
            const active = sjCat === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSjCat(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-sj-outline-variant hover:border-slate-400 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 1: 12 Premium Optical & Canvas Interactive Effect Artworks */}
      <div className="sticky top-[60px] md:top-[64px] z-40"><SectionNav ariaLabel="Skills 板块目录" items={[{id:'section-featured-effects',label:'精选特效',hot:true},{id:'section-all-effects',label:'全部特效与积木'},{id:'section-vibe-playground',label:'交互实验室'},{id:'section-mcp-config',label:'MCP 配置'},{id:'section-github-radar',label:'开源雷达'},{id:'section-skill-articles',label:'实测长文'}]} /></div>
      <section id="section-featured-effects" aria-label="12 款精选可交互网页特效" className="scroll-mt-32 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSjEffects.map((eff) => {
          const isFocused = focusedItem.id === eff.id;
          const inPack = selectedSkillSlugs.includes(eff.mappedSkillSlug);
          return (
            <article
              key={eff.id}
              onClick={() =>
                setFocusedItem({
                  id: eff.id,
                  title: eff.title,
                  slug: eff.mappedSkillSlug,
                  prompt: eff.lockedPrompt,
                })
              }
              className={`rounded-2xl bg-white/95 border overflow-hidden flex flex-col justify-between transition-all cursor-pointer shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] ${
                isFocused
                  ? 'border-light-primary ring-2 ring-light-primary/20'
                  : 'border-sj-outline-variant hover:border-light-primary/60'
              }`}
            >
              <div>
                <div className="border-b border-sj-outline-variant/60 overflow-hidden">
                  <PremiumEffectStage effect={eff} />
                </div>
                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-[15px] font-semibold text-slate-900 truncate">
                      {eff.title}
                    </h2>
                    <span className="text-[11px] font-medium text-light-secondary shrink-0 whitespace-nowrap">
                      {eff.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {eff.desc}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-sj-outline-variant/60 bg-slate-50/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedItem({
                      id: eff.id,
                      title: eff.title,
                      slug: eff.mappedSkillSlug,
                      prompt: eff.lockedPrompt,
                    });
                    setPreviewEffect(eff);
                  }}
                  className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
                >
                  看提示词
                </button>
                {onToggleRecipeSkill && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleRecipeSkill(eff.mappedSkillSlug);
                    }}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
                      inPack
                        ? 'bg-light-primary/10 border-light-primary text-light-primary'
                        : 'bg-white border-sj-outline-variant text-slate-700 hover:border-light-primary hover:text-light-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                      {inPack ? 'check' : 'add'}
                    </span>
                    <span>{inPack ? '已入起飞包' : '加起飞包'}</span>
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </section>

      {/* Section 2: Unified Full 64-Block Interactive Effects Catalog (same card anatomy & prompt binding!) */}
      <section
        id="section-all-effects"
        aria-label="完整交互积木与特效库"
        className="flex flex-col gap-6 scroll-mt-24"
      >
        <div className="rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <p className="text-xs font-medium text-light-secondary">
                扩展特效积木 · {TESTED_SKILL_SHOWCASES.length} 款可交互演示
              </p>
              <h2 className="font-headline text-2xl lg:text-[1.9rem] text-slate-900 tracking-tight">
                更多风格与公众号 SVG 交互积木
              </h2>
              <p className="text-sm text-slate-600">
                与上方 {SJ_EFFECTS.length} 款共用同一套目标页面与挂载部位锁。点任意卡片即可同步到底部提示词栏，或展开查看完整参数与源码。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {CLIENT_FILTERS.map((client) => {
                const active = clientFilter === client;
                return (
                  <button
                    key={client}
                    type="button"
                    onClick={() => setClientFilter(client)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    {client}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="交互积木分类"
            className="flex flex-wrap items-center gap-2"
          >
            {FUNC_TABS.map((tab) => {
              const active = funcCat === tab.id;
              const count = categoryCounts[tab.id];
              const labelText = tab.id === 'all' ? tab.label : `${tab.label} (${count})`;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFuncCat(tab.id);
                    if (tab.id === 'all') setVisibleLimit(INITIAL_BATCH_SIZE);
                  }}
                  title={tab.desc}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors border ${
                    active
                      ? 'bg-light-primary text-white border-light-primary'
                      : 'bg-white text-slate-600 border-sj-outline-variant hover:border-light-primary/60 hover:text-slate-900'
                  }`}
                >
                  {labelText}
                </button>
              );
            })}
          </div>

          {(funcCat === 'wechat-svg' || clientFilter === '微信公众号') && (
            <div className="p-4 rounded-xl bg-sj-surface-low/80 border border-sj-outline-variant flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-light-secondary">
                  {WECHAT_TECH_GUIDE.ruleTitle}
                </span>
                <span className="text-xs text-slate-500">
                  下方 8 款均提供一键复制公众号零 JS SVG 源码
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {WECHAT_TECH_GUIDE.wechatRule} 技术长文推荐：{WECHAT_TECH_GUIDE.recommendedFour.join(' · ')}。
              </p>
              <p className="text-xs text-slate-500">{WECHAT_TECH_GUIDE.cautionNote}</p>
            </div>
          )}
        </div>

        {visibleShowcases.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white/95 border border-dashed border-slate-300 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-slate-500">
              当前筛选下暂无匹配「{searchQuery || clientFilter}」的特效积木。
            </p>
            <button
              type="button"
              onClick={() => {
                setFuncCat('all');
                setClientFilter('全部客户端');
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
            >
              重置查看全部
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {visibleShowcases.map((skill, idx) => {
                const inRecipe = selectedSkillSlugs.includes(skill.slug);
                const isFocused = focusedItem.id === skill.id;
                const lockedSkillPrompt = `[Skill: ${skill.slug}] 仅在指定部位注入「${skill.name}」（${skill.tagline}），遵守：${skill.pitfallTip}`;
                return (
                  <article
                    key={skill.id}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest('button, input, a, canvas, select')) {
                        return;
                      }
                      setFocusedItem({
                        id: skill.id,
                        title: skill.name,
                        slug: skill.slug,
                        prompt: lockedSkillPrompt,
                      });
                    }}
                    className={`rounded-2xl bg-white/95 border overflow-hidden flex flex-col justify-between transition-all cursor-pointer shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] ${
                      isFocused
                        ? 'border-light-primary ring-2 ring-light-primary/20'
                        : 'border-sj-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    <div>
                      <div className="border-b border-sj-outline-variant/60">
                        <SoftLazyStage eager={idx < 6} label={skill.name}>
                          {renderLiveDemo(skill.demoKind)}
                        </SoftLazyStage>
                      </div>
                      <div className="p-4 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-title text-[15px] font-semibold text-slate-900 truncate min-w-0 flex-1">
                            {skill.name}
                          </h3>
                          <span className="text-[11px] font-medium text-light-secondary shrink-0 whitespace-nowrap">
                            {skill.categoryLabel}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {skill.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-sj-outline-variant/60 bg-slate-50/60 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setFocusedItem({
                            id: skill.id,
                            title: skill.name,
                            slug: skill.slug,
                            prompt: lockedSkillPrompt,
                          });
                          openSkillBrief(skill, idx);
                        }}
                        className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
                      >
                        看提示词
                      </button>
                      {onToggleRecipeSkill && (
                        <button
                          type="button"
                          onClick={() => onToggleRecipeSkill(skill.slug)}
                          aria-pressed={inRecipe}
                          className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
                            inRecipe
                              ? 'bg-light-primary/10 border-light-primary text-light-primary'
                              : 'bg-white border-sj-outline-variant text-slate-700 hover:border-light-primary hover:text-light-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                            {inRecipe ? 'check' : 'add'}
                          </span>
                          <span>{inRecipe ? '已入起飞包' : '加起飞包'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {shouldPaginate && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-white/95 border border-sj-outline-variant shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <span className="text-xs text-slate-600 tabular-nums">
                  已展开 {visibleShowcases.length} / {filteredShowcases.length} 款交互积木
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {remainingCount > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setVisibleLimit((n) => n + 9)}
                        className="px-4 py-1.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-semibold whitespace-nowrap transition-colors"
                      >
                        加载下 {Math.min(9, remainingCount)} 款 →
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleLimit(filteredShowcases.length)}
                        className="px-3.5 py-1.5 rounded-xl border border-sj-outline-variant bg-white hover:border-slate-400 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors"
                      >
                        展开全部 ({filteredShowcases.length})
                      </button>
                    </>
                  ) : (
                    filteredShowcases.length > INITIAL_BATCH_SIZE && (
                      <button
                        type="button"
                        onClick={() => setVisibleLimit(INITIAL_BATCH_SIZE)}
                        className="px-3.5 py-1.5 rounded-xl border border-sj-outline-variant bg-white hover:border-slate-400 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors"
                      >
                        收起至精选 {INITIAL_BATCH_SIZE} 款
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Section 3: Zero-Login 8-Level AI Coding Workshop */}
      <div id="section-vibe-playground" className="scroll-mt-24">
        <AiCodingPlayground />
      </div>

      <AdSenseSlot placement="feed" />

      {/* Section 4: Unified MCP Config + Extended Skill Index */}
      <section
        id="section-mcp-config"
        aria-label="MCP 客户端配置与备选技能索引"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        <div className="lg:col-span-5 rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between border-b border-sj-outline-variant/70 pb-3">
            <h2 className="font-headline text-xl text-slate-900">
              MCP 通用配置模板
            </h2>
            <span className="text-xs text-light-secondary">JSON-RPC 2.0</span>
          </div>
          <pre className="p-4 rounded-xl bg-terminal-bg text-on-terminal font-mono text-xs overflow-x-auto leading-relaxed">
            {MCP_CONFIG_JSON}
          </pre>
          <div className="flex items-center justify-between pt-2 border-t border-sj-outline-variant/70">
            <span className="text-xs text-slate-500">
              适用于 Claude Code / Cursor / Cline
            </span>
            <CopyButton
              text={MCP_CONFIG_JSON}
              label="复制配置"
              copiedLabel="已复制"
              icon="content_copy"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-light-primary text-white text-xs font-medium whitespace-nowrap"
            />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sj-outline-variant/70 pb-3">
            <div>
              <h2 className="font-headline text-xl text-slate-900">
                开源 Skill 速查索引
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                按需展开查阅更多社区工具与规范仓库。
              </p>
            </div>
            <button
              type="button"
              aria-expanded={showIndexAppendix}
              onClick={() => setShowIndexAppendix((v) => !v)}
              className="px-4 py-1.5 rounded-xl border border-sj-outline-variant bg-white hover:border-light-primary text-xs font-medium text-slate-700 whitespace-nowrap transition-colors"
            >
              {showIndexAppendix ? '收起索引表' : `展开速查 (${appendixSkills.length})`}
            </button>
          </div>

          {showIndexAppendix ? (
            <div className="divide-y divide-sj-outline-variant/70 max-h-80 overflow-y-auto">
              {appendixSkills.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {s.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {s.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isSafeExternalUrl(s.githubUrl) && (
                      <a
                        href={s.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
                      >
                        GitHub ↗
                      </a>
                    )}
                    <CopyButton
                      text={s.cloneCommand}
                      label="复制"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-sj-outline-variant bg-slate-50 text-xs whitespace-nowrap"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600 leading-relaxed">
              页面默认聚焦上方 {SJ_EFFECTS.length + TESTED_SKILL_SHOWCASES.length} 款互不重复、可直接互动的特效积木，均已配备标准{' '}
              <a
                href="/skills/README.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-primary hover:underline font-mono text-xs"
              >
                skills/*/SKILL.md
              </a>{' '}
              规范文档。需要查找更多 GitHub 社区仓库时，点击右上角「展开速查」即可。
            </p>
          )}
        </div>
      </section>

      {/* Section 5: GitHub Radar (unified light card grid) */}
      {(freellmData.radar || []).length > 0 && (
        <section
          id="section-github-radar"
          aria-label="高潜开源雷达"
          className="rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sj-outline-variant/70 pb-3">
            <div>
              <h2 className="font-headline text-xl text-slate-900">高潜开源雷达</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                持续追踪的开源 Skill、MCP 与效率工具。
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenBrief('mcp-ctx')}
              className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
            >
              查看精选摘要 →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(freellmData.radar || []).slice(0, 6).map((repo, idx) => (
              <a
                key={`${repo.id}-${idx}`}
                href={repo.repo || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="p-4 rounded-xl bg-slate-50/75 border border-sj-outline-variant/80 hover:border-light-primary hover:bg-white transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-mono text-xs font-medium text-slate-900 truncate">
                    {repo.name}
                  </div>
                  <div className="text-xs text-slate-500 line-clamp-1 mt-1">
                    {repo.summary}
                  </div>
                </div>
                <span className="text-[11px] font-medium text-light-primary shrink-0">
                  {repo.license}
                </span>
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Section 6: Unified Editorial Articles & Original Breakdowns (zero copy-command clutter on articles!) */}
      <section
        id="section-skill-articles"
        aria-label="Skill 动效与提效实测长文"
        className="rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] scroll-mt-24"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sj-outline-variant/70 pb-3">
          <div>
            <h2 className="font-headline text-xl text-slate-900">
              动效实测长文与原创拆解 ({SKILL_EVAL_DOCS.length + skillOriginalPosts.length} 篇)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              拆解每款特效的性能边界、设计美感要点与可复用提示词写法。
            </p>
          </div>
          <span className="text-xs text-light-secondary">图文拆解 · 2026-12</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
          {SKILL_EVAL_DOCS.map((doc) => {
            const matchedWeChatUrl = findPublishedWeChatUrlForTitle(doc.title, wechatLinks);
            const openDocBrief = () => {
              const brief = skillEvalDocToBrief(doc);
              onOpenCustomBrief(matchedWeChatUrl ? { ...brief, url: matchedWeChatUrl } : brief);
            };
            return (
              <article
                key={doc.id}
                onClick={openDocBrief}
                className="h-full flex flex-col justify-between gap-3 p-5 rounded-xl bg-slate-50/60 border border-sj-outline-variant/80 hover:border-light-primary hover:bg-white transition-all cursor-pointer"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                    <span className="text-light-primary font-medium">{doc.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{doc.tags.slice(0, 2).join(' / ')}</span>
                  </div>
                  <h3 className="font-title text-[15px] font-semibold text-slate-900 leading-snug">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {doc.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-sj-outline-variant/60">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDocBrief();
                    }}
                    className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
                  >
                    阅读全文 →
                  </button>
                  {matchedWeChatUrl && (
                    <a
                      href={matchedWeChatUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-xs text-light-secondary hover:underline whitespace-nowrap"
                    >
                      公众号原文 ↗
                    </a>
                  )}
                </div>
              </article>
            );
          })}

          {skillOriginalPosts.map((post, idx) => (
            <article
              key={post.id}
              onClick={() => onOpenCustomBrief(originalPostToBrief(post, idx))}
              className="h-full flex flex-col justify-between gap-3 p-5 rounded-xl bg-slate-50/60 border border-sj-outline-variant/80 hover:border-light-primary hover:bg-white transition-all cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="text-light-secondary font-medium">{post.originLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{post.readMinutes} 分钟阅读</span>
                </div>
                <h3 className="font-title text-[15px] font-semibold text-slate-900 leading-snug">
                  {post.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {post.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-sj-outline-variant/60">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenCustomBrief(originalPostToBrief(post, idx));
                  }}
                  className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
                >
                  阅读全文 →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          title="我的公众号 · 风格与动效参考"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      {/* Preview Locked Prompt Modal */}
      {previewEffect && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewEffect.title}
          onClick={() => setPreviewEffect(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl bg-white border border-sj-outline-variant shadow-2xl overflow-hidden"
          >
            <div className="border-b border-sj-outline-variant">
              <PremiumEffectStage effect={previewEffect} />
            </div>
            <div className="p-6 flex flex-col gap-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-headline text-xl text-slate-900">{previewEffect.title}</h3>
                  <p className="text-xs text-light-secondary mt-0.5">{previewEffect.spec}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewEffect(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
                  aria-label="关闭弹窗"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
                </button>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                {previewEffect.desc}
              </p>
              <div className="rounded-xl bg-terminal-bg text-on-terminal p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap">
                {`请仅在「${targetPage.title}」的「${targetSlot}」部位注入以下官方 Skill 特效，其余布局与配色保持原样：\n${previewEffect.lockedPrompt}`}
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {onToggleRecipeSkill && (
                  <button
                    type="button"
                    onClick={() => onToggleRecipeSkill(previewEffect.mappedSkillSlug)}
                    className="px-4 py-2 rounded-xl border border-sj-outline-variant text-xs font-medium text-slate-700 hover:border-light-primary"
                  >
                    {selectedSkillSlugs.includes(previewEffect.mappedSkillSlug) ? '已加入起飞包' : '+ 加入我的起飞包'}
                  </button>
                )}
                <CopyButton
                  text={`请仅在「${targetPage.title}」的「${targetSlot}」部位注入以下官方 Skill 特效，其余布局与配色保持原样：\n${previewEffect.lockedPrompt}`}
                  label="复制锁定提示词"
                  copiedLabel="已复制"
                  icon="content_copy"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-light-primary text-white text-xs font-medium"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Bottom Floating Locked Skill Prompt Dock */}
      <div className="fixed inset-x-0 bottom-0 z-30 pointer-events-none px-4 pb-3">
        {dockExpanded ? (
          <div className="pointer-events-auto max-w-5xl mx-auto rounded-2xl bg-terminal-bg/95 backdrop-blur-md text-on-terminal border border-white/15 shadow-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-terminal-accent">
                <span>已锁定特效提示词</span>
                <span aria-hidden="true">·</span>
                <span className="truncate font-medium text-white">{focusedItem.title}</span>
                <span aria-hidden="true">→</span>
                <span className="text-on-terminal/80 truncate">{targetSlot}</span>
              </div>
              <p className="font-mono text-[11px] text-on-terminal/70 truncate mt-0.5">
                {focusedItem.prompt}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <CopyButton
                text={boundPrompt}
                label="复制锁定提示词"
                copiedLabel="已复制"
                icon="content_copy"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-terminal-accent text-terminal-bg font-medium text-xs whitespace-nowrap"
              />
              {onOpenRecipeDrawer && (
                <button
                  type="button"
                  onClick={onOpenRecipeDrawer}
                  className="px-3.5 py-2 rounded-xl border border-white/25 text-white hover:bg-white/10 font-medium text-xs whitespace-nowrap"
                >
                  起飞包 ({selectedSkillSlugs.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setDockExpanded(false)}
                aria-label="收起提示词栏"
                className="px-2.5 py-2 rounded-xl border border-white/20 text-white/80 hover:bg-white/10 text-xs whitespace-nowrap"
              >
                收起
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-[1400px] mx-auto flex justify-end">
            <button
              type="button"
              onClick={() => setDockExpanded(true)}
              className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-terminal-bg/95 text-on-terminal border border-white/15 shadow-xl text-xs font-medium hover:bg-terminal-bg transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-terminal-accent" aria-hidden="true" />
              <span className="truncate max-w-[160px] sm:max-w-[240px]">已锁定：{focusedItem.title}</span>
              <span className="text-terminal-accent">展开</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
