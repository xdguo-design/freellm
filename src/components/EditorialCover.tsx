import React, { useEffect, useState } from 'react';
import { resolveProxiedImageUrl } from '../lib/firebase';
import type { AssignedCover, EditorialArtSpec } from '../utils/mediaRegistry';

interface PaletteTheme {
  bg: string;
  grid: string;
  primary: string;
  secondary: string;
  accent: string;
  ink: string;
}

const EDITORIAL_PALETTES: PaletteTheme[] = [
  { bg: '#0B111A', grid: '#172336', primary: '#60A5FA', secondary: '#2DD4BF', accent: '#F59E0B', ink: '#F1F5F9' },
  { bg: '#091416', grid: '#13282C', primary: '#2DD4BF', secondary: '#38BDF8', accent: '#FBBF24', ink: '#ECFDF5' },
  { bg: '#11101B', grid: '#201E35', primary: '#A78BFA', secondary: '#38BDF8', accent: '#34D399', ink: '#F5F3FF' },
  { bg: '#0F172A', grid: '#1E293B', primary: '#38BDF8', secondary: '#818CF8', accent: '#2DD4BF', ink: '#F8FAFC' },
  { bg: '#14110F', grid: '#29221D', primary: '#F59E0B', secondary: '#60A5FA', accent: '#2DD4BF', ink: '#FEF3C7' },
  { bg: '#0A1513', grid: '#162C27', primary: '#34D399', secondary: '#60A5FA', accent: '#F472B6', ink: '#ECFDF5' },
  { bg: '#0C1220', grid: '#1B253B', primary: '#818CF8', secondary: '#2DD4BF', accent: '#38BDF8', ink: '#EEF2FF' },
  { bg: '#111413', grid: '#212826', primary: '#4ADE80', secondary: '#38BDF8', accent: '#FBBF24', ink: '#F0FDF4' },
];

