import React, { useRef } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';

/**
 * IDs of high-res .webp gallery covers enhanced with unmistakable, tasteful
 * compositor-only SVG/CSS micro-motion overlays modeled on Pixel Study.
 * Zero base image replacement; all HUD pills stay strictly in bottom-right
 * to never collide with outer card top-left/top-right floating star buttons.
 */
export const LIVE_COVER_OVERLAY_IDS = [
  'sunset-bench-couple',
  'popcorn-coffee-cafe',
  'stray-cat-rescue',
  'student-graduate-resume',
] as const;

export type LiveCoverOverlayId = (typeof LIVE_COVER_OVERLAY_IDS)[number];

export function hasLiveCoverOverlay(id: string): id is LiveCoverOverlayId {
  return (LIVE_COVER_OVERLAY_IDS as readonly string[]).includes(id);
}

interface LiveCoverOverlayProps {
  id: string;
  /** Optional visibility override when already wrapped by an IntersectionObserver. */
  shouldAnimate?: boolean;
}

const OVERLAY_STYLES = `
.lco-root {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 6;
}
.lco-root.lco-paused,
.lco-root.lco-paused * {
  animation-play-state: paused !important;
}

/* Bottom-right dark frosted status pill matching Pixel Study */
.lco-pill {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 8;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2.5px 8px;
  border-radius: 9999px;
  background: rgba(2, 6, 23, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
  color: #f8fafc;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.25;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.lco-dot {
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  flex-shrink: 0;
  animation: lcoDotPulse 2.2s ease-in-out infinite;
  will-change: transform, opacity;
}
.lco-dot-amber {
  background: #fbbf24;
  box-shadow: 0 0 8px rgba(251, 191, 36, 0.85);
}
.lco-dot-warm-green {
  background: #86efac;
  box-shadow: 0 0 8px rgba(134, 239, 172, 0.85);
}
.lco-dot-emerald {
  background: #34d399;
  box-shadow: 0 0 8px rgba(52, 211, 153, 0.9);
}
@keyframes lcoDotPulse {
  0%, 100% { transform: scale(0.88); opacity: 0.72; }
  50% { transform: scale(1.18); opacity: 1; }
}

/* 1. Sunset bench couple: graceful seagulls & sparkling golden water bars */
.lco-gull-1 {
  transform-origin: center;
  animation: lcoGullArc1 13s ease-in-out infinite;
  will-change: transform, opacity;
}
.lco-gull-2 {
  transform-origin: center;
  animation: lcoGullArc2 16s ease-in-out -5s infinite;
  will-change: transform, opacity;
}
.lco-gull-3 {
  transform-origin: center;
  animation: lcoGullArc3 19s ease-in-out -9.5s infinite;
  will-change: transform, opacity;
}
.lco-wing-a {
  transform-origin: 50% 50%;
  animation: lcoWingFlap 1.9s ease-in-out infinite;
}
.lco-wing-b {
  transform-origin: 50% 50%;
  animation: lcoWingFlap 2.3s ease-in-out -0.7s infinite;
}
.lco-wing-c {
  transform-origin: 50% 50%;
  animation: lcoWingFlap 2.1s ease-in-out -1.4s infinite;
}
@keyframes lcoGullArc1 {
  0% { transform: translate3d(-18px, 6px, 0) scale(0.95); opacity: 0.55; }
  25% { opacity: 0.92; }
  50% { transform: translate3d(52px, -10px, 0) scale(1.06); opacity: 0.95; }
  80% { opacity: 0.78; }
  100% { transform: translate3d(118px, 4px, 0) scale(0.88); opacity: 0.4; }
}
@keyframes lcoGullArc2 {
  0% { transform: translate3d(16px, 8px, 0) scale(0.85); opacity: 0.45; }
  28% { opacity: 0.88; }
  58% { transform: translate3d(-44px, -7px, 0) scale(0.96); opacity: 0.85; }
  100% { transform: translate3d(-96px, 6px, 0) scale(0.8); opacity: 0.35; }
}
@keyframes lcoGullArc3 {
  0% { transform: translate3d(-10px, 3px, 0) scale(0.78); opacity: 0.4; }
  35% { opacity: 0.82; }
  68% { transform: translate3d(42px, -8px, 0) scale(0.88); opacity: 0.8; }
  100% { transform: translate3d(88px, 2px, 0) scale(0.75); opacity: 0.3; }
}
@keyframes lcoWingFlap {
  0%, 100% { transform: scaleY(1); }
  50% { transform: scaleY(0.42); }
}

.lco-sea-glint {
  transform-origin: center;
  animation: lcoSeaGlint 3.8s ease-in-out infinite alternate;
  will-change: transform, opacity;
}
.lco-sea-glint-2 { animation-duration: 4.9s; animation-delay: -1.4s; }
.lco-sea-glint-3 { animation-duration: 4.3s; animation-delay: -2.6s; }
.lco-sea-glint-4 { animation-duration: 5.4s; animation-delay: -3.5s; }
@keyframes lcoSeaGlint {
  0% { transform: translate3d(-8%, 0, 0) scaleX(0.9); opacity: 0.3; }
  100% { transform: translate3d(8%, 0, 0) scaleX(1.14); opacity: 0.86; }
}

/* 2. Popcorn coffee cafe: lush curling white steam + golden sunlit motes */
.lco-steam {
  transform-origin: center bottom;
  will-change: transform, opacity;
}
.lco-steam-1 { animation: lcoSteamRise 3.8s ease-in-out infinite; }
.lco-steam-2 { animation: lcoSteamRise 4.6s ease-in-out -1.4s infinite; }
.lco-steam-3 { animation: lcoSteamRise 4.1s ease-in-out -2.7s infinite; }
@keyframes lcoSteamRise {
  0% { transform: translate3d(0, 8px, 0) scaleX(0.88); opacity: 0; }
  22% { opacity: 0.78; }
  62% { transform: translate3d(-4px, -18px, 0) scaleX(1.12); opacity: 0.56; }
  100% { transform: translate3d(5px, -38px, 0) scaleX(1.24); opacity: 0; }
}

.lco-dust {
  will-change: transform, opacity;
  animation: lcoDustFloat 6.8s ease-in-out infinite;
}
.lco-dust-2 { animation-duration: 8.2s; animation-delay: -2.1s; }
.lco-dust-3 { animation-duration: 7.4s; animation-delay: -4.2s; }
.lco-dust-4 { animation-duration: 9.1s; animation-delay: -5.3s; }
.lco-dust-5 { animation-duration: 6.5s; animation-delay: -3.1s; }
.lco-dust-6 { animation-duration: 8.7s; animation-delay: -1.3s; }
@keyframes lcoDustFloat {
  0% { transform: translate3d(0, 0, 0); opacity: 0.2; }
  36% { opacity: 0.84; }
  72% { transform: translate3d(10px, -16px, 0); opacity: 0.62; }
  100% { transform: translate3d(16px, -28px, 0); opacity: 0.16; }
}

.lco-cafe-glow {
  animation: lcoWarmBreath 4.8s ease-in-out infinite alternate;
  will-change: opacity;
}
@keyframes lcoWarmBreath {
  0% { opacity: 0.2; }
  100% { opacity: 0.46; }
}

/* 3. Stray cat rescue: warm angled sunlit rays + gentle floating pollen motes */
.lco-ray {
  transform-origin: top left;
  will-change: transform, opacity;
  animation: lcoRayBreathe 5.2s ease-in-out infinite alternate;
}
.lco-ray-2 { animation-duration: 6.4s; animation-delay: -2.2s; }
.lco-ray-3 { animation-duration: 5.8s; animation-delay: -3.8s; }
@keyframes lcoRayBreathe {
  0% { transform: translate3d(-2%, 0, 0) scaleY(0.96); opacity: 0.18; }
  100% { transform: translate3d(2%, 1%, 0) scaleY(1.04); opacity: 0.48; }
}

.lco-leaf-speck {
  will-change: transform, opacity;
  animation: lcoSpeckDrift 7.2s ease-in-out infinite;
}
.lco-leaf-speck-2 { animation-duration: 8.6s; animation-delay: -2.4s; }
.lco-leaf-speck-3 { animation-duration: 6.9s; animation-delay: -4.1s; }
.lco-leaf-speck-4 { animation-duration: 9.2s; animation-delay: -1.3s; }
.lco-leaf-speck-5 { animation-duration: 7.8s; animation-delay: -5.2s; }
.lco-leaf-speck-6 { animation-duration: 8.1s; animation-delay: -3.5s; }
@keyframes lcoSpeckDrift {
  0% { transform: translate3d(0, 0, 0); opacity: 0.2; }
  40% { transform: translate3d(10px, -14px, 0); opacity: 0.78; }
  100% { transform: translate3d(18px, -28px, 0); opacity: 0.16; }
}

/* 4. Student graduate resume: unmistakable diagonal glass sheen + luminous bars */
.lco-resume-sweep {
  position: absolute;
  inset: -10%;
  background: linear-gradient(
    112deg,
    rgba(255, 255, 255, 0) 34%,
    rgba(186, 230, 253, 0.28) 45%,
    rgba(255, 255, 255, 0.62) 50%,
    rgba(186, 230, 253, 0.22) 55%,
    rgba(255, 255, 255, 0) 66%
  );
  transform: translate3d(-125%, 0, 0);
  animation: lcoResumeSweep 4.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
  will-change: transform, opacity;
}
@keyframes lcoResumeSweep {
  0%, 38% { transform: translate3d(-125%, 0, 0); opacity: 0; }
  48% { opacity: 0.96; }
  82% { transform: translate3d(125%, 0, 0); opacity: 0.82; }
  100% { transform: translate3d(125%, 0, 0); opacity: 0; }
}

.lco-resume-rim {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.28), inset 0 0 22px rgba(14, 165, 233, 0.12);
  animation: lcoRimPulse 3.6s ease-in-out infinite alternate;
  will-change: opacity;
}
@keyframes lcoRimPulse {
  0% { opacity: 0.35; }
  100% { opacity: 0.9; }
}

.lco-bar-glow {
  transform-origin: left center;
  will-change: transform, opacity;
  animation: lcoBarBreathe 3.2s ease-in-out infinite alternate;
}
.lco-bar-glow-2 { animation-delay: -1.0s; animation-duration: 3.7s; }
.lco-bar-glow-3 { animation-delay: -2.0s; animation-duration: 4.1s; }
@keyframes lcoBarBreathe {
  0% { opacity: 0.32; transform: scaleX(0.9); }
  100% { opacity: 0.88; transform: scaleX(1.06); }
}

@media (prefers-reduced-motion: reduce) {
  .lco-root,
  .lco-root * {
    animation: none !important;
    transition: none !important;
  }
  .lco-resume-sweep,
  .lco-steam {
    opacity: 0 !important;
  }
  .lco-gull-1,
  .lco-gull-2,
  .lco-gull-3 {
    opacity: 0.72 !important;
  }
  .lco-sea-glint {
    opacity: 0.45 !important;
  }
  .lco-ray {
    opacity: 0.26 !important;
  }
}
`;

