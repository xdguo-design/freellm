import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';

/**
 * 此前计划用 GIF/视频替换的 4 张画廊封面，统一升级为纯代码 React + CSS + SVG 动态微缩场景/界面卡：
 * - 零外部 .webp / .gif / .mp4 二进制依赖
 * - 参考「命令行交互简历」的克制杂志级动效节奏（轻缓呼吸、状态轮播、微弱光影、无刺眼弹跳）
 * - 自动通过 useRafVisibility 离屏暂停，并严格兼容 prefers-reduced-motion 静态降级
 */
export const PURE_CODE_LIVE_COVER_IDS = [
  'student-graduate-resume',
  'popcorn-coffee-cafe',
  'sunset-bench-couple',
  'stray-cat-rescue',
] as const;

export type PureCodeLiveCoverId = (typeof PURE_CODE_LIVE_COVER_IDS)[number];

export function hasPureCodeLiveCover(id: string): id is PureCodeLiveCoverId {
  return (PURE_CODE_LIVE_COVER_IDS as readonly string[]).includes(id);
}

interface PureCodeLiveCoverProps {
  id: string;
  /** 外层已接入 IntersectionObserver 时可直接传入可见性状态 */
  shouldAnimate?: boolean;
}

const PURE_COVER_STYLES = `
  .pcl-root {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
  }
  .pcl-paused,
  .pcl-paused * {
    animation-play-state: paused !important;
  }

  /* 通用呼吸与光标 */
  .pcl-blink {
    animation: pclBlink 1.2s steps(2, start) infinite;
  }
  .pcl-soft-pulse {
    animation: pclSoftPulse 3.2s ease-in-out infinite alternate;
  }
  @keyframes pclBlink {
    0%, 49% { opacity: 1; }
    50%, 100% { opacity: 0.25; }
  }
  @keyframes pclSoftPulse {
    0% { opacity: 0.45; transform: scale(0.92); }
    100% { opacity: 1; transform: scale(1.06); }
  }

  /* 1. 应届生求职简历：柔和斜向流光 + 履历慢速滚动 + 能力条呼吸 */
  .pcl-resume-sweep {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: linear-gradient(
      115deg,
      rgba(255, 255, 255, 0) 36%,
      rgba(219, 234, 254, 0.34) 48%,
      rgba(255, 255, 255, 0.45) 52%,
      rgba(255, 255, 255, 0) 64%
    );
    transform: translate3d(-135%, 0, 0);
    animation: pclResumeSweep 7.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
    will-change: transform, opacity;
  }
  @keyframes pclResumeSweep {
    0%, 60% { transform: translate3d(-135%, 0, 0); opacity: 0; }
    68% { opacity: 0.85; }
    92% { transform: translate3d(135%, 0, 0); opacity: 0.65; }
    100% { transform: translate3d(135%, 0, 0); opacity: 0; }
  }
  .pcl-resume-scroll {
    animation: pclVerticalScroll 16s linear infinite;
    will-change: transform;
  }
  @keyframes pclVerticalScroll {
    0% { transform: translate3d(0, 0, 0); }
    100% { transform: translate3d(0, -50%, 0); }
  }
  .pcl-skill-bar {
    transform-origin: left center;
    animation: pclBarBreathe 4.4s ease-in-out infinite alternate;
  }
  .pcl-skill-bar-2 { animation-delay: -1.4s; }
  .pcl-skill-bar-3 { animation-delay: -2.8s; }
  @keyframes pclBarBreathe {
    0% { transform: scaleX(0.92); opacity: 0.72; }
    100% { transform: scaleX(1.03); opacity: 1; }
  }

  /* 2. 爆米花蹦咖啡：热气袅袅 + 炉火微闪 + 爆米花/咖啡豆轻浮光点 */
  .pcl-steam {
    transform-origin: center bottom;
    animation: pclSteamRise 4.8s ease-in-out infinite;
    will-change: transform, opacity;
  }
  .pcl-steam-2 { animation-duration: 5.7s; animation-delay: -1.8s; }
  .pcl-steam-3 { animation-duration: 5.2s; animation-delay: -3.4s; }
  @keyframes pclSteamRise {
    0% { transform: translate3d(0, 4px, 0) scaleX(0.88); opacity: 0; }
    24% { opacity: 0.62; }
    64% { transform: translate3d(-3px, -12px, 0) scaleX(1.1); opacity: 0.34; }
    100% { transform: translate3d(3px, -24px, 0) scaleX(1.2); opacity: 0; }
  }
  .pcl-ember-glow {
    animation: pclEmber 3.4s ease-in-out infinite alternate;
    transform-origin: center;
  }
  @keyframes pclEmber {
    0% { opacity: 0.42; transform: scale(0.95); }
    100% { opacity: 0.85; transform: scale(1.06); }
  }
  .pcl-pop-mote {
    animation: pclPopDrift 6.4s ease-in-out infinite;
    will-change: transform, opacity;
  }
  .pcl-pop-mote-2 { animation-duration: 7.4s; animation-delay: -2.2s; }
  .pcl-pop-mote-3 { animation-duration: 8.1s; animation-delay: -4.1s; }
  @keyframes pclPopDrift {
    0% { transform: translate3d(0, 6px, 0) scale(0.85); opacity: 0; }
    28% { opacity: 0.85; }
    65% { transform: translate3d(4px, -10px, 0) scale(1); opacity: 0.72; }
    100% { transform: translate3d(-2px, -22px, 0) scale(0.75); opacity: 0; }
  }

  /* 3. 海边长椅夕阳：海鸥弧线滑翔 + 柔和海浪起伏 + 金色波光轻闪 */
  .pcl-gull-1 { animation: pclGullArc1 18s ease-in-out infinite; will-change: transform, opacity; }
  .pcl-gull-2 { animation: pclGullArc2 22s ease-in-out -7s infinite; will-change: transform, opacity; }
  .pcl-gull-3 { animation: pclGullArc3 26s ease-in-out -13s infinite; will-change: transform, opacity; }
  .pcl-wing { transform-origin: center; animation: pclWing 3.4s ease-in-out infinite; }
  .pcl-wing-2 { animation-duration: 4.1s; animation-delay: -1.4s; }
  .pcl-wing-3 { animation-duration: 3.7s; animation-delay: -2.2s; }
  @keyframes pclGullArc1 {
    0% { transform: translate3d(-12px, 6px, 0) scale(0.9); opacity: 0.25; }
    50% { transform: translate3d(42px, -10px, 0) scale(1); opacity: 0.72; }
    100% { transform: translate3d(96px, 4px, 0) scale(0.86); opacity: 0.2; }
  }
  @keyframes pclGullArc2 {
    0% { transform: translate3d(16px, 8px, 0) scale(0.78); opacity: 0.22; }
    55% { transform: translate3d(-28px, -7px, 0) scale(0.86); opacity: 0.62; }
    100% { transform: translate3d(-72px, 6px, 0) scale(0.74); opacity: 0.18; }
  }
  @keyframes pclGullArc3 {
    0% { transform: translate3d(-8px, 2px, 0) scale(0.72); opacity: 0.18; }
    52% { transform: translate3d(32px, -6px, 0) scale(0.8); opacity: 0.56; }
    100% { transform: translate3d(68px, 2px, 0) scale(0.68); opacity: 0.16; }
  }
  @keyframes pclWing {
    0%, 100% { transform: scaleY(1); }
    50% { transform: scaleY(0.54); }
  }
  .pcl-wave-slow { animation: pclWaveShift 12s ease-in-out infinite alternate; will-change: transform; }
  .pcl-wave-fast { animation: pclWaveShift 8.5s ease-in-out -3s infinite alternate-reverse; will-change: transform; }
  @keyframes pclWaveShift {
    0% { transform: translate3d(-4%, 0, 0); }
    100% { transform: translate3d(4%, 0, 0); }
  }
  .pcl-sun-glint { animation: pclGlint 5.2s ease-in-out infinite alternate; transform-origin: center; }
  .pcl-sun-glint-2 { animation-duration: 6.4s; animation-delay: -2.1s; }
  @keyframes pclGlint {
    0% { opacity: 0.25; transform: scaleX(0.9); }
    100% { opacity: 0.72; transform: scaleX(1.1); }
  }

  /* 4. 救助流浪猫：暖阳斑驳呼吸 + 橘猫轻摇尾巴 + 轻眨眼 + 植物光点 */
  .pcl-sun-dapple {
    transform-origin: center;
    animation: pclDapple 7.2s ease-in-out infinite alternate;
    will-change: transform, opacity;
  }
  .pcl-sun-dapple-2 { animation-duration: 9s; animation-delay: -3.2s; }
  @keyframes pclDapple {
    0% { opacity: 0.22; transform: translate3d(-2%, -1%, 0) scale(0.96); }
    100% { opacity: 0.48; transform: translate3d(2%, 1%, 0) scale(1.05); }
  }
  .pcl-cat-tail {
    transform-origin: 112px 118px;
    animation: pclTailWag 4.2s ease-in-out infinite;
  }
  @keyframes pclTailWag {
    0%, 100% { transform: rotate(-6deg); }
    50% { transform: rotate(10deg); }
  }
  .pcl-cat-eye {
    transform-origin: center;
    transform-box: fill-box;
    animation: pclCatBlink 5.8s ease-in-out infinite;
  }
  @keyframes pclCatBlink {
    0%, 90%, 100% { transform: scaleY(1); }
    94%, 96% { transform: scaleY(0.14); }
  }
  .pcl-speck {
    animation: pclSpeckFloat 9.4s ease-in-out infinite;
    will-change: transform, opacity;
  }
  .pcl-speck-2 { animation-duration: 11.2s; animation-delay: -3.1s; }
  .pcl-speck-3 { animation-duration: 10.1s; animation-delay: -5.8s; }
  @keyframes pclSpeckFloat {
    0% { transform: translate3d(0, 0, 0); opacity: 0.12; }
    45% { transform: translate3d(8px, -10px, 0); opacity: 0.65; }
    100% { transform: translate3d(14px, -22px, 0); opacity: 0.1; }
  }

  /* 严格遵循系统减弱动效偏好 */
  @media (prefers-reduced-motion: reduce) {
    .pcl-root,
    .pcl-root * {
      animation: none !important;
      transition: none !important;
    }
    .pcl-resume-sweep {
      opacity: 0 !important;
    }
  }
`;

