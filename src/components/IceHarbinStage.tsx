import React, { useEffect, useRef, useState } from 'react';
import imgHarbinPalace from '../assets/images/tpl_ice_harbin_palace.webp';

interface SnowFlake {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  a: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: 'ice' | 'amber';
}

interface TrailPt {
  x: number;
  y: number;
  life: number;
  skater: number;
}

/**
 * 哈尔滨大型冰雕城堡 · 动态光影与双人冰面滑行舞台
 * 基于真实冰雕城堡夜景底图，叠加冰蓝/暖琥珀灯光呼吸、飘雪冰雾、
 * 以及两位沿流畅弧线滑行的人物剪影（含倒影、冰刀划痕与冰屑尾迹）。
 */
export const IceHarbinStage: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [snowBoost, setSnowBoost] = useState(false);
  const playingRef = useRef(true);
  const boostRef = useRef(false);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    boostRef.current = snowBoost;
  }, [snowBoost]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = imgHarbinPalace;

    let W = 960;
    let H = 540;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(320, Math.round(rect.width || 960));
      H = Math.round(W * 9 / 16);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const flakes: SnowFlake[] = Array.from({ length: 130 }, (_, i) => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: i % 5 === 0 ? 2.2 + Math.random() * 1.4 : 0.8 + Math.random() * 1.4,
      vx: -0.25 + Math.random() * 0.65,
      vy: 0.45 + Math.random() * 1.05,
      a: 0.25 + Math.random() * 0.6,
    }));

    const sparks: Spark[] = [];
    const trails: TrailPt[] = [];

    let t = 0;
    let raf = 0;
    let last = performance.now();

    const skaterPos = (phase: number, offset: number) => {
      const u = phase + offset;
      const cx = W * 0.50;
      const cy = H * 0.845;
      const x = cx + Math.sin(u) * W * 0.29 + Math.sin(u * 2) * W * 0.04;
      const y = cy + Math.sin(u * 2 + 0.35) * H * 0.048;
      const dx = Math.cos(u) * W * 0.29 + Math.cos(u * 2) * W * 0.08;
      const dy = Math.cos(u * 2 + 0.35) * H * 0.096;
      return { x, y, dir: dx >= 0 ? 1 : -1, lean: Math.max(-0.26, Math.min(0.26, dx * 0.0014)), speed: Math.hypot(dx, dy) };
    };

    const drawSkater = (x: number, y: number, dir: number, lean: number, phase: number, isLead: boolean, isReflect: boolean) => {
      ctx.save();
      ctx.translate(x, y);
      if (isReflect) {
        ctx.scale(1, -0.72);
        ctx.globalAlpha = 0.26;
      }
      ctx.scale(dir, 1);
      ctx.rotate(lean);

      const scale = (isLead ? 1.0 : 0.9) * (W / 960) * (0.85 + (y / H - 0.78) * 1.3);
      ctx.scale(scale, scale);

      const stride = Math.sin(phase * 3.2);
      const col = isReflect ? '#10243d' : '#091423';
      const rim = isLead ? 'rgba(130,220,255,0.65)' : 'rgba(255,198,118,0.65)';

      ctx.strokeStyle = col;
      ctx.fillStyle = col;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // 滑行双腿
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(4 + stride * 5, -9);
      ctx.lineTo(1, 0);
      ctx.moveTo(0, -18);
      ctx.lineTo(-10 - stride * 7, -11);
      ctx.lineTo(-15 - stride * 8, -4);
      ctx.stroke();

      // 躯干与大衣下摆
      ctx.beginPath();
      ctx.moveTo(-6, -15);
      ctx.lineTo(-3, -33);
      ctx.lineTo(6, -32);
      ctx.lineTo(9, -15);
      ctx.closePath();
      ctx.fill();

      // 飘动围巾
      if (!isReflect) {
        ctx.strokeStyle = isLead ? '#78d4ff' : '#f4b566';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, -32);
        ctx.quadraticCurveTo(-12, -30 + Math.sin(phase * 5) * 4, -22, -26 + Math.cos(phase * 4) * 4);
        ctx.stroke();
      }

      // 舒展双臂
      ctx.strokeStyle = col;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(2, -30);
      ctx.lineTo(14, -27 - stride * 2);
      ctx.moveTo(-1, -30);
      ctx.lineTo(-12, -24 + stride * 2);
      ctx.stroke();

      // 头部与轮廓光
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(2, -39, 4.6, 0, Math.PI * 2);
      ctx.fill();

      if (!isReflect) {
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(2.5, -39, 4.6, -Math.PI * 0.45, Math.PI * 0.35);
        ctx.stroke();
        // 冰刀寒光
        ctx.strokeStyle = 'rgba(215,244,255,0.92)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-3, 0.5);
        ctx.lineTo(6, 0.5);
        ctx.stroke();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playingRef.current) t += dt;

      ctx.clearRect(0, 0, W, H);
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#0B1628';
        ctx.fillRect(0, 0, W, H);
      }

      // 冰蓝与暖琥珀灯光呼吸
      const pBlue = 0.14 + Math.sin(t * 1.1) * 0.06;
      const pAmber = 0.13 + Math.sin(t * 0.9 + 1.8) * 0.06;
      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      const gMain = ctx.createRadialGradient(W * 0.56, H * 0.38, 10, W * 0.56, H * 0.38, W * 0.28);
      gMain.addColorStop(0, `rgba(255,196,105,${pAmber})`);
      gMain.addColorStop(1, 'rgba(255,196,105,0)');
      ctx.fillStyle = gMain;
      ctx.fillRect(0, 0, W, H);

      const gArch = ctx.createRadialGradient(W * 0.22, H * 0.54, 12, W * 0.22, H * 0.54, W * 0.32);
      gArch.addColorStop(0, `rgba(98,200,255,${pBlue})`);
      gArch.addColorStop(1, 'rgba(98,200,255,0)');
      ctx.fillStyle = gArch;
      ctx.fillRect(0, 0, W, H);

      const gPlaza = ctx.createRadialGradient(W * 0.52, H * 0.85, 8, W * 0.52, H * 0.85, W * 0.38);
      gPlaza.addColorStop(0, `rgba(120,210,255,${pBlue * 0.7})`);
      gPlaza.addColorStop(1, 'rgba(120,210,255,0)');
      ctx.fillStyle = gPlaza;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      // 冰面漂移薄雾
      for (let i = 0; i < 3; i++) {
        const mx = ((t * (14 + i * 7) + i * W * 0.4) % (W * 1.4)) - W * 0.2;
        const my = H * (0.715 + i * 0.025);
        const mg = ctx.createRadialGradient(mx, my, 4, mx, my, W * 0.22);
        mg.addColorStop(0, 'rgba(214,240,255,0.14)');
        mg.addColorStop(1, 'rgba(214,240,255,0)');
        ctx.fillStyle = mg;
        ctx.fillRect(mx - W * 0.24, my - H * 0.06, W * 0.48, H * 0.12);
      }

      // 更新与绘制滑冰弧线划痕
      const s1 = skaterPos(t * 0.58, 0);
      const s2 = skaterPos(t * 0.58, 0.46);
      if (playingRef.current) {
        trails.push({ x: s1.x, y: s1.y + 1, life: 1, skater: 0 });
        trails.push({ x: s2.x, y: s2.y + 1, life: 1, skater: 1 });
        if (Math.random() < 0.72) {
          for (const s of [s1, s2]) {
            sparks.push({
              x: s.x - s.dir * 6,
              y: s.y - 1,
              vx: -s.dir * (18 + Math.random() * 44),
              vy: -14 - Math.random() * 34,
              life: 0,
              maxLife: 0.45 + Math.random() * 0.45,
              size: 1.1 + Math.random() * 1.8,
              hue: Math.random() > 0.35 ? 'ice' : 'amber',
            });
          }
        }
      }

      for (let i = trails.length - 1; i >= 0; i--) {
        trails[i].life -= playingRef.current ? dt * 0.26 : 0;
        if (trails[i].life <= 0) trails.splice(i, 1);
      }
      if (trails.length > 260) trails.splice(0, trails.length - 260);

      for (const id of [0, 1]) {
        const pts = trails.filter((p) => p.skater === id);
        for (let i = 1; i < pts.length; i++) {
          ctx.strokeStyle = `rgba(218,244,255,${pts[i].life * 0.42})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
        }
      }

      // 两位滑冰人物（先倒影后本体，按纵深排序）
      const skaters = [
        { ...s1, isLead: true, phase: t },
        { ...s2, isLead: false, phase: t + 1.4 },
      ].sort((a, b) => a.y - b.y);
      for (const s of skaters) {
        drawSkater(s.x, s.y + 1, s.dir, s.lean, s.phase, s.isLead, true);
        drawSkater(s.x, s.y, s.dir, s.lean, s.phase, s.isLead, false);
      }

      // 冰屑尾迹
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        if (playingRef.current) {
          sp.life += dt;
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 88 * dt;
        }
        const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
        if (alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = sp.hue === 'ice'
          ? `rgba(188,238,255,${alpha * 0.92})`
          : `rgba(255,212,140,${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 飘雪
      const activeCount = boostRef.current ? flakes.length : 82;
      const speedMul = boostRef.current ? 1.7 : 1;
      for (let i = 0; i < activeCount; i++) {
        const fl = flakes[i];
        if (playingRef.current) {
          fl.x += fl.vx * speedMul + Math.sin(t + i) * 0.22;
          fl.y += fl.vy * speedMul;
          if (fl.y > H + 4) {
            fl.y = -6;
            fl.x = Math.random() * W;
          }
          if (fl.x > W + 4) fl.x = -4;
          if (fl.x < -4) fl.x = W + 4;
        }
        ctx.fillStyle = `rgba(235,246,255,${fl.a})`;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div className={`relative w-full overflow-hidden rounded-xl bg-[#0B1628] ${className}`}>
      <canvas ref={canvasRef} className="block w-full aspect-video" />
      <div className="flex flex-wrap items-center gap-2 p-3 bg-[#091221]/90 border-t border-sky-400/20">
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="min-h-[44px] px-4 rounded-lg bg-sky-500/20 text-sky-100 border border-sky-300/35 text-sm font-medium hover:bg-sky-500/30 transition"
        >
          {playing ? '暂停动效' : '继续动效'}
        </button>
        <button
          type="button"
          onClick={() => setSnowBoost((v) => !v)}
          className="min-h-[44px] px-4 rounded-lg bg-amber-400/15 text-amber-100 border border-amber-300/35 text-sm font-medium hover:bg-amber-400/25 transition"
        >
          {snowBoost ? '恢复轻雪' : '切换大雪光影'}
        </button>
      </div>
    </div>
  );
};
