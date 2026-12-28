import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';

type RaceKey = 'hm' | '5k';
type ProductKey = 'run-club' | 'note-search' | 'life-board';

interface SplitPoint {
  kmLabel: string;
  cumTime: string;
  paceSec: number;
  paceText: string;
  hr: number;
}

interface RaceTelemetry {
  title: string;
  subtitle: string;
  pbText: string;
  pbSec: number;
  avgPace: string;
  splitNote: string;
  bib: string;
  splits: SplitPoint[];
}

const RACES: Record<RaceKey, RaceTelemetry> = {
  hm: {
    title: '城市半程马拉松 · 21.0975 公里',
    subtitle: '2026 年 4 月 19 日 · 负分割完赛',
    pbText: '01:42:18',
    pbSec: 6138,
    avgPace: '4:51 / km',
    splitNote: '后半程较前半程快 14 秒',
    bib: 'A-2418',
    splits: [
      { kmLabel: '5K', cumTime: '24:50', paceSec: 298, paceText: '4:58', hr: 158 },
      { kmLabel: '10K', cumTime: '49:10', paceSec: 292, paceText: '4:52', hr: 164 },
      { kmLabel: '15K', cumTime: '01:13:00', paceSec: 286, paceText: '4:46', hr: 168 },
      { kmLabel: '20K', cumTime: '01:36:25', paceSec: 281, paceText: '4:41', hr: 173 },
      { kmLabel: '21.1K', cumTime: '01:42:18', paceSec: 268, paceText: '4:28', hr: 179 },
    ],
  },
  '5k': {
    title: '校运会男子 5000 米 · 季军',
    subtitle: '2026 年 10 月 12 日 · 标准田径场',
    pbText: '19:36',
    pbSec: 1176,
    avgPace: '3:55 / km',
    splitNote: '末公里提速至 3:44 守住季军',
    bib: '0428',
    splits: [
      { kmLabel: '1K', cumTime: '04:02', paceSec: 242, paceText: '4:02', hr: 166 },
      { kmLabel: '2K', cumTime: '08:00', paceSec: 238, paceText: '3:58', hr: 172 },
      { kmLabel: '3K', cumTime: '11:56', paceSec: 236, paceText: '3:56', hr: 177 },
      { kmLabel: '4K', cumTime: '15:50', paceSec: 234, paceText: '3:54', hr: 181 },
      { kmLabel: '5K', cumTime: '19:36', paceSec: 224, paceText: '3:44', hr: 188 },
    ],
  },
};

const MEDALS = [
  {
    id: 'hm-2026',
    emblem: '21.1',
    unit: 'KM',
    title: '城市半程马拉松完赛',
    chipTime: '01:42:18',
    avgPace: '4:51 / km',
    date: '2026.04.19',
    bib: 'A-2418',
    note: '将长距离拆成四个配速段，稳住前半程心率，后程按节奏提速。',
    sheen: 'from-[#FAF6EE] via-[#FFFFFF] to-[#F1E9D8]',
    ringColor: '#B58D4E',
    accentText: 'text-[#8C682F]',
  },
  {
    id: 'track-5k',
    emblem: '5000',
    unit: 'M',
    title: '校运会 5000 米季军',
    chipTime: '19:36',
    avgPace: '3:55 / km',
    date: '2026.10.12',
    bib: '0428',
    note: '赛前 8 周严格执行间歇训练表，在压力最大的一圈守住节奏。',
    sheen: 'from-[#F1F5F9] via-[#FFFFFF] to-[#E5ECF4]',
    ringColor: '#64748B',
    accentText: 'text-slate-700',
  },
  {
    id: 'annual-1200',
    emblem: '1200',
    unit: 'KM',
    title: '年度自律里程徽章',
    chipTime: '42 周',
    avgPace: '周均 28.5 km',
    date: '2025.10–2026.10',
    bib: '跑团 · 019',
    note: '连续 42 周打卡记录，将长期主义落实为每天可核验的习惯。',
    sheen: 'from-[#F8F2EC] via-[#FFFFFF] to-[#ECE1D5]',
    ringColor: '#9A6B4C',
    accentText: 'text-[#7A5035]',
  },
] as const;

