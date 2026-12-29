import React, { useCallback, useEffect, useRef, useState } from 'react';

export type DisintegratePreset = 'dust' | 'wind' | 'vapor' | 'scatter';

interface Particle {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  delay: number;
  size: number;
  r: number;
  g: number;
  b: number;
  a: number;
  seed: number;
}

const PRESETS: Array<{ id: DisintegratePreset; label: string }> = [
  { id: 'dust', label: '轻尘消散' },
  { id: 'wind', label: '微风拂散' },
  { id: 'vapor', label: '雾气升腾' },
  { id: 'scatter', label: '棱镜绽散' },
];

/** Paints a refined frosted-porcelain architectural card matching FreeLLM's sky-mist palette so real pixel particles scatter elegantly */
function paintArtwork(w: number, h: number): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const cx = w / 2;
  const cy = h / 2;
  const unit = Math.min(w, h);

  // Soft misty sky aura behind the glass card
  const aura = ctx.createRadialGradient(cx, cy, unit * 0.04, cx, cy, unit * 0.48);
  aura.addColorStop(0, 'rgba(0, 55, 176, 0.14)');
  aura.addColorStop(0.45, 'rgba(0, 106, 99, 0.12)');
  aura.addColorStop(1, 'rgba(207, 232, 238, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(cx, cy, unit * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);

  const cardW = unit * 0.86;
  const cardH = unit * 0.56;
  const rad = unit * 0.06;

  // Delicate architectural shadow halo
  ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2 + 8, cardW, cardH, rad);
  ctx.fill();

  // Outer iridescent porcelain rim
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, rad);
  const rimGrad = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
  rimGrad.addColorStop(0, '#0037B0');
  rimGrad.addColorStop(0.42, '#4E94C4');
  rimGrad.addColorStop(0.75, '#006A63');
  rimGrad.addColorStop(1, '#C9A875');
  ctx.fillStyle = rimGrad;
  ctx.fill();

  // Inner luminous frost-white glass surface
  const inset = 2.5;
  ctx.beginPath();
  ctx.roundRect(-cardW / 2 + inset, -cardH / 2 + inset, cardW - inset * 2, cardH - inset * 2, rad - 1.5);
  const bodyGrad = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
  bodyGrad.addColorStop(0, '#FFFFFF');
  bodyGrad.addColorStop(0.55, '#F0F7FA');
  bodyGrad.addColorStop(1, '#E2F0F3');
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Clipped painterly silk washes inside the card
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-cardW / 2 + inset, -cardH / 2 + inset, cardW - inset * 2, cardH - inset * 2, rad - 1.5);
  ctx.clip();

  // Soft cobalt dawn bloom (top-left)
  const orb1 = ctx.createRadialGradient(
    -cardW * 0.24,
    -cardH * 0.16,
    4,
    -cardW * 0.24,
    -cardH * 0.16,
    unit * 0.34
  );
  orb1.addColorStop(0, 'rgba(0, 55, 176, 0.34)');
  orb1.addColorStop(0.5, 'rgba(59, 130, 246, 0.18)');
  orb1.addColorStop(1, 'rgba(207, 232, 238, 0)');
  ctx.fillStyle = orb1;
  ctx.beginPath();
  ctx.arc(-cardW * 0.24, -cardH * 0.16, unit * 0.34, 0, Math.PI * 2);
  ctx.fill();

  // Soft sea-mint mist bloom (bottom-right)
  const orb2 = ctx.createRadialGradient(
    cardW * 0.28,
    cardH * 0.18,
    4,
    cardW * 0.28,
    cardH * 0.18,
    unit * 0.32
  );
  orb2.addColorStop(0, 'rgba(0, 106, 99, 0.34)');
  orb2.addColorStop(0.55, 'rgba(45, 212, 191, 0.16)');
  orb2.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = orb2;
  ctx.beginPath();
  ctx.arc(cardW * 0.28, cardH * 0.18, unit * 0.32, 0, Math.PI * 2);
  ctx.fill();

  // Subtle flowing champagne gold silk curve
  ctx.strokeStyle = 'rgba(184, 148, 92, 0.55)';
  ctx.lineWidth = Math.max(1.5, unit * 0.008);
  ctx.beginPath();
  ctx.moveTo(-cardW * 0.55, cardH * 0.22);
  ctx.bezierCurveTo(-cardW * 0.18, -cardH * 0.35, cardW * 0.16, cardH * 0.38, cardW * 0.55, -cardH * 0.18);
  ctx.stroke();

  // Fine architectural diagonal ribbon sheen
  const ribbon = ctx.createLinearGradient(-cardW * 0.4, -cardH * 0.4, cardW * 0.45, cardH * 0.4);
  ribbon.addColorStop(0, 'rgba(255,255,255,0)');
  ribbon.addColorStop(0.45, 'rgba(255,255,255,0.65)');
  ribbon.addColorStop(0.55, 'rgba(255,255,255,0.2)');
  ribbon.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = ribbon;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
  ctx.restore();

  // Refined dark-indigo editorial typography sampled as real crisp pixels
  ctx.fillStyle = '#0F2547';
  ctx.font = `600 ${Math.round(unit * 0.115)}px Georgia, "Newsreader", "Noto Serif SC", serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('光影变化', 0, -unit * 0.032);

  // Subtle subtitle line rendered as pixels too
  ctx.fillStyle = '#006A63';
  ctx.font = `500 ${Math.round(unit * 0.034)}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
  ctx.fillText('点击触发粒子消散与重聚', 0, unit * 0.092);

  // Delicate horizontal rule below title
  ctx.fillStyle = 'rgba(0, 55, 176, 0.35)';
  ctx.fillRect(-unit * 0.14, unit * 0.042, unit * 0.28, 1.5);

  ctx.restore();
  return off;
}

