import React, { useEffect, useRef, useState } from 'react';

function useVisibleGuard(ref: React.RefObject<HTMLDivElement | null>) {
  const visibleRef = useRef(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        visibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [ref]);
  return visibleRef;
}

/* 1. starfield-warp-scroll */
export function StarfieldWarpDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useVisibleGuard(containerRef);
  const [warpSpeed, setWarpSpeed] = useState<'cruise' | 'warp'>('cruise');
  const speedRef = useRef(1);

  useEffect(() => {
    speedRef.current = warpSpeed === 'warp' ? 4.2 : 1.0;
  }, [warpSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 360;
    let h = 220;
    let raf = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, r.width);
      h = Math.max(160, r.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const stars = Array.from({ length: 64 }, (_, i) => ({
      x: ((i * 73) % 200 - 100) * 2.2,
      y: ((i * 47) % 200 - 100) * 1.6,
      z: 10 + ((i * 29) % 190),
    }));

    let drawnOnce = false;
    const render = () => {
      if (!visibleRef.current && drawnOnce) {
        if (!reduced) raf = window.requestAnimationFrame(render);
        return;
      }
      drawnOnce = true;

      ctx.fillStyle = '#070C14';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const step = speedRef.current;

      for (const s of stars) {
        const prevZ = s.z;
        if (!reduced) {
          s.z -= step * 1.6;
          if (s.z <= 2) {
            s.z = 200;
            s.x = (Math.random() - 0.5) * 420;
            s.y = (Math.random() - 0.5) * 300;
          }
        }
        const sx = cx + (s.x / s.z) * 110;
        const sy = cy + (s.y / s.z) * 110;
        const px = cx + (s.x / Math.min(200, prevZ + step * 3.5)) * 110;
        const py = cy + (s.y / Math.min(200, prevZ + step * 3.5)) * 110;

        if (sx < -20 || sx > w + 20 || sy < -20 || sy > h + 20) continue;

        const alpha = Math.max(0.18, 1 - s.z / 200);
        ctx.strokeStyle =
          warpSpeed === 'warp'
            ? `rgba(128, 213, 203, ${alpha.toFixed(2)})`
            : `rgba(183, 196, 255, ${alpha.toFixed(2)})`;
        ctx.lineWidth = warpSpeed === 'warp' ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      if (!reduced) raf = window.requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [visibleRef, warpSpeed]);

  return (
    <div ref={containerRef} data-testid="skill-starfield-demo" className="h-72 bg-[#070C14] flex flex-col">
      <div className="px-3.5 py-2 bg-[#05080E] border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary">STARFIELD WARP · 64 星点景深拉伸</span>
        <button
          type="button"
          onClick={() => setWarpSpeed((v) => (v === 'cruise' ? 'warp' : 'cruise'))}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white whitespace-nowrap"
        >
          {warpSpeed === 'cruise' ? '加速跃迁 Warp' : '恢复平缓巡航'}
        </button>
      </div>
      <canvas ref={canvasRef} aria-label="纵深星空穿梭特效画布" className="w-full flex-1 min-h-0 block" />
    </div>
  );
}

/* 2. magnetic-repulsion-dust */
export function RepulsionDustDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const visibleRef = useVisibleGuard(containerRef);
  const [repelCount, setRepelCount] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 360;
    let h = 220;
    let raf = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, r.width);
      h = Math.max(160, r.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const dots = Array.from({ length: 48 }, (_, i) => {
      const col = i % 8;
      const row = Math.floor(i / 8);
      const ox = (col + 0.8) * (w / 8.8);
      const oy = (row + 0.8) * (h / 6.8);
      return { x: ox, y: oy, ox, oy, vx: 0, vy: 0, size: 2 + (i % 2) };
    });

    let tick = 0;
    let drawnOnce = false;
    const render = () => {
      if (!visibleRef.current && drawnOnce) {
        if (!reduced) raf = window.requestAnimationFrame(render);
        return;
      }
      drawnOnce = true;

      ctx.fillStyle = '#0A1019';
      ctx.fillRect(0, 0, w, h);

      let pushed = 0;
      for (const d of dots) {
        if (!reduced) {
          if (pointerRef.current.active) {
            const dx = d.x - pointerRef.current.x;
            const dy = d.y - pointerRef.current.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 4 && distSq < 6400) {
              const dist = Math.sqrt(distSq);
              const force = (80 - dist) * 0.045;
              d.vx += (dx / dist) * force;
              d.vy += (dy / dist) * force;
              pushed += 1;
            }
          }
          // Spring return + velocity damping
          d.vx += (d.ox - d.x) * 0.06;
          d.vy += (d.oy - d.y) * 0.06;
          d.vx *= 0.86;
          d.vy *= 0.86;
          d.x += d.vx;
          d.y += d.vy;
        }

        const displaced = Math.abs(d.x - d.ox) + Math.abs(d.y - d.oy) > 4;
        ctx.fillStyle = displaced ? '#80D5CB' : 'rgba(183, 196, 255, 0.72)';
        ctx.beginPath();
        ctx.arc(d.x, d.y, displaced ? d.size + 1 : d.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (tick % 8 === 0) setRepelCount(pushed);
      tick++;
      if (!reduced) raf = window.requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [visibleRef]);

  return (
    <div ref={containerRef} data-testid="skill-repulsion-demo" className="h-72 bg-[#0A1019] flex flex-col">
      <div className="px-3.5 py-2 bg-[#060A10] border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary tabular-nums">
          REPULSION DUST · 斥力推开 {repelCount} 粒
        </span>
        <span className="text-dark-on-surface-variant">vx *= 0.86 阻尼回弹</span>
      </div>
      <canvas
        ref={canvasRef}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pointerRef.current = { x: e.clientX - r.left, y: e.clientY - r.top, active: true };
        }}
        onMouseLeave={() => {
          pointerRef.current.active = false;
        }}
        aria-label="鼠标斥力散开微尘粒子画布"
        className="w-full flex-1 min-h-0 block cursor-crosshair"
      />
    </div>
  );
}