function renderMotifSvg(spec: EditorialArtSpec, p: PaletteTheme) {
  const s = spec.seed;
  const shiftX = (s % 16) - 8;
  const shiftY = ((s >> 4) % 10) - 5;

  switch (spec.motif) {
    case 'ripple':
      return (
        <g transform={`translate(${shiftX}, ${shiftY})`}>
          {[22, 42, 66, 92, 120].map((r, i) => (
            <circle
              key={r}
              cx={200}
              cy={90}
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? p.primary : p.secondary}
              strokeOpacity={0.78 - i * 0.13}
              strokeWidth={i === 0 ? 2.2 : 1.2}
              strokeDasharray={i === 3 ? '6 4' : undefined}
            />
          ))}
          <circle cx={200} cy={90} r={8} fill={p.primary} />
          <circle cx={200} cy={90} r={14} fill={p.secondary} fillOpacity={0.22} />
          <circle cx={104} cy={124} r={24} fill="none" stroke={p.accent} strokeOpacity={0.45} strokeWidth={1.2} />
          <circle cx={296} cy={56} r={18} fill="none" stroke={p.secondary} strokeOpacity={0.4} strokeWidth={1.1} />
        </g>
      );
    case 'graph':
      return (
        <g transform={`translate(${shiftX * 0.4}, ${shiftY * 0.4})`}>
          <line x1={96} y1={52} x2={200} y2={90} stroke={p.primary} strokeOpacity={0.65} strokeWidth={1.6} />
          <line x1={96} y1={128} x2={200} y2={90} stroke={p.secondary} strokeOpacity={0.65} strokeWidth={1.6} />
          <line x1={304} y1={52} x2={200} y2={90} stroke={p.secondary} strokeOpacity={0.65} strokeWidth={1.6} />
          <line x1={304} y1={128} x2={200} y2={90} stroke={p.accent} strokeOpacity={0.7} strokeWidth={1.6} strokeDasharray="5 3" />
          <line x1={96} y1={52} x2={304} y2={52} stroke={p.primary} strokeOpacity={0.35} strokeWidth={1.2} />
          {[
            { cx: 96, cy: 52, r: 13, c: p.primary },
            { cx: 96, cy: 128, r: 11, c: p.secondary },
            { cx: 200, cy: 90, r: 18, c: p.accent },
            { cx: 304, cy: 52, r: 13, c: p.secondary },
            { cx: 304, cy: 128, r: 11, c: p.primary },
          ].map((n, idx) => (
            <g key={idx}>
              <circle cx={n.cx} cy={n.cy} r={n.r + 6} fill={n.c} fillOpacity={0.14} />
              <circle cx={n.cx} cy={n.cy} r={n.r} fill={p.bg} stroke={n.c} strokeWidth={1.8} />
              <circle cx={n.cx} cy={n.cy} r={4} fill={n.c} />
            </g>
          ))}
        </g>
      );
    case 'strata':
      return (
        <g>
          {[0, 1, 2].map((layer) => {
            const y = 36 + layer * 36;
            const c = layer === 0 ? p.primary : layer === 1 ? p.secondary : p.accent;
            return (
              <g key={layer}>
                <polygon
                  points={`80,${y + 18} 200,${y} 320,${y + 18} 200,${y + 36}`}
                  fill={c}
                  fillOpacity={0.16}
                  stroke={c}
                  strokeWidth={1.5}
                />
              </g>
            );
          })}
          <line x1={200} y1={34} x2={200} y2={146} stroke={p.ink} strokeOpacity={0.35} strokeDasharray="4 4" />
        </g>
      );
    case 'waveform':
      return (
        <g>
          <path
            d={`M 24 112 Q 84 ${42 + shiftY}, 142 92 T 256 ${68 - shiftY} T 376 48`}
            fill="none"
            stroke={p.primary}
            strokeWidth={2.4}
          />
          <path
            d={`M 24 126 Q 94 ${84 - shiftY}, 158 110 T 270 ${64 + shiftY} T 376 96`}
            fill="none"
            stroke={p.secondary}
            strokeWidth={1.6}
            strokeDasharray="5 3"
          />
          {[66, 132, 198, 264, 330].map((x, idx) => {
            const h = 34 + ((s + idx * 17) % 48);
            const c = idx % 2 === 0 ? p.primary : p.secondary;
            return (
              <rect
                key={x}
                x={x - 12}
                y={142 - h}
                width={24}
                height={h}
                rx={3}
                fill={c}
                fillOpacity={0.22}
                stroke={c}
                strokeOpacity={0.75}
              />
            );
          })}
        </g>
      );
    case 'terminal':
      return (
        <g>
          <rect x={44} y={28} width={312} height={124} rx={8} fill="#070B12" stroke={p.primary} strokeOpacity={0.55} />
          <circle cx={62} cy={44} r={3.5} fill="#EF4444" fillOpacity={0.85} />
          <circle cx={74} cy={44} r={3.5} fill="#F59E0B" fillOpacity={0.85} />
          <circle cx={86} cy={44} r={3.5} fill="#10B981" fillOpacity={0.85} />
          <line x1={44} y1={58} x2={356} y2={58} stroke={p.grid} />
          <rect x={60} y={74} width={196 + (s % 48)} height={7} rx={3} fill={p.secondary} fillOpacity={0.85} />
          <rect x={60} y={92} width={154 + (s % 64)} height={7} rx={3} fill={p.primary} fillOpacity={0.65} />
          <rect x={60} y={110} width={118 + (s % 72)} height={7} rx={3} fill={p.ink} fillOpacity={0.35} />
          <rect x={60} y={128} width={94 + (s % 50)} height={7} rx={3} fill={p.accent} fillOpacity={0.8} />
        </g>
      );
    case 'circuit':
      return (
        <g>
          <path d="M 32 56 H 136 L 164 84 H 246 L 274 56 H 368" fill="none" stroke={p.primary} strokeWidth={2} />
          <path d="M 32 124 H 116 L 146 96 H 244 L 274 124 H 368" fill="none" stroke={p.secondary} strokeWidth={1.8} />
          <rect x={166} y={64} width={68} height={52} rx={8} fill={p.bg} stroke={p.primary} strokeWidth={2} />
          <circle cx={200} cy={90} r={12} fill={p.secondary} fillOpacity={0.25} stroke={p.secondary} strokeWidth={1.5} />
          {[68, 128, 286, 338].map((x, idx) => (
            <circle key={x} cx={x} cy={idx % 2 === 0 ? 56 : 124} r={5} fill={p.bg} stroke={p.accent} strokeWidth={2} />
          ))}
        </g>
      );
    case 'compass':
      return (
        <g>
          <circle cx={200} cy={90} r={54} fill="none" stroke={p.primary} strokeOpacity={0.55} strokeWidth={1.5} strokeDasharray="6 4" />
          <circle cx={200} cy={90} r={34} fill={p.secondary} fillOpacity={0.14} stroke={p.secondary} strokeWidth={1.8} />
          <polygon points="200,44 214,90 200,136 186,90" fill={p.primary} fillOpacity={0.25} stroke={p.primary} strokeWidth={1.4} />
          <circle cx={200} cy={90} r={6} fill={p.accent} />
        </g>
      );
    case 'lattice':
      return (
        <g>
          <circle cx={82} cy={90} r={18} fill={p.primary} fillOpacity={0.2} stroke={p.primary} strokeWidth={2} />
          {[42, 90, 138].map((cy, idx) => (
            <g key={cy}>
              <line x1={100} y1={90} x2={186} y2={cy} stroke={p.secondary} strokeWidth={1.6} />
              <rect x={186} y={cy - 11} width={54} height={22} rx={4} fill={p.bg} stroke={idx === 1 ? p.primary : p.secondary} strokeWidth={1.6} />
              <line x1={240} y1={cy} x2={316} y2={90} stroke={p.accent} strokeWidth={1.4} strokeDasharray="4 3" />
            </g>
          ))}
          <circle cx={326} cy={90} r={16} fill={p.accent} fillOpacity={0.22} stroke={p.accent} strokeWidth={2} />
        </g>
      );
    case 'arch':
      return (
        <g>
          <rect x={60} y={40} width={108} height={100} rx={6} fill={p.accent} fillOpacity={0.1} stroke={p.accent} strokeWidth={1.5} strokeDasharray="5 3" />
          <rect x={76} y={62} width={76} height={8} rx={2} fill={p.accent} fillOpacity={0.45} />
          <rect x={76} y={82} width={64} height={8} rx={2} fill={p.accent} fillOpacity={0.32} />
          <rect x={76} y={102} width={72} height={8} rx={2} fill={p.accent} fillOpacity={0.22} />
          <line x1={168} y1={90} x2={228} y2={90} stroke={p.primary} strokeWidth={2.2} />
          <rect x={228} y={50} width={112} height={80} rx={6} fill={p.primary} fillOpacity={0.14} stroke={p.primary} strokeWidth={2} />
          <rect x={246} y={76} width={76} height={10} rx={2} fill={p.secondary} fillOpacity={0.65} />
          <rect x={246} y={96} width={54} height={10} rx={2} fill={p.primary} fillOpacity={0.65} />
        </g>
      );
    case 'orbit':
      return (
        <g>
          <ellipse cx={200} cy={90} rx={124} ry={36} fill="none" stroke={p.primary} strokeWidth={1.6} transform="rotate(-14 200 90)" />
          <ellipse cx={200} cy={90} rx={98} ry={46} fill="none" stroke={p.secondary} strokeWidth={1.4} strokeDasharray="5 4" transform="rotate(18 200 90)" />
          <circle cx={200} cy={90} r={18} fill={p.primary} fillOpacity={0.22} stroke={p.primary} strokeWidth={2} />
          <circle cx={298} cy={66} r={6} fill={p.accent} />
          <circle cx={114} cy={114} r={5} fill={p.secondary} />
        </g>
      );
    case 'matrix':
      return (
        <g>
          {[0, 1, 2, 3, 4].map((i) => {
            const w = 64 + ((s + i * 29) % 136);
            return (
              <g key={i}>
                <rect x={56} y={36 + i * 22} width={w} height={12} rx={3} fill={i % 2 === 0 ? p.primary : p.secondary} fillOpacity={0.62} />
                <rect x={64 + w} y={36 + i * 22} width={Math.max(24, 224 - w)} height={12} rx={3} fill={p.grid} fillOpacity={0.9} />
              </g>
            );
          })}
        </g>
      );
    case 'prism':
    default:
      return (
        <g>
          <polygon points="154,132 200,38 246,132" fill={p.primary} fillOpacity={0.18} stroke={p.primary} strokeWidth={2} />
          <line x1={52} y1={90} x2={174} y2={90} stroke={p.ink} strokeOpacity={0.7} strokeWidth={2.2} />
          <line x1={222} y1={80} x2={346} y2={50} stroke={p.secondary} strokeWidth={2.2} />
          <line x1={226} y1={90} x2={346} y2={90} stroke={p.primary} strokeWidth={2.2} />
          <line x1={230} y1={100} x2={346} y2={130} stroke={p.accent} strokeWidth={2.2} />
        </g>
      );
  }
}

