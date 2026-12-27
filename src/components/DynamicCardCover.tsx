import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useRafVisibility } from '../hooks/useRafVisibility';
import type { SjTemplate } from '../data/sjGalleryData';
import { CrystalCube3D } from './CrystalCube3D';
import { OwnProductCover } from './OwnProductCover';
import { LiveCoverOverlay, hasLiveCoverOverlay } from './gallery/LiveCoverOverlays';
import { PureCodeLiveCover, hasPureCodeLiveCover } from './gallery/PureCodeLiveCovers';
import imgWeddingSunset from '../assets/images/wedding_seaside_sunset_1797692641661.jpg';
import imgWeddingCeremony from '../assets/images/wedding_coastal_ceremony_1797692646025.jpg';
import imgWeddingRings from '../assets/images/wedding_wave_rings_1797692639903.jpg';
import imgSarahWave from '../assets/images/sarah_pose_wave_1797692746038.jpg';
import imgSarahCoffee from '../assets/images/sarah_pose_coffee_1797692750240.jpg';
import imgSarahSketch from '../assets/images/sarah_pose_sketch_1797692746034.jpg';

const WEDDING_SLIDES = [
  { src: imgWeddingSunset, caption: '日落海滨牵手' },
  { src: imgWeddingCeremony, caption: '悬崖白纱仪式' },
  { src: imgWeddingRings, caption: '海浪贝壳对戒' },
];

const SARAH_POSES = [
  { src: imgSarahWave, label: '挥手打招呼' },
  { src: imgSarahCoffee, label: '喝咖啡休息' },
  { src: imgSarahSketch, label: '手绘灵感' },
];

/**
 * Sequential Christmas fairy-light coordinates mapped precisely over the tree
 * silhouette in tpl_christmas_qr_tree_1797677307304.jpg (percent coords).
 */
const TREE_LIGHT_NODES: Array<{ x: number; y: number; color: string; order: number }> = [
  // Top crown -> descending spiral chase
  { x: 48.2, y: 31.0, color: '#FEF08A', order: 0 },
  { x: 45.2, y: 36.8, color: '#38BDF8', order: 1 },
  { x: 51.0, y: 37.2, color: '#FDE68A', order: 2 },
  { x: 42.0, y: 44.5, color: '#FB7185', order: 3 },
  { x: 48.0, y: 43.2, color: '#34D399', order: 4 },
  { x: 54.4, y: 45.0, color: '#FBBF24', order: 5 },
  { x: 38.6, y: 53.5, color: '#60A5FA', order: 6 },
  { x: 44.2, y: 52.0, color: '#FDE047', order: 7 },
  { x: 51.8, y: 52.8, color: '#F472B6', order: 8 },
  { x: 57.6, y: 54.0, color: '#38BDF8', order: 9 },
  { x: 35.0, y: 63.0, color: '#FBBF24', order: 10 },
  { x: 41.2, y: 62.2, color: '#6EE7B7', order: 11 },
  { x: 48.5, y: 61.5, color: '#FEF08A', order: 12 },
  { x: 55.2, y: 62.8, color: '#60A5FA', order: 13 },
  { x: 60.8, y: 63.8, color: '#FB923C', order: 14 },
  { x: 32.0, y: 74.0, color: '#F472B6', order: 15 },
  { x: 39.2, y: 73.2, color: '#FDE68A', order: 16 },
  { x: 46.5, y: 72.8, color: '#38BDF8', order: 17 },
  { x: 53.8, y: 73.5, color: '#34D399', order: 18 },
  { x: 61.2, y: 74.2, color: '#FBBF24', order: 19 },
  { x: 64.5, y: 78.2, color: '#FB7185', order: 20 },
  { x: 29.8, y: 80.5, color: '#38BDF8', order: 21 },
  { x: 37.5, y: 81.2, color: '#FBBF24', order: 22 },
  { x: 45.2, y: 81.6, color: '#F472B6', order: 23 },
  { x: 52.8, y: 81.0, color: '#6EE7B7', order: 24 },
  { x: 59.8, y: 81.4, color: '#FEF08A', order: 25 },
];

export const WEDDING_MEDIA = WEDDING_SLIDES;
export const SARAH_MEDIA = SARAH_POSES;

/**
 * Renders rich, compositor-only animated gallery card covers for key showcase templates
 * so the homepage feels alive instead of a wall of static screenshots.
 */
const CoverAnimateContext = createContext(true);