/* 3. shine-button-sweep */
export function ShineButtonSweepDemo() {
  const [pulseSeed, setPulseSeed] = useState(0);
  const [autoSweep, setAutoSweep] = useState(true);

  return (
    <div
      data-testid="skill-shine-button-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white select-none"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-dark-secondary">SHIMMER CTA · skewX(-20deg)</span>
        <button
          type="button"
          onClick={() => setAutoSweep((v) => !v)}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white whitespace-nowrap"
        >
          {autoSweep ? '自动扫光：开' : '仅悬停扫光'}
        </button>
      </div>

      <div className="my-auto flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={() => setPulseSeed((s) => s + 1)}
          className="group relative overflow-hidden px-6 py-3 rounded-lg bg-[#121D2E] border border-dark-secondary/45 text-white font-label text-title-sm shadow-lg"
        >
          <span className="relative z-10 flex items-center gap-2">
            免费接入 FreeLLM API
            <span aria-hidden="true" className="text-dark-secondary">→</span>
          </span>
          <span
            key={pulseSeed}
            aria-hidden="true"
            className={`pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg] transition-transform duration-700 group-hover:translate-x-[320%] ${
              autoSweep ? 'animate-shimmer-sweep' : ''
            }`}
          />
        </button>
        <span className="font-mono text-[11px] text-white/65 tabular-nums">
          悬停按钮观察斜角高光扫过 · 已点击触发 {pulseSeed} 次
        </span>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        仅变换 translateX，低频扫光避免刺眼抢夺主阅读视线
      </div>
    </div>
  );
}

/* 4. animated-gradient-border */
export function MovingGradientBorderDemo() {
  const [tone, setTone] = useState<'ocean' | 'amber'>('ocean');
  const [speedSec, setSpeedSec] = useState(4);

  return (
    <div
      data-testid="skill-moving-border-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-dark-secondary">MOVING BORDER · GPU ROTATE</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTone((t) => (t === 'ocean' ? 'amber' : 'ocean'))}
            className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
          >
            {tone === 'ocean' ? '青蓝调' : '暖铜调'}
          </button>
          <button
            type="button"
            onClick={() => setSpeedSec((s) => (s === 4 ? 1.8 : 4))}
            className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
          >
            {speedSec === 4 ? '提速' : '缓速'}
          </button>
        </div>
      </div>

      <div className="my-auto mx-auto w-full max-w-[300px] relative p-[1.5px] rounded-xl overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-[-60%] pointer-events-none motion-reduce:animate-none"
          style={{
            background:
              tone === 'ocean'
                ? 'conic-gradient(from 0deg, transparent 20%, #80D5CB 48%, #B7C4FF 65%, transparent 88%)'
                : 'conic-gradient(from 0deg, transparent 20%, #FFB59C 48%, #FDE047 65%, transparent 88%)',
            animation: `orbit-spin ${speedSec}s linear infinite`,
          }}
        />
        <div className="relative rounded-[10.5px] bg-[#0F1724] p-4 flex flex-col gap-1.5">
          <div className="font-title text-title-sm text-white">呼吸多色渐变边框</div>
          <p className="font-body text-label-sm text-white/75">
            伪层放大 160% 旋转 + 外层 overflow 裁切 1.5px，零 JS 运算消耗。
          </p>
        </div>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        内圆角 r_inner = r_outer - 1.5px 严丝合缝
      </div>
    </div>
  );
}