export function EditorialArtCanvas({
  spec,
  alt,
  className = '',
}: {
  spec: EditorialArtSpec;
  alt: string;
  className?: string;
}) {
  const p = EDITORIAL_PALETTES[spec.paletteIndex % EDITORIAL_PALETTES.length];
  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden select-none bg-[#0B111A] ${className}`}
    >
      <svg
        viewBox="0 0 400 180"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full block"
        aria-hidden="true"
      >
        <defs>
          <pattern
            id={`grid-${spec.seed}`}
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke={p.grid} strokeWidth="0.7" />
          </pattern>
          <radialGradient id={`glow-${spec.seed}`} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor={p.primary} stopOpacity="0.22" />
            <stop offset="100%" stopColor={p.bg} stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="180" fill={p.bg} />
        <rect width="400" height="180" fill={`url(#grid-${spec.seed})`} />
        <rect width="400" height="180" fill={`url(#glow-${spec.seed})`} />
        {renderMotifSvg(spec, p)}
        <text
          x="18"
          y="22"
          fill={p.ink}
          fillOpacity="0.55"
          fontSize="9.5"
          fontFamily="Source Code Pro, monospace"
        >
          {spec.codeMark}
        </text>
        <text
          x="382"
          y="166"
          textAnchor="end"
          fill={p.secondary}
          fillOpacity="0.82"
          fontSize="9.5"
          fontFamily="Source Code Pro, monospace"
        >
          {spec.accentLabel}
        </text>
      </svg>
    </div>
  );
}

export function EditorialCover({
  cover,
  alt,
  className = 'w-full h-40 object-cover',
}: {
  cover: AssignedCover;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  const resolvedPhotoSrc =
    cover.kind === 'photo'
      ? cover.src.startsWith('/')
        ? cover.src
        : resolveProxiedImageUrl(cover.src)
      : '';

  useEffect(() => {
    setFailed(false);
  }, [resolvedPhotoSrc]);

  if (cover.kind === 'editorial-art' || !resolvedPhotoSrc || failed) {
    const spec = cover.kind === 'photo' ? cover.fallbackArt : cover;
    return <EditorialArtCanvas spec={spec} alt={alt} className={className} />;
  }

  return (
    <img
      src={resolvedPhotoSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
