import React, { useEffect, useRef, useState } from 'react';
import type { SjEffectItem } from '../data/sjGalleryData';

function useStageCanvas(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  hostRef: React.RefObject<HTMLDivElement | null>,
  drawFrame: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    t: number,
    reducedMotion: boolean
  ) => void
) {
  const drawRef = useRef(drawFrame);
  drawRef.current = drawFrame;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 360;
    let height = 200;
    let rafId = 0;
    let visible = true;
    let t = 0;
    let drawnOnce = false;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(220, rect.width || 360);
      height = Math.max(160, rect.height || 200);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries[0]?.isIntersecting ?? true;
            },
            { rootMargin: '120px' }
          )
        : null;
    io?.observe(host);

    const tick = () => {
      if (visible || !drawnOnce) {
        if (!reducedMotion) t += 0.016;
        drawRef.current(ctx, width, height, t, reducedMotion);
        drawnOnce = true;
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [canvasRef, hostRef]);
}

function RipplePondStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Array<{ x: number; y: number; born: number; strength: number }>>([]);
  const lastAutoRef = useRef(0);
  const timeRef = useRef(0);

  useStageCanvas(canvasRef, hostRef, (ctx, w, h, t, reduced) => {
    timeRef.current = t;

    // Deep sunlit jade-indigo pond gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0D2B3E');
    bg.addColorStop(0.5, '#13445A');
    bg.addColorStop(1, '#1A5E6A');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle caustic light sheen across water
    const caustic = ctx.createRadialGradient(
      w * (0.3 + Math.sin(t * 0.4) * 0.08),
      h * 0.22,
      8,
      w * 0.4,
      h * 0.4,
      w * 0.72
    );
    caustic.addColorStop(0, 'rgba(182, 240, 238, 0.28)');
    caustic.addColorStop(0.55, 'rgba(104, 198, 210, 0.08)');
    caustic.addColorStop(1, 'rgba(10, 32, 46, 0)');
    ctx.fillStyle = caustic;
    ctx.fillRect(0, 0, w, h);

    // Periodic gentle rain drop
    if (!reduced && t - lastAutoRef.current > 2.2) {
      lastAutoRef.current = t;
      ripplesRef.current.push({
        x: w * (0.28 + ((Math.sin(t * 13.7) * 0.5 + 0.5) * 0.44)),
        y: h * (0.32 + ((Math.cos(t * 9.3) * 0.5 + 0.5) * 0.36)),
        born: t,
        strength: 0.9,
      });
      if (ripplesRef.current.length > 8) ripplesRef.current.shift();
    }

    if (reduced && ripplesRef.current.length === 0) {
      ripplesRef.current.push({ x: w * 0.5, y: h * 0.5, born: -0.9, strength: 1 });
    }

    // Drifting ambient water highlights
    for (let i = 0; i < 6; i++) {
      const px = ((i * 89 + t * 8) % (w + 60)) - 30;
      const py = h * (0.18 + (i % 4) * 0.2) + Math.sin(t * 1.1 + i) * 4;
      const rg = ctx.createRadialGradient(px, py, 0, px, py, 22);
      rg.addColorStop(0, 'rgba(210, 250, 248, 0.14)');
      rg.addColorStop(1, 'rgba(210, 250, 248, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(px, py, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Realistic dual-ring caustic ripples (perspective ellipse)
    const active: typeof ripplesRef.current = [];
    for (const r of ripplesRef.current) {
      const age = t - r.born;
      const maxAge = 2.6;
      if (age < 0 || age > maxAge) continue;
      const p = age / maxAge;
      const ease = 1 - Math.pow(1 - p, 2.2);

      for (let ring = 0; ring < 3; ring++) {
        const rp = Math.max(0, ease - ring * 0.14);
        if (rp <= 0.01) continue;
        const rad = rp * 96 * r.strength;
        const alpha = (1 - p) * (1 - ring * 0.28) * 0.78;

        ctx.save();
        ctx.translate(r.x, r.y);
        ctx.scale(1, 0.58);

        // Dark trough ring
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(1, rad - 2), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(6, 22, 34, ${(alpha * 0.45).toFixed(3)})`;
        ctx.lineWidth = 3 * (1 - p * 0.5);
        ctx.stroke();

        // Bright specular crest ring
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(214, 252, 248, ${alpha.toFixed(3)})`;
        ctx.lineWidth = (2.1 - ring * 0.5) * (1 - p * 0.45);
        ctx.stroke();
        ctx.restore();
      }

      // Flash droplet impact dot
      if (age < 0.28) {
        const dp = 1 - age / 0.28;
        ctx.fillStyle = `rgba(255, 255, 255, ${(dp * 0.9).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, 4.5 * dp, 2.8 * dp, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      active.push(r);
    }
    ripplesRef.current = active;
  });

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    ripplesRef.current.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      born: timeRef.current,
      strength: 1.1,
    });
    if (ripplesRef.current.length > 10) ripplesRef.current.shift();
  };

  return (
    <div
      ref={hostRef}
      onClick={handleClick}
      className="relative w-full h-48 overflow-hidden cursor-crosshair select-none bg-[#0D2B3E]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-white/80 tracking-wide">
        点击水面激起涟漪
      </span>
    </div>
  );
}

function AlpineCloudStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useStageCanvas(canvasRef, hostRef, (ctx, w, h, t) => {
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // Golden-hour alpine sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#5A8DB8');
    sky.addColorStop(0.52, '#A7CBE0');
    sky.addColorStop(0.84, '#F1E2D0');
    sky.addColorStop(1, '#F6D7BF');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // Soft sun halo
    const sx = w * 0.72 + px * 8;
    const sy = h * 0.34 + py * 6;
    const sun = ctx.createRadialGradient(sx, sy, 4, sx, sy, 110);
    sun.addColorStop(0, 'rgba(255, 248, 224, 0.92)');
    sun.addColorStop(0.28, 'rgba(255, 232, 196, 0.42)');
    sun.addColorStop(1, 'rgba(255, 226, 190, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);

    const drawCloudBank = (
      cx: number,
      cy: number,
      scale: number,
      topCol: string,
      bottomCol: string,
      alpha: number
    ) => {
      const puffs = [
        [-48, 12, 32],
        [-22, -4, 38],
        [10, -10, 42],
        [38, 0, 32],
        [60, 14, 24],
        [0, 16, 48],
      ];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale * 0.76);
      ctx.globalAlpha = alpha;

      for (const [ox, oy, rad] of puffs) {
        const g = ctx.createRadialGradient(ox, oy - rad * 0.38, rad * 0.1, ox, oy, rad);
        g.addColorStop(0, topCol);
        g.addColorStop(0.68, topCol);
        g.addColorStop(1, bottomCol);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(ox, oy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    // Far parallax ridge silhouette
    ctx.fillStyle = 'rgba(116, 146, 174, 0.36)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.8);
    ctx.lineTo(w * 0.22 + px * 3, h * 0.66);
    ctx.lineTo(w * 0.48 + px * 3, h * 0.77);
    ctx.lineTo(w * 0.76 + px * 3, h * 0.62);
    ctx.lineTo(w, h * 0.74);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Distant cloud layer
    const d1 = ((t * 7) % (w + 260)) - 130;
    drawCloudBank(d1, h * 0.42 + py * 4, 0.82, 'rgba(255,250,242,0.88)', 'rgba(182,202,224,0)', 0.72);

    // Mid cumulus cloud
    const d2 = ((t * 12 + w * 0.52) % (w + 300)) - 150;
    drawCloudBank(d2, h * 0.58 + py * 8, 1.08, 'rgba(255,252,246,0.95)', 'rgba(170,188,214,0)', 0.88);

    // Foreground soft mist bank
    const d3 = w - (((t * 16 + w * 0.2) % (w + 320)) - 160);
    drawCloudBank(d3, h * 0.78 + py * 12, 1.32, 'rgba(255,255,255,0.92)', 'rgba(232,224,220,0)', 0.75);
  });

  return (
    <div
      ref={hostRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: (e.clientX - rect.left) / rect.width - 0.5,
          y: (e.clientY - rect.top) / rect.height - 0.5,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
      className="relative w-full h-48 overflow-hidden select-none bg-[#85AECB]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="font-headline text-2xl text-[#1D3550]/85 tracking-wide drop-shadow-[0_1px_8px_rgba(255,255,255,0.85)]">
          云舒日暮
        </span>
      </div>
    </div>
  );
}

function PlaneCutoutStage() {
  return (
    <div className="relative w-full h-48 overflow-hidden select-none bg-gradient-to-br from-[#F4F7FB] via-[#E8EFF9] to-[#DFE9F6] flex items-center justify-center">
      {/* Subtle architectural dot grid */}
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage: 'radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px)',
          backgroundSize: '18px 18px',
        }}
      />

      <svg viewBox="0 0 360 192" className="relative z-10 w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="voyageSky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0C2D6B" />
            <stop offset="48%" stopColor="#1E5FB4" />
            <stop offset="82%" stopColor="#5DA3B8" />
            <stop offset="100%" stopColor="#E6B88A" />
          </linearGradient>
          <linearGradient id="trailGrad" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#0037B0" stopOpacity="0" />
            <stop offset="45%" stopColor="#006A63" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
          </linearGradient>
          <clipPath id="voyageClip">
            <text
              x="180"
              y="116"
              textAnchor="middle"
              fontFamily="Newsreader, Georgia, serif"
              fontSize="74"
              fontWeight="700"
              letterSpacing="4"
            >
              VOYAGE
            </text>
          </clipPath>
        </defs>

        {/* Image-filled knockout headline with soft drifting cloud sheen inside */}
        <g clipPath="url(#voyageClip)">
          <rect x="0" y="0" width="360" height="192" fill="url(#voyageSky)" />
          <g className="anim-sj-cloud-a motion-reduce:animate-none" opacity="0.45">
            <ellipse cx="130" cy="86" rx="70" ry="22" fill="#FFFFFF" />
            <ellipse cx="235" cy="112" rx="64" ry="18" fill="#FDE6C4" />
          </g>
          <circle cx="255" cy="70" r="24" fill="#FFE6B8" opacity="0.65" />
        </g>

        {/* Fine outline pass */}
        <text
          x="180"
          y="116"
          textAnchor="middle"
          fontFamily="Newsreader, Georgia, serif"
          fontSize="74"
          fontWeight="700"
          letterSpacing="4"
          fill="none"
          stroke="rgba(12, 45, 107, 0.2)"
          strokeWidth="1"
        >
          VOYAGE
        </text>

        {/* Sweeping silk flight contrail */}
        <path
          id="planeCurve"
          d="M -12 152 C 92 146, 152 38, 376 58"
          fill="none"
          stroke="url(#trailGrad)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M -12 152 C 92 146, 152 38, 376 58"
          fill="none"
          stroke="rgba(0, 55, 176, 0.24)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* Origami paper airplane gliding along path */}
        <g className="motion-reduce:hidden">
          <g>
            <animateMotion dur="4.2s" repeatCount="indefinite" rotate="auto">
              <mpath href="#planeCurve" />
            </animateMotion>
            <polygon points="15,0 -11,-8 -5,0" fill="#FFFFFF" stroke="#0C2D6B" strokeWidth="0.9" />
            <polygon points="15,0 -5,0 -11,8" fill="#DCE5F5" stroke="#0C2D6B" strokeWidth="0.9" />
            <polygon points="-5,0 -8,3.5 -2,2" fill="#9BB4DE" />
          </g>
        </g>
      </svg>

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-slate-500">
        文字镂空剪裁 · 贝塞尔航迹
      </span>
    </div>
  );
}

function MetaballMercuryStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 180, y: 96, active: false });
  const orbRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let raf = 0;
    const sync = () => {
      if (orbRef.current) {
        const { x, y, active } = pointerRef.current;
        const tx = active ? x : 180;
        const ty = active ? y : 96;
        const curX = parseFloat(orbRef.current.getAttribute('cx') || '180');
        const curY = parseFloat(orbRef.current.getAttribute('cy') || '96');
        orbRef.current.setAttribute('cx', (curX + (tx - curX) * 0.12).toFixed(1));
        orbRef.current.setAttribute('cy', (curY + (ty - curY) * 0.12).toFixed(1));
      }
      raf = window.requestAnimationFrame(sync);
    };
    raf = window.requestAnimationFrame(sync);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      ref={hostRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: ((e.clientX - rect.left) / rect.width) * 360,
          y: ((e.clientY - rect.top) / rect.height) * 192,
          active: true,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative w-full h-48 overflow-hidden select-none bg-[#090F1A]"
    >
      {/* Ambient diffused back glow */}
      <div
        className="absolute inset-0 opacity-65"
        style={{
          background:
            'radial-gradient(circle at 38% 52%, rgba(56,189,248,0.28), transparent 52%), radial-gradient(circle at 68% 48%, rgba(129,140,248,0.26), transparent 55%)',
        }}
      />

      <svg viewBox="0 0 360 192" className="relative z-10 w-full h-full" aria-hidden="true">
        <defs>
          <filter id="premium-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
              result="goo"
            />
          </filter>
          <radialGradient id="orbCyan" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#CCFBF1" />
            <stop offset="45%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#0F766E" />
          </radialGradient>
          <radialGradient id="orbBlue" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#DBEAFE" />
            <stop offset="50%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </radialGradient>
        </defs>

        <g filter="url(#premium-goo)">
          <circle cx="180" cy="96" r="30" fill="url(#orbCyan)" className="anim-sj-blob-a motion-reduce:animate-none" />
          <circle cx="180" cy="96" r="24" fill="url(#orbBlue)" className="anim-sj-blob-b motion-reduce:animate-none" />
          <circle
            cx="148"
            cy="96"
            r="17"
            fill="#93C5FD"
            className="anim-sj-float motion-reduce:animate-none"
          />
          <circle ref={orbRef} cx="180" cy="96" r="20" fill="#5EEAD4" />
        </g>
      </svg>

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-white/65">
        移动光标牵引融球
      </span>
    </div>
  );
}

function SpotlightStage() {
  const [spot, setSpot] = useState({ x: 52, y: 48 });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setSpot({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        });
      }}
      onMouseLeave={() => setSpot({ x: 52, y: 48 })}
      className="relative w-full h-48 overflow-hidden select-none bg-[#070B12] flex items-center justify-center cursor-crosshair"
    >
      {/* Dim base blueprint layer */}
      <div
        className="absolute inset-0 opacity-[0.14]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Revealed luminous architectural artwork under cursor */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center gap-1 transition-opacity duration-200"
        style={{
          background:
            'radial-gradient(circle 120px at ' +
            spot.x +
            '% ' +
            spot.y +
            '%, rgba(132,213,204,0.28), rgba(59,130,246,0.12) 48%, transparent 80%)',
          maskImage: `radial-gradient(circle 105px at ${spot.x}% ${spot.y}%, black 0%, rgba(0,0,0,0.45) 55%, transparent 100%)`,
          WebkitMaskImage: `radial-gradient(circle 105px at ${spot.x}% ${spot.y}%, black 0%, rgba(0,0,0,0.45) 55%, transparent 100%)`,
        }}
      >
        <div
          className="absolute inset-0 opacity-75"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(132,213,204,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(132,213,204,0.5) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <span className="relative z-10 font-headline text-3xl tracking-wider text-white">
          LUMINA
        </span>
        <span className="relative z-10 text-[11px] tracking-[0.28em] text-[#99F6E4]">
          OPTICAL REVEAL
        </span>
      </div>

      {/* Subtle bright rim ring following pointer */}
      <div
        className="pointer-events-none absolute w-48 h-48 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10"
        style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
      />

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-white/55">
        移动探照暗层纹理
      </span>
    </div>
  );
}

function LaserBorderStage() {
  return (
    <div className="relative w-full h-48 overflow-hidden select-none bg-[#0A0F1A] flex items-center justify-center">
      {/* Soft radial studio light */}
      <div
        className="absolute inset-0 opacity-75"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.16), transparent 60%)',
        }}
      />

      <div className="relative group">
        {/* Soft blurred outer beam bloom */}
        <div className="absolute -inset-1 rounded-2xl overflow-hidden opacity-75 blur-md">
          <div
            className="w-[220%] h-[220%] -left-[60%] -top-[60%] absolute anim-sj-laser motion-reduce:animate-none"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, #5EEAD4 70deg, #60A5FA 130deg, transparent 190deg, transparent 360deg)',
            }}
          />
        </div>

        {/* Crisp 1.5px conic rim */}
        <div className="relative p-[1.5px] rounded-2xl overflow-hidden bg-white/10">
          <div
            className="w-[240%] h-[240%] -left-[70%] -top-[70%] absolute anim-sj-laser motion-reduce:animate-none"
            style={{
              background:
                'conic-gradient(from 0deg, transparent 0deg, #99F6E4 65deg, #60A5FA 125deg, #C4B5FD 165deg, transparent 210deg, transparent 360deg)',
            }}
          />
          <div className="relative px-7 py-3.5 rounded-[14.5px] bg-[#0D1320]/95 backdrop-blur-sm text-white text-sm font-medium tracking-wide flex items-center gap-2.5 shadow-inner">
            <span className="material-symbols-outlined text-[16px] text-[#5EEAD4]" aria-hidden="true">
              auto_awesome
            </span>
            <span>立即开启免费构建</span>
          </div>
        </div>
      </div>

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-white/55">
        双层流光描边
      </span>
    </div>
  );
}

function HoloTiltStage() {
  const [state, setState] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        setState({
          rx: -(py - 0.5) * 20,
          ry: (px - 0.5) * 24,
          gx: px * 100,
          gy: py * 100,
          hovered: true,
        });
      }}
      onMouseLeave={() => setState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false })}
      className="relative w-full h-48 overflow-hidden select-none bg-gradient-to-br from-[#EEF2F7] via-[#E6ECF5] to-[#DCE4F0] flex items-center justify-center [perspective:700px]"
    >
      <div
        style={{
          transform: `rotateX(${state.rx}deg) rotateY(${state.ry}deg) ${state.hovered ? 'scale(1.04)' : 'scale(1)'}`,
        }}
        className="relative w-52 h-32 rounded-2xl bg-gradient-to-br from-[#111827] via-[#1B263B] to-[#0F172A] shadow-[0_18px_36px_rgba(15,23,42,0.28)] border border-white/25 transition-transform duration-150 ease-out overflow-hidden p-4 flex flex-col justify-between text-white"
      >
        {/* Dynamic prismatic foil refraction */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: state.hovered ? 0.65 : 0.35,
            background: `radial-gradient(circle 140px at ${state.gx}% ${state.gy}%, rgba(255,255,255,0.45), rgba(94,234,212,0.26) 35%, rgba(167,139,250,0.22) 65%, transparent 90%)`,
            mixBlendMode: 'screen',
          }}
        />
        <div className="relative z-10 flex items-center justify-between text-[10px] tracking-[0.22em] text-white/70">
          <span>COLLECTOR</span>
          <span>2026</span>
        </div>
        <div className="relative z-10 flex items-end justify-between">
          <div>
            <div className="font-headline text-xl leading-none tracking-wide">Aether</div>
            <div className="text-[10px] text-white/60 mt-1">折射全息箔片</div>
          </div>
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#5EEAD4]/80 via-white/80 to-[#A78BFA]/80 shadow-inner" />
        </div>
      </div>

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-slate-500">
        悬停体验 3D 折射
      </span>
    </div>
  );
}

function MagneticButtonStage() {
  const [pos, setPos] = useState({ x: 0, y: 0, active: false });

  return (
    <div
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        setPos({
          x: Math.max(-28, Math.min(28, dx)),
          y: Math.max(-18, Math.min(18, dy)),
          active: true,
        });
      }}
      onMouseLeave={() => setPos({ x: 0, y: 0, active: false })}
      className="relative w-full h-48 overflow-hidden select-none bg-gradient-to-br from-[#F7F9FC] via-[#EFF4F9] to-[#E5ECF5] flex items-center justify-center"
    >
      {/* Subtle concentric compass hairlines */}
      <div className="absolute w-32 h-32 rounded-full border border-slate-900/6" />
      <div className="absolute w-52 h-52 rounded-full border border-slate-900/5" />

      <div
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          transition: pos.active
            ? 'transform 110ms cubic-bezier(0.22, 1, 0.36, 1)'
            : 'transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative px-7 py-3 rounded-full bg-slate-900 text-white text-sm font-medium shadow-[0_14px_28px_rgba(15,23,42,0.22)] cursor-pointer flex items-center gap-2"
      >
        <span
          style={{
            transform: `translate3d(${pos.x * 0.25}px, ${pos.y * 0.25}px, 0)`,
          }}
          className="inline-flex items-center gap-2 transition-transform duration-150"
        >
          <span>靠近感受磁吸</span>
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            arrow_forward
          </span>
        </span>
      </div>

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-slate-500">
        双层视差弹性回弹
      </span>
    </div>
  );
}

interface RibbonParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  w: number;
  h: number;
  color: string;
  alpha: number;
  wobble: number;
}

function ConfettiBurstStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<RibbonParticle[]>([]);

  const launchBurst = (ox: number, oy: number) => {
    const palette = ['#5EEAD4', '#60A5FA', '#FBBF24', '#FB7185', '#C4B5FD', '#FFFFFF'];
    for (let i = 0; i < 42; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      const speed = 2.6 + Math.random() * 4.4;
      particlesRef.current.push({
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.6,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.24,
        w: 5 + Math.random() * 5,
        h: 2.5 + Math.random() * 3,
        color: palette[i % palette.length],
        alpha: 1,
        wobble: Math.random() * Math.PI * 2,
      });
    }
    if (particlesRef.current.length > 140) {
      particlesRef.current = particlesRef.current.slice(-140);
    }
  };

  useStageCanvas(canvasRef, hostRef, (ctx, w, h, t, reduced) => {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#1C2541');
    bg.addColorStop(1, '#2D3B5E');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle celebration ambient dots
    for (let i = 0; i < 16; i++) {
      const ax = (i * 57 + 20) % w;
      const ay = (i * 41 + 16) % h;
      const pulse = 0.22 + Math.sin(t * 2 + i) * 0.14;
      ctx.fillStyle = `rgba(255, 240, 210, ${pulse.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(ax, ay, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (reduced) return;

    const alive: RibbonParticle[] = [];
    for (const p of particlesRef.current) {
      p.x += p.vx + Math.sin(t * 6 + p.wobble) * 0.35;
      p.y += p.vy;
      p.vy += 0.11;
      p.vx *= 0.985;
      p.rot += p.vr;
      p.alpha -= 0.011;
      if (p.alpha <= 0.02 || p.y > h + 20) continue;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.cos(t * 8 + p.wobble));
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
      alive.push(p);
    }
    particlesRef.current = alive;
  });

  return (
    <div
      ref={hostRef}
      onClick={(e) => {
        e.stopPropagation();
        const rect = e.currentTarget.getBoundingClientRect();
        launchBurst(e.clientX - rect.left, e.clientY - rect.top);
      }}
      className="relative w-full h-48 overflow-hidden select-none cursor-pointer bg-[#1C2541] flex items-center justify-center"
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          const rect = hostRef.current?.getBoundingClientRect();
          if (rect) launchBurst(rect.width / 2, rect.height / 2);
        }}
        className="relative z-10 px-5 py-2.5 rounded-full bg-white/95 text-slate-900 text-xs font-semibold shadow-lg hover:scale-105 transition-transform inline-flex items-center gap-1.5"
      >
        <span className="material-symbols-outlined text-[15px] text-amber-500" aria-hidden="true">
          celebration
        </span>
        <span>点此释放彩带</span>
      </button>
      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-white/60">
        重力翻飞物理粒子
      </span>
    </div>
  );
}

function WaveTypeStage() {
  const words = 'Poetic Motion'.split('');
  return (
    <div className="relative w-full h-48 overflow-hidden select-none bg-gradient-to-br from-[#F2F6FC] via-[#E9F1FA] to-[#E3F4F1] flex flex-col items-center justify-center">
      {/* Subtle horizontal staff hairlines */}
      <div className="absolute inset-x-8 top-1/2 -translate-y-7 h-px bg-slate-900/6" />
      <div className="absolute inset-x-8 top-1/2 translate-y-7 h-px bg-slate-900/6" />

      <div className="flex items-center font-headline text-[30px] sm:text-[34px] text-[#0F2A56] tracking-tight">
        {words.map((ch, idx) => (
          <span
            key={idx}
            style={{ animationDelay: `${idx * 0.08}s` }}
            className={`inline-block anim-sj-wave motion-reduce:animate-none ${
              ch === ' ' ? 'w-2.5' : ''
            }`}
          >
            {ch}
          </span>
        ))}
      </div>

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-slate-500">
        错峰正弦波浪字效
      </span>
    </div>
  );
}

function GlitchCinemaStage() {
  const [pulse, setPulse] = useState(false);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        setPulse(true);
        window.setTimeout(() => setPulse(false), 360);
      }}
      className="relative w-full h-48 overflow-hidden select-none bg-[#090C12] flex items-center justify-center cursor-pointer"
    >
      {/* Subtle CRT scanlines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.08) 0px, rgba(255,255,255,0.08) 1px, transparent 1px, transparent 3px)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(94,234,212,0.12), rgba(9,12,18,0.85) 75%)',
        }}
      />

      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className={`absolute font-mono text-2xl sm:text-[26px] font-semibold tracking-[0.2em] text-[#FB7185]/70 translate-x-[2px] -translate-y-[1px] mix-blend-screen transition-transform duration-100 ${
            pulse ? 'translate-x-[5px]' : 'anim-sj-glitch motion-reduce:animate-none'
          }`}
        >
          STUDIO · 24
        </span>
        <span
          aria-hidden="true"
          className={`absolute font-mono text-2xl sm:text-[26px] font-semibold tracking-[0.2em] text-[#22D3EE]/70 -translate-x-[2px] translate-y-[1px] mix-blend-screen transition-transform duration-100 ${
            pulse ? '-translate-x-[5px]' : 'anim-sj-glitch motion-reduce:animate-none'
          }`}
        >
          STUDIO · 24
        </span>
        <span className="relative font-mono text-2xl sm:text-[26px] font-semibold tracking-[0.2em] text-white">
          STUDIO · 24
        </span>
      </div>

      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-white/55">
        点击触发色差脉冲
      </span>
    </div>
  );
}

function ConstellationStage() {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const starsRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; r: number }>>([]);

  useStageCanvas(canvasRef, hostRef, (ctx, w, h, _t, reduced) => {
    if (starsRef.current.length === 0) {
      starsRef.current = Array.from({ length: 30 }, (_, i) => ({
        x: ((i * 67) % 94 + 3) * 0.01,
        y: ((i * 43) % 88 + 6) * 0.01,
        vx: (((i % 7) - 3) * 0.00055) || 0.0004,
        vy: ((((i + 3) % 7) - 3) * 0.0005) || -0.00035,
        r: 1.4 + (i % 3) * 0.7,
      }));
    }

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0B1324');
    bg.addColorStop(1, '#102238');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const stars = starsRef.current;
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      if (!reduced) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0.02 || a.x > 0.98) a.vx *= -1;
        if (a.y < 0.04 || a.y > 0.96) a.vy *= -1;
      }

      const ax = a.x * w;
      const ay = a.y * h;

      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j];
        const bx = b.x * w;
        const by = b.y * h;
        const dist = Math.hypot(ax - bx, ay - by);
        if (dist < 82) {
          ctx.strokeStyle = `rgba(132, 213, 204, ${((1 - dist / 82) * 0.42).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }

      if (pointerRef.current.active) {
        const pd = Math.hypot(ax - pointerRef.current.x, ay - pointerRef.current.y);
        if (pd < 110) {
          ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - pd / 110) * 0.72).toFixed(3)})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(pointerRef.current.x, pointerRef.current.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(ax, ay, a.r, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  return (
    <div
      ref={hostRef}
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current = {
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
          active: true,
        };
      }}
      onMouseLeave={() => {
        pointerRef.current.active = false;
      }}
      className="relative w-full h-48 overflow-hidden select-none bg-[#0B1324]"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />
      <span className="pointer-events-none absolute bottom-3 left-3.5 text-[11px] font-medium text-white/60">
        光标引力星轨连线
      </span>
    </div>
  );
}

export function PremiumEffectStage({ effect }: { effect: SjEffectItem }) {
  switch (effect.id) {
    case 'eff-ripple':
      return <RipplePondStage />;
    case 'eff-clouds':
      return <AlpineCloudStage />;
    case 'eff-plane-cutout':
      return <PlaneCutoutStage />;
    case 'eff-metaball':
      return <MetaballMercuryStage />;
    case 'eff-spotlight':
      return <SpotlightStage />;
    case 'eff-laser-border':
      return <LaserBorderStage />;
    case 'eff-holo-tilt':
      return <HoloTiltStage />;
    case 'eff-magnetic':
      return <MagneticButtonStage />;
    case 'eff-confetti':
      return <ConfettiBurstStage />;
    case 'eff-wave-type':
      return <WaveTypeStage />;
    case 'eff-glitch':
      return <GlitchCinemaStage />;
    case 'eff-constellation':
    default:
      return <ConstellationStage />;
  }
}