/* 5. perspective-retro-grid */
export function PerspectiveRetroGridDemo() {
  const [flowing, setFlowing] = useState(true);

  return (
    <div
      data-testid="skill-retro-grid-demo"
      className="h-72 relative overflow-hidden bg-[#080D15] p-4 flex flex-col justify-between text-white"
    >
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">RETRO GRID · rotateX(56deg)</span>
        <button
          type="button"
          onClick={() => setFlowing((f) => !f)}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
        >
          {flowing ? '暂停流动' : '开启地平线流动'}
        </button>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-52 overflow-hidden pointer-events-none"
        style={{ perspective: '240px', maskImage: 'linear-gradient(to bottom, transparent 0%, black 42%)' }}
      >
        <div
          className="w-[160%] -ml-[30%] h-[220%] motion-reduce:animate-none"
          style={{
            transform: 'rotateX(56deg)',
            backgroundImage:
              'linear-gradient(to right, rgba(128,213,203,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(128,213,203,0.28) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
            animation: flowing ? 'retroGridScroll 1.8s linear infinite' : 'none',
          }}
        />
      </div>

      <div className="relative z-10 my-auto text-center">
        <div className="font-headline text-title-md text-white tracking-tight">
          3D 透视流动地平线网格
        </div>
        <p className="font-body text-label-sm text-white/75 mt-1">
          纯 CSS 网格线性透视与远端渐变蒙版融合
        </p>
      </div>

      <div className="relative z-10 font-mono text-[11px] text-white/60">
        不叠加高耗能 Canvas / WebGL 即可营造空间纵深感
      </div>
    </div>
  );
}

