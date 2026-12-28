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
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1800);
    return () => clearInterval(t);
  }, []);

  const bars = [48, 62, 55, 78, 66, 84].map((v, i) => 30 + ((v + tick * (i + 3)) % 60));

  return (
    <div className="w-full h-full bg-[#08111F] text-sky-50 p-4 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-between border-b border-sky-500/20 pb-2">
        <span className="font-bold text-xs sm:text-sm tracking-wide text-sky-200">
          智慧园区运营指挥大屏
        </span>
        <span className="inline-flex items-center gap-1.5 text-[10px] text-emerald-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          动态数据模拟
        </span>
      </div>

      <div className={`grid gap-2.5 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-2' : 'grid-cols-4'}`}>
        {[
          { label: '在园人数', val: (12480 + (tick % 9) * 14).toLocaleString(), tone: 'text-sky-300' },
          { label: '实时能耗', val: `${248 + (tick % 5)} MW`, tone: 'text-emerald-300' },
          { label: '空气指数', val: `${42 + (tick % 4)} 优`, tone: 'text-cyan-300' },
          { label: '设备在线', val: '99.4%', tone: 'text-amber-300' },
        ].map((k) => (
          <div key={k.label} className="rounded-xl bg-[#0F1E36] border border-sky-400/20 p-2.5 flex flex-col justify-center">
            <span className="text-[10px] text-sky-200/70">{k.label}</span>
            <span className={`font-mono text-sm sm:text-base font-bold ${k.tone}`}>{k.val}</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[#0D1A2E] border border-sky-400/20 p-3 flex items-end justify-between gap-2 h-28">
        {bars.map((h, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
            <div
              className="w-full rounded-t bg-gradient-to-t from-sky-600 to-cyan-300 transition-all duration-700"
              style={{ height: `${h}%` }}
            />
            <span className="text-[9px] text-sky-300/70">{i * 4}h</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 13. 本体平台 · 设备运行监控台 ---------------- */
export function OntologyMonitorDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const nodes = [
    { id: 'turbine', label: 'Turbine T-42', role: '核心机组', vib: '13.7 mm/s²', temp: '74.8°C', status: '警告' },
    { id: 'bearing', label: 'Bearing B1', role: '前主轴轴承', vib: '15.2 mm/s²', temp: '78.1°C', status: '警告' },
    { id: 'motor', label: 'Motor M-09', role: '驱动电机', vib: '3.4 mm/s²', temp: '49.2°C', status: '正常' },
  ];
  const [active, setActive] = useState(0);
  const cur = nodes[active];

  return (
    <div className="w-full h-full bg-[#09101D] text-slate-100 p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <span className="font-bold text-xs sm:text-sm text-emerald-300">OntoSphere · 资产本体联动监控</span>
        <span className="text-[10px] text-slate-400">点击节点切换遥测</span>
      </div>

      <div className={`grid gap-3 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-6'} rounded-xl bg-[#0F192B] border border-white/10 p-3 flex flex-col justify-center gap-2`}>
          {nodes.map((n, i) => (
            <button
              key={n.id}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-lg px-3 py-2 border text-left flex items-center justify-between transition-all ${
                active === i
                  ? 'border-amber-400/80 bg-amber-400/10'
                  : 'border-white/10 bg-white/5 hover:border-emerald-400/40'
              }`}
            >
              <div>
                <p className="text-xs font-bold">{n.label}</p>
                <p className="text-[10px] text-slate-400">{n.role}</p>
              </div>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                  n.status === '警告' ? 'bg-amber-500/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                }`}
              >
                {n.status}
              </span>
            </button>
          ))}
        </div>

        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-6'} rounded-xl bg-[#0F192B] border border-white/10 p-3 flex flex-col justify-between gap-2`}>
          <p className="text-xs font-bold text-white">{cur.label} 实时指标</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-slate-950/60 p-2">
              <span className="text-[10px] text-slate-400">振动速度</span>
              <p className="font-mono text-xs font-bold text-amber-300">{cur.vib}</p>
            </div>
            <div className="rounded-lg bg-slate-950/60 p-2">
              <span className="text-[10px] text-slate-400">轴承温度</span>
              <p className="font-mono text-xs font-bold text-emerald-300">{cur.temp}</p>
            </div>
          </div>
          <p className="text-[10px] text-slate-300/80 bg-white/5 rounded-lg p-2">
            {cur.status === '警告'
              ? '预警溯源：Vibration 超过 12 mm/s² 阈值，建议安排检修。'
              : '运行平稳：各项指标均在健康基线范围内。'}
          </p>
        </div>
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
  const doctors = ['陈晓梅 · 呼吸儿科', '林医生 · 儿童保健', '周主任 · 皮肤过敏'];
  const slots = ['09:00', '10:00', '11:30', '14:00', '15:00', '16:30'];
  const [doc, setDoc] = useState(0);
  const [slot, setSlot] = useState('10:00');
  const [booked, setBooked] = useState(false);

  return (
    <div className="w-full h-full bg-[#F1F7F5] p-4 sm:p-5 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-teal-950">阳光儿童诊所 · 便捷预约</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white text-teal-700 border border-teal-100">
          疫苗 &amp; 儿保
        </span>
      </div>

      <div className={`grid gap-3 my-auto ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-2'}`}>
        <div className="rounded-xl bg-white p-3 border border-teal-100 flex flex-col gap-1.5">
          <span className="text-[11px] font-bold text-slate-700 mb-0.5">1. 选择儿科医生</span>
          {doctors.map((d, i) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setDoc(i);
                setBooked(false);
              }}
              className={`text-left px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                doc === i ? 'bg-teal-600 text-white font-semibold' : 'bg-slate-50 text-slate-700 hover:bg-teal-50'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <div className="rounded-xl bg-white p-3 border border-teal-100 flex flex-col gap-2">
          <span className="text-[11px] font-bold text-slate-700">2. 选择就诊时段</span>
          <div className="grid grid-cols-3 gap-1.5">
            {slots.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setSlot(s);
                  setBooked(false);
                }}
                className={`py-1.5 rounded-lg text-[11px] font-mono border ${
                  slot === s ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setBooked(true)}
            className="mt-auto py-1.5 rounded-lg bg-teal-700 text-white text-xs font-bold hover:bg-teal-800"
          >
            {booked ? `已预留：${slot}` : '确认预约时段'}
          </button>
        </div>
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
  const [flashCount, setFlashCount] = useState(0);
  const [flashKey, setFlashKey] = useState(0);
  const [autoStrobe, setAutoStrobe] = useState(true);
  const [iso, setIso] = useState('ISO 400');

  const triggerShutter = () => {
    setFlashKey((k) => k + 1);
    setFlashCount((c) => c + 1);
  };

  useEffect(() => {
    if (!autoStrobe) return;
    const id = window.setInterval(() => {
      setFlashKey((k) => k + 1);
    }, 3400);
    return () => window.clearInterval(id);
  }, [autoStrobe]);

  return (
    <div className="w-full h-full bg-[#090B0E] text-white p-4 flex flex-col gap-3 overflow-hidden">
      <div className="relative flex-1 min-h-0 rounded-xl overflow-hidden border border-white/15 bg-black">
        <img
          src={imgCorvidCamera}
          alt="Corvid M1"
          className="w-full h-full object-cover"
        />

        {/* Viewfinder AF brackets */}
        <div
          key={`af-${flashKey}`}
          aria-hidden="true"
          className="pointer-events-none absolute left-[52%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 anim-camera-af"
        >
          <span className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-amber-400" />
          <span className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-amber-400" />
          <span className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-amber-400" />
          <span className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-amber-400" />
          <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-400" />
        </div>

        {/* Lens radial flash bloom */}
        {flashKey > 0 && (
          <div
            key={`bloom-${flashKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute left-[52%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.98)_0%,rgba(255,215,150,0.6)_34%,transparent_72%)] anim-camera-flash-instant"
          />
        )}

        {/* Instant full-screen strobe flash */}
        {flashKey > 0 && (
          <div
            key={`flash-${flashKey}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-white mix-blend-screen anim-camera-flash-instant"
          />
        )}

        {/* HUD overlay */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-white/90">
          <span className="px-2 py-0.5 rounded bg-black/60 border border-white/15 backdrop-blur-sm">
            M · 1/250s · f/1.4 · {iso}
          </span>
          <span className="px-2 py-0.5 rounded bg-black/60 border border-amber-400/50 text-amber-300 backdrop-blur-sm">
            已拍摄 {flashCount} 张
          </span>
        </div>
      </div>

      <div className={`flex ${deviceMode === 'mobile' ? 'flex-col' : 'flex-row items-center'} justify-between gap-2`}>
        <div className="flex items-center gap-1.5">
          {['ISO 100', 'ISO 400', 'ISO 1600'].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => setIso(val)}
              className={`px-2 py-1 rounded text-[10px] font-mono transition-colors ${
                iso === val ? 'bg-amber-400 text-slate-950 font-bold' : 'bg-white/10 text-white/75 hover:bg-white/20'
              }`}
            >
              {val}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAutoStrobe((v) => !v)}
            className="px-2 py-1 rounded border border-white/20 text-[10px] text-white/80 hover:bg-white/10"
          >
            自动闪光：{autoStrobe ? '开' : '关'}
          </button>
        </div>

        <button
          type="button"
          onClick={triggerShutter}
          className="px-4 py-1.5 rounded-full bg-white text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-amber-300 transition-colors"
        >
          <AppIcon name="photo_camera" className="text-[15px]" />
          <span>咔嚓拍摄（闪光）</span>
        </button>
      </div>
    </div>
  );
}
