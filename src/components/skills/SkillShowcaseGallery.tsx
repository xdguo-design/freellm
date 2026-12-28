import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';

export type GallerySceneId =
  | 'rice'
  | 'mushroom'
  | 'profile'
  | 'coffee'
  | 'homestay'
  | 'market-poster';

export type GalleryEffectId =
  | 'ripple'
  | 'shine'
  | 'beam'
  | 'aurora'
  | 'constellation'
  | 'tilt';

interface SceneMeta {
  id: GallerySceneId;
  label: string;
  badge: string;
  title: string;
  desc: string;
  priceLabel: string;
  priceValue: string;
  priceUnit: string;
  cta: string;
  emoji: string;
  lightClass: string;
  darkClass: string;
  pillLight: string;
  pillDark: string;
  btnClass: string;
}

interface EffectMeta {
  id: GalleryEffectId;
  label: string;
  tip: string;
  promptHint: string;
}

const SCENES: SceneMeta[] = [
  {
    id: 'rice',
    label: '五常大米礼盒',
    badge: '当季新米 · 稻花香 2 号',
    title: '五常大米礼盒（5kg）',
    desc: '核心产区黑土种植，真空手提礼盒装，开袋米香清甜，年节送礼体面耐看。',
    priceLabel: '礼盒价',
    priceValue: '¥128',
    priceUnit: '/ 盒（10 斤）',
    cta: '点击试看下单',
    emoji: '🌾',
    lightClass: 'bg-gradient-to-br from-[#FFFDF7] via-[#FFFFFF] to-[#FEF4DC] text-slate-900',
    darkClass: 'bg-gradient-to-br from-[#141C29] via-[#1E2738] to-[#111827] text-slate-50',
    pillLight: 'bg-amber-100 text-amber-900',
    pillDark: 'bg-amber-400/20 text-amber-200 border border-amber-300/30',
    btnClass: 'bg-amber-600 hover:bg-amber-700 text-white',
  },
  {
    id: 'mushroom',
    label: '山珍干货',
    badge: '长白山林下采集 · 阳光晒干',
    title: '山珍干货双拼礼袋',
    desc: '秋木耳 200g 加干榛蘑 200g，无硫熏不掺碎，炖鸡煲汤一口山野清香。',
    priceLabel: '产地直发',
    priceValue: '¥96',
    priceUnit: '/ 袋（包邮）',
    cta: '点击试看下单',
    emoji: '🍄',
    lightClass: 'bg-gradient-to-br from-[#FAF6EF] via-[#FFFFFF] to-[#F3ECDD] text-slate-900',
    darkClass: 'bg-gradient-to-br from-[#101C18] via-[#162922] to-[#0E1815] text-emerald-50',
    pillLight: 'bg-emerald-100 text-emerald-900',
    pillDark: 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/30',
    btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  {
    id: 'profile',
    label: '个人名片',
    badge: '本周可约 · 已交付 42 页',
    title: '个人名片 · 林安',
    desc: '独立视觉设计师，专注把农特产、小店和个人作品做成一眼看懂的质感页面。',
    priceLabel: '服务地点',
    priceValue: '哈尔滨',
    priceUnit: '· 全国可远程',
    cta: '保存联系方式',
    emoji: '林',
    lightClass: 'bg-gradient-to-br from-[#0F172A] via-[#17253B] to-[#0C1524] text-slate-50',
    darkClass: 'bg-gradient-to-br from-[#0F172A] via-[#17253B] to-[#0C1524] text-slate-50',
    pillLight: 'bg-sky-500/20 text-sky-200 border border-sky-400/30',
    pillDark: 'bg-sky-500/20 text-sky-200 border border-sky-400/30',
    btnClass: 'bg-sky-500 hover:bg-sky-400 text-white',
  },
  {
    id: 'coffee',
    label: '街坊手冲咖啡',
    badge: '现磨现冲 · 08:30 开门',
    title: '街坊手冲咖啡',
    desc: '当日中度烘焙埃塞耶加雪菲，自带杯立减 3 元，窗边留有安静看书木桌。',
    priceLabel: '手冲单杯',
    priceValue: '¥24',
    priceUnit: '热 / 冰同价',
    cta: '到店提前点单',
    emoji: '☕',
    lightClass: 'bg-gradient-to-br from-[#FDF8F1] via-[#FFFFFF] to-[#F4E9DB] text-stone-900',
    darkClass: 'bg-gradient-to-br from-[#231914] via-[#31221A] to-[#1E1510] text-amber-50',
    pillLight: 'bg-amber-900/10 text-amber-900',
    pillDark: 'bg-amber-400/20 text-amber-200 border border-amber-300/30',
    btnClass: 'bg-amber-800 hover:bg-amber-900 text-white',
  },
  {
    id: 'homestay',
    label: '雪乡火炕农家院',
    badge: '冬季暖炕 · 含早晚家常菜',
    title: '雪乡火炕农家院',
    desc: '独立卫浴 24 小时热水，推窗即见厚雪屋檐；晚间铁锅炖大鹅，适合一家三口。',
    priceLabel: '整间每晚',
    priceValue: '¥380',
    priceUnit: '可住 3–4 人',
    cta: '查看空房档期',
    emoji: '❄️',
    lightClass: 'bg-gradient-to-br from-[#0F1B2D] via-[#172840] to-[#1D3552] text-slate-50',
    darkClass: 'bg-gradient-to-br from-[#0F1B2D] via-[#172840] to-[#1D3552] text-slate-50',
    pillLight: 'bg-sky-500/20 text-sky-100 border border-sky-400/35',
    pillDark: 'bg-sky-500/20 text-sky-100 border border-sky-400/35',
    btnClass: 'bg-sky-500 hover:bg-sky-400 text-white',
  },
  {
    id: 'market-poster',
    label: '周末市集活动海报',
    badge: '本周六 · 10:00–17:30 · 免门票',
    title: '周末市集活动海报',
    desc: '28 位本地手作人与烘焙摊主到场，设热红酒体验角与旧书漂流站。',
    priceLabel: '活动地点',
    priceValue: '河畔广场',
    priceUnit: '东侧草坪',
    cta: '领取活动提醒',
    emoji: '🎪',
    lightClass: 'bg-gradient-to-br from-[#2C1628] via-[#3F1F2E] to-[#1E1422] text-rose-50',
    darkClass: 'bg-gradient-to-br from-[#2C1628] via-[#3F1F2E] to-[#1E1422] text-rose-50',
    pillLight: 'bg-amber-400/20 text-amber-200 border border-amber-300/35',
    pillDark: 'bg-amber-400/20 text-amber-200 border border-amber-300/35',
    btnClass: 'bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold',
  },
];

const EFFECTS: EffectMeta[] = [
  {
    id: 'ripple',
    label: '水波纹',
    tip: '柔和扩圈光晕，提升点击确定感',
    promptHint: '柔和扩圈水波纹反馈，只在点击或轻呼吸时触发，避免遮挡文字',
  },
  {
    id: 'shine',
    label: '斜向高光扫过',
    tip: '丝滑光泽斜掠卡面，礼盒质感立显',
    promptHint: '低频斜向高光扫过效果，每 3–4 秒轻轻掠过一次，保持耐看克制',
  },
  {
    id: 'beam',
    label: '光束描边',
    tip: '细锐流光沿边缘匀速环绕，一眼抓住焦点',
    promptHint: '2px 细锐旋转光束描边，配色克制，仅用于当前主推卡片',
  },
  {
    id: 'aurora',
    label: '极光呼吸',
    tip: '三色柔光在底层缓缓呼吸，温柔不刺眼',
    promptHint: '三色柔光极光背景缓慢呼吸过渡，正文保持高对比度清晰可读',
  },
  {
    id: 'constellation',
    label: '星尘连线',
    tip: '轻盈星点微粒缓慢连线，离开屏幕自动暂停',
    promptHint: '低密度星尘微粒连线画布，并在离开视口与减弱动画时自动暂停',
  },
  {
    id: 'tilt',
    label: '倾斜镜面',
    tip: '顺着指针微倾并泛起高光，立体层次更自然',
    promptHint: '细腻 3D 微倾镜面高光，手机端保持柔和回弹，不引起页面晃动',
  },
];

const SNAP_POINTS = [
  { value: 0, label: '0% 全静态' },
  { value: 50, label: '50% 对半看' },
  { value: 100, label: '100% 全特效' },
];

const GALLERY_CSS = `
.sg-shell{position:relative;width:100%;max-width:100%;overflow:hidden;border-radius:1.25rem;box-sizing:border-box}
.sg-slider{position:relative;width:100%;overflow:hidden;border-radius:1.05rem;user-select:none;-webkit-user-select:none;touch-action:pan-y}
.sg-after{position:absolute;inset:0;z-index:2;pointer-events:none;will-change:clip-path}
.sg-line{position:absolute;top:0;bottom:0;width:2px;transform:translateX(-50%);z-index:10;pointer-events:none;background:linear-gradient(to bottom,rgba(255,255,255,.3),rgba(255,255,255,.96) 24%,rgba(56,189,248,.96) 50%,rgba(255,255,255,.96) 76%,rgba(255,255,255,.3));box-shadow:0 0 12px rgba(15,23,42,.36)}
.sg-handle{position:absolute;top:50%;transform:translate(-50%,-50%);z-index:15;width:40px;height:40px;border-radius:9999px;display:inline-flex;align-items:center;justify-content:center;cursor:ew-resize;color:#0f172a;background:rgba(255,255,255,.92);border:1.5px solid #fff;box-shadow:0 6px 20px rgba(15,23,42,.28),0 0 0 3px rgba(56,189,248,.3)}
.sg-badge{position:absolute;top:.65rem;z-index:12;pointer-events:none;padding:.2rem .6rem;border-radius:9999px;font-size:11px;font-weight:600;line-height:1.1;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.sg-fx-ripple::after{content:'';position:absolute;inset:-14%;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(56,189,248,.3) 0%,rgba(125,211,252,.1) 28%,transparent 60%);animation:sgRipple 3.6s ease-out infinite;will-change:transform,opacity;z-index:3}
@keyframes sgRipple{0%{transform:scale(.72);opacity:.85}72%{transform:scale(1.26);opacity:.12}100%{transform:scale(1.36);opacity:0}}
.sg-fx-shine::before{content:'';position:absolute;top:-45%;left:-82%;width:48%;height:190%;pointer-events:none;background:linear-gradient(114deg,transparent 0%,rgba(255,255,255,.08) 30%,rgba(255,255,255,.52) 50%,rgba(255,255,255,.08) 70%,transparent 100%);transform:translateX(0) rotate(14deg);animation:sgShine 3.4s cubic-bezier(.4,0,.2,1) infinite;will-change:transform;z-index:4}
@keyframes sgShine{0%,16%{transform:translateX(-16%) rotate(14deg)}62%,100%{transform:translateX(470%) rotate(14deg)}}
.sg-fx-beam{padding:2px;background:transparent}
.sg-fx-beam::before{content:'';position:absolute;inset:-65%;pointer-events:none;background:conic-gradient(from 0deg,rgba(148,163,184,.14) 0deg,rgba(148,163,184,.14) 244deg,#38bdf8 292deg,#fbbf24 328deg,#34d399 352deg,rgba(148,163,184,.14) 360deg);animation:sgSpin 4s linear infinite;will-change:transform;z-index:0}
.sg-beam-inner{position:relative;z-index:1;border-radius:calc(1.05rem - 2px);overflow:hidden;width:100%;height:100%}
@keyframes sgSpin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
.sg-fx-aurora::before{content:'';position:absolute;inset:-28%;pointer-events:none;background:radial-gradient(circle at 18% 24%,rgba(56,189,248,.34),transparent 46%),radial-gradient(circle at 82% 28%,rgba(168,85,247,.26),transparent 48%),radial-gradient(circle at 50% 88%,rgba(16,185,129,.28),transparent 52%);filter:blur(8px);animation:sgAurora 6.4s ease-in-out infinite alternate;will-change:transform,opacity;z-index:2}
@keyframes sgAurora{0%{transform:translate3d(-4%,-2%,0) scale(1);opacity:.72}100%{transform:translate3d(5%,3%,0) scale(1.08);opacity:.96}}
.sg-fx-tilt::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 68% 24%,rgba(255,255,255,.42) 0%,rgba(255,255,255,.1) 34%,transparent 62%);mix-blend-mode:soft-light;z-index:4}
@media (max-width:480px){.sg-handle{width:36px;height:36px}}
@media (prefers-reduced-motion:reduce){.sg-fx-ripple::after,.sg-fx-shine::before,.sg-fx-beam::before,.sg-fx-aurora::before{animation:none!important}}
`;

function ConstellationOverlay({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef, '80px');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(240, canvas.clientWidth || 340);
    const h = Math.max(180, canvas.clientHeight || 220);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodes = Array.from({ length: 20 }, (_, i) => ({
      x: ((i * 43) % 92 + 4) * (w / 100),
      y: ((i * 29) % 84 + 8) * (h / 100),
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
          if (d < 82) {
            ctx.strokeStyle = `rgba(186, 230, 253, ${(1 - d / 82) * 0.36})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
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
      className="pointer-events-none absolute inset-0 w-full h-full z-10 opacity-90"
    />
  );
}

function SceneCardSurface({
  scene,
  effect,
  withEffect,
}: {
  scene: SceneMeta;
  effect: GalleryEffectId;
  withEffect: boolean;
}) {
  const useDark =
    scene.id === 'profile' ||
    scene.id === 'homestay' ||
    scene.id === 'market-poster' ||
    (withEffect && (effect === 'aurora' || effect === 'constellation'));

  const isBeam = withEffect && effect === 'beam';
  const fxClass = !withEffect || effect === 'constellation' ? '' : `sg-fx-${effect}`;

  const body = (
    <div
      className={`relative z-10 p-5 sm:p-6 min-h-[224px] flex flex-col justify-between gap-4 ${
        useDark ? scene.darkClass : scene.lightClass
      }`}
    >
      {withEffect && effect === 'constellation' && <ConstellationOverlay active />}
      <div className="relative z-20 flex items-start justify-between gap-3 pt-5">
        <div className="flex flex-col gap-1.5 min-w-0">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium w-fit ${
              useDark ? scene.pillDark : scene.pillLight
            }`}
          >
            {scene.badge}
          </span>
          <h3 className="text-lg sm:text-xl font-semibold tracking-tight leading-snug">
            {scene.title}
          </h3>
          <p className={`text-xs sm:text-sm leading-relaxed max-w-md ${useDark ? 'text-slate-200/85' : 'text-slate-600'}`}>
            {scene.desc}
          </p>
        </div>
        <div
          aria-hidden="true"
          className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 border ${
            useDark ? 'bg-white/10 border-white/15' : 'bg-black/5 border-black/10'
          }`}
        >
          {scene.emoji}
        </div>
      </div>

      <div
        className={`relative z-20 pt-3 border-t flex flex-wrap items-center justify-between gap-3 ${
          useDark ? 'border-white/12' : 'border-slate-900/10'
        }`}
      >
        <div className="flex items-baseline gap-1.5">
          <span className="text-xs opacity-70">{scene.priceLabel}</span>
          <span className="text-xl sm:text-2xl font-bold tabular-nums">{scene.priceValue}</span>
          <span className="text-xs opacity-65">{scene.priceUnit}</span>
        </div>
        <span
          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap ${scene.btnClass}`}
        >
          {scene.cta}
        </span>
      </div>
    </div>
  );

  return (
    <div className={`relative w-full overflow-hidden rounded-[1.05rem] ${fxClass}`}>
      {isBeam ? <div className="sg-beam-inner">{body}</div> : body}
    </div>
  );
}

/**
 * One-line drop-in showcase gallery:
 *   <SkillShowcaseGallery />
 * Works in SkillsView.tsx or HomeView.tsx with zero extra props required.
 */
export function SkillShowcaseGallery({
  initialScene = 'rice',
  initialEffect = 'shine',
}: {
  initialScene?: GallerySceneId;
  initialEffect?: GalleryEffectId;
}) {
  const [sceneId, setSceneId] = useState<GallerySceneId>(initialScene);
  const [effectId, setEffectId] = useState<GalleryEffectId>(initialEffect);
  const [percent, setPercent] = useState(50);
  const [copied, setCopied] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const scene = useMemo(() => SCENES.find((s) => s.id === sceneId) || SCENES[0], [sceneId]);
  const effect = useMemo(() => EFFECTS.find((e) => e.id === effectId) || EFFECTS[0], [effectId]);

  const chinesePrompt = useMemo(
    () =>
      `请帮我为「${scene.title}」这张卡片加上「${effect.label}」效果。要求：${effect.promptHint}；适配 390px 手机屏幕且不出现横向滚动条；在系统开启减弱动画时自动停用动态效果。`,
    [scene.title, effect.label, effect.promptHint]
  );

  const updateFromClientX = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / Math.max(rect.width, 1)) * 100)));
    setPercent(next);
  }, []);

  const copyPrompt = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(chinesePrompt).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section
      aria-label="6 场景动效对比综合画廊"
      className="sg-shell border border-slate-200/90 bg-gradient-to-b from-[#0F172A] to-[#111C31] text-white p-4 sm:p-6 shadow-[0_14px_40px_rgba(15,23,42,0.16)] flex flex-col gap-4"
    >
      <style>{GALLERY_CSS}</style>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/35 text-[11px] font-medium text-sky-200">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" aria-hidden="true" />
              3 秒看懂差别
            </span>
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-white">
              真实卖货场景 · 左右拖拽对比画廊
            </h2>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {effect.tip} · 拖动中间白线，一眼对比纯静态原版与加特效后的视觉差异
          </p>
        </div>

        <button
          type="button"
          onClick={copyPrompt}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <span>{copied ? '已复制提示词' : '一键复制给 AI 的提示词'}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="选择真实场景">
        <span className="text-[11px] text-slate-400 mr-1">场景：</span>
        {SCENES.map((item) => {
          const active = item.id === sceneId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSceneId(item.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap border ${
                active
                  ? 'bg-white text-slate-950 border-white shadow-sm'
                  : 'bg-white/8 text-slate-200 border-white/12 hover:bg-white/16'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="选择动效风格">
        <span className="text-[11px] text-slate-400 mr-1">效果：</span>
        {EFFECTS.map((item) => {
          const active = item.id === effectId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setEffectId(item.id)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap border ${
                active
                  ? 'bg-sky-500 text-white border-sky-400 shadow-sm'
                  : 'bg-white/6 text-slate-200 border-white/12 hover:bg-white/14'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        ref={trackRef}
        className="sg-slider border border-white/15 bg-slate-950/30"
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
      >
        <div className="relative z-10 w-full">
          <SceneCardSurface scene={scene} effect={effectId} withEffect={false} />
        </div>

        <div
          className="sg-after"
          style={{ clipPath: `inset(0 0 0 ${percent}%)` }}
          aria-hidden="true"
        >
          <SceneCardSurface scene={scene} effect={effectId} withEffect />
        </div>

        <span className="sg-badge left-2.5 bg-slate-900/75 text-slate-100 border border-white/15">
          纯静态原版
        </span>
        <span className="sg-badge right-2.5 bg-sky-500/90 text-white border border-sky-200/40">
          加「{effect.label}」后
        </span>

        <div className="sg-line" style={{ left: `${percent}%` }} aria-hidden="true" />
        <button
          type="button"
          role="slider"
          aria-label="左右拖拽对比纯静态与加特效后的效果"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') {
              e.preventDefault();
              setPercent((p) => Math.max(0, p - (e.shiftKey ? 10 : 4)));
            } else if (e.key === 'ArrowRight') {
              e.preventDefault();
              setPercent((p) => Math.min(100, p + (e.shiftKey ? 10 : 4)));
            }
          }}
          className="sg-handle"
          style={{ left: `${percent}%` }}
        >
          <span aria-hidden="true" className="text-xs font-bold leading-none">
            ↔
          </span>
        </button>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex flex-wrap items-center gap-1.5" role="group" aria-label="快捷对比位置">
            {SNAP_POINTS.map((snap) => (
              <button
                key={snap.value}
                type="button"
                aria-pressed={percent === snap.value}
                onClick={() => setPercent(snap.value)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap border ${
                  percent === snap.value
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-white/8 text-slate-200 border-white/15 hover:bg-white/16'
                }`}
              >
                {snap.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] text-slate-400 tabular-nums">
            当前分割线：{percent}%
          </span>
        </div>

        <div className="rounded-xl bg-white/6 border border-white/10 px-3.5 py-2.5 text-xs text-slate-200 leading-relaxed">
          <span className="text-amber-300 font-medium mr-1.5">给 AI 的中文提示词：</span>
          {chinesePrompt}
        </div>
      </div>
    </section>
  );
}

export default SkillShowcaseGallery;
