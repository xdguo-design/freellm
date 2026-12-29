import React, { useEffect, useState } from 'react';
import { AppIcon } from './AppIcon';
import { CopyButton } from './PortalUI';

type TransitionDemoKind =
  | 'gl-transitions'
  | 'vfx-js'
  | 'gl-flip'
  | 'torph'
  | 'barba'
  | 'vis-collection';

export interface TransitionShowcaseItem {
  id: string;
  label: string;
  name: string;
  repo: string;
  url: string;
  categoryLabel: string;
  kind: TransitionDemoKind;
  desc: string;
  installCmd: string;
  prompt: string;
}

const TRANSITION_ITEMS: TransitionShowcaseItem[] = [
  {
    id: 'gl-transitions',
    label: '柔光圆形溶解',
    name: 'gl-transitions',
    repo: 'gl-transitions/gl-transitions',
    url: 'https://github.com/gl-transitions/gl-transitions',
    categoryLabel: '画面溶解转场',
    kind: 'gl-transitions',
    desc: '100+ 开源 GLSL 过渡着色器合集，适合官网头图轮播、摄影集切换与视觉章节柔和溶解。',
    installCmd: 'npm install gl-transitions',
    prompt: '参考 gl-transitions/gl-transitions 用柔和圆形光圈与方向渐变实现两组浅色视觉画面的无缝交叉溶解。',
  },
  {
    id: 'vfx-js',
    label: '棱镜玻璃折色',
    name: 'VFX-JS',
    repo: 'fand/vfx-js',
    url: 'https://github.com/fand/vfx-js',
    categoryLabel: 'DOM 光学质感',
    kind: 'vfx-js',
    desc: '给真实网页标题、图片和卡片叠加细腻的光学折射、柔光色散与液体波纹，克制高级不花哨。',
    installCmd: 'npm install @vfx-js/core',
    prompt: '参考 fand/vfx-js 为浅色卡片主标题叠加克制的青蓝/香槟光学折色光泽与缓缓扫过的柔光带。',
  },
  {
    id: 'gl-flip',
    label: '弹簧网格重组',
    name: 'gl-flip',
    repo: 'argyleink/gl-flip',
    url: 'https://github.com/argyleink/gl-flip',
    categoryLabel: '元素布局变形',
    kind: 'gl-flip',
    desc: '零依赖 WebGL2 FLIP + 弹簧物理过渡引擎，让 Bento 卡片在视图切换时丝滑位移与缩放重排。',
    installCmd: 'git clone https://github.com/argyleink/gl-flip.git',
    prompt: '参考 argyleink/gl-flip 用弹簧阻尼曲线实现浅色瓷感 Bento 卡片在多列与展开视图之间的流畅重组动画。',
  },
  {
    id: 'torph',
    label: '字符丝滑变形',
    name: 'torph',
    repo: 'lochie/torph',
    url: 'https://github.com/lochie/torph',
    categoryLabel: '标题与数字动效',
    kind: 'torph',
    desc: '零依赖文字/数字平滑变形库，适合官网 Hero 轮换关键词、价格切换与 KPI 数字滚动。',
    installCmd: 'npm install torph',
    prompt: '参考 lochie/torph 为衬线标题词与关键数字实现带柔和虚化掩码的纵向丝滑切换变形。',
  },
  {
    id: 'barba',
    label: '无刷新柔幕切换',
    name: 'Barba.js',
    repo: 'barbajs/barba',
    url: 'https://github.com/barbajs/barba',
    categoryLabel: '页面无缝转场',
    kind: 'barba',
    desc: '轻量多页网站无刷新切换框架，配合斜切柔幕与错位浮入，消除页面跳转白屏感。',
    installCmd: 'npm install @barba/core',
    prompt: '参考 barbajs/barba 实现双幕晨雾/藏青斜切平滑擦除转场，让多页面切换如杂志翻页般连贯。',
  },
  {
    id: 'vis-collection',
    label: '磨砂玻璃棱镜',
    name: 'visualization-collection',
    repo: 'hepengwei/visualization-collection',
    url: 'https://github.com/hepengwei/visualization-collection',
    categoryLabel: '3D 空间灵感',
    kind: 'vis-collection',
    desc: '高星前端视觉与 3D 创意案例合集，覆盖 Three.js、WebGL 玻璃折射与精致 CSS 空间动效。',
    installCmd: 'git clone https://github.com/hepengwei/visualization-collection.git',
    prompt: '参考 visualization-collection 在浅雾白背景上打造悬浮旋转的半透明磨砂玻璃 3D 棱镜。',
  },
];

