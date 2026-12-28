import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Minus, Plus, RotateCw, Shirt, Sparkles } from 'lucide-react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import { StudioLightEnv, StudioPbrRenderer, clamp, lerp } from './webgl/pbrEngine';
import { OUTFITS, OutfitId, buildFashionScene } from './webgl/fashionGeometry';

const VIEWS = [
  { label: '全身', yaw: 0.28, pitch: 0.08, dist: 5.5, targetY: -0.18 },
  { label: '背面', yaw: Math.PI - 0.16, pitch: 0.08, dist: 5.5, targetY: -0.18 },
  { label: '侧面', yaw: Math.PI / 2 - 0.05, pitch: 0.06, dist: 5.4, targetY: -0.18 },
  { label: '细节', yaw: 0.16, pitch: 0.12, dist: 3.1, targetY: 0.45 },
];

const SIZES = [
  { id: 'S', chest: '96 cm', length: '64 cm', shoulder: '42 cm', stock: '库存充足 · 48 小时内发货' },
  { id: 'M', chest: '100 cm', length: '66 cm', shoulder: '44 cm', stock: '仅剩 3 件 · 48 小时内发货' },
  { id: 'L', chest: '104 cm', length: '68 cm', shoulder: '46 cm', stock: '仅剩 1 件 · 48 小时内发货' },
  { id: 'XL', chest: '108 cm', length: '70 cm', shoulder: '48 cm', stock: '预售 · 约 7 天发货' },
];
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

