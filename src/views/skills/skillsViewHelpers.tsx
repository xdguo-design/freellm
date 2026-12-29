import React, { useEffect, useRef, useState } from 'react';
import freellmData from '../../data/freellmSyncedData';
import { SKILL_EVAL_DOCS } from '../../data/skillDocs';
import { SJ_EFFECTS, type SjEffectItem } from '../../data/sjGalleryData';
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
} from '../../components/SkillLiveDemos';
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
} from '../../components/SkillExtraDemos';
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
} from '../../components/SkillCollectionDemos';
import {
  buildWeChatSvgSnippet,
  TESTED_SKILL_SHOWCASES,
  WATER_RIPPLE_SHOWCASE,
  type SkillDemoKind,
  type SkillFuncCat,
  type TestedSkillShowcase,
} from '../../data/skillShowcases';

export type UnifiedDemoKind = SkillDemoKind | 'water-ripple';
export type UnifiedShowcaseItem = Omit<TestedSkillShowcase, 'demoKind'> & {
  demoKind: UnifiedDemoKind;
};

export interface SyncedVerifiedSkill {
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

const FEATURED_DEMO_PRIORITY: UnifiedDemoKind[] = [
  'aurora',
  'glass',
  'hologram',
  'bento-grid',
  'split-compare',
  'skeleton-blur',
  'blur-text',
  'scroll-progress',
  'sticky-stack',
];

export const UNIFIED_SHOWCASES: UnifiedShowcaseItem[] = [...TESTED_SKILL_SHOWCASES].sort((a, b) => {
  const ia = FEATURED_DEMO_PRIORITY.indexOf(a.demoKind);
  const ib = FEATURED_DEMO_PRIORITY.indexOf(b.demoKind);
  const pa = ia === -1 ? 999 : ia;
  const pb = ib === -1 ? 999 : ib;
  return pa - pb;
});

export const INITIAL_BATCH_SIZE = 18;

export const SUB_NAV_ITEMS = [
  {
    id: 'mcp-radar',
    anchor: 'section-mcp-radar',
    label: '交互动效库',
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
    id: 'verified-skills',
    anchor: 'section-verified-skills',
    label: 'Verified Agent Skills',
    count: `${freellmData.skills.length}`,
    icon: 'verified',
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

export const VERIFIED_CATEGORY_META: Record<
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

export const VERIFIED_CAT_TABS = [
  { id: 'all', label: '全部开源核验' },
  { id: 'engineering', label: '开发工程' },
  { id: 'planning', label: '规划与工程纪律' },
  { id: 'design', label: '产品与视觉设计' },
  { id: 'office', label: '文档与办公' },
  { id: 'writing', label: '写作润色' },
] as const;

export type VerifiedCatGroup = (typeof VERIFIED_CAT_TABS)[number]['id'];

export const VERIFIED_SOURCE_FILTERS = [
  { id: 'all', label: '全部来源' },
  { id: 'anthropic', label: 'Anthropic 官方' },
  { id: 'obra', label: 'Obra Superpowers' },
  { id: 'vercel', label: 'Vercel Labs' },
  { id: 'blader', label: 'Blader 开源' },
] as const;

export type VerifiedSourceKey = (typeof VERIFIED_SOURCE_FILTERS)[number]['id'];

export const VERIFIED_CLIENT_FILTERS = [
  '全部客户端',
  'Claude Code',
  'Cursor',
  'Gemini CLI',
  'OpenCode',
  'Codex',
] as const;

export const SJ_EFFECT_TABS: Array<{ id: 'all' | SjEffectItem['cat']; label: string }> = [
  { id: 'all', label: `全部光学舞台 (${SJ_EFFECTS.length})` },
  { id: 'liquid', label: '液态与水波' },
  { id: 'mask', label: '遮罩与字效' },
  { id: 'interact', label: '交互反馈' },
  { id: 'ambient', label: '氛围光影' },
];

export const FUNC_TABS: Array<{ id: SkillFuncCat; label: string; desc: string }> = [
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

export const EFFECT_CLIENT_FILTERS = ['全部客户端', 'Claude Code', 'Cursor', 'Gemini CLI', '微信公众号'] as const;

export const HOT_SEARCH_KEYWORDS = ['玻璃', '极光', '视差', '跑马灯', '公众号 SVG', 'Bento'];

export const MCP_CONFIG_JSON = `{
  "mcpServers": {
    "git": {
      "command": "uvx",
      "args": ["mcp-server-git", "--repository", "."]
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "."]
    }
  }
}`;

export const PLAYGROUND_PREVIEW_LEVELS = [
  '01 Token 记忆水杯',
  '02 Temperature 温度计',
  '03 Vibe Coding 搭页',
  '04 MCP 万能插座',
  '05 0 元免费模型池',
  '06 Git 版本后悔药',
  '07 .env 密钥保险箱',
  '08 上线 GEO 曝光',
];

export const FLAGSHIP_PACK_PRESETS = [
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

export interface FocusedPromptTarget {
  id: string;
  title: string;
  slug: string;
  prompt: string;
}

export function formatStars(stars: number): string {
  if (stars >= 1000) return `${(stars / 1000).toFixed(1)}k`;
  return String(stars);
}

export function getVerifiedSkillSource(skill: SyncedVerifiedSkill): {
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

export function classifyShowcaseAction(skill: UnifiedShowcaseItem): {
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

export function handleSpotlightMove(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
  el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
}

export function SoftLazyStage({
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
    <div ref={hostRef} className={`w-full ${heightClass} bg-[#EFF5F8] overflow-hidden relative`}>
      {hydrated ? (
        <div className="w-full h-full [&>*]:!h-full [&>*]:!rounded-none [&>*]:!border-0">
          {children}
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-6 text-center bg-gradient-to-br from-[#F4F8FA] via-[#E8F2F6] to-[#DCEBF2]">
          <span className="text-sm font-medium text-slate-700">{label}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setHydrated(true);
            }}
            className="px-4 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 text-xs hover:border-light-primary hover:text-light-primary transition-colors"
          >
            点击预览动效
          </button>
        </div>
      )}
    </div>
  );
}

export function renderLiveDemo(kind: UnifiedDemoKind) {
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
