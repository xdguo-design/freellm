import React, { useEffect, useMemo, useRef, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import type { BriefItem } from '../data/portalData';
import { SKILL_EVAL_DOCS, skillEvalDocToBrief } from '../data/skillDocs';
import { findPublishedWeChatUrlForTitle } from '../utils/wechatBatch';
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
  RippleEffectDemo,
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
  buildSkillMdDocument,
  buildWeChatSvgSnippet,
  TESTED_SKILL_SHOWCASES,
  WATER_RIPPLE_SHOWCASE,
  WECHAT_TECH_GUIDE,
  type SkillFuncCat,
  type TestedSkillShowcase,
} from '../data/skillShowcases';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { AiCodingPlayground } from '../components/AiCodingPlayground';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

export type { SkillFuncCat };

const INITIAL_BATCH_SIZE = 6;

const FUNC_TABS: Array<{ id: SkillFuncCat; label: string; desc: string }> = [
  { id: 'all', label: `全部样式精选 (${TESTED_SKILL_SHOWCASES.length})`, desc: '首屏按需加载 6 款，扩展至数十种特效依然轻快' },
  { id: 'shader', label: '物理与粒子画布', desc: '星图连线 / 流星拖尾 / 五彩纸屑 / 字符雨 / 雷达 / 波形矩阵 / 频谱' },
  { id: 'material', label: '光影材质与玻璃', desc: '全息箔 / 流体玻璃 / 极光 / 聚光边框 / 轨道卫星 / 台灯锥光 / 3D 景深 / 流光描边' },
  { id: 'motion', label: '微交互与文字动效', desc: '磁吸 Dock / 解码 / 滚动数字 / 故障 Glitch / 液态果冻按钮 / 垂直换词 / 跑马灯' },
  { id: 'wechat-svg', label: '公众号 SVG 交互', desc: '零 JS 展开 / 滑动 / 热区标注 / 长按显影 / 翻牌抽签 / 信封 / 百叶窗 / 弹幕签章' },
  { id: 'ops', label: '提效网格与安全', desc: 'Bento 网格 / 骨架屏 Blur-Up / Token 压缩 / 安全审计 / 文档自动化' },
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

function CopySkillMdButton({
  skillMdUrl,
  skill,
}: {
  skillMdUrl?: string;
  skill: Omit<TestedSkillShowcase, 'demoKind'>;
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  const handleCopySkill = async () => {
    try {
      let md = '';
      if (skillMdUrl) {
        try {
          const res = await fetch(skillMdUrl);
          if (res.ok) md = await res.text();
        } catch {
          // Fall back cleanly to deterministic generated SKILL.md
        }
      }
      if (!md) {
        md = buildSkillMdDocument(skill);
      }
      await navigator.clipboard.writeText(md);
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 2000);
    } catch {
      setStatus('error');
      window.setTimeout(() => setStatus('idle'), 2000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopySkill}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-secondary/35 text-light-secondary hover:bg-light-secondary/10 font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
    >
      {status === 'copied'
        ? '已复制源码'
        : status === 'error'
          ? '请点源码链接'
          : '复制 SKILL.md'}
    </button>
  );
}

function CopyWeChatSvgButton({ skill }: { skill: Omit<TestedSkillShowcase, 'demoKind'> }) {
  const [copied, setCopied] = useState(false);

  const handleCopySvg = async () => {
    try {
      const svgCode = buildWeChatSvgSnippet(skill);
      await navigator.clipboard.writeText(svgCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopySvg}
      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-light-secondary/10 border border-light-secondary/40 text-light-secondary hover:bg-light-secondary/20 font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
      title="复制零 JS 纯 SMIL SVG 源码，直接粘进公众号 SVG 工具"
    >
      {copied ? '已复制 SVG' : '复制公众号 SVG'}
    </button>
  );
}

/**
 * Viewport-aware lazy demo stage:
 * - Immediately renders first 2 cards so above-the-fold exhibits have zero pop-in.
 * - Defers heavy off-screen canvas/DOM hydration until card scrolls near viewport.
 */
function ViewportLazyStage({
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
      { rootMargin: '220px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hydrated]);

  return (
    <div ref={hostRef} className="w-full h-72 bg-[#0B111A] border-b border-light-outline-variant/80 overflow-hidden">
      {hydrated ? (
        children
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center bg-[#0B111A]">
          <span className="font-mono text-[11px] text-dark-secondary">LAZY STAGE · STANDBY</span>
          <span className="font-body text-label-md text-dark-on-surface-variant">{label}</span>
          <button
            type="button"
            onClick={() => setHydrated(true)}
            className="mt-1 px-3 py-1 rounded border border-white/20 text-white font-label text-label-sm hover:bg-white/10"
          >
            立即唤醒动效画布
          </button>
        </div>
      )}
    </div>
  );
}

function renderLiveDemo(kind: TestedSkillShowcase['demoKind']) {
  switch (kind) {
    case 'constellation':
      return <ConstellationDemo />;
    case 'meteors':
      return <MeteorsDemo />;
    case 'confetti':
      return <ConfettiBurstDemo />;
    case 'matrix-rain':
      return <MatrixRainDemo />;
    case 'sonar-radar':
      return <SonarRadarDemo />;
    case 'wave-dots':
      return <WaveDotMatrixDemo />;
    case 'audio-eq-ring':
      return <AudioSpectrumCanvasDemo />;
    case 'hologram':
      return <HologramFoilDemo />;
    case 'glass':
      return <GlassKineticDemo />;
    case 'aurora':
      return <AuroraMeshDemo />;
    case 'beam':
      return <BorderBeamSpotlightDemo />;
    case 'orbiting':
      return <OrbitingCirclesDemo />;
    case 'lamp':
      return <LampSpotlightDemo />;
    case '3d-depth':
      return <ThreeDDepthCardDemo />;
    case 'conic-border':
      return <ConicBorderDemo />;
    case 'dock':
      return <MagneticDockDemo />;
    case 'scramble':
      return <TextScrambleDemo />;
    case 'ticker':
      return <KineticNumberTickerDemo />;
    case 'editorial':
      return <EditorialBeforeAfterDemo />;
    case 'flip-words':
      return <FlipWordsDemo />;
    case 'blur-text':
      return <BlurTextRevealDemo />;
    case 'shiny-text':
      return <ShinyTextDemo />;
    case 'marquee':
      return <DualMarqueeDemo />;
    case 'split-compare':
      return <SplitCompareSliderDemo />;
    case 'magnetic-btn':
      return <MagneticPullButtonDemo />;
    case 'glitch-text':
      return <GlitchCyberTextDemo />;
    case 'liquid-button':
      return <LiquidBlobButtonDemo />;
    case 'winter-frost':
      return <WinterFrostSkatersDemo />;
    case 'wx-accordion':
      return <WeChatSvgAccordionDemo />;
    case 'wx-carousel':
      return <WeChatSvgCarouselDemo />;
    case 'wx-envelope':
      return <WeChatSvgEnvelopeDemo />;
    case 'wx-shutter':
      return <WeChatSvgShutterDemo />;
    case 'wx-hotspot':
      return <WeChatSvgHotspotDemo />;
    case 'wx-scratch':
      return <WeChatSvgScratchRevealDemo />;
    case 'wx-flip-lot':
      return <WeChatSvgFlipLotDemo />;
    case 'wx-danmaku':
      return <WeChatSvgDanmakuStampDemo />;
    case 'context':
      return <ContextCompressionDemo />;
    case 'security':
      return <SecurityScannerDemo />;
    case 'docx':
      return <DocxCraftDemo />;
    case 'bento-grid':
      return <BentoTelemetryGridDemo />;
    case 'skeleton-blur':
      return <SkeletonBlurUpDemo />;
  }
}

export function SkillsView({
  searchQuery,
  activeSubMenu,
  onOpenCustomBrief,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  onOpenCustomBrief: (brief: BriefItem) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
}) {
  const [funcCat, setFuncCat] = useState<SkillFuncCat>('all');
  const [clientFilter, setClientFilter] = useState<(typeof CLIENT_FILTERS)[number]>('全部客户端');
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_BATCH_SIZE);
  const [showIndexAppendix, setShowIndexAppendix] = useState(false);

  const q = searchQuery.trim().toLowerCase();

  const categoryCounts = useMemo(() => {
    const counts: Record<SkillFuncCat, number> = {
      all: TESTED_SKILL_SHOWCASES.length,
      shader: 0,
      material: 0,
      motion: 0,
      'wechat-svg': 0,
      ops: 0,
    };
    for (const s of TESTED_SKILL_SHOWCASES) {
      counts[s.category] += 1;
    }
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

  // Progressive batch cap ONLY in un-narrowed `'all'` view to keep initial CPU & DOM light as the catalog scales
  const shouldPaginate = funcCat === 'all' && !q && clientFilter === '全部客户端';
  const visibleShowcases = shouldPaginate
    ? filteredShowcases.slice(0, visibleLimit)
    : filteredShowcases;
  const remainingCount = shouldPaginate
    ? Math.max(0, filteredShowcases.length - visibleShowcases.length)
    : 0;

  const appendixSkills = useMemo(() => {
    return freellmData.skills
      .filter(
        (s) =>
          !q ||
          `${s.name} ${s.category} ${s.description} ${(s.compatibility || []).join(' ')}`
            .toLowerCase()
            .includes(q)
      )
      .slice(0, 18);
  }, [q]);

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'skills');

  const openSkillBrief = (skill: Omit<TestedSkillShowcase, 'demoKind'>, index: number) => {
    onOpenCustomBrief({
      id: skill.id,
      code: String(index + 1).padStart(2, '0'),
      cat: `亲测 Skill · ${skill.categoryLabel}`,
      meta: `${skill.engineLabel} · 兼容 ${skill.compatibility.join(' / ')}`,
      title: skill.name,
      summary: `${skill.tagline}。实测结论：${skill.measuredOutcome}`,
      cmd: skill.installCmd,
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
    <>
      {/* Architectural Studio Sub-Bar: Quick Jump Anchors & Live Scale Telemetry */}
      <nav
        aria-label="Skill 实验室模块快速索引"
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/80"
      >
        <div className="flex flex-wrap items-center gap-1.5 text-label-md">
          <button
            type="button"
            onClick={() => scrollToSection('section-verified-skills')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-on-surface font-label whitespace-nowrap"
          >
            01. 焦点实验台
          </button>
          <span aria-hidden="true" className="text-light-outline-variant">/</span>
          <button
            type="button"
            onClick={() => scrollToSection('section-mcp-radar')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-primary font-label whitespace-nowrap"
          >
            02. 样式分类展厅 ({TESTED_SKILL_SHOWCASES.length})
          </button>
          <span aria-hidden="true" className="text-light-outline-variant">/</span>
          <button
            type="button"
            onClick={() => scrollToSection('section-vibe-playground')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-on-surface font-label whitespace-nowrap"
          >
            03. 8 关 AI 编程沙盒
          </button>
          <span aria-hidden="true" className="text-light-outline-variant">/</span>
          <button
            type="button"
            onClick={() => scrollToSection('section-mcp-config')}
            className="px-2.5 py-1 rounded hover:bg-light-surface-container-low text-light-on-surface font-label whitespace-nowrap"
          >
            04. MCP 与扩展索引
          </button>
        </div>
        <div className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
          {TESTED_SKILL_SHOWCASES.length + 1} 款可交互特效 · 5 大分类 · 按需视口懒加载
        </div>
      </nav>

      {/* Featured Spotlight Hero: Lab Monograph Split */}
      <section
        id="section-verified-skills"
        aria-label="本期主打亲测 Skill 动态演示"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        {/* Left: Core Spotlight Editorial Monograph (5 cols) */}
        <article className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between font-mono text-[11px] text-light-on-surface-variant">
              <span className="text-light-secondary font-semibold">01 · 本期主打焦点实验</span>
              <span>物理与粒子画布</span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-light-on-surface text-balance leading-snug">
              别再看干巴巴的列表：点开水面，直接验收真实动效与源码规范
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
              FreeLLM 视觉工坊按「物理画布 / 光影材质 / 微交互排版 / 公众号 SVG / 提效网格」五大分类组织 {TESTED_SKILL_SHOWCASES.length + 1} 款真机可交互演示，按需唤醒画布并自动休眠离屏帧循环，全站支持一键复制标准 SKILL.md 带走。
            </p>

            {/* Clean Architectural 3-Column Hairline Spec Strip (Zero Nested Boxes) */}
            <dl className="grid grid-cols-3 gap-3 pt-3.5 mt-1 border-t border-light-outline-variant/75">
              <div>
                <dt className="font-label text-[11px] text-light-on-surface-variant">实测特效</dt>
                <dd className="font-mono text-title-sm text-light-primary tabular-nums mt-0.5">
                  {TESTED_SKILL_SHOWCASES.length + 1} 款交互
                </dd>
              </div>
              <div className="border-l border-light-outline-variant/70 pl-3">
                <dt className="font-label text-[11px] text-light-on-surface-variant">分类结构</dt>
                <dd className="font-mono text-title-sm text-light-on-surface tabular-nums mt-0.5">
                  5 大专馆
                </dd>
              </div>
              <div className="border-l border-light-outline-variant/70 pl-3">
                <dt className="font-label text-[11px] text-light-on-surface-variant">开源规范</dt>
                <dd className="font-mono text-title-sm text-light-secondary tabular-nums mt-0.5">
                  {TESTED_SKILL_SHOWCASES.length + 1} SKILL.md
                </dd>
              </div>
            </dl>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-light-outline-variant/75">
            <div className="px-3 py-2 rounded bg-[#0E141D] text-dark-primary font-mono text-[11px] truncate">
              $ {WATER_RIPPLE_SHOWCASE.installCmd}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-label-md">
                <button
                  type="button"
                  onClick={() => openSkillBrief(WATER_RIPPLE_SHOWCASE, 0)}
                  className="font-label text-light-primary hover:underline whitespace-nowrap"
                >
                  实测拆解 →
                </button>
                <span aria-hidden="true" className="text-light-outline-variant">·</span>
                {WATER_RIPPLE_SHOWCASE.skillMdUrl && (
                  <a
                    href={WATER_RIPPLE_SHOWCASE.skillMdUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                  >
                    SKILL.md ↗
                  </a>
                )}
              </div>
              <div className="flex items-center gap-2">
                <CopySkillMdButton
                  skillMdUrl={WATER_RIPPLE_SHOWCASE.skillMdUrl}
                  skill={WATER_RIPPLE_SHOWCASE}
                />
                <CopyButton
                  text={WATER_RIPPLE_SHOWCASE.installCmd}
                  label="复制安装命令"
                  icon="content_copy"
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-sm whitespace-nowrap shrink-0"
                />
              </div>
            </div>
          </div>
        </article>

        {/* Right: Full-Height LIVE Interactive Water Ripple Studio (7 cols) */}
        <div className="lg:col-span-7 flex flex-col">
          <RippleEffectDemo fillHeight />
        </div>
      </section>

      {/* Section 2: Categorized & Progressive-Loaded Visual Style Directory */}
      <section
        id="section-mcp-radar"
        aria-label="按学科分类的亲测 Skill 动态展厅"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <header className="flex flex-col gap-4 border-b border-light-outline-variant pb-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] text-light-secondary">
                STYLE DIRECTORY · {TESTED_SKILL_SHOWCASES.length} 款分类动效与交互规范
              </div>
              <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface mt-0.5">
                亲测动效与 Skill 样式分类展厅
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                覆盖 React Bits / Magic UI / Aceternity 经典样式与公众号零 JS SVG 交互；默认每次仅挂载 6 张展卡并自动暂停离屏帧渲染，扩展至 {TESTED_SKILL_SHOWCASES.length + 1} 款特效依然顺滑。
              </p>
            </div>
            <div className="flex items-center gap-1.5 text-label-sm">
              {CLIENT_FILTERS.map((client) => {
                const active = clientFilter === client;
                return (
                  <button
                    key={client}
                    type="button"
                    onClick={() => setClientFilter(client)}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-light-on-surface text-light-surface'
                        : 'text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low'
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
            aria-label="Skill 视觉与工程分类"
            className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-light-surface-container-low border border-light-outline-variant/70"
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
                  className={`px-3.5 py-1.5 rounded-md font-label text-label-md whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-surface-container-lowest text-light-primary shadow-sm border border-light-outline-variant/60'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {labelText}
                </button>
              );
            })}
          </div>

          {(funcCat === 'wechat-svg' || clientFilter === '微信公众号') && (
            <div className="p-4 rounded-lg bg-light-surface-container-lowest border border-light-secondary/45 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold text-light-secondary">
                  {WECHAT_TECH_GUIDE.ruleTitle}
                </span>
                <span className="font-mono text-[11px] text-light-on-surface-variant">
                  下方 8 款均提供一键「复制公众号 SVG」零 JS 源码
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface">
                {WECHAT_TECH_GUIDE.wechatRule} 技术长文最实用 4 款：{WECHAT_TECH_GUIDE.recommendedFour.join(' · ')}。
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                {WECHAT_TECH_GUIDE.cautionNote}
              </p>
            </div>
          )}
        </header>

        {visibleShowcases.length === 0 ? (
          <div className="p-8 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-center flex flex-col items-center gap-2">
            <p className="font-body text-body-md text-light-on-surface-variant">
              当前分类或客户端筛选下暂无匹配「{searchQuery || clientFilter}」的 Skill。
            </p>
            <button
              type="button"
              onClick={() => {
                setFuncCat('all');
                setClientFilter('全部客户端');
              }}
              className="px-3.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              重置查看全部样式
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {visibleShowcases.map((skill, idx) => (
                <article
                  key={skill.id}
                  className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
                >
                  <div>
                    {/* Flush Edge-to-Edge Studio Viewport */}
                    <ViewportLazyStage eager={idx < 4} label={skill.name}>
                      {renderLiveDemo(skill.demoKind)}
                    </ViewportLazyStage>

                    <div className="px-4 py-3.5 flex flex-col gap-1">
                      <div className="flex items-baseline justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => openSkillBrief(skill, idx)}
                          className="text-left min-w-0 flex-1 group"
                        >
                          <h3 className="font-title text-title-md text-light-on-surface group-hover:text-light-primary truncate transition-colors">
                            {skill.name}
                          </h3>
                        </button>
                        <span className="font-mono text-[11px] text-light-secondary shrink-0 whitespace-nowrap">
                          {skill.categoryLabel} · {skill.sourceRef}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                        {skill.tagline}
                      </p>
                    </div>
                  </div>

                  <footer className="px-5 py-3 bg-light-surface-container-low/50 border-t border-light-outline-variant/70 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => openSkillBrief(skill, idx)}
                        className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                      >
                        详情与 Prompt →
                      </button>
                      {skill.skillMdUrl && (
                        <>
                          <span aria-hidden="true" className="text-light-outline-variant">·</span>
                          <a
                            href={skill.skillMdUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                          >
                            SKILL.md ↗
                          </a>
                        </>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {skill.category === 'wechat-svg' && <CopyWeChatSvgButton skill={skill} />}
                      <CopySkillMdButton skillMdUrl={skill.skillMdUrl} skill={skill} />
                      <CopyButton
                        text={skill.installCmd}
                        label="复制安装"
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary font-label text-label-sm whitespace-nowrap shrink-0"
                      />
                    </div>
                  </footer>
                </article>
              ))}
            </div>

            {/* Progressive Batch Load Control to Keep Page Light as Styles Scale */}
            {shouldPaginate && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-light-surface-container-low/70 border border-light-outline-variant/75">
                <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  当前已加载 {visibleShowcases.length} / {filteredShowcases.length} 款样式展卡（{activeSubMenu || 'verified-skills'}）
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {remainingCount > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setVisibleLimit((n) => n + 6)}
                        className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-md whitespace-nowrap"
                      >
                        按需加载下 {Math.min(6, remainingCount)} 款 →
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleLimit(filteredShowcases.length)}
                        className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-on-surface whitespace-nowrap"
                      >
                        展开当前全部 ({filteredShowcases.length})
                      </button>
                    </>
                  ) : (
                    filteredShowcases.length > INITIAL_BATCH_SIZE && (
                      <button
                        type="button"
                        onClick={() => setVisibleLimit(INITIAL_BATCH_SIZE)}
                        className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary font-label text-label-sm text-light-on-surface whitespace-nowrap"
                      >
                        收起至首屏精选 {INITIAL_BATCH_SIZE} 款
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* Playable 8-Level Zero-Login AI Coding Self-Study Playground */}
      <AiCodingPlayground />

      {/* Google AdSense Placement */}
      <AdSenseSlot placement="feed" />

      {/* Section 3: MCP Quick Config + Optional Collapsible Extended Skill Index */}
      <section
        id="section-mcp-config"
        aria-label="MCP 客户端配置与备选技能索引"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        <div className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between border-b border-light-outline-variant/75 pb-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              MCP 通用配置模板
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary">JSON-RPC 2.0</span>
          </div>
          <pre className="p-3.5 rounded bg-[#0B111A] text-dark-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
            {MCP_CONFIG_JSON}
          </pre>
          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/75">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              适用于 Claude Code / Cursor / Cline
            </span>
            <CopyButton
              text={MCP_CONFIG_JSON}
              label="复制配置"
              copiedLabel="已复制"
              icon="content_copy"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm whitespace-nowrap"
            />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/75 pb-2.5">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                备选开源 Skill 速查索引（按需展开）
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                收起长列表避免首屏渲染负担，仅当你需要按关键词查找冷门工具时再展开查阅。
              </p>
            </div>
            <button
              type="button"
              aria-expanded={showIndexAppendix}
              onClick={() => setShowIndexAppendix((v) => !v)}
              className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-md text-light-on-surface whitespace-nowrap"
            >
              {showIndexAppendix ? '收起索引表' : `展开速查 (${appendixSkills.length})`}
            </button>
          </div>

          {showIndexAppendix ? (
            <div className="divide-y divide-light-outline-variant max-h-80 overflow-y-auto">
              {appendixSkills.map((s) => (
                <div key={s.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-title text-title-sm text-light-on-surface truncate">
                      {s.name}
                    </div>
                    <div className="font-body text-label-md text-light-on-surface-variant truncate">
                      {s.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isSafeExternalUrl(s.githubUrl) && (
                      <a
                        href={s.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-light-primary hover:underline whitespace-nowrap"
                      >
                        GitHub ↗
                      </a>
                    )}
                    <CopyButton
                      text={s.cloneCommand}
                      label="复制"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm whitespace-nowrap"
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
              当前默认聚焦上方 {TESTED_SKILL_SHOWCASES.length + 1} 款互不重复、带实时交互动效的核心 Skill（所有自研动效均已生成标准{' '}
              <a
                href="/skills/README.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-light-primary hover:underline font-mono"
              >
                skills/*/SKILL.md
              </a>{' '}
              可直接复制带走）；如需检索更多 GitHub 社区仓库，点击右上角「展开速查」即可。
            </p>
          )}
        </div>
      </section>

      {/* Section 4: Skill Deep Evaluation & Animated GIF Articles */}
      <section aria-label="Skill 动效与提效实测长文" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-light-outline-variant pb-2">
          <div>
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              Skill 深度动效实测长文与 GIF 图解 ({SKILL_EVAL_DOCS.length} 篇)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              配套公众号动图 + 原生 SMIL 架构图推送稿件，拆解每款特效的性能红线与可复用 SKILL.md 写法。
            </p>
          </div>
          <span className="font-mono text-label-sm text-light-secondary">
            GIF + SMIL SVG · 2026-12 实测
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
          {SKILL_EVAL_DOCS.map((doc) => {
            const matchedWeChatUrl = findPublishedWeChatUrlForTitle(doc.title, wechatLinks);
            const openDocBrief = () => {
              const brief = skillEvalDocToBrief(doc);
              onOpenCustomBrief(matchedWeChatUrl ? { ...brief, url: matchedWeChatUrl } : brief);
            };
            return (
              <article
                key={doc.id}
                className="h-full flex flex-col justify-between gap-3.5 p-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between font-mono text-label-sm text-light-on-surface-variant">
                    <span className="text-light-primary font-semibold">{doc.code}</span>
                    <span className="tabular-nums">{doc.date}</span>
                  </div>
                  <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                    {doc.title}
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                    {doc.summary}
                  </p>
                  <div className="font-mono text-label-sm text-light-secondary truncate">
                    {doc.tags.map((t) => `#${t}`).join(' ')}
                  </div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-light-outline-variant/75">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={openDocBrief}
                      className="font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                    >
                      阅读全文要点 →
                    </button>
                    {matchedWeChatUrl && (
                      <a
                        href={matchedWeChatUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
                      >
                        公众号原文 ↗
                      </a>
                    )}
                  </div>
                  <CopyButton
                    text={doc.cmd}
                    label="复制命令"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm whitespace-nowrap"
                  />
                </footer>
              </article>
            );
          })}
        </div>
      </section>

      {/* Channel-specific Own WeChat Link Pool */}
      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          title="我的公众号 · Skill 动效实测与拆解"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      <GeoSummaryBand page="skills" />
    </>
  );
}
