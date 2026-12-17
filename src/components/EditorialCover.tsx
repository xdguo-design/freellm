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
  { bg: '#F4F6FA', grid: '#DCE3F0', primary: '#0037B0', secondary: '#006A63', accent: '#A73400', ink: '#191C1E' },
  { bg: '#F3F7F6', grid: '#D5E4E1', primary: '#006A63', secondary: '#1D4ED8', accent: '#7F2500', ink: '#172321' },
  { bg: '#F7F5F0', grid: '#E3DDD2', primary: '#1E3A8A', secondary: '#78350F', accent: '#006A63', ink: '#1C1917' },
  { bg: '#F1F4F8', grid: '#D6DFEA', primary: '#0F172A', secondary: '#0037B0', accent: '#0D9488', ink: '#0F172A' },
  { bg: '#F6F3F0', grid: '#E4DCD4', primary: '#7F2500', secondary: '#0037B0', accent: '#006A63', ink: '#1F1B18' },
  { bg: '#EFF5F4', grid: '#CFE0DD', primary: '#00504B', secondary: '#1E3A8A', accent: '#B45309', ink: '#13201E' },
  { bg: '#F5F6FA', grid: '#DDE0EF', primary: '#1D4ED8', secondary: '#434655', accent: '#006A63', ink: '#191C1E' },
  { bg: '#F4F5F3', grid: '#DCE0D9', primary: '#14532D', secondary: '#0037B0', accent: '#9A3412', ink: '#1A1F1B' },
];

