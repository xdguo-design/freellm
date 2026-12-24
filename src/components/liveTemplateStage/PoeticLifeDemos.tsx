import React, { useEffect, useRef, useState } from 'react';
import imgDawnSweeper from '../../assets/images/poetic-dawn-sweeper.webp';
import imgSnowClearing from '../../assets/images/poetic-snow-clearing.webp';
import { useRafVisibility } from '../../hooks/useRafVisibility';

interface GinkgoLeaf {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  swayPhase: number;
  swayAmp: number;
  alpha: number;
  hue: string;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
}

interface BreathPuff {
  originX: number;
  originY: number;
  cycleOffset: number;
  driftX: number;
  scale: number;
}

function drawGinkgoLeaf(ctx: CanvasRenderingContext2D, leaf: GinkgoLeaf) {
  ctx.save();
  ctx.translate(leaf.x, leaf.y);
  ctx.rotate(leaf.rot);
  ctx.globalAlpha = leaf.alpha;
  ctx.fillStyle = leaf.hue;
  ctx.beginPath();
  // Fan-shaped ginkgo silhouette with subtle center notch
  const s = leaf.size;
  ctx.moveTo(0, s * 0.45);
  ctx.quadraticCurveTo(-s * 0.9, -s * 0.1, -s * 0.72, -s * 0.62);
  ctx.quadraticCurveTo(-s * 0.28, -s * 0.85, -s * 0.06, -s * 0.46);
  ctx.lineTo(0, -s * 0.34);
  ctx.lineTo(s * 0.06, -s * 0.46);
  ctx.quadraticCurveTo(s * 0.28, -s * 0.85, s * 0.72, -s * 0.62);
  ctx.quadraticCurveTo(s * 0.9, -s * 0.1, 0, s * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 82, 24, 0.45)';
  ctx.lineWidth = Math.max(0.6, s * 0.06);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.lineTo(0, s * 0.92);
  ctx.stroke();
  ctx.restore();
}

