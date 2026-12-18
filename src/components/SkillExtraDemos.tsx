import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BESPOKE_IMAGES, SKILL_SHOWCASE_IMAGES } from '../utils/mediaRegistry';

function useVisibleCanvasGuard(ref: React.RefObject<HTMLDivElement | null>) {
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

function StudioBackdrop({
  src,
  alt,
  scrimClass = 'bg-gradient-to-t from-[#070B12]/90 via-[#070B12]/60 to-[#070B12]/45',
}: {
  src: string;
  alt: string;
  scrimClass?: string;
}) {
  return (
    <>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
      />
      <div aria-hidden="true" className={`absolute inset-0 pointer-events-none ${scrimClass}`} />
    </>
  );
}

/* 1. Meteors Streak Demo */
export function MeteorsDemo() {
  const [speed, setSpeed] = useState<'normal' | 'fast'>('normal');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useVisibleCanvasGuard(containerRef);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 360;
    let h = 230;
    let raf = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, r.width);
      h = Math.max(180, r.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const meteors = Array.from({ length: 16 }, (_, i) => ({
      x: (i * 67) % 480,
      y: -20 - ((i * 29) % 160),
      len: 46 + (i % 4) * 18,
      vx: -1.4 - (i % 3) * 0.4,
      vy: 1.9 + (i % 3) * 0.5,
      alpha: 0.4 + (i % 4) * 0.15,
    }));

    let drawnOnce = false;
    const render = () => {
      if (!visibleRef.current && drawnOnce) {
        if (!reduced) raf = window.requestAnimationFrame(render);
        return;
      }
      drawnOnce = true;
      ctx.fillStyle = '#090E17';
      ctx.fillRect(0, 0, w, h);

      const mul = speed === 'fast' ? 1.85 : 1;
      for (const m of meteors) {
        if (!reduced) {
          m.x += m.vx * mul;
          m.y += m.vy * mul;
          if (m.y > h + 40 || m.x < -60) {
            m.x = 60 + Math.random() * (w + 90);
            m.y = -24;
          }
        }
        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * m.len * 0.45,
          m.y - m.vy * m.len * 0.45
        );
        grad.addColorStop(0, `rgba(128, 213, 203, ${m.alpha})`);
        grad.addColorStop(1, 'rgba(128, 213, 203, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * m.len * 0.45, m.y - m.vy * m.len * 0.45);
        ctx.stroke();

        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) raf = window.requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [speed, visibleRef]);

  return (
    <div ref={containerRef} data-testid="skill-meteors-demo" className="h-72 bg-[#090E17] flex flex-col">
      <div className="px-3.5 py-2 bg-[#060A11] border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary">METEOR STREAKS · 16 轨迹</span>
        <button
          type="button"
          onClick={() => setSpeed((s) => (s === 'normal' ? 'fast' : 'normal'))}
          className="px-2.5 py-0.5 rounded bg-white/10 text-white hover:bg-white/20 whitespace-nowrap"
        >
          {speed === 'normal' ? '切换：流星加速' : '恢复：优雅巡航'}
        </button>
      </div>
      <canvas ref={canvasRef} aria-label="斜向流星雨背景特效演示" className="w-full flex-1 min-h-0 block" />
    </div>
  );
}

/* 2. Interactive Particle Confetti Demo */
export function ConfettiBurstDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useVisibleCanvasGuard(containerRef);
  const particlesRef = useRef<
    Array<{ x: number; y: number; vx: number; vy: number; color: string; life: number; size: number }>
  >([]);
  const [bursts, setBursts] = useState(1);

  const spawnBurst = useCallback((cx: number, cy: number) => {
    const palette = ['#80D5CB', '#B7C4FF', '#FFB59C', '#38BDF8', '#FDE047'];
    for (let i = 0; i < 38; i++) {
      const ang = (Math.PI * 2 * i) / 38 + Math.random() * 0.3;
      const spd = 1.8 + Math.random() * 4.2;
      particlesRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 2.4,
        color: palette[i % palette.length],
        life: 1,
        size: 3.5 + (i % 3),
      });
    }
    if (particlesRef.current.length > 150) {
      particlesRef.current = particlesRef.current.slice(-150);
    }
    setBursts((b) => b + 1);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 360;
    let h = 230;
    let raf = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, r.width);
      h = Math.max(180, r.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    spawnBurst(w * 0.5, h * 0.55);

    let drawnOnce = false;
    const render = () => {
      if (!visibleRef.current && drawnOnce) {
        if (!reduced) raf = window.requestAnimationFrame(render);
        return;
      }
      drawnOnce = true;
      ctx.fillStyle = '#0B111A';
      ctx.fillRect(0, 0, w, h);

      const next: typeof particlesRef.current = [];
      for (const p of particlesRef.current) {
        if (!reduced) {
          p.vy += 0.11;
          p.vx *= 0.985;
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.013;
        }
        if (p.life > 0.03) {
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size * 0.72);
          next.push(p);
        }
      }
      ctx.globalAlpha = 1;
      particlesRef.current = next;
      if (!reduced) raf = window.requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [spawnBurst, visibleRef]);

  return (
    <div ref={containerRef} data-testid="skill-confetti-demo" className="h-72 bg-[#0B111A] flex flex-col">
      <div className="px-3.5 py-2 bg-[#080D14] border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary tabular-nums">CONFETTI BURST · 点击画面引爆 ({bursts})</span>
        <button
          type="button"
          onClick={() => {
            const r = canvasRef.current?.getBoundingClientRect();
            spawnBurst((r?.width ?? 340) * 0.5, (r?.height ?? 200) * 0.5);
          }}
          className="px-2.5 py-0.5 rounded bg-dark-secondary text-dark-on-secondary whitespace-nowrap"
        >
          再放一次礼花
        </button>
      </div>
      <canvas
        ref={canvasRef}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          spawnBurst(e.clientX - r.left, e.clientY - r.top);
        }}
        aria-label="点击触发物理重力彩带爆炸特效"
        className="w-full flex-1 min-h-0 block cursor-pointer"
      />
    </div>
  );
}