/* 6. radial-dot-fade-bg */
export function RadialDotFadeDemo() {
  const [surface, setSurface] = useState<'dark' | 'light'>('dark');

  return (
    <div
      data-testid="skill-radial-dot-fade-demo"
      className={`h-72 relative overflow-hidden p-4 flex flex-col justify-between transition-colors ${
        surface === 'dark' ? 'bg-[#0B111A] text-white' : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            surface === 'dark'
              ? 'radial-gradient(rgba(128,213,203,0.42) 1.3px, transparent 1.3px)'
              : 'radial-gradient(rgba(15,23,42,0.28) 1.3px, transparent 1.3px)',
          backgroundSize: '18px 18px',
          maskImage: 'radial-gradient(ellipse 68% 68% at 50% 50%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 68% 68% at 50% 50%, black 35%, transparent 100%)',
        }}
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className={surface === 'dark' ? 'text-dark-secondary' : 'text-light-secondary'}>
          RADIAL DOT FADE · ZERO JS
        </span>
        <button
          type="button"
          onClick={() => setSurface((s) => (s === 'dark' ? 'light' : 'dark'))}
          className={`px-2.5 py-0.5 rounded font-label text-label-sm ${
            surface === 'dark'
              ? 'bg-white/15 text-white hover:bg-white/25'
              : 'bg-[#0F172A] text-white hover:opacity-90'
          }`}
        >
          {surface === 'dark' ? '切至纸白背景' : '切回暗黑画布'}
        </button>
      </div>

      <div className="relative z-10 my-auto text-center px-4">
        <div className="font-headline text-title-md">中心向四周径向渐隐点阵</div>
        <p className="font-body text-label-sm opacity-75 mt-1">
          静态 radial-gradient 配合径向 mask-image，0ms CPU 动画耗时
        </p>
      </div>

      <div className="relative z-10 font-mono text-[11px] opacity-60">
        Hero 背景质感打底，自然收边不生硬
      </div>
    </div>
  );
}

/* 7. floating-grid-lines-pulse */
export function GridPulseSquaresDemo() {
  const [activeCells, setActiveCells] = useState<number[]>([2, 7, 13, 19, 25]);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      const next = Array.from({ length: 6 }, () => Math.floor(Math.random() * 32));
      setActiveCells(next);
    }, 950);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div
      data-testid="skill-grid-pulse-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">ANIMATED GRID · 6 脉冲数据方格</span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
        >
          {paused ? '恢复心跳' : '暂停脉冲'}
        </button>
      </div>

      <div className="grid grid-cols-8 gap-1.5 my-auto">
        {Array.from({ length: 32 }, (_, i) => {
          const lit = activeCells.includes(i);
          return (
            <div
              key={i}
              className={`h-7 rounded-sm border transition-opacity duration-700 ${
                lit
                  ? 'bg-dark-secondary/35 border-dark-secondary/70 opacity-100'
                  : 'bg-white/[0.03] border-white/10 opacity-45'
              }`}
            />
          );
        })}
      </div>

      <div className="font-mono text-[11px] text-white/60">
        并发高亮方格锁死 &lt;= 12 块 · 仅过渡 opacity
      </div>
    </div>
  );
}

/* 8. subtle-film-grain-overlay */
export function FilmGrainOverlayDemo() {
  const [grainOn, setGrainOn] = useState(true);
  const [strength, setStrength] = useState<number>(6);

  return (
    <div
      data-testid="skill-film-grain-demo"
      className="h-72 relative overflow-hidden bg-gradient-to-br from-[#0F1824] via-[#13293D] to-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      {grainOn && (
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            opacity: strength / 100,
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-dark-secondary">FILM GRAIN · feTurbulence {grainOn ? `${strength}%` : 'OFF'}</span>
        <button
          type="button"
          onClick={() => setGrainOn((g) => !g)}
          className="px-2.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white"
        >
          {grainOn ? '关闭微噪点' : '开启胶片噪点'}
        </button>
      </div>

      <div className="relative z-10 my-auto p-3.5 rounded-lg bg-black/35 border border-white/15 flex flex-col gap-2">
        <div className="font-title text-title-sm">3%–6% 微噪点消除暗色渐变色带</div>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span>噪点浓度</span>
          <input
            type="range"
            min={2}
            max={12}
            value={strength}
            onChange={(e) => setStrength(Number(e.target.value))}
            aria-label="胶片噪点透明度"
            className="flex-1 accent-[#80D5CB]"
          />
          <span className="tabular-nums">{strength}%</span>
        </div>
      </div>

      <div className="relative z-10 font-mono text-[11px] text-white/65">
        pointer-events: none 静态底噪纹理，零重绘开销
      </div>
    </div>
  );
}

/* 9. gradient-text-flow */
export function GradientTextFlowDemo() {
  const [scheme, setScheme] = useState<'teal' | 'gold'>('teal');

  return (
    <div
      data-testid="skill-gradient-text-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">GRADIENT TEXT · background-size 200%</span>
        <button
          type="button"
          onClick={() => setScheme((s) => (s === 'teal' ? 'gold' : 'teal'))}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
        >
          {scheme === 'teal' ? '青瓷极光色' : '琥珀暖铜色'}
        </button>
      </div>

      <div className="my-auto text-center px-2">
        <div
          className="font-headline text-headline-sm lg:text-headline-md font-bold bg-clip-text text-transparent motion-reduce:animate-none"
          style={{
            backgroundImage:
              scheme === 'teal'
                ? 'linear-gradient(90deg, #80D5CB, #B7C4FF, #38BDF8, #80D5CB)'
                : 'linear-gradient(90deg, #FFB59C, #FDE047, #F97316, #FFB59C)',
            backgroundSize: '200% auto',
            animation: 'gradientFlowText 4s linear infinite',
          }}
        >
          Zero-Cost Agent Runtime
        </div>
        <p className="font-body text-label-sm text-white/75 mt-2">
          关键词内双/三色微光慢速流动，稳定保持 60fps
        </p>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        同色系温柔渐层，严禁廉价刺眼霓虹跑马灯
      </div>
    </div>
  );
}

/* 10. typewriter-caret-stream */
const STREAM_TEXTS = [
  '正在对齐 SHACL 医学约束节点… 已拦截高危处方 2 条。',
  'npx skills add freellm/ui-water-ripple — 规则写入成功。',
] as const;

export function TypewriterCaretDemo() {
  const [idx, setIdx] = useState(0);
  const full = STREAM_TEXTS[idx];
  const [len, setLen] = useState(full.length);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLen(full.length);
      return;
    }
    setLen(0);
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setLen(i);
      if (i >= full.length) window.clearInterval(timer);
    }, 36);
    return () => window.clearInterval(timer);
  }, [full]);

  return (
    <div
      data-testid="skill-typewriter-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">TYPEWRITER STREAM · AI OUTPUT</span>
        <button
          type="button"
          onClick={() => setIdx((n) => (n + 1) % STREAM_TEXTS.length)}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
        >
          重播流式输出
        </button>
      </div>

      <div className="my-auto p-3.5 rounded-lg bg-[#101927] border border-white/15 font-mono text-body-sm text-dark-primary min-h-[76px]">
        <span>{full.slice(0, len)}</span>
        <span
          aria-hidden="true"
          className="inline-block w-2 h-4 ml-1 align-middle bg-dark-secondary animate-pulse"
        />
      </div>

      <div className="font-mono text-[11px] text-white/60">
        光标仅驱动 opacity 脉冲 · 适用于 AI 流式回答与终端提示
      </div>
    </div>
  );
}

/* 11. split-char-hover-wave */
export function SplitCharHoverWaveDemo() {
  const phrase = 'FREELLM MOTION LAB';
  const [hovered, setHovered] = useState(false);

  return (
    <div
      data-testid="skill-split-char-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white select-none"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">SPLIT CHAR · --i * 22ms DELAY</span>
        <button
          type="button"
          onClick={() => setHovered((h) => !h)}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
        >
          {hovered ? '复位字符' : '触发波浪弹起'}
        </button>
      </div>

      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="my-auto flex flex-wrap items-center justify-center gap-[1px] py-4 cursor-pointer"
      >
        {phrase.split('').map((ch, idx) => (
          <span
            key={idx}
            className={`font-headline text-title-lg font-bold inline-block transition-transform duration-300 ${
              hovered ? 'text-dark-secondary' : 'text-white'
            }`}
            style={{
              transitionDelay: `${idx * 22}ms`,
              transform: hovered ? 'translateY(-10px)' : 'translateY(0)',
            }}
          >
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </div>

      <div className="font-mono text-[11px] text-white/60">
        移入标题或点击右上角按钮体验按字符级联波浪上浮
      </div>
    </div>
  );
}

/* 12. shared-layout-tab-pill */
const SEGMENTS = ['Shader 画布', '光影材质', 'SVG 零脚本', 'AI 提效'] as const;

export function SharedLayoutTabPillDemo() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div
      data-testid="skill-shared-tab-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">SHARED TAB INDICATOR · FLIP 220ms</span>
        <span className="tabular-nums text-white/70">Active #{activeIdx + 1}</span>
      </div>

      <div className="my-auto flex flex-col items-center gap-3">
        <div className="relative grid grid-cols-4 p-1 rounded-lg bg-white/10 border border-white/15 w-full max-w-[340px]">
          <div
            aria-hidden="true"
            className="absolute top-1 bottom-1 left-1 rounded-md bg-dark-primary transition-transform duration-200 ease-out"
            style={{
              width: 'calc(25% - 2px)',
              transform: `translateX(${activeIdx * 100}%)`,
            }}
          />
          {SEGMENTS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`relative z-10 py-2 font-label text-[11px] text-center whitespace-nowrap transition-colors ${
                activeIdx === idx ? 'text-[#0B111A] font-semibold' : 'text-white/80 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-white/70">
          当前已选：{SEGMENTS[activeIdx]}（滑块纯 translateX 平滑滑动）
        </span>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        响应时长 &lt;= 250ms · 不触发相邻导航宽度跳动
      </div>
    </div>
  );
}

/* 13. ripple-click-feedback */
export function MaterialButtonRippleDemo() {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const trigger = (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-3), { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((item) => item.id !== id));
    }, 620);
  };

  return (
    <div
      data-testid="skill-button-ripple-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white select-none"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">CLICK RIPPLE · FALLOFF DOM</span>
        <span className="text-white/70">scale + opacity</span>
      </div>

      <div className="my-auto flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={trigger}
          className="relative overflow-hidden px-7 py-3.5 rounded-lg bg-[#162436] border border-dark-primary/50 text-white font-label text-title-sm hover:border-dark-primary"
        >
          <span className="relative z-10">点击按钮任意位置看水波纹</span>
          {ripples.map((rp) => (
            <span
              key={rp.id}
              aria-hidden="true"
              className="pointer-events-none absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-dark-secondary/45 animate-[ping_0.6s_ease-out_forwards]"
              style={{ left: rp.x, top: rp.y }}
            />
          ))}
        </button>
        <span className="font-mono text-[11px] text-white/65">
          波纹节点扩散完毕后 620ms 自动移除，零内存滞留
        </span>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        适用于卡片、列表中控按钮与表单提交通知点按态
      </div>
    </div>
  );
}

