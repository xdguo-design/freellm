import React, { useEffect, useRef, useState } from 'react';
import { WATER_RIPPLE_SHOWCASE } from '../data/skillShowcases';

type HeroFxMode = 'constellation' | 'ripple' | 'bus';

interface HeroNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const MODE_META: Record<HeroFxMode, { label: string; status: string }> = {
  constellation: {
    label: '粒子星云',
    status: '当前效果：粒子星云 · 移动鼠标实时连线交互',
  },
  ripple: {
    label: '脉冲波纹',
    status: '当前效果：脉冲波纹 · 点击画布激起同心谐波',
  },
  bus: {
    label: '协议总线',
    status: '当前效果：协议总线 · 多节点数据流向演示',
  },
};

const QUICK_SYNC_CMD = 'npx @freellm/skill-sync add vfx-pack';

export function SkillVfxHeroLab({
  totalCount,
  onScrollToDirectory,
  onInspectRipple,
}: {
  totalCount: number;
  onScrollToDirectory: () => void;
  onInspectRipple: () => void;
}) {
  const stageRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heroMode, setHeroMode] = useState<HeroFxMode>('constellation');
  const [fxSpeed, setFxSpeed] = useState(1.0);
  const [fxDensity, setFxDensity] = useState(28);
  const [copied, setCopied] = useState(false);

  const modeRef = useRef<HeroFxMode>('constellation');
  const speedRef = useRef(1.0);
  const nodesRef = useRef<HeroNode[]>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const clickRingsRef = useRef<Array<{ x: number; y: number; r: number; alpha: number }>>([]);
  const isVisibleRef = useRef(true);

  const seedNodes = (count: number) => {
    nodesRef.current = Array.from({ length: count }, (_, i) => ({
      x: 0.34 + ((i * 37) % 62) * 0.01,
      y: 0.1 + ((i * 53) % 80) * 0.01,
      vx: (((i % 5) - 2) * 0.0009) || 0.0007,
      vy: ((((i + 2) % 5) - 2) * 0.00085) || -0.00065,
    }));
  };

  useEffect(() => {
    modeRef.current = heroMode;
  }, [heroMode]);

  useEffect(() => {
    speedRef.current = fxSpeed;
  }, [fxSpeed]);

  useEffect(() => {
    seedNodes(fxDensity);
  }, [fxDensity]);

  useEffect(() => {
    const target = stageRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = entries[0]?.isIntersecting ?? true;
      },
      { rootMargin: '120px' }
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 760;
    let height = 380;
    let t = 0;
    let rafId = 0;
    let drawnOnce = false;

    const resize = () => {
      const parent = canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(280, rect.width || 760);
      height = Math.max(280, rect.height || 380);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      if (!isVisibleRef.current && drawnOnce) {
        if (!reducedMotion) rafId = window.requestAnimationFrame(draw);
        return;
      }
      drawnOnce = true;

      const speed = speedRef.current;
      const mode = modeRef.current;
      if (!reducedMotion) t += 0.025 * speed;

      ctx.clearRect(0, 0, width, height);

      // Ambient right-aligned studio radial bloom matching dark VFX stage
      const grad = ctx.createRadialGradient(
        width * 0.74,
        height * 0.48,
        10,
        width * 0.74,
        height * 0.48,
        245
      );
      grad.addColorStop(0, 'rgba(29, 78, 216, 0.34)');
      grad.addColorStop(0.55, 'rgba(0, 106, 99, 0.20)');
      grad.addColorStop(1, 'rgba(11, 15, 16, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      if (mode === 'constellation') {
        const nodes = nodesRef.current;
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          if (!reducedMotion) {
            a.x += a.vx * speed;
            a.y += a.vy * speed;
            if (a.x < 0.30 || a.x > 0.98) a.vx *= -1;
            if (a.y < 0.08 || a.y > 0.92) a.vy *= -1;

            if (pointerRef.current.active) {
              const px = pointerRef.current.x / width;
              const py = pointerRef.current.y / height;
              const dx = px - a.x;
              const dy = py - a.y;
              const dSq = dx * dx + dy * dy;
              if (dSq > 0.0002 && dSq < 0.045) {
                a.x += dx * 0.015;
                a.y += dy * 0.015;
              }
            }
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const b = nodes[j];
            const dx = (a.x - b.x) * width;
            const dy = (a.y - b.y) * height;
            const dSq = dx * dx + dy * dy;
            if (dSq < 110 * 110) {
              const d = Math.sqrt(dSq);
              ctx.strokeStyle = `rgba(128, 213, 203, ${((1 - d / 110) * 0.48).toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(a.x * width, a.y * height);
              ctx.lineTo(b.x * width, b.y * height);
              ctx.stroke();
            }
          }

          ctx.fillStyle = '#B7C4FF';
          ctx.beginPath();
          ctx.arc(a.x * width, a.y * height, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (mode === 'ripple') {
        const rcx = width * 0.74;
        const rcy = height * 0.5;
        for (let ring = 0; ring < 4; ring++) {
          const rad = ((t * 48 + ring * 48) % 192) + 14;
          const alpha = Math.max(0, 1 - rad / 206) * 0.65;
          ctx.strokeStyle =
            ring % 2 === 0
              ? `rgba(128, 213, 203, ${alpha.toFixed(3)})`
              : `rgba(183, 196, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(rcx, rcy, rad, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#80D5CB';
        ctx.beginPath();
        ctx.arc(rcx, rcy, 8, 0, Math.PI * 2);
        ctx.fill();

        // User click ripples
        const nextRings: Array<{ x: number; y: number; r: number; alpha: number }> = [];
        for (const cr of clickRingsRef.current) {
          cr.r += 2.6 * speed;
          cr.alpha = Math.max(0, cr.alpha - 0.015 * speed);
          if (cr.alpha > 0.02) {
            ctx.strokeStyle = `rgba(128, 213, 203, ${cr.alpha.toFixed(3)})`;
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.arc(cr.x, cr.y, cr.r, 0, Math.PI * 2);
            ctx.stroke();
            nextRings.push(cr);
          }
        }
        clickRingsRef.current = nextRings;
      } else {
        const cx = width * 0.75;
        const cy = height * 0.5;
        const spokes = [
          { x: cx - 125, y: cy - 82, lbl: 'SKILL.md' },
          { x: cx + 112, y: cy - 72, lbl: 'Canvas' },
          { x: cx - 102, y: cy + 86, lbl: '3D Tilt' },
          { x: cx + 104, y: cy + 80, lbl: 'Aurora' },
        ];
        spokes.forEach((s, idx) => {
          ctx.strokeStyle = 'rgba(183, 196, 255, 0.36)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();

          const p = (t * 0.42 + idx * 0.25) % 1;
          ctx.fillStyle = '#80D5CB';
          ctx.beginPath();
          ctx.arc(cx + (s.x - cx) * p, cy + (s.y - cy) * p, 3.2, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#B7C4FF';
          ctx.beginPath();
          ctx.arc(s.x, s.y, 7, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(224, 227, 229, 0.92)';
          ctx.font = '500 11px "Source Code Pro", monospace';
          ctx.fillText(s.lbl, s.x - 24, s.y - 12);
        });

        ctx.fillStyle = '#006A63';
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#80D5CB';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCopyCmd = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(WATER_RIPPLE_SHOWCASE.installCmd).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section
      id="section-verified-skills"
      aria-label="页面特效 Skill 实时实验室"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
    >
      {/* Left Interactive VFX Live Stage (8 cols) */}
      <article
        ref={stageRef}
        className="lg:col-span-8 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 shadow-sm overflow-hidden min-h-[380px]"
      >
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
          }}
          onMouseLeave={() => {
            pointerRef.current.active = false;
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            clickRingsRef.current.push({
              x: e.clientX - rect.left,
              y: e.clientY - rect.top,
              r: 6,
              alpha: 0.9,
            });
            if (clickRingsRef.current.length > 10) clickRingsRef.current.shift();
          }}
          aria-label="页面特效 Skill 实时画布，支持鼠标连线交互或点击触发水波纹"
          className="absolute inset-0 w-full h-full pointer-events-auto cursor-crosshair"
        />

        <div className="relative z-10 p-6 flex flex-col justify-between gap-5 flex-1 pointer-events-none">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-mono text-mono-sm text-dark-on-surface-variant">
              <span className="text-dark-secondary font-semibold">页面特效实验室</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">60fps 实时渲染 · {totalCount} 款</span>
            </div>

            <div className="flex items-center gap-1.5 pointer-events-auto">
              {(Object.keys(MODE_META) as HeroFxMode[]).map((modeKey) => {
                const active = heroMode === modeKey;
                return (
                  <button
                    key={modeKey}
                    type="button"
                    onClick={() => setHeroMode(modeKey)}
                    className={`px-2.5 py-1 rounded font-label text-label-md whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-dark-primary text-dark-on-primary'
                        : 'bg-dark-surface-container/90 text-dark-on-surface-variant border border-dark-outline-variant hover:text-white'
                    }`}
                  >
                    {MODE_META[modeKey].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 my-auto max-w-md">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
              页面特效 Skill 实景馆
            </h1>
            <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
              直观预览前端动效与交互变化，点击卡片即可查看安装命令、AI 触发提示词与规范要点。
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant/80 pointer-events-auto">
            <span className="font-mono text-mono-sm text-dark-secondary tabular-nums">
              {MODE_META[heroMode].status}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onInspectRipple}
                className="px-3 py-1.5 rounded border border-dark-outline-variant bg-dark-surface-container/80 text-dark-on-surface hover:border-dark-secondary font-label text-label-sm whitespace-nowrap"
              >
                水波纹用法
              </button>
              <button
                type="button"
                onClick={onScrollToDirectory}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-dark-primary text-dark-on-primary font-label text-label-md hover:opacity-90 whitespace-nowrap"
              >
                <span>浏览全部特效</span>
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  arrow_downward
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Right Live Effect Controls & Quick Install Panel (4 cols) */}
      <aside
        aria-label="特效实时参数与快速接入"
        className="lg:col-span-4 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 gap-4"
      >
        <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
          <h2 className="font-headline text-headline-sm text-light-on-surface">实时动效调节</h2>
          <span className="font-mono text-mono-sm text-light-secondary font-semibold">LIVE</span>
        </div>

        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-label text-label-md text-light-on-surface">
              <span>动态速率</span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                {fxSpeed.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.5}
              step={0.1}
              value={fxSpeed}
              onChange={(e) => setFxSpeed(parseFloat(e.target.value) || 1.0)}
              aria-label="调整画布动态速率"
              className="w-full accent-light-primary"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between font-label text-label-md text-light-on-surface">
              <span>节点密度</span>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                {fxDensity}
              </span>
            </div>
            <input
              type="range"
              min={12}
              max={48}
              step={4}
              value={fxDensity}
              onChange={(e) => setFxDensity(parseInt(e.target.value, 10) || 28)}
              aria-label="调整粒子节点密度"
              className="w-full accent-light-secondary"
            />
          </label>
        </div>

        <pre
          className="p-3 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed"
          title={WATER_RIPPLE_SHOWCASE.installCmd}
        >
          {QUICK_SYNC_CMD}
        </pre>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
          <span className="font-body text-body-sm text-light-on-surface-variant whitespace-nowrap">
            零依赖 · 离屏休眠
          </span>
          <button
            type="button"
            onClick={handleCopyCmd}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md whitespace-nowrap transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? '已复制命令' : '复制命令'}</span>
          </button>
        </div>
      </aside>
    </section>
  );
}
