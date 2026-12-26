import React, { useEffect, useRef, useState } from 'react';
import imgCongeeHouse from '../../assets/images/shop-congee-house.webp';
import imgDeliCounter from '../../assets/images/shop-deli-counter.webp';
import { useRafVisibility } from '../../hooks/useRafVisibility';

interface SteamPuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
  origin: 'main' | 'side';
  sway: number;
}

/**
 * 晨光粥铺热气升腾与砂锅暖光演示
 * 面向街坊与长辈客群：所有按钮触控高度 ≥ 48px，接入 useRafVisibility 离开视口自动暂停。
 */
export function ShopCongeeSteamDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const puffsRef = useRef<SteamPuff[]>([]);
  const burstRef = useRef<number>(0);
  const [paused, setPaused] = useState(false);
  const [hotPot, setHotPot] = useState(true);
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

    const makePuff = (origin: 'main' | 'side', randomAge = false): SteamPuff => {
      const baseX = origin === 'main' ? w * 0.495 : w * 0.315;
      const spreadX = origin === 'main' ? w * 0.085 : w * 0.045;
      const baseY = origin === 'main' ? h * 0.565 : h * 0.485;
      const maxLife = 120 + Math.random() * 85;
      const life = randomAge ? Math.random() * maxLife : 0;
      const vy = -(origin === 'main' ? 0.52 : 0.38) - Math.random() * 0.42;
      return {
        x: baseX + (Math.random() - 0.5) * spreadX,
        y: baseY + vy * life * 0.85,
        r: (origin === 'main' ? 16 : 11) + Math.random() * 14,
        vx: (Math.random() - 0.5) * 0.24,
        vy,
        alpha: origin === 'main' ? 0.2 : 0.14,
        life,
        maxLife,
        origin,
        sway: Math.random() * Math.PI * 2,
      };
    };

    const totalMain = deviceMode === 'mobile' ? 14 : 20;
    const totalSide = deviceMode === 'mobile' ? 7 : 10;
    puffsRef.current = [
      ...Array.from({ length: totalMain }, () => makePuff('main', true)),
      ...Array.from({ length: totalSide }, () => makePuff('side', true)),
    ];

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      const speedMul = hotPot ? 1.25 : 0.72;
      const alphaMul = (hotPot ? 1.18 : 0.76) + burstRef.current * 0.55;
      burstRef.current *= 0.96;

      // 1. Soft golden morning window light sweeping over the clay pot
      const sunPulse = 0.13 + 0.045 * Math.sin(t * 0.018);
      const sunGrad = ctx.createRadialGradient(w * 0.78, h * 0.24, 12, w * 0.56, h * 0.52, Math.max(w, h) * 0.72);
      sunGrad.addColorStop(0, `rgba(255, 244, 214, ${sunPulse})`);
      sunGrad.addColorStop(0.55, 'rgba(255, 232, 188, 0.04)');
      sunGrad.addColorStop(1, 'rgba(42, 28, 16, 0.2)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Warm breathing rim halo around the clay congee pot
      const potGlow = 0.1 + 0.06 * Math.sin(t * 0.032) + burstRef.current * 0.14;
      const halo = ctx.createRadialGradient(w * 0.495, h * 0.62, 10, w * 0.495, h * 0.62, Math.min(w, h) * 0.34);
      halo.addColorStop(0, `rgba(255, 218, 152, ${potGlow})`);
      halo.addColorStop(1, 'rgba(255, 218, 152, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, w, h);

      // 3. Curving rising steam puffs from the clay pot & bamboo steamer
      const puffs = puffsRef.current;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        if (isRunning) {
          p.life += speedMul;
          p.y += p.vy * speedMul;
          p.x += p.vx + Math.sin(t * 0.022 + p.sway) * 0.38;
          p.r += 0.14 * speedMul;
          if (p.life >= p.maxLife || p.y < h * 0.08) {
            puffs[i] = makePuff(p.origin, false);
            continue;
          }
        }
        const progress = p.life / p.maxLife;
        const fade = Math.sin(progress * Math.PI);
        const curAlpha = Math.min(0.38, p.alpha * fade * alphaMul);
        const sg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
        sg.addColorStop(0, `rgba(255, 252, 245, ${curAlpha})`);
        sg.addColorStop(0.58, `rgba(248, 242, 232, ${curAlpha * 0.48})`);
        sg.addColorStop(1, 'rgba(248, 242, 232, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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
  }, [deviceMode, hotPot, isRunning]);

  const stirSteam = () => {
    burstRef.current = Math.min(1, burstRef.current + 0.72);
    setPaused(false);
  };

  return (
    <div
      ref={wrapRef}
      onClick={stirSteam}
      role="region"
      aria-label="晨光粥铺热气升腾与砂锅暖光演示预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#2E2219] select-none cursor-pointer"
    >
      <img
        src={imgCongeeHouse}
        alt="晨光木窗下热气升腾的砂锅米粥、竹蒸笼小笼包与酥脆油条"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#2A1E15]/72 to-transparent flex items-center justify-between gap-2 text-[#FFF8EC]">
        <span className="text-xs font-medium tracking-wide truncate">
          晨光粥铺 · 轻点画面升起一缕热气
        </span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? (hotPot ? '刚出锅滚烫' : '文火慢熬中') : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#22170F]/88 via-[#22170F]/52 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHotPot((v) => !v)}
            className="min-h-[48px] px-4 rounded-xl bg-[#FFF6E8]/22 hover:bg-[#FFF6E8]/32 text-[#FFF8EC] text-sm font-medium backdrop-blur-sm transition-colors"
          >
            {hotPot ? '火候：刚出锅' : '火候：文火慢熬'}
          </button>
          <button
            type="button"
            onClick={stirSteam}
            className="min-h-[48px] px-4 rounded-xl bg-[#A66E38] hover:bg-[#B87C42] text-white text-sm font-semibold transition-colors"
          >
            搅起热雾
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[48px] px-4 rounded-xl bg-black/42 hover:bg-black/58 text-[#FFF8EC] text-sm font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续热气' : '暂停'}
        </button>
      </div>
    </div>
  );
}

/**
 * 街巷卤味铜锅老汤热气与卤香暖光演示
 * 面向街坊与长辈客群：所有按钮触控高度 ≥ 48px，接入 useRafVisibility 离开视口自动暂停。
 */
export function ShopDeliSteamDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const puffsRef = useRef<SteamPuff[]>([]);
  const burstRef = useRef<number>(0);
  const [paused, setPaused] = useState(false);
  const [freshPot, setFreshPot] = useState(true);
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

    const makePuff = (randomAge = false): SteamPuff => {
      const baseX = w * 0.295;
      const spreadX = w * 0.11;
      const baseY = h * 0.45;
      const maxLife = 110 + Math.random() * 75;
      const life = randomAge ? Math.random() * maxLife : 0;
      const vy = -0.48 - Math.random() * 0.42;
      return {
        x: baseX + (Math.random() - 0.5) * spreadX,
        y: baseY + vy * life * 0.85,
        r: 14 + Math.random() * 16,
        vx: 0.12 + (Math.random() - 0.5) * 0.24,
        vy,
        alpha: 0.19,
        life,
        maxLife,
        origin: 'main',
        sway: Math.random() * Math.PI * 2,
      };
    };

    const total = deviceMode === 'mobile' ? 14 : 20;
    puffsRef.current = Array.from({ length: total }, () => makePuff(true));

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      const speedMul = freshPot ? 1.2 : 0.72;
      const alphaMul = (freshPot ? 1.15 : 0.74) + burstRef.current * 0.55;
      burstRef.current *= 0.96;

      // 1. Warm amber light reflection across the brass pot & glass deli counter
      const warmGlow = 0.11 + 0.045 * Math.sin(t * 0.025) + burstRef.current * 0.14;
      const potGrad = ctx.createRadialGradient(w * 0.295, h * 0.55, 8, w * 0.295, h * 0.55, Math.min(w, h) * 0.36);
      potGrad.addColorStop(0, `rgba(255, 198, 120, ${warmGlow})`);
      potGrad.addColorStop(1, 'rgba(255, 198, 120, 0)');
      ctx.fillStyle = potGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Soft diagonal sunlight wash along the storefront window
      const sheen = ctx.createLinearGradient(0, 0, w * 0.65, h * 0.85);
      sheen.addColorStop(0, 'rgba(255, 244, 222, 0.12)');
      sheen.addColorStop(0.5, 'rgba(255, 232, 196, 0.02)');
      sheen.addColorStop(1, 'rgba(38, 22, 12, 0.16)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);

      // 3. Rising old-brine steam plumes from the hammered copper pot
      const puffs = puffsRef.current;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        if (isRunning) {
          p.life += speedMul;
          p.y += p.vy * speedMul;
          p.x += p.vx + Math.sin(t * 0.02 + p.sway) * 0.35;
          p.r += 0.15 * speedMul;
          if (p.life >= p.maxLife || p.y < h * 0.06) {
            puffs[i] = makePuff(false);
            continue;
          }
        }
        const progress = p.life / p.maxLife;
        const fade = Math.sin(progress * Math.PI);
        const curAlpha = Math.min(0.36, p.alpha * fade * alphaMul);
        const sg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
        sg.addColorStop(0, `rgba(255, 250, 240, ${curAlpha})`);
        sg.addColorStop(0.58, `rgba(245, 236, 222, ${curAlpha * 0.45})`);
        sg.addColorStop(1, 'rgba(245, 236, 222, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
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
  }, [deviceMode, freshPot, isRunning]);

  const liftLid = () => {
    burstRef.current = Math.min(1, burstRef.current + 0.78);
    setPaused(false);
  };

  return (
    <div
      ref={wrapRef}
      onClick={liftLid}
      role="region"
      aria-label="街巷卤味铜锅老汤热气与卤香暖光演示预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#2A1E15] select-none cursor-pointer"
    >
      <img
        src={imgDeliCounter}
        alt="明档玻璃橱窗内铜锅老汤热气袅袅，陈列卤鸭、酱牛肉、豆干与卤蛋"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#241810]/74 to-transparent flex items-center justify-between gap-2 text-[#FFF7EA]">
        <span className="text-xs font-medium tracking-wide truncate">
          街巷卤味 · 轻点画面揭锅放热气
        </span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? (freshPot ? '刚揭锅飘香' : '小火温炖中') : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#1E140C]/88 via-[#1E140C]/52 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFreshPot((v) => !v)}
            className="min-h-[48px] px-4 rounded-xl bg-[#FFF6E8]/22 hover:bg-[#FFF6E8]/32 text-[#FFF7EA] text-sm font-medium backdrop-blur-sm transition-colors"
          >
            {freshPot ? '状态：刚揭锅' : '状态：小火温炖'}
          </button>
          <button
            type="button"
            onClick={liftLid}
            className="min-h-[48px] px-4 rounded-xl bg-[#8F4722] hover:bg-[#A65328] text-white text-sm font-semibold transition-colors"
          >
            揭锅飘香
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[48px] px-4 rounded-xl bg-black/42 hover:bg-black/58 text-[#FFF7EA] text-sm font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续热气' : '暂停'}
        </button>
      </div>
    </div>
  );
}