export function Showcase3dFashion() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<StudioPbrRenderer | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef);

  const [outfitId, setOutfitId] = useState<OutfitId>('denim');
  const [colorIdx, setColorIdx] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activeView, setActiveView] = useState(0);
  const [webglError, setWebglError] = useState(false);
  const [sizeIdx, setSizeIdx] = useState(1);
  const [qty, setQty] = useState(1);
  const [giftWrap, setGiftWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerContact, setBuyerContact] = useState('');
  const [formMsg, setFormMsg] = useState('');

  const camRef = useRef({
    yaw: 0.28, pitch: 0.08, dist: 5.5, targetY: -0.18,
    tYaw: 0.28, tPitch: 0.08, tDist: 5.5, tTargetY: -0.18,
    vx: 0, vy: 0, dragging: false, lx: 0, ly: 0, time: 0,
  });

  const outfit = OUTFITS.find((o) => o.id === outfitId) ?? OUTFITS[0];
  const color = outfit.colors[colorIdx] ?? outfit.colors[0];
  const size = SIZES[sizeIdx] ?? SIZES[0];
  const unitPrice = Number(outfit.price.replace(/[^0-9]/g, '')) || 0;
  const totalPrice = unitPrice * qty + (giftWrap ? 29 : 0);
  const orderSummary = `${outfit.title}｜${color.name}｜尺码 ${size.id}｜数量 ${qty}${giftWrap ? '｜礼品包装' : ''}｜示例总价 ${fmtYuan(totalPrice)}（${size.stock}）`;

  const onCopy = async () => {
    const ok = await copyText(orderSummary);
    setCopied(ok);
    setFormMsg(ok ? '订购单已复制，可粘贴发给客服确认库存。' : '复制失败，请长按选中上方订购文字手动复制。');
    if (ok) window.setTimeout(() => setCopied(false), 2500);
  };
  const onSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim()) { setFormMsg('请先填写称呼，再提交咨询。'); return; }
    if (buyerContact.trim().length < 5) { setFormMsg('请填写可联系的手机号或微信号（至少 5 位）。'); return; }
    const code = `FS-${Date.now().toString(36).toUpperCase()}`;
    setFormMsg(`已生成咨询编号 ${code}（示例表单，未发送至服务器）。复制订购单后发给客服即可确认。`);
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
    rendererRef.current?.setScene(buildFashionScene(outfit, color));
  }, [outfit, color]);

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

    const env: StudioLightEnv = {
      bgTop: [0.95, 0.93, 0.90],
      bgMid: [0.89, 0.87, 0.83],
      bgBot: [0.78, 0.75, 0.71],
      keyDir: [0.46, 0.65, 0.72],
      keyColor: [1.0, 0.97, 0.93],
      keyIntensity: 2.0,
      fillDir: [-0.68, 0.36, 0.56],
      fillColor: [0.88, 0.92, 0.98],
      fillIntensity: 0.95,
      rimDir: [-0.52, 0.42, -0.78],
      rimColor: [1.0, 0.96, 0.89],
      rimIntensity: 1.25,
      ambient: 0.46,
      envIntensity: 0.88,
      exposure: 1.0,
      softboxStrength: 0.9,
    };

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const c = camRef.current;
      c.time += dt;
      if (!c.dragging) {
        c.tYaw += c.vx;
        c.tPitch = clamp(c.tPitch + c.vy, -0.25, 0.65);
        c.vx *= 0.9;
        c.vy *= 0.9;
        if (autoSpin && Math.abs(c.vx) < 0.001) c.tYaw += dt * 0.32;
      }
      c.yaw = lerp(c.yaw, c.tYaw, 0.14);
      c.pitch = lerp(c.pitch, c.tPitch, 0.14);
      c.dist = lerp(c.dist, c.tDist, 0.14);
      c.targetY = lerp(c.targetY, c.tTargetY, 0.14);

      const eye: [number, number, number] = [
        Math.sin(c.yaw) * Math.cos(c.pitch) * c.dist,
        c.targetY + Math.sin(c.pitch) * c.dist,
        Math.cos(c.yaw) * Math.cos(c.pitch) * c.dist,
      ];
      renderer.render(eye, [0, c.targetY, 0], env, c.time);
      if (shouldAnimate) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [autoSpin, shouldAnimate]);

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
    camRef.current.tYaw -= dx * 0.01;
    camRef.current.tPitch = clamp(camRef.current.tPitch + dy * 0.008, -0.25, 0.65);
    camRef.current.vx = -dx * 0.003;
    camRef.current.vy = dy * 0.002;
  };
  const onPointerUp = () => {
    camRef.current.dragging = false;
  };
  const onWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    camRef.current.tDist = clamp(camRef.current.tDist + e.deltaY * 0.004, 2.8, 7.6);
  };

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#e8e3dc] p-6 text-center text-sm text-stone-700">
        当前设备暂不支持实时三维试衣，请更新浏览器或开启硬件加速后重试。
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-[#f3efe8]">
    <div
      className="relative min-h-[240px] w-full flex-1 overflow-hidden text-stone-900 select-none"
      style={{
        background: 'radial-gradient(circle at 50% 18%, #f8f5f0 0%, #e4dfd7 58%, #cbc4b9 100%)',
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
      <div className="pointer-events-none absolute top-3 left-3 max-w-[70%] rounded-xl border border-white/70 bg-white/78 px-3 py-2 shadow-sm backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.12em] text-stone-500">
          <Shirt className="h-3 w-3 text-stone-700" />
          <span>{outfit.fit}</span>
        </div>
        <div className="mt-0.5 text-xs font-bold leading-snug text-stone-900 sm:text-sm">{outfit.title}</div>
        <div className="text-[10px] text-stone-500">{outfit.fabric} · {outfit.price}</div>
      </div>

      {/* Top Right Spin */}
      <div className="absolute top-3 right-3">
        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label="自动旋转"
          className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition ${
            autoSpin ? 'border-stone-900 bg-stone-900 text-white' : 'border-white/70 bg-white/80 text-stone-700 hover:bg-white'
          }`}
        >
          <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? 'animate-spin' : ''}`} style={{ animationDuration: '8s' }} />
        </button>
      </div>

      {/* Bottom Dock */}
      <div className="absolute inset-x-2.5 bottom-2.5 flex flex-col gap-2 rounded-2xl border border-white/75 bg-white/86 p-2.5 shadow-lg backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {OUTFITS.map((item) => {
            const active = item.id === outfitId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setOutfitId(item.id);
                  setColorIdx(0);
                }}
                className={`flex min-h-[34px] shrink-0 items-center gap-1 rounded-full px-3 text-[11px] font-semibold transition ${
                  active ? 'bg-stone-900 text-white shadow-sm' : 'bg-stone-200/75 text-stone-700 hover:bg-stone-300/80'
                }`}
              >
                {active && <Sparkles className="h-3 w-3 text-amber-300" />}
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {outfit.colors.map((sw, idx) => (
              <button
                key={sw.name}
                type="button"
                title={sw.name}
                aria-label={sw.name}
                onClick={() => setColorIdx(idx)}
                className={`h-6 w-6 rounded-full border transition ${
                  idx === colorIdx ? 'scale-110 border-stone-900 ring-2 ring-stone-900/20' : 'border-white shadow-sm hover:scale-105'
                }`}
                style={{ backgroundColor: sw.swatch }}
              />
            ))}
            <span className="text-[11px] font-medium text-stone-700">{color.name}</span>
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
                  camRef.current.tTargetY = v.targetY;
                }}
                className={`min-h-[30px] rounded-lg px-2.5 text-[11px] font-semibold transition ${
                  activeView === idx ? 'bg-stone-900 text-white' : 'bg-stone-200/70 text-stone-600 hover:bg-stone-300/75'
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>

    {/* Config / spec / order panel */}
    <section aria-label="选款与订购" className="max-h-[52%] min-h-0 overflow-y-auto border-t border-stone-300/70 bg-[#f7f3ec] text-stone-800">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-4">
        <h3 className="text-sm font-bold text-stone-900">选款订购 · {outfit.title}</h3>
        <span className="rounded-full border border-amber-600/40 bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">示例演示 · 商品与价格为虚构示例</span>
      </div>
      <div className="grid gap-4 px-3 py-3 sm:px-4 lg:grid-cols-3">
        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-stone-500">款式（实时同步 3D）</div>
          <div className="flex flex-wrap gap-1.5">
            {OUTFITS.map((item) => (
              <button key={item.id} type="button" aria-pressed={item.id === outfitId}
                onClick={() => { setOutfitId(item.id); setColorIdx(0); }}
                className={`min-h-[38px] rounded-lg border px-2.5 text-[11px] font-semibold transition ${item.id === outfitId ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white/70 text-stone-700 hover:bg-white'}`}>
                {item.shortLabel}<span className="ml-1 font-normal opacity-80">{item.price}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-stone-500">颜色（实时同步 3D）</div>
          <div className="flex flex-wrap items-center gap-2">
            {outfit.colors.map((sw, i) => (
              <button key={sw.name} type="button" title={sw.name} aria-label={`颜色 ${sw.name}`} aria-pressed={i === colorIdx} onClick={() => setColorIdx(i)}
                className={`h-8 w-8 rounded-full border transition ${i === colorIdx ? 'scale-110 border-stone-900 ring-2 ring-stone-900/20' : 'border-white shadow-sm hover:scale-105'}`}
                style={{ backgroundColor: sw.swatch }} />
            ))}
            <span className="text-[11px] text-stone-700">{color.name}</span>
          </div>
          <div className="mt-3 mb-1.5 text-[11px] font-semibold tracking-wide text-stone-500">尺码</div>
          <div className="flex flex-wrap gap-1.5">
            {SIZES.map((s, i) => (
              <button key={s.id} type="button" aria-pressed={i === sizeIdx} onClick={() => setSizeIdx(i)}
                className={`min-h-[38px] min-w-[44px] rounded-lg border px-2.5 text-[11px] font-bold transition ${i === sizeIdx ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 bg-white/70 text-stone-700 hover:bg-white'}`}>{s.id}</button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-amber-800">{size.id} 码：{size.stock}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="mr-1 text-[11px] font-semibold text-stone-500">数量</span>
              <button type="button" aria-label="减少数量" onClick={() => setQty((q) => Math.max(1, q - 1))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 bg-white/70 hover:bg-white"><Minus className="h-3.5 w-3.5" /></button>
              <span className="w-8 text-center text-sm font-bold tabular-nums" aria-live="polite">{qty}</span>
              <button type="button" aria-label="增加数量" onClick={() => setQty((q) => Math.min(9, q + 1))} className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-300 bg-white/70 hover:bg-white"><Plus className="h-3.5 w-3.5" /></button>
            </div>
            <label className="flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-white/60 px-2.5 text-[11px]">
              <input type="checkbox" checked={giftWrap} onChange={() => setGiftWrap((v) => !v)} className="h-4 w-4 accent-stone-900" />
              礼品包装 +¥29
            </label>
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-stone-500">规格参数（随款式 / 尺码更新）</div>
          <dl className="overflow-hidden rounded-lg border border-stone-300/80 text-[11px]">
            {[
              ['款式', outfit.title], ['面料', outfit.fabric], ['版型', outfit.fit],
              ['颜色', color.name], ['尺码', size.id],
              ['胸围 / 衣长', `${size.chest} / ${size.length}`], ['肩宽', size.shoulder],
              ['库存与发货', size.stock],
            ].map(([k, v], i) => (
              <div key={k} className={`flex justify-between gap-3 px-2.5 py-1.5 ${i % 2 ? 'bg-white/40' : 'bg-white/75'}`}>
                <dt className="shrink-0 text-stone-500">{k}</dt><dd className="text-right font-medium text-stone-900">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-[10px] leading-relaxed text-stone-500">拖拽旋转查看全身、背面与细节；尺码表为示例测量值，下单前请与客服确认。</p>
        </div>

        <div>
          <div className="mb-1.5 text-[11px] font-semibold tracking-wide text-stone-500">价格与咨询</div>
          <div className="rounded-lg border border-stone-300/80 bg-white/70 p-2.5 text-[11px] leading-relaxed">
            <div className="flex justify-between"><span className="text-stone-500">单价 × {qty}</span><span>{fmtYuan(unitPrice * qty)}</span></div>
            <div className="flex justify-between"><span className="text-stone-500">礼品包装</span><span>{giftWrap ? '¥29' : '¥0'}</span></div>
            <div className="mt-1 flex items-baseline justify-between border-t border-stone-300/70 pt-1.5">
              <span className="font-semibold text-stone-900">示例总价</span>
              <span className="text-lg font-bold text-stone-900">{fmtYuan(totalPrice)}</span>
            </div>
            <p className="mt-1 text-stone-700">{orderSummary}</p>
          </div>
          <button type="button" onClick={onCopy} className="mt-2 flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 text-xs font-bold text-white transition hover:bg-stone-700">
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? '已复制订购单' : '复制订购单'}
          </button>
          <form onSubmit={onSubmitInquiry} className="mt-2 grid grid-cols-2 gap-1.5">
            <label className="sr-only" htmlFor="fashion-buyer-name">称呼</label>
            <input id="fashion-buyer-name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder="称呼" className="min-h-[38px] min-w-0 rounded-lg border border-stone-300 bg-white/80 px-2.5 text-xs text-stone-900 placeholder:text-stone-400" />
            <label className="sr-only" htmlFor="fashion-buyer-contact">手机号或微信号</label>
            <input id="fashion-buyer-contact" value={buyerContact} onChange={(e) => setBuyerContact(e.target.value)} placeholder="手机号 / 微信号" className="min-h-[38px] min-w-0 rounded-lg border border-stone-300 bg-white/80 px-2.5 text-xs text-stone-900 placeholder:text-stone-400" />
            <button type="submit" className="col-span-2 min-h-[38px] rounded-lg border border-stone-900/40 bg-stone-900/5 px-3 text-xs font-bold text-stone-900 transition hover:bg-stone-900/10">提交尺码咨询</button>
          </form>
          {formMsg && <p role="status" className="mt-2 rounded-lg bg-emerald-100 px-2.5 py-1.5 text-[11px] leading-relaxed text-emerald-800">{formMsg}</p>}
        </div>
      </div>
    </section>
    </div>
  );
}
export default Showcase3dFashion;