export function LiveCoverOverlay({ id, shouldAnimate }: LiveCoverOverlayProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const visibility = useRafVisibility(ref, '120px');
  const active = shouldAnimate ?? visibility.shouldAnimate;

  if (!hasLiveCoverOverlay(id)) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`lco-root ${active ? '' : 'lco-paused'}`}
      data-live-overlay={id}
    >
      <style>{OVERLAY_STYLES}</style>
      {id === 'sunset-bench-couple' && <SunsetBenchOverlay />}
      {id === 'popcorn-coffee-cafe' && <CafeSteamOverlay />}
      {id === 'stray-cat-rescue' && <GardenSunbeamOverlay />}
      {id === 'student-graduate-resume' && <ResumeGlassOverlay />}
    </div>
  );
}

function LiveStatusPill({
  label,
  tone,
}: {
  label: string;
  tone: 'amber' | 'warm-green' | 'emerald';
}) {
  const dotClass =
    tone === 'emerald'
      ? 'lco-dot-emerald'
      : tone === 'warm-green'
      ? 'lco-dot-warm-green'
      : 'lco-dot-amber';

  return (
    <span className="lco-pill">
      <span className={`lco-dot ${dotClass}`} />
      <span>{label}</span>
    </span>
  );
}

/** 1. 海边长椅夕阳：3 只优雅远景海鸥缓速弧线盘旋 + 海面金色波光闪烁 + 右下角状态胶囊 */
function SunsetBenchOverlay() {
  return (
    <>
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="lcoSeaGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
            <stop offset="38%" stopColor="#fef3c7" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#fde68a" stopOpacity="0.95" />
            <stop offset="68%" stopColor="#fbbf24" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Upper-mid sunset sky seagulls — kept well clear of top-left/right star icons */}
        <g className="lco-gull-1" transform="translate(64, 62)">
          <g className="lco-wing-a">
            <path
              d="M-13,2.5 Q-6,-6.5 0,0 Q6,-6.5 13,2.5"
              fill="none"
              stroke="#fff7ed"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.32"
            />
            <path
              d="M-13,2.5 Q-6,-6.5 0,0 Q6,-6.5 13,2.5"
              fill="none"
              stroke="#3b1d14"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </g>
        </g>
        <g className="lco-gull-2" transform="translate(220, 56)">
          <g className="lco-wing-b">
            <path
              d="M-10.5,2.2 Q-5,-5.2 0,0 Q5,-5.2 10.5,2.2"
              fill="none"
              stroke="#fff7ed"
              strokeWidth="2.4"
              strokeLinecap="round"
              opacity="0.28"
            />
            <path
              d="M-10.5,2.2 Q-5,-5.2 0,0 Q5,-5.2 10.5,2.2"
              fill="none"
              stroke="#3b1d14"
              strokeWidth="1.55"
              strokeLinecap="round"
            />
          </g>
        </g>
        <g className="lco-gull-3" transform="translate(132, 46)">
          <g className="lco-wing-c">
            <path
              d="M-9,1.8 Q-4.2,-4.4 0,0 Q4.2,-4.4 9,1.8"
              fill="none"
              stroke="#fff7ed"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.25"
            />
            <path
              d="M-9,1.8 Q-4.2,-4.4 0,0 Q4.2,-4.4 9,1.8"
              fill="none"
              stroke="#3b1d14"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        </g>

        {/* Sparkling golden sun-reflection wave bars drifting horizontally across the water */}
        <g style={{ mixBlendMode: 'screen' }}>
          <rect className="lco-sea-glint" x="78" y="108" width="164" height="3.2" rx="1.6" fill="url(#lcoSeaGrad)" />
          <rect className="lco-sea-glint lco-sea-glint-2" x="98" y="117" width="128" height="2.8" rx="1.4" fill="url(#lcoSeaGrad)" />
          <rect className="lco-sea-glint lco-sea-glint-3" x="86" y="126" width="146" height="2.4" rx="1.2" fill="url(#lcoSeaGrad)" />
          <rect className="lco-sea-glint lco-sea-glint-4" x="114" y="135" width="96" height="2" rx="1" fill="url(#lcoSeaGrad)" />
        </g>
      </svg>
      <LiveStatusPill label="金婚纪念" tone="amber" />
    </>
  );
}