const PRODUCTS: Record<
  ProductKey,
  {
    tab: string;
    name: string;
    role: string;
    period: string;
    pain: string;
    solution: string;
    result: string;
    bars: { label: string; value: string; pct: number }[];
    stack: string[];
  }
> = {
  'run-club': {
    tab: '校园跑团打卡',
    name: '校园跑团打卡小程序',
    role: '独立全栈开发',
    period: '2026.03–2026.09',
    pain: '260 余名跑友依赖群接龙报名与截图报数，领队每周耗时约 2 小时人工核对出勤与里程。',
    solution: '设计活动发布、配速上传、月度里程榜与异常补卡流程，并用轻量云函数自动汇总周报。',
    result: '累计服务 260+ 校内成员，周活跃留存 74%，管理员周统计耗时降至 12 分钟。',
    bars: [
      { label: '周活跃留存', value: '74%', pct: 74 },
      { label: '统计耗时缩减', value: '90%', pct: 90 },
      { label: '成员覆盖率', value: '86%', pct: 86 },
    ],
    stack: ['小程序', '云函数', '数据汇总'],
  },
  'note-search': {
    tab: '课程笔记检索',
    name: '课程笔记检索工具',
    role: '核心开发与交互设计',
    period: '2025.11–2026.02',
    pain: '期末复习时课件与扫描笔记散落在数十个文件夹，跨文档定位概念耗时且容易遗漏考点。',
    solution: '构建纯本地全文索引与关键词高亮预览，支持按课程筛选并一键导出精简复习卡片。',
    result: '收录 1,400+ 页课程资料，平均检索响应 0.8 秒，已有 85 名同级同学日常试用。',
    bars: [
      { label: '首屏索引覆盖', value: '96%', pct: 96 },
      { label: '检索秒开率', value: '92%', pct: 92 },
      { label: '同学推荐度', value: '88%', pct: 88 },
    ],
    stack: ['网页应用', '本地检索', '复习卡片'],
  },
  'life-board': {
    tab: '数据可视化看板',
    name: '训练与课业复盘看板',
    role: '设计与前端实现',
    period: '2026.05–2026.11',
    pain: '跑量、睡眠与自习时长分散在不同工具中，难以客观复盘哪一周的节奏与状态更稳定。',
    solution: '统一定义轻量周报字段，用响应式曲线与进度条呈现趋势，适配手机 390px 单屏浏览。',
    result: '连续记录 310 天训练与学习日志，示例开源仓库累计获得 48 个收藏星标。',
    bars: [
      { label: '计划执行率', value: '89%', pct: 89 },
      { label: '手机端适配', value: '100%', pct: 100 },
      { label: '周报完稿率', value: '94%', pct: 94 },
    ],
    stack: ['数据可视化', '响应式布局', '数据清洗'],
  },
};

