import React, { useEffect, useRef, useState } from 'react';
import imgXuexiangHomestay from '../assets/images/tpl_ice_xuexiang_homestay.webp';

interface SmokePuff {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface SplashDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
  isMist: boolean;
}

/**
 * 雪乡奶油雪蘑菇木屋 · 暖灯炊烟与「泼水成冰」动态舞台
 * 基于真实蓝调红灯木屋底图，叠加烟囱袅袅白烟、暖灯微光呼吸、静谧飘雪，
 * 以及庭院中自动循环并支持手动点击「再泼一次」的泼水成冰晶亮弧拱特效。
 */
export const IceXuexiangStage: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const playingRef = useRef(true);
  const splashTimeRef = useRef(0);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  const triggerSplash = () => {
    splashTimeRef.current = 0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = imgXuexiangHomestay;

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

    const lanterns: Array<[number, number, number]> = [
      [0.098, 0.468, 0.085],
      [0.308, 0.488, 0.055],
      [0.470, 0.478, 0.048],
      [0.550, 0.495, 0.055],
      [0.640, 0.490, 0.058],
      [0.675, 0.628, 0.082],
      [0.736, 0.622, 0.068],
      [0.808, 0.610, 0.072],
      [0.832, 0.475, 0.062],
    ];

    const flakes = Array.from({ length: 90 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.9 + Math.random() * 2.1,
      vx: -0.2 + Math.random() * 0.45,
      vy: 0.35 + Math.random() * 0.72,
      a: 0.25 + Math.random() * 0.55,
    }));

    const smoke: SmokePuff[] = [];
    const drops: SplashDrop[] = [];
    const cycleLen = 6.2;

    let t = 0;
    let smokeTimer = 0;
    let raf = 0;
    let last = performance.now();

    const spawnArcBurst = (angle: number, ox: number, oy: number, radius: number) => {
      const tipX = ox + Math.cos(angle) * radius;
      const tipY = oy + Math.sin(angle) * radius;
      for (let i = 0; i < 6; i++) {
        const outA = angle + (Math.random() - 0.5) * 0.55;
        const spd = 22 + Math.random() * 78;
        drops.push({
          x: tipX + (Math.random() - 0.5) * 6,
          y: tipY + (Math.random() - 0.5) * 6,
          vx: Math.cos(outA) * spd,
          vy: Math.sin(outA) * spd - 12,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.95,
          r: i < 2 ? 4 + Math.random() * 5.5 : 1.0 + Math.random() * 1.9,
          isMist: i < 2,
        });
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (playingRef.current) {
        t += dt;
        smokeTimer += dt;
        splashTimeRef.current = (splashTimeRef.current + dt) % cycleLen;
      }

      ctx.clearRect(0, 0, W, H);
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, 0, 0, W, H);
      } else {
        ctx.fillStyle = '#142033';
        ctx.fillRect(0, 0, W, H);
      }

      // 烟囱袅袅白烟
      if (smokeTimer > 0.24) {
        smokeTimer = 0;
        smoke.push({
          x: W * 0.525,
          y: H * 0.248,
          r: W * 0.012,
          vx: 10 + Math.random() * 10,
          vy: -24 - Math.random() * 14,
          life: 0,
          maxLife: 4.5 + Math.random() * 2,
        });
      }
      for (let i = smoke.length - 1; i >= 0; i--) {
        const p = smoke[i];
        if (playingRef.current) {
          p.life += dt;
          p.x += (p.vx + Math.sin(t * 1.4 + i) * 6) * dt;
          p.y += p.vy * dt;
          p.r += W * 0.0085 * dt;
        }
        const a = Math.max(0, 1 - p.life / p.maxLife) * 0.26;
        if (a <= 0.002) {
          smoke.splice(i, 1);
          continue;
        }
        const sg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
        sg.addColorStop(0, `rgba(226,238,252,${a})`);
        sg.addColorStop(1, 'rgba(226,238,252,0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 暖红灯笼呼吸微光
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      lanterns.forEach(([lx, ly, lr], idx) => {
        const pulse = 0.22 + Math.sin(t * 1.7 + idx * 0.9) * 0.07;
        const gx = lx * W;
        const gy = ly * H;
        const gr = lr * W;
        const lg = ctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
        lg.addColorStop(0, `rgba(255,140,72,${pulse})`);
        lg.addColorStop(0.5, `rgba(232,76,48,${pulse * 0.45})`);
        lg.addColorStop(1, 'rgba(232,76,48,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
      });
      ctx.restore();

      // 庭院泼水成冰人物与弧拱特效
      const px = W * 0.468;
      const py = H * 0.775;
      const st = splashTimeRef.current;
      const sc = W / 960;

      // 泼水弧度进度
      let armAngle = 0.55;
      if (st < 0.45) {
        armAngle = 0.55 - (st / 0.45) * 0.25;
      } else if (st < 1.35) {
        const p = (st - 0.45) / 0.9;
        const startA = Math.PI * 0.16;
        const endA = -Math.PI * 1.04;
        armAngle = startA + (endA - startA) * p;
        if (playingRef.current) {
          spawnArcBurst(armAngle, px, py - 26 * sc, 46 * sc);
        }
      } else if (st < 2.2) {
        armAngle = -Math.PI * 1.04 + ((st - 1.35) / 0.85) * 0.5;
      }

      // 发光冰雾主弧拱（随挥洒渐现并缓慢消散）
      if (st >= 0.45 && st < 3.8) {
        const showP = Math.min(1, (st - 0.45) / 0.9);
        const fade = st < 1.65 ? 1 : Math.max(0, 1 - (st - 1.65) / 2.15);
        const arcEnd = Math.PI * 0.12 - showP * Math.PI * 1.18;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.strokeStyle = `rgba(225,244,255,${fade * 0.65})`;
        ctx.lineWidth = 14 * sc;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(px, py - 22 * sc, 72 * sc, arcEnd, Math.PI * 0.12, false);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255,214,162,${fade * 0.42})`;
        ctx.lineWidth = 4.5 * sc;
        ctx.beginPath();
        ctx.arc(px, py - 22 * sc, 64 * sc, arcEnd, Math.PI * 0.08, false);
        ctx.stroke();
        ctx.restore();
      }

      // 更新与绘制炸裂冰晶与白雾
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        if (playingRef.current) {
          d.life += dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          d.vy += (d.isMist ? -6 : 62) * dt;
          d.vx *= 0.98;
        }
        const alpha = Math.max(0, 1 - d.life / d.maxLife);
        if (alpha <= 0) {
          drops.splice(i, 1);
          continue;
        }
        if (d.isMist) {
          const mg = ctx.createRadialGradient(d.x, d.y, 0.5, d.x, d.y, d.r * 2.2);
          mg.addColorStop(0, `rgba(240,248,255,${alpha * 0.45})`);
          mg.addColorStop(1, 'rgba(240,248,255,0)');
          ctx.fillStyle = mg;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(255,248,232,${alpha * 0.95})`;
          ctx.beginPath();
          ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 庭院泼水人物剪影
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(sc, sc);
      ctx.fillStyle = '#182230';
      ctx.strokeStyle = '#182230';
      ctx.lineCap = 'round';
      // 双腿
      ctx.lineWidth = 4.6;
      ctx.beginPath();
      ctx.moveTo(-4, -18); ctx.lineTo(-7, 0);
      ctx.moveTo(4, -18); ctx.lineTo(8, 0);
      ctx.stroke();
      // 棉袄躯干
      ctx.beginPath();
      ctx.roundRect(-9, -37, 18, 22, 6);
      ctx.fill();
      // 头部与毛线帽
      ctx.beginPath();
      ctx.arc(0, -43, 5.8, 0, Math.PI * 2);
      ctx.fill();
      // 挥洒水壶的手臂
      ctx.lineWidth = 3.8;
      ctx.beginPath();
      ctx.moveTo(4, -33);
      ctx.lineTo(Math.cos(armAngle) * 26, -33 + Math.sin(armAngle) * 26);
      ctx.stroke();
      // 暖红围巾点缀
      ctx.strokeStyle = '#D9533D';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-5, -37);
      ctx.lineTo(5, -36);
      ctx.stroke();
      ctx.restore();

      // 静谧飘雪
      for (const fl of flakes) {
        if (playingRef.current) {
          fl.x += fl.vx + Math.sin(t * 0.9 + fl.r) * 0.18;
          fl.y += fl.vy;
          if (fl.y > H + 4) {
            fl.y = -4;
            fl.x = Math.random() * W;
          }
          if (fl.x > W + 4) fl.x = -4;
          if (fl.x < -4) fl.x = W + 4;
        }
        ctx.fillStyle = `rgba(244,249,255,${fl.a})`;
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
    <div className={`relative w-full overflow-hidden rounded-xl bg-[#142033] ${className}`}>
      <canvas ref={canvasRef} className="block w-full aspect-video" />
      <div className="flex flex-wrap items-center gap-3 p-3 bg-[#F4F6FA] border-t border-slate-200">
        <button
          type="button"
          onClick={triggerSplash}
          className="min-h-[48px] px-5 rounded-xl bg-[#C8442E] text-white text-base font-semibold hover:bg-[#AE3724] transition"
        >
          再泼一次
        </button>
        <button
          type="button"
          onClick={() => setPlaying((v) => !v)}
          className="min-h-[48px] px-5 rounded-xl bg-white text-[#1E2B3A] border border-slate-300 text-base font-medium hover:bg-slate-50 transition"
        >
          {playing ? '暂停动效' : '继续动效'}
        </button>
      </div>
    </div>
  );
};