function renderMotifSvg(spec: EditorialArtSpec, p: PaletteTheme) {
  const s = spec.seed;
  const shiftX = (s % 24) - 12;
  const shiftY = ((s >> 4) % 16) - 8;

  switch (spec.motif) {
    case 'ripple':
      return (
        <g transform={`translate(${shiftX}, ${shiftY})`}>
          {[22, 42, 64, 88, 114, 142].map((r, i) => (
            <circle
              key={r}
              cx={200}
              cy={90}
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? p.primary : p.secondary}
              strokeOpacity={0.75 - i * 0.1}
              strokeWidth={i === 0 ? 2 : 1.2}
              strokeDasharray={i === 3 ? '5 4' : undefined}
            />
          ))}
          <circle cx={200} cy={90} r={7} fill={p.primary} />
          <circle cx={115} cy={122} r={26} fill="none" stroke={p.accent} strokeOpacity={0.45} strokeWidth={1.1} />
          <circle cx={115} cy={122} r={44} fill="none" stroke={p.accent} strokeOpacity={0.22} strokeWidth={1} />
        </g>
      );
    case 'graph':
      return (
        <g transform={`translate(${shiftX * 0.6}, ${shiftY * 0.6})`}>
          <line x1={76} y1={56} x2={176} y2={48} stroke={p.primary} strokeWidth={1.4} strokeOpacity={0.5} />
          <line x1={76} y1={56} x2={132} y2={122} stroke={p.secondary} strokeWidth={1.4} strokeOpacity={0.5} />
          <line x1={176} y1={48} x2={268} y2={74} stroke={p.accent} strokeWidth={1.5} strokeDasharray="4 3" />
          <line x1={132} y1={122} x2={268} y2={74} stroke={p.primary} strokeWidth={1.4} strokeOpacity={0.55} />
          <line x1={268} y1={74} x2={330} y2={124} stroke={p.secondary} strokeWidth={1.4} strokeOpacity={0.6} />
          <line x1={176} y1={48} x2={220} y2={130} stroke={p.primary} strokeWidth={1.1} strokeOpacity={0.4} />
          {[
            { cx: 76, cy: 56, r: 10, c: p.primary },
            { cx: 176, cy: 48, r: 13, c: p.secondary },
            { cx: 132, cy: 122, r: 9, c: p.primary },
            { cx: 268, cy: 74, r: 14, c: p.accent },
            { cx: 220, cy: 130, r: 8, c: p.secondary },
            { cx: 330, cy: 124, r: 10, c: p.primary },
          ].map((n, i) => (
            <g key={i}>
              <circle cx={n.cx} cy={n.cy} r={n.r + 6} fill={n.c} fillOpacity={0.1} />
              <circle cx={n.cx} cy={n.cy} r={n.r} fill={p.bg} stroke={n.c} strokeWidth={2} />
              <circle cx={n.cx} cy={n.cy} r={3.5} fill={n.c} />
            </g>
          ))}
        </g>
      );
    case 'strata':
      return (
        <g transform={`translate(${shiftX * 0.5}, 0)`}>
          {[0, 1, 2, 3].map((layer) => (
            <g key={layer} transform={`translate(0, ${layer * 24})`}>
              <polygon
                points="85,54 200,26 315,54 200,82"
                fill={layer === 0 ? p.primary : layer === 2 ? p.secondary : p.bg}
                fillOpacity={layer === 0 ? 0.14 : layer === 2 ? 0.14 : 0.85}
                stroke={layer % 2 === 0 ? p.primary : p.secondary}
                strokeWidth={1.4}
              />
            </g>
          ))}
          <line x1={200} y1={24} x2={200} y2={156} stroke={p.accent} strokeWidth={1.5} strokeDasharray="3 3" />
        </g>
      );
    case 'waveform':
      return (
        <g>
          <path
            d={`M 24 108 Q 76 ${44 + shiftY}, 128 96 T 232 ${84 - shiftY} T 336 96 T 386 72`}
            fill="none"
            stroke={p.primary}
            strokeWidth={2.2}
          />
          <path
            d={`M 24 122 Q 86 ${78 - shiftY}, 148 112 T 256 ${64 + shiftY} T 376 112`}
            fill="none"
            stroke={p.secondary}
            strokeWidth={1.6}
            strokeDasharray="5 3"
          />
          {[76, 136, 196, 256, 316].map((x, idx) => {
            const h = 28 + ((s + idx * 17) % 52);
            return (
              <rect
                key={x}
                x={x - 7}
                y={144 - h}
                width={14}
                height={h}
                rx={2}
                fill={idx % 2 === 0 ? p.primary : p.secondary}
                fillOpacity={0.18}
                stroke={idx % 2 === 0 ? p.primary : p.secondary}
                strokeOpacity={0.55}
              />
            );
          })}
        </g>
      );
    case 'terminal':
      return (
        <g>
          <rect x={44} y={28} width={312} height={124} rx={8} fill="#14181C" stroke={p.primary} strokeOpacity={0.5} />
          <circle cx={62} cy={44} r={3.5} fill="#EF4444" fillOpacity={0.75} />
          <circle cx={74} cy={44} r={3.5} fill="#F59E0B" fillOpacity={0.75} />
          <circle cx={86} cy={44} r={3.5} fill="#10B981" fillOpacity={0.75} />
          <line x1={44} y1={56} x2={356} y2={56} stroke="#2C323B" />
          <rect x={62} y={70} width={118 + (s % 60)} height={7} rx={2} fill="#80D5CB" fillOpacity={0.85} />
          <rect x={62} y={88} width={186 + (s % 45)} height={6} rx={2} fill="#B7C4FF" fillOpacity={0.65} />
          <rect x={62} y={104} width={142 + (s % 70)} height={6} rx={2} fill="#94A3B8" fillOpacity={0.5} />
          <rect x={62} y={122} width={96 + (s % 80)} height={7} rx={2} fill="#FFB59C" fillOpacity={0.75} />
        </g>
      );
    case 'circuit':
      return (
        <g>
          <path d="M 32 56 H 128 L 154 82 H 256 L 284 54 H 368" fill="none" stroke={p.primary} strokeWidth={1.8} />
          <path d="M 32 126 H 104 L 136 98 H 244 L 276 128 H 368" fill="none" stroke={p.secondary} strokeWidth={1.6} />
          <rect x={166} y={64} width={68} height={52} rx={6} fill={p.bg} stroke={p.primary} strokeWidth={2} />
          <rect x={182} y={78} width={36} height={24} rx={3} fill={p.primary} fillOpacity={0.16} stroke={p.secondary} />
          {[76, 128, 284, 332].map((x, idx) => (
            <circle key={x} cx={x} cy={idx % 2 === 0 ? 56 : 126} r={5} fill={p.bg} stroke={p.accent} strokeWidth={2} />
          ))}
        </g>
      );
    case 'compass':
      return (
        <g transform={`translate(${shiftX * 0.5}, ${shiftY * 0.4})`}>
          <circle cx={200} cy={90} r={58} fill="none" stroke={p.primary} strokeWidth={1.5} />
          <circle cx={200} cy={90} r={40} fill="none" stroke={p.secondary} strokeWidth={1.2} strokeDasharray="4 4" />
          <polygon points="200,34 214,90 200,146 186,90" fill={p.primary} fillOpacity={0.14} stroke={p.primary} strokeWidth={1.4} />
          <polygon points="144,90 200,78 256,90 200,102" fill={p.secondary} fillOpacity={0.14} stroke={p.secondary} strokeWidth={1.2} />
          <circle cx={200} cy={90} r={6} fill={p.accent} />
        </g>
      );
    case 'lattice':
      return (
        <g>
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const cx = 78 + col * 60 + (row % 2) * 14;
              const cy = 36 + row * 34;
              const active = (row + col + s) % 3 === 0;
              return (
                <g key={`${row}-${col}`}>
                  {col < 4 && (
                    <line x1={cx} y1={cy} x2={cx + 60} y2={cy} stroke={p.primary} strokeOpacity={0.25} />
                  )}
                  <rect
                    x={cx - 7}
                    y={cy - 7}
                    width={14}
                    height={14}
                    rx={active ? 7 : 2}
                    fill={active ? p.secondary : p.bg}
                    fillOpacity={active ? 0.85 : 1}
                    stroke={active ? p.secondary : p.primary}
                    strokeWidth={1.4}
                  />
                </g>
              );
            })
          )}
        </g>
      );
    case 'arch':
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M ${84 + i * 28} 152 V 92 A ${116 - i * 28} ${66 - i * 14} 0 0 1 ${316 - i * 28} 92 V 152`}
              fill="none"
              stroke={i === 0 ? p.primary : i === 1 ? p.secondary : p.accent}
              strokeWidth={1.8 - i * 0.2}
            />
          ))}
          <line x1={52} y1={152} x2={348} y2={152} stroke={p.ink} strokeOpacity={0.35} strokeWidth={1.5} />
        </g>
      );
    case 'orbit':
      return (
        <g>
          <ellipse cx={200} cy={90} rx={118} ry={34} fill="none" stroke={p.primary} strokeWidth={1.4} transform="rotate(-14 200 90)" />
          <ellipse cx={200} cy={90} rx={96} ry={44} fill="none" stroke={p.secondary} strokeWidth={1.3} strokeDasharray="5 4" transform="rotate(18 200 90)" />
          <circle cx={200} cy={90} r={16} fill={p.primary} fillOpacity={0.14} stroke={p.primary} strokeWidth={2} />
          <circle cx={294} cy={68} r={6} fill={p.accent} />
          <circle cx={118} cy={112} r={5} fill={p.secondary} />
        </g>
      );
    case 'matrix':
      return (
        <g>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const w = 36 + ((s + i * 29) % 120);
            return (
              <g key={i}>
                <rect x={54} y={32 + i * 20} width={w} height={11} rx={2} fill={i % 2 === 0 ? p.primary : p.secondary} fillOpacity={0.22 + (i % 3) * 0.14} />
                <rect x={64 + w} y={32 + i * 20} width={Math.max(24, 240 - w)} height={11} rx={2} fill={p.grid} fillOpacity={0.65} />
              </g>
            );
          })}
        </g>
      );
    case 'prism':
    default:
      return (
        <g transform={`translate(${shiftX * 0.5}, ${shiftY * 0.4})`}>
          <polygon points="150,144 200,34 250,144" fill={p.bg} stroke={p.primary} strokeWidth={2} />
          <polygon points="200,34 250,144 222,144" fill={p.primary} fillOpacity={0.12} />
          <line x1={38} y1={104} x2={172} y2={92} stroke={p.ink} strokeWidth={2} strokeOpacity={0.6} />
          <line x1={224} y1={84} x2={364} y2={58} stroke={p.primary} strokeWidth={2.2} />
          <line x1={228} y1={94} x2={364} y2={92} stroke={p.secondary} strokeWidth={2.2} />
          <line x1={232} y1={104} x2={364} y2={126} stroke={p.accent} strokeWidth={2.2} />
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
      className={`relative overflow-hidden select-none ${className}`}
      style={{ backgroundColor: p.bg }}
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
        </defs>
        <rect width="400" height="180" fill={`url(#grid-${spec.seed})`} />
        {renderMotifSvg(spec, p)}
        <text
          x="18"
          y="22"
          fill={p.ink}
          fillOpacity="0.55"
          fontSize="10"
          fontFamily="Source Code Pro, monospace"
        >
          {spec.codeMark}
        </text>
        <text
          x="382"
          y="166"
          textAnchor="end"
          fill={p.primary}
          fillOpacity="0.72"
          fontSize="10"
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
