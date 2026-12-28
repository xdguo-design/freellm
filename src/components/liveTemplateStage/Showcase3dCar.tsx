import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Moon, RotateCw, Sun } from 'lucide-react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import { StudioLightEnv, StudioPbrRenderer, clamp, lerp } from './webgl/pbrEngine';
import { CAR_PAINTS, buildCarScene } from './webgl/carGeometry';

const VIEWS = [
  { label: '前45°', yaw: -0.68, pitch: 0.24, dist: 6.2 },
  { label: '正侧', yaw: 0.0, pitch: 0.14, dist: 6.5 },
  { label: '车尾', yaw: Math.PI - 0.62, pitch: 0.24, dist: 6.2 },
  { label: '俯视', yaw: -0.46, pitch: 0.88, dist: 6.9 },
];

const TRIMS = [
  { name: '后驱标准版', price: 239900, accel: '5.9 秒', range: '705 公里', power: '220 kW', drive: '后置单电机' },
  { name: '四驱性能版', price: 289900, accel: '2.7 秒', range: '820 公里', power: '450 kW', drive: '双电机四驱' },
  { name: '旗舰智驾版', price: 339900, accel: '2.7 秒', range: '780 公里', power: '450 kW', drive: '双电机四驱' },
];
const INTERIORS = ['曜石黑', '云雾灰', '赤陶棕'];
const OPTION_PACKS = [
  { name: '城市智驾包', price: 18000 },
  { name: '舒适座舱包', price: 12000 },
];
const PAINT_SURCHARGE = [0, 6000, 6000, 0];
const fmtYuan = (n: number) => `¥${n.toLocaleString('zh-CN')}`;

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