/** 2. 爆米花蹦咖啡：袅袅白色热气缕 + 暖阳光斑微尘漂浮 + 右下角状态胶囊 */
function CafeSteamOverlay() {
  return (
    <>
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <filter id="lcoSteamBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" />
          </filter>
          <radialGradient id="lcoDustGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fffbeb" stopOpacity="1" />
            <stop offset="45%" stopColor="#fde68a" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="lcoCafeWarm" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fcd34d" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft warm ambient glow breathing over the roasting/coffee corner */}
        <ellipse
          className="lco-cafe-glow"
          cx="228"
          cy="126"
          rx="62"
          ry="40"
          fill="url(#lcoCafeWarm)"
          style={{ mixBlendMode: 'screen' }}
        />

        {/* Clearly visible curling white steam wisps rising from the coffee cup */}
        <g filter="url(#lcoSteamBlur)">
          <path
            className="lco-steam lco-steam-1"
            d="M210,124 C203,106 219,92 210,74 C204,61 216,52 211,40"
            fill="none"
            stroke="#fffdf7"
            strokeWidth="6.2"
            strokeLinecap="round"
          />
          <path
            className="lco-steam lco-steam-2"
            d="M229,126 C237,108 221,93 231,74 C237,61 226,50 232,38"
            fill="none"
            stroke="#ffffff"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            className="lco-steam lco-steam-3"
            d="M246,122 C239,106 253,93 246,77 C242,66 251,57 248,46"
            fill="none"
            stroke="#fef3c7"
            strokeWidth="4.6"
            strokeLinecap="round"
          />
        </g>

        {/* Warm drifting golden sunlit motes */}
        <g>
          <circle className="lco-dust" cx="68" cy="84" r="3.4" fill="url(#lcoDustGlow)" />
          <circle className="lco-dust lco-dust-2" cx="118" cy="62" r="2.8" fill="url(#lcoDustGlow)" />
          <circle className="lco-dust lco-dust-3" cx="168" cy="96" r="3.2" fill="url(#lcoDustGlow)" />
          <circle className="lco-dust lco-dust-4" cx="264" cy="70" r="3" fill="url(#lcoDustGlow)" />
          <circle className="lco-dust lco-dust-5" cx="94" cy="128" r="2.6" fill="url(#lcoDustGlow)" />
          <circle className="lco-dust lco-dust-6" cx="148" cy="138" r="2.9" fill="url(#lcoDustGlow)" />
        </g>
      </svg>
      <LiveStatusPill label="现烘营业中" tone="amber" />
    </>
  );
}