export function PoeticDawnSweeperDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gustRef = useRef<number>(0);
  const [paused, setPaused] = useState(false);
  const [mistLevel, setMistLevel] = useState<'gentle' | 'rich'>('gentle');
  const { shouldAnimate, reducedMotion } = useRafVisibility(wrapRef);

  const isRunning = shouldAnimate && !paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const colors = ['#E8B93C', '#F2CC5B', '#D99B26', '#C9851E', '#F5D87A'];
    const leafCount = deviceMode === 'mobile' ? 16 : 26;
    const leaves: GinkgoLeaf[] = Array.from({ length: leafCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: 0.25 + Math.random() * 0.45,
      vy: 0.35 + Math.random() * 0.65,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.035,
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: 0.45 + Math.random() * 0.9,
      alpha: 0.62 + Math.random() * 0.32,
      hue: colors[Math.floor(Math.random() * colors.length)],
    }));

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Diagonal morning mist god-rays from upper left
      const beamAlphaBase = mistLevel === 'rich' ? 0.24 : 0.14;
      const pulse = 0.85 + 0.15 * Math.sin(t * 0.012);
      const rays = [
        { x0: w * 0.04, width: w * 0.18, a: beamAlphaBase * pulse },
        { x0: w * 0.26, width: w * 0.14, a: beamAlphaBase * 0.8 * (0.9 + 0.1 * Math.cos(t * 0.01)) },
        { x0: w * 0.48, width: w * 0.22, a: beamAlphaBase * 0.65 * pulse },
      ];
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const ray of rays) {
        const shift = Math.sin(t * 0.008 + ray.x0 * 0.01) * 14;
        const grad = ctx.createLinearGradient(ray.x0 + shift, 0, ray.x0 + w * 0.32 + shift, h);
        grad.addColorStop(0, `rgba(255, 232, 178, ${ray.a})`);
        grad.addColorStop(0.55, `rgba(255, 214, 145, ${ray.a * 0.45})`);
        grad.addColorStop(1, 'rgba(255, 214, 145, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ray.x0 - ray.width * 0.35 + shift, 0);
        ctx.lineTo(ray.x0 + ray.width * 0.55 + shift, 0);
        ctx.lineTo(ray.x0 + w * 0.45 + ray.width * 0.85 + shift, h);
        ctx.lineTo(ray.x0 + w * 0.16 + shift, h);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 2. Soft low-lying dawn mist veil
      const mistGrad = ctx.createLinearGradient(0, h * 0.35, 0, h);
      mistGrad.addColorStop(0, 'rgba(255, 244, 220, 0)');
      mistGrad.addColorStop(0.7, `rgba(255, 240, 214, ${mistLevel === 'rich' ? 0.16 : 0.08})`);
      mistGrad.addColorStop(1, `rgba(248, 234, 208, ${mistLevel === 'rich' ? 0.22 : 0.12})`);
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, h * 0.35, w, h * 0.65);

      // 3. Drifting ginkgo leaves
      const gust = gustRef.current;
      gustRef.current *= 0.94;
      for (const leaf of leaves) {
        if (isRunning) {
          leaf.x += leaf.vx + Math.sin(t * 0.025 + leaf.swayPhase) * leaf.swayAmp + gust * 2.2;
          leaf.y += leaf.vy + Math.abs(gust) * 0.15;
          leaf.rot += leaf.vrot + gust * 0.02;
          if (leaf.y > h + 20) {
            leaf.y = -18;
            leaf.x = Math.random() * w * 1.1 - w * 0.1;
          }
          if (leaf.x > w + 24) leaf.x = -20;
          if (leaf.x < -24) leaf.x = w + 20;
        }
        drawGinkgoLeaf(ctx, leaf);
      }
    };

    const tick = () => {
      t += 1;
      renderFrame();
      if (isRunning) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    renderFrame();
    if (isRunning) {
      rafId = window.requestAnimationFrame(tick);
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [deviceMode, isRunning, mistLevel]);

  const handleGust = () => {
    gustRef.current = Math.min(3.5, gustRef.current + 1.8);
  };

  return (
    <div
      ref={wrapRef}
      onClick={handleGust}
      role="region"
      aria-label="清晨梧桐道环卫动态氛围预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#2A2218] select-none cursor-pointer"
    >
      <img
        src={imgDawnSweeper}
        alt="清晨梧桐道上环卫工人正在清扫落叶"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#2A2218]/65 to-transparent flex items-center justify-between gap-2 text-[#FFF7E8]">
        <span className="text-[11px] font-medium tracking-wide truncate">
          05:30 梧桐道晨雾 · 轻点画面唤起微风
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? '动态运行中' : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#241B12]/80 via-[#241B12]/40 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMistLevel((prev) => (prev === 'gentle' ? 'rich' : 'gentle'))}
            className="min-h-[44px] px-3 rounded-lg bg-[#FFF7E8]/20 hover:bg-[#FFF7E8]/30 text-[#FFF7E8] text-xs font-medium backdrop-blur-sm transition-colors"
          >
            {mistLevel === 'gentle' ? '晨雾：清透' : '晨雾：浓润'}
          </button>
          <button
            type="button"
            onClick={handleGust}
            className="min-h-[44px] px-3 rounded-lg bg-[#B86428]/85 hover:bg-[#C97130] text-white text-xs font-medium transition-colors"
          >
            轻拂落叶
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[44px] px-3 rounded-lg bg-black/35 hover:bg-black/50 text-[#FFF7E8] text-xs font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续播放' : '暂停氛围'}
        </button>
      </div>
    </div>
  );
}

export function PoeticSnowClearingDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const breezeRef = useRef<number>(0);
  const [paused, setPaused] = useState(false);
  const [snowHeavy, setSnowHeavy] = useState(false);
  const { shouldAnimate, reducedMotion } = useRafVisibility(wrapRef);

  const isRunning = shouldAnimate && !paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const baseCount = deviceMode === 'mobile' ? 42 : 68;
    const totalCount = snowHeavy ? Math.round(baseCount * 1.55) : baseCount;
    const flakes: Snowflake[] = Array.from({ length: totalCount }, () => {
      const depth = 0.4 + Math.random() * 0.9;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: (1.1 + Math.random() * 2.5) * depth,
        speed: (0.45 + Math.random() * 0.95) * depth * (snowHeavy ? 1.25 : 1),
        drift: (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.min(0.9, 0.35 + depth * 0.42),
      };
    });

    // Warm breath vapor plumes anchored gently near the snow-clearing neighbors
    const breaths: BreathPuff[] = [
      { originX: 0.42, originY: 0.36, cycleOffset: 0.0, driftX: 28, scale: 1.0 },
      { originX: 0.57, originY: 0.38, cycleOffset: 0.38, driftX: -22, scale: 0.85 },
      { originX: 0.65, originY: 0.41, cycleOffset: 0.68, driftX: -18, scale: 0.72 },
    ];

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle frosty vignette for winter depth
      const vignette = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.25, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
      vignette.addColorStop(0, 'rgba(255, 255, 255, 0)');
      vignette.addColorStop(1, 'rgba(220, 232, 245, 0.16)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, w, h);

      // 2. Rhythmic warm breath vapor clouds
      for (const b of breaths) {
        const cycle = (t * 0.009 + b.cycleOffset) % 1;
        const lifeAlpha = Math.sin(cycle * Math.PI);
        if (lifeAlpha > 0.02) {
          for (let i = 0; i < 3; i++) {
            const p = Math.max(0, Math.min(1, cycle - i * 0.1));
            const px = w * b.originX + b.driftX * p + Math.sin(t * 0.02 + i) * 4;
            const py = h * b.originY - p * 34 * b.scale;
            const radius = (10 + p * 26) * b.scale;
            const g = ctx.createRadialGradient(px, py, 0, px, py, radius);
            const a = lifeAlpha * (0.28 - i * 0.06);
            g.addColorStop(0, `rgba(255, 255, 255, ${a})`);
            g.addColorStop(0.55, `rgba(240, 247, 255, ${a * 0.45})`);
            g.addColorStop(1, 'rgba(240, 247, 255, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 3. Multi-depth falling snow
      const breeze = breezeRef.current;
      breezeRef.current *= 0.95;
      for (const f of flakes) {
        if (isRunning) {
          f.y += f.speed;
          f.x += f.drift + Math.sin(t * 0.02 + f.phase) * 0.45 + breeze * f.r * 0.55;
          if (f.y > h + 6) {
            f.y = -6;
            f.x = Math.random() * w;
          }
          if (f.x > w + 6) f.x = -6;
          if (f.x < -6) f.x = w + 6;
        }
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      t += 1;
      renderFrame();
      if (isRunning) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    renderFrame();
    if (isRunning) {
      rafId = window.requestAnimationFrame(tick);
    }

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(wrap);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [deviceMode, isRunning, snowHeavy]);

  const handleBreeze = () => {
    breezeRef.current = Math.min(3.2, breezeRef.current + 1.5);
  };

  return (
    <div
      ref={wrapRef}
      onClick={handleBreeze}
      role="region"
      aria-label="雪后邻里扫雪互助动态氛围预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#27323E] select-none cursor-pointer"
    >
      <img
        src={imgSnowClearing}
        alt="大雪过后邻里在小院巷道一起扫雪，呼出温暖白雾"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#1E2A36]/65 to-transparent flex items-center justify-between gap-2 text-white">
        <span className="text-[11px] font-medium tracking-wide truncate">
          雪霁晨风 · 轻点画面扬起雪雾
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? '飘雪运行中' : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#1A242E]/80 via-[#1A242E]/40 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSnowHeavy((prev) => !prev)}
            className="min-h-[44px] px-3 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-medium backdrop-blur-sm transition-colors"
          >
            {snowHeavy ? '雪势：纷飞' : '雪势：轻盈'}
          </button>
          <button
            type="button"
            onClick={handleBreeze}
            className="min-h-[44px] px-3 rounded-lg bg-[#A8322D]/90 hover:bg-[#B83B36] text-white text-xs font-medium transition-colors"
          >
            一阵寒风
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[44px] px-3 rounded-lg bg-black/35 hover:bg-black/50 text-white text-xs font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续播放' : '暂停飘雪'}
        </button>
      </div>
    </div>
  );
}
