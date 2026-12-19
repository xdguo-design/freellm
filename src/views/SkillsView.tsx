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
import { SkillVfxHeroLab } from '../components/SkillVfxHeroLab';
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
  type SkillFuncCat,
  type TestedSkillShowcase,
} from '../data/skillShowcases';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { AiCodingPlayground } from '../components/AiCodingPlayground';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

export type { SkillFuncCat };

const INITIAL_BATCH_SIZE = 9;

const SJ_EFFECT_TABS: Array<{ id: 'all' | SjEffectItem['cat']; label: string }> = [
  { id: 'all', label: '全部特效 (12)' },
  { id: 'liquid', label: '液态与水波' },
  { id: 'mask', label: '遮罩与字效' },
  { id: 'interact', label: '交互反馈' },
  { id: 'ambient', label: '氛围光影' },
];

const FUNC_TABS: Array<{ id: SkillFuncCat; label: string; desc: string }> = [
  { id: 'all', label: `全部样式 (${TESTED_SKILL_SHOWCASES.length})`, desc: '首屏按需加载 9 款，扩展至 64 款特效依然轻快' },
  { id: 'shader', label: '物理与粒子画布', desc: '星图连线 / 流星 / 星空穿梭 / 斥力微尘 / 纸屑 / 字符雨 / 雷达 / 频谱' },
  { id: 'material', label: '光影边框与氛围', desc: '全息箔 / 玻璃 / 极光 / 流光按钮 / 旋转渐变框 / 3D 透视网格 / 胶片噪点' },
  { id: 'motion', label: '文字与微交互', desc: 'Dock / 解码 / 渐变字 / 打字机 / 逐字波浪 / 滑动指示器 / 水波按钮 / 折叠' },
  { id: 'scroll', label: '滚动叙事与视差', desc: '顶部进度线 / 三层视差 / 堆叠卡片 / 双轨跑马灯 / 速度倾斜 / 遮罩揭开' },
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

function SjEffectStage({ effect }: { effect: SjEffectItem }) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [spot, setSpot] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [mag, setMag] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [burstKey, setBurstKey] = useState(0);

  const handleRippleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((prev) => [
      ...prev.slice(-3),
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
    ]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1100);
  };

  if (effect.id === 'eff-ripple') {
    return (
      <div
        onClick={handleRippleClick}
        className={`relative w-full h-44 overflow-hidden select-none flex items-center justify-center cursor-crosshair ${effect.stageClass}`}
      >
        <div className="relative w-28 h-28 flex items-center justify-center pointer-events-none">
          <span className="absolute inset-0 rounded-full border-2 border-light-primary/60 anim-sj-ripple-1 motion-reduce:animate-none" />
          <span className="absolute inset-0 rounded-full border border-light-secondary/70 anim-sj-ripple-2 motion-reduce:animate-none" />
          <span className="absolute inset-0 rounded-full border border-light-primary/40 anim-sj-ripple-3 motion-reduce:animate-none" />
          <span className="w-3.5 h-3.5 rounded-full bg-light-primary shadow-sm anim-sj-droplet motion-reduce:animate-none" />
        </div>
        {ripples.map((r) => (
          <span
            key={r.id}
            style={{ left: r.x, top: r.y }}
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full border-2 border-light-primary/80 anim-sj-ripple-1 motion-reduce:animate-none"
          />
        ))}
        <span className="absolute bottom-2.5 right-3 font-mono text-[10px] text-light-primary/80 bg-white/80 px-2 py-0.5 rounded">
          点击任意处荡开波纹
        </span>
      </div>
    );
  }

  if (effect.id === 'eff-clouds') {
    return (
      <div className={`relative w-full h-44 overflow-hidden ${effect.stageClass}`}>
        <svg viewBox="0 0 320 176" className="w-full h-full" aria-hidden="true">
          <g className="anim-sj-cloud-a motion-reduce:animate-none" fill="#FFFFFF" fillOpacity="0.9">
            <ellipse cx="90" cy="68" rx="46" ry="20" />
            <ellipse cx="122" cy="56" rx="34" ry="22" />
            <ellipse cx="64" cy="70" rx="26" ry="14" />
          </g>
          <g className="anim-sj-cloud-b motion-reduce:animate-none" fill="#FFFFFF" fillOpacity="0.72">
            <ellipse cx="218" cy="118" rx="54" ry="20" />
            <ellipse cx="246" cy="105" rx="34" ry="19" />
            <ellipse cx="188" cy="122" rx="28" ry="14" />
          </g>
        </svg>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="font-headline text-xl text-light-on-surface/85 tracking-wide">
            轻盈云层 · 60fps
          </span>
        </div>
      </div>
    );
  }

  if (effect.id === 'eff-plane-cutout') {
    return (
      <div className={`relative w-full h-44 overflow-hidden flex items-center justify-center ${effect.stageClass}`}>
        <svg viewBox="0 0 320 176" className="w-full h-full" aria-hidden="true">
          <text
            x="160"
            y="108"
            textAnchor="middle"
            className="font-headline"
            fontSize="60"
            fontWeight="700"
            fill="none"
            stroke="#0037B0"
            strokeWidth="2"
            strokeDasharray="4 2"
          >
            VOYAGE
          </text>
          <path
            d="M 10 132 Q 120 40 310 62"
            fill="none"
            stroke="#006A63"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <g className="anim-sj-plane motion-reduce:animate-none">
            <polygon points="14,0 -10,-7 -4,0 -10,7" fill="#0037B0" />
          </g>
        </svg>
      </div>
    );
  }

  if (effect.id === 'eff-metaball') {
    const filterId = `goo-${effect.id}`;
    return (
      <div className={`relative w-full h-44 overflow-hidden flex items-center justify-center ${effect.stageClass}`}>
        <svg viewBox="0 0 320 176" className="w-full h-full" aria-hidden="true">
          <defs>
            <filter id={filterId}>
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                result="goo"
              />
            </filter>
          </defs>
          <g filter={`url(#${filterId})`}>
            <circle cx="160" cy="88" r="28" fill="#84D5CC" className="anim-sj-blob-a motion-reduce:animate-none" />
            <circle cx="160" cy="88" r="22" fill="#3B82F6" className="anim-sj-blob-b motion-reduce:animate-none" />
          </g>
        </svg>
        <span className="absolute bottom-2.5 right-3 font-mono text-[10px] text-terminal-accent">
          SVG GOOEY FILTER
        </span>
      </div>
    );
  }

  if (effect.id === 'eff-spotlight') {
    return (
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setSpot({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
        onMouseLeave={() => setSpot({ x: 50, y: 50 })}
        className={`relative w-full h-44 overflow-hidden flex items-center justify-center cursor-none ${effect.stageClass}`}
      >
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(132,213,204,0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(132,213,204,0.3) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            maskImage: `radial-gradient(circle 72px at ${spot.x}% ${spot.y}%, black 0%, transparent 100%)`,
            WebkitMaskImage: `radial-gradient(circle 72px at ${spot.x}% ${spot.y}%, black 0%, transparent 100%)`,
          }}
        />
        <span className="relative z-10 font-mono text-sm tracking-widest text-on-terminal">
          MOVE TO REVEAL
        </span>
      </div>
    );
  }

  if (effect.id === 'eff-laser-border') {
    return (
      <div className={`relative w-full h-44 overflow-hidden flex items-center justify-center ${effect.stageClass}`}>
        <div className="relative p-[2px] rounded-xl overflow-hidden">
          <div
            className="absolute -inset-8 anim-sj-laser motion-reduce:animate-none"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, #84D5CC 80deg, #3B82F6 140deg, transparent 200deg)',
            }}
          />
          <div className="relative px-7 py-3.5 rounded-[10px] bg-terminal-bg text-on-terminal font-label text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-terminal-accent" />
            <span>立即开启免费构建</span>
          </div>
        </div>
      </div>
    );
  }

  if (effect.id === 'eff-holo-tilt') {
    return (
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - rect.left) / rect.width - 0.5;
          const py = (e.clientY - rect.top) / rect.height - 0.5;
          setTilt({ rx: -py * 18, ry: px * 22 });
        }}
        onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
        className={`relative w-full h-44 overflow-hidden flex items-center justify-center [perspective:600px] ${effect.stageClass}`}
      >
        <div
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          }}
          className="w-40 h-28 rounded-xl bg-gradient-to-br from-white via-sj-primary-container to-sj-secondary-container border border-light-outline-variant shadow-md transition-transform duration-150 flex flex-col justify-between p-3.5"
        >
          <span className="font-mono text-[10px] text-light-primary">HOLO · 3D CARD</span>
          <div className="flex items-end justify-between">
            <span className="font-headline text-base text-light-on-surface">FreeLLM</span>
            <span className="w-5 h-5 rounded-full bg-light-primary/20 border border-light-primary/40" />
          </div>
        </div>
      </div>
    );
  }

  if (effect.id === 'eff-magnetic') {
    return (
      <div
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
          setMag({ x: dx, y: dy });
        }}
        onMouseLeave={() => setMag({ x: 0, y: 0 })}
        className={`relative w-full h-44 overflow-hidden flex items-center justify-center ${effect.stageClass}`}
      >
        <div
          style={{ transform: `translate(${mag.x}px, ${mag.y}px)` }}
          className="px-6 py-2.5 rounded-full bg-light-primary text-white font-label text-sm shadow-sm transition-transform duration-150 pointer-events-none"
        >
          靠近磁吸 · 弹性回弹
        </div>
      </div>
    );
  }

  if (effect.id === 'eff-confetti') {
    const pieces = Array.from({ length: 12 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const dist = 46 + (i % 3) * 18;
      const colors = ['#0037B0', '#006A63', '#F2B84B', '#C87D5A', '#3B82F6', '#84D5CC'];
      return {
        tx: Math.cos(angle) * dist,
        ty: Math.sin(angle) * dist - 12,
        rot: (i * 53) % 360,
        color: colors[i % colors.length],
      };
    });
    return (
      <div
        onClick={(e) => {
          e.stopPropagation();
          setBurstKey((k) => k + 1);
        }}
        className={`relative w-full h-44 overflow-hidden flex items-center justify-center cursor-pointer ${effect.stageClass}`}
      >
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-light-secondary text-white font-label text-sm shadow-sm">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">celebration</span>
            <span>点击爆破彩带</span>
          </span>
          {burstKey > 0 && (
            <div key={burstKey} className="pointer-events-none absolute left-1/2 top-1/2">
              {pieces.map((p, idx) => (
                <span
                  key={idx}
                  style={
                    {
                      backgroundColor: p.color,
                      '--tx': `${p.tx}px`,
                      '--ty': `${p.ty}px`,
                      '--rot': `${p.rot}deg`,
                    } as React.CSSProperties
                  }
                  className="absolute w-2.5 h-2.5 rounded-[2px] -ml-1 -mt-1 anim-sj-confetti motion-reduce:animate-none"
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (effect.id === 'eff-wave-type') {
    const chars = 'FreeLLM'.split('');
    return (
      <div className={`relative w-full h-44 overflow-hidden flex items-center justify-center ${effect.stageClass}`}>
        <div className="flex items-center gap-1 font-headline text-3xl text-light-primary">
          {chars.map((ch, idx) => (
            <span
              key={idx}
              style={{ animationDelay: `${idx * 0.12}s` }}
              className="inline-block anim-sj-wave motion-reduce:animate-none"
            >
              {ch}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (effect.id === 'eff-glitch') {
    return (
      <div className={`relative w-full h-44 overflow-hidden flex items-center justify-center ${effect.stageClass}`}>
        <div className="px-5 py-2 rounded-lg border border-terminal-accent/50 bg-terminal-bg text-on-terminal font-mono text-lg tracking-widest anim-sj-glitch motion-reduce:animate-none">
          AI · READY
        </div>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-44 overflow-hidden flex items-center justify-center ${effect.stageClass}`}>
      <svg viewBox="0 0 320 176" className="w-full h-full" aria-hidden="true">
        <g stroke="#0037B0" strokeOpacity="0.35" strokeDasharray="3 4" strokeWidth="1.2">
          <line x1="60" y1="60" x2="140" y2="42" />
          <line x1="140" y1="42" x2="210" y2="96" />
          <line x1="210" y1="96" x2="270" y2="56" />
          <line x1="60" y1="60" x2="112" y2="128" />
          <line x1="112" y1="128" x2="210" y2="96" />
          <line x1="210" y1="96" x2="256" y2="140" />
        </g>
        {[
          [60, 60, '#0037B0'],
          [140, 42, '#006A63'],
          [210, 96, '#0037B0'],
          [270, 56, '#006A63'],
          [112, 128, '#006A63'],
          [256, 140, '#0037B0'],
        ].map(([cx, cy, fill], i) => (
          <circle
            key={i}
            cx={Number(cx)}
            cy={Number(cy)}
            r="5"
            fill={String(fill)}
            className="anim-sj-float motion-reduce:animate-none"
            style={{ animationDelay: `${i * 0.35}s` }}
          />
        ))}
      </svg>
    </div>
  );
}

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
    <div ref={hostRef} className="w-full h-72 bg-[#0B111A] rounded overflow-hidden border border-dark-outline-variant/60">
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
  // Top sj.html Effects Gallery state
  const [sjCat, setSjCat] = useState<'all' | SjEffectItem['cat']>('all');
  const [targetPageId, setTargetPageId] = useState<string>(SJ_TEMPLATES[0].id);
  const [targetSlot, setTargetSlot] = useState<string>(SJ_EFFECT_SLOTS[0]);
  const [focusedEffect, setFocusedEffect] = useState<SjEffectItem>(SJ_EFFECTS[0]);
  const [previewEffect, setPreviewEffect] = useState<SjEffectItem | null>(null);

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
  const boundPrompt = `请仅在「${targetPage.title}」的「${targetSlot}」部位注入以下官方 Skill 特效，其余布局与配色保持原样：\n${focusedEffect.lockedPrompt}`;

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

  const openSkillBrief = (skill: Omit<TestedSkillShowcase, 'demoKind'>, index: number) => {
    onOpenCustomBrief({
      id: skill.id,
      code: String(index + 1).padStart(2, '0'),
      cat: `亲测 Skill · ${skill.categoryLabel}`,
      meta: `${skill.engineLabel} · 兼容 ${skill.compatibility.join(' / ')}`,
      title: skill.name,
      summary: `${skill.tagline}。实测结论：${skill.measuredOutcome}`,
      cmd: skill.installCmd,
      promptExample: `请参考 ${skill.slug} 规范（${skill.tagline}），在当前页面实现该效果，并确保遵循：${skill.pitfallTip}`,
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
    <>
      {/* SJ.HTML Style Effects Hero + Category Filter */}
      <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-6 lg:p-8 flex flex-col gap-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-mono text-xs text-light-secondary">
              <span className="w-2 h-2 rounded-full bg-light-secondary" />
              <span>风格与特效 · 先选页面再插局部积木</span>
            </div>
            <h1 className="font-headline text-3xl lg:text-[2.45rem] leading-tight text-light-on-surface tracking-tight text-balance">
              把网页点活的 12 款轻盈交互特效
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              每一张卡片都能现场点击或悬停体验。选中目标页面和挂载部位后，下方会自动锁定官方 Skill 提示词，只改局部不动整页配色。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('section-mcp-radar')}
              className="px-3.5 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
            >
              全部 {TESTED_SKILL_SHOWCASES.length} 款实验室 ↓
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-vibe-playground')}
              className="px-3.5 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
            >
              8 关编程工坊 ↓
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('section-mcp-config')}
              className="px-3.5 py-2 rounded-lg border border-sj-outline-variant bg-white text-light-on-surface hover:border-light-primary font-label text-xs whitespace-nowrap"
            >
              MCP 模板 ↓
            </button>
          </div>
        </div>

        {/* Target Page + Slot Selector Bar */}
        <div className="p-4 rounded-xl bg-sj-surface-low border border-sj-outline-variant/80 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs text-light-primary font-semibold whitespace-nowrap">
              01 目标页面
            </span>
            <select
              aria-label="选择要加特效的页面"
              value={targetPageId}
              onChange={(e) => setTargetPageId(e.target.value)}
              className="min-w-0 max-w-[260px] px-3 py-1.5 rounded-lg bg-white border border-sj-outline-variant font-body text-xs text-light-on-surface"
            >
              {SJ_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 flex-1">
            <span className="font-mono text-xs text-light-secondary font-semibold mr-1 whitespace-nowrap">
              02 挂载部位
            </span>
            {SJ_EFFECT_SLOTS.map((slot) => {
              const active = targetSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTargetSlot(slot)}
                  className={`px-2.5 py-1 rounded-md text-xs font-label whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-light-primary text-white'
                      : 'bg-white border border-sj-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>

        {/* Effect Category Filter */}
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
                className={`px-3.5 py-1.5 rounded-full text-xs font-label whitespace-nowrap transition-colors border ${
                  active
                    ? 'bg-light-on-surface text-white border-light-on-surface'
                    : 'bg-white text-light-on-surface-variant border-sj-outline-variant hover:border-light-primary'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 12 Live Interactive Effect Cards */}
      <section aria-label="12 款精选可交互网页特效" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredSjEffects.map((eff) => {
          const isFocused = focusedEffect.id === eff.id;
          const inPack = selectedSkillSlugs.includes(eff.mappedSkillSlug);
          return (
            <article
              key={eff.id}
              onClick={() => setFocusedEffect(eff)}
              className={`rounded-xl bg-light-surface-container-lowest/95 border overflow-hidden flex flex-col justify-between transition-all cursor-pointer shadow-sm ${
                isFocused
                  ? 'border-light-primary ring-2 ring-light-primary/20'
                  : 'border-sj-outline-variant hover:border-light-primary/60'
              }`}
            >
              <div>
                <div className="border-b border-sj-outline-variant/70">
                  <SjEffectStage effect={eff} />
                </div>
                <div className="p-4 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-sm text-light-on-surface truncate">
                      {eff.title}
                    </h2>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-sj-surface-low text-light-secondary shrink-0 whitespace-nowrap">
                      {eff.badge}
                    </span>
                  </div>
                  <p className="font-body text-xs text-light-on-surface-variant leading-relaxed">
                    {eff.desc}
                  </p>
                </div>
              </div>

              <footer className="px-4 py-3 border-t border-sj-outline-variant/70 bg-sj-surface-low/60 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFocusedEffect(eff);
                    setPreviewEffect(eff);
                  }}
                  className="font-label text-xs text-light-primary hover:underline whitespace-nowrap"
                >
                  看提示词
                </button>
                <div className="flex items-center gap-2">
                  {onToggleRecipeSkill && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleRecipeSkill(eff.mappedSkillSlug);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-label whitespace-nowrap border transition-colors ${
                        inPack
                          ? 'bg-light-primary/10 border-light-primary text-light-primary'
                          : 'bg-white border-sj-outline-variant text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                        {inPack ? 'check' : 'add'}
                      </span>
                      <span>{inPack ? '已入起飞包' : '加起飞包'}</span>
                    </button>
                  )}
                </div>
              </footer>
            </article>
          );
        })}
      </section>

      {/* Preserved Full VFX Spotlight Lab */}
      <SkillVfxHeroLab
        totalCount={TESTED_SKILL_SHOWCASES.length + 1}
        onScrollToDirectory={() => scrollToSection('section-mcp-radar')}
        onInspectRipple={() => openSkillBrief(WATER_RIPPLE_SHOWCASE, 0)}
      />

      {/* Preserved Section 2: Full 64-Demo Categorized Exhibition */}
      <section
        id="section-mcp-radar"
        aria-label="按学科分类的亲测 Skill 动态展厅"
        className="flex flex-col gap-5 scroll-mt-24 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm"
      >
        <header className="flex flex-col gap-4 border-b border-light-outline-variant pb-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="font-mono text-[11px] text-light-secondary">
                STYLE DIRECTORY · {TESTED_SKILL_SHOWCASES.length} 款完整分类动效与交互规范
              </div>
              <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface mt-0.5">
                完整亲测动效与 Skill 样式展厅
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                保留全部 64 款可交互画布与公众号零 JS SVG 特效，点卡片查看用法与 Prompt，或一键加入起飞包。
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-label-sm">
              {CLIENT_FILTERS.map((client) => {
                const active = clientFilter === client;
                return (
                  <button
                    key={client}
                    type="button"
                    onClick={() => setClientFilter(client)}
                    className={`px-2.5 py-1 rounded-md font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors ${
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
            <div className="p-4 rounded-lg bg-sj-surface-low border border-light-secondary/45 flex flex-col gap-2">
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
          <div className="p-8 rounded-lg bg-light-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-2">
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
              {visibleShowcases.map((skill, idx) => {
                const inRecipe = selectedSkillSlugs.includes(skill.slug);
                return (
                  <article
                    key={skill.id}
                    onClick={(e) => {
                      if ((e.target as HTMLElement).closest('button, input, a, canvas, select')) {
                        return;
                      }
                      openSkillBrief(skill, idx);
                    }}
                    className="cursor-pointer group h-full flex flex-col gap-2.5 p-2.5 rounded-md bg-white border border-light-outline-variant hover:border-light-primary transition-colors"
                  >
                    <ViewportLazyStage eager={idx < 6} label={skill.name}>
                      {renderLiveDemo(skill.demoKind)}
                    </ViewportLazyStage>

                    <div className="px-1 pb-0.5 flex items-center justify-between gap-2 min-w-0">
                      <h3 className="font-title text-title-sm text-light-on-surface group-hover:text-light-primary transition-colors truncate min-w-0 flex-1">
                        {skill.name}
                      </h3>
                      <div className="flex items-center gap-2 shrink-0">
                        {onToggleRecipeSkill && (
                          <button
                            type="button"
                            onClick={() => onToggleRecipeSkill(skill.slug)}
                            aria-pressed={inRecipe}
                            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded font-label text-label-sm whitespace-nowrap shrink-0 transition-colors border ${
                              inRecipe
                                ? 'bg-light-primary/10 border-light-primary/40 text-light-primary'
                                : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant hover:border-light-primary hover:text-light-primary'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              {inRecipe ? 'check' : 'add'}
                            </span>
                            <span>{inRecipe ? '已选' : '配方'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openSkillBrief(skill, idx)}
                          className="font-label text-label-sm text-light-primary inline-flex items-center gap-0.5 shrink-0 whitespace-nowrap hover:underline"
                        >
                          <span>用法</span>
                          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                            arrow_forward
                          </span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {shouldPaginate && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-light-surface-container-low/80 border border-light-outline-variant/75">
                <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                  当前已加载 {visibleShowcases.length} / {filteredShowcases.length} 款样式展卡（{activeSubMenu || 'verified-skills'}）
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {remainingCount > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setVisibleLimit((n) => n + 9)}
                        className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-md whitespace-nowrap"
                      >
                        按需加载下 {Math.min(9, remainingCount)} 款 →
                      </button>
                      <button
                        type="button"
                        onClick={() => setVisibleLimit(filteredShowcases.length)}
                        className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-white hover:border-light-primary font-label text-label-sm text-light-on-surface whitespace-nowrap"
                      >
                        展开当前全部 ({filteredShowcases.length})
                      </button>
                    </>
                  ) : (
                    filteredShowcases.length > INITIAL_BATCH_SIZE && (
                      <button
                        type="button"
                        onClick={() => setVisibleLimit(INITIAL_BATCH_SIZE)}
                        className="px-3.5 py-1.5 rounded border border-light-outline-variant bg-white hover:border-light-primary font-label text-label-sm text-light-on-surface whitespace-nowrap"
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

      <AdSenseSlot placement="feed" />

      {/* Section 3: MCP Quick Config + Optional Collapsible Extended Skill Index */}
      <section
        id="section-mcp-config"
        aria-label="MCP 客户端配置与备选技能索引"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start scroll-mt-24"
      >
        <div className="lg:col-span-5 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-light-outline-variant/75 pb-2.5">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              MCP 通用配置模板
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary">JSON-RPC 2.0</span>
          </div>
          <pre className="p-3.5 rounded-lg bg-[#0B111A] text-dark-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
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

        <div className="lg:col-span-7 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 flex flex-col gap-4 shadow-sm">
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

      {/* Moved from HomeView: 高潜开源雷达 (GitHub Radar) */}
      {(freellmData.radar || []).length > 0 && (
        <section
          id="section-github-radar"
          aria-label="高潜开源雷达"
          className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-4 shadow-sm scroll-mt-24"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant/75 pb-2.5">
            <div>
              <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
                高潜开源雷达
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                经手实测的开源 Skill、MCP 与效率工具追踪。
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenBrief('mcp-ctx')}
              className="font-label text-label-sm text-light-secondary hover:underline whitespace-nowrap"
            >
              查看精选摘要 →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(freellmData.radar || []).slice(0, 6).map((repo, idx) => (
              <a
                key={`${repo.id}-${idx}`}
                href={repo.repo || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-lg bg-white border border-sj-outline-variant hover:border-light-primary transition-colors flex items-center justify-between gap-3"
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
        </section>
      )}

      {/* Section 4: Skill Deep Evaluation & Animated GIF Articles */}
      <section aria-label="Skill 动效与提效实测长文" className="flex flex-col gap-4 rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 shadow-sm">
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
                className="h-full flex flex-col justify-between gap-3.5 p-5 rounded-lg bg-white border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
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

      {(() => {
        const skillOriginalPosts = ORIGINAL_HOME_POSTS.filter((p) => p.channel === 'skills');
        if (skillOriginalPosts.length === 0) return null;
        return (
          <section className="rounded-xl bg-light-surface-container-lowest/95 border border-sj-outline-variant p-5 lg:p-6 flex flex-col gap-4 shadow-sm">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              Skill 动效原创拆解
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {skillOriginalPosts.map((post, idx) => (
                <article
                  key={post.id}
                  className="rounded-lg bg-white border border-sj-outline-variant p-4 flex flex-col justify-between gap-2.5 hover:border-light-primary transition-colors"
                >
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-secondary">
                      {post.originLabel} · {post.readMinutes} 分钟阅读
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface leading-snug">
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
          </section>
        );
      })()}

      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          title="我的公众号 · Skill 动效实测与拆解"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}


      {/* Preview Locked Prompt Modal */}
      {previewEffect && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4"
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
              <SjEffectStage effect={previewEffect} />
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-headline text-xl text-light-on-surface">{previewEffect.title}</h3>
                  <p className="font-mono text-xs text-light-secondary mt-0.5">{previewEffect.spec}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewEffect(null)}
                  className="p-1.5 rounded-lg hover:bg-sj-surface-low text-light-on-surface-variant"
                  aria-label="关闭弹窗"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
                </button>
              </div>
              <p className="font-body text-sm text-light-on-surface-variant leading-relaxed">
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
                    className="px-4 py-2 rounded-lg border border-sj-outline-variant text-xs font-label text-light-on-surface hover:border-light-primary"
                  >
                    {selectedSkillSlugs.includes(previewEffect.mappedSkillSlug) ? '已加入起飞包' : '+ 加入我的起飞包'}
                  </button>
                )}
                <CopyButton
                  text={`请仅在「${targetPage.title}」的「${targetSlot}」部位注入以下官方 Skill 特效，其余布局与配色保持原样：\n${previewEffect.lockedPrompt}`}
                  label="复制锁定提示词"
                  copiedLabel="已复制"
                  icon="content_copy"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-light-primary text-white text-xs font-label"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Floating Locked Skill Prompt Dock */}
      <div className="fixed inset-x-0 bottom-0 z-30 pointer-events-none px-4 pb-3">
        <div className="pointer-events-auto max-w-5xl mx-auto rounded-2xl bg-terminal-bg/95 backdrop-blur-md text-on-terminal border border-white/15 shadow-2xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-terminal-accent">
              <span>官方 Skill 固定提示词</span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{focusedEffect.title}</span>
              <span aria-hidden="true">→</span>
              <span className="text-on-terminal/80 truncate">{targetSlot}</span>
            </div>
            <p className="font-mono text-[11px] text-on-terminal/75 truncate mt-0.5">
              {focusedEffect.lockedPrompt}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <CopyButton
              text={boundPrompt}
              label="复制锁定提示词"
              copiedLabel="已复制"
              icon="content_copy"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-terminal-accent text-terminal-bg font-label text-xs whitespace-nowrap"
            />
            {onOpenRecipeDrawer && (
              <button
                type="button"
                onClick={onOpenRecipeDrawer}
                className="px-3.5 py-2 rounded-lg border border-white/25 text-white hover:bg-white/10 font-label text-xs whitespace-nowrap"
              >
                起飞包 ({selectedSkillSlugs.length})
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
