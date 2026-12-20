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
  WATER_RIPPLE_SHOWCASE,
  WECHAT_TECH_GUIDE,
  type SkillDemoKind,
  type SkillFuncCat,
  type TestedSkillShowcase,
} from '../data/skillShowcases';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { AiCodingPlayground } from '../components/AiCodingPlayground';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

export type { SkillFuncCat };

type UnifiedDemoKind = SkillDemoKind | 'water-ripple';
type UnifiedShowcaseItem = Omit<TestedSkillShowcase, 'demoKind'> & {
  demoKind: UnifiedDemoKind;
};

interface SyncedVerifiedSkill {
  id: string;
  name: string;
  category: string;
  description: string;
  githubUrl: string;
  cloneCommand: string;
  compatibility: string[];
  status: string;
  stars: number;
  forks: number;
  lastCheckedAt: string;
}

const UNIFIED_SHOWCASES: UnifiedShowcaseItem[] = [
  { ...WATER_RIPPLE_SHOWCASE, demoKind: 'water-ripple' },
  ...TESTED_SKILL_SHOWCASES,
];

const INITIAL_BATCH_SIZE = 9;

const SUB_NAV_ITEMS = [
  {
    id: 'verified-skills',
    anchor: 'section-verified-skills',
    label: 'Verified Agent Skills',
    count: `${freellmData.skills.length}`,
    icon: 'verified',
  },
  {
    id: 'mcp-radar',
    anchor: 'section-mcp-radar',
    label: '前端动效 & SVG 积木',
    count: `${UNIFIED_SHOWCASES.length}`,
    icon: 'auto_awesome',
  },
  {
    id: 'vibe-playground',
    anchor: 'section-vibe-playground',
    label: '8 关编程工坊',
    count: '8 关',
    icon: 'sports_esports',
  },
  {
    id: 'mcp-config',
    anchor: 'section-mcp-config',
    label: 'MCP 与开源雷达',
    count: `${(freellmData.radar || []).length}`,
    icon: 'data_object',
  },
  {
    id: 'skill-articles',
    anchor: 'section-skill-articles',
    label: '实测长文',
    count: `${SKILL_EVAL_DOCS.length}`,
    icon: 'menu_book',
  },
] as const;

const VERIFIED_CATEGORY_META: Record<
  string,
  { label: string; group: 'engineering' | 'planning' | 'design' | 'office' | 'writing' }
> = {
  development: { label: '开发工程', group: 'engineering' },
  'planning-office': { label: '规划与工程纪律', group: 'planning' },
  'product-design': { label: '产品与视觉设计', group: 'design' },
  documents: { label: '文档自动化', group: 'office' },
  'data-office': { label: '表格与数据', group: 'office' },
  presentations: { label: '演示文稿', group: 'office' },
  'email-office': { label: '内部沟通', group: 'office' },
  writing: { label: '内容去 AI 味', group: 'writing' },
};

const VERIFIED_CAT_TABS = [
  { id: 'all', label: '全部开源核验' },
  { id: 'engineering', label: '开发工程' },
  { id: 'planning', label: '规划与工程纪律' },
  { id: 'design', label: '产品与视觉设计' },
  { id: 'office', label: '文档与办公' },
  { id: 'writing', label: '写作润色' },
] as const;

type VerifiedCatGroup = (typeof VERIFIED_CAT_TABS)[number]['id'];

const VERIFIED_SOURCE_FILTERS = [
  { id: 'all', label: '全部来源' },
  { id: 'anthropic', label: 'Anthropic 官方' },
  { id: 'obra', label: 'Obra Superpowers' },
  { id: 'vercel', label: 'Vercel Labs' },
  { id: 'blader', label: 'Blader 开源' },
] as const;

type VerifiedSourceKey = (typeof VERIFIED_SOURCE_FILTERS)[number]['id'];

const VERIFIED_CLIENT_FILTERS = [
  '全部客户端',
  'Claude Code',
  'Cursor',
  'Gemini CLI',
  'OpenCode',
  'Codex',
] as const;

const SJ_EFFECT_TABS: Array<{ id: 'all' | SjEffectItem['cat']; label: string }> = [
  { id: 'all', label: `全部光学舞台 (${SJ_EFFECTS.length})` },
  { id: 'liquid', label: '液态与水波' },
  { id: 'mask', label: '遮罩与字效' },
  { id: 'interact', label: '交互反馈' },
  { id: 'ambient', label: '氛围光影' },
];

const FUNC_TABS: Array<{ id: SkillFuncCat; label: string; desc: string }> = [
  {
    id: 'all',
    label: `全部积木 (${UNIFIED_SHOWCASES.length})`,
    desc: `含首款自研 ui-water-ripple，按需懒加载保持 60fps`,
  },
  {
    id: 'shader',
    label: '物理与粒子',
    desc: '水波纹 / 星图连线 / 流星 / 星空穿梭 / 斥力微尘 / 纸屑 / 字符雨 / 雷达 / 频谱',
  },
  {
    id: 'material',
    label: '光影与边框',
    desc: '全息箔 / 玻璃 / 极光 / 流光按钮 / 旋转渐变框 / 3D 透视网格 / 胶片噪点',
  },
  {
    id: 'motion',
    label: '文字与微交互',
    desc: 'Dock / 解码 / 渐变字 / 打字机 / 逐字波浪 / 滑动指示器 / 水波按钮 / 折叠',
  },
  {
    id: 'scroll',
    label: '滚动与视差',
    desc: '顶部进度线 / 三层视差 / 堆叠卡片 / 双轨跑马灯 / 速度倾斜 / 遮罩揭开',
  },
  {
    id: 'wechat-svg',
    label: '公众号 SVG',
    desc: '零 JS 展开 / 滑动 / 热区标注 / 长按显影 / 翻牌抽签 / 信封 / 百叶窗 / 弹幕签章',
  },
  {
    id: 'ops',
    label: '提效与安全',
    desc: 'Bento 网格 / 骨架屏 Blur-Up / Token 压缩 / 安全审计 / 文档自动化',
  },
];

const EFFECT_CLIENT_FILTERS = ['全部客户端', 'Claude Code', 'Cursor', 'Gemini CLI', '微信公众号'] as const;

const HOT_SEARCH_KEYWORDS = ['context-mode', '安全审计', '水波纹', 'frontend-design', 'React', '公众号 SVG'];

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

const PLAYGROUND_PREVIEW_LEVELS = [
  '01 Token 记忆水杯',
  '02 Temperature 温度计',
  '03 Vibe Coding 搭页',
  '04 MCP 万能插座',
  '05 0 元免费模型池',
  '06 Git 版本后悔药',
  '07 .env 密钥保险箱',
  '08 上线 GEO 曝光',
];

const FLAGSHIP_PACK_PRESETS = [
  {
    id: 'anthropics-frontend-design',
    org: 'Anthropic 官方',
    name: 'frontend-design',
    stars: '176.5k',
    metric: '一键根治 AI 模板味',
    summary: '注入杂志级排版阶梯、克制色板与非对称网格规范，彻底告别“紫色渐变 + 胶囊堆砌”。',
    cmd: 'npx skills add anthropics/skills --skill frontend-design',
  },
  {
    id: 'obra-verification-before-completion',
    org: 'Obra Superpowers',
    name: 'verification-before-completion',
    stars: '287.0k',
    metric: '证据先于断言',
    summary: '强约束 Agent 在宣称完成或提交 PR 前实跑构建与单测并核对输出，大幅降低“假通过”。',
    cmd: 'git clone https://github.com/obra/superpowers.git',
  },
  {
    id: 'vercel-labs-react-best-practices',
    org: 'Vercel Engineering',
    name: 'vercel-react-best-practices',
    stars: '31.2k',
    metric: '消除请求瀑布与重绘',
    summary: 'Vercel 官方 React / Next.js 性能优化规则，直接指导服务端边界拆分与首包瘦身。',
    cmd: 'git clone https://github.com/vercel-labs/agent-skills.git',
  },
  {
    id: 'anthropics-docx',
    org: 'Anthropic 官方',
    name: 'docx',
    stars: '176.5k',
    metric: '省去 45 分钟手工排版',
    summary: '直接生成带目录层级、对比表格与 KPI 摘要卡的规范 Word 汇报文档（.docx）。',
    cmd: 'npx skills add anthropics/skills --skill docx',
  },
] as const;

