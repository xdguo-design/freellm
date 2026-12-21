import React, { useEffect, useState } from 'react';
import imgCorvidCamera from '../../assets/images/tpl_corvid_camera_uniq.jpg';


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
  const [tasks, setTasks] = useState([
    { id: '33112', name: '反应釜 R-101', status: '已完成' },
    { id: '33113', name: '离心泵 CP-04', status: '有预警' },
    { id: '33114', name: '储罐 T-502', status: '待检' },
  ]);

  const toggleStatus = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === '已完成' ? '有预警' : t.status === '有预警' ? '待检' : '已完成' }
          : t
      )
    );
  };

  return (
    <div className="w-full h-full bg-[#F2F5FA] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-slate-900">今日巡检任务列表</span>
        <span className="text-[10px] text-slate-500">点击状态切换巡检结果</span>
      </div>

      <div className="flex flex-col gap-2">
        {tasks.map((t) => (
          <div
            key={t.id}
            className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[10px] text-slate-400">#{t.id}</span>
              <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">{t.name}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {deviceMode === 'desktop' && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 inline-flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[12px]">qr_code_scanner</span>
                  扫码
                </span>
              )}
              <button
                type="button"
                onClick={() => toggleStatus(t.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-colors ${
                  t.status === '已完成'
                    ? 'bg-emerald-100 text-emerald-800'
                    : t.status === '有预警'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-700'
                }`}
              >
                {t.status}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-auto text-[11px] text-slate-600 flex items-center justify-between px-1">
        <span>已完成 {tasks.filter((t) => t.status === '已完成').length} / {tasks.length}</span>
        <span className="font-semibold" style={{ color: accent }}>异常项自动触发复核工单</span>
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
  const [dept, setDept] = useState('儿科');
  const depts = ['儿科', '呼吸内科', '皮肤科', '心血管科', '中医科', '骨科'];
  return (
    <div className="w-full h-full bg-[#F0F6FC] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-sm text-sky-950">互联网医院 · 线上复诊门户</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
          ● 视频接诊中
        </span>
      </div>

      <div className={`grid gap-3 flex-1 ${deviceMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-12'}`}>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-7'} rounded-xl bg-white p-3 border border-sky-100 flex flex-col gap-2`}>
          <span className="text-[11px] font-bold text-slate-700">科室快捷分诊</span>
          <div className="grid grid-cols-3 gap-1.5">
            {depts.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDept(d)}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors ${
                  dept === d ? 'bg-sky-600 text-white' : 'bg-sky-50 text-sky-900 hover:bg-sky-100'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className={`${deviceMode === 'mobile' ? '' : 'col-span-5'} rounded-xl bg-white p-3 border border-sky-100 flex flex-col justify-between gap-2`}>
          <span className="text-[11px] font-bold text-slate-700">{dept} · 电子处方动态</span>
          <p className="text-[11px] text-slate-600 bg-sky-50 rounded-lg p-2">
            处方 #EP2405-03<br />
            当前状态：药师审方通过
          </p>
          <span className="text-[10px] text-sky-700 font-semibold">下次复诊提醒：7 天后</span>
        </div>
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
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">photo_camera</span>
          <span>咔嚓拍摄（闪光）</span>
        </button>
      </div>
    </div>
  );
}