export function Showcase3dCar() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<StudioPbrRenderer | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef);

  const [paintIdx, setPaintIdx] = useState(0);
  const [night, setNight] = useState(true);
  const [spinWheels, setSpinWheels] = useState(true);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState(0);
  const [webglError, setWebglError] = useState(false);
  const [trimIdx, setTrimIdx] = useState(1);
  const [interiorIdx, setInteriorIdx] = useState(0);
  const [packs, setPacks] = useState<boolean[]>([false, false]);
  const [copied, setCopied] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [formMsg, setFormMsg] = useState('');

  const camRef = useRef({
    yaw: -0.68, pitch: 0.24, dist: 6.2,
    tYaw: -0.68, tPitch: 0.24, tDist: 6.2,
    vx: 0, vy: 0, dragging: false, lx: 0, ly: 0,
    wheelAngle: 0, time: 0,
  });

  const paint = CAR_PAINTS[paintIdx] ?? CAR_PAINTS[0];
  const trim = TRIMS[trimIdx] ?? TRIMS[0];
  const paintFee = PAINT_SURCHARGE[paintIdx] ?? 0;
  const packsFee = OPTION_PACKS.reduce((sum, p, i) => sum + (packs[i] ? p.price : 0), 0);
  const totalPrice = trim.price + paintFee + packsFee;
  const configSummary = `极光·一号轿跑 ${trim.name}｜车漆 ${paint.name}｜内饰 ${INTERIORS[interiorIdx]}｜选装 ${OPTION_PACKS.filter((_, i) => packs[i]).map((p) => p.name).join('、') || '无'}｜示例总价 ${fmtYuan(totalPrice)}`;

  const onCopy = async () => {
    const ok = await copyText(configSummary);
    setCopied(ok);
    setFormMsg(ok ? '咨询单已复制，可粘贴发给销售顾问。' : '复制失败，请长按选中上方配置文字手动复制。');
    if (ok) window.setTimeout(() => setCopied(false), 2500);
  };
  const onSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) { setFormMsg('请先填写称呼，再提交咨询。'); return; }
    if (buyerContact.trim().length < 5) { setFormMsg('请填写可联系的手机号或微信号（至少 5 位）。'); return; }
    const code = `CAR-${Date.now().toString(36).toUpperCase()}`;
    setFormMsg(`已生成咨询编号 ${code}（示例表单，未发送至服务器）。复制咨询单后发给商家即可跟进。`);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: StudioPbrRenderer;
    try {
      renderer = new StudioPbrRenderer(canvas);
      rendererRef.current = renderer;
    } catch {
      setWebglError(true);
      return;
    }
    return () => {
      renderer.dispose();
      rendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    rendererRef.current?.setScene(buildCarScene(paint, night));
  }, [paint, night]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    if (!canvas || !renderer) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let raf = 0;
    let last = performance.now();

    const env: StudioLightEnv = night
      ? {
          bgTop: [0.04, 0.06, 0.09],
          bgMid: [0.09, 0.12, 0.17],
          bgBot: [0.03, 0.04, 0.06],
          keyDir: [0.42, 0.80, 0.56],
          keyColor: [1.0, 0.98, 0.95],
          keyIntensity: 2.3,
          fillDir: [-0.72, 0.35, 0.45],
          fillColor: [0.55, 0.78, 1.0],
          fillIntensity: 0.95,
          rimDir: [-0.55, 0.48, -0.78],
          rimColor: [0.45, 0.78, 1.0],
          rimIntensity: 1.65,
          ambient: 0.24,
          envIntensity: 1.15,
          exposure: 1.08,
          softboxStrength: 1.25,
        }
      : {
          bgTop: [0.95, 0.97, 0.99],
          bgMid: [0.85, 0.88, 0.92],
          bgBot: [0.74, 0.78, 0.83],
          keyDir: [0.48, 0.82, 0.52],
          keyColor: [1.0, 0.99, 0.96],
          keyIntensity: 2.2,
          fillDir: [-0.68, 0.42, 0.48],
          fillColor: [0.88, 0.92, 1.0],
          fillIntensity: 1.0,
          rimDir: [-0.45, 0.48, -0.75],
          rimColor: [1.0, 1.0, 1.0],
          rimIntensity: 1.1,
          ambient: 0.45,
          envIntensity: 1.2,
          exposure: 0.96,
          softboxStrength: 1.05,
        };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = camRef.current;
      c.time += dt;
      if (!c.dragging) {
        c.tYaw += c.vx;
        c.tPitch = clamp(c.tPitch + c.vy, 0.08, 1.18);
        c.vx *= 0.91;
        c.vy *= 0.91;
        if (autoSpin && Math.abs(c.vx) < 0.001) c.tYaw += dt * 0.28;
      }
      if (spinWheels) c.wheelAngle += dt * 3.4;
      c.yaw = lerp(c.yaw, c.tYaw, 0.14);
      c.pitch = lerp(c.pitch, c.tPitch, 0.14);
      c.dist = lerp(c.dist, c.tDist, 0.14);

      const eye: [number, number, number] = [
        Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist,
        0.58 + Math.sin(c.pitch) * c.dist,
        Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist,
      ];
      renderer.render(eye, [0, 0.56, 0], env, c.time, c.wheelAngle);

      if (shouldAnimate) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [night, spinWheels, autoSpin, shouldAnimate]);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    camRef.current.dragging = true;
    camRef.current.lx = e.clientX;
    camRef.current.ly = e.clientY;
    camRef.current.vx = 0;
    camRef.current.vy = 0;
  };
  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!camRef.current.dragging) return;
    const dx = e.clientX - camRef.current.lx;
    const dy = e.clientY - camRef.current.ly;
    camRef.current.lx = e.clientX;
    camRef.current.ly = e.clientY;
    camRef.current.tYaw -= dx * 0.009;
    camRef.current.tPitch = clamp(camRef.current.tPitch + dy * 0.007, 0.08, 1.18);
    camRef.current.vx = -dx * 0.003;
    camRef.current.vy = dy * 0.002;
  };
  const onPointerUp = () => {
    camRef.current.dragging = false;
  };
  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.tDist = clamp(camRef.current.tDist + e.deltaY * 0.005, 3.8, 9.5);
  };

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-950 p-6 text-center text-sm text-slate-300">
        当前设备暂不支持实时三维渲染，请更新浏览器或开启硬件加速后重试。
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-slate-950">
    <div
      className="relative min-h-[240px] w-full flex-1 overflow-hidden select-none"
      style={{
        background: night
          ? 'radial-gradient(circle at 50% 18%, #223044 0%, #0e141f 48%, #06090f 100%)'
          : 'radial-gradient(circle at 50% 18%, #f8fafc 0%, #e2e8f0 56%, #cbd5e1 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="block h-full w-full cursor-grab touch-none active:cursor-grabbing"
      />

      {/* Top Left Title */}
      <div className={`pointer-events-none absolute top-3 left-3 rounded-xl border px-3 py-2 backdrop-blur-md ${night ? 'border-white/15 bg-slate-950/60 text-white' : 'border-white/80 bg-white/75 text-slate-900'}`}>
        <div className="text-[10px] font-semibold tracking-[0.18em] text-sky-400">极光 · 一号轿跑</div>
        <div className="text-xs font-bold sm:text-sm">纯电溜背轿跑 · 立体展厅</div>
        <div className={`text-[10px] ${night ? 'text-slate-300' : 'text-slate-500'}`}>{trim.name} · 百公里加速 {trim.accel} · 续航 {trim.range}</div>
      </div>

      {/* Top Right Lighting & Spin */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setNight((v) => !v)}
          className={`flex min-h-[36px] items-center gap-1 rounded-full border px-3 text-[11px] font-medium backdrop-blur-md transition ${
            night ? 'border-white/20 bg-slate-900/70 text-sky-300' : 'border-slate-300 bg-white/85 text-slate-800'
          }`}
        >
          {night ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-amber-500" />}
          <span className="hidden sm:inline">{night ? '暗夜棚' : '日间棚'}</span>
        </button>
        <button
          type="button"
          onClick={() => setSpinWheels((v) => !v)}
          className={`min-h-[36px] rounded-full border px-3 text-[11px] font-medium backdrop-blur-md transition ${
            spinWheels
              ? night
                ? 'border-sky-400/50 bg-sky-500/20 text-sky-200'
                : 'border-slate-900 bg-slate-900 text-white'
              : night
                ? 'border-white/15 bg-slate-900/60 text-slate-300'
                : 'border-slate-300 bg-white/75 text-slate-700'
          }`}
        >
          轮毂{spinWheels ? '旋转' : '静止'}
        </button>
        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label="自动环绕"
          className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
            autoSpin ? 'border-sky-400/50 bg-sky-500/20 text-sky-300' : night ? 'border-white/15 bg-slate-900/60 text-slate-300' : 'border-slate-300 bg-white/75 text-slate-700'
          }`}
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '9s' }} />
        </button>
      </div>

      {/* Bottom Dock */}
      <div className={`absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-2.5 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3 ${night ? 'border-white/15 bg-slate-950/75 text-white' : 'border-white/80 bg-white/85 text-slate-900'}`}>
        <div className="flex items-center gap-2">
          {CAR_PAINTS.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              title={p.name}
              aria-label={p.name}
              onClick={() => setPaintIdx(idx)}
              className={`h-7 w-7 rounded-full border transition ${idx === paintIdx ? 'scale-110 border-sky-400 ring-2 ring-sky-400/40' : 'border-white/60 hover:scale-105'}`}
              style={{ backgroundColor: p.swatch }}
            />
          ))}
          <span className={`ml-0.5 text-[11px] font-medium ${night ? 'text-slate-200' : 'text-slate-700'}`}>{paint.name}</span>
        </div>

        <div className="flex items-center gap-1">
          {VIEWS.map((v, idx) => (
            <button
              key={v.label}
              type="button"
              onClick={() => {
                setActiveView(idx);
                setAutoSpin(false);
                camRef.current.tYaw = v.yaw;
                camRef.current.tPitch = v.pitch;
                camRef.current.tDist = v.dist;
              }}
              className={`min-h-[32px] rounded-lg px-2.5 text-[11px] font-semibold transition ${
                activeView === idx ? 'bg-sky-500 text-white' : night ? 'bg-white/10 text-slate-200 hover:bg-white/20' : 'bg-slate-200/80 text-slate-700 hover:bg-slate-300'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>
    </div>

    {/* Config / spec / inquiry panel */}
    <section aria-label="选配与咨询" className="max-h-[52%] min-h-0 overflow-y-auto border-t border-white/10 bg-slate-950 text-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-4">
        <h3 className="text-sm font-bold text-white">选配下单 · 极光一号轿跑</h3>
        <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">示例演示 · 车型与价格为虚构示例</span>
      </div>
      <div className="grid gap-4 px-3 py-3 sm:px-4 lg:grid-cols-3">
        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">版本</div>
          <div className="flex flex-wrap gap-1.5">
            {TRIMS.map((t, i) => (
              <button key={t.name} type="button" aria-pressed={i === trimIdx} onClick={() => setTrimIdx(i)}
                className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${i === trimIdx ? 'border-sky-400 bg-sky-500/20 text-sky-200' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}>
                {t.name}<span className="ml-1 font-normal opacity-80">{fmtYuan(t.price)}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">车漆（实时同步 3D）{paintFee > 0 ? ` · +${fmtYuan(paintFee)}` : ' · 免费'}</div>
          <div className="flex flex-wrap items-center gap-2">
            {CAR_PAINTS.map((p, i) => (
              <button key={p.name} type="button" title={p.name} aria-label={`车漆 ${p.name}`} aria-pressed={i === paintIdx} onClick={() => setPaintIdx(i)}
                className={`h-8 w-8 rounded-full border transition ${i === paintIdx ? 'scale-110 border-sky-400 ring-2 ring-sky-400/40' : 'border-white/40 hover:scale-105'}`}
                style={{ backgroundColor: p.swatch }} />
            ))}
            <span className="text-[11px] text-slate-300">{paint.name}</span>
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">内饰</div>
          <div className="flex flex-wrap gap-1.5">
            {INTERIORS.map((name, i) => (
              <button key={name} type="button" aria-pressed={i === interiorIdx} onClick={() => setInteriorIdx(i)}
                className={`min-h-[36px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${i === interiorIdx ? 'border-sky-400 bg-sky-500/20 text-sky-200' : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'}`}>{name}</button>
            ))}
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">选装包</div>
          <div className="space-y-1.5">
            {OPTION_PACKS.map((p, i) => (
              <label key={p.name} className="flex min-h-[38px] cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 text-[11px]">
                <span className="flex items-center gap-2">
                  <input type="checkbox" checked={packs[i]} onChange={() => setPacks((prev) => prev.map((v, j) => (j === i ? !v : v)))} className="h-4 w-4 accent-sky-500" />
                  {p.name}
                </span>
                <span className="text-slate-400">+{fmtYuan(p.price)}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">规格参数（随版本更新）</div>
          <dl className="overflow-hidden rounded-lg border border-white/10 text-[11px]">
            {[
              ['版本', trim.name], ['驱动形式', trim.drive], ['最大功率', trim.power],
              ['百公里加速', trim.accel], ['续航里程（CLTC 示例）', trim.range],
              ['车漆 / 内饰', `${paint.name} / ${INTERIORS[interiorIdx]}`],
              ['车身尺寸', '4997 × 1963 × 1440 mm'], ['轴距', '3000 mm'],
            ].map(([k, v], i) => (
              <div key={k} className={`flex justify-between gap-3 px-2.5 py-1.5 ${i % 2 ? 'bg-white/[0.03]' : 'bg-white/[0.06]'}`}>
                <dt className="text-slate-400">{k}</dt><dd className="text-right font-medium text-slate-100">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-500">拖拽旋转、滚轮缩放查看车身；上方视角按钮可切换前 45° / 正侧 / 车尾 / 俯视。</p>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-400">价格与咨询</div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-2.5 text-[11px] leading-relaxed">
            <div className="flex justify-between"><span className="text-slate-400">指导价</span><span>{fmtYuan(trim.price)}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">车漆 / 选装</span><span>{fmtYuan(paintFee + packsFee)}</span></div>
            <div className="mt-1 flex items-baseline justify-between border-t border-white/10 pt-1.5">
              <span className="font-semibold text-white">示例总价</span>
              <span className="text-lg font-bold text-sky-300">{fmtYuan(totalPrice)}</span>
            </div>
            <p className="mt-1 text-slate-300">{configSummary}</p>
          </div>
          <button type="button" onClick={onCopy} className="mt-2 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 text-xs font-bold text-white transition hover:bg-sky-400">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? '已复制咨询单' : '复制咨询单'}
          </button>
          <form onSubmit={onSubmitInquiry} className="mt-2 grid grid-cols-2 gap-1.5">
            <label className="sr-only" htmlFor="car-buyer-name">称呼</label>
            <input id="car-buyer-name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="称呼" className="min-h-[38px] min-w-0 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs text-white placeholder:text-slate-500" />
            <label className="sr-only" htmlFor="car-buyer-contact">手机号或微信号</label>
            <input id="car-buyer-contact" value={buyerContact} onChange={(e) => setBuyerContact(e.target.value)} placeholder="手机号 / 微信号" className="min-h-[38px] min-w-0 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs text-white placeholder:text-slate-500" />
            <button type="submit" className="col-span-2 min-h-[38px] rounded-lg border border-sky-400/50 bg-sky-500/15 px-3 text-xs font-bold text-sky-200 transition hover:bg-sky-500/25">提交试驾咨询</button>
          </form>
          {formMsg && <p role="status" className="mt-2 rounded-lg bg-emerald-500/10 px-2.5 py-1.5 text-[11px] leading-relaxed text-emerald-300">{formMsg}</p>}
        </div>
      </div>
    </section>
    </div>
  );
}
export default Showcase3dCar;
