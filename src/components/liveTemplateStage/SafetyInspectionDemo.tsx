import React, { useEffect, useState } from 'react';
import coverImg from '../../assets/images/safety_inspection_cover_1798555096353.jpg';

type RiskLevel = 'high' | 'warn' | 'ok';
type TicketStage = '待派单' | '整改中' | '待复核' | '已闭环';

interface SafetyZone {
  id: string;
  code: string;
  name: string;
  risk: RiskLevel;
  inspector: string;
  lastCheck: string;
  readings: Array<{ label: string; value: string }>;
  note: string;
}

interface HazardTicket {
  id: string;
  zone: string;
  issue: string;
  owner: string;
  stage: TicketStage;
  severity: '高风险' | '一般' | '提示';
  updatedAt: string;
}

const STORAGE_KEY = 'freellm_safety_inspection_v1';
const STAGES: TicketStage[] = ['待派单', '整改中', '待复核', '已闭环'];

const ZONES: SafetyZone[] = [
  {
    id: 'power',
    code: 'A1',
    name: '配电室与控制柜',
    risk: 'warn',
    inspector: '赵工',
    lastCheck: '09:42',
    readings: [
      { label: '柜体测温', value: '51.4°C' },
      { label: '绝缘状态', value: '正常' },
      { label: '接地电阻', value: '0.42 Ω' },
    ],
    note: '2# 进线柜接头温度较基线偏高 4.2°C，已排班午间红外复测（示例）。',
  },
  {
    id: 'chem',
    code: 'B2',
    name: '危化品暂存间',
    risk: 'high',
    inspector: '周工',
    lastCheck: '09:18',
    readings: [
      { label: '气体浓度', value: '18 ppm' },
      { label: '防爆排风', value: '低速异常' },
      { label: '门禁双锁', value: '已锁定' },
    ],
    note: '排风机皮带打滑导致风速低于下限，已挂红牌并限制非值班人员进入（示例）。',
  },
  {
    id: 'fire',
    code: 'C1',
    name: '消防水泵房',
    risk: 'ok',
    inspector: '陈工',
    lastCheck: '09:55',
    readings: [
      { label: '管网水压', value: '0.68 MPa' },
      { label: '稳压泵', value: '自动待命' },
      { label: '灭火器组', value: '8/8 合格' },
    ],
    note: '末端试水与压力表读数均在绿色区间，本周启泵测试已完成（示例）。',
  },
  {
    id: 'height',
    code: 'D3',
    name: '屋顶光伏与高空区',
    risk: 'high',
    inspector: '林工',
    lastCheck: '08:50',
    readings: [
      { label: '临边护栏', value: '待加固' },
      { label: '作业票', value: '1 张生效' },
      { label: '安全带核验', value: '2/2 已系' },
    ],
    note: '北侧检修通道护栏卡扣松动，已暂停周边吊装并等待维修班组到场（示例）。',
  },
];

const INITIAL_TICKETS: HazardTicket[] = [
  {
    id: 'HZ-041',
    zone: 'B2 危化品暂存间',
    issue: '防爆排风机皮带打滑，风速低于设定下限',
    owner: '设备维修一组',
    stage: '整改中',
    severity: '高风险',
    updatedAt: '09:24',
  },
  {
    id: 'HZ-042',
    zone: 'D3 屋顶高空区',
    issue: '北侧检修通道临边护栏卡扣松动',
    owner: '后勤工程部',
    stage: '待派单',
    severity: '高风险',
    updatedAt: '08:58',
  },
  {
    id: 'HZ-043',
    zone: 'A1 配电室',
    issue: '2# 进线柜接头测温偏高 4.2°C，需红外复测',
    owner: '电工班长赵工',
    stage: '待复核',
    severity: '一般',
    updatedAt: '09:45',
  },
  {
    id: 'HZ-044',
    zone: 'C1 消防泵房',
    issue: '西侧走廊应急灯蓄电不足，已更换新件',
    owner: '消防值班组',
    stage: '已闭环',
    severity: '提示',
    updatedAt: '08:15',
  },
];

