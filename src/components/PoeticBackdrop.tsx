import React from 'react';
import imgPoeticMistBoat from '../assets/images/poetic_mist_boat_bg_1797692838275.jpg';

/**
 * 写实晨雾山水与轻舟背景层（哈苏风光写真替代旧版 SVG 剪影，低对比高留白、自然融入 #F7F9FB 页面底色）
 */
export function PoeticBackdrop() {
  return (
    <div
      className="sky-backdrop pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      {/* 写实长江三峡晨雾轻舟底图 + 渐隐遮罩确保正文与卡片对比度 */}
      <div
        className="absolute inset-x-0 top-0 h-[76vh] max-h-[820px] w-full overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.68) 48%, rgba(0,0,0,0.18) 80%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.68) 48%, rgba(0,0,0,0.18) 80%, transparent 100%)',
        }}
      >
        <img
          src={imgPoeticMistBoat}
          alt=""
          className="w-full h-full object-cover object-[72%_42%] select-none opacity-90"
        />
      </div>

      {/* 左侧轻柔雾白保护层，进一步提升 Hero 标题与副标题可读性 */}
      <div
        className="absolute inset-x-0 top-0 h-[62vh] max-h-[640px]"
        style={{
          background:
            'linear-gradient(90deg, rgba(247,249,251,0.72) 0%, rgba(237,246,248,0.34) 44%, rgba(237,246,248,0) 78%)',
        }}
      />

      {/* 极克制的缓慢流动薄雾光晕（遵循 prefers-reduced-motion） */}
      <div
        className="anim-mist-a motion-reduce:animate-none absolute top-14 left-[8%] w-[28rem] h-32 rounded-full bg-white/35 blur-3xl"
      />
      <div
        className="anim-mist-b motion-reduce:animate-none absolute top-32 right-[12%] w-[24rem] h-28 rounded-full bg-[#DCEFF4]/40 blur-3xl"
      />
    </div>
  );
}
