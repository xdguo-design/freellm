import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';

type RaceKey = 'hm' | '5k';
type ProductKey = 'run-club' | 'note-search' | 'life-board';

interface RaceSpec {
  label: string;
  pbText: string;
  pbSec: number;
  avgPace: string;
}

const RACES: Record<RaceKey, RaceSpec> = {
  hm: {
    label: '2026 城市半程马拉松',
    pbText: '01:42:18',
    pbSec: 6138,
    avgPace: '均配 4:51/km',
  },
  '5k': {
    label: '2026 校运会 5000 米',
    pbText: '19:36',
    pbSec: 1176,
    avgPace: '均配 3:55/km',
  },
};

const MEDALS = [
  {
    id: 'm1',
    title: '城市半程马拉松',
    stat: '01:42:18',
    date: '2026.04.19',
    pace: '4:51/km',
    story: '负分割策略，后程稳住心率超越 120+ 跑者。',
    color: '#D97706',
    tier: '金',
  },
  {
    id: 'm2',
    title: '校运会 5000 米季军',
    stat: '19:36',
    date: '2026.10.12',
    pace: '3:55/km',
    story: '8 周间歇计划拆解，末圈加速守住季军。',
    color: '#64748B',
    tier: '银',
  },
  {
    id: 'm3',
    title: '年度 1,200km 徽章',
    stat: '42 周',
    date: '2025.10–2026.10',
    pace: '周均 28.5km',
    story: '连续 42 周打卡，早六点操场练出长期自律。',
    color: '#B45309',
    tier: '徽',
  },
] as const;

const PRODUCTS: Record<
  ProductKey,
  {
    tab: string;
    name: string;
    role: string;
    problem: string;
    metrics: string[];
    stack: string[];
  }
> = {
  'run-club': {
    tab: '跑团打卡',
    name: '校园跑团打卡小程序',
    role: '独立全栈',
    problem: '替代混乱群接龙，自动统计出勤与里程榜。',
    metrics: ['260+ 跑友', '周留存 74%', '统计省 90%'],
    stack: ['小程序', '云函数', '轨迹'],
  },
  'note-search': {
    tab: '笔记检索',
    name: '课程笔记检索工具',
    role: '核心开发',
    problem: '跨几十份讲义与扫描笔记，1 秒定位考点。',
    metrics: ['1,400+ 页', '检索 0.8s', '85 人试用'],
    stack: ['网页应用', '本地索引', '复习卡'],
  },
  'life-board': {
    tab: '复盘看板',
    name: '训练与课业复盘看板',
    role: '设计与开发',
    problem: '统一查看跑量、睡眠与自习时长，周报复盘。',
    metrics: ['记录 310 天', '开源 48 星', '390px 适配'],
    stack: ['图表', '数据清洗', '响应布局'],
  },
};

const CONFETTI_SEEDS = [
  { dx: -34, dy: -36, r: 2.8, c: '#F59E0B' },
  { dx: -16, dy: -46, r: 2.5, c: '#1D4ED8' },
  { dx: 4, dy: -42, r: 2.8, c: '#DC2626' },
  { dx: 22, dy: -48, r: 2.6, c: '#F59E0B' },
  { dx: 36, dy: -30, r: 2.4, c: '#10B981' },
  { dx: -24, dy: -22, r: 2.2, c: '#FCA5A5' },
  { dx: 14, dy: -26, r: 2.2, c: '#60A5FA' },
];

function formatClock(totalSec: number, key: RaceKey): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return key === 'hm' ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

/**
 * Interactive boutique preview for `student-graduate-resume`:
 * - Finish-line tape-break animation (respects useRafVisibility & prefers-reduced-motion)
 * - 3 clickable finisher medals with PB / pace / story
 * - 3-product interactive switcher
 */