/* 14. morphing-icon-toggle */
export function MorphingIconToggleDemo() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [night, setNight] = useState(true);

  return (
    <div
      data-testid="skill-morph-icon-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">SVG MORPH TOGGLE · 220ms</span>
        <span className="text-white/70">点击切换三组形变图标</span>
      </div>

      <div className="my-auto flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="菜单与关闭形变"
          className="w-16 h-16 rounded-lg bg-[#121C2B] border border-white/15 flex flex-col items-center justify-center gap-1 hover:border-dark-secondary"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" className="stroke-white" strokeWidth="2" strokeLinecap="round">
            <line
              x1="4"
              y1={menuOpen ? '12' : '7'}
              x2="20"
              y2={menuOpen ? '12' : '7'}
              className="transition-all duration-200 origin-center"
              style={{ transform: menuOpen ? 'rotate(45deg)' : 'none' }}
            />
            <line
              x1="4"
              y1="12"
              x2="20"
              y2="12"
              className={`transition-opacity duration-150 ${menuOpen ? 'opacity-0' : 'opacity-100'}`}
            />
            <line
              x1="4"
              y1={menuOpen ? '12' : '17'}
              x2="20"
              y2={menuOpen ? '12' : '17'}
              className="transition-all duration-200 origin-center"
              style={{ transform: menuOpen ? 'rotate(-45deg)' : 'none' }}
            />
          </svg>
          <span className="font-mono text-[10px] text-white/70">{menuOpen ? '关闭' : '菜单'}</span>
        </button>

        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          aria-label="播放与暂停切换"
          className="w-16 h-16 rounded-lg bg-[#121C2B] border border-white/15 flex flex-col items-center justify-center gap-1 hover:border-dark-secondary"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" className="fill-dark-secondary">
            {playing ? (
              <g>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </g>
            ) : (
              <polygon points="7,5 19,12 7,19" />
            )}
          </svg>
          <span className="font-mono text-[10px] text-white/70">{playing ? '暂停' : '播放'}</span>
        </button>

        <button
          type="button"
          onClick={() => setNight((v) => !v)}
          aria-label="昼夜主题图标切换"
          className="w-16 h-16 rounded-lg bg-[#121C2B] border border-white/15 flex flex-col items-center justify-center gap-1 hover:border-dark-secondary"
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={night ? 'text-dark-primary' : 'text-amber-300'}>
            {night ? (
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            ) : (
              <>
                <circle cx="12" cy="12" r="4" />
                <line x1="12" y1="2" x2="12" y2="5" />
                <line x1="12" y1="19" x2="12" y2="22" />
                <line x1="2" y1="12" x2="5" y2="12" />
                <line x1="19" y1="12" x2="22" y2="12" />
              </>
            )}
          </svg>
          <span className="font-mono text-[10px] text-white/70">{night ? '夜间' : '日间'}</span>
        </button>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        保持统一 SVG viewBox 24×24，过渡时长 180–260ms
      </div>
    </div>
  );
}

