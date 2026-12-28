import React, { useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import './skillSceneStyles.css';

type SceneEffectClass =
  | 'ripple'
  | 'shine'
  | 'beam'
  | 'aurora'
  | 'tilt'
  | 'shimmer'
  | 'constellation';

const CONSTELLATION_KINDS = new Set([
  'constellation',
  'meteors',
  'confetti',
  'matrix-rain',
  'sonar-radar',
  'wave-dots',
  'audio-eq-ring',
  'starfield-warp',
  'repulsion-dust',
  'winter-frost',
]);

const RIPPLE_KINDS = new Set([
  'water-ripple',
  'button-ripple',
  'liquid-button',
  'magnetic-btn',
  'morph-icon',
  'spring-tooltip',
  'copy-morph',
  'elastic-accordion',
]);

const BEAM_KINDS = new Set([
  'beam',
  'conic-border',
  'moving-border',
  'orbiting',
  'retro-grid',
  'grid-pulse',
  'radial-dot-fade',
]);

const AURORA_KINDS = new Set([
  'aurora',
  'lamp',
  'glass',
  'hologram',
  'gradient-text-flow',
  'film-grain',
  'context',
  'security',
]);

const TILT_KINDS = new Set([
  '3d-depth',
  'dock',
  'parallax-layers',
  'sticky-stack',
  'velocity-skew',
  'bento-grid',
  'split-compare',
]);

function resolveSceneEffect(demoKind: string): SceneEffectClass {
  if (CONSTELLATION_KINDS.has(demoKind)) return 'constellation';
  if (RIPPLE_KINDS.has(demoKind)) return 'ripple';
  if (BEAM_KINDS.has(demoKind)) return 'beam';
  if (AURORA_KINDS.has(demoKind)) return 'aurora';
  if (TILT_KINDS.has(demoKind)) return 'tilt';
  if (demoKind === 'shine-button' || demoKind === 'shiny-text') return 'shine';
  return 'shimmer';
}

function getEffectLabel(effect: SceneEffectClass): string {
  switch (effect) {
    case 'ripple':
      return '点击水波纹反馈';
    case 'beam':
      return '流光描边聚光';
    case 'aurora':
      return '柔光极光呼吸';
    case 'tilt':
      return '微倾光泽层次';
    case 'shine':
      return '斜向高光扫掠';
    case 'constellation':
      return '星点微粒动态背景';
    default:
      return '细腻微光过渡';
  }
}

function MiniParticleCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate } = useRafVisibility(canvasRef, '80px');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 260;
    const height = canvas.clientHeight || 156;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const nodes = Array.from({ length: 16 }, (_, i) => ({
      x: ((i * 53) % 90 + 5) * (width / 100),
      y: ((i * 37) % 82 + 9) * (height / 100),
      vx: ((i % 3) - 1) * 0.28 + 0.08,
      vy: (((i + 1) % 3) - 1) * 0.22 + 0.06,
      r: 1.5 + (i % 2) * 0.8,
    }));

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 68) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - dist / 68) * 0.35})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      for (const n of nodes) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.82)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (!active || !shouldAnimate) {
      drawFrame();
      return;
    }

    let rafId = 0;
    const step = () => {
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 4 || n.x > width - 4) n.vx *= -1;
        if (n.y < 4 || n.y > height - 4) n.vy *= -1;
      }
      drawFrame();
      rafId = window.requestAnimationFrame(step);
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, shouldAnimate]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-80"
    />
  );
}

interface RippleMark {
  id: number;
  x: number;
  y: number;
}

