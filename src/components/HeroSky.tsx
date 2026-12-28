import { useEffect, useRef } from 'react';

/**
 * C919 云海地标横幅：去程左→右依次露出沈阳/哈尔滨/北京/长春/天津，
 * 飞出屏外后云下交叉淡化换回程全景，右→左露出太原/洛阳/冰雪大世界/西安/大连。
 * 云洞由飞机位置范围驱动：飞进地标范围散开，飞出合上，同一时刻只露一座；
 * 每座城市一种展开方式轮换（中心散开/左右幕布/斜向扫开/环形扩散/气泡合并）。
 * 内容默认可见（全景图直接渲染），动画只叠加云层与飞机；
 * prefers-reduced-motion 时无云、飞机静止、全景完整露出。
 */
const GO = [15, 34, 50, 68, 89];
const BACK = [88, 68, 50, 32, 12];
const FLY = 28000;
const PAUSE = 2000;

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
      const idx = LM.indexOf(near);
      const style = ((back ? idx + 2 : idx) % 5 + 5) % 5; // 每座城市一种展开方式轮换
      const dir = back ? -1 : 1;
      const breathe = 1 + 0.02 * Math.sin(ts / 1600);
      // 云洞参数：主洞 + 4 个卫星洞，半径单位为横幅宽%，ry 为高%
      let cx = near, cy = 58, rx = 11 * open * breathe, ry = rx * 2.7;
      const sat = [
        { ox: -5, oy: 7, r: 0.56 },
        { ox: 5, oy: -6, r: 0.48 },
        { ox: -3, oy: -8, r: 0.3 },
        { ox: 4, oy: 8, r: 0.3 },
      ];
      if (style === 1) {
        // 左右幕布：横向拉长椭圆，卫星洞向两侧推开
        rx = 16 * open * breathe; ry = rx * 1.9;
        sat[0].ox = -(4 + 8 * open); sat[1].ox = 4 + 8 * open;
        sat[0].oy = 2; sat[1].oy = 2; sat[0].r = 0.5; sat[1].r = 0.5;
        sat[2].r = 0.18; sat[3].r = 0.18;
      } else if (style === 2) {
        // 斜向扫开：洞心沿飞行方向斜线扫入，卫星洞拖尾
        cx = near + dir * (open - 0.5) * 9;
        cy = 58 + (0.5 - open) * 22;
        rx = 13 * open * breathe; ry = rx * 2.3;
        sat.forEach((s2, i) => { s2.ox = -dir * (3 + i * 3.2) * open; s2.oy = (3 + i * 3) * open; s2.r = 0.5 - i * 0.09; });
      } else if (style === 3) {
        // 环形扩散：半径脉冲一圈圈放大，卫星洞同心外环
        const pulse = 1 + 0.22 * Math.sin(ts / 420) * open;
        rx = 10.5 * open * pulse; ry = rx * 2.7;
        sat.forEach((s2, i) => { const a = (i * Math.PI) / 2 + ts / 2400; s2.ox = Math.cos(a) * 7 * open; s2.oy = Math.sin(a) * 16 * open; s2.r = 0.34; });
      } else if (style === 4) {
        // 气泡式：小洞在地标周围依次冒出合并成大洞
        rx = 11 * smooth((open - 0.35) / 0.65) * breathe; ry = rx * 2.7;
        const spots = [[-6, 10], [6, 8], [-5, -12], [5, -14]];
        sat.forEach((s2, i) => {
          const u = smooth((open - i * 0.16) / 0.5);
          s2.ox = spots[i][0] * (1 - 0.45 * u); s2.oy = spots[i][1] * (1 - 0.45 * u);
          s2.r = (6.5 * u) / 11; // 绝对半径随 u 生长
        });
      }
      const set = (k: string, v: number) => sky.style.setProperty(k, v.toFixed(3));
      set('--mx', (cx + 7.5) / 1.15); // 云层115%宽左移7.5%，换算洞心对齐地标
      set('--my', cy);
      set('--rx', Math.max(0.001, rx / 1.15));
      set('--ry', Math.max(0.001, ry));
      const keys = ['a', 'b', 'c', 'd'];
      sat.forEach((s2, i) => {
        const sr = style === 4 ? 11 * s2.r : rx * s2.r;
        set(`--${keys[i]}x`, s2.ox / 1.15);
        set(`--${keys[i]}y`, s2.oy);
        set(`--${keys[i]}rx`, Math.max(0.001, sr / 1.15));
        set(`--${keys[i]}ry`, Math.max(0.001, sr * 2.7));
      });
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
