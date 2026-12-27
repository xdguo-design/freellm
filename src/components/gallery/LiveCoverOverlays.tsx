import React, { useRef } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';

/**
 * IDs of static gallery covers enhanced with restrained, compositor-only
 * SVG/CSS micro-motion overlays that never obscure the main subject.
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

const OVERLAY_STYLES = `.lco-root{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:6;}.lco-root.lco-paused,.lco-root.lco-paused *{animation-play-state:paused !important;}.lco-gull-1{transform-origin:center;animation:lcoGullArc1 19s ease-in-out infinite;will-change:transform,opacity;}.lco-gull-2{transform-origin:center;animation:lcoGullArc2 23s ease-in-out -6s infinite;will-change:transform,opacity;}.lco-gull-3{transform-origin:center;animation:lcoGullArc3 27s ease-in-out -13s infinite;will-change:transform,opacity;}.lco-wing-a{transform-origin:50% 50%;animation:lcoWingFlap 3.4s ease-in-out infinite;}.lco-wing-b{transform-origin:50% 50%;animation:lcoWingFlap 4.1s ease-in-out -1.2s infinite;}.lco-wing-c{transform-origin:50% 50%;animation:lcoWingFlap 3.8s ease-in-out -2.4s infinite;}.lco-sea-glint{transform-origin:center;animation:lcoSeaGlint 5.6s ease-in-out infinite alternate;will-change:transform,opacity;}.lco-sea-glint-2{animation-duration:7.2s;animation-delay:-2.1s;}.lco-sea-glint-3{animation-duration:6.4s;animation-delay:-4.3s;}@keyframes lcoGullArc1{0%{transform:translate3d(-8px,6px,0) scale(0.92);opacity:0.12;}22%{opacity:0.42;}52%{transform:translate3d(38px,-10px,0) scale(1);opacity:0.38;}82%{opacity:0.28;}100%{transform:translate3d(84px,4px,0) scale(0.88);opacity:0.1;}}@keyframes lcoGullArc2{0%{transform:translate3d(12px,10px,0) scale(0.8);opacity:0.1;}30%{opacity:0.32;}60%{transform:translate3d(-26px,-6px,0) scale(0.88);opacity:0.3;}100%{transform:translate3d(-66px,8px,0) scale(0.76);opacity:0.08;}}@keyframes lcoGullArc3{0%{transform:translate3d(-6px,2px,0) scale(0.72);opacity:0.08;}35%{opacity:0.28;}68%{transform:translate3d(28px,-8px,0) scale(0.8);opacity:0.26;}100%{transform:translate3d(58px,2px,0) scale(0.7);opacity:0.08;}}@keyframes lcoWingFlap{0%,100%{transform:scaleY(1);}50%{transform:scaleY(0.58);}}@keyframes lcoSeaGlint{0%{transform:translate3d(-4%,0,0) scaleX(0.94);opacity:0.14;}100%{transform:translate3d(4%,0,0) scaleX(1.06);opacity:0.42;}}.lco-steam{transform-origin:center bottom;will-change:transform,opacity;}.lco-steam-1{animation:lcoSteamRise 5.4s ease-in-out infinite;}.lco-steam-2{animation:lcoSteamRise 6.3s ease-in-out -1.9s infinite;}.lco-steam-3{animation:lcoSteamRise 5.8s ease-in-out -3.7s infinite;}.lco-dust{will-change:transform,opacity;animation:lcoDustFloat 9.5s ease-in-out infinite;}.lco-dust-2{animation-duration:11.4s;animation-delay:-2.8s;}.lco-dust-3{animation-duration:12.8s;animation-delay:-5.4s;}.lco-dust-4{animation-duration:10.6s;animation-delay:-7.1s;}.lco-dust-5{animation-duration:13.2s;animation-delay:-4.2s;}@keyframes lcoSteamRise{0%{transform:translate3d(0,6px,0) scaleX(0.9);opacity:0;}24%{opacity:0.42;}62%{transform:translate3d(-3px,-14px,0) scaleX(1.08);opacity:0.28;}100%{transform:translate3d(4px,-30px,0) scaleX(1.18);opacity:0;}}@keyframes lcoDustFloat{0%{transform:translate3d(0,0,0);opacity:0.08;}35%{opacity:0.42;}70%{transform:translate3d(8px,-14px,0);opacity:0.28;}100%{transform:translate3d(14px,-24px,0);opacity:0.06;}}.lco-dapple{transform-origin:center;will-change:transform,opacity;animation:lcoDappleBreathe 7.8s ease-in-out infinite alternate;}.lco-dapple-2{animation-duration:9.4s;animation-delay:-3.2s;}.lco-dapple-3{animation-duration:8.6s;animation-delay:-5.1s;}.lco-leaf-speck{will-change:transform,opacity;animation:lcoSpeckDrift 10.8s ease-in-out infinite;}.lco-leaf-speck-2{animation-duration:12.6s;animation-delay:-3.4s;}.lco-leaf-speck-3{animation-duration:9.8s;animation-delay:-6.2s;}.lco-leaf-speck-4{animation-duration:13.4s;animation-delay:-1.9s;}.lco-leaf-speck-5{animation-duration:11.2s;animation-delay:-7.8s;}@keyframes lcoDappleBreathe{0%{transform:translate3d(-2%,-1%,0) scale(0.96);opacity:0.14;}100%{transform:translate3d(2%,1%,0) scale(1.05);opacity:0.34;}}@keyframes lcoSpeckDrift{0%{transform:translate3d(0,0,0);opacity:0.08;}40%{transform:translate3d(9px,-10px,0);opacity:0.44;}100%{transform:translate3d(16px,-22px,0);opacity:0.06;}}.lco-resume-sweep{position:absolute;inset:0;background:linear-gradient( 112deg,rgba(255,255,255,0) 34%,rgba(224,242,254,0.24) 47%,rgba(255,255,255,0.34) 51%,rgba(255,255,255,0) 64% );transform:translate3d(-130%,0,0);animation:lcoResumeSweep 7.2s cubic-bezier(0.22,1,0.36,1) infinite;will-change:transform,opacity;}.lco-bar-glow{transform-origin:left center;will-change:transform,opacity;animation:lcoBarBreathe 4.2s ease-in-out infinite alternate;}.lco-bar-glow-2{animation-delay:-1.3s;animation-duration:4.8s;}.lco-bar-glow-3{animation-delay:-2.6s;animation-duration:5.2s;}@keyframes lcoResumeSweep{0%,56%{transform:translate3d(-130%,0,0);opacity:0;}64%{opacity:0.9;}88%{transform:translate3d(130%,0,0);opacity:0.72;}100%{transform:translate3d(130%,0,0);opacity:0;}}@keyframes lcoBarBreathe{0%{opacity:0.2;transform:scaleX(0.92);}100%{opacity:0.62;transform:scaleX(1.04);}}@media (prefers-reduced-motion:reduce){.lco-root,.lco-root *{animation:none !important;transition:none !important;}.lco-resume-sweep,.lco-steam{opacity:0 !important;}.lco-gull-1,.lco-gull-2,.lco-gull-3{opacity:0.22 !important;}}`;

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

/** 1. 海边落日老人：3 只极淡剪影海鸥沿弧线盘旋 + 海面金色波光轻闪 */
function SunsetBenchOverlay() {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
    >
      <defs>
        <linearGradient id="lcoSeaGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0" />
          <stop offset="45%" stopColor="#fef3c7" stopOpacity="0.9" />
          <stop offset="55%" stopColor="#fde68a" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sky seagulls — subtle distant silhouettes strictly in upper sky */}
      <g className="lco-gull-1" transform="translate(52, 42)">
        <g className="lco-wing-a">
          <path
            d="M-11,2 Q-5,-5 0,0 Q5,-5 11,2"
            fill="none"
            stroke="#3f2720"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      </g>
      <g className="lco-gull-2" transform="translate(226, 34)">
        <g className="lco-wing-b">
          <path
            d="M-9,1.8 Q-4,-4 0,0 Q4,-4 9,1.8"
            fill="none"
            stroke="#3f2720"
            strokeWidth="1.25"
            strokeLinecap="round"
            opacity="0.62"
          />
        </g>
      </g>
      <g className="lco-gull-3" transform="translate(132, 26)">
        <g className="lco-wing-c">
          <path
            d="M-7.5,1.5 Q-3.5,-3.2 0,0 Q3.5,-3.2 7.5,1.5"
            fill="none"
            stroke="#3f2720"
            strokeWidth="1.1"
            strokeLinecap="round"
            opacity="0.55"
          />
        </g>
      </g>

      {/* Horizon golden water shimmer */}
      <g style={{ mixBlendMode: 'screen' }}>
        <rect className="lco-sea-glint" x="88" y="106" width="144" height="2.4" rx="1.2" fill="url(#lcoSeaGrad)" />
        <rect className="lco-sea-glint lco-sea-glint-2" x="108" y="114" width="108" height="2" rx="1" fill="url(#lcoSeaGrad)" />
        <rect className="lco-sea-glint lco-sea-glint-3" x="96" y="122" width="128" height="1.8" rx="0.9" fill="url(#lcoSeaGrad)" />
      </g>
    </svg>
  );
}

