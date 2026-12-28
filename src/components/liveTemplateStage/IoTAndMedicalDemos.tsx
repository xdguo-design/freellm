import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from '../AppIcon';
import imgCorvidCamera from '../../assets/images/tpl_corvid_camera_uniq.jpg';


/* Scroll a demo's own container to a [data-demo-section] block (sticky-nav anchors). */
function useDemoScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const scrollTo = (id: string) => {
    const c = ref.current;
    const el = c?.querySelector<HTMLElement>(`[data-demo-section="${id}"]`);
    const headerH = c?.querySelector('header')?.offsetHeight ?? 44;
    if (c && el) c.scrollTo({ top: Math.max(0, el.offsetTop - headerH - 8), behavior: 'smooth' });
  };
  return { ref, scrollTo };
}

/* ---------------- 12. 智慧城市与园区运营指挥大屏 ---------------- */
export function SmartDashboardDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const mobile = deviceMode === 'mobile';
  const { ref, scrollTo } = useDemoScroll();
  const [nav, setNav] = useState('overview');
  const [tick, setTick] = useState(0);
  const [live, setLive] = useState(true);
  const [metricId, setMetricId] = useState('people');
  const [hourIdx, setHourIdx] = useState(3);
  const [zoneFilter, setZoneFilter] = useState('全部');
  const [zoneId, setZoneId] = useState('rd');
  const [acked, setAcked] = useState<string[]>([]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setTick((n) => n + 1), 1800);
    return () => clearInterval(t);
  }, [live]);

  const bars = [48, 62, 55, 78, 66, 84].map((v, i) => 30 + ((v + tick * (i + 3)) % 60));
  const metrics = [
    { id: 'people', label: '在园人数', val: (12480 + (tick % 9) * 14).toLocaleString(), tone: 'text-sky-300', detail: '主入口与各楼栋闸机汇总（模拟）', threshold: '园区容量上限 18,000 人（示例）', trend: '较上一时段 +2.1%（模拟）' },
    { id: 'energy', label: '实时能耗', val: `${248 + (tick % 5)} MW`, tone: 'text-emerald-300', detail: '空调、照明与动力系统合计（模拟）', threshold: '峰值告警线 300 MW（示例）', trend: '较昨日同时段 -4.6%（模拟）' },
    { id: 'air', label: '空气指数', val: `${42 + (tick % 4)} 优`, tone: 'text-cyan-300', detail: '园区 6 个监测点均值（模拟）', threshold: '优：0–50，良：51–100（示例分级）', trend: '近 6 小时保持「优」（模拟）' },
    { id: 'devices', label: '设备在线', val: '99.4%', tone: 'text-amber-300', detail: '摄像头、门禁、传感器在线率（模拟）', threshold: '低于 98% 触发巡检工单（示例规则）', trend: '离线设备 12 台，已派单 9 台（模拟）' },
  ];
  const metric = metrics.find((m) => m.id === metricId) ?? metrics[0];
  const zones = [
    { id: 'rd', name: '研发楼 A 区', kind: '办公', people: '4,210 人', energy: '86 MW', status: '正常', note: '会议室占用率 72%，空调按使用率自动调节（示例）。' },
    { id: 'lab', name: '实验中心 B 区', kind: '实验', people: '1,860 人', energy: '74 MW', status: '关注', note: '恒温系统负荷偏高，已建议错峰开启大功率设备（示例）。' },
    { id: 'life', name: '生活配套 C 区', kind: '配套', people: '3,540 人', energy: '42 MW', status: '正常', note: '食堂午高峰预计 12:00，分流提示已推送（示例）。' },
    { id: 'park', name: '停车与门岗 D 区', kind: '交通', people: '车位余 386', energy: '18 MW', status: '正常', note: '东门入园排队约 3 分钟，建议车辆走北门（示例）。' },
  ];
  const visibleZones = zoneFilter === '全部' ? zones : zones.filter((z) => z.kind === zoneFilter);
  const zone = zones.find((z) => z.id === zoneId) ?? zones[0];
  const alerts = [
    { id: 'AL-示例-01', level: '关注', text: '实验中心 B 区恒温系统负荷达 88%（模拟）', time: '10:24' },
    { id: 'AL-示例-02', level: '提示', text: '东门入园车流上升，已开启潮汐车道提示（模拟）', time: '10:31' },
    { id: 'AL-示例-03', level: '提示', text: '12 台传感器离线，9 台已生成巡检工单（模拟）', time: '10:37' },
  ];
  const go = (id: string) => { setNav(id); scrollTo(id); };
  const navBtn = (id: string) =>
    `px-2 py-1 rounded-full text-[11px] font-semibold ${nav === id ? 'bg-sky-500 text-white' : 'bg-white/5 text-sky-100 hover:bg-white/10'}`;

  return (
    <div ref={ref} className="relative w-full h-full overflow-y-auto scroll-smooth bg-[#08111F] text-sky-50">
      <header className="sticky top-0 z-20 bg-[#08111F]/95 backdrop-blur border-b border-sky-500/20 px-3 py-2 flex flex-wrap items-center gap-1.5">
        <span className="font-bold text-xs sm:text-sm tracking-wide text-sky-200 mr-1">智慧园区运营指挥大屏</span>
        {[['overview', '总览'], ['trend', '趋势'], ['zones', '区域'], ['alerts', '告警']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => go(id)} className={navBtn(id)}>{label}</button>
        ))}
        <span className="ml-auto inline-flex items-center gap-1.5 text-[10px] text-emerald-300">
          <span className={`w-2 h-2 rounded-full bg-emerald-400 ${live ? 'animate-ping' : ''}`} />
          {live ? '动态数据模拟中' : '模拟已暂停'} · 示例数据
        </span>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <section data-demo-section="overview" className="rounded-2xl bg-[#0D1A2E] border border-sky-400/20 p-4">
          <p className="text-[10px] font-bold tracking-widest text-cyan-300">SMART CAMPUS · 示例指挥大屏</p>
          <h3 className="mt-1 text-base sm:text-lg font-bold text-sky-100">园区运行总览</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-sky-200/70">
            人流、能耗、环境与设备状态一屏汇总，点任意指标卡查看详情。本页全部为模拟数据，不连接任何真实园区系统。
          </p>
          <div className={`mt-3 grid gap-2.5 ${mobile ? 'grid-cols-2' : 'grid-cols-4'}`}>
            {metrics.map((k) => (
              <button key={k.id} type="button" onClick={() => setMetricId(k.id)}
                className={`rounded-xl border p-2.5 text-left flex flex-col justify-center transition-colors ${metricId === k.id ? 'bg-sky-500/20 border-sky-300/70' : 'bg-[#0F1E36] border-sky-400/20 hover:border-sky-300/50'}`}>
                <span className="text-[10px] text-sky-200/70">{k.label}（模拟）</span>
                <span className={`font-mono text-sm sm:text-base font-bold ${k.tone}`}>{k.val}</span>
                <span className="text-[9px] text-sky-300/60 mt-0.5">{metricId === k.id ? '▾ 详情见下方' : '点击查看详情'}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 rounded-xl bg-[#0F1E36] border border-sky-400/20 px-3 py-2.5 text-[11px] leading-relaxed text-sky-100/90">
            <p className="font-bold">{metric.label} · {metric.val}</p>
            <p className="text-sky-200/70">{metric.detail}；{metric.threshold}；{metric.trend}。</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => go('trend')} className="px-3 py-1.5 rounded-lg bg-sky-500 text-white text-xs font-bold hover:bg-sky-400">看时段趋势</button>
            <button type="button" onClick={() => setLive((v) => !v)} className="px-3 py-1.5 rounded-lg bg-white/10 text-sky-100 text-xs font-bold hover:bg-white/20">
              {live ? '暂停模拟刷新' : '继续模拟刷新'}
            </button>
          </div>
        </section>

        <section data-demo-section="trend" className="rounded-2xl bg-[#0D1A2E] border border-sky-400/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-sky-100">分时负荷趋势（模拟）</h4>
            <span className="text-[10px] text-sky-300/70">点击柱体查看该时段</span>
          </div>
          <div className="mt-3 rounded-xl bg-[#0A1626] border border-sky-400/10 p-3 flex items-end justify-between gap-2 h-32">
            {bars.map((h, i) => (
              <button key={i} type="button" onClick={() => setHourIdx(i)}
                className="flex-1 flex flex-col items-center gap-1 h-full justify-end group" aria-label={`${i * 4} 点负荷 ${h}%`}>
                <span className={`text-[9px] font-mono ${hourIdx === i ? 'text-cyan-200 font-bold' : 'text-sky-300/50'}`}>{h}%</span>
                <span
                  className={`w-full rounded-t transition-all duration-700 ${hourIdx === i ? 'bg-gradient-to-t from-amber-500 to-amber-300' : 'bg-gradient-to-t from-sky-600 to-cyan-300 group-hover:from-sky-500'}`}
                  style={{ height: `${h}%` }}
                />
                <span className={`text-[9px] ${hourIdx === i ? 'text-amber-200 font-bold' : 'text-sky-300/70'}`}>{i * 4}h</span>
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] rounded-lg bg-white/5 px-3 py-2 text-sky-100/90">
            {hourIdx * 4}:00 时段负荷 <b className="font-mono">{bars[hourIdx]}%</b>（模拟）
            {bars[hourIdx] >= 75 ? '，接近峰值，建议空调预冷与设备错峰（示例建议）。' : bars[hourIdx] >= 55 ? '，处于常规区间，按计划运行即可（示例）。' : '，负荷较低，可安排检修窗口（示例）。'}
          </p>
        </section>

        <section data-demo-section="zones" className="rounded-2xl bg-[#0D1A2E] border border-sky-400/20 p-4">
          <h4 className="text-sm font-bold text-sky-100">区域运行状态（示例）</h4>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['全部', '办公', '实验', '配套', '交通'].map((f) => (
              <button key={f} type="button" onClick={() => setZoneFilter(f)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${zoneFilter === f ? 'bg-sky-500 text-white border-sky-500' : 'bg-white/5 text-sky-100 border-sky-400/20 hover:border-sky-300/50'}`}>{f}</button>
            ))}
          </div>
          <div className={`mt-3 grid gap-2.5 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {visibleZones.map((z) => (
              <button key={z.id} type="button" onClick={() => setZoneId(z.id)}
                className={`rounded-xl border p-3 text-left transition-colors ${zoneId === z.id ? 'bg-sky-500/15 border-sky-300/70' : 'bg-[#0F1E36] border-sky-400/20 hover:border-sky-300/50'}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-sky-50">{z.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${z.status === '关注' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{z.status}</span>
                </span>
                <span className="block mt-1 text-[10px] text-sky-200/70">在园 {z.people} · 能耗 {z.energy}（模拟）</span>
              </button>
            ))}
            {visibleZones.length === 0 && <p className="text-xs text-sky-300/70 py-2">该类别下暂无示例区域。</p>}
          </div>
          <p className="mt-3 text-[11px] rounded-lg bg-white/5 px-3 py-2 text-sky-100/90"><b>{zone.name}</b>：{zone.note}</p>
        </section>

        <section data-demo-section="alerts" className="rounded-2xl bg-[#0D1A2E] border border-sky-400/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold text-sky-100">告警与处置（模拟）</h4>
            <span className="text-[10px] text-sky-300/70">已确认 {acked.length} / {alerts.length}</span>
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {alerts.map((a) => {
              const done = acked.includes(a.id);
              return (
                <div key={a.id} className={`rounded-xl border px-3 py-2.5 flex flex-wrap items-center gap-2 ${done ? 'border-emerald-400/30 bg-emerald-500/5' : 'border-sky-400/20 bg-[#0F1E36]'}`}>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${a.level === '关注' ? 'bg-amber-500/20 text-amber-300' : 'bg-sky-500/20 text-sky-300'}`}>{a.level}</span>
                  <span className={`flex-1 min-w-[160px] text-[11px] ${done ? 'text-sky-200/50 line-through' : 'text-sky-50'}`}>
                    {a.text} <span className="font-mono text-sky-300/60">{a.time}</span>
                  </span>
                  <button type="button"
                    onClick={() => { setAcked((p) => (done ? p.filter((x) => x !== a.id) : [...p, a.id])); setNotice(done ? `${a.id} 已恢复未确认（示例）` : `${a.id} 已确认处置（示例，未派发到真实系统）`); }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${done ? 'bg-white/10 text-sky-100 hover:bg-white/20' : 'bg-sky-500 text-white hover:bg-sky-400'}`}>
                    {done ? '撤销确认' : '确认处置'}
                  </button>
                </div>
              );
            })}
          </div>
          {notice && <p className="mt-2.5 text-[11px] rounded-lg bg-emerald-500/10 text-emerald-200 px-3 py-2">{notice}</p>}
        </section>

        <footer className="rounded-2xl bg-[#0A1626] border border-sky-400/20 text-sky-200/80 p-4 flex flex-wrap items-center gap-2">
          <p className="flex-1 min-w-[180px] text-[10px] leading-relaxed">
            智慧园区运营指挥大屏 · 示例演示：指标、区域与告警均为模拟数据。联系方式（示例）：ops@example.com
          </p>
          <button type="button" onClick={() => setNotice('示例演示：未提供真实联系方式，可通过模板说明联系作者。')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">联系运营（示例）</button>
          <button type="button" onClick={() => go('overview')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">回到顶部</button>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- 13. 本体平台 · 设备运行监控台 ---------------- */
export function OntologyMonitorDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const mobile = deviceMode === 'mobile';
  const { ref, scrollTo } = useDemoScroll();
  const [nav, setNav] = useState('overview');
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('全部');
  const [threshold, setThreshold] = useState(12);
  const [tasks, setTasks] = useState<{ id: string; node: string; status: string }[]>([]);
  const [openRule, setOpenRule] = useState(0);
  const [notice, setNotice] = useState('');

  const nodes = [
    { id: 'turbine', label: 'Turbine T-42', role: '核心机组', vib: 13.7, temp: '74.8°C', parent: 'Plant P-01（示例产线）', children: 'Bearing B1 · Motor M-09', advice: '振动超阈值，建议 48 小时内安排检修窗口（示例建议）。' },
    { id: 'bearing', label: 'Bearing B1', role: '前主轴轴承', vib: 15.2, temp: '78.1°C', parent: 'Turbine T-42', children: '温度传感器 TS-11 · 振动传感器 VS-07', advice: '振动与温度双高，优先排查润滑与对中（示例建议）。' },
    { id: 'motor', label: 'Motor M-09', role: '驱动电机', vib: 3.4, temp: '49.2°C', parent: 'Turbine T-42', children: '电流互感器 CT-03', advice: '运行平稳，各项指标均在健康基线范围内（示例）。' },
    { id: 'pump', label: 'Pump P-17', role: '循环泵', vib: 6.8, temp: '55.6°C', parent: 'Plant P-01（示例产线）', children: '压力传感器 PS-22', advice: '指标正常，关注下次计划保养节点（示例）。' },
    { id: 'gearbox', label: 'Gearbox G-05', role: '齿轮箱', vib: 11.4, temp: '68.3°C', parent: 'Turbine T-42', children: '油液传感器 OS-02', advice: '接近阈值，建议加密采样观察趋势（示例建议）。' },
  ];
  const statusOf = (vib: number) => (vib > threshold ? '警告' : '正常');
  const cur = nodes[active];
  const warnCount = nodes.filter((n) => statusOf(n.vib) === '警告').length;
  const visible = nodes.filter((n) =>
    (statusFilter === '全部' || statusOf(n.vib) === statusFilter) &&
    (!query.trim() || n.label.toLowerCase().includes(query.trim().toLowerCase()) || n.role.includes(query.trim())));
  const rules = [
    ['振动阈值规则', `振动速度超过当前阈值 ${threshold} mm/s² 时节点标记「警告」，并可一键生成检修任务（示例规则）。`],
    ['本体联动规则', '子节点警告会沿本体关系向上汇总到父机组，方便从产线一路定位到传感器（示例说明）。'],
    ['数据来源说明', '本页遥测为静态示例数据，不连接真实设备；接入真实产线时由传感器网关上报（示例）。'],
  ];
  const go = (id: string) => { setNav(id); scrollTo(id); };
  const navBtn = (id: string) =>
    `px-2 py-1 rounded-full text-[11px] font-semibold ${nav === id ? 'bg-emerald-500 text-slate-950' : 'bg-white/5 text-slate-200 hover:bg-white/10'}`;

  return (
    <div ref={ref} className="relative w-full h-full overflow-y-auto scroll-smooth bg-[#09101D] text-slate-100">
      <header className="sticky top-0 z-20 bg-[#09101D]/95 backdrop-blur border-b border-white/10 px-3 py-2 flex flex-wrap items-center gap-1.5">
        <span className="font-bold text-xs sm:text-sm text-emerald-300 mr-1">OntoSphere · 资产本体联动监控</span>
        {[['overview', '总览'], ['nodes', '节点'], ['telemetry', '遥测'], ['tasks', '检修'], ['rules', '规则']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => go(id)} className={navBtn(id)}>{label}</button>
        ))}
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-400/30">示例数据</span>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <section data-demo-section="overview" className="rounded-2xl bg-[#0F192B] border border-white/10 p-4">
          <p className="text-[10px] font-bold tracking-widest text-emerald-300">ONTOLOGY MONITOR · 示例监控台</p>
          <h3 className="mt-1 text-base sm:text-lg font-bold">设备本体运行总览</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
            按本体关系把产线、机组、部件与传感器串起来：点节点看遥测，调阈值看警告如何变化。以下设备与读数均为示例。
          </p>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[['本体节点（示例）', `${nodes.length} 个`], ['当前警告', `${warnCount} 个`], ['振动阈值', `${threshold} mm/s²`]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-950/60 border border-white/5 px-3 py-2">
                <p className="text-[10px] text-slate-400">{k}</p><p className="text-sm font-bold font-mono">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-0.5">振动告警阈值：</span>
            {[10, 12, 15].map((t) => (
              <button key={t} type="button" onClick={() => setThreshold(t)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold border ${threshold === t ? 'bg-amber-400 text-slate-950 border-amber-400' : 'bg-white/5 text-slate-200 border-white/10 hover:border-amber-400/50'}`}>
                {t} mm/s²
              </button>
            ))}
            <button type="button" onClick={() => go('nodes')} className="ml-auto px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400">查看节点</button>
          </div>
        </section>

        <section data-demo-section="nodes" className="rounded-2xl bg-[#0F192B] border border-white/10 p-4">
          <h4 className="text-sm font-bold">本体节点</h4>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索节点，如：Turbine / 轴承"
            className="mt-2.5 w-full rounded-lg bg-slate-950/60 border border-white/10 px-3 py-2 text-xs outline-none focus:border-emerald-400/60 placeholder:text-slate-500" />
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['全部', '警告', '正常'].map((f) => (
              <button key={f} type="button" onClick={() => setStatusFilter(f)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusFilter === f ? 'bg-emerald-500 text-slate-950 border-emerald-500' : 'bg-white/5 text-slate-200 border-white/10 hover:border-emerald-400/50'}`}>
                {f} {f === '全部' ? nodes.length : nodes.filter((n) => statusOf(n.vib) === f).length}
              </button>
            ))}
          </div>
          <div className={`mt-3 grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div className="flex flex-col gap-2">
              {visible.map((n) => {
                const i = nodes.indexOf(n);
                const st = statusOf(n.vib);
                return (
                  <button key={n.id} type="button" onClick={() => setActive(i)}
                    className={`rounded-lg px-3 py-2 border text-left flex items-center justify-between transition-all ${active === i ? 'border-amber-400/80 bg-amber-400/10' : 'border-white/10 bg-white/5 hover:border-emerald-400/40'}`}>
                    <span>
                      <span className="block text-xs font-bold">{n.label}</span>
                      <span className="block text-[10px] text-slate-400">{n.role} · 上级 {n.parent}</span>
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${st === '警告' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'}`}>{st}</span>
                  </button>
                );
              })}
              {visible.length === 0 && <p className="text-xs text-slate-400 py-2">没有匹配的示例节点，换个关键词或筛选试试。</p>}
            </div>
            <div className="rounded-xl bg-slate-950/60 border border-white/5 p-3 text-[11px] leading-relaxed text-slate-300">
              <p className="font-bold text-white">{cur.label} · 本体关系</p>
              <p className="mt-1">上级节点：{cur.parent}</p>
              <p>下级节点：{cur.children}</p>
              <p>角色：{cur.role}（示例资产）</p>
              <button type="button" onClick={() => go('telemetry')} className="mt-2.5 px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-[11px] font-bold hover:bg-emerald-400">查看该节点遥测</button>
            </div>
          </div>
        </section>

        <section data-demo-section="telemetry" className="rounded-2xl bg-[#0F192B] border border-white/10 p-4">
          <h4 className="text-sm font-bold">{cur.label} 实时指标（示例遥测）</h4>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            <div className="rounded-lg bg-slate-950/60 p-3">
              <span className="text-[10px] text-slate-400">振动速度</span>
              <p className={`font-mono text-sm font-bold ${statusOf(cur.vib) === '警告' ? 'text-amber-300' : 'text-emerald-300'}`}>{cur.vib.toFixed(1)} mm/s²</p>
              <div className="mt-2 h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className={`h-full rounded-full ${statusOf(cur.vib) === '警告' ? 'bg-amber-400' : 'bg-emerald-400'}`} style={{ width: `${Math.min(100, (cur.vib / 20) * 100)}%` }} />
              </div>
              <p className="mt-1 text-[9px] text-slate-500">阈值 {threshold} mm/s²</p>
            </div>
            <div className="rounded-lg bg-slate-950/60 p-3">
              <span className="text-[10px] text-slate-400">轴承温度</span>
              <p className="font-mono text-sm font-bold text-emerald-300">{cur.temp}</p>
              <p className="mt-2 text-[10px] text-slate-500">健康基线 &lt; 85°C（示例）</p>
            </div>
            <div className="rounded-lg bg-slate-950/60 p-3">
              <span className="text-[10px] text-slate-400">当前状态</span>
              <p className={`text-sm font-bold ${statusOf(cur.vib) === '警告' ? 'text-amber-300' : 'text-emerald-300'}`}>{statusOf(cur.vib)}</p>
              <p className="mt-2 text-[10px] text-slate-500">由振动阈值规则判定（示例）</p>
            </div>
          </div>
          <p className="mt-3 text-[11px] text-slate-300/90 bg-white/5 rounded-lg px-3 py-2">
            {statusOf(cur.vib) === '警告' ? `预警溯源：Vibration ${cur.vib.toFixed(1)} 超过 ${threshold} mm/s² 阈值。` : '运行平稳：各项指标均在健康基线范围内。'}
            {cur.advice}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {nodes.map((n, i) => (
              <button key={n.id} type="button" onClick={() => setActive(i)}
                className={`px-2 py-1 rounded text-[10px] font-mono ${active === i ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-white/10 text-slate-300 hover:bg-white/20'}`}>{n.label}</button>
            ))}
          </div>
        </section>

        <section data-demo-section="tasks" className="rounded-2xl bg-[#0F192B] border border-white/10 p-4">
          <h4 className="text-sm font-bold">检修任务（示例）</h4>
          <p className="mt-1 text-[11px] text-slate-400">为警告节点生成检修任务，状态可逐步推进；均为本页示例，不会派发到真实系统。</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {nodes.filter((n) => statusOf(n.vib) === '警告').map((n) => (
              <button key={n.id} type="button"
                onClick={() => {
                  if (tasks.some((t) => t.node === n.label && t.status !== '已完成')) { setNotice(`${n.label} 已有进行中的检修任务（示例）`); return; }
                  setTasks((p) => [...p, { id: `MT-示例-${String(p.length + 1).padStart(2, '0')}`, node: n.label, status: '待派单' }]);
                  setNotice(`已为 ${n.label} 生成检修任务（示例）`);
                }}
                className="px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-bold hover:bg-amber-500/30">
                为 {n.label} 生成任务
              </button>
            ))}
            {warnCount === 0 && <span className="text-[11px] text-slate-400">当前阈值下没有警告节点，把阈值调低试试。</span>}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {tasks.map((t) => (
              <div key={t.id} className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] text-slate-500">{t.id}</span>
                <span className="flex-1 min-w-[120px] text-xs font-semibold">{t.node} 检修</span>
                <button type="button"
                  onClick={() => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, status: x.status === '待派单' ? '处理中' : x.status === '处理中' ? '已完成' : '待派单' } : x)))}
                  className="px-2.5 py-1 rounded-full bg-white/10 text-slate-100 text-[11px] font-bold hover:bg-white/20">{t.status} →</button>
              </div>
            ))}
            {tasks.length === 0 && <p className="text-[11px] text-slate-400">还没有任务，点上方按钮生成一张试试。</p>}
          </div>
          {notice && <p className="mt-2.5 text-[11px] rounded-lg bg-emerald-500/10 text-emerald-200 px-3 py-2">{notice}</p>}
        </section>

        <section data-demo-section="rules" className="rounded-2xl bg-[#0F192B] border border-white/10 p-4">
          <h4 className="text-sm font-bold">规则与说明</h4>
          <div className="mt-2.5 flex flex-col gap-2">
            {rules.map(([q, a], i) => (
              <div key={q} className="rounded-xl border border-white/10 overflow-hidden">
                <button type="button" onClick={() => setOpenRule(openRule === i ? -1 : i)}
                  className="w-full text-left px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 hover:bg-white/5">
                  <span>{q}</span><span className="text-emerald-300">{openRule === i ? '−' : '+'}</span>
                </button>
                {openRule === i && <p className="px-3 pb-2.5 text-[11px] leading-relaxed text-slate-400">{a}</p>}
              </div>
            ))}
          </div>
        </section>

        <footer className="rounded-2xl bg-slate-950/70 border border-white/10 text-slate-400 p-4 flex flex-wrap items-center gap-2">
          <p className="flex-1 min-w-[180px] text-[10px] leading-relaxed">
            OntoSphere 示例监控台：设备、遥测与任务均为虚构示例。联系方式（示例）：support@example.com
          </p>
          <button type="button" onClick={() => setNotice('示例演示：未提供真实联系方式，可通过模板说明联系作者。')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">联系支持（示例）</button>
          <button type="button" onClick={() => go('overview')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">回到顶部</button>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- 14. 现场设备巡检与工单系统 ---------------- */
export function DeviceInspectDemo({ deviceMode, accent }: { deviceMode: 'desktop' | 'mobile'; accent: string }) {
  const mobile = deviceMode === 'mobile';
  const { ref, scrollTo } = useDemoScroll();
  const [nav, setNav] = useState('overview');
  const [filter, setFilter] = useState('全部');
  const [selectedId, setSelectedId] = useState('33113');
  const [notice, setNotice] = useState('');
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [orders, setOrders] = useState<{ id: string; taskId: string; name: string; status: string }[]>([]);
  const [tasks, setTasks] = useState([
    { id: '33112', name: '反应釜 R-101', area: '一号车间 · A区', due: '09:30', inspector: '巡检员 A（示例）', status: '已完成', point: '温度、压力与密封面' },
    { id: '33113', name: '离心泵 CP-04', area: '动力站 · B区', due: '10:15', inspector: '巡检员 B（示例）', status: '有预警', point: '振动、轴承温度与泄漏' },
    { id: '33114', name: '储罐 T-502', area: '罐区 · C区', due: '11:00', inspector: '巡检员 A（示例）', status: '待检', point: '液位、阀门与围堰' },
    { id: '33115', name: '空压机 AC-02', area: '动力站 · B区', due: '13:30', inspector: '巡检员 C（示例）', status: '待检', point: '排气温度与油位' },
    { id: '33116', name: '换热器 HX-07', area: '一号车间 · A区', due: '14:20', inspector: '巡检员 B（示例）', status: '有预警', point: '进出口温差与结垢' },
    { id: '33117', name: '配电柜 PD-11', area: '配电室 · D区', due: '15:10', inspector: '巡检员 C（示例）', status: '已完成', point: '柜温、指示灯与异响' },
  ]);
  const selected = tasks.find((t) => t.id === selectedId) ?? tasks[0];
  const done = tasks.filter((t) => t.status === '已完成').length;
  const warn = tasks.filter((t) => t.status === '有预警').length;
  const visible = filter === '全部' ? tasks : tasks.filter((t) => t.status === filter);
  const checklist = ['外观与铭牌核对', selected.point, '现场拍照并填写记录'];
  const go = (id: string) => { setNav(id); scrollTo(id); };
  const cycle = (id: string) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status: t.status === '已完成' ? '有预警' : t.status === '有预警' ? '待检' : '已完成' } : t)));
  const statusCls = (s: string) =>
    s === '已完成' ? 'bg-emerald-100 text-emerald-800' : s === '有预警' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700';

  return (
    <div ref={ref} className="relative w-full h-full overflow-y-auto scroll-smooth bg-[#F2F5FA] text-slate-900">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 px-3 py-2 flex flex-wrap items-center gap-1.5">
        <span className="font-bold text-xs sm:text-sm mr-1">现场巡检工作台</span>
        {[['overview', '概览'], ['tasks', '任务'], ['detail', '详情'], ['orders', '工单']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => go(id)}
            className={`px-2 py-1 rounded-full text-[11px] font-semibold ${nav === id ? 'text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            style={nav === id ? { backgroundColor: accent } : undefined}>{label}</button>
        ))}
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">示例数据</span>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <section data-demo-section="overview" className="rounded-2xl bg-white border border-slate-200 p-4">
          <p className="text-[10px] font-bold tracking-widest" style={{ color: accent }}>DEVICE INSPECTION · 示例工作台</p>
          <h3 className="mt-1 text-base sm:text-lg font-bold">今日巡检概览</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">按区域领取任务，扫码定位设备，逐项核对检查点；出现预警时一键生成复核工单。以下设备、人员与时间均为示例。</p>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-4'}`}>
            {[['今日任务', `${tasks.length} 项`], ['已完成', `${done} 项`], ['有预警', `${warn} 项`], ['完成率', `${Math.round((done / tasks.length) * 100)}%`]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2">
                <p className="text-[10px] text-slate-500">{k}</p><p className="text-sm font-bold">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full rounded-full transition-all" style={{ width: `${(done / tasks.length) * 100}%`, backgroundColor: accent }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => go('tasks')} className="px-3 py-1.5 rounded-lg text-white text-xs font-bold" style={{ backgroundColor: accent }}>开始巡检</button>
            <button type="button" onClick={() => { setFilter('有预警'); go('tasks'); }} className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">只看预警（{warn}）</button>
          </div>
        </section>

        <section data-demo-section="tasks" className="rounded-2xl bg-white border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold">巡检任务</h4>
            <span className="text-[10px] text-slate-500">点设备看详情 · 点状态切换结果</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['全部', '待检', '有预警', '已完成'].map((f) => (
              <button key={f} type="button" onClick={() => setFilter(f)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${filter === f ? 'text-white border-transparent' : 'bg-white text-slate-700 border-slate-200 hover:border-slate-400'}`}
                style={filter === f ? { backgroundColor: accent } : undefined}>
                {f} {f === '全部' ? tasks.length : tasks.filter((t) => t.status === f).length}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {visible.map((t) => (
              <div key={t.id} className={`rounded-xl border px-3 py-2.5 flex flex-wrap items-center gap-2 ${selectedId === t.id ? 'border-slate-400 bg-slate-50' : 'border-slate-200 bg-white'}`}>
                <button type="button" onClick={() => { setSelectedId(t.id); go('detail'); }} className="flex-1 min-w-[140px] text-left">
                  <span className="font-mono text-[10px] text-slate-400">#{t.id}</span>
                  <span className="block text-xs sm:text-sm font-semibold">{t.name}</span>
                  <span className="block text-[10px] text-slate-500">{t.area} · 截止 {t.due} · {t.inspector}</span>
                </button>
                <button type="button" onClick={() => { setSelectedId(t.id); setNotice(`已模拟扫码定位 #${t.id} ${t.name}（示例）`); }}
                  className="px-2 py-1 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold inline-flex items-center gap-0.5 hover:bg-slate-200">
                  <AppIcon name="qr_code_scanner" className="text-[12px]" />扫码
                </button>
                <button type="button" onClick={() => cycle(t.id)} className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${statusCls(t.status)}`}>{t.status}</button>
              </div>
            ))}
            {visible.length === 0 && <p className="text-xs text-slate-500 py-3 text-center">该状态下暂无示例任务，换个筛选试试。</p>}
          </div>
          {notice && <p className="mt-2 text-[11px] rounded-lg bg-emerald-50 text-emerald-800 px-2.5 py-1.5">{notice}</p>}
        </section>

        <section data-demo-section="detail" className="rounded-2xl bg-white border border-slate-200 p-4">
          <h4 className="text-sm font-bold">设备详情 · {selected.name}</h4>
          <div className={`mt-3 grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-[11px] leading-relaxed text-slate-600">
              <p>任务编号：<span className="font-mono">#{selected.id}</span>（示例）</p>
              <p>所在区域：{selected.area}</p>
              <p>计划截止：今日 {selected.due} · 负责人：{selected.inspector}</p>
              <p>当前状态：<span className={`px-1.5 py-0.5 rounded font-bold ${statusCls(selected.status)}`}>{selected.status}</span></p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
              <p className="text-[11px] font-bold text-slate-700">检查点清单（可勾选）</p>
              <div className="mt-1.5 flex flex-col gap-1.5">
                {checklist.map((c) => {
                  const key = `${selected.id}-${c}`;
                  return (
                    <button key={key} type="button" onClick={() => setChecks((p) => ({ ...p, [key]: !p[key] }))}
                      className="text-left text-[11px] px-2 py-1.5 rounded-lg bg-white border border-slate-200 flex items-center gap-1.5">
                      <span className={`w-3.5 h-3.5 rounded border flex items-center justify-center text-[9px] text-white ${checks[key] ? 'bg-emerald-500 border-emerald-500' : 'border-slate-300'}`}>{checks[key] ? '✓' : ''}</span>
                      <span className={checks[key] ? 'line-through text-slate-400' : ''}>{c}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => { setTasks((p) => p.map((t) => (t.id === selected.id ? { ...t, status: '已完成' } : t))); setNotice(`#${selected.id} 已标记完成（示例）`); }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700">标记完成</button>
            <button type="button" onClick={() => go('orders')} className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200">去生成复核工单</button>
          </div>
        </section>

        <section data-demo-section="orders" className="rounded-2xl bg-white border border-slate-200 p-4">
          <h4 className="text-sm font-bold">复核工单</h4>
          <p className="mt-1 text-[11px] text-slate-600">预警设备可生成复核工单，工单状态可逐步推进（均为示例，不会派发到真实系统）。</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {tasks.filter((t) => t.status === '有预警').map((t) => (
              <button key={t.id} type="button"
                onClick={() => {
                  if (orders.some((o) => o.taskId === t.id && o.status !== '已关闭')) { setNotice(`#${t.id} 已有进行中的复核工单（示例）`); return; }
                  setOrders((p) => [...p, { id: `WO-${33120 + p.length}`, taskId: t.id, name: t.name, status: '待派单' }]);
                  setNotice(`已为 ${t.name} 生成复核工单（示例）`);
                }}
                className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold hover:bg-amber-200">
                为 {t.name} 生成工单
              </button>
            ))}
            {warn === 0 && <span className="text-[11px] text-slate-500">当前没有预警设备，先在任务里把某项切到「有预警」。</span>}
          </div>
          <div className="mt-3 flex flex-col gap-2">
            {orders.map((o) => (
              <div key={o.id} className="rounded-xl border border-slate-200 px-3 py-2 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] text-slate-400">{o.id}</span>
                <span className="flex-1 min-w-[120px] text-xs font-semibold">{o.name} 复核</span>
                <button type="button"
                  onClick={() => setOrders((p) => p.map((x) => (x.id === o.id ? { ...x, status: x.status === '待派单' ? '处理中' : x.status === '处理中' ? '已关闭' : '待派单' } : x)))}
                  className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold hover:bg-slate-200">{o.status} →</button>
              </div>
            ))}
            {orders.length === 0 && <p className="text-[11px] text-slate-500">还没有工单，点上方按钮生成一张试试。</p>}
          </div>
        </section>

        <footer className="rounded-2xl bg-slate-900 text-slate-300 p-4 flex flex-wrap items-center gap-2">
          <p className="flex-1 min-w-[180px] text-[10px] leading-relaxed">现场巡检工作台 · 示例演示：设备、人员、工单均为虚构示例数据，操作只在本页生效。</p>
          <button type="button" onClick={() => go('overview')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">回到顶部</button>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- 15. 阳光儿科诊所预约主页 ---------------- */
export function PediatricClinicDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const mobile = deviceMode === 'mobile';
  const { ref, scrollTo } = useDemoScroll();
  const [nav, setNav] = useState('overview');
  const [service, setService] = useState('儿童保健');
  const [doc, setDoc] = useState(0);
  const [day, setDay] = useState('明天');
  const [slot, setSlot] = useState('');
  const [child, setChild] = useState('');
  const [booked, setBooked] = useState('');
  const [formError, setFormError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [notice, setNotice] = useState('');

  const services = [
    { name: '儿童保健', desc: '生长发育评估、喂养与睡眠指导（示例服务）', docs: [1, 0] },
    { name: '疫苗接种', desc: '按免疫程序预约接种时段（示例服务）', docs: [1, 2] },
    { name: '呼吸儿科', desc: '咳嗽、发热等常见问题门诊（示例服务）', docs: [0, 2] },
    { name: '皮肤过敏', desc: '湿疹、过敏相关门诊（示例服务）', docs: [2, 0] },
  ];
  const doctors = [
    { name: '陈医生（示例医生）', title: '呼吸儿科 · 示例职称', focus: '儿童呼吸、发热复诊（示例方向）', fee: '挂号费 ¥50（示例价格）' },
    { name: '林医生（示例医生）', title: '儿童保健 · 示例职称', focus: '生长发育、疫苗咨询（示例方向）', fee: '挂号费 ¥40（示例价格）' },
    { name: '周医生（示例医生）', title: '皮肤过敏 · 示例职称', focus: '湿疹、过敏随访（示例方向）', fee: '挂号费 ¥60（示例价格）' },
  ];
  const svc = services.find((s) => s.name === service) ?? services[0];
  const doctor = doctors[doc];
  /* 示例号源：按医生+日期确定性生成余号，0 = 已约满（示例） */
  const slotBase = ['09:00', '10:00', '11:30', '14:00', '15:00', '16:30'];
  const dayOffset = day === '今天' ? 0 : day === '明天' ? 2 : 4;
  const slots = slotBase.map((s, i) => ({ time: s, left: (doc * 3 + i * 2 + dayOffset) % 4 }));
  const faqs = [
    ['这是真实诊所吗？能真的预约吗？', '不能。本页是网站模板的示例演示：诊所、医生、号源与时段均为虚构，提交只在本页生成示例凭证，不会预约任何真实就诊。'],
    ['就诊前要带什么？（示例须知）', '示例说明：一般建议携带儿童预防接种证、既往检查报告与医保凭证；具体以真实就诊机构要求为准。'],
    ['孩子发热急症怎么办？', '本演示不提供医疗建议。出现呼吸困难、抽搐、意识不清等急症，请立即线下就医或拨打 120。'],
  ];
  const go = (id: string) => { setNav(id); scrollTo(id); };
  const pickService = (s: typeof svc) => { setService(s.name); setDoc(s.docs[0]); setSlot(''); setBooked(''); };
  const mask = (name: string) => { const n = name.trim(); return n ? `${n[0]}*` : ''; };
  const submit = () => {
    if (!child.trim()) { setFormError('请填写儿童姓名或昵称（演示可填任意称呼，展示时自动脱敏）'); return; }
    if (!slot) { setFormError('请选择就诊时段（示例号源）'); return; }
    setFormError('');
    setBooked(`${mask(child)} · ${service} · ${doctor.name} · ${day} ${slot}`);
  };
  const navBtn = (id: string) =>
    `px-2 py-1 rounded-full text-[11px] font-semibold ${nav === id ? 'bg-teal-600 text-white' : 'bg-teal-50 text-teal-900 hover:bg-teal-100'}`;

  return (
    <div ref={ref} className="relative w-full h-full overflow-y-auto scroll-smooth bg-[#F1F7F5] text-teal-950">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-teal-100 px-3 py-2 flex flex-wrap items-center gap-1.5">
        <span className="font-bold text-xs sm:text-sm mr-1">阳光儿童诊所（示例）</span>
        {[['overview', '概览'], ['services', '服务'], ['doctors', '医生'], ['booking', '预约'], ['faq', '须知']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => go(id)} className={navBtn(id)}>{label}</button>
        ))}
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 font-bold">示例演示 · 非真实医疗</span>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <div role="note" className="rounded-2xl border-2 border-amber-400 bg-amber-50 px-4 py-3 text-[11px] leading-relaxed text-amber-900">
          <p className="text-xs font-bold">⚠ 示例演示，非真实医疗机构</p>
          <p className="mt-0.5">
            本页为网站模板演示：诊所、<b>医生与号源均为虚构示例</b>，预约操作只在本页生效、<b>不能预约真实就诊</b>，内容不构成医疗建议。
            急症请线下就医或拨打 <b>120</b>。
          </p>
        </div>

        <section data-demo-section="overview" className="rounded-2xl bg-white border border-teal-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-bold tracking-widest text-teal-600">PEDIATRIC CLINIC · 示例主页</p>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-100">疫苗 &amp; 儿保（示例）</span>
          </div>
          <h3 className="mt-1 text-base sm:text-lg font-bold">阳光儿童诊所 · 便捷预约（示例）</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
            选服务、挑医生、约时段，三步走完预约流程演示。所有医生、号源与价格均为示例标注，请勿当作真实排班。
          </p>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[['示例医生', `${doctors.length} 位（虚构）`], ['示例服务', `${services.length} 类`], ['门诊时间（示例）', '09:00–17:00']].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-teal-50 border border-teal-100 px-3 py-2">
                <p className="text-[10px] text-slate-500">{k}</p><p className="text-sm font-bold">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => go('booking')} className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-bold hover:bg-teal-700">开始预约演示</button>
            <button type="button" onClick={() => go('faq')} className="px-3 py-1.5 rounded-lg bg-teal-50 text-teal-800 text-xs font-bold hover:bg-teal-100">先看就诊须知</button>
          </div>
        </section>

        <section data-demo-section="services" className="rounded-2xl bg-white border border-teal-100 p-4">
          <h4 className="text-sm font-bold">服务项目（示例）</h4>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {services.map((s) => (
              <button key={s.name} type="button" onClick={() => pickService(s)}
                className={`text-left rounded-xl border px-3 py-2.5 transition-colors ${service === s.name ? 'bg-teal-600 text-white border-teal-600' : 'bg-teal-50 text-teal-950 border-teal-100 hover:bg-teal-100'}`}>
                <span className="block text-xs font-bold">{s.name}</span>
                <span className={`block text-[10px] mt-0.5 ${service === s.name ? 'text-teal-100' : 'text-slate-500'}`}>{s.desc}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] rounded-lg bg-teal-50 px-3 py-2 text-slate-700">
            已选 <b>{svc.name}</b>，下方医生已按该服务推荐排序（示例），当前选中 {doctor.name}。
          </p>
        </section>

        <section data-demo-section="doctors" className="rounded-2xl bg-white border border-teal-100 p-4">
          <h4 className="text-sm font-bold">医生介绍（均为示例医生）</h4>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {doctors.map((d, i) => (
              <button key={d.name} type="button" onClick={() => { setDoc(i); setSlot(''); setBooked(''); }}
                className={`text-left rounded-xl border px-3 py-2.5 transition-colors ${doc === i ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-teal-950 border-teal-100 hover:bg-teal-50'}`}>
                <span className="block text-xs font-bold">{d.name}{svc.docs.includes(i) ? ' · 推荐' : ''}</span>
                <span className={`block text-[10px] mt-0.5 ${doc === i ? 'text-teal-100' : 'text-slate-500'}`}>{d.title}</span>
                <span className={`block text-[10px] ${doc === i ? 'text-teal-100' : 'text-slate-500'}`}>{d.focus}</span>
                <span className={`block text-[10px] font-semibold mt-1 ${doc === i ? 'text-white' : 'text-teal-700'}`}>{d.fee}</span>
              </button>
            ))}
          </div>
        </section>

        <section data-demo-section="booking" className="rounded-2xl bg-white border border-teal-100 p-4">
          <h4 className="text-sm font-bold">预约演示 · {service} / {doctor.name}</h4>
          <p className="mt-1 text-[10px] text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-2.5 py-1.5">
            以下号源为示例数据，提交不会产生真实预约，也不会通知任何医生。
          </p>
          <div className={`mt-3 grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-slate-700">儿童姓名或昵称（展示自动脱敏）
                <input value={child} onChange={(e) => setChild(e.target.value)} placeholder="如：小明 → 展示为 小*"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal outline-none focus:border-teal-400" />
              </label>
              <p className="text-[11px] font-bold text-slate-700">选择日期（示例排班）</p>
              <div className="flex flex-wrap gap-1.5">
                {['今天', '明天', '后天'].map((d) => (
                  <button key={d} type="button" onClick={() => { setDay(d); setSlot(''); setBooked(''); }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${day === d ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300'}`}>{d}</button>
                ))}
              </div>
              <p className="text-[11px] text-slate-500">当前选择：{service} · {doctor.name} · {day}{slot ? ` ${slot}` : '（未选时段）'}</p>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-bold text-slate-700">选择就诊时段（示例号源）</p>
              <div className="grid grid-cols-3 gap-1.5">
                {slots.map((s) => (
                  <button key={s.time} type="button" disabled={s.left === 0}
                    onClick={() => { setSlot(s.time); setBooked(''); }}
                    className={`py-1.5 rounded-lg text-[11px] font-mono border ${slot === s.time ? 'bg-teal-600 text-white border-teal-600' : s.left === 0 ? 'bg-slate-50 text-slate-300 border-slate-100 cursor-not-allowed line-through' : 'bg-white text-slate-700 border-slate-200 hover:border-teal-300'}`}>
                    {s.time}
                    <span className="block text-[9px] font-sans">{s.left === 0 ? '已约满（示例）' : `余 ${s.left} 号（示例）`}</span>
                  </button>
                ))}
              </div>
              <button type="button" onClick={submit} className="mt-auto py-2 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800">
                确认预约（示例演示）
              </button>
            </div>
          </div>
          {formError && <p className="mt-2 text-[11px] rounded-lg bg-rose-50 text-rose-700 px-3 py-2">{formError}</p>}
          {booked && (
            <div className="mt-2 rounded-lg bg-emerald-50 text-emerald-900 px-3 py-2 text-[11px] flex flex-wrap items-center gap-2">
              <span className="flex-1 min-w-[180px]">预约成功（示例凭证，未提交到任何医疗机构）：{booked}</span>
              <button type="button" onClick={() => { setBooked(''); setSlot(''); setNotice('示例预约已取消，号源已释放（演示）。'); }}
                className="px-2.5 py-1 rounded bg-white text-emerald-800 font-bold border border-emerald-200">取消预约</button>
            </div>
          )}
          {notice && <p className="mt-2 text-[11px] rounded-lg bg-teal-50 text-teal-800 px-3 py-2">{notice}</p>}
        </section>

        <section data-demo-section="faq" className="rounded-2xl bg-white border border-teal-100 p-4">
          <h4 className="text-sm font-bold">就诊须知</h4>
          <div className="mt-2.5 flex flex-col gap-2">
            {faqs.map(([q, a], i) => (
              <div key={q} className="rounded-xl border border-slate-200 overflow-hidden">
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="w-full text-left px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 hover:bg-teal-50">
                  <span>{q}</span><span className="text-teal-600">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <p className="px-3 pb-2.5 text-[11px] leading-relaxed text-slate-600">{a}</p>}
              </div>
            ))}
          </div>
        </section>

        <footer className="rounded-2xl bg-teal-950 text-teal-200 p-4 flex flex-wrap items-center gap-2">
          <p className="flex-1 min-w-[180px] text-[10px] leading-relaxed">
            阳光儿童诊所（示例演示）：非真实医疗机构，医生、号源、价格均为虚构，不构成医疗建议；急症请拨打 120。
            联系方式（示例）：clinic@example.com
          </p>
          <button type="button" onClick={() => setNotice('示例演示：未提供真实诊所联系方式，不能通过本页联系医生。')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">联系诊所（示例）</button>
          <button type="button" onClick={() => go('overview')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">回到顶部</button>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- 16. 互联网医院在线问诊门户 ---------------- */
export function InternetHospitalDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const mobile = deviceMode === 'mobile';
  const { ref, scrollTo } = useDemoScroll();
  const [nav, setNav] = useState('overview');
  const [deptName, setDeptName] = useState('儿科');
  const [query, setQuery] = useState('');
  const [day, setDay] = useState('明天');
  const [slot, setSlot] = useState('');
  const [visitType, setVisitType] = useState('线上复诊');
  const [patient, setPatient] = useState('');
  const [note, setNote] = useState('');
  const [booked, setBooked] = useState('');
  const [formError, setFormError] = useState('');
  const [rxFilter, setRxFilter] = useState('全部');
  const [rxId, setRxId] = useState('EP-示例-03');
  const [renewed, setRenewed] = useState<string[]>([]);
  const [openFaq, setOpenFaq] = useState(0);

  const depts = [
    { name: '儿科', doctor: '王医生（示例）', focus: '儿童呼吸、发热复诊', wait: '约 10 分钟', slots: ['09:00', '10:30', '14:00', '15:30'] },
    { name: '呼吸内科', doctor: '李医生（示例）', focus: '咳嗽、哮喘随访', wait: '约 15 分钟', slots: ['09:30', '11:00', '14:30', '16:00'] },
    { name: '皮肤科', doctor: '赵医生（示例）', focus: '湿疹、痤疮复诊', wait: '约 8 分钟', slots: ['09:00', '10:00', '13:30', '15:00'] },
    { name: '心血管科', doctor: '刘医生（示例）', focus: '高血压、冠心病随访', wait: '约 20 分钟', slots: ['08:30', '10:30', '14:00'] },
    { name: '中医科', doctor: '陈医生（示例）', focus: '调理咨询、复诊续方', wait: '约 12 分钟', slots: ['09:30', '11:30', '15:30'] },
    { name: '骨科', doctor: '周医生（示例）', focus: '关节疼痛、术后复查', wait: '约 18 分钟', slots: ['10:00', '11:30', '16:30'] },
  ];
  const dept = depts.find((d) => d.name === deptName) ?? depts[0];
  const visibleDepts = depts.filter((d) => !query.trim() || d.name.includes(query.trim()) || d.focus.includes(query.trim()));
  const prescriptions = [
    { id: 'EP-示例-03', patient: '张*（脱敏示例）', dept: '儿科', status: '药师审方通过', items: ['药品 A（示例）', '药品 B（示例）'], followUp: '7 天后复诊提醒（示例）' },
    { id: 'EP-示例-04', patient: '李*（脱敏示例）', dept: '呼吸内科', status: '药师审核中', items: ['药品 C（示例）'], followUp: '审核结果短信通知（示例）' },
    { id: 'EP-示例-05', patient: '王*（脱敏示例）', dept: '皮肤科', status: '药师审方通过', items: ['药品 D（示例）', '药品 E（示例）'], followUp: '14 天后复诊提醒（示例）' },
  ];
  const visibleRx = rxFilter === '全部' ? prescriptions : prescriptions.filter((p) => p.status === rxFilter);
  const rx = prescriptions.find((p) => p.id === rxId) ?? prescriptions[0];
  const faqs = [
    ['线上复诊适合哪些情况？', '示例说明：病情稳定、需要复诊续方或看检查结果时可考虑线上；急重症请线下就医或拨打 120。'],
    ['预约后怎么接诊？', '示例流程：到预约时段进入候诊室，医生发起视频接诊；本演示不会真正连线。'],
    ['处方审核要多久？', '示例说明：通常由药师审核后生效，审核状态可在「电子处方」区块查看。'],
  ];
  const go = (id: string) => { setNav(id); scrollTo(id); };
  const mask = (name: string) => { const n = name.trim(); return n ? `${n[0]}*` : ''; };
  const submit = () => {
    if (!patient.trim()) { setFormError('请填写患者姓名（演示可填任意称呼，展示时自动脱敏）'); return; }
    if (!slot) { setFormError('请选择就诊时段'); return; }
    setFormError('');
    setBooked(`${mask(patient)} · ${dept.name} · ${day} ${slot} · ${visitType}`);
  };

  return (
    <div ref={ref} className="relative w-full h-full overflow-y-auto scroll-smooth bg-[#F0F6FC] text-sky-950">
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-sky-100 px-3 py-2 flex flex-wrap items-center gap-1.5">
        <span className="font-bold text-xs sm:text-sm mr-1">互联网医院</span>
        {[['overview', '概览'], ['depts', '科室'], ['booking', '预约'], ['rx', '处方'], ['faq', '须知']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => go(id)}
            className={`px-2 py-1 rounded-full text-[11px] font-semibold ${nav === id ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-900 hover:bg-sky-100'}`}>{label}</button>
        ))}
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">示例数据</span>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <section data-demo-section="overview" className="rounded-2xl bg-white border border-sky-100 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-bold tracking-widest text-sky-600">INTERNET HOSPITAL · 示例门户</p>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">● 视频接诊中（示例）</span>
          </div>
          <h3 className="mt-1 text-base sm:text-lg font-bold">线上复诊门户</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600">选科室、约时段、看电子处方进度，一条流程走完。本页医生、患者、处方与时段均为示例，患者姓名已脱敏，不构成诊疗建议。</p>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[['今日接诊（示例）', '128 人次'], ['平均候诊（示例）', '约 12 分钟'], ['处方审核（示例）', '药师在线']].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-sky-50 border border-sky-100 px-3 py-2">
                <p className="text-[10px] text-slate-500">{k}</p><p className="text-sm font-bold">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => go('booking')} className="px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-bold hover:bg-sky-700">预约复诊</button>
            <button type="button" onClick={() => go('rx')} className="px-3 py-1.5 rounded-lg bg-sky-50 text-sky-800 text-xs font-bold hover:bg-sky-100">查看电子处方</button>
          </div>
        </section>

        <section data-demo-section="depts" className="rounded-2xl bg-white border border-sky-100 p-4">
          <h4 className="text-sm font-bold">科室快捷分诊</h4>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索科室或方向，如：咳嗽 / 皮肤"
            className="mt-2.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-sky-400" />
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {visibleDepts.map((d) => (
              <button key={d.name} type="button" onClick={() => { setDeptName(d.name); setSlot(''); setBooked(''); }}
                className={`text-left rounded-xl border px-3 py-2.5 transition-colors ${deptName === d.name ? 'bg-sky-600 text-white border-sky-600' : 'bg-sky-50 text-sky-950 border-sky-100 hover:bg-sky-100'}`}>
                <span className="block text-xs font-bold">{d.name}</span>
                <span className={`block text-[10px] mt-0.5 ${deptName === d.name ? 'text-sky-100' : 'text-slate-500'}`}>{d.focus}</span>
                <span className={`block text-[10px] ${deptName === d.name ? 'text-sky-100' : 'text-slate-500'}`}>候诊 {d.wait}（示例）</span>
              </button>
            ))}
            {visibleDepts.length === 0 && <p className="text-xs text-slate-500 py-2">没有匹配的示例科室，换个关键词试试。</p>}
          </div>
          <p className="mt-3 text-[11px] rounded-lg bg-sky-50 px-3 py-2 text-slate-700">
            已选 <b>{dept.name}</b> · 接诊 {dept.doctor} · {dept.focus} · 可约时段 {dept.slots.join(' / ')}（示例）
          </p>
        </section>

        <section data-demo-section="booking" className="rounded-2xl bg-white border border-sky-100 p-4">
          <h4 className="text-sm font-bold">预约{dept.name} · {dept.doctor}</h4>
          <div className={`mt-3 grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div className="flex flex-col gap-2">
              <label className="text-[11px] font-bold text-slate-700">患者姓名（展示自动脱敏）
                <input value={patient} onChange={(e) => setPatient(e.target.value)} placeholder="如：张小明 → 展示为 张*"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal outline-none focus:border-sky-400" />
              </label>
              <label className="text-[11px] font-bold text-slate-700">就诊类型
                <select value={visitType} onChange={(e) => setVisitType(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal bg-white outline-none focus:border-sky-400">
                  <option>线上复诊</option><option>健康咨询</option><option>续方申请</option>
                </select>
              </label>
              <label className="text-[11px] font-bold text-slate-700">症状 / 诉求简述（选填，示例）
                <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder="简单描述即可，请勿填写真实敏感信息"
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-normal outline-none focus:border-sky-400 resize-none" />
              </label>
            </div>
            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-bold text-slate-700">选择日期（示例）</p>
              <div className="flex flex-wrap gap-1.5">
                {['今天', '明天', '后天'].map((d) => (
                  <button key={d} type="button" onClick={() => setDay(d)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${day === d ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'}`}>{d}</button>
                ))}
              </div>
              <p className="text-[11px] font-bold text-slate-700">选择时段（{dept.name}示例排班）</p>
              <div className="flex flex-wrap gap-1.5">
                {dept.slots.map((s) => (
                  <button key={s} type="button" onClick={() => setSlot(s)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono border ${slot === s ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'}`}>{s}</button>
                ))}
              </div>
              <button type="button" onClick={submit} className="mt-auto py-2 rounded-lg bg-sky-700 text-white text-xs font-bold hover:bg-sky-800">确认预约（示例）</button>
            </div>
          </div>
          {formError && <p className="mt-2 text-[11px] rounded-lg bg-rose-50 text-rose-700 px-3 py-2">{formError}</p>}
          {booked && (
            <div className="mt-2 rounded-lg bg-emerald-50 text-emerald-900 px-3 py-2 text-[11px] flex flex-wrap items-center gap-2">
              <span className="flex-1 min-w-[180px]">预约成功（示例，未提交到任何医院）：{booked}{note.trim() ? ` · 诉求已记录（${note.trim().length} 字）` : ''}</span>
              <button type="button" onClick={() => { setBooked(''); setSlot(''); }} className="px-2.5 py-1 rounded bg-white text-emerald-800 font-bold border border-emerald-200">取消预约</button>
            </div>
          )}
        </section>

        <section data-demo-section="rx" className="rounded-2xl bg-white border border-sky-100 p-4">
          <h4 className="text-sm font-bold">电子处方动态（示例）</h4>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['全部', '药师审方通过', '药师审核中'].map((f) => (
              <button key={f} type="button" onClick={() => setRxFilter(f)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${rxFilter === f ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'}`}>{f}</button>
            ))}
          </div>
          <div className={`mt-3 grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            <div className="flex flex-col gap-2">
              {visibleRx.map((p) => (
                <button key={p.id} type="button" onClick={() => setRxId(p.id)}
                  className={`text-left rounded-xl border px-3 py-2.5 ${rxId === p.id ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white hover:border-sky-300'}`}>
                  <span className="block text-xs font-bold">{p.id} · {p.dept}</span>
                  <span className="block text-[10px] text-slate-500 mt-0.5">患者 {p.patient} · {p.status}</span>
                </button>
              ))}
              {visibleRx.length === 0 && <p className="text-xs text-slate-500">该状态下暂无示例处方。</p>}
            </div>
            <div className="rounded-xl bg-sky-50 border border-sky-100 p-3 text-[11px] leading-relaxed text-slate-700">
              <p className="font-bold text-sky-950">{rx.id} 详情</p>
              <p>患者：{rx.patient} · 科室：{rx.dept}</p>
              <p>药品：{rx.items.join('、')}（示例药品，无用法用量）</p>
              <p>状态：{rx.status} · {rx.followUp}</p>
              <div className="mt-2 flex items-center gap-1 text-[10px]">
                {['医生开方', '药师审核', '处方生效'].map((step, i) => (
                  <span key={step} className="flex items-center gap-1">
                    <span className={`px-1.5 py-0.5 rounded font-semibold ${rx.status === '药师审方通过' || i < 2 ? 'bg-sky-600 text-white' : 'bg-white text-slate-400 border border-slate-200'}`}>{step}</span>
                    {i < 2 && <span className="text-slate-300">→</span>}
                  </span>
                ))}
              </div>
              <button type="button" disabled={renewed.includes(rx.id)}
                onClick={() => setRenewed((p) => [...p, rx.id])}
                className="mt-3 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-[11px] font-bold hover:bg-sky-700 disabled:bg-slate-300 disabled:cursor-not-allowed">
                {renewed.includes(rx.id) ? '已提交续方申请（示例）' : '申请续方（示例）'}
              </button>
            </div>
          </div>
        </section>

        <section data-demo-section="faq" className="rounded-2xl bg-white border border-sky-100 p-4">
          <h4 className="text-sm font-bold">就诊须知</h4>
          <div className="mt-2.5 flex flex-col gap-2">
            {faqs.map(([q, a], i) => (
              <div key={q} className="rounded-xl border border-slate-200 overflow-hidden">
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  className="w-full text-left px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 hover:bg-sky-50">
                  <span>{q}</span><span className="text-sky-600">{openFaq === i ? '−' : '+'}</span>
                </button>
                {openFaq === i && <p className="px-3 pb-2.5 text-[11px] leading-relaxed text-slate-600">{a}</p>}
              </div>
            ))}
          </div>
        </section>

        <footer className="rounded-2xl bg-sky-950 text-sky-200 p-4 flex flex-wrap items-center gap-2">
          <p className="flex-1 min-w-[180px] text-[10px] leading-relaxed">互联网医院示例门户：医生、患者（已脱敏）、处方与时段均为虚构示例，不构成诊疗建议；急重症请线下就医或拨打 120。</p>
          <button type="button" onClick={() => go('overview')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">回到顶部</button>
        </footer>
      </div>
    </div>
  );
}

/* ---------------- NEW: Corvid M1 相机快门闪光灯交互演示 ---------------- */
export function CorvidCameraDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const mobile = deviceMode === 'mobile';
  const { ref, scrollTo } = useDemoScroll();
  const [nav, setNav] = useState('overview');
  const [flashCount, setFlashCount] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [autoStrobe, setAutoStrobe] = useState(true);
  const [iso, setIso] = useState('ISO 400');
  const [modeId, setModeId] = useState('m');
  const [shots, setShots] = useState<{ id: number; iso: string; mode: string; exposure: string }[]>([]);
  const [shotId, setShotId] = useState(0);
  const [openSpec, setOpenSpec] = useState(0);
  const [email, setEmail] = useState('');
  const [reserved, setReserved] = useState('');
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  const modes = [
    { id: 'm', label: 'M 手动', exposure: '1/250s · f/1.4', desc: '快门与光圈全手动，闪光同步 1/250s（示例参数）。' },
    { id: 'a', label: 'A 光圈优先', exposure: '1/125s · f/2.8', desc: '固定光圈，相机自动匹配快门，适合人像（示例参数）。' },
    { id: 'night', label: '夜景闪光', exposure: '1/60s · f/1.8', desc: '慢速同步保留背景氛围光，主体由闪光打亮（示例参数）。' },
    { id: 'burst', label: '连拍', exposure: '1/500s · f/2.0', desc: '高速连拍配合频闪，定格动态瞬间（示例参数）。' },
  ];
  const mode = modes.find((m) => m.id === modeId) ?? modes[0];
  const shot = shots.find((s) => s.id === shotId);
  const specs = [
    ['传感器与画质', '示例规格：全画幅传感器、f/1.4 大光圈镜头，参数为模板演示文案，非真实产品规格。'],
    ['闪光系统', '示例规格：内置频闪支持自动/手动切换，同步速度随拍摄模式变化，见上方取景器 HUD。'],
    ['续航与存储', '示例规格：单块电池约 600 张（演示数字），支持双卡槽备份；实际以真实产品为准。'],
  ];

  const triggerShutter = () => {
    const id = flashCount + 1;
    setFlashKey((k) => k + 1);
    setFlashCount(id);
    setShots((p) => [{ id, iso, mode: mode.label, exposure: mode.exposure }, ...p].slice(0, 12));
    setShotId(id);
  };

  useEffect(() => {
    if (!autoStrobe) return;
    const id = window.setInterval(() => {
      setFlashKey((k) => k + 1);
    }, 3400);
    return () => window.clearInterval(id);
  }, [autoStrobe]);

  const go = (id: string) => { setNav(id); scrollTo(id); };
  const navBtn = (id: string) =>
    `px-2 py-1 rounded-full text-[11px] font-semibold ${nav === id ? 'bg-amber-400 text-slate-950' : 'bg-white/5 text-white/80 hover:bg-white/10'}`;
  const reserve = () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setFormError('请填写有效的邮箱（演示可填任意邮箱格式）'); return; }
    setFormError('');
    const [name, domain] = email.trim().split('@');
    setReserved(`${name.slice(0, 2)}***@${domain}`);
  };

  return (
    <div ref={ref} className="relative w-full h-full overflow-y-auto scroll-smooth bg-[#090B0E] text-white">
      <header className="sticky top-0 z-20 bg-[#090B0E]/95 backdrop-blur border-b border-white/10 px-3 py-2 flex flex-wrap items-center gap-1.5">
        <span className="font-bold text-xs sm:text-sm mr-1">Corvid M1（示例产品）</span>
        {[['overview', '概览'], ['shoot', '试拍'], ['modes', '模式'], ['gallery', '样片'], ['specs', '规格']].map(([id, label]) => (
          <button key={id} type="button" onClick={() => go(id)} className={navBtn(id)}>{label}</button>
        ))}
        <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30">示例演示</span>
      </header>

      <div className="p-4 flex flex-col gap-4">
        <section data-demo-section="overview" className="rounded-2xl bg-white/5 border border-white/10 p-4">
          <p className="text-[10px] font-bold tracking-widest text-amber-300">CORVID M1 · 示例产品页</p>
          <h3 className="mt-1 text-base sm:text-lg font-bold">一按快门，闪光定格</h3>
          <p className="mt-1 text-[11px] leading-relaxed text-white/60">
            在下方取景器里直接试拍：切换 ISO 与拍摄模式，HUD 实时变化，每次快门都会记入样片册。
            产品名、参数与价格均为模板示例，非真实在售商品。
          </p>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-3'}`}>
            {[['示例售价', '¥8,999（示例）'], ['已试拍', `${flashCount} 张`], ['当前模式', mode.label]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-black/50 border border-white/10 px-3 py-2">
                <p className="text-[10px] text-white/50">{k}</p><p className="text-sm font-bold">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => go('shoot')} className="px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">去试拍</button>
            <button type="button" onClick={() => go('specs')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold hover:bg-white/20">看规格与预订</button>
          </div>
        </section>

        <section data-demo-section="shoot" className="rounded-2xl bg-white/5 border border-white/10 p-3 flex flex-col gap-3">
          <div className="relative h-64 sm:h-72 rounded-xl overflow-hidden border border-white/15 bg-black">
            <img src={imgCorvidCamera} alt="Corvid M1 示例产品图" className="w-full h-full object-cover" />

            {/* Viewfinder AF brackets */}
            <div key={`af-${flashKey}`} aria-hidden="true"
              className="pointer-events-none absolute left-[52%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 anim-camera-af">
              <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-amber-400" />
              <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-amber-400" />
              <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-amber-400" />
              <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-amber-400" />
              <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-400" />
            </div>

            {/* Lens radial flash bloom */}
            {flashKey > 0 && (
              <div key={`bloom-${flashKey}`} aria-hidden="true"
                className="pointer-events-none absolute left-[52%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98)_0%,rgba(255,215,150,0.6)_34%,transparent_72%)] anim-camera-flash-instant" />
            )}

            {/* Instant full-screen strobe flash */}
            {flashKey > 0 && (
              <div key={`flash-${flashKey}`} aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-white mix-blend-screen anim-camera-flash-instant" />
            )}

            {/* HUD overlay */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 text-[10px] font-mono text-white/90">
              <span className="px-2 py-0.5 rounded bg-black/60 border border-white/15 backdrop-blur-sm">
                {mode.label} · {mode.exposure} · {iso}
              </span>
              <span className="px-2 py-0.5 rounded bg-black/60 border border-amber-400/50 text-amber-300 backdrop-blur-sm">
                已拍摄 {flashCount} 张
              </span>
            </div>
          </div>

          <div className={`flex ${mobile ? 'flex-col' : 'flex-row items-center'} justify-between gap-2`}>
            <div className="flex flex-wrap items-center gap-1.5">
              {['ISO 100', 'ISO 400', 'ISO 1600'].map((val) => (
                <button key={val} type="button" onClick={() => setIso(val)}
                  className={`px-2 py-1 rounded text-[10px] font-mono transition-colors ${iso === val ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-white/10 text-white/75 hover:bg-white/20'}`}>
                  {val}
                </button>
              ))}
              <button type="button" onClick={() => setAutoStrobe((v) => !v)}
                className="px-2 py-1 rounded border border-white/20 text-[10px] text-white/80 hover:bg-white/10">
                自动闪光：{autoStrobe ? '开' : '关'}
              </button>
            </div>
            <button type="button" onClick={triggerShutter}
              className="px-4 py-1.5 rounded-full bg-white text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-amber-300 transition-colors">
              <AppIcon name="photo_camera" className="text-[15px]" />
              <span>咔嚓拍摄（闪光）</span>
            </button>
          </div>
          <p className="text-[10px] text-white/40">提示：取景器会周期性闪光演示，可点「自动闪光」关闭；对闪光敏感请先关闭。</p>
        </section>

        <section data-demo-section="modes" className="rounded-2xl bg-white/5 border border-white/10 p-4">
          <h4 className="text-sm font-bold">拍摄模式（示例参数）</h4>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {modes.map((m) => (
              <button key={m.id} type="button" onClick={() => setModeId(m.id)}
                className={`text-left rounded-xl border px-3 py-2.5 transition-colors ${modeId === m.id ? 'bg-amber-400 text-slate-950 border-amber-400' : 'bg-black/40 text-white border-white/10 hover:border-amber-400/50'}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{m.label}</span>
                  <span className={`text-[10px] font-mono ${modeId === m.id ? 'text-slate-800' : 'text-amber-300'}`}>{m.exposure}</span>
                </span>
                <span className={`block text-[10px] mt-0.5 ${modeId === m.id ? 'text-slate-800' : 'text-white/55'}`}>{m.desc}</span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] rounded-lg bg-black/40 px-3 py-2 text-white/80">
            当前 <b>{mode.label}</b> · {mode.exposure} · {iso}，回到试拍区按快门即可按此参数记录样片。
          </p>
          <button type="button" onClick={() => go('shoot')} className="mt-2.5 px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold hover:bg-white/20">回取景器试拍</button>
        </section>

        <section data-demo-section="gallery" className="rounded-2xl bg-white/5 border border-white/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-bold">试拍样片册（本页记录）</h4>
            {shots.length > 0 && (
              <button type="button" onClick={() => { setShots([]); setShotId(0); setNotice('样片册已清空（演示），试拍计数保留。'); }}
                className="px-2.5 py-1 rounded-full bg-white/10 text-white/80 text-[11px] font-bold hover:bg-white/20">清空样片</button>
            )}
          </div>
          {shots.length === 0 ? (
            <div className="mt-3 text-[11px] text-white/55">
              <p>还没有样片，去取景器按一次快门，这里会记录每张的模式与参数。</p>
              <button type="button" onClick={() => go('shoot')} className="mt-2 px-3 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">去拍第一张</button>
            </div>
          ) : (
            <div className={`mt-3 grid gap-3 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
              <div className="flex flex-col gap-2">
                {shots.map((s) => (
                  <button key={s.id} type="button" onClick={() => setShotId(s.id)}
                    className={`text-left rounded-xl border px-3 py-2 transition-colors ${shotId === s.id ? 'border-amber-400/80 bg-amber-400/10' : 'border-white/10 bg-black/40 hover:border-amber-400/40'}`}>
                    <span className="block text-xs font-bold">样片 #{s.id} · {s.mode}</span>
                    <span className="block text-[10px] font-mono text-white/55">{s.exposure} · {s.iso}</span>
                  </button>
                ))}
              </div>
              <div className="rounded-xl overflow-hidden border border-white/10 bg-black">
                <img src={imgCorvidCamera} alt="试拍样片预览（示例图）" className="w-full h-32 object-cover" />
                <div className="p-3 text-[11px] text-white/75">
                  {shot ? (
                    <>
                      <p className="font-bold text-white">样片 #{shot.id} 详情</p>
                      <p className="font-mono text-[10px] mt-0.5">{shot.mode} · {shot.exposure} · {shot.iso}</p>
                      <button type="button"
                        onClick={() => { setShots((p) => p.filter((x) => x.id !== shot.id)); setShotId(0); setNotice(`样片 #${shot.id} 已删除（演示）。`); }}
                        className="mt-2 px-2.5 py-1 rounded bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">删除这张</button>
                    </>
                  ) : (
                    <p>点左侧任意样片查看参数详情。</p>
                  )}
                </div>
              </div>
            </div>
          )}
          {notice && <p className="mt-2.5 text-[11px] rounded-lg bg-emerald-500/10 text-emerald-200 px-3 py-2">{notice}</p>}
        </section>

        <section data-demo-section="specs" className="rounded-2xl bg-white/5 border border-white/10 p-4">
          <h4 className="text-sm font-bold">规格与预订意向（示例）</h4>
          <div className="mt-2.5 flex flex-col gap-2">
            {specs.map(([q, a], i) => (
              <div key={q} className="rounded-xl border border-white/10 overflow-hidden">
                <button type="button" onClick={() => setOpenSpec(openSpec === i ? -1 : i)}
                  className="w-full text-left px-3 py-2 text-xs font-bold flex items-center justify-between gap-2 hover:bg-white/5">
                  <span>{q}</span><span className="text-amber-300">{openSpec === i ? '−' : '+'}</span>
                </button>
                {openSpec === i && <p className="px-3 pb-2.5 text-[11px] leading-relaxed text-white/60">{a}</p>}
              </div>
            ))}
          </div>
          <div className={`mt-3 grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-[1fr_auto]'}`}>
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="邮箱，如：you@example.com（演示）"
              className="rounded-lg bg-black/50 border border-white/10 px-3 py-2 text-xs outline-none focus:border-amber-400/60 placeholder:text-white/35" />
            <button type="button" onClick={reserve} className="px-4 py-2 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300">
              登记预订意向（示例）
            </button>
          </div>
          {formError && <p className="mt-2 text-[11px] rounded-lg bg-rose-500/10 text-rose-200 px-3 py-2">{formError}</p>}
          {reserved && (
            <p className="mt-2 text-[11px] rounded-lg bg-emerald-500/10 text-emerald-200 px-3 py-2">
              已登记（示例，未发送任何邮件）：{reserved} · Corvid M1 示例售价 ¥8,999
              <button type="button" onClick={() => { setReserved(''); setEmail(''); }} className="ml-2 px-2 py-0.5 rounded bg-white/10 text-white font-bold">撤销</button>
            </p>
          )}
        </section>

        <footer className="rounded-2xl bg-black/60 border border-white/10 text-white/60 p-4 flex flex-wrap items-center gap-2">
          <p className="flex-1 min-w-[180px] text-[10px] leading-relaxed">
            Corvid M1 示例产品页：产品、参数、价格与样片均为模板演示。联系方式（示例）：hello@example.com
          </p>
          <button type="button" onClick={() => setNotice('示例演示：未提供真实商家联系方式，可通过模板说明联系作者。')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">联系商家（示例）</button>
          <button type="button" onClick={() => go('overview')} className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-[11px] font-bold hover:bg-white/20">回到顶部</button>
        </footer>
      </div>
    </div>
  );
}
