import React from 'react';

/**
 * 诗意水墨山水与轻舟涟漪固定背景层（遵循 prefers-reduced-motion，pointer-events-none 不拦截交互）
 */
export function PoeticBackdrop() {
  return (
    <div
      className="sky-backdrop pointer-events-none fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
    >
      <div className="absolute -top-24 left-1/4 w-[28rem] h-[28rem] rounded-full bg-white/55 blur-3xl" />
      <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-sj-secondary-container/30 blur-3xl" />

      {/* 远山层峦 · 万重山剪影 */}
      <svg
        className="absolute inset-x-0 top-12 w-full h-[58vh] opacity-70"
        viewBox="0 0 1440 520"
        preserveAspectRatio="none"
        fill="none"
      >
        <defs>
          <linearGradient id="freellmMtnFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#8BB5C4" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#DFEFF3" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="freellmMtnMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5E8FA0" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#EDF6F8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="freellmMtnNear" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3E6E80" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#F2F8F9" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 240 Q140 120 290 195 T600 165 T930 140 T1240 185 L1440 150 L1440 420 L0 420 Z"
          fill="url(#freellmMtnFar)"
        />
        <path
          d="M0 290 Q110 175 230 250 T510 230 T830 210 T1150 245 T1440 205 L1440 460 L0 460 Z"
          fill="url(#freellmMtnMid)"
        />
        <path d="M0 320 C90 210 180 235 280 340 L280 520 L0 520 Z" fill="url(#freellmMtnNear)" />
        <path
          d="M1440 310 C1330 190 1220 225 1110 345 L1110 520 L1440 520 Z"
          fill="url(#freellmMtnNear)"
        />
      </svg>

      {/* 峡谷飞鸟剪影 */}
      <svg
        className="anim-bird-glide motion-reduce:animate-none absolute top-20 left-[48%] w-24 text-light-secondary"
        viewBox="0 0 120 40"
        fill="none"
      >
        <path
          d="M10 20 Q18 12 26 20 Q34 12 42 20"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M58 14 Q64 8 70 14 Q76 8 82 14"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>

      {/* 山间流动晨雾 */}
      <svg
        className="anim-mist-a motion-reduce:animate-none absolute top-24 left-[5%] w-56 md:w-80 text-white/75"
        viewBox="0 0 280 70"
        fill="currentColor"
      >
        <path d="M25 56h230c14 0 24-9 24-20s-10-19-22-20c-5-10-18-16-34-16-14 0-27 6-33 15-7-4-16-6-26-6-18 0-33 8-38 20-5-2-11-3-18-3-14 0-26 7-29 17-10 1-18 7-18 13z" />
      </svg>
      <svg
        className="anim-mist-b motion-reduce:animate-none absolute top-40 right-[12%] w-48 md:w-72 text-white/65"
        viewBox="0 0 280 70"
        fill="currentColor"
      >
        <path d="M25 56h230c14 0 24-9 24-20s-10-19-22-20c-5-10-18-16-34-16-14 0-27 6-33 15-7-4-16-6-26-6-18 0-33 8-38 20-5-2-11-3-18-3-14 0-26 7-29 17-10 1-18 7-18 13z" />
      </svg>

      {/* 江面流动水纹 */}
      <svg
        className="anim-river-flow motion-reduce:animate-none absolute top-44 right-[2%] w-[420px] opacity-55"
        viewBox="0 0 420 40"
        fill="none"
      >
        <path
          d="M20 14 Q70 9 120 14 T220 14 T320 14"
          stroke="#5E8FA0"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M90 26 Q140 21 190 26 T290 26 T390 26"
          stroke="#84D5CC"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      {/* 动态行驶的江面轻舟与水波涟漪 */}
      <div className="anim-boat-sail motion-reduce:animate-none absolute top-28 right-[10%] md:right-[14%] w-48 md:w-64">
        <svg
          viewBox="0 0 240 120"
          fill="none"
          className="anim-boat-bob motion-reduce:animate-none w-full h-auto drop-shadow-sm"
        >
          <ellipse
            className="anim-water-ripple-1 motion-reduce:animate-none"
            cx="122"
            cy="86"
            rx="70"
            ry="12"
            stroke="#3E6E80"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
          <ellipse
            className="anim-water-ripple-2 motion-reduce:animate-none"
            cx="114"
            cy="88"
            rx="56"
            ry="9"
            stroke="#006A63"
            strokeOpacity="0.35"
            strokeWidth="1.3"
          />
          <ellipse
            className="anim-water-ripple-3 motion-reduce:animate-none"
            cx="106"
            cy="89"
            rx="44"
            ry="7"
            stroke="#5E8FA0"
            strokeOpacity="0.3"
            strokeWidth="1.1"
          />
          <path
            d="M18 86 Q54 81 88 86"
            stroke="#5E8FA0"
            strokeOpacity="0.5"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M6 92 Q46 88 78 93"
            stroke="#5E8FA0"
            strokeOpacity="0.35"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M74 75 Q125 87 186 71 Q166 84 124 85 Q90 85 74 75 Z"
            fill="#2C4A57"
          />
          <path
            d="M84 74 Q125 81 176 70"
            stroke="#84D5CC"
            strokeOpacity="0.6"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path d="M106 74 C108 58 134 56 142 73 Z" fill="#3E6E80" />
          <path
            d="M112 74 C114 62 132 60 137 73"
            stroke="#CFE8EE"
            strokeOpacity="0.65"
            strokeWidth="1"
          />
          <circle cx="96" cy="63" r="3.5" fill="#2C4A57" />
          <path d="M92 67 L100 67 L102 75 L90 75 Z" fill="#2C4A57" />
          <line
            className="anim-oar-row motion-reduce:animate-none"
            x1="94"
            y1="70"
            x2="76"
            y2="87"
            stroke="#2C4A57"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M88 88 Q128 93 172 87"
            stroke="#2C4A57"
            strokeOpacity="0.2"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}
