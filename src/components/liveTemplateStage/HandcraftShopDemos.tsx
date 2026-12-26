import React, { useEffect, useRef, useState } from 'react';
import imgPotteryKiln from '../../assets/images/craft-pottery-kiln.webp';
import imgSugarPainting from '../../assets/images/craft-sugar-painting.webp';
import { useRafVisibility } from '../../hooks/useRafVisibility';

interface ClayRipple {
  r: number;
  maxR: number;
  alpha: number;
}

interface KilnMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
}

/**
 * 陶器拉坯旋转演示
 * 接入 useRafVisibility：离开视口、标签页隐藏或系统启用减弱动态时自动暂停渲染循环。
 */
export function CraftPotteryWheelDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<ClayRipple[]>([]);
  const [paused, setPaused] = useState(false);
  const [fastSpin, setFastSpin] = useState(false);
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

    const motes: KilnMote[] = Array.from({ length: deviceMode === 'mobile' ? 14 : 22 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 1.9,
      vx: 0.08 + Math.random() * 0.18,
      vy: -0.14 - Math.random() * 0.22,
      alpha: 0.2 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    }));

    let rafId = 0;
    let angle = 0;
    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Soft sunlit workshop glow from upper left window
      const sunGrad = ctx.createRadialGradient(w * 0.18, h * 0.16, 10, w * 0.18, h * 0.16, Math.max(w, h) * 0.72);
      sunGrad.addColorStop(0, 'rgba(255, 246, 228, 0.16)');
      sunGrad.addColorStop(0.55, 'rgba(241, 236, 228, 0.03)');
      sunGrad.addColorStop(1, 'rgba(42, 30, 22, 0.22)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Rotating wet clay wheel slip rings projected as an ellipse over the lower-center pottery wheel
      const cx = w * 0.485;
      const cy = h * 0.735;
      const rx = Math.min(w * 0.26, h * 0.36);
      const ry = rx * 0.34;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);

      // Concentric rotating slip arcs
      const ringCount = 6;
      for (let i = 1; i <= ringCount; i++) {
        const rr = (rx * (0.28 + i * 0.12));
        const arcOffset = angle * (1 + i * 0.08) + i * 1.1;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(244, 238, 226, 0.42)' : 'rgba(130, 158, 148, 0.32)';
        ctx.lineWidth = i === 1 ? 2.2 : 1.4;
        ctx.beginPath();
        ctx.arc(0, 0, rr, arcOffset, arcOffset + Math.PI * 0.85);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(84, 59, 44, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, rr - 3, arcOffset + Math.PI, arcOffset + Math.PI * 1.65);
        ctx.stroke();
      }

      // Interactive clay water ripples
      const ripples = ripplesRef.current;
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (isRunning) {
          rp.r += 1.6;
          rp.alpha *= 0.962;
        }
        if (rp.alpha < 0.02 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(255, 250, 238, ${rp.alpha})`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(0, 0, rp.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // 3. Subtle rising rim shimmer around the centered clay cup
      const rimX = cx;
      const rimY = h * 0.465;
      const rimPulse = 0.28 + 0.14 * Math.sin(t * 0.04);
      ctx.save();
      ctx.strokeStyle = `rgba(255, 248, 232, ${rimPulse})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(rimX, rimY, rx * 0.34, rx * 0.11, 0, angle % (Math.PI * 2), (angle % (Math.PI * 2)) + Math.PI * 0.72);
      ctx.stroke();
      ctx.restore();

      // 4. Floating sunlit clay dust motes
      for (const m of motes) {
        if (isRunning) {
          m.x += m.vx + Math.sin(t * 0.015 + m.phase) * 0.18;
          m.y += m.vy;
          if (m.y < -8) {
            m.y = h + 8;
            m.x = Math.random() * w;
          }
          if (m.x > w + 8) m.x = -8;
        }
        ctx.fillStyle = `rgba(255, 246, 224, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = () => {
      t += 1;
      angle += fastSpin ? 0.075 : 0.032;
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
  }, [deviceMode, fastSpin, isRunning]);

  const spawnRipple = () => {
    ripplesRef.current.push({ r: 16, maxR: 130, alpha: 0.78 });
  };

  return (
    <div
      ref={wrapRef}
      onClick={spawnRipple}
      role="region"
      aria-label="陶器拉坯旋转演示预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#2D221B] select-none cursor-pointer"
    >
      <img
        src={imgPotteryKiln}
        alt="窗光下陶匠双手在旋转拉坯转盘上捏制陶杯"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#2A1F18]/68 to-transparent flex items-center justify-between gap-2 text-[#F7F1E8]">
        <span className="text-[11px] font-medium tracking-wide truncate">
          泥火之间 · 轻点画面泛起湿泥水纹
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? (fastSpin ? '快速拉坯中' : '慢速旋坯中') : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#241B15]/84 via-[#241B15]/45 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFastSpin((v) => !v)}
            className="min-h-[44px] px-3 rounded-lg bg-[#F7F1E8]/20 hover:bg-[#F7F1E8]/30 text-[#F7F1E8] text-xs font-medium backdrop-blur-sm transition-colors"
          >
            {fastSpin ? '转速：较快' : '转速：轻缓'}
          </button>
          <button
            type="button"
            onClick={spawnRipple}
            className="min-h-[44px] px-3 rounded-lg bg-[#628278]/92 hover:bg-[#537067] text-white text-xs font-medium transition-colors"
          >
            轻触定心
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[44px] px-3 rounded-lg bg-black/35 hover:bg-black/52 text-[#F7F1E8] text-xs font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续旋转' : '暂停转盘'}
        </button>
      </div>
    </div>
  );
}

type SugarPattern = 'phoenix' | 'carp' | 'butterfly';

const SUGAR_PATTERN_META: Record<SugarPattern, { label: string }> = {
  phoenix: { label: '祥凤' },
  carp: { label: '锦鲤' },
  butterfly: { label: '彩蝶' },
};

function sampleSugarPath(pattern: SugarPattern, u: number, w: number, h: number): [number, number] {
  const cx = w * 0.44;
  const cy = h * 0.72;
  const sx = Math.min(w * 0.24, 150);
  const sy = Math.min(h * 0.14, 72);
  const a = u * Math.PI * 2;
  if (pattern === 'phoenix') {
    const x = cx + Math.sin(a) * sx * (0.8 + 0.25 * Math.cos(a * 2));
    const y = cy + Math.sin(a * 2) * sy * 0.55 - Math.cos(a) * sy * 0.28;
    return [x, y];
  }
  if (pattern === 'carp') {
    const x = cx + Math.cos(a) * sx * 0.85;
    const y = cy + Math.sin(a) * sy * (0.48 + 0.28 * Math.sin(a * 2));
    return [x, y];
  }
  // butterfly figure-eight wings
  const r = Math.exp(Math.cos(a)) - 2 * Math.cos(4 * a) + Math.pow(Math.sin(a / 12), 5);
  const scale = sx * 0.26;
  return [cx + Math.sin(a) * r * scale, cy - Math.cos(a) * r * scale * 0.42];
}

interface SteamWisp {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
}

/**
 * 糖画琥珀糖丝流淌演示
 * 面向老年与街坊客群：所有交互按钮触控高度 ≥ 48px，接入 useRafVisibility 自动暂停。
 */
export function CraftSugarPaintingDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef<number>(0);
  const [paused, setPaused] = useState(false);
  const [pattern, setPattern] = useState<SugarPattern>('phoenix');
  const { shouldAnimate, reducedMotion } = useRafVisibility(wrapRef);

  const isRunning = shouldAnimate && !paused;

  useEffect(() => {
    progressRef.current = 0;
  }, [pattern]);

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

    const wisps: SteamWisp[] = Array.from({ length: deviceMode === 'mobile' ? 6 : 10 }, () => ({
      x: w * (0.42 + Math.random() * 0.25),
      y: h * (0.45 + Math.random() * 0.22),
      r: 8 + Math.random() * 14,
      vy: -0.35 - Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.28,
      alpha: 0.08 + Math.random() * 0.14,
    }));

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Warm afternoon amber market glow
      const glow = ctx.createRadialGradient(w * 0.48, h * 0.62, 10, w * 0.48, h * 0.62, Math.max(w, h) * 0.62);
      glow.addColorStop(0, 'rgba(246, 178, 56, 0.16)');
      glow.addColorStop(1, 'rgba(42, 28, 16, 0.18)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // 2. Soft rising steam wisps from the molten sugar pot & slab
      for (const s of wisps) {
        if (isRunning) {
          s.y += s.vy;
          s.x += s.vx + Math.sin(t * 0.02 + s.r) * 0.22;
          if (s.y < h * 0.18) {
            s.y = h * 0.62;
            s.x = w * (0.42 + Math.random() * 0.25);
          }
        }
        const sg = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r * 1.9);
        sg.addColorStop(0, `rgba(255, 248, 230, ${s.alpha})`);
        sg.addColorStop(1, 'rgba(255, 248, 230, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * 1.9, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Flowing molten amber sugar thread traced on the marble slab
      const progress = reducedMotion ? 1 : progressRef.current;
      const steps = Math.max(12, Math.floor(130 * progress));

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Outer warm caramel glow stroke
      ctx.strokeStyle = 'rgba(232, 138, 22, 0.45)';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = (i / 130);
        const [x, y] = sampleSugarPath(pattern, u, w, h);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Inner bright translucent honey-gold strand
      ctx.strokeStyle = 'rgba(255, 212, 92, 0.92)';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = (i / 130);
        const [x, y] = sampleSugarPath(pattern, u, w, h);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Pouring droplet tip + subtle vertical thread hint
      if (progress < 1) {
        const [tx, ty] = sampleSugarPath(pattern, progress, w, h);
        const pourGrad = ctx.createLinearGradient(tx, ty - 72, tx, ty);
        pourGrad.addColorStop(0, 'rgba(255, 212, 92, 0.08)');
        pourGrad.addColorStop(1, 'rgba(255, 200, 64, 0.85)');
        ctx.strokeStyle = pourGrad;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(tx + Math.sin(t * 0.08) * 3, ty - 72);
        ctx.lineTo(tx, ty);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255, 232, 138, 0.95)';
        ctx.beginPath();
        ctx.arc(tx, ty, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = () => {
      t += 1;
      if (isRunning) {
        progressRef.current += 0.0045;
        if (progressRef.current > 1.18) {
          progressRef.current = 0;
        }
      }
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
  }, [deviceMode, isRunning, pattern, reducedMotion]);

  const cyclePattern = () => {
    setPattern((prev) => (prev === 'phoenix' ? 'carp' : prev === 'carp' ? 'butterfly' : 'phoenix'));
  };

  const replayPour = () => {
    progressRef.current = 0;
    setPaused(false);
  };

  return (
    <div
      ref={wrapRef}
      onClick={replayPour}
      role="region"
      aria-label="糖画琥珀糖丝流淌演示预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#2D2114] select-none cursor-pointer"
    >
      <img
        src={imgSugarPainting}
        alt="老匠人执铜勺在白色石板上拉出金黄琥珀糖画"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#2A1C0E]/72 to-transparent flex items-center justify-between gap-2 text-[#FFF7E6]">
        <span className="text-xs font-medium tracking-wide truncate">
          一勺流光 · 轻点画面重新浇糖
        </span>
        <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? `正在画${SUGAR_PATTERN_META[pattern].label}` : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#211509]/88 via-[#211509]/52 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={cyclePattern}
            className="min-h-[48px] px-4 rounded-xl bg-[#FFF6E5]/22 hover:bg-[#FFF6E5]/32 text-[#FFF7E6] text-sm font-medium backdrop-blur-sm transition-colors"
          >
            换花样：{SUGAR_PATTERN_META[pattern].label}
          </button>
          <button
            type="button"
            onClick={replayPour}
            className="min-h-[48px] px-4 rounded-xl bg-[#B86D14] hover:bg-[#C9791A] text-white text-sm font-semibold transition-colors"
          >
            再画一次
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[48px] px-4 rounded-xl bg-black/42 hover:bg-black/58 text-[#FFF7E6] text-sm font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续画糖' : '暂停'}
        </button>
      </div>
    </div>
  );
}