/** 3. 救助流浪猫：暖阳斜射斑驳光束呼吸 + 轻飘花粉光点 + 右下角状态胶囊 */
function GardenSunbeamOverlay() {
  return (
    <>
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="lcoRayGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.72" />
            <stop offset="55%" stopColor="#fde68a" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#fef3c7" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="lcoSpeckGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fefce8" stopOpacity="1" />
            <stop offset="50%" stopColor="#d9f99d" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm angled dappled sunlight rays softly breathing across the patio */}
        <g style={{ mixBlendMode: 'screen' }}>
          <polygon
            className="lco-ray"
            points="42,0 108,0 174,195 104,195"
            fill="url(#lcoRayGrad)"
          />
          <polygon
            className="lco-ray lco-ray-2"
            points="126,0 178,0 248,195 192,195"
            fill="url(#lcoRayGrad)"
          />
          <polygon
            className="lco-ray lco-ray-3"
            points="210,0 256,0 318,185 268,185"
            fill="url(#lcoRayGrad)"
          />
        </g>

        {/* Gentle floating soft pollen/light motes rising slowly */}
        <g>
          <circle className="lco-leaf-speck" cx="58" cy="112" r="3.4" fill="url(#lcoSpeckGlow)" />
          <circle className="lco-leaf-speck lco-leaf-speck-2" cx="112" cy="64" r="2.8" fill="url(#lcoSpeckGlow)" />
          <circle className="lco-leaf-speck lco-leaf-speck-3" cx="196" cy="92" r="3.2" fill="url(#lcoSpeckGlow)" />
          <circle className="lco-leaf-speck lco-leaf-speck-4" cx="258" cy="122" r="2.9" fill="url(#lcoSpeckGlow)" />
          <circle className="lco-leaf-speck lco-leaf-speck-5" cx="144" cy="138" r="2.7" fill="url(#lcoSpeckGlow)" />
          <circle className="lco-leaf-speck lco-leaf-speck-6" cx="222" cy="56" r="2.5" fill="url(#lcoSpeckGlow)" />
        </g>
      </svg>
      <LiveStatusPill label="3 只待领养" tone="warm-green" />
    </>
  );
}

/** 4. 应届生求职简历：斜向玻璃柔光扫过 + 边缘微光呼吸 + 右侧高亮条 + 右下角状态胶囊 */
function ResumeGlassOverlay() {
  return (
    <>
      <div className="lco-resume-sweep" />
      <div className="lco-resume-rim" />
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="lcoBarGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="58%" stopColor="#60a5fa" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        {/* Right-side luminous breathing accent bars */}
        <g style={{ mixBlendMode: 'screen' }}>
          <rect
            className="lco-bar-glow"
            x="212"
            y="66"
            width="68"
            height="4.5"
            rx="2.25"
            fill="url(#lcoBarGrad)"
          />
          <rect
            className="lco-bar-glow lco-bar-glow-2"
            x="212"
            y="92"
            width="54"
            height="4.5"
            rx="2.25"
            fill="url(#lcoBarGrad)"
          />
          <rect
            className="lco-bar-glow lco-bar-glow-3"
            x="212"
            y="118"
            width="62"
            height="4.5"
            rx="2.25"
            fill="url(#lcoBarGrad)"
          />
        </g>
      </svg>
      <LiveStatusPill label="在线可约 · 投递中" tone="emerald" />
    </>
  );
}
