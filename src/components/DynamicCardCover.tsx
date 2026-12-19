import React, { useEffect, useState } from 'react';
import type { SjTemplate } from '../data/sjGalleryData';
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
export function DynamicCardCover({
  template,
  hovered,
}: {
  template: SjTemplate;
  hovered: boolean;
}) {
  // 1) Romantic seaside wedding photo slideshow with rolling ocean waves & golden sparkles
  if (template.id === 'wedding-invite') {
    return <SeasideWeddingCover hovered={hovered} />;
  }

  // 2) Corvid M1 camera shutter flash burst + lens flare + viewfinder AF brackets
  if (template.id === 'corvid-m1') {
    return <CorvidFlashCover template={template} hovered={hovered} />;
  }

  // 3) Christmas QR tree sequential chasing fairy lights
  if (template.id === 'christmas-qr-tree') {
    return <ChristmasTreeLightsCover template={template} />;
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

  // Default static high-craft cover with gentle zoom
  return (
    <img
      src={template.img}
      alt={template.title}
      referrerPolicy="no-referrer"
      loading="lazy"
      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  );
}

/* ---------------- 1. Seaside Wedding Animated Cover ---------------- */
function SeasideWeddingCover({ hovered }: { hovered: boolean }) {
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const ms = hovered ? 2600 : 3800;
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % WEDDING_SLIDES.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [hovered]);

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

/* ---------------- 2. Corvid M1 Camera Flash Cover ---------------- */
function CorvidFlashCover({
  template,
  hovered,
}: {
  template: SjTemplate;
  hovered: boolean;
}) {
  const [burstKey, setBurstKey] = useState(0);

  // Trigger an instant camera flash whenever user hovers over the card
  useEffect(() => {
    if (hovered) {
      setBurstKey((k) => k + 1);
    }
  }, [hovered]);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0A0B0E]">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading="lazy"
        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      />

      {/* AF focus lock brackets centered over the camera lens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[52%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-16 h-16 anim-camera-af"
      >
        <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-amber-400" />
        <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-amber-400" />
        <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-amber-400" />
        <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-amber-400" />
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-400" />
      </div>

      {/* Lens flare radial bloom from the lens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[53%] top-[44%] -translate-x-1/2 -translate-y-1/2 w-40 h-40 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.95)_0%,rgba(255,214,153,0.55)_32%,transparent_70%)] anim-camera-bloom"
      />

      {/* Full-frame realistic camera strobe flash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white mix-blend-screen anim-camera-flash"
      />

      {/* Instant hover flash burst */}
      {burstKey > 0 && (
        <div
          key={burstKey}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/90 mix-blend-screen anim-camera-flash-instant"
        />
      )}

      {/* Brief black shutter curtain blink */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-black anim-camera-shutter-top"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-black anim-camera-shutter-bottom"
      />

      {/* Compact viewfinder indicator badge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/65 border border-white/15 text-[9.5px] font-mono text-amber-300 backdrop-blur-sm"
      >
        AF · FLASH 1/250s
      </span>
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
  const [poseIdx, setPoseIdx] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPoseIdx((p) => (p + 1) % SARAH_POSES.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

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