export function DynamicCardCover({
  template,
  hovered,
  eager = false,
}: {
  template: SjTemplate;
  hovered: boolean;
  eager?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { shouldAnimate } = useRafVisibility(wrapRef, '120px');

  return (
    <CoverAnimateContext.Provider value={shouldAnimate}>
      <div ref={wrapRef} className={`w-full h-full ${shouldAnimate ? '' : 'motion-paused'}`}>
        <DynamicCardCoverInner template={template} hovered={hovered} eager={eager} />
      </div>
    </CoverAnimateContext.Provider>
  );
}

function DynamicCardCoverInner({
  template,
  hovered,
  eager = false,
}: {
  template: SjTemplate;
  hovered: boolean;
  eager?: boolean;
}) {
  const shouldAnimate = useContext(CoverAnimateContext);

  // 0a) 纯代码动态微缩 UI/场景封面（原定 GIF/视频升级的 4 张封面，零二进制依赖）
  if (hasPureCodeLiveCover(template.id)) {
    return <PureCodeLiveCover id={template.id} shouldAnimate={shouldAnimate} />;
  }

  // 0) 站长自研在线产品：专属图标徽章 + 微动效动态封面
  if (template.ownProductIcon) {
    return <OwnProductCover template={template} hovered={hovered} />;
  }

  // 1) Romantic seaside wedding photo slideshow with rolling ocean waves & golden sparkles
  if (template.id === 'wedding-invite') {
    return <SeasideWeddingCover hovered={hovered} />;
  }

  // 2) Corvid M1 camera shutter flash burst + lens flare + viewfinder AF brackets
  if (template.id === 'corvid-m1') {
    return <CorvidFlashCover template={template} hovered={hovered} />;
  }

  // 3) Christmas QR tree cover (hold fairy-light coordinates until real tree image is committed)
  if (template.id === 'christmas-qr-tree') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#090E18]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
      </div>
    );
  }

  // 4) Sarah Chen personal homepage with continuous animated pose loop + coffee steam + map pulse
  if (template.id === 'personal-homepage') {
    return <SarahLivePortraitCover template={template} />;
  }

  // 5) Stand-up comedian subtle warm stage spotlight sweep
  if (template.id === 'standup-comedian') {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/3 w-1/3 h-[150%] bg-gradient-to-b from-amber-300/35 via-amber-400/12 to-transparent blur-xl anim-stage-spotlight"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950/70 text-amber-300 text-[10px] font-semibold backdrop-blur-sm"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          巡演聚光
        </span>
      </div>
    );
  }

  // 6) Podcast / late-night talk show equalizer overlay
  if (template.id === 'podcast-talkshow') {
    return (
      <div className="relative w-full h-full overflow-hidden">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 flex items-end gap-[3px] px-2 py-1 rounded bg-slate-950/70 backdrop-blur-sm"
        >
          {[0.45, 0.9, 0.65, 1.0, 0.55, 0.8].map((h, idx) => (
            <span
              key={idx}
              className="w-[3px] h-3 rounded-full bg-amber-400 anim-eq-bar"
              style={{
                animationDelay: `${idx * 130}ms`,
                opacity: 0.75 + h * 0.25,
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // 7) Terminal Resume live scrolling code window
  if (template.liveDemoKind === 'terminal-resume' || template.id === 'terminal-resume') {
    return <TerminalScrollCover template={template} />;
  }

  // 8) Alpine Aurora Camp: soft vertical breathing northern lights in the sky & lake reflection (no hard sweep)
  if (template.id === 'alpine-camp-booking') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#08121B]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        {/* Upper sky soft aurora glow breathing gently in place */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-6 inset-x-[-10%] h-[48%] rounded-full blur-2xl mix-blend-screen anim-aurora-breathe motion-reduce:animate-none"
          style={{
            background:
              'radial-gradient(ellipse 46% 52% at 62% 55%, rgba(45,212,191,0.34) 0%, rgba(16,185,129,0.18) 42%, transparent 75%), radial-gradient(ellipse 35% 44% at 38% 60%, rgba(56,189,248,0.22) 0%, transparent 72%)',
          }}
        />
        {/* Subtle mirrored reflection shimmer on the lower lake surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-4 inset-x-[-10%] h-[40%] rounded-full blur-2xl mix-blend-screen anim-aurora-breathe-slow motion-reduce:animate-none"
          style={{
            background:
              'radial-gradient(ellipse 44% 50% at 58% 45%, rgba(45,212,191,0.24) 0%, rgba(16,185,129,0.1) 48%, transparent 75%)',
          }}
        />
      </div>
    );
  }

  // 9) Pixel Pomodoro Island: real ticking focus countdown timer
  if (template.id === 'pixel-pomodoro-island') {
    return <PomodoroTickCover template={template} />;
  }

  // 10) Retro Pixel Arcade: authentic blinking retro PRESS START prompt
  if (template.id === 'retro-pixel-arcade') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#1a1829]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 right-2 px-2 py-0.5 rounded bg-slate-950/75 border border-amber-300/40 font-mono text-[9px] tracking-widest text-amber-300 animate-pulse"
        >
          PRESS START
        </span>
      </div>
    );
  }

  // 11) Pour-over Cafe: pure warm flat-lay tabletop -> spinning porcelain cup -> silky golden-crema heart blooms -> carafe photo + brand reveal
  if (template.id === 'pour-over-cafe') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#EFE6D8] flex items-center justify-center">
        {/* Clean, distraction-free sunlit oat-linen surface while pouring */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,#FBF6ED_0%,#EFE5D4_58%,#DFCEB5_100%)]"
        />
        {/* Original V60 pour-over carafe photo softly cross-fades in ONLY AFTER the latte heart finishes */}
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="anim-latte-photo-reveal absolute inset-0 w-full h-full object-cover object-center mix-blend-multiply"
        />

        {/* Centered pure flat-lay porcelain cup & silky blooming latte heart */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative flex flex-col items-center justify-center"
        >
          <div className="anim-latte-pure-cup relative flex items-center justify-center">
            {/* Soft directional studio contact shadow */}
            <div className="absolute -bottom-2.5 w-[108px] h-[108px] rounded-full bg-[#6E4A26]/18 blur-[10px]" />

            {/* Glossy thick-rimmed ceramic handle (right side, matching real café flat-lay) */}
            <div
              className="absolute -right-[19px] top-1/2 -translate-y-1/2 w-[26px] h-[22px] rounded-r-[8px] border-[7px] border-l-0 border-[#FCF8F1] shadow-[3px_4px_10px_rgba(92,58,25,0.22)]"
              style={{
                background: 'linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(215,198,172,0.35) 100%)',
              }}
            />

            {/* Outer white porcelain cup rim */}
            <div className="relative w-[112px] h-[112px] rounded-full bg-[radial-gradient(circle_at_30%_26%,#FFFFFF_0%,#FAF4EA_62%,#E5D6BE_100%)] shadow-[0_12px_28px_rgba(90,54,20,0.22),inset_0_-3px_6px_rgba(160,125,84,0.24)] flex items-center justify-center p-[7px]">
              {/* Inner golden caramel espresso crema surface */}
              <div
                className="relative w-full h-full rounded-full overflow-hidden shadow-[inset_0_3px_10px_rgba(95,46,8,0.45)]"
                style={{
                  background:
                    'radial-gradient(circle at 38% 32%, #ECAD46 0%, #D98B26 46%, #B86512 80%, #8C450A 100%)',
                }}
              >
                {/* Layered feathered milk-foam heart (realistic soft edges, not thin wireframe) */}
                <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
                  <defs>
                    <filter id="milkBlurSoft" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="2.1" />
                    </filter>
                    <filter id="milkBlurEdge" x="-20%" y="-20%" width="140%" height="140%">
                      <feGaussianBlur stdDeviation="0.95" />
                    </filter>
                    <radialGradient id="foamGrad" cx="46%" cy="42%" r="58%">
                      <stop offset="0%" stopColor="#FFFDF8" />
                      <stop offset="68%" stopColor="#FAF0DC" />
                      <stop offset="100%" stopColor="#E9BE78" stopOpacity="0.65" />
                    </radialGradient>
                    <radialGradient id="cremaRimSwirl" cx="50%" cy="50%" r="50%">
                      <stop offset="72%" stopColor="rgba(255,244,218,0)" />
                      <stop offset="92%" stopColor="rgba(255,235,190,0.26)" />
                      <stop offset="100%" stopColor="rgba(162,84,18,0)" />
                    </radialGradient>
                  </defs>

                  {/* Delicate golden foam halo around the cup rim */}
                  <circle cx="50" cy="50" r="46" fill="url(#cremaRimSwirl)" />

                  {/* Outer soft blended milk base heart */}
                  <path
                    d="M50 79 C43 72 22 57 22 40 C22 29 31 23 41 25 C46 26 49 30 50 35 C51 30 54 26 59 25 C69 23 78 29 78 40 C78 57 57 72 50 79 Z"
                    fill="#F5D399"
                    fillOpacity="0.62"
                    filter="url(#milkBlurSoft)"
                    className="anim-latte-bloom-outer"
                  />

                  {/* Main plump silky ivory heart */}
                  <path
                    d="M50 76 C44 69 26 56 26 41 C26 31 34 26 42 28 C46.5 29 49 33 50 37 C51 33 53.5 29 58 28 C66 26 74 31 74 41 C74 56 56 69 50 76 Z"
                    fill="url(#foamGrad)"
                    filter="url(#milkBlurEdge)"
                    className="anim-latte-bloom-mid"
                  />

                  {/* Inner bright micro-foam sheen lobes */}
                  <path
                    d="M50 69 C45 64 33 53 33 42 C33 35.5 38 32 43.5 33.5 C47 34.5 49 37.5 50 41 C51 37.5 53 34.5 56.5 33.5 C62 32 67 35.5 67 42 C67 53 55 64 50 69 Z"
                    fill="#FFFDF7"
                    fillOpacity="0.92"
                    filter="url(#milkBlurEdge)"
                    className="anim-latte-bloom-core"
                  />

                  {/* Subtle center crease & pointed tip from barista pull-through */}
                  <path
                    d="M50 35 C49.3 49 49.4 64 50 81"
                    stroke="#CF8A33"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    filter="url(#milkBlurEdge)"
                    className="anim-latte-crema-pull"
                  />

                  {/* Soft glossy specular window reflection along top-left rim */}
                  <path
                    d="M24 27 C31 17 44 12 58 14"
                    stroke="#FFFFFF"
                    strokeOpacity="0.48"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Warm editorial coffee brand & logo reveal after the heart settles */}
          <div className="anim-latte-pure-brand -mt-1 flex flex-col items-center text-center px-3 py-1 rounded-full bg-[#FBF6ED]/82 backdrop-blur-[2px] shadow-[0_4px_14px_rgba(90,54,20,0.12)]">
            <div className="flex items-center gap-1.5">
              <svg viewBox="0 0 20 20" className="w-4 h-4 text-[#4A2912]" fill="none">
                <circle cx="10" cy="10" r="8.2" stroke="currentColor" strokeWidth="1.4" />
                <path d="M10 4.6 C7.6 7.1 7.6 12.9 10 15.4 C12.4 12.9 12.4 7.1 10 4.6 Z" stroke="currentColor" strokeWidth="1.35" />
                <path d="M10 4.6 C9.1 8 10.9 12 10 15.4" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
              </svg>
              <span className="font-headline text-[13px] font-semibold tracking-[0.22em] text-[#2E190B]">
                SOLIS
              </span>
            </div>
            <span className="mt-0.5 font-mono text-[6.5px] tracking-[0.24em] text-[#664123] uppercase">
              Coffee Roasters · Est. 2019
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 12) Live Telemetry / Monitoring Dashboards: real heartbeat dot + ticking metric
  if (
    template.id === 'smart-city-dashboard' ||
    template.id === 'smart-factory-iot' ||
    template.id === 'device-inspection'
  ) {
    return <LiveTelemetryCover template={template} />;
  }

  // 13) Polaroid Travel Map: subtle pulsing location pins over the map
  if (template.id === 'polaroid-travel-map') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#f7f4ee]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
        />
        {[
          { left: '30%', top: '42%', delay: '0s' },
          { left: '56%', top: '58%', delay: '0.9s' },
          { left: '72%', top: '34%', delay: '1.7s' },
        ].map((pin, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
            style={{ left: pin.left, top: pin.top }}
          >
            <span
              className="w-4 h-4 rounded-full bg-rose-500/35 animate-ping motion-reduce:animate-none"
              style={{ animationDelay: pin.delay, animationDuration: '2.6s' }}
            />
            <span className="absolute w-2 h-2 rounded-full bg-rose-500 ring-1 ring-white shadow-sm" />
          </span>
        ))}
      </div>
    );
  }

  // 14) Junior Science Lab: live swinging pendulum + flowing sine waveform + optic ray line
  if (template.id === 'junior-science-lab') {
    return <ScienceLabLineCover template={template} />;
  }

  // 15) K9 Study Planner: tactile cycling rubber-stamp check-in across Mon-Fri cells
  if (template.id === 'k9-study-planner') {
    return <StudyPlannerStampCover template={template} />;
  }

  // 16) Creator Press Kit: warm greeting wave badge beside the speaker headshot
  if (template.id === 'creator-presskit') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-100">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
        />
        {/* Animated greeting pill right beside the Press Kit portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 border border-black/10 shadow-md text-[10px] font-semibold text-slate-800"
          style={{ left: '50.5%', top: '23%' }}
        >
          <span className="anim-wave-hand motion-reduce:animate-none text-[12px] leading-none">
            👋
          </span>
          <span>Hi!</span>
        </div>
        {/* Subtle live indicator on the keynote stage */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[4.5%] top-[18%] inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/65 text-white text-[8.5px] font-semibold backdrop-blur-sm"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
          <span>KEYNOTE</span>
        </span>
      </div>
    );
  }

  // 17) Auto Launch Keynote: EV fastback silhouette on the obsidian stage with LED DRL + aero flow lines
  if (template.id === 'keynote-event-page') {
    return <AutoLaunchStageCover template={template} />;
  }

  // 18) PC Tower Launch Keynote: titanium/carbon backdrop + frosted glass telemetry
  if (template.id === 'pc-tower-launch') {
    return <PcLaunchStageCover template={template} />;
  }

  // 18b) Interactive 3D Modeling Viewport: live real-time Canvas 3D rotating polyhedron + wireframe shell + XYZ gizmo
  if (template.id === 'cad-3d-viewer') {
    return <Rotating3dModelCover hovered={hovered} />;
  }

  // 19) Rising warm steam for breakfast steamer, hotpot, wonton bowl & shaomai basket
  if (
    template.id === 'food-breakfast-shop' ||
    template.id === 'food-hotpot-night' ||
    template.id === 'food-wonton-noodle' ||
    template.id === 'food-shaomai-steamer'
  ) {
    const pos =
      template.id === 'food-hotpot-night'
        ? { left: '46%', top: '42%' }
        : template.id === 'food-wonton-noodle'
        ? { left: '28%', top: '42%' }
        : template.id === 'food-shaomai-steamer'
        ? { left: '61%', top: '28%' }
        : { left: '39%', top: '32%' };
    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-900">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute flex gap-2.5"
          style={pos}
        >
          <span className="w-[3px] h-5 rounded-full bg-white/65 blur-[1px] anim-steam motion-reduce:animate-none" style={{ animationDelay: '0ms' }} />
          <span className="w-[3px] h-6 rounded-full bg-white/55 blur-[1px] anim-steam motion-reduce:animate-none" style={{ animationDelay: '700ms' }} />
          <span className="w-[2.5px] h-4 rounded-full bg-white/60 blur-[1px] anim-steam motion-reduce:animate-none" style={{ animationDelay: '1400ms' }} />
        </div>
      </div>
    );
  }

  // 20) Warm ember glow pulse for late-night BBQ skewers & candlelight bistro
  if (template.id === 'food-bbq-skewers' || template.id === 'food-western-bistro') {
    const isBbq = template.id === 'food-bbq-skewers';
    return (
      <div className="relative w-full h-full overflow-hidden bg-[#141210]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 mix-blend-screen anim-aurora-breathe-slow motion-reduce:animate-none"
          style={{
            background: isBbq
              ? 'radial-gradient(ellipse 42% 55% at 32% 85%, rgba(251,146,60,0.28) 0%, transparent 72%)'
              : 'radial-gradient(ellipse 44% 52% at 35% 32%, rgba(253,224,71,0.18) 0%, transparent 72%)',
          }}
        />
      </div>
    );
  }

  // 21) Subtle location ping for local service booking map & online pulse ring for creator link-in-bio
  if (template.id === 'local-booking-hub' || template.id === 'creator-link-bio') {
    const isMap = template.id === 'local-booking-hub';
    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-100">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: isMap ? '83.5%' : '53.5%', top: isMap ? '46.5%' : '23.5%' }}
        >
          <span
            className={`w-5 h-5 rounded-full animate-ping motion-reduce:animate-none ${
              isMap ? 'bg-teal-500/35' : 'bg-blue-500/35'
            }`}
            style={{ animationDuration: '2.8s' }}
          />
          <span
            className={`absolute w-2 h-2 rounded-full ring-1 ring-white shadow-sm ${
              isMap ? 'bg-teal-600' : 'bg-blue-600'
            }`}
          />
        </span>
      </div>
    );
  }

  // 22) Reading progress bar gleam for independent SEO blog
  if (template.id === 'indie-seo-blog') {
    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-100">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[9.5%] left-[12.5%] right-[12.5%] h-[2px] bg-black/5 overflow-hidden rounded-full"
        >
          <div className="h-full w-1/3 bg-emerald-700/70 anim-aurora-breathe motion-reduce:animate-none rounded-full" />
        </div>
      </div>
    );
  }

  // 23) Bento Product Hall: live rotating & transforming 3D translucent crystal cube
  if (template.id === 'bento-product-hall') {
    return <BentoCrystalCover template={template} hovered={hovered} />;
  }

  // 24) High-tech radar / telemetry beacon pulses (drone, satellite, mine dispatch, maritime AIS, resource nav)
  if (
    template.id === 'dtc-drone-store' ||
    template.id === 'aerospace-satellite' ||
    template.id === 'mining-dispatch' ||
    template.id === 'maritime-ais-tracker' ||
    template.id === 'resource-nav-dir'
  ) {
    const beaconPos =
      template.id === 'dtc-drone-store'
        ? { left: '78.2%', top: '31.5%', color: 'bg-cyan-400' }
        : template.id === 'aerospace-satellite'
        ? { left: '68.8%', top: '23.8%', color: 'bg-sky-300' }
        : template.id === 'mining-dispatch'
        ? { left: '73.5%', top: '43.5%', color: 'bg-amber-400' }
        : template.id === 'maritime-ais-tracker'
        ? { left: '50.8%', top: '74.5%', color: 'bg-cyan-300' }
        : { left: '59.8%', top: '27.8%', color: 'bg-lime-300' };

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#080E16]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: beaconPos.left, top: beaconPos.top }}
        >
          <span
            className={`w-6 h-6 rounded-full opacity-45 animate-ping motion-reduce:animate-none ${beaconPos.color}`}
            style={{ animationDuration: '2.5s' }}
          />
          <span className={`absolute w-2 h-2 rounded-full ${beaconPos.color} ring-1 ring-white/80`} />
        </span>
      </div>
    );
  }

  // 25) Wild industrial spark & neon glow breathing (CNC, laser cutting, cyberpunk mechanical keyboard)
  if (
    template.id === 'cnc-machine-tool' ||
    template.id === 'laser-cutting-quote' ||
    template.id === 'dtc-gaming-gear'
  ) {
    const glowStyle =
      template.id === 'laser-cutting-quote'
        ? 'radial-gradient(ellipse 36% 42% at 59% 50%, rgba(249,115,22,0.34) 0%, transparent 72%)'
        : template.id === 'cnc-machine-tool'
        ? 'radial-gradient(ellipse 34% 40% at 31% 56%, rgba(251,191,36,0.28) 0%, transparent 72%)'
        : 'radial-gradient(ellipse 46% 36% at 52% 36%, rgba(132,204,22,0.22) 0%, rgba(249,115,22,0.12) 48%, transparent 74%)';

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0B0E11]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen anim-aurora-breathe-slow motion-reduce:animate-none"
          style={{ background: glowStyle }}
        />
      </div>
    );
  }

  // 26) Batch 5 subtle accents: community map pin, campus live parking pulse, skill-tree progress glow, campaign wheel sheen
  if (
    template.id === 'property-service-hub' ||
    template.id === 'property-campus-guide' ||
    template.id === 'edu-skill-tree-grid' ||
    template.id === 'local-h5-campaign'
  ) {
    const pos =
      template.id === 'property-service-hub'
        ? { left: '78.2%', top: '54.2%', color: 'bg-emerald-500' }
        : template.id === 'property-campus-guide'
        ? { left: '76.8%', top: '26.5%', color: 'bg-teal-500' }
        : template.id === 'edu-skill-tree-grid'
        ? { left: '41.5%', top: '4.5%', color: 'bg-cyan-400' }
        : { left: '78.5%', top: '52.0%', color: 'bg-amber-300' };

    return (
      <div className="relative w-full h-full overflow-hidden bg-slate-900/5">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: pos.left, top: pos.top }}
        >
          <span
            className={`w-6 h-6 rounded-full opacity-45 animate-ping motion-reduce:animate-none ${pos.color}`}
            style={{ animationDuration: '2.6s' }}
          />
          <span className={`absolute w-2 h-2 rounded-full ${pos.color} ring-1 ring-white`} />
        </span>
      </div>
    );
  }

  // 27) Batch 6 Maker lab subtle ambient glows (3D printer, desktop CNC, laser engraver, robot arm, garage STL hub)
  if (
    template.id === 'maker-3d-printer' ||
    template.id === 'maker-desktop-cnc' ||
    template.id === 'maker-laser-engraver' ||
    template.id === 'maker-robot-arm' ||
    template.id === 'maker-garage-lab'
  ) {
    const glow =
      template.id === 'maker-3d-printer'
        ? 'radial-gradient(ellipse 26% 32% at 50% 48%, rgba(34,211,238,0.28) 0%, transparent 72%)'
        : template.id === 'maker-desktop-cnc'
        ? 'radial-gradient(ellipse 28% 28% at 51% 45%, rgba(251,191,36,0.28) 0%, transparent 72%)'
        : template.id === 'maker-laser-engraver'
        ? 'radial-gradient(ellipse 26% 24% at 52.5% 49%, rgba(249,115,22,0.34) 0%, transparent 72%)'
        : template.id === 'maker-robot-arm'
        ? 'radial-gradient(ellipse 26% 28% at 60% 62%, rgba(96,165,250,0.24) 0%, transparent 72%)'
        : 'radial-gradient(ellipse 32% 30% at 67% 28%, rgba(234,179,8,0.18) 0%, transparent 72%)';

    return (
      <div className="relative w-full h-full overflow-hidden bg-[#0E1116]">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-screen anim-aurora-breathe-slow motion-reduce:animate-none"
          style={{ background: glow }}
        />
      </div>
    );
  }

  // 28) Batch 7 Personal AI Workstations & Graffiti Homepage (crisp flat UI covers)
  if (
    template.id === 'ws-business-ai-desk' ||
    template.id === 'ws-office-daily-hub' ||
    template.id === 'ws-teacher-ai-bench' ||
    template.id === 'ws-dev-cyber-cockpit' ||
    template.id === 'ws-creator-brutalist-os' ||
    template.id === 'hp-graffiti-resume'
  ) {
    const bgClass =
      template.id === 'ws-business-ai-desk'
        ? 'bg-[#121316]'
        : template.id === 'ws-dev-cyber-cockpit'
        ? 'bg-[#0D1117]'
        : template.id === 'ws-teacher-ai-bench'
        ? 'bg-[#FAF9F5]'
        : template.id === 'ws-creator-brutalist-os'
        ? 'bg-[#FFFDF7]'
        : 'bg-[#F6F8FB]';

    return (
      <div className={`relative w-full h-full overflow-hidden ${bgClass}`}>
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
          fetchPriority={eager ? 'high' : undefined}
          className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
        />
      </div>
    );
  }

  // Default: calm, Manus-grade crisp cover (with restrained micro-motion overlays for selected static covers)
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        className="w-full h-full object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
      />
      {hasLiveCoverOverlay(template.id) && (
        <LiveCoverOverlay id={template.id} shouldAnimate={shouldAnimate} />
      )}
    </div>
  );
}