/* 3. Matrix Digital Rain Demo */
export function MatrixRainDemo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useVisibleCanvasGuard(containerRef);
  const [tone, setTone] = useState<'celadon' | 'cobalt'>('celadon');
  const toneRef = useRef(tone);
  useEffect(() => {
    toneRef.current = tone;
  }, [tone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 360;
    let h = 230;
    let raf = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, r.width);
      h = Math.max(180, r.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const cols = 30;
    const drops = Array.from({ length: cols }, (_, i) => (i * 23) % 210);
    const chars = '01AIJSXTSRDFOWL<>{}';

    let tick = 0;
    let drawnOnce = false;
    const render = () => {
      if (!visibleRef.current && drawnOnce) {
        if (!reduced) raf = window.requestAnimationFrame(render);
        return;
      }
      drawnOnce = true;
      tick++;
      ctx.fillStyle = 'rgba(11, 17, 26, 0.22)';
      ctx.fillRect(0, 0, w, h);

      ctx.font = '12px "Source Code Pro", monospace';
      ctx.fillStyle = toneRef.current === 'celadon' ? '#80D5CB' : '#B7C4FF';
      const stepX = w / cols;
      for (let i = 0; i < cols; i++) {
        const ch = chars[(i + tick) % chars.length];
        ctx.fillText(ch, i * stepX + 4, drops[i]);
        if (!reduced && tick % 2 === 0) {
          drops[i] = drops[i] > h ? 0 : drops[i] + 13;
        }
      }
      if (!reduced) raf = window.requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [visibleRef]);

  return (
    <div ref={containerRef} data-testid="skill-matrix-rain-demo" className="h-72 bg-[#0B111A] flex flex-col">
      <div className="px-3.5 py-2 bg-[#080D14] border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary">DIGITAL MATRIX RAIN · 30 列</span>
        <button
          type="button"
          onClick={() => setTone((t) => (t === 'celadon' ? 'cobalt' : 'celadon'))}
          className="px-2.5 py-0.5 rounded bg-white/10 text-white hover:bg-white/20 whitespace-nowrap"
        >
          {tone === 'celadon' ? '切至：深空钴蓝' : '切至：青瓷终端'}
        </button>
      </div>
      <canvas ref={canvasRef} aria-label="代码字符雨实时 Canvas 演示" className="w-full flex-1 min-h-0 block" />
    </div>
  );
}

/* 4. Sonar Radar Pulse Demo */
export function SonarRadarDemo() {
  const [activeTarget, setActiveTarget] = useState<'tokyo' | 'singapore' | 'silicon'>('tokyo');
  const TARGETS = {
    tokyo: { label: '东京 CN2 GIA', rtt: '38ms', pos: 'left-[64%] top-[34%]' },
    singapore: { label: '新加坡 BGP', rtt: '52ms', pos: 'left-[58%] top-[68%]' },
    silicon: { label: '美西 AS9929', rtt: '142ms', pos: 'left-[24%] top-[42%]' },
  } as const;

  return (
    <div data-testid="skill-sonar-demo" className="relative h-72 bg-[#0B111A] flex flex-col text-dark-on-surface select-none overflow-hidden">
      <StudioBackdrop
        src={BESPOKE_IMAGES.vpsGateway}
        alt="声呐雷达多节点网络延迟探针背景"
        scrimClass="bg-[#070B12]/78"
      />
      <div className="relative z-10 px-3.5 py-2 bg-[#080D14]/90 border-b border-white/10 flex items-center justify-between gap-2 font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary">SONAR RADAR · {TARGETS[activeTarget].label}</span>
        <span className="text-dark-primary tabular-nums">{TARGETS[activeTarget].rtt} RTT</span>
      </div>
      <div className="relative z-10 flex-1 flex items-center justify-center overflow-hidden">
        <div className="w-48 h-48 rounded-full border border-dark-secondary/30 bg-[#0B111A]/55 backdrop-blur-xs flex items-center justify-center relative">
          <div className="w-32 h-32 rounded-full border border-dark-secondary/40 flex items-center justify-center">
            <div className="w-14 h-14 rounded-full border border-dark-secondary/60 animate-ping opacity-45" />
          </div>
          <div className="absolute inset-x-0 top-1/2 h-px bg-white/12" />
          <div className="absolute inset-y-0 left-1/2 w-px bg-white/12" />
          <div
            className={`absolute w-3 h-3 rounded-full bg-dark-secondary ring-4 ring-dark-secondary/30 transition-all duration-300 ${TARGETS[activeTarget].pos}`}
          />
        </div>
        <div className="absolute bottom-3 right-3.5 flex gap-1.5">
          {(Object.keys(TARGETS) as Array<keyof typeof TARGETS>).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setActiveTarget(k)}
              className={`px-2.5 py-1 rounded font-label text-[11px] whitespace-nowrap ${
                activeTarget === k ? 'bg-dark-primary text-dark-on-primary' : 'bg-black/65 border border-white/15 text-white/85'
              }`}
            >
              {TARGETS[k].label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 5. Wave Dot Matrix Demo */
export function WaveDotMatrixDemo() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(14);
  const cols = 10;
  const rows = 5;

  return (
    <div
      data-testid="skill-wave-dots-demo"
      className="relative h-72 bg-[#0B111A] flex flex-col justify-between p-4 text-dark-on-surface select-none overflow-hidden"
    >
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.neonRackMatrix}
        alt="欧氏距离波纹点阵矩阵底图"
        scrimClass="bg-[#080C14]/82"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">WAVE DOT MATRIX · 50 节点</span>
        <span className="text-dark-on-surface-variant tabular-nums">焦点索引 #{hoveredIdx ?? '--'}</span>
      </div>

      <div
        onMouseLeave={() => setHoveredIdx(null)}
        className="relative z-10 grid grid-cols-10 gap-3 mx-auto my-auto"
      >
        {Array.from({ length: cols * rows }, (_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const hr = hoveredIdx !== null ? Math.floor(hoveredIdx / cols) : -99;
          const hc = hoveredIdx !== null ? hoveredIdx % cols : -99;
          const dist = Math.hypot(r - hr, c - hc);
          const active = dist < 2.3;
          return (
            <button
              key={idx}
              type="button"
              aria-label={`激活矩阵点 ${idx + 1}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              onClick={() => setHoveredIdx(idx)}
              className={`w-4 h-4 rounded-full transition-transform duration-150 ${
                dist === 0
                  ? 'bg-dark-secondary scale-150 shadow-[0_0_12px_rgba(128,213,203,0.75)]'
                  : active
                    ? 'bg-dark-primary scale-125'
                    : 'bg-white/25 hover:bg-white/45 scale-100'
              }`}
            />
          );
        })}
      </div>

      <div className="relative z-10 font-body text-[11px] text-dark-on-surface-variant text-center">
        指针经过或点击圆点，实时计算欧氏距离场缩放波纹
      </div>
    </div>
  );
}

/* 6. Orbiting Circles Ecosystem Demo */
export function OrbitingCirclesDemo() {
  const [paused, setPaused] = useState(false);

  return (
    <div data-testid="skill-orbiting-demo" className="relative h-72 bg-[#0B111A] flex flex-col text-dark-on-surface select-none overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.cyberStage}
        alt="双轨行星公转生态可视化深空舞台"
        scrimClass="bg-[#080C14]/72"
      />
      <div className="relative z-10 px-3.5 py-2 bg-[#080D14]/85 border-b border-white/10 flex items-center justify-between font-mono text-[11px] shrink-0">
        <span className="text-dark-secondary">ORBITING RINGS · 双轨公转</span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="px-2.5 py-0.5 rounded bg-white/10 text-white hover:bg-white/20 whitespace-nowrap"
        >
          {paused ? '恢复公转' : '暂停轨道'}
        </button>
      </div>
      <div className="relative z-10 flex-1 flex items-center justify-center overflow-hidden">
        <div
          className={`w-48 h-48 rounded-full border border-dashed border-dark-primary/45 relative flex items-center justify-center ${
            paused ? '' : 'animate-orbit-cw'
          }`}
        >
          <span className="absolute -top-3 px-2 py-0.5 rounded bg-[#142032] border border-dark-primary/70 font-mono text-[11px] text-dark-primary shadow-sm">
            LLM
          </span>
          <span className="absolute -bottom-3 px-2 py-0.5 rounded bg-[#142032] border border-dark-secondary/70 font-mono text-[11px] text-dark-secondary shadow-sm">
            MCP
          </span>
        </div>
        <div
          className={`absolute w-28 h-28 rounded-full border border-dark-secondary/45 flex items-center justify-center ${
            paused ? '' : 'animate-orbit-ccw'
          }`}
        >
          <span className="absolute -right-4 px-2 py-0.5 rounded bg-[#142032] border border-dark-tertiary/70 font-mono text-[10px] text-dark-tertiary">
            RAG
          </span>
        </div>
        <div className="absolute w-11 h-11 rounded-full bg-dark-primary/25 border border-dark-primary flex items-center justify-center font-mono text-xs text-white shadow-md">
          AI
        </div>
      </div>
    </div>
  );
}

/* 7. Architectural Lamp Effect Demo */
export function LampSpotlightDemo() {
  const [lit, setLit] = useState(true);

  return (
    <div data-testid="skill-lamp-demo" className="h-72 bg-[#080D14] flex flex-col justify-between p-4 text-white relative overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.cyberStage}
        alt="舞台顶灯漫射聚焦标题暗色调舞台背景"
        scrimClass="bg-[#060910]/76"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">ARCHITECTURAL LAMP</span>
        <button
          type="button"
          onClick={() => setLit((v) => !v)}
          className="px-2.5 py-1 rounded bg-white/15 hover:bg-white/25 text-white whitespace-nowrap"
        >
          {lit ? '关闭顶灯聚光' : '点亮舞台光锥'}
        </button>
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center">
        <div
          className={`w-56 h-1.5 rounded-full transition-all duration-500 ${
            lit ? 'bg-dark-secondary shadow-[0_18px_64px_20px_rgba(128,213,203,0.48)]' : 'bg-white/15'
          }`}
        />
        <div
          className={`mt-7 font-headline text-headline-sm transition-opacity duration-300 ${
            lit ? 'text-white opacity-100' : 'text-white/35 opacity-60'
          }`}
        >
          顶灯漫射聚焦主标题
        </div>
        <p className="font-body text-body-sm text-white/75 mt-1.5 max-w-xs">
          零 Canvas 纯渐变光锥，适合发布页与价格模块首屏聚光
        </p>
      </div>
    </div>
  );
}

/* 8. Multi-Layer 3D Depth Parallax Card Demo */
export function ThreeDDepthCardDemo() {
  const [offset, setOffset] = useState({ x: 6, y: -4 });

  return (
    <div
      data-testid="skill-3d-depth-demo"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setOffset({
          x: Math.round(((e.clientX - r.left) / r.width - 0.5) * 18),
          y: Math.round(((e.clientY - r.top) / r.height - 0.5) * -14),
        });
      }}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className="relative h-72 bg-[#0B111A] p-4 flex items-center justify-center select-none overflow-hidden"
      style={{ perspective: '820px' }}
    >
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.obsidianTitanium}
        alt="3D 景深悬浮卡片拉丝钛金舞台背景"
        scrimClass="bg-[#080C12]/74"
      />
      <div
        className="relative z-10 w-80 max-w-full p-3.5 rounded-lg bg-[#101826]/90 border border-white/20 text-white shadow-xl transition-transform duration-150"
        style={{ transform: `rotateY(${offset.x}deg) rotateX(${offset.y}deg)` }}
      >
        <div className="relative h-28 rounded overflow-hidden border border-white/15">
          <img
            src={SKILL_SHOWCASE_IMAGES.luminousAfter}
            alt="等距玻璃钛金核心三维产品图板"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
          <span
            className="absolute bottom-2 left-2.5 font-mono text-[10px] text-dark-secondary transition-transform duration-150"
            style={{ transform: `translateX(${offset.x * 0.45}px) translateZ(18px)` }}
          >
            Z-LAYER +18PX · DEPTH PARALLAX
          </span>
        </div>
        <div
          className="font-headline text-title-md mt-2.5 transition-transform duration-150"
          style={{ transform: `translateX(${offset.x * 0.8}px) translateZ(28px)` }}
        >
          多层 3D 视差悬浮摄影卡
        </div>
        <p className="font-body text-[11px] text-white/75 mt-0.5">
          图板与标题随鼠标位移产生 Z 轴景深差
        </p>
      </div>
    </div>
  );
}

/* 9. Rotating Conic Glowing Border Demo */
export function ConicBorderDemo() {
  const [tone, setTone] = useState<'teal' | 'copper'>('teal');

  return (
    <div data-testid="skill-conic-border-demo" className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.crystalRefraction}
        alt="流光锥形渐变边框晶体折射背景"
        scrimClass="bg-[#090E16]/78"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">CONIC GLOWING BORDER</span>
        <button
          type="button"
          onClick={() => setTone((t) => (t === 'teal' ? 'copper' : 'teal'))}
          className="px-2.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white whitespace-nowrap"
        >
          {tone === 'teal' ? '切至：暖铜流光' : '切至：青瓷极光'}
        </button>
      </div>

      <div className="relative z-10 mx-auto p-[1.5px] rounded-lg overflow-hidden shadow-2xl">
        <div
          className="absolute inset-[-100%] animate-orbit-cw"
          style={{
            background:
              tone === 'teal'
                ? 'conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #80D5CB 310deg, #B7C4FF 355deg)'
                : 'conic-gradient(from 0deg, transparent 0deg, transparent 250deg, #FFB59C 310deg, #F59E0B 355deg)',
          }}
        />
        <div className="relative px-7 py-5 rounded-[7px] bg-[#0D1522]/95 text-center backdrop-blur-sm">
          <div className="font-title text-title-md text-white">Conic Gradient 巡航描边按钮</div>
          <div className="font-mono text-[11px] text-dark-on-surface-variant mt-1">
            GPU transform rotate · 零 layout 重排
          </div>
        </div>
      </div>

      <div className="relative z-10 font-body text-[11px] text-white/80 text-center">
        外层锥形渐变匀速旋转 + 内层卡片遮罩，仅 1.5px 流光边线透出
      </div>
    </div>
  );
}

/* 10. Flip Words Vertical Rotation Demo */
const FLIP_WORD_BANK = ['零重排', '零外部依赖', '免费直连', '开箱即用'] as const;

export function FlipWordsDemo() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => {
      setIdx((i) => (i + 1) % FLIP_WORD_BANK.length);
    }, 2000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div data-testid="skill-flip-words-demo" className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.cyberStage}
        alt="黑曜石发布会舞台语义词槽轮换背景"
        scrimClass="bg-gradient-to-t from-[#070B12]/90 via-[#070B12]/62 to-[#070B12]/50"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">FLIP WORDS · 语义词槽轮换</span>
        <button
          type="button"
          onClick={() => setIdx((i) => (i + 1) % FLIP_WORD_BANK.length)}
          className="px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label text-[11px] whitespace-nowrap"
        >
          切下一个词
        </button>
      </div>

      <div className="relative z-10 my-auto px-5 py-6 rounded-lg bg-white/10 backdrop-blur-md border border-white/20 text-center shadow-lg">
        <div className="font-headline text-headline-sm text-white leading-relaxed">
          为你的团队构建{' '}
          <span
            key={FLIP_WORD_BANK[idx]}
            className="inline-block px-2.5 py-0.5 rounded bg-dark-secondary/20 border border-dark-secondary/60 text-dark-secondary font-bold transition-transform duration-200"
          >
            {FLIP_WORD_BANK[idx]}
          </span>{' '}
          的 AI 工作台
        </div>
      </div>

      <p className="relative z-10 font-body text-[11px] text-white/80 text-center">
        句中关键词高频切换而不改变周围正文行宽，适合首页价值主张
      </p>
    </div>
  );
}

/* 11. Blur-to-Focus Text Reveal Demo */
export function BlurTextRevealDemo() {
  const [focused, setFocused] = useState(true);

  return (
    <div data-testid="skill-blur-text-demo" className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.alpineTwilightDock}
        alt="暮色雪山湖面失焦对焦字体入场舞台背景"
        scrimClass="bg-[#070B12]/72"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">BLUR TO FOCUS REVEAL</span>
        <button
          type="button"
          onClick={() => setFocused((f) => !f)}
          className="px-2.5 py-1 rounded bg-dark-secondary text-dark-on-secondary font-label whitespace-nowrap"
        >
          {focused ? '预览失焦初始态' : '触发清晰对焦'}
        </button>
      </div>

      <div className="relative z-10 my-auto p-5 rounded-lg bg-[#0D1522]/75 backdrop-blur-md border border-white/20 text-center">
        <div
          className={`font-headline text-headline-sm transition-all duration-500 ${
            focused ? 'blur-0 opacity-100 translate-y-0' : 'blur-sm opacity-45 translate-y-1.5'
          }`}
        >
          从混沌到清晰的架构演进
        </div>
        <div className="font-mono text-[11px] text-dark-secondary mt-2">
          {focused ? 'filter: blur(0px) · opacity: 1' : 'filter: blur(6px) · opacity: 0.45'}
        </div>
      </div>

      <div className="relative z-10 font-body text-[11px] text-white/80 text-center">
        仅组合 filter + opacity + translateY，入场转场柔和高级
      </div>
    </div>
  );
}

/* 12. Shiny Metallic Sweep Text Demo */
export function ShinyTextDemo() {
  const [scheme, setScheme] = useState<'silver' | 'celadon'>('silver');

  return (
    <div data-testid="skill-shiny-text-demo" className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.obsidianTitanium}
        alt="拉丝黑钛金属扫光反光大字摄影背景"
        scrimClass="bg-[#080B10]/70"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">SHINY SWEEP TEXT</span>
        <button
          type="button"
          onClick={() => setScheme((s) => (s === 'silver' ? 'celadon' : 'silver'))}
          className="px-2.5 py-0.5 rounded bg-white/15 hover:bg-white/25 text-white whitespace-nowrap"
        >
          {scheme === 'silver' ? '切至：青瓷光斑' : '切至：钛银反光'}
        </button>
      </div>

      <div className="relative z-10 my-auto text-center px-3 py-5 rounded-lg bg-black/35 backdrop-blur-xs border border-white/15">
        <div
          className="inline-block font-headline text-headline-md font-bold text-transparent bg-clip-text animate-shimmer-text"
          style={{
            backgroundImage:
              scheme === 'silver'
                ? 'linear-gradient(110deg, #94A3B8 25%, #FFFFFF 48%, #94A3B8 72%)'
                : 'linear-gradient(110deg, #38BDF8 25%, #E0F2FE 48%, #80D5CB 72%)',
          }}
        >
          FREELLM · METALLIC SHIMMER
        </div>
        <p className="font-body text-body-sm text-white/80 mt-2">
          background-clip: text 扫光高光，禁止使用刺眼霓虹多色渐变
        </p>
      </div>

      <div className="relative z-10 font-mono text-[10px] text-white/75 text-center">
        CSS background-position 线性循环 · 零 JS 计时器
      </div>
    </div>
  );
}

/* 13. Infinite Dual-Track Marquee Demo */
const MARQUEE_ITEMS = ['DeepSeek-V4.1', 'Gemini 3.8', 'Qwen3-Coder', 'GLM-4.7-Flash', 'Groq LPU', 'OpenRouter :free'];

export function DualMarqueeDemo() {
  return (
    <div
      data-testid="skill-marquee-demo"
      className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between pause-on-hover overflow-hidden text-white"
    >
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.neonRackMatrix}
        alt="光影机柜矩阵背景上的双轨模型跑马灯"
        scrimClass="bg-[#080D16]/78"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">DUAL MARQUEE · 悬停自动暂停</span>
        <span className="text-white/75">CSS Infinite Loop</span>
      </div>

      <div className="relative z-10 flex flex-col gap-3.5 overflow-hidden my-auto">
        <div className="overflow-hidden">
          <div className="animate-marquee-x flex gap-2.5">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span
                key={`top-${i}`}
                className="px-4 py-2 rounded-md bg-white/10 backdrop-blur-sm border border-white/20 font-mono text-xs text-white whitespace-nowrap shadow-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="overflow-hidden">
          <div className="animate-marquee-reverse flex gap-2.5">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <span
                key={`bot-${i}`}
                className="px-4 py-2 rounded-md bg-[#0E2427]/85 backdrop-blur-sm border border-dark-secondary/45 font-mono text-xs text-dark-secondary whitespace-nowrap shadow-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="relative z-10 font-body text-[11px] text-white/80 text-center">
        把鼠标悬停在轨道上方即刻暂停滚动，适合模型墙与生态logo展示
      </p>
    </div>
  );
}

/* 14. Before / After Split Curtain Demo */
export function SplitCompareSliderDemo() {
  const [splitPct, setSplitPct] = useState(52);

  return (
    <div data-testid="skill-split-compare-demo" className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">BEFORE / AFTER SPLIT ({splitPct}%)</span>
        <span className="text-dark-on-surface-variant">左右拖动查看线稿 vs 高保真渲染</span>
      </div>

      <div className="relative h-44 rounded-lg border border-white/20 overflow-hidden bg-[#131C2B]">
        {/* Right: Luminous After Render */}
        <img
          src={SKILL_SHOWCASE_IMAGES.luminousAfter}
          alt="美化后高质感玻璃钛金三维界面"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <span className="absolute right-2.5 bottom-2 px-2 py-0.5 rounded bg-black/70 font-mono text-[10px] text-dark-secondary">
          AFTER · 精排渲染
        </span>

        {/* Left: Wireframe Before Blueprint */}
        <div
          className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-dark-secondary"
          style={{ width: `${splitPct}%` }}
        >
          <img
            src={SKILL_SHOWCASE_IMAGES.wireframeBefore}
            alt="美化前单色建筑线框白模对照"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="h-full max-w-none object-cover"
            style={{ width: '480px' }}
          />
          <span className="absolute left-2.5 bottom-2 px-2 py-0.5 rounded bg-black/75 font-mono text-[10px] text-white whitespace-nowrap">
            BEFORE · 灰白线框
          </span>
        </div>
      </div>

      <input
        type="range"
        min={12}
        max={88}
        value={splitPct}
        aria-label="拖动对比前后视觉效果比例"
        onChange={(e) => setSplitPct(Number(e.target.value))}
        className="w-full accent-[#80D5CB]"
      />
    </div>
  );
}

/* 15. Magnetic Pull Button Studio Demo */
export function MagneticPullButtonDemo() {
  const [pull, setPull] = useState({ x: 0, y: 0 });
  const [clicks, setClicks] = useState(0);

  return (
    <div
      data-testid="skill-magnetic-btn-demo"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const dx = Math.max(-14, Math.min(14, Math.round((e.clientX - (r.left + r.width / 2)) * 0.14)));
        const dy = Math.max(-10, Math.min(10, Math.round((e.clientY - (r.top + r.height / 2)) * 0.14)));
        setPull({ x: dx, y: dy });
      }}
      onMouseLeave={() => setPull({ x: 0, y: 0 })}
      className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between select-none text-white overflow-hidden"
    >
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.editorialSealDesk}
        alt="磁吸按钮高质感暗色亚麻工作台摄影背景"
        scrimClass="bg-[#0B0E14]/72"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">MAGNETIC CTA PULL</span>
        <span className="tabular-nums text-white/80">偏移 ({pull.x}px, {pull.y}px)</span>
      </div>

      <div className="relative z-10 my-auto flex justify-center">
        <button
          type="button"
          onClick={() => setClicks((c) => c + 1)}
          style={{ transform: `translate(${pull.x}px, ${pull.y}px)` }}
          className="px-6 py-3 rounded-lg bg-dark-primary text-dark-on-primary font-label text-label-lg shadow-xl border border-white/25 transition-transform duration-150 whitespace-nowrap"
        >
          悬停感受磁力吸附 · 已点 {clicks} 次
        </button>
      </div>

      <p className="relative z-10 font-body text-[11px] text-white/80 text-center">
        严格限制最大牵引半径 ±14px，离开立即丝滑回弹原位
      </p>
    </div>
  );
}

/* 16. WeChat SVG Interactive Accordion Drawer */
export function WeChatSvgAccordionDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div data-testid="skill-wx-accordion-demo" className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={BESPOKE_IMAGES.skillRipple}
        alt="公众号点击展开折叠图文视觉封底"
        scrimClass="bg-[#090E16]/76"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">公众号 SVG · 点击展开答案抽屉</span>
        <span className="text-white/75">0 JS · animate</span>
      </div>

      <div className="relative z-10 rounded-lg border border-white/20 bg-[#0F1724]/90 backdrop-blur-md overflow-hidden shadow-lg">
        <div className="relative h-20 overflow-hidden border-b border-white/15">
          <img
            src={BESPOKE_IMAGES.skillRipple}
            alt="推文图文折展封面缩略图"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F1724] via-transparent to-transparent" />
          <span className="absolute left-3 bottom-1.5 font-mono text-[10px] text-dark-secondary">
            图文封面图 · 点击下方热区展开长解析
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
        >
          <span className="font-title text-title-sm text-white truncate">
            点击触发「公众号推文隐藏解析」展开
          </span>
          <span className="font-mono text-[11px] text-dark-secondary shrink-0">
            {open ? '收起 ▲' : '点击展开 ▼'}
          </span>
        </button>
        {open && (
          <div className="px-3.5 py-2.5 border-t border-white/15 bg-[#092425]/90 font-body text-[11px] text-white/90">
            微信原理：外层 SVG 高度设为预览高，点击触发 &lt;animate attributeName="height"&gt; 顺滑展开，严禁 script。
          </div>
        )}
      </div>

      <div className="relative z-10 font-body text-[11px] text-white/80">
        适用于答题解析、隐藏福利码与长篇技术报告按需折展
      </div>
    </div>
  );
}

/* 17. WeChat SVG Swipe/Click Gallery Demo */
const WX_SLIDES = [
  {
    num: '01 / 03',
    title: '第 1 屏：静态 RDF 临床规范字典',
    note: '点击右侧箭头切换下一屏图解',
    img: BESPOKE_IMAGES.med01StaticRdf,
  },
  {
    num: '02 / 03',
    title: '第 2 屏：SHACL 约束实时拦截图谱',
    note: '自动拦下高危禁忌处方',
    img: BESPOKE_IMAGES.med03RuntimeOntology,
  },
  {
    num: '03 / 03',
    title: '第 3 屏：医生双签确定性闭环',
    note: '审计日志全链路可追溯',
    img: BESPOKE_IMAGES.med04AgentSafety,
  },
] as const;

export function WeChatSvgCarouselDemo() {
  const [idx, setIdx] = useState(0);
  const slide = WX_SLIDES[idx];

  return (
    <div data-testid="skill-wx-carousel-demo" className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">公众号 SVG · 点击/横滑多图画廊</span>
        <span className="tabular-nums text-white/80">{slide.num}</span>
      </div>

      <div className="relative h-44 rounded-lg overflow-hidden border border-white/20 bg-[#101826] group">
        <img
          src={slide.img}
          alt={slide.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-opacity duration-200"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
        <div className="absolute inset-x-3 bottom-2.5 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="font-title text-title-sm text-white truncate">{slide.title}</div>
            <div className="font-body text-[11px] text-white/75 truncate">{slide.note}</div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setIdx((i) => (i - 1 + WX_SLIDES.length) % WX_SLIDES.length)}
              aria-label="上一张画廊卡片"
              className="w-7 h-7 rounded bg-black/70 border border-white/25 hover:border-dark-secondary font-mono text-xs text-white"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => setIdx((i) => (i + 1) % WX_SLIDES.length)}
              aria-label="下一张画廊卡片"
              className="w-7 h-7 rounded bg-black/70 border border-white/25 hover:border-dark-secondary font-mono text-xs text-white"
            >
              →
            </button>
          </div>
        </div>
      </div>

      <div className="font-body text-[11px] text-white/75 text-center">
        同一视窗左右切换多张 16:9 图解，避免推文纵深过长
      </div>
    </div>
  );
}

/* 18. WeChat SVG Interactive Envelope / Card Reveal */
export function WeChatSvgEnvelopeDemo() {
  const [opened, setOpened] = useState(false);

  return (
    <div data-testid="skill-wx-envelope-demo" className="relative h-72 bg-[#131922] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.editorialSealDesk}
        alt="暗调亚麻卡片与金属火漆印章实拍舞台"
        scrimClass="bg-[#0B0E14]/65"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">公众号 SVG · 点击拆封信函卡</span>
        <button
          type="button"
          onClick={() => setOpened((o) => !o)}
          className="px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label whitespace-nowrap"
        >
          {opened ? '合上信封' : '点击拆开邀请函'}
        </button>
      </div>

      <div className="relative z-10 my-auto mx-auto w-full max-w-[300px] rounded-lg border border-white/25 bg-[#121925]/88 backdrop-blur-md p-5 text-center shadow-2xl transition-all duration-300">
        {opened ? (
          <div>
            <div className="font-mono text-[10px] text-dark-secondary">INVITATION UNLOCKED</div>
            <div className="font-headline text-title-md text-white mt-1.5">
              FreeLLM 2026-12 动效源码包已解锁
            </div>
          </div>
        ) : (
          <div>
            <div className="font-mono text-[10px] text-amber-300">TAP WAX SEAL TO OPEN</div>
            <div className="font-title text-title-md text-white mt-1.5">
              轻触上方按钮拆开双层火漆遮罩信封
            </div>
          </div>
        )}
      </div>

      <div className="relative z-10 font-body text-[11px] text-white/80 text-center">
        利用 SVG begin="click" + restart="never" 制造一次性拆封仪式感
      </div>
    </div>
  );
}

/* 19. WeChat SVG Shutter / Venetian Blind Transition */
export function WeChatSvgShutterDemo() {
  const [slatsOpen, setSlatsOpen] = useState(false);

  return (
    <div data-testid="skill-wx-shutter-demo" className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">公众号 SVG · 百叶窗分条切图</span>
        <button
          type="button"
          onClick={() => setSlatsOpen((s) => !s)}
          className="px-2.5 py-1 rounded bg-dark-secondary text-dark-on-secondary font-label whitespace-nowrap"
        >
          {slatsOpen ? '翻回原图 (A)' : '触发百叶窗翻转 (B)'}
        </button>
      </div>

      <div className="grid grid-cols-5 gap-1 h-44 rounded-lg overflow-hidden">
        {[0, 1, 2, 3, 4].map((col) => (
          <div
            key={col}
            style={{
              transitionDelay: `${col * 45}ms`,
              backgroundImage: `url(${
                slatsOpen ? SKILL_SHOWCASE_IMAGES.luminousAfter : SKILL_SHOWCASE_IMAGES.wireframeBefore
              })`,
              backgroundSize: '500% 100%',
              backgroundPosition: `${col * 25}% 50%`,
            }}
            className="relative h-full border border-white/15 transition-all duration-300 flex items-end justify-center pb-2"
          >
            <span className="px-1.5 py-0.5 rounded bg-black/75 font-mono text-[10px] text-white">
              {slatsOpen ? `B${col + 1}` : `A${col + 1}`}
            </span>
          </div>
        ))}
      </div>

      <div className="font-body text-[11px] text-white/75 text-center">
        5 条错峰延迟叶片切片换图，视觉呈现前后画质大片反差
      </div>
    </div>
  );
}

/* 20. Bento Modular Telemetry Grid Demo */
export function BentoTelemetryGridDemo() {
  const [activeTile, setActiveTile] = useState<'cache' | 'speed' | 'safety'>('cache');

  return (
    <div data-testid="skill-bento-grid-demo" className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">BENTO MODULAR GRID</span>
        <span className="text-dark-on-surface-variant">点击切换高光主格</span>
      </div>

      <div className="grid grid-cols-3 grid-rows-2 gap-2.5 h-48">
        <button
          type="button"
          onClick={() => setActiveTile('cache')}
          className={`relative col-span-2 row-span-2 rounded-lg p-3.5 text-left flex flex-col justify-between border overflow-hidden transition-colors ${
            activeTile === 'cache'
              ? 'border-dark-secondary'
              : 'border-white/15 hover:border-white/30'
          }`}
        >
          <img
            src={BESPOKE_IMAGES.ragHybrid}
            alt="非对称 2x2 Bento 焦点主格架构图"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080E17]/95 via-[#080E17]/55 to-[#080E17]/35" />
          <span className="relative z-10 font-mono text-[10px] text-dark-secondary">MAIN TELEMETRY · 2/3 FOCUS</span>
          <div className="relative z-10">
            <div className="font-headline text-title-md text-white">非对称 2×2 视觉主模块</div>
            <div className="font-mono text-[11px] text-white/80">主焦点配图占 2/3，辅指标占 1/3</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTile('speed')}
          className={`rounded-lg p-3 text-left border transition-colors flex flex-col justify-between ${
            activeTile === 'speed'
              ? 'bg-[#142038] border-dark-primary'
              : 'bg-[#111926] border-white/15 hover:border-white/30'
          }`}
        >
          <div className="font-mono text-xs text-dark-primary">60 FPS</div>
          <div className="font-body text-[11px] text-white/80">零重排合成</div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTile('safety')}
          className={`rounded-lg p-3 text-left border transition-colors flex flex-col justify-between ${
            activeTile === 'safety'
              ? 'bg-[#261915] border-dark-tertiary'
              : 'bg-[#111926] border-white/15 hover:border-white/30'
          }`}
        >
          <div className="font-mono text-xs text-dark-tertiary">AA ≥ 4.5</div>
          <div className="font-body text-[11px] text-white/80">高对比可读</div>
        </button>
      </div>
    </div>
  );
}

/* 21. WeChat SVG Interactive Architecture Hotspot Demo */
const WX_HOTSPOTS = [
  { id: 'client', x: '22%', y: '50%', label: 'A · 公众号零 JS 前端', detail: '纯 SVG SMIL + 内联 CSS，禁 <script> 与外链样式。' },
  { id: 'gate', x: '50%', y: '44%', label: 'B · SHACL 校验闸门', detail: 'SHACL 约束先行拦截越界参数与非法实体。' },
  { id: 'exec', x: '78%', y: '52%', label: 'C · 事务落库双签', detail: '固定 Schema 事务执行，生成可溯源审计单。' },
] as const;

export function WeChatSvgHotspotDemo() {
  const [activeId, setActiveId] = useState<'client' | 'gate' | 'exec'>('gate');
  const current = WX_HOTSPOTS.find((h) => h.id === activeId) || WX_HOTSPOTS[0];

  return (
    <div data-testid="skill-wx-hotspot-demo" className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">公众号 SVG · 架构图局部热区标注</span>
        <span className="text-white/75">点击图上热区点位</span>
      </div>

      <div className="relative h-36 rounded-lg overflow-hidden border border-white/20 bg-[#101826]">
        <img
          src={BESPOKE_IMAGES.med04AgentSafety}
          alt="医疗本体架构闭环图局部热区演示"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#070B12]/45" />
        {WX_HOTSPOTS.map((spot) => {
          const active = spot.id === activeId;
          return (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveId(spot.id)}
              style={{ left: spot.x, top: spot.y }}
              aria-label={`激活热区 ${spot.label}`}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-full font-mono text-[10px] border transition-all ${
                active
                  ? 'bg-dark-secondary text-[#061214] border-white scale-110 shadow-[0_0_16px_rgba(128,213,203,0.9)]'
                  : 'bg-black/80 text-white border-white/50 hover:border-dark-secondary'
              }`}
            >
              {spot.label.split(' · ')[0]} ✦
            </button>
          );
        })}
      </div>

      <div className="px-3 py-2 rounded bg-[#121B29] border border-white/15">
        <div className="font-mono text-[10px] text-dark-secondary">{current.label}</div>
        <div className="font-body text-[11px] text-white/90 mt-0.5 truncate">{current.detail}</div>
      </div>
    </div>
  );
}

/* 22. WeChat SVG Hold-to-Clarify & Scratch Coating Reveal Demo */
export function WeChatSvgScratchRevealDemo() {
  const [holding, setHolding] = useState(false);
  const [clarity, setClarity] = useState(18);

  useEffect(() => {
    if (!holding) return;
    const timer = window.setInterval(() => {
      setClarity((c) => Math.min(100, c + 12));
    }, 80);
    return () => window.clearInterval(timer);
  }, [holding]);

  const blurPx = Math.max(0, ((100 - clarity) / 100) * 9);

  return (
    <div data-testid="skill-wx-scratch-demo" className="h-72 bg-[#0E1520] p-4 flex flex-col justify-between text-white select-none">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">公众号 SVG · 长按渐显 / 刮卡揭秘</span>
        <span className="tabular-nums text-white/80">显影 {clarity}%</span>
      </div>

      <div className="relative h-40 rounded-lg border border-white/20 bg-[#152031] overflow-hidden flex items-center justify-center">
        <img
          src={SKILL_SHOWCASE_IMAGES.luminousAfter}
          alt="刮开涂层渐显底图"
          referrerPolicy="no-referrer"
          loading="lazy"
          style={{ filter: `blur(${blurPx.toFixed(1)}px)` }}
          className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-150"
        />
        <div className="absolute inset-0 bg-[#080E18]/65" />
        <div
          style={{ filter: `blur(${(blurPx * 0.7).toFixed(1)}px)` }}
          className="relative z-10 px-4 text-center transition-[filter] duration-150"
        >
          <div className="font-mono text-[10px] text-dark-secondary">SECRET BENCHMARK KEY</div>
          <div className="font-headline text-title-md text-white mt-1">
            Qwen3-Coder + GLM-4.7-Flash 免梯 0 元接力路由
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onPointerDown={() => setHolding(true)}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onClick={() => setClarity((c) => (c >= 100 ? 18 : Math.min(100, c + 35)))}
          className="flex-1 py-1.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-sm whitespace-nowrap"
        >
          {clarity >= 100 ? '已完全显影（再点重掩码）' : holding ? '正在指纹显影中...' : '长按 / 连点指纹揭秘'}
        </button>
        <button
          type="button"
          onClick={() => setClarity(18)}
          className="px-3 py-1.5 rounded border border-white/20 text-white/85 hover:text-white font-mono text-[11px]"
        >
          复原
        </button>
      </div>
    </div>
  );
}

/* 23. WeChat SVG 3D Click Flip Card / Quiz Lot Demo */
const WX_LOTS = [
  { front: '问答卡：DeepSeek 官方 API 有永久免费层吗？', back: '无永久免费：官网按量付费，零成本须走硅基流动 / NIM / OR' },
  { front: '抽签卡：今天适合上线哪种公众号交互？', back: '大吉 · 架构图局部热区 + 点击折叠参数说明' },
  { front: '谜题卡：为什么公众号里不能用 Three.js？', back: '微信彻底禁用 JS，交互必须由零 JS SMIL SVG 驱动' },
] as const;

export function WeChatSvgFlipLotDemo() {
  const [lotIdx, setLotIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const lot = WX_LOTS[lotIdx];

  return (
    <div data-testid="skill-wx-flip-lot-demo" className="relative h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.editorialSealDesk}
        alt="翻牌问答实拍暗调桌面质感背景"
        scrimClass="bg-[#0B0F17]/74"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">公众号 SVG · 点击抽签翻牌揭晓</span>
        <button
          type="button"
          onClick={() => {
            setFlipped(false);
            setLotIdx((i) => (i + 1) % WX_LOTS.length);
          }}
          className="px-2.5 py-0.5 rounded bg-white/15 hover:bg-white/25 font-mono text-[11px] text-white"
        >
          换一题 ({lotIdx + 1}/{WX_LOTS.length})
        </button>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={`relative z-10 my-auto w-full rounded-lg border p-5 text-left transition-all duration-300 backdrop-blur-md shadow-xl ${
          flipped
            ? 'bg-[#092728]/90 border-dark-secondary text-white'
            : 'bg-[#121A28]/88 border-white/25 text-white hover:border-dark-primary'
        }`}
      >
        <div className="font-mono text-[10px] text-dark-secondary">
          {flipped ? 'ANSWER REVEALED · 再点翻回题目' : 'QUESTION SEALED · 点击翻转揭示答案'}
        </div>
        <div className="font-headline text-title-md mt-1.5 leading-snug">
          {flipped ? lot.back : lot.front}
        </div>
      </button>

      <div className="relative z-10 font-body text-[11px] text-white/80 text-center">
        适合技术文「先抛直觉误区，点击翻牌看正确解法」双面卡片
      </div>
    </div>
  );
}

/* 24. WeChat SVG Auto Danmaku Track + Approval Seal Stamp Demo */
export function WeChatSvgDanmakuStampDemo() {
  const [stamped, setStamped] = useState(true);

  return (
    <div data-testid="skill-wx-danmaku-demo" className="relative h-72 bg-[#101620] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.cyberStage}
        alt="弹幕飘屏与审核落章黑曜石舞台背景"
        scrimClass="bg-[#090D16]/76"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">公众号 SVG · 弹幕飘屏 + 动态签章</span>
        <button
          type="button"
          onClick={() => setStamped((s) => !s)}
          className="px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label whitespace-nowrap"
        >
          {stamped ? '重盖审核印章' : '落章确认'}
        </button>
      </div>

      <div className="relative z-10 space-y-3 overflow-hidden py-3">
        <div className="animate-danmaku-x whitespace-nowrap font-mono text-xs text-dark-secondary">
          「点开才发现 SHACL 拦截真香」 · 「0 JS 也能过微信审查！」 · 「架构图用热区省了 3 屏」
        </div>
        <div
          style={{ animationDelay: '-3.8s' }}
          className="animate-danmaku-x whitespace-nowrap font-mono text-xs text-white/85"
        >
          「技术文慎用花哨弹幕，专用于专题讨论/节日彩蛋」 · 「已一键复制 SVG 源码」
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between pt-2.5 border-t border-white/15">
        <span className="font-body text-[11px] text-white/80">SMIL translate + scale 落章</span>
        <span
          className={`px-2.5 py-0.5 border-2 font-mono text-[10px] tracking-wider transition-transform duration-300 ${
            stamped
              ? 'border-[#F28B82] text-[#F28B82] -rotate-6 scale-100 opacity-100'
              : 'border-white/25 text-white/40 rotate-0 scale-110 opacity-60'
          }`}
        >
          LAB VERIFIED · 已盖章
        </span>
      </div>
    </div>
  );
}

/* 25. Cyber Glitch Text Effect Demo */
export function GlitchCyberTextDemo() {
  const [intense, setIntense] = useState(false);

  return (
    <div data-testid="skill-glitch-text-demo" className="relative h-72 bg-[#090D14] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.neonRackMatrix}
        alt="光影网络矩阵之上的赛博 RGB 故障切片标题"
        scrimClass="bg-[#070B12]/78"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">CYBER GLITCH SLICE</span>
        <button
          type="button"
          onClick={() => setIntense((i) => !i)}
          className="px-2.5 py-0.5 rounded bg-black/55 border border-white/25 hover:border-dark-primary text-white whitespace-nowrap"
        >
          {intense ? '强故障模式 ON' : '轻微赛博抖动'}
        </button>
      </div>

      <div className="relative z-10 my-auto text-center select-none py-4">
        <div
          aria-hidden="true"
          className={`font-headline text-3xl text-[#6EE7B7]/55 absolute inset-0 flex items-center justify-center ${
            intense ? 'animate-glitch-slice' : ''
          }`}
          style={{ transform: 'translate(-2px, 1px)' }}
        >
          SYSTEM // OVERRIDE
        </div>
        <div
          aria-hidden="true"
          className={`font-headline text-3xl text-[#F28B82]/55 absolute inset-0 flex items-center justify-center ${
            intense ? 'animate-glitch-slice' : ''
          }`}
          style={{ transform: 'translate(2px, -1px)' }}
        >
          SYSTEM // OVERRIDE
        </div>
        <div className="relative font-headline text-3xl tracking-wider text-white">
          SYSTEM // OVERRIDE
        </div>
      </div>

      <div className="relative z-10 font-mono text-[11px] text-white/80 text-center">
        双色 RGB 错位切片，严禁用于大段说明正文
      </div>
    </div>
  );
}

/* 26. Skeleton Shimmer + Blur-Up Image Load Demo */
export function SkeletonBlurUpDemo() {
  const [phase, setPhase] = useState<'loading' | 'blur' | 'sharp'>('sharp');

  const cyclePhase = () => {
    setPhase((p) => (p === 'loading' ? 'blur' : p === 'blur' ? 'sharp' : 'loading'));
  };

  return (
    <div data-testid="skill-skeleton-blur-demo" className="h-72 bg-[#0B111A] p-4 flex flex-col justify-between text-white">
      <div className="flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary font-semibold">SKELETON SHIMMER + BLUR-UP</span>
        <button
          type="button"
          onClick={cyclePhase}
          className="px-2.5 py-1 rounded bg-dark-primary text-dark-on-primary font-label whitespace-nowrap"
        >
          切换阶段 ({phase})
        </button>
      </div>

      <div className="relative h-44 rounded-lg border border-white/20 bg-[#121A26] overflow-hidden">
        {phase === 'loading' ? (
          <div className="w-full h-full relative bg-[#182232]">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-skeleton-shimmer" />
            <div className="absolute inset-x-4 bottom-4 space-y-2">
              <div className="h-3.5 w-2/3 rounded bg-white/15" />
              <div className="h-2.5 w-1/2 rounded bg-white/10" />
            </div>
          </div>
        ) : (
          <>
            <img
              src={SKILL_SHOWCASE_IMAGES.luminousAfter}
              alt="渐进上采样成图高清三维渲染"
              referrerPolicy="no-referrer"
              loading="lazy"
              style={{ filter: phase === 'blur' ? 'blur(9px)' : 'blur(0px)' }}
              className="w-full h-full object-cover transition-[filter] duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
            <div className="absolute left-3.5 bottom-3">
              <div className="font-title text-title-sm text-white">
                {phase === 'blur' ? '低清缩略图 Blur-Up 过渡中' : '高清渲染图零 CLS 加载完成'}
              </div>
              <div className="font-mono text-[10px] text-dark-secondary">aspect-video 锁死宽高 · CLS = 0.00</div>
            </div>
          </>
        )}
      </div>

      <div className="font-body text-[11px] text-white/75 text-center">
        点击右上角按钮循环体验「骨架屏微光 → 模糊上采样 → 锐利成图」
      </div>
    </div>
  );
}

/* 27. Liquid Blob Fill & Jelly Spring Buttons Demo */
export function LiquidBlobButtonDemo() {
  const [filled, setFilled] = useState(false);
  const [jellyCount, setJellyCount] = useState(0);

  return (
    <div data-testid="skill-liquid-button-demo" className="relative h-72 bg-[#0F1724] p-4 flex flex-col justify-between text-white overflow-hidden">
      <StudioBackdrop
        src={SKILL_SHOWCASE_IMAGES.biolumLiquid}
        alt="液态水银与生物荧光流体微距摄影背景"
        scrimClass="bg-[#070D14]/70"
      />
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">LIQUID BLOB + JELLY SPRING</span>
        <span className="text-white/85 tabular-nums">已回弹 {jellyCount} 次</span>
      </div>

      <div className="relative z-10 my-auto flex items-center justify-center gap-3.5 flex-wrap">
        <button
          type="button"
          onMouseEnter={() => setFilled(true)}
          onMouseLeave={() => setFilled(false)}
          onClick={() => setFilled((f) => !f)}
          className="relative overflow-hidden px-6 py-3 rounded-full bg-black/45 backdrop-blur-sm border border-dark-secondary/75 font-label text-label-md text-white transition-colors"
        >
          <span
            aria-hidden="true"
            style={{ transform: filled ? 'translateY(0%)' : 'translateY(105%)' }}
            className="absolute inset-0 bg-dark-secondary transition-transform duration-300 ease-out"
          />
          <span className={`relative z-10 ${filled ? 'text-[#081217]' : 'text-white'}`}>
            液态注水填充按钮
          </span>
        </button>

        <button
          type="button"
          onClick={() => setJellyCount((c) => c + 1)}
          className="px-5 py-3 rounded-lg bg-dark-primary text-dark-on-primary font-label text-label-md shadow-lg transition-transform active:scale-x-110 active:scale-y-90 hover:scale-105 duration-150"
        >
          果冻弹性点按 ({jellyCount})
        </button>
      </div>

      <div className="relative z-10 font-mono text-[11px] text-white/80 text-center">
        仅变换 transform scale 与遮罩位，0ms 布局重排
      </div>
    </div>
  );
}

/* 28. Canvas 24-Bar Audio Spectrum Visualizer Demo */
export function AudioSpectrumCanvasDemo() {
  const [preset, setPreset] = useState<'ambient' | 'bass'>('ambient');
  const [muted, setMuted] = useState(false);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const visibleRef = useVisibleCanvasGuard(hostRef);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 360;
    let h = 230;
    let raf = 0;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(240, r.width);
      h = Math.max(180, r.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let tick = 0;
    let drawnOnce = false;
    const bars = 24;

    const render = () => {
      if (!visibleRef.current && drawnOnce) {
        if (!reduced) raf = window.requestAnimationFrame(render);
        return;
      }
      drawnOnce = true;
      tick += reduced ? 0 : preset === 'bass' ? 0.12 : 0.06;

      ctx.fillStyle = '#091018';
      ctx.fillRect(0, 0, w, h);

      const gap = 4;
      const barW = Math.max(4, (w - 40 - gap * (bars - 1)) / bars);
      const baseY = h - 24;

      for (let i = 0; i < bars; i++) {
        const amp = muted
          ? 0.08
          : preset === 'bass' && i < 8
            ? 0.45 + 0.48 * Math.abs(Math.sin(tick * 1.4 + i * 0.45))
            : 0.22 + 0.65 * Math.abs(Math.sin(tick + i * 0.38) * Math.cos(tick * 0.5 + i * 0.19));
        const barH = Math.max(4, amp * (h - 76));
        const x = 20 + i * (barW + gap);
        ctx.fillStyle = i % 3 === 0 ? '#9DC5FF' : '#80D5CB';
        ctx.fillRect(x, baseY - barH, barW, barH);
      }

      if (!reduced) raf = window.requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [preset, muted, visibleRef]);

  return (
    <div ref={hostRef} data-testid="skill-audio-eq-demo" className="relative h-72 bg-[#091018] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-x-3.5 top-2.5 flex items-center justify-between font-mono text-[11px]">
        <span className="text-dark-secondary">CANVAS 24-BAND AUDIO EQ</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPreset((p) => (p === 'ambient' ? 'bass' : 'ambient'))}
            className="px-2.5 py-0.5 rounded bg-black/60 border border-white/15 text-white hover:border-dark-primary"
          >
            {preset === 'bass' ? '重低音模式' : '环境声波'}
          </button>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="px-2.5 py-0.5 rounded bg-black/60 border border-white/15 text-dark-secondary"
          >
            {muted ? '已静音' : 'Pause/Mute'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* 29. Winter Frost Ice, Cracks & Pixel Skaters Frosted Prompt Bar Demo */
const SNOWFLAKES = [
  { left: '8%', delay: '0s', size: 4 },
  { left: '22%', delay: '-1.3s', size: 5 },
  { left: '37%', delay: '-2.6s', size: 3 },
  { left: '53%', delay: '-0.8s', size: 4 },
  { left: '68%', delay: '-3.1s', size: 5 },
  { left: '82%', delay: '-1.9s', size: 4 },
  { left: '91%', delay: '-0.4s', size: 3 },
] as const;

export function WinterFrostSkatersDemo() {
  const [promptVal, setPromptVal] = useState('Make changes, add new features, ask for anything');
  const [mode, setMode] = useState<'Default' | 'Frost UI'>('Default');
  const [snowOn, setSnowOn] = useState(true);
  const [submittedNotice, setSubmittedNotice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedNotice(`已捕获指令：${promptVal.slice(0, 28)}`);
    window.setTimeout(() => setSubmittedNotice(''), 2200);
  };

  return (
    <div
      data-testid="skill-winter-frost-demo"
      className="relative h-72 bg-[#DDEEFF] p-4 flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Glacial Frost Real Studio Texture Backdrop */}
      <img
        src={SKILL_SHOWCASE_IMAGES.winterIceFrost}
        alt="冬日冰面结晶霜花与冰刀滑痕背景"
        referrerPolicy="no-referrer"
        loading="lazy"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#EAF5FF]/78 via-[#DCEEFF]/68 to-[#CEE6FA]/82"
      />

      {/* Ambient Drift Snowflakes */}
      {snowOn && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
          {SNOWFLAKES.map((f, i) => (
            <span
              key={i}
              style={{ left: f.left, animationDelay: f.delay, width: f.size, height: f.size }}
              className="absolute top-6 rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.9)] animate-snow-drift"
            />
          ))}
        </div>
      )}

      {/* Top Instrument Header */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[11px] text-[#173A5E]">
        <span className="font-semibold">WINTER FROST & PIXEL SKATERS</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSnowOn((s) => !s)}
            className="px-2.5 py-0.5 rounded bg-white/75 border border-[#7EB6E8]/60 hover:bg-white text-[#14395C] whitespace-nowrap"
          >
            {snowOn ? '暂停飘雪' : '开启雪花'}
          </button>
          <span className="tabular-nums text-[#2A5885]">{submittedNotice || '霜晶 + 冰裂 + 像素滑冰'}</span>
        </div>
      </div>

      {/* Frosted Ice Pill Prompt Bar with Pixel Skaters & Cracks */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 my-auto mx-auto w-full max-w-[460px] rounded-[26px] border border-[#6EAEE6] bg-gradient-to-b from-[#CBE7FF]/92 via-[#DDF1FF]/90 to-[#BFE1FC]/92 backdrop-blur-md shadow-[0_12px_30px_-8px_rgba(45,105,165,0.38),inset_0_1px_1px_rgba(255,255,255,0.9)] px-4 pt-3.5 pb-3"
      >
        {/* Corner Frost Crystals + Hairline Ice Cracks (non-blocking) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 460 100"
          className="absolute inset-0 w-full h-full pointer-events-none rounded-[26px]"
        >
          {/* Left & Bottom Ice Cracks */}
          <path d="M 10 66 L 44 70 L 76 76 L 96 81" stroke="#FFFFFF" strokeWidth="1.2" fill="none" opacity="0.85" />
          <path d="M 155 58 L 166 78 L 176 96" stroke="#FFFFFF" strokeWidth="1.1" fill="none" opacity="0.8" />
          <path d="M 264 4 L 278 32 L 292 52" stroke="#FFFFFF" strokeWidth="1.1" fill="none" opacity="0.8" />
          {/* Top-Right Frost Crystals */}
          <path d="M 412 12 L 424 22 M 418 8 L 418 26 M 436 16 L 450 8 M 443 6 L 446 22" stroke="#85B8E6" strokeWidth="1.3" strokeLinecap="round" opacity="0.7" />
          {/* Subtle Skate Trail */}
          <path d="M 332 40 Q 375 30 418 14" stroke="#68A4DA" strokeWidth="1.1" strokeDasharray="3 3" fill="none" opacity="0.55" />
        </svg>

        {/* Animated Pixel Art Skaters Pulling Sled Across Top-Right Rim */}
        <div aria-hidden="true" className="absolute right-8 -top-1 pointer-events-none animate-skate-glide">
          <svg width="78" height="36" viewBox="0 0 78 36" shapeRendering="crispEdges">
            {/* Front Pixel Skater pulling rope */}
            <rect x="10" y="6" width="5" height="5" fill="#F3C9A6" />
            <rect x="10" y="3" width="5" height="3" fill="#475569" />
            <rect x="9" y="11" width="7" height="8" fill="#1E3A5F" />
            <rect x="8" y="13" width="9" height="2" fill="#E05D44" />
            <rect x="10" y="19" width="2" height="6" fill="#0F172A" />
            <rect x="14" y="19" width="2" height="6" fill="#0F172A" />
            <rect x="9" y="25" width="4" height="1.5" fill="#94A3B8" />
            <rect x="14" y="25" width="4" height="1.5" fill="#94A3B8" />
            {/* Tow rope */}
            <line x1="16" y1="15" x2="29" y2="21" stroke="#5A7E9E" strokeWidth="1" />
            {/* Tiny Red Sled 1 */}
            <rect x="26" y="17" width="12" height="5" fill="#C94A38" />
            <rect x="24" y="22" width="16" height="2" fill="#475569" />
            <rect x="28" y="13" width="8" height="4" fill="#3B82F6" />
            {/* Rear Pixel Skater */}
            <rect x="46" y="9" width="5" height="5" fill="#F3C9A6" />
            <rect x="46" y="7" width="5" height="2" fill="#334155" />
            <rect x="45" y="14" width="7" height="7" fill="#0F766E" />
            <rect x="46" y="21" width="2" height="5" fill="#0F172A" />
            <rect x="50" y="21" width="2" height="5" fill="#0F172A" />
            {/* Rear Mini Sled */}
            <line x1="52" y1="18" x2="60" y2="23" stroke="#5A7E9E" strokeWidth="1" />
            <rect x="58" y="19" width="11" height="4" fill="#D9534F" />
            <rect x="56" y="23" width="15" height="1.5" fill="#475569" />
          </svg>
        </div>

        <input
          type="text"
          value={promptVal}
          onChange={(e) => setPromptVal(e.target.value)}
          aria-label="冬日霜花输入框体验"
          className="relative z-10 w-full bg-transparent text-[#244361] placeholder-[#4E7092] font-body text-body-md outline-none pr-28"
        />

        <div className="relative z-10 mt-3 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setPromptVal('Generate frosted winter UI with crystal cracks and skaters')}
            title="填入示例提示词"
            className="w-8 h-8 rounded-full bg-white/65 hover:bg-white border border-white/80 text-[#345473] flex items-center justify-center font-mono text-base transition-colors"
          >
            +
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'Default' ? 'Frost UI' : 'Default'))}
              className="px-2.5 py-1 rounded-full bg-white/45 hover:bg-white/75 text-[#2D4D6B] font-label text-xs whitespace-nowrap transition-colors"
            >
              {mode} ▾
            </button>
            <button
              type="submit"
              aria-label="发送冬日主题指令"
              className="w-8 h-8 rounded-full bg-[#243242] hover:bg-[#16202B] text-white flex items-center justify-center shadow-sm transition-colors"
            >
              <span className="w-2.5 h-2.5 rounded-[2px] border-2 border-white/90 inline-block" />
            </button>
          </div>
        </div>
      </form>

      <div className="relative z-10 font-body text-[11px] text-[#1C3F61] text-center">
        可真实输入互动：顶部透明霜晶角标 + SVG 冰裂纹理 + GPU 像素滑冰小人巡航
      </div>
    </div>
  );
}