function TransitionLiveDemo({ kind, large = false }: { kind: TransitionDemoKind; large?: boolean }) {
  switch (kind) {
    case 'gl-transitions':
      return <GlTransitionsDemo large={large} />;
    case 'vfx-js':
      return <VfxPrismSheenDemo large={large} />;
    case 'gl-flip':
      return <GlFlipBentoDemo large={large} />;
    case 'torph':
      return <TorphSerifDemo large={large} />;
    case 'barba':
      return <BarbaSilkWipeDemo large={large} />;
    case 'vis-collection':
      return <FrostedPrism3DDemo large={large} />;
  }
}

/* 1. gl-transitions: luminous editorial iris cross-fade between serene misty palettes */
function GlTransitionsDemo({ large }: { large: boolean }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => setPhase((p) => (p + 1) % 3), 2600);
    return () => window.clearInterval(id);
  }, []);

  const scenes = [
    {
      bg: 'from-[#E4F1F6] via-[#C8E3EE] to-[#9FC9DC]',
      accent: 'bg-[#0037B0]/14',
      label: '晨雾蔚蓝',
    },
    {
      bg: 'from-[#F6F1E9] via-[#EAE0D0] to-[#D8C9B4]',
      accent: 'bg-[#8C6D3F]/14',
      label: '暖砂宣纸',
    },
    {
      bg: 'from-[#E3F3F0] via-[#C4E6DF] to-[#8FC9BE]',
      accent: 'bg-[#006A63]/14',
      label: '晴川青黛',
    },
  ];
  const cur = scenes[phase];
  const next = scenes[(phase + 1) % scenes.length];

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        setPhase((p) => (p + 1) % scenes.length);
      }}
      className="relative w-full h-full overflow-hidden cursor-pointer bg-[#ECF4F7]"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${cur.bg} transition-all duration-1000`} />
      <div
        className={`absolute inset-0 bg-gradient-to-tr ${next.bg} transition-all ease-in-out`}
        style={{
          transitionDuration: '1100ms',
          clipPath:
            phase === 0
              ? 'circle(16% at 50% 50%)'
              : phase === 1
                ? 'circle(62% at 50% 50%)'
                : 'circle(120% at 50% 50%)',
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div
          className={`${
            large ? 'w-40 h-40' : 'w-28 h-28'
          } rounded-full border border-white/80 bg-white/30 backdrop-blur-md shadow-[0_12px_40px_rgba(15,23,42,0.08)] flex items-center justify-center transition-transform ease-out`}
          style={{
            transitionDuration: '1100ms',
            transform: `scale(${phase === 1 ? 1.24 : phase === 2 ? 0.92 : 1})`,
          }}
        >
          <span className="font-headline text-sm tracking-wide text-slate-800/90">
            {next.label}
          </span>
        </div>
      </div>
    </div>
  );
}

/* 2. VFX-JS: refined frosted optical chromatic sheen drifting over porcelain typography */
function VfxPrismSheenDemo({ large }: { large: boolean }) {
  const [hover, setHover] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => setTick((t) => (t + 1) % 360), 60);
    return () => window.clearInterval(id);
  }, []);

  const shift = Math.sin((tick * Math.PI) / 45) * (hover ? 4.5 : 2.2);
  const sheenPos = ((tick * 1.4) % 160) - 30;

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="relative w-full h-full bg-gradient-to-br from-[#F7FAFC] via-[#EDF4F8] to-[#E1EEF4] overflow-hidden flex items-center justify-center select-none"
    >
      {/* Subtle ambient light pools */}
      <div
        aria-hidden="true"
        className="absolute w-44 h-44 rounded-full bg-[#38BDF8]/18 blur-3xl -top-8 -left-6 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-44 h-44 rounded-full bg-[#006A63]/14 blur-3xl -bottom-10 -right-6 pointer-events-none"
      />

      {/* Frosted glass plate with gentle prism edge dispersion */}
      <div
        className={`relative rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 shadow-[0_12px_36px_rgba(15,23,42,0.06)] overflow-hidden flex items-center justify-center ${
          large ? 'px-12 py-8' : 'px-8 py-6'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-20 bg-gradient-to-r from-transparent via-white/85 to-transparent -skew-x-12 pointer-events-none transition-opacity"
          style={{ left: `${sheenPos}%` }}
        />
        <div
          className={`relative font-headline font-semibold tracking-[0.08em] ${
            large ? 'text-5xl' : 'text-[2.15rem]'
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 text-[#0284C7]/45 select-none"
            style={{ transform: `translate(${-shift}px, 0.5px)` }}
          >
            折光之美
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 text-[#C29B61]/45 select-none"
            style={{ transform: `translate(${shift}px, -0.5px)` }}
          >
            折光之美
          </span>
          <span className="relative text-slate-900">折光之美</span>
        </div>
      </div>
    </div>
  );
}

/* 3. gl-flip: spring-animated porcelain & cobalt bento layout morph */
function GlFlipBentoDemo({ large }: { large: boolean }) {
  const [layout, setLayout] = useState(0);
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => setLayout((v) => (v + 1) % 3), 2100);
    return () => window.clearInterval(id);
  }, []);

  const spring = 'cubic-bezier(0.22, 1.28, 0.36, 1)';

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        setLayout((v) => (v + 1) % 3);
      }}
      className="relative w-full h-full bg-gradient-to-br from-[#F2F7FA] to-[#E6F1F5] flex items-center justify-center p-5 cursor-pointer overflow-hidden"
    >
      <div
        className={`relative grid gap-2 transition-all duration-700 ${
          large ? 'w-80 h-48' : 'w-56 h-34'
        } ${layout === 1 ? 'grid-cols-3 grid-rows-2' : 'grid-cols-2 grid-rows-2'}`}
        style={{ transitionTimingFunction: spring }}
      >
        <div
          className={`rounded-xl bg-gradient-to-br from-[#0037B0] to-[#2563EB] shadow-[0_8px_20px_rgba(0,55,176,0.2)] transition-all duration-700 p-2.5 flex flex-col justify-end ${
            layout === 0
              ? 'col-span-1 row-span-2'
              : layout === 1
                ? 'col-span-2 row-span-1'
                : 'col-span-2 row-span-1'
          }`}
          style={{ transitionTimingFunction: spring }}
        >
          <span className="h-1.5 w-10 rounded-full bg-white/75" />
          <span className="h-1 w-6 rounded-full bg-white/40 mt-1.5" />
        </div>

        <div
          className={`rounded-xl bg-white border border-slate-200/90 shadow-[0_4px_12px_rgba(15,23,42,0.05)] transition-all duration-700 p-2.5 flex flex-col justify-between ${
            layout === 1 ? 'col-span-1 row-span-2' : 'col-span-1 row-span-1'
          }`}
          style={{ transitionTimingFunction: spring }}
        >
          <span className="h-2 w-2 rounded-full bg-[#006A63]/75" />
          <div className="flex flex-col gap-1">
            <span className="h-1.5 w-full rounded-full bg-slate-200" />
            <span className="h-1.5 w-2/3 rounded-full bg-slate-100" />
          </div>
        </div>

        <div
          className={`rounded-xl bg-gradient-to-br from-[#006A63] to-[#2A9D8F] shadow-[0_8px_20px_rgba(0,106,99,0.18)] transition-all duration-700 p-2.5 flex items-end ${
            layout === 1 ? 'col-span-2 row-span-1' : 'col-span-1 row-span-1'
          }`}
          style={{ transitionTimingFunction: spring }}
        >
          <span className="h-1.5 w-12 rounded-full bg-white/70" />
        </div>
      </div>
    </div>
  );
}

/* 4. torph: calm editorial serif word & metric rolling morph on alabaster paper */
function TorphSerifDemo({ large }: { large: boolean }) {
  const slides = [
    { word: '清澈', metric: '98.6%' },
    { word: '丝滑', metric: '60 fps' },
    { word: '克制', metric: '1.8 KB' },
    { word: '流韵', metric: '24 ms' },
    { word: '温润', metric: '0 JS' },
  ];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => setIdx((i) => (i + 1) % slides.length), 2000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        setIdx((i) => (i + 1) % slides.length);
      }}
      className="relative w-full h-full bg-gradient-to-br from-[#FAFCFD] via-[#F2F7F9] to-[#E9F2F6] flex flex-col items-center justify-center gap-3 overflow-hidden cursor-pointer select-none"
    >
      <div
        className={`relative h-[1.25em] overflow-hidden font-headline font-semibold tracking-[0.14em] text-slate-900 ${
          large ? 'text-6xl' : 'text-[2.6rem]'
        }`}
      >
        <div
          className="transition-transform duration-700"
          style={{
            transform: `translateY(-${idx * 1.25}em)`,
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {slides.map((s, i) => (
            <div
              key={s.word}
              className="h-[1.25em] leading-[1.25em] text-center"
              style={{
                filter: i === idx ? 'blur(0px)' : 'blur(4px)',
                opacity: i === idx ? 1 : 0.2,
                transition: 'filter 600ms ease, opacity 600ms ease',
              }}
            >
              {s.word}
            </div>
          ))}
        </div>
      </div>

      <div className="h-[1.4em] overflow-hidden font-mono text-xs tracking-wider text-light-primary tabular-nums">
        <div
          className="transition-transform duration-700"
          style={{
            transform: `translateY(-${idx * 1.4}em)`,
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {slides.map((s, i) => (
            <div
              key={s.metric}
              className="h-[1.4em] leading-[1.4em] text-center"
              style={{
                opacity: i === idx ? 1 : 0.2,
                transition: 'opacity 500ms ease',
              }}
            >
              {s.metric}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 5. Barba.js: architectural linen-to-slate silk curtain wipe between two clean site pages */
function BarbaSilkWipeDemo({ large }: { large: boolean }) {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % 2), 2300);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        setStep((s) => (s + 1) % 2);
      }}
      className="relative w-full h-full bg-[#EDF4F7] overflow-hidden cursor-pointer"
    >
      {/* Page A: airy porcelain layout */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#FFFFFF] via-[#F0F7FA] to-[#DCEBF2] flex flex-col items-center justify-center gap-2 p-6">
        <span className={`font-headline text-slate-900 tracking-wide ${large ? 'text-3xl' : 'text-xl'}`}>
          首页 · 晨雾
        </span>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-10 rounded-full bg-[#0037B0]/55" />
          <span className="h-1.5 w-6 rounded-full bg-slate-300" />
        </div>
      </div>

      {/* Page B: refined deep slate editorial curtain sliding smoothly */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-[#0F1E33] via-[#16304B] to-[#0D4A48] flex flex-col items-center justify-center gap-2 p-6 transition-transform"
        style={{
          transitionDuration: '950ms',
          transform:
            step === 0
              ? 'translateX(-108%) skewX(-10deg) scaleX(1.16)'
              : 'translateX(0%) skewX(0deg) scaleX(1.02)',
          transitionTimingFunction: 'cubic-bezier(0.76, 0, 0.24, 1)',
        }}
      >
        <span className={`font-headline text-white/95 tracking-wide ${large ? 'text-3xl' : 'text-xl'}`}>
          详情 · 静夜
        </span>
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-10 rounded-full bg-[#99EFE5]/80" />
          <span className="h-1.5 w-6 rounded-full bg-white/30" />
        </div>
      </div>
    </div>
  );
}

/* 6. visualization-collection: sunlit studio frosted optical glass 3D cube */
function FrostedPrism3DDemo({ large }: { large: boolean }) {
  const [rot, setRot] = useState({ x: -20, y: 36 });
  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setRot({ x: -18 + Math.sin(t * 0.65) * 14, y: t * 28 });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const size = large ? 132 : 90;
  const half = size / 2;
  const faces = [
    `translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ];

  return (
    <div
      className="relative w-full h-full bg-gradient-to-br from-[#F4F9FB] via-[#E5F1F6] to-[#D6E7F0] flex items-center justify-center overflow-hidden"
      style={{ perspective: '780px' }}
    >
      {/* Subtle soft floor shadow */}
      <div
        aria-hidden="true"
        className="absolute bottom-6 w-28 h-5 rounded-full bg-[#0F2547]/10 blur-xl pointer-events-none"
      />
      <div
        className="relative"
        style={{
          width: size,
          height: size,
          transformStyle: 'preserve-3d',
          transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)`,
        }}
      >
        {faces.map((tf, i) => (
          <div
            key={tf}
            className="absolute inset-0 rounded-xl border border-white/85"
            style={{
              transform: tf,
              background:
                i % 3 === 0
                  ? 'linear-gradient(135deg, rgba(255,255,255,0.58), rgba(14,116,144,0.16))'
                  : i % 3 === 1
                    ? 'linear-gradient(225deg, rgba(255,255,255,0.52), rgba(0,55,176,0.18))'
                    : 'linear-gradient(180deg, rgba(255,255,255,0.68), rgba(0,106,99,0.14))',
              boxShadow: 'inset 0 0 24px rgba(255,255,255,0.65), 0 8px 24px rgba(15,23,42,0.06)',
              backdropFilter: 'blur(4px)',
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function TransitionShowcase() {
  const [detail, setDetail] = useState<TransitionShowcaseItem | null>(null);

  useEffect(() => {
    if (!detail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetail(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detail]);

  return (
    <section className="flex flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-headline text-xl sm:text-2xl text-slate-900 tracking-tight">
          开源转场与形变
        </h2>
        <span className="text-xs text-slate-500">6 款 · 可直接用于官网与落地页</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TRANSITION_ITEMS.map((item) => (
          <article
            key={item.id}
            className="group rounded-2xl bg-white/92 backdrop-blur-md border border-slate-200/85 overflow-hidden shadow-[0_2px_14px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 transition-all duration-300"
          >
            <div className="h-52 sm:h-56 overflow-hidden">
              <TransitionLiveDemo kind={item.kind} />
            </div>
            <div className="px-4 py-2.5 border-t border-slate-100 bg-white flex items-center justify-between gap-2">
              <span className="text-[13px] font-medium text-slate-900 truncate">
                {item.label}
              </span>
              <button
                type="button"
                onClick={() => setDetail(item)}
                className="px-3 py-1 rounded-full bg-slate-100 hover:bg-light-primary hover:text-white text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors"
              >
                详情
              </button>
            </div>
          </article>
        ))}
      </div>

      {detail && (
        <div
          className="fixed inset-0 z-[70] bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={detail.label}
          onClick={() => setDetail(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="h-[260px] sm:h-[310px] border-b border-slate-100">
              <TransitionLiveDemo key={detail.id} kind={detail.kind} large />
            </div>
            <div className="p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-light-secondary truncate">{detail.repo}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{detail.categoryLabel}</span>
                  </div>
                  <h3 className="font-headline text-2xl text-slate-900 mt-1">
                    {detail.label} · {detail.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                  aria-label="关闭详情"
                >
                  <AppIcon name="close" className="text-[18px]" />
                </button>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{detail.desc}</p>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 font-mono text-xs text-slate-800 overflow-x-auto">
                {detail.installCmd}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton
                    text={detail.installCmd}
                    label="复制安装命令"
                    copiedLabel="已复制"
                    icon="terminal"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-light-primary text-white text-xs font-medium hover:bg-light-primary-container transition-colors"
                  />
                  <CopyButton
                    text={detail.prompt}
                    label="复制提示词"
                    copiedLabel="已复制"
                    icon="content_copy"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors"
                  />
                </div>
                <a
                  href={detail.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-light-primary hover:underline"
                >
                  <span>打开 GitHub 源码</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
