import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import './skillCompareSlider.css';

export type ExtendedSceneId = 'coffee' | 'homestay' | 'market-poster';
export type ExtendedEffectKind =
  | 'ripple'
  | 'shine'
  | 'beam'
  | 'aurora'
  | 'tilt'
  | 'constellation';

function MiniConstellationLayer({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef, '80px');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, canvas.clientWidth || 320);
    const h = Math.max(180, canvas.clientHeight || 220);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodes = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 47) % 90 + 5) * (w / 100),
      y: ((i * 31) % 82 + 9) * (h / 100),
      vx: ((i % 3) - 1) * 0.24 + 0.08,
      vy: (((i + 1) % 3) - 1) * 0.2 + 0.06,
      r: 1.5 + (i % 2) * 0.9,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 78) {
            ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - d / 78) * 0.36})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.86)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (!active || !shouldAnimate) {
      draw();
      return;
    }

    let rafId = 0;
    const step = () => {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 6 || n.x > w - 6) n.vx *= -1;
        if (n.y < 6 || n.y > h - 6) n.vy *= -1;
      }
      draw();
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, shouldAnimate]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-85"
    />
  );
}

export function SkillExtendedSceneCard({
  scene,
  effect = 'shine',
  effectEnabled = true,
}: {
  scene: ExtendedSceneId;
  effect?: ExtendedEffectKind;
  effectEnabled?: boolean;
}) {
  const [clicked, setClicked] = useState(0);
  const [pointer, setPointer] = useState({ x: 64, y: 28, active: false });

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!effectEnabled || effect !== 'tilt') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100));
    setPointer({ x, y, active: true });
  };

  const rx = effectEnabled && effect === 'tilt' && pointer.active ? (50 - pointer.y) * 0.14 : 0;
  const ry = effectEnabled && effect === 'tilt' && pointer.active ? (pointer.x - 50) * 0.18 : 0;
  const fxClass = !effectEnabled || effect === 'constellation' ? '' : `skc-fx-${effect}`;
  const isBeam = effectEnabled && effect === 'beam';
  const styleVars = {
    '--skc-px': `${pointer.x}%`,
    '--skc-py': `${pointer.y}%`,
    '--skc-rx': `${rx.toFixed(2)}deg`,
    '--skc-ry': `${ry.toFixed(2)}deg`,
  } as React.CSSProperties;

  const renderInner = () => {
    if (scene === 'homestay') {
      return (
        <div className="relative z-10 p-5 flex flex-col justify-between gap-4 min-h-[218px] bg-gradient-to-br from-[#0F1B2D] via-[#172840] to-[#1D3552] text-slate-50">
          {effectEnabled && effect === 'constellation' && <MiniConstellationLayer active />}
          <div className="relative z-20 flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5 min-w-0">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/35 text-[11px] font-medium text-sky-100 w-fit">
                冬季暖炕 · 含早晚两餐家常菜
              </span>
              <h4 className="text-lg font-semibold tracking-tight leading-snug">
                雪乡火炕农家院
              </h4>
              <p className="text-xs text-slate-200/85 leading-relaxed max-w-md">
                独立卫浴 24 小时热水，推窗即见厚雪屋檐；晚间铁锅炖大鹅，适合一家三口周末住两晚。
              </p>
            </div>
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center text-xl shrink-0"
            >
              ❄️
            </div>
          </div>

          <div className="relative z-20 pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs text-sky-200/80">整间每晚</span>
              <span className="text-2xl font-bold tabular-nums">¥380</span>
              <span className="text-[11px] text-slate-300">可住 3–4 人</span>
            </div>
            <button
              type="button"
              onClick={() => setClicked((c) => c + 1)}
              className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-medium transition-colors whitespace-nowrap"
            >
              {clicked > 0 ? `已询档期 (${clicked})` : '查看空房档期'}
            </button>
          </div>
        </div>
      );
    }

    if (scene === 'market-poster') {
      return (
        <div className="relative z-10 p-5 flex flex-col justify-between gap-4 min-h-[218px] bg-gradient-to-br from-[#2C1628] via-[#3F1F2E] to-[#1E1422] text-rose-50">
          {effectEnabled && effect === 'constellation' && <MiniConstellationLayer active />}
          <div className="relative z-20 flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5 min-w-0">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/35 text-[11px] font-medium text-amber-200 w-fit">
                本周六 · 10:00–17:30 · 免门票
              </span>
              <h4 className="text-lg font-semibold tracking-tight leading-snug">
                周末市集活动海报
              </h4>
              <p className="text-xs text-rose-100/85 leading-relaxed max-w-md">
                28 位本地手作人与烘培摊主到场，设热红酒体验角与旧书漂流站，雨雪天移步室内连廊。
              </p>
            </div>
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-2xl bg-amber-400/15 border border-amber-300/30 flex items-center justify-center text-xl shrink-0"
            >
              🎪
            </div>
          </div>

          <div className="relative z-20 pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-rose-100/80">
              📍 河畔文化广场东侧草坪
            </span>
            <button
              type="button"
              onClick={() => setClicked((c) => c + 1)}
              className="px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {clicked > 0 ? `已领路线 (${clicked})` : '领取活动提醒'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative z-10 p-5 flex flex-col justify-between gap-4 min-h-[218px] ${
          effectEnabled && (effect === 'aurora' || effect === 'constellation')
            ? 'bg-gradient-to-br from-[#231914] via-[#31221A] to-[#1E1510] text-amber-50'
            : 'bg-gradient-to-br from-[#FDF8F1] via-[#FFFFFF] to-[#F4E9DB] text-stone-900'
        }`}
      >
        {effectEnabled && effect === 'constellation' && <MiniConstellationLayer active />}
        <div className="relative z-20 flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1.5 min-w-0">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium w-fit ${
                effectEnabled && (effect === 'aurora' || effect === 'constellation')
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  : 'bg-amber-900/10 text-amber-900'
              }`}
            >
              现磨现冲 · 社区老店 08:30 开门
            </span>
            <h4 className="text-lg font-semibold tracking-tight leading-snug">
              街坊手冲咖啡
            </h4>
            <p
              className={`text-xs leading-relaxed max-w-md ${
                effectEnabled && (effect === 'aurora' || effect === 'constellation')
                  ? 'text-amber-100/80'
                  : 'text-stone-600'
              }`}
            >
              当日中度烘焙埃塞耶加雪菲，自带杯立减 3 元，窗边留有安静看书的木桌座位。
            </p>
          </div>
          <div
            aria-hidden="true"
            className="w-11 h-11 rounded-2xl bg-amber-700/12 border border-amber-700/20 flex items-center justify-center text-xl shrink-0"
          >
            ☕
          </div>
        </div>

        <div
          className={`relative z-20 pt-3 border-t flex flex-wrap items-center justify-between gap-3 ${
            effectEnabled && (effect === 'aurora' || effect === 'constellation')
              ? 'border-white/12'
              : 'border-stone-900/10'
          }`}
        >
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs opacity-70">手冲单杯</span>
            <span className="text-2xl font-bold tabular-nums">¥24</span>
            <span className="text-[11px] opacity-65">热 / 冰同价</span>
          </div>
          <button
            type="button"
            onClick={() => setClicked((c) => c + 1)}
            className="px-3.5 py-1.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-medium transition-colors whitespace-nowrap"
          >
            {clicked > 0 ? `已点一杯 (${clicked})` : '到店提前点单'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className={`skc-ext-card border ${
        isBeam ? 'border-transparent' : 'border-slate-300/40'
      } ${fxClass}`}
      style={styleVars}
      onMouseMove={handleMove}
      onMouseLeave={() => setPointer((p) => ({ ...p, active: false }))}
    >
      {isBeam ? <div className="skc-beam-inner">{renderInner()}</div> : renderInner()}
    </div>
  );
}

export const EXTENDED_SCENE_LIST: { id: ExtendedSceneId; label: string }[] = [
  { id: 'coffee', label: '街坊手冲咖啡' },
  { id: 'homestay', label: '雪乡火炕农家院' },
  { id: 'market-poster', label: '周末市集活动海报' },
];

export default SkillExtendedSceneCard;