/* 15. floating-tooltip-spring */
export function FloatingTooltipSpringDemo() {
  const [openTip, setOpenTip] = useState(true);

  return (
    <div
      data-testid="skill-spring-tooltip-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">SPRING TOOLTIP · origin-bottom</span>
        <button
          type="button"
          onClick={() => setOpenTip((v) => !v)}
          className="px-2.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white"
        >
          {openTip ? '收起气泡' : '弹出阻尼气泡'}
        </button>
      </div>

      <div className="my-auto flex flex-col items-center justify-center pt-6">
        <div className="relative inline-flex flex-col items-center">
          <div
            role="tooltip"
            className={`mb-2.5 px-3.5 py-2 rounded-lg bg-[#162233] border border-dark-secondary/60 shadow-xl text-center transition-all duration-200 origin-bottom ${
              openTip
                ? 'opacity-100 scale-100 translate-y-0'
                : 'opacity-0 scale-90 translate-y-1.5 pointer-events-none'
            }`}
          >
            <div className="font-mono text-[11px] text-dark-secondary">SHACL 校验通过 · 1.2ms</div>
            <div className="font-body text-label-sm text-white/80">悬停/聚焦即刻弹性浮起提示</div>
          </div>

          <button
            type="button"
            onMouseEnter={() => setOpenTip(true)}
            onMouseLeave={() => setOpenTip(false)}
            onClick={() => setOpenTip((v) => !v)}
            className="px-4 py-2 rounded-md bg-white/10 border border-white/20 font-label text-label-md hover:border-dark-secondary"
          >
            悬停或点击查看 Tooltip
          </button>
        </div>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        transform-origin 严格对齐触发方向，绝不抖动闪烁
      </div>
    </div>
  );
}

