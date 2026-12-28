import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import './skillCardMotion.css';

export type PlaygroundEffectId =
  | 'ripple'
  | 'shine'
  | 'beam'
  | 'aurora'
  | 'constellation'
  | 'tilt';

export type ShowcaseSceneId = 'rice' | 'mushroom' | 'profile';

interface EffectOption {
  id: PlaygroundEffectId;
  label: string;
  hint: string;
  bestFor: string;
}

const EFFECT_OPTIONS: EffectOption[] = [
  {
    id: 'ripple',
    label: '水波纹',
    hint: '点按任意位置，激起双层柔和水纹反馈',
    bestFor: '适合礼盒下单按钮、主推商品卡、活动报名入口',
  },
  {
    id: 'shine',
    label: '斜向高光扫过',
    hint: '丝滑光泽斜掠卡面，悬停时自动提速',
    bestFor: '适合精品礼盒、限量上新标签、会员卡面',
  },
  {
    id: 'beam',
    label: '光束描边',
    hint: '细锐流光沿卡片边缘匀速环绕，突出焦点',
    bestFor: '适合主推套餐、预约名片、重点公告卡片',
  },
  {
    id: 'aurora',
    label: '极光呼吸',
    hint: '三色柔光在背景里缓缓呼吸，不抢正文风头',
    bestFor: '适合品牌主页首屏、设计师介绍、温柔系礼盒',
  },
  {
    id: 'constellation',
    label: '星尘连线',
    hint: '移动手指或鼠标，微粒自动靠拢连线',
    bestFor: '适合科技展示、作品集封面、个人名片深色版',
  },
  {
    id: 'tilt',
    label: '倾斜镜面',
    hint: '悬停或拖动，卡片顺着指尖微倾并泛起高光',
    bestFor: '适合产品主图卡、个人名片、收藏级展示页',
  },
];

const SCENE_OPTIONS: { id: ShowcaseSceneId; label: string }[] = [
  { id: 'rice', label: '五常大米礼盒' },
  { id: 'mushroom', label: '山珍干货' },
  { id: 'profile', label: '个人名片' },
];

interface RipplePoint {
  id: number;
  x: number;
  y: number;
}