export function SkillRealScenePreview({
  demoKind,
  effectEnabled,
}: {
  demoKind: string;
  effectEnabled: boolean;
}) {
  const effect = resolveSceneEffect(demoKind);
  const [riceOrderCount, setRiceOrderCount] = useState(0);
  const [ripples, setRipples] = useState<RippleMark[]>([]);
  const [cardSaved, setCardSaved] = useState(false);
  const [tilt, setTilt] = useState<{ x: number; y: number; rx: number; ry: number }>({
    x: 0,
    y: 0,
    rx: 60,
    ry: 35,
  });

  const spawnRipple = (e: React.MouseEvent<HTMLElement>) => {
    if (!effectEnabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100);
    const y = Math.round(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100);
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  const handleTiltMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!effectEnabled || effect !== 'tilt') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
    setTilt({
      x: (0.5 - py) * 7,
      y: (px - 0.5) * 9,
      rx: Math.round(px * 100),
      ry: Math.round(py * 100),
    });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0, rx: 60, ry: 35 });

  const effectClass =
    !effectEnabled || effect === 'constellation' ? '' : `sk-scene-${effect}`;

  const styleVars =
    effectEnabled && effect === 'tilt'
      ? ({
          '--sk-tx': `${tilt.x}deg`,
          '--sk-ty': `${tilt.y}deg`,
          '--sk-rx': `${tilt.rx}%`,
          '--sk-ry': `${tilt.ry}%`,
        } as React.CSSProperties)
      : undefined;

  const isBeam = effectEnabled && effect === 'beam';

  const riceInner = (
    <div
      className="relative z-10 p-4 flex flex-col justify-between gap-3 h-full bg-gradient-to-br from-[#FFFDF7] to-[#FEF7E6]"
    >
      {effectEnabled && effect === 'constellation' && <MiniParticleCanvas active />}
      <div className="relative z-10 flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800 w-fit">
            当季新米 · 产地直发
          </span>
          <h4 className="text-[15px] font-semibold text-slate-900 leading-snug">
            五常大米礼盒
          </h4>
          <p className="text-xs text-slate-600 leading-relaxed">
            5kg 真空礼盒装，稻花香 2 号，适合年节送礼与家庭常备。
          </p>
        </div>
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-lg shrink-0"
        >
          🌾
        </div>
      </div>

      <div className="relative z-10 pt-2 border-t border-amber-900/10 flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-1">
          <span className="text-xs text-amber-900/70">¥</span>
          <span className="text-lg font-bold text-slate-900 tabular-nums">128</span>
          <span className="text-[11px] text-slate-500">/ 盒</span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            spawnRipple(e);
            setRiceOrderCount((c) => c + 1);
          }}
          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          {riceOrderCount > 0 ? `已体验点击 (${riceOrderCount})` : '点击体验下单'}
        </button>
      </div>
    </div>
  );

  const profileInner = (
    <div className="relative z-10 p-4 flex flex-col justify-between gap-3 h-full bg-gradient-to-br from-[#0F172A] via-[#17253B] to-[#0D1A2B]">
      {effectEnabled && effect === 'constellation' && <MiniParticleCanvas active />}
      <div className="relative z-10 flex items-center gap-3">
        <div
          aria-hidden="true"
          className="w-11 h-11 rounded-full bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sm font-semibold text-sky-200 shrink-0"
        >
          林
        </div>
        <div className="flex flex-col min-w-0">
          <h4 className="text-[15px] font-semibold text-white leading-snug truncate">
            个人名片 · 林安
          </h4>
          <span className="text-xs text-sky-200/80 truncate">
            独立设计师 · 品牌与网页视觉
          </span>
        </div>
      </div>

      <p className="relative z-10 text-xs text-slate-300 leading-relaxed">
        专注帮小店与创作者做出干净耐看、能直接带来咨询的展示页。
      </p>

      <div className="relative z-10 pt-2 border-t border-white/10 flex items-center justify-between gap-2">
        <span className="text-[11px] text-emerald-300 inline-flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
          本周可约沟通
        </span>
        <button
          type="button"
          onClick={(e) => {
            spawnRipple(e);
            setCardSaved((v) => !v);
          }}
          className="px-3 py-1.5 rounded-lg bg-white/12 hover:bg-white/20 border border-white/20 text-white text-xs font-medium transition-colors whitespace-nowrap"
        >
          {cardSaved ? '已保存名片' : '保存联系'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-2.5 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-xs text-slate-300">
          {effectEnabled ? `当前叠加：${getEffectLabel(effect)}` : '当前为无特效的纯静态对比画面'}
        </span>
        <span className="text-[11px] text-slate-400">
          {effectEnabled ? '点按卡片按钮即可感受反馈' : '切换到「有特效」查看前后差异'}
        </span>
      </div>

      <div className="sk-scene-grid">
        <div
          className={`sk-scene-card ${effectClass}`}
          style={styleVars}
          onClick={spawnRipple}
          onMouseMove={handleTiltMove}
          onMouseLeave={resetTilt}
        >
          {isBeam ? <div className="sk-scene-beam-inner">{riceInner}</div> : riceInner}
          {effectEnabled &&
            ripples.map((r) => (
              <span
                key={r.id}
                aria-hidden="true"
                className="sk-ripple-dot"
                style={{ left: `${r.x}%`, top: `${r.y}%` }}
              />
            ))}
        </div>

        <div
          className={`sk-scene-card sk-scene-card-dark ${effectClass}`}
          style={styleVars}
          onClick={spawnRipple}
          onMouseMove={handleTiltMove}
          onMouseLeave={resetTilt}
        >
          {isBeam ? <div className="sk-scene-beam-inner">{profileInner}</div> : profileInner}
        </div>
      </div>
    </div>
  );
}