/* 16. copy-success-morph */
export function CopySuccessMorphDemo() {
  const [copied, setCopied] = useState(false);

  const handleTrigger = () => {
    if (copied) return;
    navigator.clipboard?.writeText('npx skills add freellm/ui-water-ripple').catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      data-testid="skill-copy-morph-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">COPY MORPH · 1.5s LOCK</span>
        <span className={copied ? 'text-emerald-300' : 'text-white/60'}>
          {copied ? 'COPIED ✓' : 'READY'}
        </span>
      </div>

      <div className="my-auto flex flex-col items-center gap-3">
        <div className="w-full max-w-[320px] px-3 py-2.5 rounded-lg bg-[#101826] border border-white/15 flex items-center justify-between gap-2">
          <code className="font-mono text-[11px] text-dark-primary truncate">
            npx skills add freellm/ui-water-ripple
          </code>
          <button
            type="button"
            onClick={handleTrigger}
            className={`px-3 py-1.5 rounded font-label text-label-sm inline-flex items-center gap-1.5 transition-all duration-200 shrink-0 ${
              copied
                ? 'bg-emerald-500/20 border border-emerald-400 text-emerald-200 shadow-[0_0_18px_rgba(52,211,153,0.28)]'
                : 'bg-white/10 border border-white/20 text-white hover:border-dark-secondary'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? '已复制' : '复制'}</span>
          </button>
        </div>
        <span className="font-mono text-[11px] text-white/65">
          状态锁定 1.5 秒并呈现柔光确认，防止高频连点闪烁
        </span>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        适用安装命令、JSON 配置与 Prompt 片段复制栏
      </div>
    </div>
  );
}

/* 17. elastic-accordion-expand */
const FAQ_ITEMS = [
  {
    q: '为什么用 CSS Grid 0fr -> 1fr 做折叠？',
    a: '传统 max-height 估算值容易出现收回卡顿延迟；grid-template-rows 从 0fr 到 1fr 自动贴合内容真实高度。',
  },
  {
    q: '公众号文章里可以直接用吗？',
    a: '微信禁脚本且裁剪部分 Grid 过渡，公众号请切换「公众号 SVG 交互」里的 0-JS SMIL 展开模板。',
  },
] as const;

export function ElasticAccordionDemo() {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <div
      data-testid="skill-elastic-accordion-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">GRID 0fr → 1fr ACCORDION</span>
        <span className="text-white/70">零 max-height 跳帧</span>
      </div>

      <div className="my-auto flex flex-col gap-2">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="rounded-lg bg-[#111A28] border border-white/15 overflow-hidden">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left font-label text-label-md hover:bg-white/5"
              >
                <span className="truncate">{item.q}</span>
                <span className="font-mono text-dark-secondary shrink-0">{isOpen ? '−' : '+'}</span>
              </button>
              <div
                className="grid transition-[grid-template-rows] duration-300 ease-out"
                style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
              >
                <div className="overflow-hidden">
                  <p className="px-3.5 pb-2.5 font-body text-label-sm text-white/75">{item.a}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="font-mono text-[11px] text-white/60">
        点击任意问题行体验顺滑自适应高度展开收起
      </div>
    </div>
  );
}

/* 18. scroll-progress-hairline */
export function ScrollProgressHairlineDemo() {
  const [pct, setPct] = useState(38);
  const boxRef = useRef<HTMLDivElement | null>(null);

  const handleScroll = () => {
    const el = boxRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setPct(Math.round((el.scrollTop / max) * 100));
  };

  return (
    <div
      data-testid="skill-scroll-progress-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between font-mono text-[11px]">
          <span className="text-dark-secondary">SCROLL HAIRLINE · scaleX({(pct / 100).toFixed(2)})</span>
          <span className="tabular-nums text-white/80">{pct}%</span>
        </div>
        <div className="h-[2.5px] w-full bg-white/10 overflow-hidden rounded-full">
          <div
            className="h-full w-full bg-gradient-to-r from-dark-secondary to-dark-primary origin-left transition-transform duration-75"
            style={{ transform: `scaleX(${pct / 100})` }}
          />
        </div>
      </div>

      <div
        ref={boxRef}
        onScroll={handleScroll}
        className="my-2 flex-1 overflow-y-auto rounded bg-[#101826] border border-white/15 p-3 font-body text-label-sm text-white/80 space-y-2"
      >
        <p className="font-semibold text-white">向下滚动此模拟长文区域，观察顶部 2px 进度条 ↓</p>
        <p>01. 优先采用原生 transform: scaleX() 驱动阅读进度，transform-origin 锁定 left 避免重排。</p>
        <p>02. 支持 CSS Scroll-driven Animations 的浏览器可零 JS 运行，旧内核平稳降级到 passive scroll。</p>
        <p>03. 技术长文通常在顶部粘滞留出 2px 细线，阅读完成度直觉拉满而不挡正文视线。</p>
        <p>04. 已到达文末 100% 标记：全部约束指标验证完毕。</p>
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] text-white/60">
        <span>拖动滑条或滚动上方正文</span>
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          onChange={(e) => {
            const val = Number(e.target.value);
            setPct(val);
            const el = boxRef.current;
            if (el) el.scrollTop = ((el.scrollHeight - el.clientHeight) * val) / 100;
          }}
          aria-label="调整滚动阅读进度"
          className="w-28 accent-[#80D5CB]"
        />
      </div>
    </div>
  );
}

/* 19. parallax-depth-layers */
export function ParallaxDepthLayersDemo() {
  const [scrollVal, setScrollVal] = useState(40);

  const bgShift = Math.round((scrollVal - 50) * 0.28);
  const midShift = Math.round((scrollVal - 50) * 0.58);
  const fgShift = Math.round((scrollVal - 50) * 0.96);

  return (
    <div
      data-testid="skill-parallax-layers-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">3-PLANE PARALLAX · 20px–80px</span>
        <span className="tabular-nums text-white/75">偏移 {scrollVal}%</span>
      </div>

      <div className="relative h-36 rounded-lg bg-[#070C14] border border-white/15 overflow-hidden flex items-center justify-center">
        <div
          className="absolute inset-x-8 top-4 h-12 rounded border border-white/15 bg-white/5 px-3 flex items-center font-mono text-[11px] text-white/60"
          style={{ transform: `translateY(${bgShift}px)` }}
        >
          背景层 Back (0.28x)
        </div>
        <div
          className="relative z-10 w-56 py-2.5 px-3 rounded border border-dark-primary/50 bg-[#132033] text-center font-mono text-[11px] text-dark-primary shadow-md"
          style={{ transform: `translateY(${midShift}px)` }}
        >
          中景数据层 Mid (0.58x)
        </div>
        <div
          className="relative z-20 ml-3 px-3 py-2 rounded border border-dark-secondary bg-[#123338] font-mono text-[11px] text-dark-secondary shadow-xl"
          style={{ transform: `translateY(${fgShift}px)` }}
        >
          前景 CTA (0.96x)
        </div>
      </div>

      <div className="flex items-center gap-3 font-mono text-[11px] text-white/70">
        <span>模拟视差滚动</span>
        <input
          type="range"
          min={0}
          max={100}
          value={scrollVal}
          onChange={(e) => setScrollVal(Number(e.target.value))}
          aria-label="模拟三层景深滚动"
          className="flex-1 accent-[#80D5CB]"
        />
      </div>
    </div>
  );
}

/* 20. sticky-card-stack */
export function StickyCardStackDemo() {
  const [step, setStep] = useState(1);

  const cards = [
    { idx: '01', title: '01 · 静态词表校验层', desc: '拦截模型虚构编码与未注册实体' },
    { idx: '02', title: '02 · SHACL 规则闸门', desc: '确定性执行临床与参数约束判断' },
    { idx: '03', title: '03 · 事务落库审计', desc: '双签确认后不可逆写入业务流水' },
  ];

  return (
    <div
      data-testid="skill-sticky-stack-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">STICKY STACK · SCALE + DIM</span>
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setStep(n)}
              className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                step === n ? 'bg-dark-primary text-[#0B111A] font-semibold' : 'bg-white/10 text-white/75'
              }`}
            >
              第 {n + 1} 层
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-40 my-auto flex items-end justify-center">
        {cards.map((c, idx) => {
          const depth = Math.max(0, step - idx);
          const visible = idx <= step;
          return (
            <div
              key={c.idx}
              className="absolute inset-x-3 bottom-2 p-3.5 rounded-lg bg-[#131E2E] border border-white/20 shadow-xl transition-all duration-300"
              style={{
                opacity: visible ? Math.max(0.45, 1 - depth * 0.25) : 0,
                transform: visible
                  ? `translateY(${-depth * 18}px) scale(${1 - depth * 0.05})`
                  : 'translateY(36px) scale(0.96)',
                zIndex: idx + 1,
                pointerEvents: visible ? 'auto' : 'none',
              }}
            >
              <div className="font-headline text-title-sm text-white">{c.title}</div>
              <p className="font-body text-label-sm text-white/75 mt-1">{c.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="font-mono text-[11px] text-white/60">
        仅插值 scale 与 opacity 覆层微缩 · 零高度重排
      </div>
    </div>
  );
}

/* 21. velocity-skew-gallery */
export function VelocitySkewGalleryDemo() {
  const [skewDeg, setSkewDeg] = useState(0);
  const resetTimerRef = useRef<number | null>(null);

  const nudgeVelocity = (dir: -1 | 1) => {
    setSkewDeg(dir * 3.8);
    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => setSkewDeg(0), 220);
  };

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  return (
    <div
      data-testid="skill-velocity-skew-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">VELOCITY SKEW · ±4° CLAMP</span>
        <span className="tabular-nums text-white/75">倾角 {skewDeg.toFixed(1)}°</span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 my-auto">
        {['01 · 架构', '02 · 基准', '03 · 实战'].map((label) => (
          <div
            key={label}
            className="h-24 rounded-lg bg-[#131F30] border border-white/15 p-2.5 flex flex-col justify-between transition-transform duration-150"
            style={{ transform: `skewX(${skewDeg}deg)` }}
          >
            <span className="font-mono text-[10px] text-dark-secondary">CARD</span>
            <span className="font-title text-label-md text-white">{label}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
        <span className="text-white/60">停滚 150ms 内归零</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => nudgeVelocity(-1)}
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white"
          >
            ← 快速左划
          </button>
          <button
            type="button"
            onClick={() => nudgeVelocity(1)}
            className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white"
          >
            快速右划 →
          </button>
        </div>
      </div>
    </div>
  );
}

/* 22. section-curtain-reveal */
export function SectionCurtainRevealDemo() {
  const [revealed, setRevealed] = useState(true);

  return (
    <div
      data-testid="skill-curtain-reveal-demo"
      className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white"
    >
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">CLIP-PATH CURTAIN · inset(...)</span>
        <button
          type="button"
          onClick={() => setRevealed((r) => !r)}
          className="px-2.5 py-0.5 rounded bg-dark-primary text-[#0B111A] font-label font-semibold"
        >
          {revealed ? '收起遮罩' : '播放入场揭开'}
        </button>
      </div>

      <div
        className="my-auto p-4 rounded-lg bg-gradient-to-br from-[#132235] to-[#0E1722] border border-dark-secondary/45 transition-[clip-path,opacity] duration-500 ease-out"
        style={{
          clipPath: revealed ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)',
          opacity: revealed ? 1 : 0.2,
        }}
      >
        <div className="font-mono text-[11px] text-dark-secondary">CURTAIN IN VIEW · GPU CLIP</div>
        <div className="font-headline text-title-md text-white mt-1">
          硬件加速遮罩渐进揭开模块
        </div>
        <p className="font-body text-label-sm text-white/75 mt-1">
          全程用 clip-path: inset 裁切替代修改 width / height，丝滑零重排。
        </p>
      </div>

      <div className="font-mono text-[11px] text-white/60">
        适合版块首次进入视口时的干净利落亮相
      </div>
    </div>
  );
}