const SHIFT_COMPLETION = [
  { label: '早 00h', pct: 86 },
  { label: '04h', pct: 90 },
  { label: '08h', pct: 94 },
  { label: '12h', pct: 88 },
  { label: '16h', pct: 96 },
  { label: '当前班', pct: 92 },
];

const RISK_STYLE: Record<RiskLevel, { label: string; badge: string; border: string }> = {
  high: {
    label: '红牌整改',
    badge: 'bg-rose-500/20 text-rose-200 border border-rose-400/35',
    border: 'border-rose-400/45',
  },
  warn: {
    label: '黄牌复查',
    badge: 'bg-amber-500/20 text-amber-200 border border-amber-400/35',
    border: 'border-amber-400/40',
  },
  ok: {
    label: '绿牌合格',
    badge: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/35',
    border: 'border-emerald-400/30',
  },
};

function loadTickets(): HazardTicket[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_TICKETS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TICKETS;
  } catch {
    return INITIAL_TICKETS;
  }
}

export function SafetyInspectionDemo({
  deviceMode,
  accent,
}: {
  deviceMode: 'desktop' | 'mobile';
  accent: string;
}) {
  const mobile = deviceMode === 'mobile';
  const [selectedZoneId, setSelectedZoneId] = useState<string>('chem');
  const [stageFilter, setStageFilter] = useState<'全部' | TicketStage>('全部');
  const [tickets, setTickets] = useState<HazardTicket[]>(() =>
    typeof window !== 'undefined' ? loadTickets() : INITIAL_TICKETS
  );
  const [newZone, setNewZone] = useState<string>('A1 配电室');
  const [newIssue, setNewIssue] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
    } catch {
      // ignore storage errors
    }
  }, [tickets]);

  const activeZone = ZONES.find((z) => z.id === selectedZoneId) ?? ZONES[0];
  const closedCount = tickets.filter((t) => t.stage === '已闭环').length;
  const openHighCount = tickets.filter((t) => t.severity === '高风险' && t.stage !== '已闭环').length;
  const closedRate = tickets.length > 0 ? ((closedCount / tickets.length) * 100).toFixed(1) : '0.0';

  const visibleTickets =
    stageFilter === '全部' ? tickets : tickets.filter((t) => t.stage === stageFilter);

  const advanceTicket = (id: string) => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const idx = STAGES.indexOf(t.stage);
        const nextStage = idx < STAGES.length - 1 ? STAGES[idx + 1] : STAGES[0];
        setFeedback(`工单 ${t.id} 已流转至「${nextStage}」（仅本地演示，未派发真实系统）`);
        return { ...t, stage: nextStage, updatedAt: ts };
      })
    );
  };

  const handleAddTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newIssue.trim();
    if (!trimmed) return;
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const nextId = `HZ-0${45 + tickets.length}`;
    setTickets((prev) => [
      {
        id: nextId,
        zone: newZone,
        issue: trimmed,
        owner: '现场巡检补录',
        stage: '待派单',
        severity: '一般',
        updatedAt: ts,
      },
      ...prev,
    ]);
    setNewIssue('');
    setStageFilter('全部');
    setFeedback(`已新增巡检记录 ${nextId}，进度保存在当前浏览器本地。`);
  };

  return (
    <div className="w-full h-full overflow-y-auto bg-[#0B1220] text-slate-100 rounded-xl">
      {/* Sticky Command Header */}
      <header className="sticky top-0 z-20 bg-[#0B1220]/95 backdrop-blur border-b border-slate-700/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="w-2 h-2 rounded-sm shrink-0"
            style={{ backgroundColor: accent || '#F59E0B' }}
          />
          <span className="text-xs sm:text-sm font-bold tracking-wide text-slate-50 truncate">
            生产安全巡检指挥台
          </span>
        </div>
        <span className="text-[10px] text-amber-200/90 tabular-nums">
          无交通/天气冗余 · 演示示例数据
        </span>
      </header>

      <div className="p-3.5 sm:p-4 flex flex-col gap-3.5">
        {/* Top Hero Strip: Documentary Cover + 4 Core Safety KPIs */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#121C2E] overflow-hidden">
          <div className={`grid ${mobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
            <div className={`${mobile ? 'h-32' : 'col-span-4 min-h-[148px]'} relative`}>
              <img
                src={coverImg}
                alt="安全工程师现场巡检配电柜"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#121C2E]/90 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2.5 text-[10px] text-white/90 font-medium">
                班前会 · 现场实检留档
              </span>
            </div>

            <div className={`${mobile ? '' : 'col-span-8'} p-3.5 flex flex-col justify-between gap-2.5`}>
              <div>
                <p className="text-[10px] tracking-[0.14em] text-amber-300 font-semibold">
                  SAFETY INSPECTION · 闭环值班屏
                </p>
                <h3 className="text-sm sm:text-base font-bold text-white mt-0.5 leading-snug">
                  盯死配电、危化、消防与高空 4 大风险区
                </h3>
                <p className="text-[11px] text-slate-300/80 mt-0.5 leading-relaxed">
                  点选风险区查看实测项，点工单按钮体验「待派单 → 整改中 → 待复核 → 已闭环」全流程。
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 tabular-nums">
                {[
                  { label: '今日已巡点位', val: '48 / 52', tone: 'text-sky-300' },
                  { label: '高风险未闭环', val: `${openHighCount} 项`, tone: openHighCount > 0 ? 'text-rose-300' : 'text-emerald-300' },
                  { label: '工单闭环率', val: `${closedRate}%`, tone: 'text-emerald-300' },
                  { label: '在岗巡检员', val: '6 人', tone: 'text-amber-300' },
                ].map((k) => (
                  <div key={k.label} className="rounded-xl bg-[#0B1220]/70 border border-slate-700/50 px-2.5 py-2">
                    <span className="block text-[9.5px] text-slate-400">{k.label}</span>
                    <span className={`text-sm font-bold ${k.tone}`}>{k.val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Zone Risk Map Grid */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#121C2E] p-3.5 flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-xs sm:text-[13px] font-bold text-white">重点风险区巡检态势</h4>
            <span className="text-[10px] text-slate-400">点选卡片切换实测读数</span>
          </div>

          <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {ZONES.map((z) => {
              const st = RISK_STYLE[z.risk];
              const active = z.id === selectedZoneId;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZoneId(z.id)}
                  className={`rounded-xl border p-2.5 text-left transition-colors ${
                    active ? `bg-slate-800/90 ${st.border}` : 'bg-[#0D1626] border-slate-700/50 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-50">
                      <span className="font-mono text-slate-400 mr-1.5">{z.code}</span>
                      {z.name}
                    </span>
                    <span className={`text-[9.5px] px-1.5 py-0.5 rounded font-semibold shrink-0 ${st.badge}`}>
                      {st.label}
                    </span>
                  </div>
                  <div className="mt-1.5 text-[10px] text-slate-400 tabular-nums">
                    责任人：{z.inspector} · 最近打卡 {z.lastCheck}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active zone detailed readings */}
          <div className="rounded-xl border border-slate-700/60 bg-[#0B1220]/75 p-3 flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">
                {activeZone.code} {activeZone.name} · 实测明细（示例）
              </span>
              <span className="text-[10px] text-slate-400 tabular-nums">
                最近核查 {activeZone.lastCheck} · {activeZone.inspector}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 tabular-nums">
              {activeZone.readings.map((r) => (
                <div key={r.label} className="rounded-lg bg-slate-800/60 px-2.5 py-1.5">
                  <span className="block text-[9.5px] text-slate-400">{r.label}</span>
                  <span className="text-xs font-semibold text-slate-100">{r.value}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] leading-relaxed text-slate-300">{activeZone.note}</p>
          </div>
        </section>

        {/* Closed-Loop Hazard Ticket Board */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#121C2E] p-3.5 flex flex-col gap-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs sm:text-[13px] font-bold text-white">
              隐患 4 步闭环工单（可点击流转）
            </h4>
            <div className="flex flex-wrap gap-1 text-[10px]">
              {(['全部', ...STAGES] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStageFilter(s)}
                  className={`px-2 py-0.5 rounded transition-colors ${
                    stageFilter === s
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col divide-y divide-slate-700/50 rounded-xl border border-slate-700/60 bg-[#0B1220]/70 overflow-hidden">
            {visibleTickets.map((t) => {
              const isDone = t.stage === '已闭环';
              return (
                <div key={t.id} className="p-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className="font-mono text-slate-400 tabular-nums">{t.id}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded font-semibold ${
                          t.severity === '高风险'
                            ? 'bg-rose-500/20 text-rose-200'
                            : t.severity === '一般'
                            ? 'bg-amber-500/20 text-amber-200'
                            : 'bg-sky-500/20 text-sky-200'
                        }`}
                      >
                        {t.severity}
                      </span>
                      <span className="text-slate-300">{t.zone}</span>
                      <span className="text-slate-500 tabular-nums">· {t.updatedAt}</span>
                    </div>
                    <p
                      className={`text-[11.5px] mt-1 leading-snug ${
                        isDone ? 'text-slate-500 line-through' : 'text-slate-100'
                      }`}
                    >
                      {t.issue}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => advanceTicket(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-semibold shrink-0 transition-colors ${
                      isDone
                        ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/30'
                        : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    }`}
                  >
                    {isDone ? '已闭环 · 重开' : `${t.stage} → 下一步`}
                  </button>
                </div>
              );
            })}
            {visibleTickets.length === 0 && (
              <p className="p-3 text-xs text-slate-400 text-center">当前筛选下暂无工单。</p>
            )}
          </div>

          {/* Field patrol quick check-in form */}
          <form onSubmit={handleAddTicket} className="pt-1 flex flex-col sm:flex-row gap-2">
            <select
              aria-label="选择巡检区域"
              value={newZone}
              onChange={(e) => setNewZone(e.target.value)}
              className="rounded-lg bg-[#0B1220] border border-slate-700 text-xs text-slate-100 px-2.5 py-1.5"
            >
              <option>A1 配电室</option>
              <option>B2 危化品暂存间</option>
              <option>C1 消防泵房</option>
              <option>D3 屋顶高空区</option>
            </select>
            <input
              type="text"
              value={newIssue}
              onChange={(e) => setNewIssue(e.target.value)}
              placeholder="补录一条现场隐患（如：灭火器压力表偏低）"
              className="flex-1 rounded-lg bg-[#0B1220] border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 px-3 py-1.5"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-white text-slate-900 text-xs font-semibold shrink-0 transition-colors"
            >
              登记记录
            </button>
          </form>

          {feedback && (
            <p className="text-[10.5px] rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-emerald-200 px-3 py-1.5">
              {feedback}
            </p>
          )}
        </section>

        {/* 6-Shift Inspection Completion Bars */}
        <section className="rounded-2xl border border-slate-700/60 bg-[#121C2E] p-3.5 flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-xs font-bold text-white">近 6 班次巡检完成率（模拟）</h4>
            <span className="text-[10px] text-slate-400">目标基线 ≥ 90%</span>
          </div>
          <div className="h-24 flex items-end justify-between gap-2 pt-3 px-1">
            {SHIFT_COMPLETION.map((bar) => (
              <div key={bar.label} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                <span className="text-[9.5px] font-mono tabular-nums text-slate-300">{bar.pct}%</span>
                <div
                  className="w-full rounded-t transition-[height] duration-300"
                  style={{
                    height: `${Math.max(20, (bar.pct - 70) * 3)}%`,
                    backgroundColor: bar.pct >= 90 ? '#10B981' : '#F59E0B',
                  }}
                />
                <span className="text-[9.5px] text-slate-400 whitespace-nowrap">{bar.label}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