export function PureCodeLiveCover({ id, shouldAnimate }: PureCodeLiveCoverProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visibility = useRafVisibility(ref, '120px');
  const active = shouldAnimate ?? visibility.shouldAnimate;

  if (!hasPureCodeLiveCover(id)) return null;

  return (
    <div
      ref={ref}
      className={`pcl-root ${active ? '' : 'pcl-paused'}`}
      data-pure-live-cover={id}
    >
      <style>{PURE_COVER_STYLES}</style>
      {id === 'student-graduate-resume' && <StudentGraduateResumeCover active={active} />}
      {id === 'popcorn-coffee-cafe' && <PopcornCoffeeCafeCover active={active} />}
      {id === 'sunset-bench-couple' && <SunsetBenchCoupleCover active={active} />}
      {id === 'stray-cat-rescue' && <StrayCatRescueCover active={active} />}
    </div>
  );
}

/* --------------------------------------------------------------------------
   1. 应届生求职简历：校招蓝白 · 迷你一页纸 A4 简历窗口
   -------------------------------------------------------------------------- */
const RESUME_LINES = [
  { tag: '项目', text: '校园二手集市小程序 · 负责前端与界面' },
  { tag: '结果', text: '上线首周活跃用户提升 34%' },
  { tag: '技能', text: '熟练使用 React · TypeScript · SQL' },
  { tag: '荣誉', text: '2025 校级奖学金 · 创新创业二等奖' },
  { tag: '导出', text: '支持一键排版打印为一页 A4 PDF' },
];