/** 2. 爆米花与咖啡：右侧咖啡杯袅袅热气 + 暖阳光斑微尘漂浮 */
function CafeSteamOverlay() {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
    >
      <defs>
        <filter id="lcoSteamBlur" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.1" />
        </filter>
        <radialGradient id="lcoDustGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7ed" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fed7aa" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Right-side coffee cup steam wisps */}
      <g filter="url(#lcoSteamBlur)">
        <path
          className="lco-steam lco-steam-1"
          d="M214,116 C209,102 221,90 214,76 C209,66 218,58 214,48"
          fill="none"
          stroke="#fffaf3"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          className="lco-steam lco-steam-2"
          d="M230,118 C236,104 224,92 231,77 C236,66 227,57 232,46"
          fill="none"
          stroke="#ffffff"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          className="lco-steam lco-steam-3"
          d="M245,114 C240,101 250,90 245,78 C242,70 248,62 246,54"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </g>

      {/* Warm sunlit dust motes */}
      <g>
        <circle className="lco-dust" cx="76" cy="72" r="2.6" fill="url(#lcoDustGlow)" />
        <circle className="lco-dust lco-dust-2" cx="128" cy="54" r="2.1" fill="url(#lcoDustGlow)" />
        <circle className="lco-dust lco-dust-3" cx="176" cy="86" r="2.4" fill="url(#lcoDustGlow)" />
        <circle className="lco-dust lco-dust-4" cx="262" cy="64" r="2.2" fill="url(#lcoDustGlow)" />
        <circle className="lco-dust lco-dust-5" cx="98" cy="118" r="1.9" fill="url(#lcoDustGlow)" />
      </g>
    </svg>
  );
}