interface FocusedPromptTarget {
  id: string;
  title: string;
  slug: string;
  prompt: string;
}

function formatStars(stars: number): string {
  if (stars >= 1000) return `${(stars / 1000).toFixed(1)}k`;
  return String(stars);
}

function getVerifiedSkillSource(skill: SyncedVerifiedSkill): {
  key: Exclude<VerifiedSourceKey, 'all'>;
  label: string;
  badgeClass: string;
  cliCommand: string;
} {
  if (skill.id.startsWith('anthropics-')) {
    return {
      key: 'anthropic',
      label: 'Anthropic 官方',
      badgeClass: 'bg-light-primary/10 text-light-primary border-light-primary/25',
      cliCommand: `npx skills add anthropics/skills --skill ${skill.name}`,
    };
  }
  if (skill.id.startsWith('obra-')) {
    return {
      key: 'obra',
      label: 'Obra Superpowers',
      badgeClass: 'bg-light-secondary/10 text-light-secondary border-light-secondary/25',
      cliCommand: skill.cloneCommand,
    };
  }
  if (skill.id.startsWith('vercel-labs-')) {
    return {
      key: 'vercel',
      label: 'Vercel Engineering',
      badgeClass: 'bg-slate-900/8 text-slate-800 border-slate-300',
      cliCommand: skill.cloneCommand,
    };
  }
  return {
    key: 'blader',
    label: 'Blader 开源',
    badgeClass: 'bg-amber-500/12 text-amber-800 border-amber-300/70',
    cliCommand: skill.cloneCommand,
  };
}

function classifyShowcaseAction(skill: UnifiedShowcaseItem): {
  kind: 'svg' | 'cli' | 'prompt';
  badgeLabel: string;
  copyLabel: string;
  copyText: string;
} {
  if (skill.category === 'wechat-svg') {
    return {
      kind: 'svg',
      badgeLabel: '零 JS SVG',
      copyLabel: '复制 SVG 源码',
      copyText: buildWeChatSvgSnippet(skill),
    };
  }
  const cmd = skill.installCmd.trim();
  const isRealCli = /^(npx|npm|bun|git|mkdir|curl|claude\s+plugin)/i.test(cmd);
  if (isRealCli) {
    return {
      kind: 'cli',
      badgeLabel: 'CLI 命令',
      copyLabel: '复制安装命令',
      copyText: cmd,
    };
  }
  return {
    kind: 'prompt',
    badgeLabel: 'Prompt 规范',
    copyLabel: '复制 Prompt',
    copyText: `[Skill: ${skill.slug}] ${skill.name}：${skill.tagline}。实测约束：${skill.pitfallTip}`,
  };
}

function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
}