function formatClock(totalSec: number, key: RaceKey): string {
  const s = Math.max(0, Math.round(totalSec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return key === 'hm' ? `${pad(h)}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

/**
 * Editorial, Apple-minimal interactive preview for `student-graduate-resume`:
 * - Precision split-timer & telemetry bar with smooth pace curve (zero cartoon art)
 * - Tactile brushed-metal medal showcase with engraved geometric emblems
 * - Structured case-study product switcher (pain -> solution -> metrics)
 * - Compact resume proof row & one-click copy placeholder contact strip
 */
export function GraduateResumeRunnerDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { shouldAnimate, reducedMotion } = useRafVisibility(rootRef);

  const [raceKey, setRaceKey] = useState<RaceKey>('hm');
  const [progress, setProgress] = useState(1);
  const [replayCount, setReplayCount] = useState(0);
  const [activeSplitIdx, setActiveSplitIdx] = useState<number>(4);
  const [selectedMedalId, setSelectedMedalId] = useState<string>('hm-2026');
  const [productKey, setProductKey] = useState<ProductKey>('run-club');
  const [copiedLabel, setCopiedLabel] = useState<string | null>(null);

  const initialAutoPlayed = useRef(false);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      return;
    }
    if (!shouldAnimate && replayCount === 0) return;
    if (replayCount === 0 && initialAutoPlayed.current) return;
    initialAutoPlayed.current = true;

    let raf = 0;
    const duration = 1500;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Crisp exponential ease-out resembling watch sweep
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    setProgress(0);
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [shouldAnimate, reducedMotion, replayCount, raceKey]);

  const race = RACES[raceKey];
  const activeSplit = race.splits[activeSplitIdx] ?? race.splits[race.splits.length - 1];
  const clockText =
    progress >= 0.995
      ? race.pbText
      : formatClock(race.pbSec * progress, raceKey);

  const paceCoords = useMemo(() => {
    const pts = race.splits;
    const minP = Math.min(...pts.map((p) => p.paceSec)) - 8;
    const maxP = Math.max(...pts.map((p) => p.paceSec)) + 8;
    const spanX = 320;
    const startX = 20;
    const stepX = spanX / Math.max(1, pts.length - 1);
    return pts.map((p, i) => {
      const x = startX + i * stepX;
      // Faster pace (smaller seconds) plots higher for intuitive athletic readability
      const y = 14 + ((p.paceSec - minP) / Math.max(1, maxP - minP)) * 42;
      return { x, y, ...p, idx: i };
    });
  }, [race]);

  const linePath = paceCoords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${paceCoords[paceCoords.length - 1].x} 64 L ${paceCoords[0].x} 64 Z`;

  const product = PRODUCTS[productKey];
  const isMobile = deviceMode === 'mobile';

  const handleCopy = (label: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedLabel(label);
    window.setTimeout(() => {
      setCopiedLabel((prev) => (prev === label ? null : prev));
    }, 1800);
  };

  return (
    <div
      ref={rootRef}
      className="w-full h-full overflow-y-auto rounded-xl bg-[#F4F7FB] text-[#0F172A] p-3 sm:p-4 flex flex-col gap-3"
      style={{ fontVariantNumeric: 'tabular-nums' }}
    >
      {/* Header identity card */}
      <div className="rounded-2xl bg-white border border-slate-900/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.04)] px-3.5 py-3 flex items-center justify-between gap-2.5">
        <div className="min-w-0 flex items-center gap-2.5">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#1E40AF] text-white text-xs font-semibold flex items-center justify-center tracking-wide">
            林
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-semibold text-slate-900 truncate">林知远</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200/80">
                示例简历
              </span>
            </div>
            <div className="text-[10px] text-slate-500 truncate mt-0.5">
              2027 届计算机本科 · 前端 / 全栈工程 · 绩点 3.82（前 8%）
            </div>
          </div>
        </div>
        <span className="shrink-0 inline-flex items-center gap-1.5 text-[10px] font-medium px-2.5 py-1 rounded-full bg-[#0F172A] text-white">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          在线可约
        </span>
      </div>

      {/* Section 1: Precision Split-Timer & Finish-Line Telemetry */}
      <section className="rounded-2xl bg-white border border-slate-900/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[10px] font-medium text-[#2563EB] tracking-wide">
              个人特长 · 精密终点计时与配速曲线
            </div>
            <div className="text-xs font-semibold text-slate-900 mt-0.5 truncate">
              {race.title}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200/70">
              {(['hm', '5k'] as RaceKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setRaceKey(key);
                    setActiveSplitIdx(4);
                    setReplayCount((n) => n + 1);
                  }}
                  className={`px-2 py-0.5 text-[10px] font-medium rounded-md transition-colors ${
                    raceKey === key
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {key === 'hm' ? '半程马拉松' : '5000 米'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setReplayCount((n) => n + 1)}
              className="px-2 py-1 text-[10px] font-medium rounded-lg border border-slate-200 text-slate-700 hover:border-[#2563EB]/40 hover:text-[#2563EB] transition-colors bg-white"
            >
              重演配速
            </button>
          </div>
        </div>

        {/* Watch-grade numeric readout */}
        <div className="flex items-end justify-between gap-3 pt-1 border-t border-slate-100">
          <div>
            <div className="text-[10px] text-slate-400">芯片净成绩 · 参赛号 {race.bib}</div>
            <div className="text-2xl sm:text-[26px] font-semibold tracking-tight text-slate-900 leading-none mt-1">
              {clockText}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-semibold text-[#2563EB]">均配 {race.avgPace}</div>
            <div className="text-[10px] text-slate-500 mt-0.5">{race.splitNote}</div>
          </div>
        </div>

        {/* Hairline split timeline with GPU progress sweep */}
        <div className="space-y-1.5">
          <div className="relative h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 w-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] origin-left"
              style={{ transform: `scaleX(${progress})` }}
            />
          </div>
          <div className="grid grid-cols-5 gap-1">
            {race.splits.map((sp, i) => {
              const active = i === activeSplitIdx;
              return (
                <button
                  key={sp.kmLabel}
                  type="button"
                  onClick={() => setActiveSplitIdx(i)}
                  className={`rounded-lg px-1 py-1 text-center transition-colors border ${
                    active
                      ? 'bg-[#EFF6FF] border-[#2563EB]/30 text-[#1D4ED8]'
                      : 'bg-slate-50/70 border-transparent text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <div className="text-[9px] font-semibold">{sp.kmLabel}</div>
                  <div className="text-[9px] opacity-80">{sp.paceText}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Subtle area/line pace curve */}
        <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 px-2.5 pt-2 pb-1.5">
          <div className="flex items-center justify-between text-[9px] text-slate-500 mb-1">
            <span>分段配速趋势（越高越快）</span>
            <span className="font-medium text-slate-800">
              {activeSplit.kmLabel} · 累计 {activeSplit.cumTime} · 心率 {activeSplit.hr}
            </span>
          </div>
          <svg viewBox="0 0 360 72" className="block w-full h-auto" aria-label="分段配速曲线">
            <defs>
              <linearGradient id="editorialPaceFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
              </linearGradient>
            </defs>
            <line x1="20" y1="20" x2="340" y2="20" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            <line x1="20" y1="44" x2="340" y2="44" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="3 3" />
            <path d={areaPath} fill="url(#editorialPaceFill)" />
            <path d={linePath} fill="none" stroke="#2563EB" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            {paceCoords.map((pt) => {
              const isSelected = pt.idx === activeSplitIdx;
              return (
                <g key={pt.kmLabel} className="cursor-pointer" onClick={() => setActiveSplitIdx(pt.idx)}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 4 : 2.6}
                    fill={isSelected ? '#2563EB' : '#FFFFFF'}
                    stroke="#2563EB"
                    strokeWidth="1.6"
                  />
                  <text
                    x={pt.x}
                    y={69}
                    textAnchor="middle"
                    fill={isSelected ? '#0F172A' : '#64748B'}
                    fontSize="7.5"
                    fontWeight={isSelected ? '600' : '400'}
                  >
                    {pt.kmLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Section 2: Brushed-Metal Medal Cards */}
      <section className={`grid gap-2 ${isMobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
        {MEDALS.map((m) => {
          const isSelected = selectedMedalId === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMedalId(m.id)}
              className={`group rounded-2xl bg-gradient-to-br ${m.sheen} border p-3 text-left transition-all ${
                isSelected
                  ? 'border-[#2563EB]/45 ring-2 ring-[#2563EB]/10 shadow-xs'
                  : 'border-slate-900/[0.08] hover:border-slate-400/50'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {/* Engraved concentric metal emblem */}
                <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0" aria-hidden="true">
                  <circle cx="22" cy="22" r="20" fill="rgba(255,255,255,0.65)" stroke={m.ringColor} strokeWidth="1.2" />
                  <circle cx="22" cy="22" r="16.5" fill="none" stroke={m.ringColor} strokeWidth="0.6" strokeDasharray="1.8 1.8" opacity="0.8" />
                  <text x="22" y="21.5" textAnchor="middle" fill={m.ringColor} fontSize="8.5" fontWeight="700">
                    {m.emblem}
                  </text>
                  <text x="22" y="29.5" textAnchor="middle" fill="#64748B" fontSize="5.2" fontWeight="600" letterSpacing="0.6">
                    {m.unit}
                  </text>
                </svg>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-semibold text-slate-900 truncate">{m.title}</div>
                  <div className={`text-sm font-semibold mt-0.5 ${m.accentText}`}>{m.chipTime}</div>
                  <div className="text-[9px] text-slate-500 mt-0.5">
                    {m.date} · {m.avgPace}
                  </div>
                </div>
              </div>
              <p className="mt-2 pt-2 border-t border-slate-900/[0.06] text-[10px] leading-relaxed text-slate-600">
                {m.note}
              </p>
            </button>
          );
        })}
      </section>

      {/* Section 3: Case-Study Product Switcher */}
      <section className="rounded-2xl bg-white border border-slate-900/[0.08] shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-3.5 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-slate-900">个人产品与项目案例</div>
          <div className="flex flex-wrap gap-1">
            {(Object.keys(PRODUCTS) as ProductKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setProductKey(key)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium border transition-colors ${
                  productKey === key
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {PRODUCTS[key].tab}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          <div className={`${isMobile ? '' : 'col-span-8'} space-y-2`}>
            <div className="flex flex-wrap items-baseline justify-between gap-1">
              <span className="text-[13px] font-semibold text-slate-900">{product.name}</span>
              <span className="text-[10px] text-slate-500">
                {product.role} · {product.period}
              </span>
            </div>
            <div className="grid gap-1.5 text-[10px] leading-relaxed">
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 px-2.5 py-1.5">
                <span className="font-semibold text-slate-900">背景痛点：</span>
                <span className="text-slate-600">{product.pain}</span>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 px-2.5 py-1.5">
                <span className="font-semibold text-slate-900">我的方案：</span>
                <span className="text-slate-600">{product.solution}</span>
              </div>
              <div className="rounded-xl bg-[#EFF6FF] border border-[#2563EB]/20 px-2.5 py-1.5">
                <span className="font-semibold text-[#1D4ED8]">量化结果：</span>
                <span className="text-slate-700">{product.result}</span>
              </div>
            </div>
          </div>

          <div className={`${isMobile ? '' : 'col-span-4'} rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-2.5 flex flex-col justify-between gap-2`}>
            <div className="space-y-2">
              {product.bars.map((bar) => (
                <div key={bar.label}>
                  <div className="flex items-center justify-between text-[9px] mb-1">
                    <span className="text-slate-500">{bar.label}</span>
                    <span className="font-semibold text-slate-900">{bar.value}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-200/70 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                      style={{ width: `${bar.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-200/70">
              {product.stack.map((tag) => (
                <span
                  key={tag}
                  className="text-[9px] px-1.5 py-0.5 rounded bg-white text-slate-600 border border-slate-200/80"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Resume Proof Row & Copyable Contact */}
      <section className="rounded-2xl bg-white border border-slate-900/[0.08] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-600">
          <span>
            <strong className="text-slate-900">实习成果：</strong>首屏加载 2.4s → 0.9s
          </span>
          <span className="text-slate-300">|</span>
          <span>
            <strong className="text-slate-900">实验室：</strong>180 份可用性样本
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: '微信', value: 'linzhiyuan_demo' },
            { label: '邮箱', value: 'lin.demo@example.edu.cn' },
            { label: '电话', value: '13800001234' },
          ].map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleCopy(item.label, item.value)}
              className="px-2 py-0.5 rounded-md border border-slate-200 text-[9px] font-medium text-slate-600 hover:border-[#2563EB]/40 hover:text-[#2563EB] transition-colors bg-slate-50"
            >
              {copiedLabel === item.label ? `已复制${item.label}` : `复制${item.label}`}
            </button>
          ))}
        </div>
      </section>

      <div className="text-center text-[9px] text-slate-400 pb-0.5">
        静态演示数据 · 学校、赛事编号、联系方式与作品指标均为示例，投递前请替换为本人真实信息
      </div>
    </div>
  );
}
