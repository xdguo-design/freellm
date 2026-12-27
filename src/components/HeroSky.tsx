import { useEffect, useRef } from 'react';

/**
 * C919 云海地标横幅：去程左→右依次露出沈阳/哈尔滨/北京/长春/天津，
 * 飞出屏外后云下交叉淡化换回程全景，右→左露出太原/洛阳/冰雪大世界/西安/大连。
 * 云洞由飞机位置范围驱动：飞进地标范围散开，飞出合上，同一时刻只露一座。
 * 内容默认可见（全景图直接渲染），动画只叠加云层与飞机；
 * prefers-reduced-motion 时无云、飞机静止、全景完整露出。
 */
const GO = [15, 34, 50, 68, 89];
const BACK = [88, 68, 50, 32, 12];
const FLY = 18000;
const PAUSE = 1500;

export function HeroSky({ alt }: { alt: string }) {
  const skyRef = useRef<HTMLDivElement | null>(null);
  const jetRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const sky = skyRef.current;
    const jet = jetRef.current;
    if (!sky || !jet) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const DUR = (FLY + PAUSE) * 2;
    const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
    const smooth = (u: number) => {
      const x = clamp(u, 0, 1);
      return x * x * (3 - 2 * x);
    };
    let raf = 0;
    let t0: number | null = null;

    const frame = (ts: number) => {
      if (t0 === null) t0 = ts;
      const t = (ts - t0) % DUR;
      const W = sky.clientWidth;
      const H = sky.clientHeight;
      const back = t >= FLY + PAUSE;
      const lt = back ? t - (FLY + PAUSE) : t;
      const flying = lt < FLY;
      const prog = clamp(lt / FLY, 0, 1);
      // 屏外停留段在云下交叉淡化切换全景
      sky.classList.toggle('is-return', t >= FLY && t < FLY + PAUSE + FLY);
      const xp = back ? 112 - 124 * prog : -12 + 124 * prog;
      const x = (xp / 100) * W;
      const y = H * (0.24 + 0.05 * Math.sin(prog * Math.PI * 3));
      const dy = ((H * 0.05 * Math.cos(prog * Math.PI * 3) * Math.PI * 3) / FLY) * 1000;
      const dx = ((124 / 100) * W) / FLY * 1000 * (back ? -1 : 1);
      const ang = clamp((Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI, -6, 6);
      jet.style.left = `${x - jet.clientWidth / 2}px`;
      jet.style.top = `${y - jet.clientHeight / 2}px`;
      jet.style.transform = `rotate(${(back ? -ang : ang).toFixed(1)}deg) scaleX(${back ? -1 : 1})`;
      // 范围逻辑：飞进地标范围散开，飞出合上，只露一座
      const LM = back ? BACK : GO;
      let near = LM[0];
      let dist = 1e9;
      for (const lx of LM) {
        const dd = Math.abs(xp - lx);
        if (dd < dist) {
          dist = dd;
          near = lx;
        }
      }
      const open = flying ? smooth(1 - dist / (back ? 7 : 9.5)) : 0;
      const breathe = 1 + 0.02 * Math.sin(ts / 1600);
      sky.style.setProperty('--mx', `${((near + 7.5) / 1.15).toFixed(2)}%`); // 云层115%宽左移7.5%，换算洞心对齐地标
      sky.style.setProperty('--my', '57.4%');
      sky.style.setProperty('--hr', Math.max(0.001, 11 * open * breathe).toFixed(3));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={skyRef} className="hero-sky" role="img" aria-label={alt}>
      <img className="hero-sky-pano" src="/hero/pano-go.webp" alt="" loading="eager" decoding="async" />
      <img className="hero-sky-pano hero-sky-pano-back" src="/hero/pano-back.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <img className="hero-sky-cloud" src="/hero/cloudsea.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <img ref={jetRef} className="hero-sky-jet" src="/hero/c919.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" />
    </div>
  );
}
