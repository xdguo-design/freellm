import React, { useEffect, useRef, useState } from 'react';
import imgComicStudio from '../../assets/images/creator-comic-studio.webp';
import imgAiMusicLab from '../../assets/images/creator-ai-music-lab.webp';
import { useRafVisibility } from '../../hooks/useRafVisibility';

interface InkDrop {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
  vx: number;
  vy: number;
  isRipple: boolean;
}

interface ScreenToneDot {
  nx: number;
  ny: number;
  baseR: number;
  phase: number;
}

/**
 * 漫画分镜手绘网点与墨滴微动演示
 * 接入 useRafVisibility：离开视口、标签页隐藏或系统启用减弱动态时自动暂停渲染循环。
 */
export function CreatorComicStudioDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dropsRef = useRef<InkDrop[]>([]);
  const [paused, setPaused] = useState(false);
  const [toneDense, setToneDense] = useState(false);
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

    const cols = deviceMode === 'mobile' ? 12 : 18;
    const rows = deviceMode === 'mobile' ? 7 : 10;
    const dots: ScreenToneDot[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Keep halftone shimmer gracefully concentrated along diagonal corner bands
        const nx = (c + 0.5) / cols;
        const ny = (r + 0.5) / rows;
        const cornerWeight = Math.max(
          0,
          1 - Math.hypot(nx - 0.14, ny - 0.18) * 1.6,
          1 - Math.hypot(nx - 0.84, ny - 0.78) * 1.55
        );
        if (cornerWeight > 0.08) {
          dots.push({
            nx,
            ny,
            baseR: 1.2 + cornerWeight * 3.1,
            phase: (r * 0.65 + c * 0.48),
          });
        }
      }
    }

    const floatingMotes = Array.from({ length: deviceMode === 'mobile' ? 10 : 16 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.0 + Math.random() * 1.9,
      vy: 0.18 + Math.random() * 0.28,
      drift: (Math.random() - 0.5) * 0.24,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.35,
    }));

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle sunlit diagonal warm wash over the comic desk
      const shimmer = 0.09 + 0.04 * Math.sin(t * 0.015);
      const sunGrad = ctx.createLinearGradient(0, 0, w * 0.85, h * 0.9);
      sunGrad.addColorStop(0, `rgba(255, 244, 218, ${shimmer})`);
      sunGrad.addColorStop(0.55, 'rgba(255, 238, 200, 0.02)');
      sunGrad.addColorStop(1, 'rgba(42, 30, 20, 0.18)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Classic comic halftone screen-tone shimmer in opposite corners
      const toneAlpha = toneDense ? 0.42 : 0.22;
      const toneScale = toneDense ? 1.32 : 0.92;
      ctx.fillStyle = `rgba(30, 25, 20, ${toneAlpha})`;
      for (const dot of dots) {
        const pulse = 0.72 + 0.28 * Math.sin(t * 0.032 + dot.phase);
        const radius = dot.baseR * toneScale * pulse;
        ctx.beginPath();
        ctx.arc(dot.nx * w, dot.ny * h, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Soft diagonal hand-drawn speed-line highlight near top-left paper margin
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 248, 232, 0.22)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const offset = ((t * 0.35 + i * 28) % 120) - 20;
        const x0 = w * 0.06 + i * 16 + offset * 0.18;
        ctx.beginPath();
        ctx.moveTo(x0, h * 0.14 + offset * 0.12);
        ctx.lineTo(x0 + 26, h * 0.08 + offset * 0.12);
        ctx.stroke();
      }
      ctx.restore();

      // 4. Floating sunlit paper dust & tiny ink specks
      for (const m of floatingMotes) {
        if (isRunning) {
          m.y += m.vy;
          m.x += m.drift + Math.sin(t * 0.02 + m.phase) * 0.32;
          if (m.y > h + 10) {
            m.y = -8;
            m.x = Math.random() * w;
          }
          if (m.x < -10) m.x = w + 10;
          if (m.x > w + 10) m.x = -10;
        }
        ctx.fillStyle = `rgba(34, 27, 22, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 5. Interactive ink drops & spreading paper ripples
      const drops = dropsRef.current;
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        if (isRunning) {
          if (d.isRipple) {
            d.r += 0.95;
            d.alpha *= 0.968;
          } else {
            d.x += d.vx;
            d.y += d.vy;
            d.vy += 0.08;
            d.alpha *= 0.96;
          }
        }
        if (d.alpha < 0.02 || d.r > d.maxR) {
          drops.splice(i, 1);
          continue;
        }
        if (d.isRipple) {
          ctx.strokeStyle = `rgba(30, 26, 22, ${d.alpha})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(28, 24, 20, ${d.alpha})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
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
  }, [deviceMode, isRunning, toneDense]);

  const spawnInkAt = (nx: number, ny: number) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const x = nx * rect.width;
    const y = ny * rect.height;
    dropsRef.current.push({
      x,
      y,
      r: 3,
      maxR: 54 + Math.random() * 24,
      alpha: 0.72,
      vx: 0,
      vy: 0,
      isRipple: true,
    });
    for (let i = 0; i < 6; i++) {
      const ang = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.5;
      const spd = 0.8 + Math.random() * 1.9;
      dropsRef.current.push({
        x,
        y,
        r: 1.6 + Math.random() * 2.2,
        maxR: 999,
        alpha: 0.85,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        isRipple: false,
      });
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    spawnInkAt((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  };

  return (
    <div
      ref={wrapRef}
      onClick={handleCanvasClick}
      role="region"
      aria-label="漫画分镜手绘网点与墨滴微动预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#2A221B] select-none cursor-pointer"
    >
      <img
        src={imgComicStudio}
        alt="午后斜阳木桌上的独立漫画分镜稿、网点纸与蘸水笔墨水瓶"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#2A221B]/65 to-transparent flex items-center justify-between gap-2 text-[#FAF4E8]">
        <span className="text-[11px] font-medium tracking-wide truncate">
          纸页与分镜 · 轻点画面落一滴墨
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? '微动运行中' : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#211A14]/82 via-[#211A14]/42 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setToneDense((prev) => !prev)}
            className="min-h-[44px] px-3 rounded-lg bg-[#FAF4E8]/20 hover:bg-[#FAF4E8]/30 text-[#FAF4E8] text-xs font-medium backdrop-blur-sm transition-colors"
          >
            {toneDense ? '网点：浓郁' : '网点：细腻'}
          </button>
          <button
            type="button"
            onClick={() => spawnInkAt(0.42 + (Math.random() - 0.5) * 0.22, 0.5 + (Math.random() - 0.5) * 0.2)}
            className="min-h-[44px] px-3 rounded-lg bg-[#3B2D22]/90 hover:bg-[#4F3C2E] text-[#FAF4E8] text-xs font-medium border border-[#FAF4E8]/20 transition-colors"
          >
            轻落墨滴
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[44px] px-3 rounded-lg bg-black/35 hover:bg-black/50 text-[#FAF4E8] text-xs font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续播放' : '暂停微动'}
        </button>
      </div>
    </div>
  );
}

type MusicMood = 'ambient' | 'warm-beat' | 'pulse';

const MUSIC_MOOD_META: Record<MusicMood, { label: string; speed: number; energy: number; hue: string }> = {
  ambient: { label: '深夜氛围', speed: 0.025, energy: 0.62, hue: '226, 164, 83' },
  'warm-beat': { label: '暖调缓拍', speed: 0.048, energy: 0.88, hue: '216, 134, 72' },
  pulse: { label: '模拟脉冲', speed: 0.072, energy: 1.05, hue: '122, 188, 172' },
};

/**
 * AI 音乐合成器频谱与黑胶声波演示
 * 接入 useRafVisibility：离开视口、标签页隐藏或系统启用减弱动态时自动暂停渲染循环。
 */
export function CreatorAiMusicDemo({ deviceMode }: { deviceMode: 'desktop' | 'mobile' }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const beatBoostRef = useRef<number>(0);
  const [paused, setPaused] = useState(false);
  const [mood, setMood] = useState<MusicMood>('ambient');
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

    const barCount = deviceMode === 'mobile' ? 22 : 34;
    const phases = Array.from({ length: barCount }, (_, i) => i * 0.42 + Math.sin(i * 1.3) * 0.8);

    let rafId = 0;
    let t = 0;

    const renderFrame = () => {
      const cfg = MUSIC_MOOD_META[mood];
      ctx.clearRect(0, 0, w, h);

      // 1. Subtle studio desk lamp breathing glow
      const glowPulse = 0.14 + 0.05 * Math.sin(t * cfg.speed * 0.65);
      const lamp = ctx.createRadialGradient(w * 0.24, h * 0.34, 8, w * 0.24, h * 0.34, Math.max(w, h) * 0.56);
      lamp.addColorStop(0, `rgba(${cfg.hue}, ${glowPulse})`);
      lamp.addColorStop(1, 'rgba(20, 21, 24, 0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);

      const boost = beatBoostRef.current;
      beatBoostRef.current *= 0.92;

      // 2. Rotating translucent vinyl record ring in the upper right
      const discR = Math.min(w, h) * (deviceMode === 'mobile' ? 0.17 : 0.185);
      const discX = w - discR - 20;
      const discY = Math.max(discR + 46, h * 0.31);
      ctx.save();
      ctx.translate(discX, discY);
      ctx.rotate(t * cfg.speed * 0.45);
      // Vinyl body
      ctx.fillStyle = 'rgba(18, 19, 23, 0.72)';
      ctx.beginPath();
      ctx.arc(0, 0, discR, 0, Math.PI * 2);
      ctx.fill();
      // Concentric grooves
      for (let g = 0.52; g < 0.96; g += 0.11) {
        ctx.strokeStyle = `rgba(${cfg.hue}, ${0.14 + (g - 0.5) * 0.28})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(0, 0, discR * g, 0, Math.PI * 2);
        ctx.stroke();
      }
      // Subtle light wedge sweeping across the spinning vinyl
      ctx.fillStyle = `rgba(${cfg.hue}, 0.22)`;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, discR * 0.96, -0.32, 0.18);
      ctx.closePath();
      ctx.fill();
      // Center warm label
      ctx.fillStyle = `rgba(${cfg.hue}, 0.85)`;
      ctx.beginPath();
      ctx.arc(0, 0, discR * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#141518';
      ctx.beginPath();
      ctx.arc(0, 0, discR * 0.075, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Smooth audio waveform oscilloscope ribbon above bottom controls
      const waveBaseY = h - (deviceMode === 'mobile' ? 92 : 84);
      const waveAmp = (12 + boost * 16) * cfg.energy;
      ctx.save();
      ctx.strokeStyle = `rgba(${cfg.hue}, 0.88)`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      const step = Math.max(4, Math.floor(w / 72));
      for (let x = 0; x <= w; x += step) {
        const nx = x / w;
        const envelope = Math.sin(nx * Math.PI);
        const y =
          waveBaseY +
          Math.sin(nx * 14 + t * cfg.speed * 1.8) * waveAmp * 0.58 * envelope +
          Math.sin(nx * 27 - t * cfg.speed * 1.1) * waveAmp * 0.28 * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 4. Spectrum equalizer bars anchored cleanly along the bottom strip
      const panelPadX = 16;
      const availW = Math.max(40, w - panelPadX * 2);
      const barGap = deviceMode === 'mobile' ? 3 : 4;
      const barW = Math.max(2, (availW - barGap * (barCount - 1)) / barCount);
      const maxBarH = Math.min(48, h * 0.19);
      const barBottomY = h - 62;

      for (let i = 0; i < barCount; i++) {
        const nx = i / (barCount - 1);
        const centerWeight = 0.45 + 0.55 * Math.sin(nx * Math.PI);
        const raw =
          0.26 +
          0.42 * Math.abs(Math.sin(t * cfg.speed * 1.35 + phases[i])) +
          0.32 * Math.abs(Math.cos(t * cfg.speed * 0.85 - i * 0.27));
        const bh = Math.min(maxBarH, Math.max(4, raw * centerWeight * cfg.energy * maxBarH + boost * 14 * centerWeight));
        const bx = panelPadX + i * (barW + barGap);
        ctx.fillStyle = `rgba(${cfg.hue}, ${0.42 + 0.48 * (bh / maxBarH)})`;
        ctx.beginPath();
        ctx.roundRect(bx, barBottomY - bh, barW, bh, 2);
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
  }, [deviceMode, isRunning, mood]);

  const cycleMood = () => {
    setMood((prev) => (prev === 'ambient' ? 'warm-beat' : prev === 'warm-beat' ? 'pulse' : 'ambient'));
  };

  const triggerPulse = () => {
    beatBoostRef.current = Math.min(1.6, beatBoostRef.current + 0.95);
  };

  return (
    <div
      ref={wrapRef}
      onClick={triggerPulse}
      role="region"
      aria-label="深夜合成器频谱与黑胶声波动态预览"
      className="relative w-full h-full overflow-hidden rounded-xl bg-[#141518] select-none cursor-pointer"
    >
      <img
        src={imgAiMusicLab}
        alt="深夜暖灯隔音室中的木侧板模拟合成器、监听耳机与电容麦克风"
        className="w-full h-full object-cover object-center"
      />
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 w-full h-full" />

      <div className="pointer-events-none absolute inset-x-0 top-0 p-3 bg-gradient-to-b from-[#141518]/75 to-transparent flex items-center justify-between gap-2 text-[#F2EDE4]">
        <span className="text-[11px] font-medium tracking-wide truncate">
          深夜合成器 · 轻点画面触发声波脉冲
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm whitespace-nowrap">
          {reducedMotion ? '已遵循减弱动态' : isRunning ? '声波运行中' : '已暂停'}
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-[#111215]/90 via-[#111215]/55 to-transparent flex flex-wrap items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleMood}
            className="min-h-[44px] px-3 rounded-lg bg-[#F2EDE4]/18 hover:bg-[#F2EDE4]/28 text-[#F2EDE4] text-xs font-medium backdrop-blur-sm transition-colors"
          >
            氛围：{MUSIC_MOOD_META[mood].label}
          </button>
          <button
            type="button"
            onClick={triggerPulse}
            className="min-h-[44px] px-3 rounded-lg bg-[#E2A453]/90 hover:bg-[#EBB265] text-[#141518] text-xs font-medium transition-colors"
          >
            触发律动
          </button>
        </div>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="min-h-[44px] px-3 rounded-lg bg-black/40 hover:bg-black/55 text-[#F2EDE4] text-xs font-medium backdrop-blur-sm transition-colors"
        >
          {paused ? '继续播放' : '暂停声波'}
        </button>
      </div>
    </div>
  );
}