export function DisintegrateCanvas({
  compact = false,
  autoLoop = true,
}: {
  compact?: boolean;
  autoLoop?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const presetRef = useRef<DisintegratePreset>('dust');
  const phaseRef = useRef<'solid' | 'breaking' | 'gone' | 'restoring'>('solid');
  const phaseTimeRef = useRef(0);
  const sizeRef = useRef({ w: 600, h: 360 });
  const rafRef = useRef(0);
  const [preset, setPreset] = useState<DisintegratePreset>('dust');

  const rebuildParticles = useCallback((w: number, h: number, mode: DisintegratePreset) => {
    const off = paintArtwork(w, h);
    const ctx = off.getContext('2d');
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, w, h).data;
    const step = compact ? 5 : 4;
    const cx = w / 2;
    const cy = h / 2;
    const list: Particle[] = [];

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const i = (y * w + x) * 4;
        const a = data[i + 3];
        if (a < 28) continue;
        const seed = Math.random();
        const nx = (x - cx) / Math.max(w * 0.34, 1);
        const ny = (y - cy) / Math.max(h * 0.34, 1);

        let vx = 0;
        let vy = 0;
        let delay = 0;

        if (mode === 'dust') {
          delay = Math.max(0, (nx + 1) * 0.22 + seed * 0.22);
          vx = (58 + seed * 145) * (0.55 + Math.max(0, nx + 0.5));
          vy = -38 - seed * 96 + (Math.random() - 0.5) * 48;
        } else if (mode === 'wind') {
          delay = Math.max(0, (nx + 1) * 0.16 + seed * 0.16);
          vx = 210 + seed * 230;
          vy = (Math.random() - 0.5) * 110 - 16;
        } else if (mode === 'vapor') {
          delay = Math.max(0, (1 - ny) * 0.15 + seed * 0.22);
          vx = (Math.random() - 0.5) * 105;
          vy = -125 - seed * 185;
        } else {
          const dist = Math.hypot(nx, ny) + 0.14;
          delay = seed * 0.12;
          vx = (nx / dist) * (135 + seed * 190);
          vy = (ny / dist) * (115 + seed * 170);
        }

        list.push({
          hx: x,
          hy: y,
          x,
          y,
          vx,
          vy,
          delay,
          size: step * (0.76 + seed * 0.38),
          r: data[i],
          g: data[i + 1],
          b: data[i + 2],
          a: a / 255,
          seed,
        });
      }
    }
    particlesRef.current = list;
  }, [compact]);

  const triggerSnap = useCallback(
    (nextMode?: DisintegratePreset) => {
      const m = nextMode ?? presetRef.current;
      presetRef.current = m;
      if (nextMode) setPreset(nextMode);
      rebuildParticles(sizeRef.current.w, sizeRef.current.h, m);
      if (phaseRef.current === 'gone' || phaseRef.current === 'breaking') {
        phaseRef.current = 'restoring';
      } else {
        phaseRef.current = 'breaking';
      }
      phaseTimeRef.current = 0;
    },
    [rebuildParticles]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const w = Math.max(240, Math.min(920, canvas.clientWidth || 640));
      const h = Math.max(180, Math.min(520, canvas.clientHeight || 380));
      canvas.width = w;
      canvas.height = h;
      sizeRef.current = { w, h };
      rebuildParticles(w, h, presetRef.current);
    };
    resize();

    let lastTs = performance.now();
    phaseRef.current = 'solid';
    phaseTimeRef.current = 0;

    const draw = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      const { w, h } = sizeRef.current;

      // Airy light sky-porcelain studio canvas matching FreeLLM's global backdrop
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#F3F8FA');
      bg.addColorStop(0.5, '#E4F0F5');
      bg.addColorStop(1, '#D5E8F0');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft luminous center glow
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.45, Math.max(w, h) * 0.58);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      if (!prefersReduced) {
        phaseTimeRef.current += dt;
        const pt = phaseTimeRef.current;
        if (autoLoop) {
          if (phaseRef.current === 'solid' && pt > 1.75) {
            phaseRef.current = 'breaking';
            phaseTimeRef.current = 0;
          } else if (phaseRef.current === 'breaking' && pt > 2.15) {
            phaseRef.current = 'gone';
            phaseTimeRef.current = 0;
          } else if (phaseRef.current === 'gone' && pt > 0.25) {
            phaseRef.current = 'restoring';
            phaseTimeRef.current = 0;
          } else if (phaseRef.current === 'restoring' && pt > 1.7) {
            const order: DisintegratePreset[] = ['dust', 'wind', 'vapor', 'scatter'];
            const next = order[(order.indexOf(presetRef.current) + 1) % order.length];
            presetRef.current = next;
            setPreset(next);
            rebuildParticles(w, h, next);
            phaseRef.current = 'solid';
            phaseTimeRef.current = 0;
          }
        }
      }

      const list = particlesRef.current;
      const phase = phaseRef.current;
      const pt = phaseTimeRef.current;

      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        let progress = 0;
        if (phase === 'solid') {
          progress = 0;
        } else if (phase === 'breaking') {
          progress = Math.max(0, Math.min(1, (pt - p.delay) / 1.25));
        } else if (phase === 'gone') {
          progress = 1;
        } else {
          progress = 1 - Math.max(0, Math.min(1, (pt - p.delay * 0.65) / 1.05));
        }

        const ease = progress * progress * (3 - 2 * progress);
        const swirlX = Math.sin(progress * 5.0 + p.seed * 6.28) * 16 * ease;
        const swirlY = Math.cos(progress * 4.2 + p.seed * 6.28) * 12 * ease;
        const px = p.hx + p.vx * ease + swirlX;
        const py = p.hy + p.vy * ease + swirlY;
        const alpha = p.a * Math.max(0, 1 - Math.pow(progress, 1.55));
        if (alpha <= 0.015) continue;

        ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${alpha.toFixed(2)})`;
        const s = p.size * (1 - progress * 0.35);
        ctx.fillRect(px - s / 2, py - s / 2, s, s);
      }

      if (!prefersReduced) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    rafRef.current = requestAnimationFrame(draw);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro?.disconnect();
    };
  }, [autoLoop, rebuildParticles]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#EAF3F7]">
      <canvas
        ref={canvasRef}
        onClick={() => triggerSnap()}
        className="w-full h-full block cursor-pointer"
        title="点击触发消散 / 重聚"
      />
      {!compact && (
        <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 flex flex-wrap justify-center gap-1 p-1 rounded-xl bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-[0_4px_16px_rgba(15,23,42,0.06)] z-10 max-w-[92%]">
          {PRESETS.map((item) => {
            const active = preset === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  presetRef.current = item.id;
                  setPreset(item.id);
                  rebuildParticles(sizeRef.current.w, sizeRef.current.h, item.id);
                  phaseRef.current = 'breaking';
                  phaseTimeRef.current = 0;
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