function ConstellationStageCanvas({
  active,
  pointer,
}: {
  active: boolean;
  pointer: { x: number; y: number; inside: boolean };
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef(pointer);
  pointerRef.current = pointer;
  const { shouldAnimate } = useRafVisibility(canvasRef, '100px');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, canvas.clientWidth || 320);
      const h = Math.max(180, canvas.clientHeight || 220);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let { w, h } = resize();
    const nodes = Array.from({ length: 24 }, (_, idx) => ({
      x: ((idx * 41) % 92 + 4) * (w / 100),
      y: ((idx * 29) % 86 + 7) * (h / 100),
      vx: ((idx % 5) - 2) * 0.22 + 0.09,
      vy: (((idx + 2) % 5) - 2) * 0.18 + 0.06,
      r: 1.5 + (idx % 3) * 0.65,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const p = pointerRef.current;
      const px = (p.x / 100) * w;
      const py = (p.y / 100) * h;

      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 86) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - d / 86) * 0.34})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (p.inside && active) {
          const dp = Math.hypot(a.x - px, a.y - py);
          if (dp < 115) {
            ctx.strokeStyle = `rgba(251, 191, 36, ${(1 - dp / 115) * 0.55})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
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
    const loop = () => {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 6 || n.x > w - 6) n.vx *= -1;
        if (n.y < 6 || n.y > h - 6) n.vy *= -1;
      }
      draw();
      rafId = window.requestAnimationFrame(loop);
    };
    const onResize = () => {
      const next = resize();
      w = next.w;
      h = next.h;
    };
    window.addEventListener('resize', onResize);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);
    };
  }, [active, shouldAnimate]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-90"
    />
  );
}

export function SkillHeroPlayground() {
  const [effect, setEffect] = useState<PlaygroundEffectId>('ripple');
  const [scene, setScene] = useState<ShowcaseSceneId>('rice');
  const [effectEnabled, setEffectEnabled] = useState(true);
  const [actionCount, setActionCount] = useState(0);
  const [ripples, setRipples] = useState<RipplePoint[]>([]);
  const [pointer, setPointer] = useState({ x: 58, y: 34, inside: false });

  const currentOption = EFFECT_OPTIONS.find((item) => item.id === effect) || EFFECT_OPTIONS[0];

  const triggerRipple = (clientX: number, clientY: number, el: HTMLElement) => {
    if (!effectEnabled) return;
    const rect = el.getBoundingClientRect();
    const x = Math.round(((clientX - rect.left) / Math.max(rect.width, 1)) * 100);
    const y = Math.round(((clientY - rect.top) / Math.max(rect.height, 1)) * 100);
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 1260);
  };

  const updatePointer = (clientX: number, clientY: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((clientX - rect.left) / Math.max(rect.width, 1)) * 100));
    const y = Math.max(0, Math.min(100, ((clientY - rect.top) / Math.max(rect.height, 1)) * 100));
    setPointer({ x, y, inside: true });
  };

  const tiltRx = effectEnabled && effect === 'tilt' && pointer.inside ? (50 - pointer.y) * 0.14 : 0;
  const tiltRy = effectEnabled && effect === 'tilt' && pointer.inside ? (pointer.x - 50) * 0.18 : 0;

  const fxClass = !effectEnabled || effect === 'constellation' ? '' : `skp-fx-${effect}`;
  const isBeam = effectEnabled && effect === 'beam';
  const isDarkScene = scene === 'profile' || effect === 'constellation' || (effect === 'aurora' && effectEnabled);

  const stageStyle = {
    '--skp-px': `${pointer.x}%`,
    '--skp-py': `${pointer.y}%`,
    '--skp-rx': `${tiltRx.toFixed(2)}deg`,
    '--skp-ry': `${tiltRy.toFixed(2)}deg`,
  } as React.CSSProperties;

  const renderCardBody = () => {
    if (scene === 'mushroom') {
      return (
        <div
          className={`relative z-10 p-5 sm:p-6 flex flex-col justify-between gap-4 min-h-[214px] ${
            isDarkScene
              ? 'bg-gradient-to-br from-[#111827] via-[#1B2432] to-[#131C28] text-slate-50'
              : 'bg-gradient-to-br from-[#FAF6EF] via-[#FFFFFF] to-[#F3ECDD] text-slate-900'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5 min-w-0">
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium w-fit ${
                  isDarkScene
                    ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30'
                    : 'bg-emerald-100 text-emerald-900'
                }`}
              >
                长白山林下采集 · 阳光自然晒干
              </span>
              <h3 className="text-lg sm:text-xl font-semibold tracking-tight leading-snug">
                山珍干货双拼礼袋
              </h3>
              <p
                className={`text-xs sm:text-sm leading-relaxed max-w-md ${
                  isDarkScene ? 'text-slate-300' : 'text-slate-600'
                }`}
              >
                秋木耳 200g + 干榛蘑 200g，无硫熏不掺碎，炖鸡煲汤一口山野清香。
              </p>
            </div>
            <div
              aria-hidden="true"
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border ${
                isDarkScene
                  ? 'bg-white/10 border-white/15'
                  : 'bg-emerald-600/10 border-emerald-600/20'
              }`}
            >
              🍄
            </div>
          </div>

          <div
            className={`pt-3 border-t flex flex-wrap items-center justify-between gap-3 ${
              isDarkScene ? 'border-white/12' : 'border-stone-900/10'
            }`}
          >
            <div className="flex items-baseline gap-1.5">
              <span className="text-xs opacity-70">产地直发</span>
              <span className="text-2xl font-bold tabular-nums">¥96</span>
              <span className="text-xs opacity-65">/ 袋（包邮）</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                triggerRipple(e.clientX, e.clientY, (e.currentTarget.closest('.skp-card-shell') as HTMLElement) || e.currentTarget);
                setActionCount((c) => c + 1);
              }}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all whitespace-nowrap shadow-sm"
            >
              {actionCount > 0 ? `已体验点击 (${actionCount})` : '点此试看下单反馈'}
            </button>
          </div>
        </div>
      );
    }

    if (scene === 'profile') {
      return (
        <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between gap-4 min-h-[214px] bg-gradient-to-br from-[#0F172A] via-[#17253B] to-[#0C1524] text-slate-50">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-400/35 flex items-center justify-center text-lg font-semibold text-sky-100 shrink-0"
            >
              林安
            </div>
            <div className="flex flex-col gap-0.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg sm:text-xl font-semibold tracking-tight leading-snug">
                  个人名片 · 林安
                </h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[11px] text-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                  本周可约
                </span>
              </div>
              <p className="text-xs sm:text-sm text-sky-200/80 truncate">
                独立视觉设计 · 品牌展示页 / 礼盒详情页定制
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-lg">
            专注把农特产、小店和个人作品做成一眼看懂、手机上好点好分享的质感页面。
          </p>

          <div className="pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
              <span className="px-2 py-0.5 rounded-md bg-white/8 border border-white/10">已交付 42 页</span>
              <span className="px-2 py-0.5 rounded-md bg-white/8 border border-white/10">哈尔滨 · 可远程</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                triggerRipple(e.clientX, e.clientY, (e.currentTarget.closest('.skp-card-shell') as HTMLElement) || e.currentTarget);
                setActionCount((c) => c + 1);
              }}
              className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all whitespace-nowrap shadow-sm"
            >
              {actionCount > 0 ? `已保存名片 (${actionCount})` : '点此保存联系'}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative z-10 p-5 sm:p-6 flex flex-col justify-between gap-4 min-h-[214px] ${
          isDarkScene
            ? 'bg-gradient-to-br from-[#121926] via-[#1C2434] to-[#111827] text-slate-50'
            : 'bg-gradient-to-br from-[#FFFDF7] via-[#FFFFFF] to-[#FEF4DC] text-slate-900'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1.5 min-w-0">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium w-fit ${
                isDarkScene
                  ? 'bg-amber-400/20 text-amber-200 border border-amber-300/30'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              当季新米 · 稻花香 2 号
            </span>
            <h3 className="text-lg sm:text-xl font-semibold tracking-tight leading-snug">
              五常大米礼盒（5kg）
            </h3>
            <p
              className={`text-xs sm:text-sm leading-relaxed max-w-md ${
                isDarkScene ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              核心产区黑土种植，真空手提礼盒装，开袋米香清甜，年节送礼体面耐看。
            </p>
          </div>
          <div
            aria-hidden="true"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border ${
              isDarkScene
                ? 'bg-white/10 border-white/15'
                : 'bg-amber-500/12 border-amber-500/25'
            }`}
          >
            🌾
          </div>
        </div>

        <div
          className={`pt-3 border-t flex flex-wrap items-center justify-between gap-3 ${
            isDarkScene ? 'border-white/12' : 'border-amber-950/10'
          }`}
        >
          <div className="flex items-baseline gap-1.5">
            <span className="text-xs opacity-70">礼盒价</span>
            <span className="text-2xl font-bold tabular-nums">¥128</span>
            <span className="text-xs opacity-65">/ 盒（10 斤）</span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              triggerRipple(e.clientX, e.clientY, (e.currentTarget.closest('.skp-card-shell') as HTMLElement) || e.currentTarget);
              setActionCount((c) => c + 1);
            }}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 active:scale-[0.98] text-white text-xs sm:text-sm font-medium transition-all whitespace-nowrap shadow-sm"
          >
            {actionCount > 0 ? `已体验点击 (${actionCount})` : '点此试看下单反馈'}
          </button>
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="3 秒能玩的效果体验台"
      className="skp-stage rounded-2xl border border-slate-200/90 bg-gradient-to-b from-[#0F172A] to-[#111C31] text-white p-4 sm:p-6 shadow-[0_12px_36px_rgba(15,23,42,0.14)] flex flex-col gap-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/35 text-[11px] font-medium text-sky-200">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" aria-hidden="true" />
              3 秒能玩
            </span>
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white">
              效果体验台 · 点一下就能看懂差别
            </h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {currentOption.hint} · {currentOption.bestFor}
          </p>
        </div>

        <div
          role="group"
          aria-label="有特效与无特效对比开关"
          className="inline-flex self-start sm:self-center p-0.5 rounded-full bg-white/10 border border-white/15 shrink-0"
        >
          <button
            type="button"
            onClick={() => setEffectEnabled(true)}
            aria-pressed={effectEnabled}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              effectEnabled
                ? 'bg-sky-500 text-white shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            有特效
          </button>
          <button
            type="button"
            onClick={() => setEffectEnabled(false)}
            aria-pressed={!effectEnabled}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              !effectEnabled
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            无特效
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="skp-pills-row" role="tablist" aria-label="选择 6 款代表效果">
          {EFFECT_OPTIONS.map((opt) => {
            const active = effect === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setEffect(opt.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap border ${
                  active
                    ? 'bg-white text-slate-950 border-white shadow-sm'
                    : 'bg-white/6 text-slate-200 border-white/12 hover:bg-white/14'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`skp-card-shell cursor-pointer select-none border ${
          effectEnabled && effect === 'beam'
            ? 'border-transparent'
            : 'border-white/15'
        } ${fxClass}`}
        style={stageStyle}
        onClick={(e) => triggerRipple(e.clientX, e.clientY, e.currentTarget)}
        onMouseMove={(e) => updatePointer(e.clientX, e.clientY, e.currentTarget)}
        onMouseLeave={() => setPointer((p) => ({ ...p, inside: false }))}
        onTouchStart={(e) => {
          const touch = e.touches[0];
          if (touch) {
            updatePointer(touch.clientX, touch.clientY, e.currentTarget);
            triggerRipple(touch.clientX, touch.clientY, e.currentTarget);
          }
        }}
        onTouchMove={(e) => {
          const touch = e.touches[0];
          if (touch) {
            updatePointer(touch.clientX, touch.clientY, e.currentTarget);
          }
        }}
        onTouchEnd={() => setPointer((p) => ({ ...p, inside: false }))}
      >
        {isBeam ? (
          <div className="skp-beam-body">
            {effectEnabled && effect === 'constellation' && (
              <ConstellationStageCanvas active={effectEnabled} pointer={pointer} />
            )}
            {renderCardBody()}
          </div>
        ) : (
          <>
            {effectEnabled && effect === 'constellation' && (
              <ConstellationStageCanvas active={effectEnabled} pointer={pointer} />
            )}
            {renderCardBody()}
          </>
        )}

        {effectEnabled &&
          ripples.map((r) => (
            <React.Fragment key={r.id}>
              <span
                aria-hidden="true"
                className="skp-ripple-ring"
                style={{ left: `${r.x}%`, top: `${r.y}%` }}
              />
              <span
                aria-hidden="true"
                className="skp-ripple-ring-outer"
                style={{ left: `${r.x}%`, top: `${r.y}%` }}
              />
            </React.Fragment>
          ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">切换卖货场景：</span>
          <div className="inline-flex flex-wrap gap-1.5" role="group" aria-label="切换展示场景">
            {SCENE_OPTIONS.map((item) => {
              const active = scene === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScene(item.id)}
                  aria-pressed={active}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/10 text-slate-200 hover:bg-white/18'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
        <span className="text-[11px] text-slate-400">
          {effectEnabled ? '在卡片上点按、悬停或轻拖试试' : '当前已关闭特效，可点右上角「有特效」对比'}
        </span>
      </div>
    </section>
  );
}

export default SkillHeroPlayground;