/* ---------------- 1. Seaside Wedding Animated Cover ---------------- */
function SeasideWeddingCover({ hovered }: { hovered: boolean }) {
  const shouldAnimate = useContext(CoverAnimateContext);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    if (!shouldAnimate) return;
    const ms = hovered ? 2600 : 3800;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % WEDDING_SLIDES.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [hovered, shouldAnimate]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#E7DED3]">
      {WEDDING_SLIDES.map((slide, idx) => {
        const active = idx === slideIdx;
        return (
          <img
            key={slide.caption}
            src={slide.src}
            alt={`林夕 & 顾言 海边婚礼 - ${slide.caption}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
              active ? 'opacity-100 anim-wedding-ken' : 'opacity-0'
            }`}
          />
        );
      })}

      {/* Warm romantic twilight wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-amber-900/5 to-transparent"
      />

      {/* Rolling ocean wave SVG ribbons at the bottom shoreline */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-11 overflow-hidden opacity-85">
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="w-[140%] h-full anim-wave-a"
        >
          <path
            d="M0,60 C180,10 360,110 540,55 C720,0 900,100 1080,50 C1140,35 1180,45 1200,48 L1200,120 L0,120 Z"
            fill="rgba(255,255,255,0.28)"
          />
        </svg>
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          className="absolute inset-0 w-[140%] h-full anim-wave-b"
        >
          <path
            d="M0,78 C200,115 380,25 600,74 C820,120 980,35 1200,72 L1200,120 L0,120 Z"
            fill="rgba(224,242,254,0.34)"
          />
        </svg>
      </div>

      {/* Floating golden sunlight petals/bokeh */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '16%', bottom: '20%', delay: '0s', size: 'w-1.5 h-1.5' },
          { left: '34%', bottom: '12%', delay: '1.1s', size: 'w-2 h-2' },
          { left: '62%', bottom: '18%', delay: '2.2s', size: 'w-1.5 h-1.5' },
          { left: '78%', bottom: '14%', delay: '3.1s', size: 'w-2 h-2' },
        ].map((p, i) => (
          <span
            key={i}
            className={`absolute rounded-full bg-amber-100/90 blur-[0.5px] anim-wedding-sparkle ${p.size}`}
            style={{ left: p.left, bottom: p.bottom, animationDelay: p.delay }}
          />
        ))}
      </div>

      {/* Clean minimal caption + photo progress dots */}
      <div className="pointer-events-none absolute inset-x-2.5 bottom-2 flex items-end justify-between gap-2 text-white">
        <div className="leading-tight drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
          <p className="font-serif text-[13px] font-semibold tracking-wide">林夕 &amp; 顾言</p>
          <p className="text-[9.5px] text-white/90">{WEDDING_SLIDES[slideIdx].caption} · 2027.05.20</p>
        </div>
        <div className="flex items-center gap-1 pb-0.5">
          {WEDDING_SLIDES.map((s, i) => (
            <span
              key={s.caption}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === slideIdx ? 'w-3.5 bg-white' : 'w-1.5 bg-white/45'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------- 2. Corvid M1 Refined Camera Showcase Cover ---------------- */
function CorvidFlashCover({
  template,
}: {
  template: SjTemplate;
  hovered: boolean;
}) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0A0C0F]">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:group-hover:scale-100"
      />

      {/* Restrained precision focus reticle shown subtly on hover over the real lens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[69%] top-[53%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 opacity-0 group-hover:opacity-90 transition-opacity duration-300"
      >
        <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-white/75" />
        <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-white/75" />
        <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-white/75" />
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-white/75" />
      </div>
    </div>
  );
}

/* ---------------- 3. Christmas QR Tree Sequential Lights Cover ---------------- */
function ChristmasTreeLightsCover({ template }: { template: SjTemplate }) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#090E18]">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />

      {/* Top star radiant pulse */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute w-6 h-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,250,205,1)_0%,rgba(251,191,36,0.65)_42%,transparent_72%)] anim-fairy-star"
        style={{ left: '48.2%', top: '26.5%' }}
      />

      {/* Sequential spiral chasing fairy lights */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {TREE_LIGHT_NODES.map((node) => (
          <span
            key={node.order}
            className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full anim-fairy-chase"
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
              background: `radial-gradient(circle, #FFFFFF 0%, ${node.color} 45%, transparent 75%)`,
              animationDelay: `${(node.order * 95) % 2400}ms`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* ---------------- 4. Sarah Chen Animated Portrait Cover ---------------- */
function SarahLivePortraitCover({ template }: { template: SjTemplate }) {
  const shouldAnimate = useContext(CoverAnimateContext);
  const [poseIdx, setPoseIdx] = useState(0);

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = window.setInterval(() => {
      setPoseIdx((p) => (p + 1) % SARAH_POSES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, [shouldAnimate]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-100">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
      />

      {/* Live cycling Sarah portrait seamlessly framed in the original left column slot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute overflow-hidden rounded-[6px] shadow-[0_2px_8px_rgba(15,23,42,0.14)] ring-1 ring-white/80 bg-[#E8E6E1]"
        style={{
          left: '3.0%',
          top: '18.2%',
          width: '24.4%',
          height: '36.8%',
        }}
      >
        {SARAH_POSES.map((pose, idx) => (
          <img
            key={pose.label}
            src={pose.src}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover object-top transition-opacity duration-700 ease-in-out anim-sarah-breathe ${
              idx === poseIdx ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        {/* Tiny live motion status dot */}
        <span
          className="absolute bottom-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-400 ring-1 ring-white animate-pulse"
        />
      </div>

      {/* Subtle pulsing London map location ring */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border border-rose-500/80 bg-rose-400/15 animate-ping"
        style={{ left: '63.6%', top: '71.8%', animationDuration: '2.6s' }}
      />

      {/* Delicate rising coffee steam wisps over the "Now Enjoying" cup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute flex gap-[3px]"
        style={{ left: '79.5%', top: '63.5%' }}
      >
        <span className="w-[2px] h-2.5 rounded-full bg-slate-500/50 anim-steam" style={{ animationDelay: '0ms' }} />
        <span className="w-[2px] h-3 rounded-full bg-slate-500/45 anim-steam" style={{ animationDelay: '650ms' }} />
        <span className="w-[2px] h-2.5 rounded-full bg-slate-500/40 anim-steam" style={{ animationDelay: '1300ms' }} />
      </div>
    </div>
  );
}

/* ---------------- 7. Terminal Resume Live Scrolling Code Cover ---------------- */
const TERMINAL_SCROLL_LINES: Array<{ kind: 'cmd' | 'dim' | 'text' | 'accent' | 'tree' | 'ascii'; content: string }> = [
  { kind: 'cmd', content: 'whoami' },
  { kind: 'ascii', content: '  _     _____ __   __' },
  { kind: 'ascii', content: ' | |   | ____|\\ \\ / /' },
  { kind: 'ascii', content: ' | |   |  _|   \\ V / ' },
  { kind: 'ascii', content: ' | |___| |___  / . \\ ' },
  { kind: 'ascii', content: ' |_____|_____|/_/ \\_\\' },
  { kind: 'dim', content: '--- BIO INTRODUCTION ---' },
  { kind: 'text', content: "Hi, I'm Lex. Full-stack & creative coder" },
  { kind: 'text', content: 'building fast, tactile web experiences.' },
  { kind: 'accent', content: 'Stacks: React · Node · TypeScript · Docker' },
  { kind: 'cmd', content: 'tree /experience' },
  { kind: 'tree', content: '├── 2021-Now  Senior Dev [Studio_Form]' },
  { kind: 'text', content: '│   ├── Lead Front-end Architecture' },
  { kind: 'accent', content: '│   └── React · Next.js · WebGL' },
  { kind: 'tree', content: '├── 2019-2021 Product Eng [InnoLabs]' },
  { kind: 'text', content: '│   ├── API Design & Full-stack Dev' },
  { kind: 'accent', content: '│   └── Node.js · PostgreSQL · AWS' },
  { kind: 'tree', content: '└── 2017-2019 UI Developer [PixelCore]' },
  { kind: 'text', content: '    └── Design Systems & Animations' },
  { kind: 'cmd', content: 'ls -la ~/projects' },
  { kind: 'accent', content: 'drwxr-xr-x  freellm-portal/   ★ 2.4k' },
  { kind: 'accent', content: 'drwxr-xr-x  motion-ui-lab/    ★ 1.1k' },
  { kind: 'accent', content: 'drwxr-xr-x  ai-agent-cli/     ★ 890' },
  { kind: 'cmd', content: 'cat contact.json' },
  { kind: 'dim', content: '{ "status": "open", "reply": "< 24h" }' },
];

function TerminalScrollCover({ template }: { template: SjTemplate }) {
  const renderLine = (line: (typeof TERMINAL_SCROLL_LINES)[number], key: string) => {
    if (line.kind === 'cmd') {
      return (
        <div key={key} className="whitespace-nowrap">
          <span className="text-emerald-400">lex@portfolio</span>
          <span className="text-slate-400">:~$ </span>
          <span className="text-white">{line.content}</span>
        </div>
      );
    }
    if (line.kind === 'ascii') {
      return (
        <div key={key} className="whitespace-pre text-amber-300/95 leading-[1.08] font-bold">
          {line.content}
        </div>
      );
    }
    if (line.kind === 'dim') {
      return (
        <div key={key} className="whitespace-nowrap text-slate-500 pt-1">
          {line.content}
        </div>
      );
    }
    if (line.kind === 'tree') {
      return (
        <div key={key} className="whitespace-pre text-amber-300">
          {line.content}
        </div>
      );
    }
    if (line.kind === 'accent') {
      return (
        <div key={key} className="whitespace-pre text-sky-300/95">
          {line.content}
        </div>
      );
    }
    return (
      <div key={key} className="whitespace-pre text-slate-300/90">
        {line.content}
      </div>
    );
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#1b222c] flex items-center justify-center p-2.5 sm:p-3">
      {/* Subtle blurred desk backdrop from original photo */}
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-[3px] opacity-45"
      />

      {/* Crisp macOS terminal frame */}
      <div className="relative z-10 w-full h-full rounded-[7px] bg-[#0B0F15]/96 border border-white/15 shadow-2xl overflow-hidden flex flex-col font-mono text-[8.5px] leading-[1.45]">
        {/* Window chrome */}
        <div className="shrink-0 h-4 px-2 bg-[#161B24] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5F56]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFBD2E]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#27C93F]" />
          </div>
          <span className="text-[7px] text-slate-400 tracking-wide">lex@terminal:~</span>
          <span className="w-5" />
        </div>

        {/* Scrolling terminal body with soft top/bottom fade mask */}
        <div
          className="relative flex-1 overflow-hidden px-2.5 py-1.5"
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
          }}
        >
          <div className="anim-terminal-scroll motion-reduce:animate-none flex flex-col gap-[1px]">
            {TERMINAL_SCROLL_LINES.map((l, i) => renderLine(l, `a-${i}`))}
            <div className="h-3" />
            {TERMINAL_SCROLL_LINES.map((l, i) => renderLine(l, `b-${i}`))}
            <div className="h-3" />
          </div>
        </div>

        {/* Live prompt footer */}
        <div className="shrink-0 px-2.5 py-1 bg-[#0B0F15] border-t border-white/5 flex items-center gap-1 whitespace-nowrap overflow-hidden">
          <span className="text-emerald-400">lex@portfolio</span>
          <span className="text-slate-400">:~$</span>
          <span className="text-slate-400/90 truncate">type &apos;projects&apos;, &apos;skills&apos;...</span>
          <span className="inline-block w-1.5 h-2.5 bg-emerald-400/90 animate-pulse shrink-0" />
        </div>
      </div>
    </div>
  );
}

/* ---------------- 8. Pixel Pomodoro Real Ticking Timer Cover ---------------- */
function PomodoroTickCover({ template }: { template: SjTemplate }) {
  const shouldAnimate = useContext(CoverAnimateContext);
  const [secondsLeft, setSecondsLeft] = useState(24 * 60 + 58);

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev <= 1 ? 25 * 60 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [shouldAnimate]);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#f4efe4]">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
      />
      {/* Cozy shooting stars gliding across the dusk sky inside the browser window */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[6.5%] right-[6.5%] top-[14.5%] bottom-[16%] overflow-hidden motion-reduce:hidden"
      >
        {[
          { left: '8%', top: '12%', width: 42, dur: '5.6s', delay: '-0.8s' },
          { left: '54%', top: '8%', width: 48, dur: '7.2s', delay: '-3.4s' },
          { left: '18%', top: '34%', width: 34, dur: '8.4s', delay: '-5.6s' },
          { left: '62%', top: '28%', width: 38, dur: '6.6s', delay: '-2.1s' },
        ].map((m, idx) => (
          <span
            key={idx}
            className="anim-pixel-meteor absolute block h-[1.5px] rounded-full"
            style={
              {
                left: m.left,
                top: m.top,
                width: `${m.width}px`,
                background:
                  'linear-gradient(90deg, rgba(255,248,220,0) 0%, rgba(255,242,196,0.5) 68%, rgba(255,255,255,0.98) 100%)',
                boxShadow: '0 0 5px rgba(255,244,200,0.65)',
                '--meteor-dur': m.dur,
                '--meteor-delay': m.delay,
              } as React.CSSProperties
            }
          >
            <span className="absolute right-0 top-1/2 -translate-y-1/2 w-[3px] h-[3px] rounded-full bg-white shadow-[0_0_6px_1px_rgba(255,244,196,0.95)]" />
          </span>
        ))}
      </div>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-950/75 text-white font-mono text-[10px] tabular-nums backdrop-blur-sm shadow-sm"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
        <span>{mm}:{ss}</span>
      </span>
    </div>
  );
}

/* ---------------- 9. Live Telemetry Heartbeat Cover ---------------- */
function LiveTelemetryCover({ template }: { template: SjTemplate }) {
  const shouldAnimate = useContext(CoverAnimateContext);
  const isLight = template.id === 'device-inspection';
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
    }, 2200);
    return () => window.clearInterval(id);
  }, [shouldAnimate]);

  const metricText =
    template.id === 'device-inspection'
      ? `${99 - (tick % 2)}.${8 - (tick % 3)}% OK`
      : `${18 + (tick % 7)} ms`;

  return (
    <div className={`relative w-full h-full overflow-hidden ${isLight ? 'bg-slate-100' : 'bg-[#0B111A]'}`}>
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full font-mono text-[9.5px] tabular-nums backdrop-blur-md shadow-sm ${
          isLight
            ? 'bg-white/90 text-slate-800 border border-black/10'
            : 'bg-slate-950/75 text-emerald-300 border border-emerald-400/30'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span>{metricText}</span>
      </span>
    </div>
  );
}

/* ---------------- 10. Junior Science Lab Live Pendulum Cover (sub-pixel aligned to 1344x756) ---------------- */
function ScienceLabLineCover({ template }: { template: SjTemplate }) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#F4F6F9] flex items-center justify-center">
      {/* Locked strictly to source JPEG aspect ratio (1344x756) so pivot never drifts across viewports */}
      <div className="relative h-full aspect-[1344/756] shrink-0">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover"
        />

        {/* Pendulum anchored dead-center on the measured gray pivot knob (372px, 338px on 1344x756) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 flex justify-center"
          style={{ left: '27.68%', top: '44.71%', width: '4%', height: '20.6%' }}
        >
          <div className="anim-pendulum-22 motion-reduce:animate-none relative w-[1.5px] h-full bg-[#334155]/85 flex flex-col justify-end items-center rounded-full">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB] ring-1 ring-white shadow-sm translate-y-1/2 shrink-0" />
          </div>
          {/* Tiny fixed pivot cap dot directly over the original gray axle knob */}
          <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-slate-500 ring-1 ring-white" />
        </div>
      </div>
    </div>
  );
}

/* ---------------- 11. K9 Study Planner Rubber-Stamp Check-In Cover ---------------- */
const STAMP_SLOTS = [
  { left: '21%', top: '57%', label: '已打卡' },
  { left: '30.5%', top: '65%', label: '完成 ✓' },
  { left: '39.5%', top: '56%', label: '真棒!' },
  { left: '48.8%', top: '65%', label: '已打卡' },
  { left: '58.5%', top: '72%', label: '满分 ★' },
];

function StudyPlannerStampCover({ template }: { template: SjTemplate }) {
  const shouldAnimate = useContext(CoverAnimateContext);
  const [slotIdx, setSlotIdx] = useState(0);

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = window.setInterval(() => {
      setSlotIdx((prev) => (prev + 1) % STAMP_SLOTS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [shouldAnimate]);

  const current = STAMP_SLOTS[slotIdx];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#f5efe6]">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.02] motion-reduce:group-hover:scale-100"
      />
      {/* Hand-stamped ink seal slamming cleanly onto Mon-Fri calendar tasks */}
      <div
        key={slotIdx}
        aria-hidden="true"
        className="pointer-events-none absolute anim-stamp-hit motion-reduce:animate-none"
        style={{ left: current.left, top: current.top }}
      >
        <div className="px-2 py-0.5 rounded-[5px] border-[1.5px] border-[#C2410C]/85 bg-[#FFF7ED]/70 shadow-sm">
          <div className="px-1 py-[1px] rounded-[3px] border border-[#C2410C]/60 text-[8.5px] font-bold tracking-wider text-[#C2410C] whitespace-nowrap leading-none">
            {current.label}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 12. Auto Launch Keynote Stage Cover ---------------- */
function AutoLaunchStageCover({ template }: { template: SjTemplate }) {
  return (
    <div className="relative w-full h-full overflow-hidden bg-[#060910]">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:group-hover:scale-100"
      />
      {/* Refined top/bottom cinema vignette to keep stage mist & reflections vivid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#04070D]/75 via-transparent to-[#04070D]/85"
      />
      {/* Subtle diagonal stage spotlight sweep on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_58%,rgba(103,232,249,0.18),transparent_58%)] opacity-80 transition-opacity duration-700 group-hover:opacity-100"
      />

      {/* Crisp launch headline positioned cleanly in upper dark negative space above the roofline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-2.5 flex flex-col items-center text-center px-4"
      >
        <span className="font-mono text-[7px] tracking-[0.34em] text-cyan-200/80 uppercase">
          Global Premiere · 2026
        </span>
        <span className="mt-0.5 font-headline text-[19px] leading-none font-semibold tracking-[0.16em] text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)]">
          AURA GT-1
        </span>
        <div className="mt-1.5 flex items-center justify-center w-28">
          <div className="h-[1px] w-full rounded-full bg-gradient-to-r from-transparent via-cyan-200/90 to-transparent shadow-[0_0_10px_rgba(103,232,249,0.9)] anim-ev-lightbar motion-reduce:animate-none" />
        </div>
      </div>

      {/* Bottom frosted-glass keynote spec strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2.5 bottom-2.5 rounded-lg bg-[#05080F]/55 backdrop-blur-md border border-white/12 px-2.5 py-1.5 grid grid-cols-3 divide-x divide-white/12 text-center shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
      >
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
            2.78s
          </span>
          <span className="text-[7px] tracking-[0.08em] text-white/55 uppercase">
            0–100 km/h
          </span>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[9.5px] font-semibold text-cyan-200 tabular-nums">
            820 km
          </span>
          <span className="text-[7px] tracking-[0.08em] text-white/55 uppercase">
            CLTC
          </span>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
            800 V
          </span>
          <span className="text-[7px] tracking-[0.08em] text-white/55 uppercase">
            超充架构
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 13. PC Workstation Tower Launch Cover ---------------- */
function PcLaunchStageCover({ template }: { template: SjTemplate }) {
  const shouldAnimate = useContext(CoverAnimateContext);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!shouldAnimate) return;
    const id = window.setInterval(() => setTick((t) => t + 1), 2400);
    return () => window.clearInterval(id);
  }, [shouldAnimate]);

  const temp = 41 + (tick % 4);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#080A0E]">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover object-center opacity-95 transition-transform duration-700 ease-out group-hover:scale-[1.05] motion-reduce:group-hover:scale-100"
      />
      {/* Directional dark editorial wash so brushed titanium & carbon weave pop cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#06080D]/88 via-[#06080D]/28 to-[#06080D]/62"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06080D]/55 via-transparent to-[#06080D]/80"
      />

      {/* Precision industrial top-left launch lockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3.5 top-3 flex items-start justify-between"
      >
        <div className="flex flex-col">
          <span className="font-mono text-[7px] tracking-[0.28em] text-sky-300/90 uppercase">
            Flagship Workstation
          </span>
          <div className="mt-0.5 flex items-baseline gap-1.5">
            <span className="font-headline text-[19px] leading-none font-semibold tracking-[0.08em] text-white drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
              CORE X1
            </span>
            <span className="rounded px-1 py-[1px] font-mono text-[6.5px] tracking-[0.12em] text-sky-200 border border-sky-300/35 bg-sky-400/10 uppercase">
              Titanium
            </span>
          </div>
          <span className="mt-1 text-[8.5px] tracking-[0.12em] text-white/70">
            CNC 钛金属 · 静音风道工作站
          </span>
        </div>
      </div>

      {/* Bottom frosted-glass precision telemetry strip */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2.5 bottom-2.5 rounded-lg bg-[#05080E]/60 backdrop-blur-md border border-white/12 px-2.5 py-1.5 grid grid-cols-3 divide-x divide-white/12 text-center shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
      >
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
            RTX 5090
          </span>
          <span className="text-[7px] tracking-[0.08em] text-white/55 uppercase">
            Graphics
          </span>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[9.5px] font-semibold text-white tabular-nums">
            128 GB
          </span>
          <span className="text-[7px] tracking-[0.08em] text-white/55 uppercase">
            Unified
          </span>
        </div>
        <div className="flex flex-col leading-tight">
          <span className="font-mono text-[9.5px] font-semibold text-sky-200 tabular-nums">
            {temp}°C · 28dB
          </span>
          <span className="text-[7px] tracking-[0.08em] text-white/55 uppercase">
            Thermal
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- 13b. Real-Time Rotating 3D CAD Viewport Cover ---------------- */
function Rotating3dModelCover({ hovered }: { hovered: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { shouldAnimate, reducedMotion } = useRafVisibility(canvasRef, '120px');
  const hoverRef = useRef(hovered);
  hoverRef.current = hovered;
  const angleRef = useRef(0.65);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = reducedMotion;

    // Golden-ratio icosahedron vertices & triangular faces
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts: [number, number, number][] = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len] as [number, number, number];
    });
    const faces: [number, number, number][] = [
      [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
      [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
      [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
      [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
    ];
    // Unique edges for clean wireframe shell
    const edgeSet = new Set<string>();
    const edges: [number, number][] = [];
    for (const f of faces) {
      for (let i = 0; i < 3; i++) {
        const a = f[i];
        const b = f[(i + 1) % 3];
        const key = a < b ? `${a}-${b}` : `${b}-${a}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          edges.push([a, b]);
        }
      }
    }

    const rot = (
      [x, y, z]: [number, number, number],
      ax: number,
      ay: number,
      az: number,
    ): [number, number, number] => {
      // Rotate Y
      const cy = Math.cos(ay), sy = Math.sin(ay);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      // Rotate X
      const cx = Math.cos(ax), sx = Math.sin(ax);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      // Rotate Z
      const cz = Math.cos(az), sz = Math.sin(az);
      return [x1 * cz - y2 * sz, x1 * sz + y2 * cz, z2];
    };

    const project = (
      [x, y, z]: [number, number, number],
      w: number,
      h: number,
      scale: number,
      camDist: number,
    ) => {
      const f = camDist / (camDist - z);
      return {
        x: w * 0.5 + x * scale * f,
        y: h * 0.48 + y * scale * f,
        z,
        f,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w: rect.width, h: rect.height };
    };

    let size = resize();
    const ro = new ResizeObserver(() => {
      size = resize();
    });
    ro.observe(canvas);

    let raf = 0;
    let angle = angleRef.current;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (shouldAnimate && !prefersReduced) {
        angle += dt * (hoverRef.current ? 1.15 : 0.48);
        angleRef.current = angle;
      }

      const { w, h } = size;
      ctx.clearRect(0, 0, w, h);

      // Subtle radial studio light behind the 3D mesh
      const bg = ctx.createRadialGradient(w * 0.5, h * 0.46, 8, w * 0.5, h * 0.5, w * 0.62);
      bg.addColorStop(0, 'rgba(34, 211, 238, 0.16)');
      bg.addColorStop(0.45, 'rgba(15, 23, 42, 0.45)');
      bg.addColorStop(1, 'rgba(7, 10, 16, 1)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Perspective CAD floor grid
      ctx.save();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
      ctx.lineWidth = 0.75;
      const horizonY = h * 0.64;
      const gridLines = 7;
      for (let i = -gridLines; i <= gridLines; i++) {
        const bx = w * 0.5 + i * (w * 0.11);
        const tx = w * 0.5 + i * (w * 0.032);
        ctx.beginPath();
        ctx.moveTo(tx, horizonY);
        ctx.lineTo(bx, h + 6);
        ctx.stroke();
      }
      for (let r = 0; r < 5; r++) {
        const t = r / 4;
        const gy = horizonY + Math.pow(t, 1.55) * (h - horizonY + 4);
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Soft ground contact shadow under the rotating model
      const shadowGrad = ctx.createRadialGradient(w * 0.5, h * 0.78, 2, w * 0.5, h * 0.78, w * 0.19);
      shadowGrad.addColorStop(0, 'rgba(34, 211, 238, 0.24)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.78, w * 0.2, h * 0.06, 0, 0, Math.PI * 2);
      ctx.fill();

      const scale = Math.min(w, h) * 0.31;
      const ax = 0.38 + Math.sin(angle * 0.55) * 0.22;
      const ay = angle;
      const az = Math.sin(angle * 0.35) * 0.14;

      // 1) Outer counter-rotating wireframe geodesic cage
      const outerVerts = verts.map((v) =>
        rot([v[0] * 1.24, v[1] * 1.24, v[2] * 1.24], -ax * 0.7, -ay * 0.65, az * 0.5),
      );
      const outerProj = outerVerts.map((v) => project(v, w, h, scale, 4.2));
      ctx.save();
      for (const [a, b] of edges) {
        const pa = outerProj[a];
        const pb = outerProj[b];
        const depthAlpha = Math.max(0.12, Math.min(0.45, ((pa.z + pb.z) * 0.5 + 1.3) * 0.2));
        ctx.strokeStyle = `rgba(103, 232, 249, ${depthAlpha.toFixed(2)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.restore();

      // 2) Inner Phong-lit faceted metallic core
      const innerVerts = verts.map((v) => rot(v, ax, ay, az));
      const innerProj = innerVerts.map((v) => project(v, w, h, scale, 4.2));

      // Light vector (key light top-right-front)
      const lx = 0.55, ly = -0.62, lz = 0.56;
      const lLen = Math.hypot(lx, ly, lz);
      const light: [number, number, number] = [lx / lLen, ly / lLen, lz / lLen];

      const sortedFaces = faces
        .map((f) => {
          const v0 = innerVerts[f[0]];
          const v1 = innerVerts[f[1]];
          const v2 = innerVerts[f[2]];
          const e1x = v1[0] - v0[0], e1y = v1[1] - v0[1], e1z = v1[2] - v0[2];
          const e2x = v2[0] - v0[0], e2y = v2[1] - v0[1], e2z = v2[2] - v0[2];
          let nx = e1y * e2z - e1z * e2y;
          let ny = e1z * e2x - e1x * e2z;
          let nz = e1x * e2y - e1y * e2x;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          nx /= nLen; ny /= nLen; nz /= nLen;
          const zAvg = (v0[2] + v1[2] + v2[2]) / 3;
          return { f, nx, ny, nz, zAvg };
        })
        .filter((item) => item.nz > -0.15)
        .sort((a, b) => a.zAvg - b.zAvg);

      for (const item of sortedFaces) {
        const { f, nx, ny, nz } = item;
        const p0 = innerProj[f[0]];
        const p1 = innerProj[f[1]];
        const p2 = innerProj[f[2]];

        const diff = Math.max(0, nx * light[0] + ny * light[1] + nz * light[2]);
        const spec = Math.pow(Math.max(0, nz * 0.6 + diff * 0.55), 8);
        const r = Math.round(18 + diff * 48 + spec * 135);
        const g = Math.round(38 + diff * 132 + spec * 105);
        const b = Math.round(62 + diff * 165 + spec * 60);

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.closePath();
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.88)`;
        ctx.fill();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }

      // Crisp vertex nodes on outer cage
      for (const p of outerProj) {
        if (p.z > -0.4) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.8 * p.f, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${Math.min(0.95, 0.35 + (p.z + 1) * 0.3)})`;
          ctx.fill();
        }
      }

      // 3) Mini rotating RGB XYZ axis gizmo (bottom-left)
      const gx = 24, gy = h - 24, gLen = 13;
      const axes: { v: [number, number, number]; color: string; label: string }[] = [
        { v: [1, 0, 0], color: '#F87171', label: 'X' },
        { v: [0, -1, 0], color: '#4ADE80', label: 'Y' },
        { v: [0, 0, 1], color: '#38BDF8', label: 'Z' },
      ];
      axes
        .map((axis) => ({ ...axis, r: rot(axis.v, ax, ay, az) }))
        .sort((a, b) => a.r[2] - b.r[2])
        .forEach(({ r, color }) => {
          const ex = gx + r[0] * gLen;
          const ey = gy + r[1] * gLen;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(ex, ey);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(ex, ey, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        });

      if (shouldAnimate && !prefersReduced) {
        raf = window.requestAnimationFrame(draw);
      }
    };

    raf = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [shouldAnimate, reducedMotion]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#070A10]">
      <canvas ref={canvasRef} className="block w-full h-full" aria-hidden="true" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-2.5 flex items-center justify-between font-mono text-[8px] tracking-[0.14em] uppercase"
      >
        <span className="text-slate-300/80 transition-opacity duration-200 group-hover:opacity-0">
          Viewport · Persp
        </span>
        <span className="rounded px-1.5 py-0.5 bg-cyan-400/12 border border-cyan-300/30 text-cyan-200/90">
          Shaded + Wire
        </span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-3 bottom-2 font-mono text-[8px] text-slate-400/85 tabular-nums"
      >
        20 Faces · Real-Time 3D
      </div>
    </div>
  );
}

/* ---------------- 14. Bento Product Hall Rotating 3D Crystal Cover ---------------- */
function BentoCrystalCover({
  template,
  hovered,
}: {
  template: SjTemplate;
  hovered: boolean;
}) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [cubeSize, setCubeSize] = useState(50);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) {
        // Match the original static crystal visual footprint without clipping bento cards when expanded
        setCubeSize(Math.max(28, Math.min(108, Math.round(w * 0.132))));
      }
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#DCE3EC] flex items-center justify-center">
      {/* Locked to exact source JPEG aspect ratio (1264x848) so overlay stays pixel-aligned at every viewport */}
      <div ref={frameRef} className="relative w-full aspect-[1264/848] shrink-0">
        <img
          src={template.img}
          alt={template.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out"
        />

        {/* Feathered radial silver-mist patch masking only the static center crystal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: '31.2%',
            top: '26.6%',
            width: '37.3%',
            height: '40.8%',
            background:
              'linear-gradient(155deg, #EAEFF5 0%, #E4E9F1 48%, #DCE3EC 100%)',
            maskImage:
              'radial-gradient(ellipse 72% 72% at 50% 48%, black 66%, rgba(0,0,0,0.86) 80%, rgba(0,0,0,0.22) 92%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 72% 72% at 50% 48%, black 66%, rgba(0,0,0,0.86) 80%, rgba(0,0,0,0.22) 92%, transparent 100%)',
          }}
        />

        {/* Live CSS 3D rotating & facet-expanding translucent glass crystal cube */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
          style={{ left: '49.6%', top: '47.2%' }}
        >
          <CrystalCube3D
            size={cubeSize}
            theme="ice"
            exploded={hovered}
            autoSpin={true}
            showShadow={true}
          />
        </div>
      </div>
    </div>
  );
}