export function GraduateResumeRunnerDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { shouldAnimate, reducedMotion } = useRafVisibility(rootRef);

  const [raceKey, setRaceKey] = useState<RaceKey>('hm');
  const [progress, setProgress] = useState(1); // 0..1
  const [runToken, setRunToken] = useState(0);
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [productKey, setProductKey] = useState<ProductKey>('run-club');

  const playedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }
    if (!shouldAnimate && runToken === 0) return;
    if (runToken === 0 && playedRef.current) return;
    playedRef.current = true;

    let raf = 0;
    const duration = 2000;
    const start = performance.now();

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setProgress(t);
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    setProgress(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shouldAnimate, reducedMotion, runToken, raceKey]);

  const race = RACES[raceKey];
  const eased = 1 - Math.pow(1 - progress, 2.2);
  const runnerX = 48 + eased * 256;
  const stride = progress * Math.PI * 8;
  const broken = progress < 0.62 ? 0 : Math.min(1, (progress - 0.62) / 0.38);
  const swing = Math.sin(stride);
  const flutter = Math.sin(broken * Math.PI * 3.5) * 6 * (1 - broken * 0.5);
  const spread = Math.min(1, broken * 1.4);
  const clockText =
    progress >= 1 ? race.pbText : formatClock(race.pbSec - (1 - progress) * 10, raceKey);

  const product = PRODUCTS[productKey];
  const isCompact = deviceMode === 'mobile';

  return (
    <div
      ref={rootRef}
      className="w-full h-full overflow-y-auto rounded-xl bg-[#F2F6FC] text-slate-900 p-3 flex flex-col gap-2.5"
    >
      {/* Top identity strip */}
      <div className="rounded-xl bg-white border border-slate-200/80 px-3 py-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-extrabold truncate">林知远</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              示例
            </span>
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            2027 届应届 · 前端/全栈 · GPA 3.82
          </div>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1 text-[9px] font-medium px-2 py-0.5 rounded-full bg-slate-900 text-white">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          在线可约
        </span>
      </div>

      {/* Finish-line tape-break stage */}
      <div className="rounded-xl bg-white border border-slate-200/80 overflow-hidden">
        <div className="px-2.5 py-1.5 border-b border-slate-100 flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                setRaceKey('hm');
                setRunToken((n) => n + 1);
              }}
              className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                raceKey === 'hm' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              半马
            </button>
            <button
              type="button"
              onClick={() => {
                setRaceKey('5k');
                setRunToken((n) => n + 1);
              }}
              className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                raceKey === '5k' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              5000米
            </button>
            <span className="text-[9px] text-slate-500 truncate">{race.avgPace}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-900 text-amber-300 tabular-nums">
              {clockText}
            </span>
            <button
              type="button"
              onClick={() => setRunToken((n) => n + 1)}
              className="text-[9px] font-semibold px-2 py-0.5 rounded bg-red-600 text-white hover:bg-red-700"
            >
              重播撞线
            </button>
          </div>
        </div>

        <svg viewBox="0 0 380 112" className="block w-full h-auto" aria-label="跑步撞线动画">
          <defs>
            <pattern id="demoChecker" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="4" height="4" fill="#0F172A" />
              <rect x="4" width="4" height="4" fill="#FFFFFF" />
              <rect y="4" width="4" height="4" fill="#FFFFFF" />
              <rect x="4" y="4" width="4" height="4" fill="#0F172A" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="380" height="68" fill="#E0F2FE" />
          <rect x="278" y="14" width="70" height="14" rx="4" fill="#0F172A" />
          <text x="313" y="24" textAnchor="middle" fill="#F8FAFC" fontSize="7.5" fontWeight="700">
            终点 · PB
          </text>
          <rect x="282" y="28" width="6" height="40" fill="#1E293B" />
          <rect x="0" y="68" width="380" height="44" fill="#C95E42" />
          <line x1="0" y1="84" x2="380" y2="84" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5" />
          <rect x="284" y="68" width="12" height="44" fill="url(#demoChecker)" opacity="0.92" />

          {/* Split finish tape */}
          {broken <= 0 ? (
            <path d="M 284 56 Q 290 58 296 56" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" fill="none" />
          ) : (
            <>
              <path
                d={`M 284 56 Q ${284 - 16 * spread} ${57 + flutter} ${284 - 30 * spread} ${66 + flutter * 0.4}`}
                stroke="#DC2626"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d={`M 296 56 Q ${296 + 18 * spread} ${56 - flutter} ${296 + 34 * spread} ${68 - flutter * 0.4}`}
                stroke="#DC2626"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          {/* Subtle confetti */}
          {broken > 0 &&
            CONFETTI_SEEDS.map((c, idx) => {
              const pop = Math.min(1, broken * 1.25);
              const fade = Math.max(0.15, 1 - Math.max(0, broken - 0.55) * 1.8);
              return (
                <circle
                  key={idx}
                  cx={290 + c.dx * pop}
                  cy={58 + c.dy * pop + pop * pop * 16}
                  r={c.r}
                  fill={c.c}
                  opacity={fade}
                />
              );
            })}

          {/* Runner silhouette */}
          <g transform={`translate(${runnerX}, ${42 - Math.abs(swing) * 2.5})`}>
            <ellipse cx="10" cy="40" rx="12" ry="3" fill="rgba(15,23,42,0.22)" />
            <path
              d={`M 8 24 L ${-2 - swing * 6} 31 L ${-7 - swing * 10} 37`}
              stroke="#0F172A"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={`M 12 24 L ${18 + swing * 6} 30 L ${20 + swing * 10} 38`}
              stroke="#0F172A"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M 10 24 L 15 11" stroke="#1D4ED8" strokeWidth="7.5" strokeLinecap="round" />
            <circle cx="17" cy="4" r="5" fill="#0F172A" />
          </g>
        </svg>
      </div>

      {/* Medal Wall */}
      <div className={`grid gap-1.5 ${isCompact ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {MEDALS.map((m) => {
          const isFlipped = flippedId === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setFlippedId(isFlipped ? null : m.id)}
              className={`rounded-xl border p-2 text-left transition-colors ${
                isFlipped
                  ? 'bg-slate-900 border-slate-800 text-white'
                  : 'bg-white border-slate-200/80 hover:border-blue-300'
              }`}
            >
              {isFlipped ? (
                <div className="space-y-0.5">
                  <div className="text-[9px] text-amber-300 font-semibold">
                    {m.date} · {m.pace}
                  </div>
                  <div className="text-[10px] leading-snug text-slate-200">{m.story}</div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className="w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-[11px] font-extrabold text-white"
                    style={{ backgroundColor: m.color }}
                  >
                    {m.tier}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-slate-900 truncate">{m.title}</div>
                    <div className="text-[10px] font-extrabold tabular-nums" style={{ color: m.color }}>
                      {m.stat}
                    </div>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Product Switcher */}
      <div className="rounded-xl bg-white border border-slate-200/80 p-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[10px] font-bold text-slate-700">我的产品</span>
          <div className="flex gap-1">
            {(Object.keys(PRODUCTS) as ProductKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setProductKey(key)}
                className={`text-[9px] px-2 py-0.5 rounded-full font-semibold ${
                  productKey === key ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {PRODUCTS[key].tab}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-extrabold text-slate-900">{product.name}</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold">
              {product.role}
            </span>
          </div>
          <p className="mt-0.5 text-[10px] text-slate-600">{product.problem}</p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {product.metrics.map((val) => (
              <span
                key={val}
                className="text-[9px] font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200/70 tabular-nums"
              >
                {val}
              </span>
            ))}
            {product.stack.map((tag) => (
              <span
                key={tag}
                className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="text-center text-[9px] text-slate-400">
        静态演示数据 · 请替换为你自己的真实成绩、奖牌与作品链接
      </div>
    </div>
  );
}