function SoftLazyStage({
  eager,
  label,
  heightClass = 'h-52',
  children,
}: {
  eager: boolean;
  label: string;
  heightClass?: string;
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
    <div ref={hostRef} className={`w-full ${heightClass} bg-[#0B111A] overflow-hidden relative`}>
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

function renderLiveDemo(kind: UnifiedDemoKind) {
  switch (kind) {
    case 'water-ripple': return <RippleEffectDemo compact fillHeight />;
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
  activeSubMenu,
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
  // Inline search synced with global searchQuery
  const [localSearch, setLocalSearch] = useState(searchQuery);
  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Sub-nav & collapsible 8-level playground state
  const [currentSectionId, setCurrentSectionId] = useState<string>(activeSubMenu || 'verified-skills');
  const [playgroundOpen, setPlaygroundOpen] = useState<boolean>(activeSubMenu === 'vibe-playground');

  useEffect(() => {
    if (!activeSubMenu) return;
    setCurrentSectionId(activeSubMenu);
    if (activeSubMenu === 'vibe-playground') {
      setPlaygroundOpen(true);
    }
  }, [activeSubMenu]);

  // Bento flagship preset selector
  const [flagshipIdx, setFlagshipIdx] = useState(0);

  // Verified 30 Open-Source Skills filters
  const [verifiedCat, setVerifiedCat] = useState<VerifiedCatGroup>('all');
  const [verifiedSource, setVerifiedSource] = useState<VerifiedSourceKey>('all');
  const [verifiedClient, setVerifiedClient] = useState<(typeof VERIFIED_CLIENT_FILTERS)[number]>('全部客户端');

  // Effects & WeChat SVG Gallery state (64 unified blocks + 12 optical stages)
  const [effectsViewMode, setEffectsViewMode] = useState<'catalog' | 'optical' | 'wechat'>('catalog');
  const [sjCat, setSjCat] = useState<'all' | SjEffectItem['cat']>('all');
  const [targetPageId, setTargetPageId] = useState<string>(SJ_TEMPLATES[0].id);
  const [targetSlot, setTargetSlot] = useState<string>(SJ_EFFECT_SLOTS[0]);
  const [focusedItem, setFocusedItem] = useState<FocusedPromptTarget>({
    id: WATER_RIPPLE_SHOWCASE.id,
    title: WATER_RIPPLE_SHOWCASE.name,
    slug: WATER_RIPPLE_SHOWCASE.slug,
    prompt: `[Skill: ${WATER_RIPPLE_SHOWCASE.slug}] ${WATER_RIPPLE_SHOWCASE.tagline}。遵守：${WATER_RIPPLE_SHOWCASE.pitfallTip}`,
  });
  const [previewEffect, setPreviewEffect] = useState<SjEffectItem | null>(null);
  const [dockExpanded, setDockExpanded] = useState(false);

  const [funcCat, setFuncCat] = useState<SkillFuncCat>('all');
  const [effectClientFilter, setEffectClientFilter] = useState<(typeof EFFECT_CLIENT_FILTERS)[number]>('全部客户端');
  const [visibleLimit, setVisibleLimit] = useState<number>(INITIAL_BATCH_SIZE);

  useEffect(() => {
    if (!previewEffect) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewEffect(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [previewEffect]);

  const q = localSearch.trim().toLowerCase();

  const allVerifiedSkills = freellmData.skills as SyncedVerifiedSkill[];

  const verifiedCatCounts = useMemo(() => {
    const counts: Record<VerifiedCatGroup, number> = {
      all: allVerifiedSkills.length,
      engineering: 0,
      planning: 0,
      design: 0,
      office: 0,
      writing: 0,
    };
    for (const s of allVerifiedSkills) {
      const grp = VERIFIED_CATEGORY_META[s.category]?.group || 'engineering';
      counts[grp] += 1;
    }
    return counts;
  }, [allVerifiedSkills]);

  const filteredVerifiedSkills = useMemo(() => {
    return allVerifiedSkills.filter((s) => {
      const meta = VERIFIED_CATEGORY_META[s.category] || { label: s.category, group: 'engineering' };
      const src = getVerifiedSkillSource(s);
      const catOk = verifiedCat === 'all' || meta.group === verifiedCat;
      const srcOk = verifiedSource === 'all' || src.key === verifiedSource;
      const clientOk =
        verifiedClient === '全部客户端' ||
        verifiedClient === 'Cursor' ||
        verifiedClient === 'Gemini CLI' ||
        (s.compatibility || []).some((c) => c.toLowerCase() === verifiedClient.toLowerCase());
      const searchOk =
        !q ||
        `${s.name} ${s.id} ${s.category} ${meta.label} ${src.label} ${s.description} ${(s.compatibility || []).join(' ')}`
          .toLowerCase()
          .includes(q);
      return catOk && srcOk && clientOk && searchOk;
    });
  }, [allVerifiedSkills, verifiedCat, verifiedSource, verifiedClient, q]);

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
      all: UNIFIED_SHOWCASES.length,
      shader: 0,
      material: 0,
      motion: 0,
      scroll: 0,
      'wechat-svg': 0,
      ops: 0,
    };
    for (const s of UNIFIED_SHOWCASES) counts[s.category] += 1;
    return counts;
  }, []);

  const filteredShowcases = useMemo(() => {
    return UNIFIED_SHOWCASES.filter((item) => {
      const effectiveCat = effectsViewMode === 'wechat' ? 'wechat-svg' : funcCat;
      const catOk = effectiveCat === 'all' || item.category === effectiveCat;
      const clientOk =
        effectsViewMode === 'wechat' ||
        effectClientFilter === '全部客户端' ||
        item.compatibility.some((c) => c.toLowerCase() === effectClientFilter.toLowerCase());
      const searchOk =
        !q ||
        `${item.name} ${item.slug} ${item.sourceRef} ${item.tagline} ${item.categoryLabel} ${item.engineLabel} ${item.testedScenario} ${item.measuredOutcome}`
          .toLowerCase()
          .includes(q);
      return catOk && clientOk && searchOk;
    });
  }, [effectsViewMode, funcCat, effectClientFilter, q]);

  const shouldPaginate =
    effectsViewMode === 'catalog' && funcCat === 'all' && !q && effectClientFilter === '全部客户端';
  const visibleShowcases = shouldPaginate ? filteredShowcases.slice(0, visibleLimit) : filteredShowcases;
  const remainingCount = shouldPaginate ? Math.max(0, filteredShowcases.length - visibleShowcases.length) : 0;

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'skills');
  const skillOriginalPosts = useMemo(
    () => ORIGINAL_HOME_POSTS.filter((p) => p.channel === 'skills'),
    []
  );

  const contextSkill = useMemo(
    () => TESTED_SKILL_SHOWCASES.find((s) => s.slug === 'mksglu-context-mode')!,
    []
  );
  const securitySkill = useMemo(
    () => TESTED_SKILL_SHOWCASES.find((s) => s.slug === 'cloudflare-security-audit')!,
    []
  );
  const activeFlagship = FLAGSHIP_PACK_PRESETS[flagshipIdx] || FLAGSHIP_PACK_PRESETS[0];

  const openSkillBrief = (skill: Omit<TestedSkillShowcase, 'demoKind'>, index: number) => {
    onOpenCustomBrief({
      id: skill.id,
      slug: skill.slug,
      code: String(index + 1).padStart(2, '0'),
      cat: `交互积木 · ${skill.categoryLabel}`,
      sourceRef: skill.sourceRef,
      meta: `${skill.engineLabel} · 兼容 ${skill.compatibility.join(' / ')}`,
      title: skill.name,
      summary: `${skill.tagline}。实测结论：${skill.measuredOutcome}`,
      cmd: skill.installCmd,
      promptExample: `请仅在「${targetPage.title}」的「${targetSlot}」部位参考 ${skill.slug} 实现该效果（${skill.tagline}），并遵循：${skill.pitfallTip}`,
      skillMdText: buildSkillMdDocument(skill),
      skillMdUrl: skill.skillMdUrl,
      wechatSvgCode: skill.category === 'wechat-svg' ? buildWeChatSvgSnippet(skill) : undefined,
      compatibility: skill.compatibility,
      points: [
        `实测场景：${skill.testedScenario}`,
        `量化效果：${skill.measuredOutcome}`,
        `避坑建议：${skill.pitfallTip}`,
        ...skill.briefPoints,
      ],
    });
  };

  const openVerifiedSkillBrief = (skill: SyncedVerifiedSkill, index: number) => {
    const src = getVerifiedSkillSource(skill);
    const catMeta = VERIFIED_CATEGORY_META[skill.category] || { label: skill.category, group: 'engineering' };
    const structuredSkillMd = `---
name: ${skill.name}
source: ${src.label}
category: ${catMeta.label}
status: ${skill.status}
github: ${skill.githubUrl}
---

# ${skill.name}

## 适用场景与核心能力
${skill.description}

## 安装与客户端兼容
- 核验状态：已核验（最近核验 ${skill.lastCheckedAt} · GitHub ★ ${formatStars(skill.stars)}）
- 原生兼容客户端：${(skill.compatibility || []).join(' / ')}（同时可通过 SKILL.md / .mdc 适配 Cursor 与 Gemini CLI）
- 获取命令：\`${src.cliCommand}\`
`;

    onOpenCustomBrief({
      id: skill.id,
      slug: skill.name,
      code: `V-${String(index + 1).padStart(2, '0')}`,
      cat: `Verified Skill · ${catMeta.label}`,
      sourceRef: src.label,
      meta: `★ ${formatStars(skill.stars)} · 已核验 (${skill.lastCheckedAt})`,
      title: `${skill.name} — ${src.label}`,
      summary: skill.description,
      cmd: src.cliCommand,
      skillMdText: structuredSkillMd,
      url: skill.githubUrl,
      compatibility: [...(skill.compatibility || []), 'Cursor (.mdc)', 'Gemini CLI'],
      points: [
        `来源背书：${src.label} 开源仓库（GitHub ★ ${skill.stars.toLocaleString()} / Forks ${skill.forks.toLocaleString()}）。`,
        `推荐 CLI 安装：${src.cliCommand}，或在上方切换 Cursor / Gemini CLI 获取对应规则目录命令。`,
        `源码核验地址：${skill.githubUrl}（最近核验：${skill.lastCheckedAt}）。`,
      ],
    });
  };

  const jumpToSection = (subId: string, anchor: string) => {
    setCurrentSectionId(subId);
    if (subId === 'vibe-playground') {
      setPlaygroundOpen(true);
    }
    requestAnimationFrame(() => {
      setTimeout(() => {
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 30);
    });
  };

  return (
    <div className="flex flex-col gap-8 pb-32">
      {/* === TOP HERO: Editorial Positioning + Inline Live Search + Quick Classification === */}
      <section className="rounded-2xl bg-white/95 border border-sj-outline-variant p-6 lg:p-8 flex flex-col gap-6 shadow-[0_2px_18px_rgba(15,23,42,0.045)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary/10 border border-light-secondary/25 text-light-secondary text-[11px] font-semibold">
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">verified</span>
                <span>核验目录 · 拒绝空壳代码</span>
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                Claude Code · Cursor · Gemini CLI · 微信公众号
              </span>
            </div>
            <h1 className="font-headline text-3xl lg:text-[2.35rem] leading-tight text-slate-900 tracking-tight text-balance">
              Verified Agent Skills 与前端交互积木展厅
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed text-pretty">
              清晰分流两类核心资产：上方聚焦 <strong>{allVerifiedSkills.length} 款已核验开源 Agent Skills</strong>（Anthropic / Obra Superpowers / Vercel / Blader 全量中文解读），下方提供 <strong>{UNIFIED_SHOWCASES.length} 款可交互前端动效与公众号零 JS SVG 积木</strong>（含自研水波纹画布与 12 款光学舞台），每张卡片均提供真实 CLI / SVG / SKILL.md 规范。
            </p>
          </div>

          {/* Honest, Non-Overlapping Inventory Counters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2.5 shrink-0">
            {[
              { value: String(allVerifiedSkills.length), label: '核验开源 Skills', accent: 'text-light-primary' },
              { value: String(UNIFIED_SHOWCASES.length), label: '交互动效 & SVG', accent: 'text-light-secondary' },
              { value: String(SKILL_EVAL_DOCS.length), label: '实测深度长文', accent: 'text-slate-900' },
              { value: '8 关', label: '免登录编程工坊', accent: 'text-slate-900' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="px-3.5 py-2.5 rounded-xl bg-sj-surface border border-sj-outline-variant/80 flex flex-col gap-0.5 min-w-[112px]"
              >
                <span className={`font-mono text-lg font-bold tabular-nums leading-tight ${stat.accent}`}>
                  {stat.value}
                </span>
                <span className="text-[11px] text-slate-500 whitespace-nowrap">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Inline Real-Time Search + Quick Keyword Pills */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 pt-4 border-t border-sj-outline-variant/70">
          <div className="relative flex-1">
            <span
              className="material-symbols-outlined text-[19px] text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              aria-label="实时搜索 Verified Skills、前端动效与公众号 SVG"
              placeholder="实时搜索 30 款核验 Skills / 64 款交互积木（如 context-mode、安全审计、React、水波纹、SVG）..."
              className="w-full pl-10 pr-20 py-2.5 rounded-xl bg-sj-surface border border-sj-outline-variant text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-light-primary focus:outline-none transition-colors"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-lg bg-slate-200/80 hover:bg-slate-300/80 text-[11px] font-medium text-slate-700"
              >
                清空
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400 mr-0.5 whitespace-nowrap">快搜：</span>
            {HOT_SEARCH_KEYWORDS.map((kw) => {
              const active = localSearch.trim().toLowerCase() === kw.toLowerCase();
              return (
                <button
                  key={kw}
                  type="button"
                  onClick={() => setLocalSearch(active ? '' : kw)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-white border-light-primary'
                      : 'bg-white text-slate-600 border-sj-outline-variant hover:border-light-primary/60 hover:text-light-primary'
                  }`}
                >
                  {kw}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* === STICKY SECONDARY SUB-NAV BAR (synced with activeSubMenu & navConfig anchors) === */}
      <nav
        aria-label="风格与特效二级导航"
        className="sticky top-[68px] z-30 -mx-1 px-1"
      >
        <div className="rounded-xl bg-white/92 backdrop-blur-md border border-sj-outline-variant shadow-[0_6px_22px_rgba(15,23,42,0.06)] px-2.5 py-2 flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5">
            {SUB_NAV_ITEMS.map((item) => {
              const active = currentSectionId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => jumpToSection(item.id, item.anchor)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-primary text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-sj-surface-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  <span
                    className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
          {q && (
            <span className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-mono text-light-secondary shrink-0 pr-1">
              <span>命中：{filteredVerifiedSkills.length} 核验 / {filteredShowcases.length} 积木</span>
            </span>
          )}
        </div>
      </nav>

      {/* ========================================================================= */}
      {/* SECTION 1: VERIFIED AGENT SKILLS (Bento Top 4 + Full 30 Open-Source Grid) */}
      {/* ========================================================================= */}
      <section
        id="section-verified-skills"
        aria-label="Verified Agent Skills 精选与全量核验目录"
        className="flex flex-col gap-7 scroll-mt-32"
      >
        {/* 1A: Asymmetric Bento Top 4 Flagship Skills Strip */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-light-secondary tracking-wide">
                BENTO 精选推荐带 · TOP 4 王牌 SKILL
              </p>
              <h2 className="font-headline text-2xl lg:text-[1.85rem] text-slate-900 tracking-tight">
                先装这 4 个王牌 Skill，省 Token、防翻车、提颜值一步到位
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">
              量化实测对比 · 真实可运行 CLI / SKILL.md
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Bento Card 1 (7 cols): context-mode with Before/After + Live Interactive Demo */}
            <article
              onMouseMove={handleSpotlightMove}
              className="lg:col-span-7 rounded-2xl bg-[#0B111A] text-on-terminal border border-white/12 p-5 lg:p-6 flex flex-col justify-between gap-5 shadow-[0_12px_32px_rgba(11,17,26,0.18)] skill-card-lift skill-spotlight-card skill-spotlight-dark overflow-hidden"
            >
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
                <div className="md:col-span-7 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-terminal-accent/15 border border-terminal-accent/35 text-terminal-accent text-[11px] font-semibold">
                        GitHub · mksglu/context-mode
                      </span>
                      <span className="text-[11px] font-mono text-white/60">已核验 · 提效必装 #1</span>
                    </div>
                    <h3 className="font-headline text-xl lg:text-2xl text-white leading-snug">
                      上下文蒸馏压缩插件 · 直省 98.6% Token
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      本地沙箱 + SQLite FTS5 自动过滤万行测试报错与网页 DOM 快照，把 128K 脏载荷压成 1.8K 精准根因，免费模型限流直接少一半。
                    </p>
                  </div>

                  {/* Before / After Quantified Comparison Strip */}
                  <div className="rounded-xl bg-white/[0.05] border border-white/10 p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">裸跑原始日志输入</span>
                      <span className="text-rose-300 line-through tabular-nums">128,400 tokens</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-full bg-rose-400/50 rounded-full" />
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono pt-0.5">
                      <span className="text-terminal-accent font-semibold">开启 context-mode 后</span>
                      <span className="text-terminal-accent font-bold tabular-nums">1,780 tokens (-98.6%)</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-[4%] min-w-[10px] bg-terminal-accent rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Live Embedded Interactive Stage */}
                <div className="md:col-span-5 rounded-xl overflow-hidden border border-white/12 bg-[#070B12] min-h-[188px] [&>*]:!h-full [&>*]:!rounded-none [&>*]:!border-0">
                  <ContextCompressionDemo />
                </div>
              </div>

              <div className="relative z-10 pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {contextSkill.compatibility.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded bg-white/10 text-[11px] font-mono text-white/85"
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openSkillBrief(contextSkill, 0)}
                    className="px-3 py-1.5 rounded-lg border border-white/20 text-xs font-medium text-white/90 hover:bg-white/10 transition-colors whitespace-nowrap"
                  >
                    安装引导 & 规范
                  </button>
                  <CopyButton
                    text={contextSkill.installCmd}
                    label="复制 CLI 命令"
                    copiedLabel="已复制"
                    icon="terminal"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-terminal-accent text-terminal-bg font-semibold text-xs hover:opacity-92 transition-opacity whitespace-nowrap"
                  />
                </div>
              </div>
            </article>

            {/* Bento Card 2 (5 cols): Cloudflare Security Audit Guardrail */}
            <article
              onMouseMove={handleSpotlightMove}
              className="lg:col-span-5 rounded-2xl bg-white/95 border border-sj-outline-variant p-5 flex flex-col justify-between gap-4 shadow-[0_4px_20px_rgba(15,23,42,0.05)] hover:border-light-primary/60 skill-card-lift skill-spotlight-card overflow-hidden"
            >
              <div className="relative z-10 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/12 border border-amber-400/40 text-amber-900 text-[11px] font-semibold">
                    Cloudflare 官方 · Security Audit
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-light-secondary">
                    10 秒发布前体检
                  </span>
                </div>
                <div>
                  <h3 className="font-headline text-xl text-slate-900 leading-snug">
                    对抗式安全审计护栏 Skill
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    在提交 PR 前自动扫描前端密钥硬编码、SQL 拼接、SSRF 与 XSS 注入，并直接生成参数化修复 Diff。
                  </p>
                </div>
                <div className="rounded-xl overflow-hidden border border-sj-outline-variant/80 h-40 [&>*]:!h-full [&>*]:!rounded-none [&>*]:!border-0">
                  <SecurityScannerDemo />
                </div>
              </div>

              <div className="relative z-10 pt-3 border-t border-sj-outline-variant/70 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1">
                  {securitySkill.compatibility.map((c) => (
                    <span
                      key={c}
                      className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-mono text-slate-700"
                    >
                      {c}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openSkillBrief(securitySkill, 1)}
                    className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
                  >
                    看规范
                  </button>
                  <CopyButton
                    text={securitySkill.installCmd}
                    label="复制 CLI"
                    copiedLabel="已复制"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 whitespace-nowrap"
                  />
                </div>
              </div>
            </article>

            {/* Bento Card 3 (5 cols): UI Water Ripple Showcase (now unified & prominent!) */}
            <article
              onMouseMove={handleSpotlightMove}
              className="lg:col-span-5 rounded-2xl bg-[#0E1722] text-white border border-white/12 overflow-hidden flex flex-col justify-between shadow-[0_10px_28px_rgba(14,23,34,0.16)] skill-card-lift skill-spotlight-card skill-spotlight-dark"
            >
              <div className="relative z-10 h-44 border-b border-white/10">
                <RippleEffectDemo compact fillHeight />
              </div>
              <div className="relative z-10 p-5 flex flex-col gap-3 flex-1 justify-between">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-terminal-accent/15 text-terminal-accent font-mono text-[11px]">
                      FreeLLM 自研 · 真实 SKILL.md
                    </span>
                    <span className="font-mono text-[11px] text-white/70">Canvas 2D · 60 FPS</span>
                  </div>
                  <h3 className="font-headline text-lg text-white leading-snug">
                    UI Water Ripple 物理水波纹技能
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    零 WebGL 依赖、并发波纹 ≤ 18 帧率红线、内置 `prefers-reduced-motion` 降级。点击上方画布可立即激起谐波水纹。
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openSkillBrief(WATER_RIPPLE_SHOWCASE, 0)}
                    className="text-xs font-medium text-terminal-accent hover:underline whitespace-nowrap"
                  >
                    预览真实 SKILL.md →
                  </button>
                  <div className="flex items-center gap-1.5">
                    {onToggleRecipeSkill && (
                      <button
                        type="button"
                        onClick={() => onToggleRecipeSkill(WATER_RIPPLE_SHOWCASE.slug)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition-colors whitespace-nowrap ${
                          selectedSkillSlugs.includes(WATER_RIPPLE_SHOWCASE.slug)
                            ? 'bg-terminal-accent/20 border-terminal-accent text-terminal-accent'
                            : 'border-white/20 text-white/85 hover:bg-white/10'
                        }`}
                      >
                        {selectedSkillSlugs.includes(WATER_RIPPLE_SHOWCASE.slug) ? '✓ 已入起飞包' : '+ 起飞包'}
                      </button>
                    )}
                    <CopyButton
                      text={WATER_RIPPLE_SHOWCASE.installCmd}
                      label="复制 curl"
                      copiedLabel="已复制"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-slate-900 font-semibold text-xs hover:bg-slate-100 whitespace-nowrap"
                    />
                  </div>
                </div>
              </div>
            </article>

            {/* Bento Card 4 (7 cols): Anthropic / Obra / Vercel Flagship Switcher */}
            <article
              onMouseMove={handleSpotlightMove}
              className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-white via-white to-sj-surface-low/80 border border-sj-outline-variant p-5 lg:p-6 flex flex-col justify-between gap-4 shadow-[0_4px_20px_rgba(15,23,42,0.05)] hover:border-light-primary/60 skill-card-lift skill-spotlight-card overflow-hidden"
            >
              <div className="relative z-10 flex flex-col gap-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-primary/10 border border-light-primary/25 text-light-primary text-[11px] font-semibold">
                    开源官方旗舰三巨头 · Anthropic / Obra / Vercel
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    合计 ★ 494k+ 社区核验
                  </span>
                </div>

                {/* Flagship Preset Switcher Tabs */}
                <div className="flex flex-wrap gap-1.5">
                  {FLAGSHIP_PACK_PRESETS.map((preset, idx) => {
                    const active = idx === flagshipIdx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setFlagshipIdx(idx)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-light-primary text-white border-light-primary'
                            : 'bg-white text-slate-700 border-sj-outline-variant hover:border-light-primary/50'
                        }`}
                      >
                        {preset.name}
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-white border border-sj-outline-variant/90 p-4 flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-light-primary">{activeFlagship.org}</span>
                      <span className="text-slate-300">·</span>
                      <span className="font-mono text-xs text-slate-600 tabular-nums">
                        ★ {activeFlagship.stars}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-light-secondary-container/50 text-light-on-secondary-container text-[11px] font-semibold">
                      {activeFlagship.metric}
                    </span>
                  </div>
                  <h3 className="font-title text-base font-bold text-slate-900">
                    {activeFlagship.name}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {activeFlagship.summary}
                  </p>
                  <div className="mt-1 rounded-lg bg-terminal-bg text-on-terminal px-3 py-2 font-mono text-[11.5px] flex items-center justify-between gap-3 overflow-x-auto">
                    <code className="truncate">{activeFlagship.cmd}</code>
                    <CopyButton
                      text={activeFlagship.cmd}
                      label="复制"
                      copiedLabel="已复制"
                      icon="content_copy"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/12 hover:bg-white/20 text-terminal-accent text-[11px] font-medium shrink-0 whitespace-nowrap"
                    />
                  </div>
                </div>
              </div>

              <div className="relative z-10 pt-3 border-t border-sj-outline-variant/70 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-500">
                  下方已全量展开全部 {allVerifiedSkills.length} 条已核验中文开源 Skills（取消折叠截断）
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const matched = allVerifiedSkills.find((s) => s.id === activeFlagship.id);
                    if (matched) {
                      openVerifiedSkillBrief(matched, allVerifiedSkills.indexOf(matched));
                    }
                  }}
                  className="text-xs font-semibold text-light-primary hover:underline whitespace-nowrap"
                >
                  查看三端安装引导 →
                </button>
              </div>
            </article>
          </div>
        </div>

        {/* 1B: Full 30 Verified Open-Source Agent Skills Directory (Expanded by default, zero slice(0,18)) */}
        <div className="rounded-2xl bg-white/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-5 shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-sj-outline-variant/70 pb-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-light-primary">
                  OPEN-SOURCE VERIFIED DIRECTORY
                </span>
                <span className="px-2 py-0.5 rounded-full bg-light-secondary/10 text-light-secondary text-[11px] font-mono font-semibold tabular-nums">
                  全量 {allVerifiedSkills.length} 条 · 已汉化
                </span>
              </div>
              <h2 className="font-headline text-2xl text-slate-900 tracking-tight">
                已核验开源 Agent Skills 完整目录
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                全部 {allVerifiedSkills.length} 条精选开源技能均已补全中文摘要与使用场景，附带 GitHub Stars、核验日期、兼容客户端与真实 CLI 安装命令。
              </p>
            </div>

            {/* Source Filter */}
            <div className="flex flex-wrap items-center gap-1.5">
              {VERIFIED_SOURCE_FILTERS.map((src) => {
                const active = verifiedSource === src.id;
                return (
                  <button
                    key={src.id}
                    type="button"
                    onClick={() => setVerifiedSource(src.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-sj-surface text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    }`}
                  >
                    {src.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Category + Client Filter Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div role="tablist" aria-label="Verified Skills 分类" className="flex flex-wrap items-center gap-2">
              {VERIFIED_CAT_TABS.map((tab) => {
                const active = verifiedCat === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setVerifiedCat(tab.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-white border-light-primary'
                        : 'bg-white text-slate-600 border-sj-outline-variant hover:border-light-primary/60 hover:text-slate-900'
                    }`}
                  >
                    {tab.label} ({verifiedCatCounts[tab.id]})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 mr-0.5 whitespace-nowrap">客户端：</span>
              {VERIFIED_CLIENT_FILTERS.map((client) => {
                const active = verifiedClient === client;
                return (
                  <button
                    key={client}
                    type="button"
                    onClick={() => setVerifiedClient(client)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-light-secondary text-white'
                        : 'bg-sj-surface text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {client}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 30 Verified Skills Grid */}
          {filteredVerifiedSkills.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center flex flex-col items-center gap-3">
              <p className="text-sm text-slate-500">
                当前筛选下暂无匹配的开源 Verified Skill。
              </p>
              <button
                type="button"
                onClick={() => {
                  setVerifiedCat('all');
                  setVerifiedSource('all');
                  setVerifiedClient('全部客户端');
                  setLocalSearch('');
                }}
                className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
              >
                重置筛选查看全部 {allVerifiedSkills.length} 条
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredVerifiedSkills.map((skill, idx) => {
                const src = getVerifiedSkillSource(skill);
                const catMeta = VERIFIED_CATEGORY_META[skill.category] || {
                  label: skill.category,
                  group: 'engineering',
                };
                return (
                  <article
                    key={skill.id}
                    onMouseMove={handleSpotlightMove}
                    className="rounded-xl bg-white border border-sj-outline-variant hover:border-light-primary/65 p-4 flex flex-col justify-between gap-3.5 shadow-[0_1px_6px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_24px_rgba(15,23,42,0.08)] skill-card-lift skill-spotlight-card overflow-hidden"
                  >
                    <div className="relative z-10 flex flex-col gap-2.5">
                      {/* Endorsement + Verified Status + Stars */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold whitespace-nowrap ${src.badgeClass}`}
                        >
                          {src.label}
                        </span>
                        <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums shrink-0">
                          <span className="inline-flex items-center gap-0.5 text-light-secondary font-semibold">
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              verified
                            </span>
                            <span>已核验</span>
                          </span>
                          <span className="text-slate-600 font-semibold">
                            ★ {formatStars(skill.stars)}
                          </span>
                        </div>
                      </div>

                      {/* Name + Category */}
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-mono text-[15px] font-bold text-slate-900 truncate">
                          {skill.name}
                        </h3>
                        <span className="text-[11px] font-medium text-slate-500 shrink-0 whitespace-nowrap">
                          {catMeta.label}
                        </span>
                      </div>

                      {/* Full Localized Chinese Description */}
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {skill.description}
                      </p>

                      {/* Client Compatibility Badges */}
                      <div className="flex flex-wrap items-center gap-1 pt-0.5">
                        {(skill.compatibility || []).map((c) => (
                          <span
                            key={c}
                            className="px-2 py-0.5 rounded bg-sj-surface border border-sj-outline-variant/80 font-mono text-[10.5px] text-slate-600"
                          >
                            {c}
                          </span>
                        ))}
                        <span className="px-2 py-0.5 rounded bg-sj-surface-low/80 font-mono text-[10.5px] text-light-primary">
                          Cursor / Gemini 适配
                        </span>
                      </div>
                    </div>

                    {/* Footer: Real CLI Copy + Details Drawer + GitHub */}
                    <div className="relative z-10 pt-3 border-t border-sj-outline-variant/70 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CopyButton
                          text={src.cliCommand}
                          label="复制 CLI"
                          copiedLabel="已复制"
                          icon="terminal"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-terminal-bg text-on-terminal hover:bg-slate-800 font-mono text-[11px] font-medium whitespace-nowrap transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => openVerifiedSkillBrief(skill, idx)}
                          className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
                        >
                          三端引导
                        </button>
                      </div>
                      {isSafeExternalUrl(skill.githubUrl) && (
                        <a
                          href={skill.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 text-[11px] font-mono text-slate-500 hover:text-light-primary whitespace-nowrap shrink-0"
                        >
                          <span>GitHub</span>
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: INTERACTIVE FRONTEND VFX & WECHAT ZERO-JS SVG GALLERY (64)     */}
      {/* ========================================================================= */}
      <section
        id="section-mcp-radar"
        aria-label="前端交互动效与公众号零 JS SVG 积木展厅"
        className="flex flex-col gap-6 scroll-mt-32"
      >
        <div className="rounded-2xl bg-white/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-5 shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-light-secondary">
                  FRONTEND VFX & WECHAT 0-JS SVG STUDIO
                </span>
                <span className="px-2 py-0.5 rounded-full bg-sj-surface-low text-light-primary font-mono text-[11px] font-semibold">
                  共 {UNIFIED_SHOWCASES.length} 款可交互积木（含水波纹）
                </span>
              </div>
              <h2 className="font-headline text-2xl lg:text-[1.9rem] text-slate-900 tracking-tight">
                前端动效与公众号零 JS SVG 积木展厅
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                独立分流自上方 Agent Skills：每张卡片均可现场点击/悬停试玩，诚实区分「CLI 命令」「Prompt 规范」与「公众号 SVG 源码」，并提供目标页面与挂载部位锁定。
              </p>
            </div>

            {/* Sub-mode Switcher: Full 64 Blocks / 12 Optical Stages / 8 WeChat SVG */}
            <div
              role="tablist"
              aria-label="展厅视图模式"
              className="inline-flex p-1 rounded-xl bg-sj-surface border border-sj-outline-variant self-start lg:self-auto gap-1 shrink-0"
            >
              {(
                [
                  { id: 'catalog', label: `全部积木 (${UNIFIED_SHOWCASES.length})` },
                  { id: 'optical', label: `12 款光学舞台` },
                  { id: 'wechat', label: `公众号 SVG (8)` },
                ] as const
              ).map((m) => {
                const active = effectsViewMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setEffectsViewMode(m.id);
                      if (m.id === 'wechat') setFuncCat('wechat-svg');
                      else if (m.id === 'catalog' && funcCat === 'wechat-svg') setFuncCat('all');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Page + Slot Selector Bar (Scoped cleanly to VFX studio!) */}
          <div className="p-3.5 rounded-xl bg-sj-surface-low/75 border border-sj-outline-variant/80 flex flex-col lg:flex-row lg:items-center gap-3.5">
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold text-light-primary whitespace-nowrap">
                01 目标页面
              </span>
              <select
                aria-label="选择要加特效的页面"
                value={targetPageId}
                onChange={(e) => setTargetPageId(e.target.value)}
                className="min-w-0 max-w-[240px] px-3 py-1.5 rounded-lg bg-white border border-sj-outline-variant text-xs font-medium text-slate-800 focus:border-light-primary focus:ring-0"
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
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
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

          {/* Sub-filters depending on view mode */}
          {effectsViewMode === 'optical' ? (
            <div role="tablist" aria-label="12 款光学舞台分类" className="flex flex-wrap items-center gap-2">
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
              <span className="text-[11px] text-slate-500 ml-auto">
                这 12 款为上方 64 款积木中的代表光学舞台预览，不重复计入总数
              </span>
            </div>
          ) : (
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {effectsViewMode === 'catalog' && (
                <div role="tablist" aria-label="交互积木分类" className="flex flex-wrap items-center gap-2">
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
              )}

              {effectsViewMode === 'catalog' && (
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {EFFECT_CLIENT_FILTERS.map((client) => {
                    const active = effectClientFilter === client;
                    return (
                      <button
                        key={client}
                        type="button"
                        onClick={() => setEffectClientFilter(client)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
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
              )}
            </div>
          )}

          {(effectsViewMode === 'wechat' || funcCat === 'wechat-svg' || effectClientFilter === '微信公众号') && (
            <div className="p-4 rounded-xl bg-sj-surface-low/80 border border-sj-outline-variant flex flex-col gap-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-light-secondary">
                  {WECHAT_TECH_GUIDE.ruleTitle}
                </span>
                <span className="text-xs text-slate-500">
                  下方 8 款均支持卡片底部一键复制零 JS SVG 源码
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {WECHAT_TECH_GUIDE.wechatRule} 技术长文推荐：{WECHAT_TECH_GUIDE.recommendedFour.join(' · ')}。
              </p>
              <p className="text-xs text-slate-500">{WECHAT_TECH_GUIDE.cautionNote}</p>
            </div>
          )}
        </div>

        {/* Mode A: 12 Optical Stages View */}
        {effectsViewMode === 'optical' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSjEffects.map((eff) => {
              const isFocused = focusedItem.id === eff.id;
              const inPack = selectedSkillSlugs.includes(eff.mappedSkillSlug);
              const linkedSkill = UNIFIED_SHOWCASES.find((s) => s.slug === eff.mappedSkillSlug);
              return (
                <article
                  key={eff.id}
                  onMouseMove={handleSpotlightMove}
                  onClick={() =>
                    setFocusedItem({
                      id: eff.id,
                      title: eff.title,
                      slug: eff.mappedSkillSlug,
                      prompt: eff.lockedPrompt,
                    })
                  }
                  className={`rounded-2xl bg-white/95 border overflow-hidden flex flex-col justify-between cursor-pointer shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] skill-card-lift skill-spotlight-card ${
                    isFocused
                      ? 'border-light-primary ring-2 ring-light-primary/20'
                      : 'border-sj-outline-variant hover:border-light-primary/60'
                  }`}
                >
                  <div className="relative z-10">
                    <div className="border-b border-sj-outline-variant/60 overflow-hidden">
                      <PremiumEffectStage effect={eff} />
                    </div>
                    <div className="p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-mono text-slate-500 truncate">
                          {linkedSkill?.sourceRef || eff.mappedSkillSlug}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-light-secondary/10 text-[11px] font-semibold text-light-secondary shrink-0 whitespace-nowrap">
                          {eff.badge}
                        </span>
                      </div>
                      <h3 className="font-title text-[15px] font-semibold text-slate-900 truncate">
                        {eff.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{eff.desc}</p>
                      <p className="text-[11px] font-mono text-slate-500 bg-sj-surface px-2.5 py-1.5 rounded-lg border border-sj-outline-variant/60">
                        {eff.spec}
                      </p>
                    </div>
                  </div>

                  <div className="relative z-10 px-4 py-3 border-t border-sj-outline-variant/60 bg-slate-50/70 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <CopyButton
                        text={`请仅在「${targetPage.title}」的「${targetSlot}」部位注入以下官方 Skill 特效，其余布局与配色保持原样：\n${eff.lockedPrompt}`}
                        label="复制 Prompt"
                        copiedLabel="已复制"
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-terminal-bg text-on-terminal text-[11px] font-medium whitespace-nowrap"
                      />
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
                        详情
                      </button>
                    </div>
                    {onToggleRecipeSkill && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleRecipeSkill(eff.mappedSkillSlug);
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap border transition-colors ${
                          inPack
                            ? 'bg-light-primary/10 border-light-primary text-light-primary'
                            : 'bg-white border-sj-outline-variant text-slate-700 hover:border-light-primary hover:text-light-primary'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          {inPack ? 'check' : 'add'}
                        </span>
                        <span>{inPack ? '已入包' : '起飞包'}</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : visibleShowcases.length === 0 ? (
          <div className="p-10 rounded-2xl bg-white/95 border border-dashed border-slate-300 text-center flex flex-col items-center gap-3">
            <p className="text-sm text-slate-500">
              当前筛选下暂无匹配「{localSearch || effectClientFilter}」的交互积木。
            </p>
            <button
              type="button"
              onClick={() => {
                setFuncCat('all');
                setEffectClientFilter('全部客户端');
                setLocalSearch('');
              }}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
            >
              重置查看全部 {UNIFIED_SHOWCASES.length} 款
            </button>
          </div>
        ) : (
          <>
            {/* Mode B & C: Unified 64 Interactive Blocks (or 8 WeChat SVG) with Upgraded Conversion Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {visibleShowcases.map((skill, idx) => {
                const inRecipe = selectedSkillSlugs.includes(skill.slug);
                const isFocused = focusedItem.id === skill.id;
                const lockedSkillPrompt = `[Skill: ${skill.slug}] 仅在指定部位注入「${skill.name}」（${skill.tagline}），遵守：${skill.pitfallTip}`;
                const action = classifyShowcaseAction(skill);
                return (
                  <article
                    key={skill.id}
                    onMouseMove={handleSpotlightMove}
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
                    className={`rounded-2xl bg-white/95 border overflow-hidden flex flex-col justify-between cursor-pointer shadow-[0_2px_12px_rgba(15,23,42,0.04)] hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] skill-card-lift skill-spotlight-card ${
                      isFocused
                        ? 'border-light-primary ring-2 ring-light-primary/20'
                        : 'border-sj-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    <div className="relative z-10 flex flex-col">
                      <div className="border-b border-sj-outline-variant/60">
                        <SoftLazyStage eager={idx < 6} label={skill.name}>
                          {renderLiveDemo(skill.demoKind)}
                        </SoftLazyStage>
                      </div>

                      <div className="p-4 flex flex-col gap-2.5">
                        {/* Source Endorsement + Engine Pill */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sj-surface border border-sj-outline-variant/80 text-[11px] font-semibold text-slate-700 truncate max-w-[62%]">
                            {skill.sourceRef}
                          </span>
                          <span className="font-mono text-[10.5px] text-light-secondary font-medium shrink-0 whitespace-nowrap">
                            {skill.engineLabel}
                          </span>
                        </div>

                        {/* Title & Tagline */}
                        <div className="flex flex-col gap-1">
                          <h3 className="font-title text-[15px] font-semibold text-slate-900 leading-snug line-clamp-1">
                            {skill.name}
                          </h3>
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {skill.tagline}
                          </p>
                        </div>

                        {/* Measured Outcome / Performance Indicator */}
                        <div className="px-2.5 py-2 rounded-lg bg-light-secondary-container/25 border border-light-secondary/20 flex items-start gap-1.5">
                          <span
                            className="material-symbols-outlined text-[14px] text-light-secondary mt-0.5 shrink-0"
                            aria-hidden="true"
                          >
                            speed
                          </span>
                          <span className="text-[11px] text-slate-700 leading-relaxed line-clamp-2">
                            {skill.measuredOutcome}
                          </span>
                        </div>

                        {/* Client Compatibility Badges */}
                        <div className="flex flex-wrap items-center gap-1">
                          {skill.compatibility.map((c) => (
                            <span
                              key={c}
                              className="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[10px] text-slate-600"
                            >
                              {c}
                            </span>
                          ))}
                          {skill.skillMdUrl && (
                            <span className="px-1.5 py-0.5 rounded bg-light-primary/10 font-mono text-[10px] text-light-primary font-semibold">
                              真实 SKILL.md
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Honest Footer Action Bar: Direct CLI / SVG / Prompt Copy + Drawer + Takeoff Pack */}
                    <div className="relative z-10 px-4 py-3 border-t border-sj-outline-variant/60 bg-slate-50/75 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <CopyButton
                          text={action.copyText}
                          label={action.copyLabel}
                          copiedLabel="已复制"
                          icon={action.kind === 'svg' ? 'code' : action.kind === 'cli' ? 'terminal' : 'content_copy'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors ${
                            action.kind === 'svg'
                              ? 'bg-light-secondary text-white hover:opacity-90'
                              : action.kind === 'cli'
                                ? 'bg-terminal-bg text-on-terminal hover:bg-slate-800'
                                : 'bg-white border border-sj-outline-variant text-slate-800 hover:border-light-primary hover:text-light-primary'
                          }`}
                        />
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
                          规范详情
                        </button>
                      </div>

                      {onToggleRecipeSkill && (
                        <button
                          type="button"
                          onClick={() => onToggleRecipeSkill(skill.slug)}
                          aria-pressed={inRecipe}
                          className={`inline-flex items-center gap-0.5 px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap border transition-colors ${
                            inRecipe
                              ? 'bg-light-primary/10 border-light-primary text-light-primary'
                              : 'bg-white border-sj-outline-variant text-slate-700 hover:border-light-primary hover:text-light-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                            {inRecipe ? 'check' : 'add'}
                          </span>
                          <span>{inRecipe ? '已入包' : '起飞包'}</span>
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
                  已展示 {visibleShowcases.length} / {filteredShowcases.length} 款交互积木（按需加载保障 60fps）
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

      {/* ========================================================================= */}
      {/* SECTION 3: COLLAPSIBLE 8-LEVEL AI CODING PLAYGROUND (Non-disruptive)      */}
      {/* ========================================================================= */}
      <section
        id="section-vibe-playground"
        aria-label="免登录 8 关 AI 编程自学工坊"
        className="scroll-mt-32 flex flex-col gap-4"
      >
        <div className="rounded-2xl bg-gradient-to-r from-white via-white to-sj-surface-low/80 border border-sj-outline-variant p-5 lg:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.04)] flex flex-col gap-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-primary/10 text-light-primary text-[11px] font-semibold">
                  <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                    sports_esports
                  </span>
                  <span>互动体验工坊 · 默认折叠不打断选品</span>
                </span>
              </div>
              <h2 className="font-headline text-xl lg:text-2xl text-slate-900">
                能玩的 AI 编程自学工坊（免登录 8 关沙盒）
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                动手拖动滑块与拨动开关，5 分钟玩懂 Token 水杯、Temperature、Vibe Coding、MCP 插座、Git 后悔药、.env 防泄密与 GEO 曝光。
              </p>
            </div>
            <button
              type="button"
              aria-expanded={playgroundOpen}
              onClick={() => setPlaygroundOpen((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                playgroundOpen
                  ? 'border border-sj-outline-variant bg-white text-slate-700 hover:border-slate-400'
                  : 'bg-light-primary text-white hover:bg-light-primary-container shadow-xs'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {playgroundOpen ? 'expand_less' : 'play_arrow'}
              </span>
              <span>{playgroundOpen ? '收起 8 关工坊' : '展开 8 关互动工坊'}</span>
            </button>
          </div>

          {!playgroundOpen && (
            <div className="flex flex-wrap gap-2 pt-1">
              {PLAYGROUND_PREVIEW_LEVELS.map((lv) => (
                <span
                  key={lv}
                  className="px-2.5 py-1 rounded-lg bg-sj-surface border border-sj-outline-variant/80 font-mono text-[11px] text-slate-600"
                >
                  {lv}
                </span>
              ))}
            </div>
          )}
        </div>

        {playgroundOpen && <AiCodingPlayground />}
      </section>

      <AdSenseSlot placement="feed" />

      {/* ========================================================================= */}
      {/* SECTION 4: MCP CONFIG TEMPLATE + HIGH-POTENTIAL OPEN-SOURCE RADAR         */}
      {/* ========================================================================= */}
      <section
        id="section-mcp-config"
        aria-label="MCP 客户端配置与高潜开源雷达"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-32"
      >
        <div className="lg:col-span-5 rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between border-b border-sj-outline-variant/70 pb-3">
            <div>
              <h2 className="font-headline text-xl text-slate-900">MCP 通用配置模板</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                标准 Stdio + Streamable HTTP 双模式接入
              </p>
            </div>
            <span className="font-mono text-xs text-light-secondary">JSON-RPC 2.0</span>
          </div>
          <pre className="p-4 rounded-xl bg-terminal-bg text-on-terminal font-mono text-xs overflow-x-auto leading-relaxed">
            {MCP_CONFIG_JSON}
          </pre>
          <div className="flex flex-col gap-2 text-[11px] text-slate-500 bg-sj-surface p-3 rounded-xl border border-sj-outline-variant/70 font-mono">
            <div>Claude Code：~/.claude.json 或 .mcp.json</div>
            <div>Cursor：.cursor/mcp.json</div>
            <div>Gemini CLI：~/.gemini/settings.json</div>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-sj-outline-variant/70">
            <a
              href="/skills/README.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-light-primary hover:underline"
            >
              查看 10 套本地 SKILL.md 索引 ↗
            </a>
            <CopyButton
              text={MCP_CONFIG_JSON}
              label="复制配置"
              copiedLabel="已复制"
              icon="content_copy"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-light-primary text-white text-xs font-medium whitespace-nowrap"
            />
          </div>
        </div>

        {(freellmData.radar || []).length > 0 && (
          <div
            id="section-github-radar"
            className="lg:col-span-7 rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-4 shadow-[0_2px_12px_rgba(15,23,42,0.04)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sj-outline-variant/70 pb-3">
              <div>
                <h2 className="font-headline text-xl text-slate-900">高潜开源工具雷达</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  持续追踪的高信噪比 Skill、MCP Server 与安全/压缩开源项目。
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenBrief('mcp-git')}
                className="text-xs font-medium text-light-primary hover:underline whitespace-nowrap"
              >
                查看 MCP 精选拆解 →
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {(freellmData.radar || []).slice(0, 6).map((repo, idx) => (
                <div
                  key={`${repo.id}-${idx}`}
                  className="p-4 rounded-xl bg-slate-50/80 border border-sj-outline-variant/80 hover:border-light-primary hover:bg-white transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={repo.repo || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs font-semibold text-slate-900 hover:text-light-primary truncate"
                      >
                        {repo.name} ↗
                      </a>
                      <span className="px-1.5 py-0.5 rounded bg-light-primary/10 text-[10px] font-mono font-medium text-light-primary shrink-0">
                        {repo.license}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {repo.summary}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-sj-outline-variant/60">
                    <span className="font-mono text-[10.5px] text-slate-500 truncate">
                      {repo.tags?.slice(0, 2).join(' · ')}
                    </span>
                    {repo.installCmd && (
                      <CopyButton
                        text={repo.installCmd}
                        label="复制命令"
                        copiedLabel="已复制"
                        icon="content_copy"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-sj-outline-variant bg-white hover:border-light-primary text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0"
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: EVALUATION LONG-FORM ARTICLES (Full Sections + Live GIFs)      */}
      {/* ========================================================================= */}
      <section
        id="section-skill-articles"
        aria-label="Skill 动效与提效实测长文"
        className="rounded-2xl bg-white/95 border border-sj-outline-variant p-6 flex flex-col gap-5 shadow-[0_2px_12px_rgba(15,23,42,0.04)] scroll-mt-32"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-sj-outline-variant/70 pb-3">
          <div>
            <h2 className="font-headline text-xl text-slate-900">
              实测长文与原创拆解 ({SKILL_EVAL_DOCS.length + skillOriginalPosts.length} 篇)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              点击任意文章即可在抽屉中阅读完整章节正文、对比数据表、工程护栏代码与本地实录 GIF。
            </p>
          </div>
          <span className="text-xs text-light-secondary font-mono">图文实测 · 含 GIF 录屏</span>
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
                className="h-full flex flex-col justify-between gap-3 p-5 rounded-xl bg-slate-50/70 border border-sj-outline-variant/80 hover:border-light-primary hover:bg-white transition-all cursor-pointer skill-card-lift"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 tabular-nums">
                    <div className="flex items-center gap-2">
                      <span className="text-light-primary font-mono font-semibold">{doc.code}</span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>约 {doc.readMinutes} 分钟</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-light-secondary/10 text-light-secondary font-mono text-[10.5px] font-semibold">
                      {doc.sections.length} 节正文 · {doc.inlineGifPaths.length} 张 GIF
                    </span>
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
                    className="text-xs font-semibold text-light-primary hover:underline whitespace-nowrap"
                  >
                    阅读完整实测（含图表与 GIF）→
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
              className="h-full flex flex-col justify-between gap-3 p-5 rounded-xl bg-slate-50/70 border border-sj-outline-variant/80 hover:border-light-primary hover:bg-white transition-all cursor-pointer skill-card-lift"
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
                  className="text-xs font-semibold text-light-primary hover:underline whitespace-nowrap"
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
          searchQuery={localSearch}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      {/* Preview Locked Prompt Modal (for 12 Optical Stages) */}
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
              <p className="text-sm text-slate-600 leading-relaxed">{previewEffect.desc}</p>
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
