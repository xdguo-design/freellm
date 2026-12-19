import React, { useEffect, useState } from 'react';
import imgPoeticMistBoat from '../assets/images/poetic_mist_boat_bg_1797692838275.jpg';

/**
 * 写实晨雾山水与轻舟动态背景层（呼吸推镜 + 光学薄雾流动 + 江面微光 + 轻视差景深）
 */
export function PoeticBackdrop() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    const onMove = (e: MouseEvent) => {
      cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * -14;
        const ny = (e.clientY / window.innerHeight - 0.5) * -8;
        setParallax({ x: nx, y: ny });
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  return (
    <div
      className="sky-backdrop pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* 视差 + 呼吸推镜写实长江三峡晨雾轻舟底图 */}
      <div
        className="absolute inset-x-0 top-0 h-[78vh] max-h-[840px] w-full overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.68) 48%, rgba(0,0,0,0.18) 80%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.68) 48%, rgba(0,0,0,0.18) 80%, transparent 100%)',
        }}
      >
        <div
          className="w-full h-full transition-transform duration-700 ease-out motion-reduce:transition-none"
          style={{
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(1.04)`,
          }}
        >
          <img
            src={imgPoeticMistBoat}
            alt=""
            className="anim-poetic-kenburns motion-reduce:animate-none w-full h-full object-cover object-[72%_42%] select-none opacity-90"
          />
        </div>
      </div>

      {/* 流动光学晨雾层 A（山腰缓漂） */}
      <div
        className="anim-poetic-mist-a motion-reduce:animate-none absolute -top-6 right-[-10%] w-[70vw] max-w-[960px] h-[34vh] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(255,255,255,0.72) 0%, rgba(223,239,243,0.38) 55%, rgba(247,249,251,0) 100%)',
        }}
      />

      {/* 流动光学晨雾层 B（江面交界缓掠） */}
      <div
        className="anim-poetic-mist-b motion-reduce:animate-none absolute top-[22vh] left-[-12%] w-[64vw] max-w-[860px] h-[28vh] rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(247,249,251,0.82) 0%, rgba(207,232,238,0.32) 55%, rgba(247,249,251,0) 100%)',
        }}
      />

      {/* 江面微光粼粼层 */}
      <div
        className="anim-poetic-shimmer motion-reduce:animate-none absolute top-[34vh] right-[4%] w-[42vw] max-w-[540px] h-[14vh] rounded-full blur-2xl"
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.62) 45%, rgba(160,241,232,0.26) 65%, rgba(255,255,255,0) 100%)',
        }}
      />

      {/* 左侧轻柔雾白保护层，进一步提升 Hero 标题与副标题可读性 */}
      <div
        className="absolute inset-x-0 top-0 h-[62vh] max-h-[640px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(247,249,251,0.72) 0%, rgba(237,246,248,0.34) 44%, rgba(237,246,248,0) 78%)',
        }}
      />
    </div>
  );
}