/** 3. 阳光小院橘猫：几缕暖阳斑驳光影轻柔呼吸 + 少量轻飘植物光点 */
function GardenSunbeamOverlay() {
  return (
    <svg
      viewBox="0 0 320 200"
      preserveAspectRatio="xMidYMid slice"
      className="w-full h-full"
    >
      <defs>
        <radialGradient id="lcoDappleWarm" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.82" />
          <stop offset="60%" stopColor="#fde68a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fef3c7" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lcoSpeckGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ecfccb" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft dappled sunlight patches */}
      <g style={{ mixBlendMode: 'screen' }}>
        <ellipse
          className="lco-dapple"
          cx="78"
          cy="56"
          rx="62"
          ry="34"
          transform="rotate(-18 78 56)"
          fill="url(#lcoDappleWarm)"
        />
        <ellipse
          className="lco-dapple lco-dapple-2"
          cx="236"
          cy="48"
          rx="54"
          ry="30"
          transform="rotate(-22 236 48)"
          fill="url(#lcoDappleWarm)"
        />
        <ellipse
          className="lco-dapple lco-dapple-3"
          cx="188"
          cy="148"
          rx="48"
          ry="22"
          transform="rotate(-10 188 148)"
          fill="url(#lcoDappleWarm)"
        />
      </g>

      {/* Subtle floating botanical light specks */}
      <g>
        <circle className="lco-leaf-speck" cx="54" cy="96" r="2.5" fill="url(#lcoSpeckGlow)" />
        <circle className="lco-leaf-speck lco-leaf-speck-2" cx="116" cy="46" r="2.1" fill="url(#lcoSpeckGlow)" />
        <circle className="lco-leaf-speck lco-leaf-speck-3" cx="212" cy="78" r="2.4" fill="url(#lcoSpeckGlow)" />
        <circle className="lco-leaf-speck lco-leaf-speck-4" cx="268" cy="112" r="2" fill="url(#lcoSpeckGlow)" />
        <circle className="lco-leaf-speck lco-leaf-speck-5" cx="144" cy="128" r="1.9" fill="url(#lcoSpeckGlow)" />
      </g>
    </svg>
  );
}

/** 4. 蓝白简历个人主页：斜向玻璃柔光每 7.2s 轻扫 + 右侧数据条极柔和呼吸微亮 */
function ResumeGlassOverlay() {
  return (
    <>
      <div className="lco-resume-sweep" />
      <svg
        viewBox="0 0 320 200"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="lcoBarGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.18" />
            <stop offset="65%" stopColor="#60a5fa" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#e0f2fe" stopOpacity="0.88" />
          </linearGradient>
        </defs>

        {/* Right-side minimalist data bar breathing accents */}
        <g style={{ mixBlendMode: 'screen' }}>
          <rect
            className="lco-bar-glow"
            x="218"
            y="66"
            width="64"
            height="4"
            rx="2"
            fill="url(#lcoBarGrad)"
          />
          <rect
            className="lco-bar-glow lco-bar-glow-2"
            x="218"
            y="92"
            width="50"
            height="4"
            rx="2"
            fill="url(#lcoBarGrad)"
          />
          <rect
            className="lco-bar-glow lco-bar-glow-3"
            x="218"
            y="118"
            width="58"
            height="4"
            rx="2"
            fill="url(#lcoBarGrad)"
          />
        </g>
      </svg>
    </>
  );
}