const RESUME_SKILLS = [
  { name: '界面开发', width: '88%', cls: 'pcl-skill-bar' },
  { name: '产品策划', width: '76%', cls: 'pcl-skill-bar pcl-skill-bar-2' },
  { name: '数据分析', width: '68%', cls: 'pcl-skill-bar pcl-skill-bar-3' },
];

function StudentGraduateResumeCover({ active }: { active: boolean }) {
  const [focusIdx, setFocusIdx] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setFocusIdx((i) => (i + 1) % 3);
    }, 2600);
    return () => window.clearInterval(id);
  }, [active]);

  return (
    <div className="relative w-full h-full bg-[#EDF3FC] p-2.5 sm:p-3 flex items-center justify-center">
      {/* 极淡背景网格 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 15%, rgba(59,130,246,0.16), transparent 45%), radial-gradient(circle at 86% 88%, rgba(14,165,233,0.14), transparent 42%)',
        }}
      />

      {/* 迷你简历卡片窗体 */}
      <div className="relative z-10 w-full h-full rounded-[8px] bg-white border border-blue-200/80 shadow-[0_6px_20px_rgba(30,64,175,0.08)] overflow-hidden flex flex-col">
        {/* 顶栏 */}
        <div className="shrink-0 h-4.5 px-2 bg-[#F4F8FF] border-b border-blue-100 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <span className="w-1.5 h-1.5 rounded-full bg-sky-300" />
            <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
          </div>
          <span className="text-[7px] font-medium text-blue-700/80 tracking-wide">
            校招简历 · 一页纸 A4
          </span>
          <span className="inline-flex items-center gap-0.5 text-[6.5px] text-emerald-600">
            <span className="w-1 h-1 rounded-full bg-emerald-500 pcl-soft-pulse" />
            可面
          </span>
        </div>

        {/* 主体内容 */}
        <div className="flex-1 px-2.5 py-2 flex flex-col gap-1.5 overflow-hidden">
          {/* 个人信息抬头 */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="shrink-0 w-6 h-6 rounded-full bg-gradient-to-br from-blue-600 to-sky-400 text-white text-[9px] font-bold flex items-center justify-center shadow-sm">
                林
              </span>
              <div className="leading-tight min-w-0">
                <p className="text-[9.5px] font-bold text-slate-800 truncate">林同学 · 应届求职</p>
                <p className="text-[7px] text-slate-500 truncate">意向：前端开发 / 产品助理</p>
              </div>
            </div>
            <span className="shrink-0 rounded bg-blue-50 border border-blue-200/70 px-1.5 py-0.5 text-[6.5px] font-semibold text-blue-700">
              导出 PDF
            </span>
          </div>

          {/* 3 项核心能力微卡（轮流柔和聚焦） */}
          <div className="grid grid-cols-3 gap-1">
            {RESUME_SKILLS.map((s, idx) => (
              <div
                key={s.name}
                className={`rounded-[5px] border px-1.5 py-1 transition-colors duration-500 ${
                  idx === focusIdx
                    ? 'bg-blue-50/90 border-blue-300/90'
                    : 'bg-slate-50/70 border-slate-100'
                }`}
              >
                <p className="text-[6.5px] font-medium text-slate-700 truncate">{s.name}</p>
                <div className="mt-1 h-[3px] w-full rounded-full bg-blue-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400 ${s.cls}`}
                    style={{ width: s.width }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* 履历慢速滚动输出区 */}
          <div
            className="relative flex-1 overflow-hidden pt-0.5"
            style={{
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
            }}
          >
            <div className="pcl-resume-scroll flex flex-col gap-1">
              {[...RESUME_LINES, ...RESUME_LINES].map((item, i) => (
                <div
                  key={`${item.tag}-${i}`}
                  className="flex items-center gap-1.5 rounded bg-slate-50/85 border border-slate-100 px-1.5 py-[3px] text-[7px] leading-tight"
                >
                  <span className="shrink-0 rounded bg-blue-600/10 px-1 py-[0.5px] text-[6px] font-semibold text-blue-700">
                    {item.tag}
                  </span>
                  <span className="text-slate-600 truncate">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 底部状态条 */}
        <div className="shrink-0 px-2.5 py-1 bg-[#F8FAFF] border-t border-blue-50 flex items-center justify-between text-[6.5px] text-slate-500">
          <span>资料已就绪 · 支持手机直开</span>
          <span className="inline-block w-1.5 h-2 rounded-[1px] bg-blue-500/80 pcl-blink" />
        </div>

        {/* 克制的斜向玻璃柔光周期轻扫 */}
        <div aria-hidden="true" className="pcl-resume-sweep" />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   2. 爆米花蹦咖啡：焦糖奶油 · 户外煤炉手摇烘豆/爆米花与影咖菜单迷你卡
   -------------------------------------------------------------------------- */
const CAFE_ROTATION = [
  { label: '今日放映', value: '19:30 罗马假日' },
  { label: '手摇烘豆', value: '现烘焦糖拿铁' },
  { label: '现爆小食', value: '海盐黄油爆米花' },
  { label: '双人套票', value: '到店即可预订' },
];

function PopcornCoffeeCafeCover({ active }: { active: boolean }) {
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setLineIdx((i) => (i + 1) % CAFE_ROTATION.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [active]);

  const current = CAFE_ROTATION[lineIdx];

  return (
    <div className="relative w-full h-full bg-[#FBF3E4] p-2.5 sm:p-3 flex items-center justify-center">
      <div className="relative w-full h-full rounded-[8px] bg-[#2D1D14] border border-amber-200/30 shadow-[0_8px_22px_rgba(92,50,22,0.22)] overflow-hidden flex flex-col">
        {/* 顶栏 */}
        <div className="shrink-0 h-4.5 px-2.5 bg-[#3A2519] border-b border-amber-100/10 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 pcl-soft-pulse" />
            <span className="text-[7px] font-semibold tracking-wider text-amber-100/95">
              爆米花蹦咖啡 · 影咖小店
            </span>
          </div>
          <span className="text-[6.5px] text-amber-200/75">暖炉营业中</span>
        </div>

        {/* 场景 + 菜单区 */}
        <div className="relative flex-1 flex items-center gap-2 px-2.5 py-1.5">
          {/* 左侧：户外煤炉手摇烘豆/爆米花炉 + 热拿铁极简矢量场景 */}
          <svg
            viewBox="0 0 140 100"
            className="w-[54%] h-full shrink-0"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="pclEmberGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FB923C" stopOpacity="0.9" />
                <stop offset="55%" stopColor="#EA580C" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#2D1D14" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="pclMoteGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="1" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* 柔和背景光晕 */}
            <ellipse className="pcl-ember-glow" cx="54" cy="76" rx="44" ry="18" fill="url(#pclEmberGrad)" />

            {/* 木质台面 */}
            <rect x="6" y="76" width="128" height="4" rx="2" fill="#7C4A27" opacity="0.9" />

            {/* 煤炉底座 */}
            <rect x="28" y="60" width="38" height="17" rx="3" fill="#4B372B" stroke="#785A47" strokeWidth="1" />
            <ellipse cx="47" cy="68" rx="9" ry="4" fill="#F97316" className="pcl-ember-glow" />

            {/* 老式手摇爆米花/烘豆圆筒罐 */}
            <g transform="rotate(-10 48 48)">
              <rect x="28" y="39" width="40" height="20" rx="8" fill="#B45309" stroke="#FCD34D" strokeWidth="1.2" />
              <line x1="36" y1="39" x2="36" y2="59" stroke="#78350F" strokeWidth="1.5" />
              <line x1="60" y1="39" x2="60" y2="59" stroke="#78350F" strokeWidth="1.5" />
              {/* 手摇手柄 */}
              <path d="M68,49 L77,49 L77,42" fill="none" stroke="#FDE68A" strokeWidth="1.8" strokeLinecap="round" />
            </g>

            {/* 右侧白瓷热咖啡杯 */}
            <rect x="92" y="54" width="26" height="22" rx="4" fill="#FFFBEB" />
            <path d="M118,59 C125,59 125,70 118,70" fill="none" stroke="#FFFBEB" strokeWidth="2.6" />
            <rect x="94" y="56" width="22" height="5" rx="2" fill="#C26D2D" />

            {/* 袅袅热气缕 */}
            <path className="pcl-steam" d="M99,50 C96,42 103,35 99,26" fill="none" stroke="#FEF3C7" strokeWidth="2.2" strokeLinecap="round" />
            <path className="pcl-steam pcl-steam-2" d="M106,50 C110,41 103,33 107,24" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            <path className="pcl-steam pcl-steam-3" d="M113,50 C110,43 116,37 113,30" fill="none" stroke="#FDE68A" strokeWidth="1.7" strokeLinecap="round" />

            {/* 炉罐上轻飘金黄爆米花/咖啡微尘光点 */}
            <circle className="pcl-pop-mote" cx="44" cy="32" r="3" fill="#FDE68A" />
            <circle className="pcl-pop-mote pcl-pop-mote-2" cx="58" cy="28" r="2.3" fill="#FEF3C7" />
            <circle className="pcl-pop-mote pcl-pop-mote-3" cx="76" cy="36" r="2.8" fill="url(#pclMoteGrad)" />
          </svg>

          {/* 右侧：影咖轮播菜单卡 */}
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="leading-tight">
              <p className="text-[11px] font-bold tracking-wide text-[#FFF7E8]">焦糖奶油</p>
              <p className="text-[7px] text-amber-200/75 mt-0.5">现烘咖啡 · 现爆爆米花</p>
            </div>
            <div className="rounded-[5px] bg-amber-50/10 border border-amber-200/20 px-2 py-1.5">
              <p className="text-[6.5px] text-amber-300/90 font-medium">{current.label}</p>
              <p className="text-[8px] font-semibold text-amber-50 truncate mt-0.5 flex items-center gap-1">
                <span>{current.value}</span>
                <span className="inline-block w-1 h-2 bg-amber-300 pcl-blink shrink-0" />
              </p>
            </div>
            <div className="flex items-center gap-1">
              {CAFE_ROTATION.map((item, i) => (
                <span
                  key={item.label}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === lineIdx ? 'w-3 bg-amber-300' : 'w-1 bg-amber-100/30'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 底栏 */}
        <div className="shrink-0 px-2.5 py-1 bg-[#23160E] border-t border-amber-100/10 flex items-center justify-between text-[6.5px] text-amber-200/70">
          <span>暖炉现烘 · 满室焦糖香</span>
          <span>扫码看单</span>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   3. 两个老人海边长椅 · 夕阳纪念页：落日海浪 + 3 只海鸥 + 长椅剪影
   -------------------------------------------------------------------------- */
const SUNSET_MEMORIES = [
  '1976 · 初见海边',
  '1996 · 携手二十年',
  '2026 · 金婚纪念 · 岁月温柔',
];

function SunsetBenchCoupleCover({ active }: { active: boolean }) {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setIdx((i) => (i + 1) % SUNSET_MEMORIES.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [active]);

  return (
    <div className="relative w-full h-full bg-[#FDF1E3] p-2.5 sm:p-3 flex items-center justify-center">
      <div className="relative w-full h-full rounded-[8px] overflow-hidden border border-orange-200/70 shadow-[0_8px_22px_rgba(180,83,9,0.14)] flex flex-col">
        <svg
          viewBox="0 0 320 200"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="pclSunsetSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#312747" />
              <stop offset="32%" stopColor="#9A4D45" />
              <stop offset="68%" stopColor="#EA8F4C" />
              <stop offset="100%" stopColor="#FDE2A7" />
            </linearGradient>
            <radialGradient id="pclSunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFBEB" stopOpacity="1" />
              <stop offset="48%" stopColor="#FCD34D" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pclSeaBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D97736" />
              <stop offset="45%" stopColor="#5C3B45" />
              <stop offset="100%" stopColor="#1F1926" />
            </linearGradient>
          </defs>

          {/* 夕阳天空 */}
          <rect x="0" y="0" width="320" height="114" fill="url(#pclSunsetSky)" />

          {/* 落日余晖与太阳 */}
          <circle className="pcl-soft-pulse" cx="164" cy="100" r="46" fill="url(#pclSunGlow)" />
          <circle cx="164" cy="102" r="22" fill="#FFF7D6" opacity="0.92" />

          {/* 3 只极淡剪影海鸥沿柔和弧线盘旋 */}
          <g className="pcl-gull-1" transform="translate(68, 44)">
            <g className="pcl-wing">
              <path d="M-11,2 Q-5,-5 0,0 Q5,-5 11,2" fill="none" stroke="#2D1F2D" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </g>
          <g className="pcl-gull-2" transform="translate(238, 36)">
            <g className="pcl-wing pcl-wing-2">
              <path d="M-9,1.8 Q-4,-4 0,0 Q4,-4 9,1.8" fill="none" stroke="#2D1F2D" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          </g>
          <g className="pcl-gull-3" transform="translate(148, 28)">
            <g className="pcl-wing pcl-wing-3">
              <path d="M-7.5,1.5 Q-3.5,-3 0,0 Q3.5,-3 7.5,1.5" fill="none" stroke="#2D1F2D" strokeWidth="1.1" strokeLinecap="round" />
            </g>
          </g>

          {/* 海面与金色波光 */}
          <rect x="0" y="108" width="320" height="92" fill="url(#pclSeaBody)" />
          <path className="pcl-wave-slow" d="M-30,118 Q60,112 150,118 T350,118 L350,200 L-30,200 Z" fill="#4A2F3B" opacity="0.55" />
          <path className="pcl-wave-fast" d="M-30,132 Q80,126 170,132 T350,132 L350,200 L-30,200 Z" fill="#2A1D29" opacity="0.6" />
          <rect className="pcl-sun-glint" x="122" y="114" width="84" height="3" rx="1.5" fill="#FDE68A" />
          <rect className="pcl-sun-glint pcl-sun-glint-2" x="136" y="123" width="56" height="2.4" rx="1.2" fill="#FEF3C7" />
          <rect className="pcl-sun-glint" x="128" y="132" width="70" height="1.8" rx="0.9" fill="#FCD34D" />

          {/* 前景海堤与木长椅 + 两位依偎老人剪影 */}
          <rect x="0" y="156" width="320" height="44" fill="#171219" />
          {/* 长椅 */}
          <rect x="122" y="138" width="76" height="4" rx="1.5" fill="#171219" />
          <rect x="118" y="149" width="84" height="4" rx="1.5" fill="#171219" />
          <rect x="128" y="138" width="4" height="22" fill="#171219" />
          <rect x="188" y="138" width="4" height="22" fill="#171219" />
          {/* 两位老人背影剪影 */}
          <circle cx="149" cy="128" r="6.8" fill="#171219" />
          <path d="M138,150 C139,137 144,134 149,134 C155,134 159,137 160,150 Z" fill="#171219" />
          <circle cx="171" cy="129" r="6.4" fill="#171219" />
          <path d="M161,150 C162,138 166,135 171,135 C177,135 181,138 182,150 Z" fill="#171219" />
        </svg>

        {/* 顶角纪念徽标 */}
        <div className="relative z-10 flex items-center justify-between px-2.5 pt-2">
          <span className="rounded-full bg-slate-950/45 border border-amber-100/25 px-2 py-0.5 text-[6.5px] tracking-wider text-amber-100 backdrop-blur-[2px]">
            夕阳纪念页
          </span>
          <span className="text-[6.5px] text-amber-100/80 drop-shadow">仅家人可看</span>
        </div>

        {/* 底部柔和纪念时间线字幕 */}
        <div className="relative z-10 mt-auto px-2.5 pb-2 flex items-end justify-between gap-2">
          <div className="leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
            <p className="font-serif text-[11px] font-semibold text-amber-50 tracking-wide">
              海边长椅夕阳
            </p>
            <p className="text-[7.5px] text-amber-100/95 transition-opacity duration-500">
              {SUNSET_MEMORIES[idx]}
            </p>
          </div>
          <div className="flex items-center gap-1 pb-0.5">
            {SUNSET_MEMORIES.map((m, i) => (
              <span
                key={m}
                className={`h-1 rounded-full transition-all duration-500 ${
                  i === idx ? 'w-3 bg-amber-200' : 'w-1 bg-white/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
   4. 救助流浪猫：鼠尾草暖阳 · 阳光小院橘猫与待领养档案卡
   -------------------------------------------------------------------------- */
const CAT_PROFILES = [
  { name: '橘子', meta: '1 岁半 · 亲人呼噜' },
  { name: '团子', meta: '8 个月 · 已驱虫' },
  { name: '小花', meta: '2 岁 · 喜欢晒太阳' },
];

function StrayCatRescueCover({ active }: { active: boolean }) {
  const [catIdx, setCatIdx] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setCatIdx((i) => (i + 1) % CAT_PROFILES.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [active]);

  const cat = CAT_PROFILES[catIdx];

  return (
    <div className="relative w-full h-full bg-[#F6F1E7] p-2.5 sm:p-3 flex items-center justify-center">
      <div className="relative w-full h-full rounded-[8px] bg-[#FCF9F3] border border-[#DDE3D5] shadow-[0_6px_20px_rgba(92,112,86,0.12)] overflow-hidden flex flex-col">
        {/* 顶栏 */}
        <div className="shrink-0 h-4.5 px-2.5 bg-[#EFF3E9] border-b border-[#DDE3D5] flex items-center justify-between">
          <span className="text-[7px] font-semibold text-[#4E6B4A]">
            阳光小院 · 流浪猫救助站
          </span>
          <span className="inline-flex items-center gap-1 text-[6.5px] text-[#4E6B4A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#7A9B76] pcl-soft-pulse" />
            等一个家
          </span>
        </div>

        {/* 阳光小院橘猫矢量场景 + 右侧领养卡 */}
        <div className="relative flex-1 flex items-center gap-2 px-2.5 py-1.5">
          <svg
            viewBox="0 0 156 126"
            className="w-[56%] h-full shrink-0"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="pclWarmSun" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FDE68A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* 暖阳斑驳光影 */}
            <ellipse className="pcl-sun-dapple" cx="56" cy="36" rx="48" ry="26" transform="rotate(-18 56 36)" fill="url(#pclWarmSun)" />
            <ellipse className="pcl-sun-dapple pcl-sun-dapple-2" cx="118" cy="96" rx="40" ry="18" fill="url(#pclWarmSun)" />

            {/* 院落绿植 */}
            <rect x="16" y="74" width="22" height="22" rx="4" fill="#C9A27E" />
            <ellipse cx="22" cy="64" rx="8" ry="14" transform="rotate(-18 22 64)" fill="#7A9B76" />
            <ellipse cx="32" cy="62" rx="7" ry="13" transform="rotate(20 32 62)" fill="#91B08C" />

            {/* 柔软猫垫 */}
            <ellipse cx="86" cy="102" rx="44" ry="11" fill="#DDE5D7" />
            <ellipse cx="86" cy="100" rx="38" ry="8" fill="#EEF2E9" />

            {/* 橘猫尾巴（轻轻摇摆） */}
            <path
              className="pcl-cat-tail"
              d="M112,96 C128,96 134,82 126,74"
              fill="none"
              stroke="#E59852"
              strokeWidth="8"
              strokeLinecap="round"
            />

            {/* 橘猫身体与头 */}
            <ellipse cx="86" cy="86" rx="27" ry="17" fill="#EC9F55" />
            <circle cx="66" cy="68" r="15" fill="#F2AE66" />
            {/* 猫耳 */}
            <polygon points="55,58 58,46 66,55" fill="#E59852" />
            <polygon points="69,55 77,46 79,59" fill="#E59852" />
            {/* 柔和虎斑纹 */}
            <path d="M84,72 C86,78 86,84 84,88" stroke="#C9762F" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
            <path d="M94,74 C96,79 96,84 94,88" stroke="#C9762F" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
            {/* 眼睛（偶尔慢眨） */}
            <circle className="pcl-cat-eye" cx="61" cy="67" r="2.1" fill="#3B2F2F" />
            <circle className="pcl-cat-eye" cx="71" cy="67" r="2.1" fill="#3B2F2F" />
            <ellipse cx="66" cy="71" rx="1.8" ry="1.3" fill="#B45309" />

            {/* 轻飘植物光点 */}
            <circle className="pcl-speck" cx="42" cy="48" r="2.5" fill="#FEF08A" />
            <circle className="pcl-speck pcl-speck-2" cx="104" cy="44" r="2.2" fill="#ECFCCB" />
            <circle className="pcl-speck pcl-speck-3" cx="132" cy="66" r="2" fill="#FDE68A" />
          </svg>

          {/* 右侧：待领养档案轮播卡 */}
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div className="leading-tight">
              <p className="text-[10.5px] font-bold text-[#354533]">救助流浪猫</p>
              <p className="text-[6.8px] text-[#6B7E67] mt-0.5">温暖领养 · 公益记录</p>
            </div>
            <div className="rounded-[6px] bg-white border border-[#DDE3D5] px-2 py-1.5 shadow-[0_2px_8px_rgba(92,112,86,0.06)]">
              <div className="flex items-center justify-between">
                <span className="text-[8.5px] font-bold text-[#354533]">{cat.name}</span>
                <span className="rounded bg-[#EFF3E9] px-1 py-[0.5px] text-[6px] font-medium text-[#4E6B4A]">
                  待领养
                </span>
              </div>
              <p className="text-[7px] text-[#6B7E67] mt-0.5 truncate">{cat.meta}</p>
            </div>
            <div className="flex items-center gap-1">
              {CAT_PROFILES.map((item, i) => (
                <span
                  key={item.name}
                  className={`h-1 rounded-full transition-all duration-300 ${
                    i === catIdx ? 'w-3 bg-[#7A9B76]' : 'w-1 bg-[#D0DAC8]'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* 底栏 */}
        <div className="shrink-0 px-2.5 py-1 bg-[#F2EFE7] border-t border-[#E4E0D5] flex items-center justify-between text-[6.5px] text-[#6B7E67]">
          <span>不编造救助数量 · 真实联系领养</span>
          <span className="pcl-blink text-[#4E6B4A]">●</span>
        </div>
      </div>
    </div>
  );
}
