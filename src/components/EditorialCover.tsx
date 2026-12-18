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
  const shiftX = (s % 18) - 9;
  const shiftY = ((s >> 4) % 12) - 6;

  switch (spec.motif) {
    case 'ripple':
      return (
        <g transform={`translate(${shiftX}, ${shiftY})`}>
          {[20, 38, 58, 80, 104].map((r, i) => (
            <circle
              key={r}
              cx={190}
              cy={88}
              r={r}
              fill="none"
              stroke={i % 2 === 0 ? p.primary : p.secondary}
              strokeOpacity={0.8 - i * 0.12}
              strokeWidth={i === 0 ? 2 : 1.2}
              strokeDasharray={i === 3 ? '5 4' : undefined}
            />
          ))}
          <circle cx={190} cy={88} r={6} fill={p.primary} />
          <rect x={262} y={40} width={104} height={42} rx={5} fill={p.bg} stroke={p.secondary} strokeWidth={1.3} />
          <text x={274} y={58} fill={p.secondary} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            HARMONIC 60FPS
          </text>
          <text x={274} y={73} fill={p.ink} fillOpacity="0.72" fontSize="9" fontFamily="Source Code Pro, monospace">
            damping: 0.92
          </text>
          <circle cx={102} cy={122} r={22} fill="none" stroke={p.accent} strokeOpacity={0.5} strokeWidth={1.1} />
          <circle cx={102} cy={122} r={38} fill="none" stroke={p.accent} strokeOpacity={0.25} strokeWidth={1} />
        </g>
      );
    case 'graph':
      return (
        <g transform={`translate(${shiftX * 0.4}, ${shiftY * 0.4})`}>
          <rect x={36} y={36} width={108} height={30} rx={4} fill={p.bg} stroke={p.primary} strokeWidth={1.5} />
          <text x={90} y={55} textAnchor="middle" fill={p.primary} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            HIS / Schema A
          </text>
          <rect x={36} y={108} width={108} height={30} rx={4} fill={p.bg} stroke={p.secondary} strokeWidth={1.5} />
          <text x={90} y={127} textAnchor="middle" fill={p.secondary} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            SKOS Term
          </text>
          <rect x={252} y={36} width={112} height={30} rx={4} fill={p.primary} fillOpacity={0.1} stroke={p.primary} strokeWidth={1.5} />
          <text x={308} y={55} textAnchor="middle" fill={p.ink} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            OWL 2 Class
          </text>
          <rect x={252} y={108} width={112} height={30} rx={4} fill={p.secondary} fillOpacity={0.1} stroke={p.secondary} strokeWidth={1.5} />
          <text x={308} y={127} textAnchor="middle" fill={p.ink} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            SHACL Rule
          </text>
          <line x1={144} y1={51} x2={252} y2={51} stroke={p.primary} strokeWidth={1.6} />
          <line x1={144} y1={123} x2={252} y2={123} stroke={p.secondary} strokeWidth={1.6} />
          <line x1={144} y1={58} x2={252} y2={116} stroke={p.accent} strokeWidth={1.3} strokeDasharray="4 3" />
          <rect x={165} y={40} width={66} height={18} rx={3} fill={p.bg} stroke={p.accent} strokeOpacity={0.6} />
          <text x={198} y={52} textAnchor="middle" fill={p.accent} fontSize="8.5" fontFamily="Source Code Pro, monospace">
            owl:equiv
          </text>
        </g>
      );
    case 'strata':
      return (
        <g>
          {[
            { x: 34, label: 'Dense Vector', color: p.primary },
            { x: 146, label: 'BM25 + RRF', color: p.secondary },
            { x: 258, label: 'Subgraph', color: p.accent },
          ].map((box, idx) => (
            <g key={box.label}>
              <rect
                x={box.x}
                y={40}
                width={98}
                height={34}
                rx={4}
                fill={box.color}
                fillOpacity={0.12}
                stroke={box.color}
                strokeWidth={1.5}
              />
              <text
                x={box.x + 49}
                y={61}
                textAnchor="middle"
                fill={p.ink}
                fontSize="9.5"
                fontFamily="Source Code Pro, monospace"
              >
                {box.label}
              </text>
              <line x1={box.x + 49} y1={74} x2={200} y2={106} stroke={box.color} strokeWidth={1.4} strokeDasharray={idx === 1 ? undefined : '4 3'} />
            </g>
          ))}
          <rect x={108} y={106} width={184} height={36} rx={5} fill={p.bg} stroke={p.primary} strokeWidth={1.8} />
          <text x={200} y={128} textAnchor="middle" fill={p.primary} fontSize="10" fontFamily="Source Code Pro, monospace">
            SHACL Verified Context
          </text>
        </g>
      );
    case 'waveform':
      return (
        <g>
          <path
            d={`M 28 112 Q 82 ${46 + shiftY}, 136 92 T 242 ${74 - shiftY} T 370 54`}
            fill="none"
            stroke={p.primary}
            strokeWidth={2.2}
          />
          <path
            d={`M 28 124 Q 90 ${86 - shiftY}, 152 108 T 264 ${68 + shiftY} T 370 98`}
            fill="none"
            stroke={p.secondary}
            strokeWidth={1.5}
            strokeDasharray="5 3"
          />
          {[
            { x: 66, label: 'CODE' },
            { x: 132, label: 'CTX' },
            { x: 198, label: 'TOOL' },
            { x: 264, label: 'TTFT' },
            { x: 330, label: 'QUOTA' },
          ].map((col, idx) => {
            const h = 34 + ((s + idx * 17) % 44);
            return (
              <g key={col.x}>
                <rect
                  x={col.x - 10}
                  y={136 - h}
                  width={20}
                  height={h}
                  rx={2}
                  fill={idx % 2 === 0 ? p.primary : p.secondary}
                  fillOpacity={0.18}
                  stroke={idx % 2 === 0 ? p.primary : p.secondary}
                  strokeOpacity={0.65}
                />
                <text x={col.x} y={149} textAnchor="middle" fill={p.ink} fillOpacity="0.6" fontSize="8" fontFamily="Source Code Pro, monospace">
                  {col.label}
                </text>
              </g>
            );
          })}
        </g>
      );
    case 'terminal':
      return (
        <g>
          <rect x={40} y={28} width={320} height={122} rx={7} fill="#12171E" stroke={p.primary} strokeOpacity={0.6} />
          <circle cx={58} cy={43} r={3.5} fill="#EF4444" fillOpacity={0.8} />
          <circle cx={70} cy={43} r={3.5} fill="#F59E0B" fillOpacity={0.8} />
          <circle cx={82} cy={43} r={3.5} fill="#10B981" fillOpacity={0.8} />
          <text x={344} y={46} textAnchor="end" fill="#64748B" fontSize="9" fontFamily="Source Code Pro, monospace">
            CLI PIPELINE
          </text>
          <line x1={40} y1={55} x2={360} y2={55} stroke="#28313D" />
          <text x={56} y={77} fill="#80D5CB" fontSize="10" fontFamily="Source Code Pro, monospace">
            $ gemini-api generate --dry-run
          </text>
          <rect x={56} y={89} width={174 + (s % 50)} height={6} rx={2} fill="#B7C4FF" fillOpacity={0.7} />
          <rect x={56} y={105} width={136 + (s % 60)} height={6} rx={2} fill="#94A3B8" fillOpacity={0.5} />
          <rect x={56} y={121} width={112 + (s % 70)} height={7} rx={2} fill="#80D5CB" fillOpacity={0.85} />
        </g>
      );
    case 'circuit':
      return (
        <g>
          <path d="M 36 58 H 134 L 160 84 H 250 L 278 58 H 364" fill="none" stroke={p.primary} strokeWidth={1.8} />
          <path d="M 36 124 H 112 L 142 98 H 244 L 274 124 H 364" fill="none" stroke={p.secondary} strokeWidth={1.6} />
          <rect x={162} y={64} width={80} height={50} rx={5} fill={p.bg} stroke={p.primary} strokeWidth={1.8} />
          <text x={202} y={86} textAnchor="middle" fill={p.primary} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            CN2 / WG
          </text>
          <text x={202} y={102} textAnchor="middle" fill={p.secondary} fontSize="9" fontFamily="Source Code Pro, monospace">
            RTT 38ms
          </text>
          {[68, 128, 286, 338].map((x, idx) => (
            <circle key={x} cx={x} cy={idx % 2 === 0 ? 58 : 124} r={5} fill={p.bg} stroke={p.accent} strokeWidth={2} />
          ))}
        </g>
      );
    case 'compass':
      return (
        <g>
          {[
            { x: 32, title: 'LLM Intent', color: p.primary },
            { x: 152, title: 'SHACL Gate', color: p.accent },
            { x: 272, title: 'Safe Exec', color: p.secondary },
          ].map((node, idx) => (
            <g key={node.title}>
              <rect
                x={node.x}
                y={64}
                width={96}
                height={48}
                rx={5}
                fill={node.color}
                fillOpacity={0.11}
                stroke={node.color}
                strokeWidth={1.6}
              />
              <text x={node.x + 48} y={92} textAnchor="middle" fill={p.ink} fontSize="10" fontFamily="Source Code Pro, monospace">
                {node.title}
              </text>
              {idx < 2 && (
                <line x1={node.x + 96} y1={88} x2={node.x + 120} y2={88} stroke={p.ink} strokeOpacity={0.5} strokeWidth={1.8} />
              )}
            </g>
          ))}
          <text x={200} y={42} textAnchor="middle" fill={p.accent} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            DETERMINISTIC GUARDRAIL LOOP
          </text>
        </g>
      );
    case 'lattice':
      return (
        <g>
          <rect x={44} y={66} width={84} height={46} rx={5} fill={p.primary} fillOpacity={0.14} stroke={p.primary} strokeWidth={1.7} />
          <text x={86} y={93} textAnchor="middle" fill={p.primary} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            PLANNER
          </text>
          {[36, 78, 120].map((cy, idx) => (
            <g key={cy}>
              <line x1={128} y1={89} x2={182} y2={cy + 14} stroke={p.secondary} strokeWidth={1.4} />
              <rect x={182} y={cy} width={96} height={28} rx={4} fill={p.bg} stroke={p.secondary} strokeWidth={1.4} />
              <text x={230} y={cy + 18} textAnchor="middle" fill={p.ink} fontSize="9" fontFamily="Source Code Pro, monospace">
                Worker 0{idx + 1}
              </text>
              <line x1={278} y1={cy + 14} x2={314} y2={89} stroke={p.accent} strokeWidth={1.3} strokeDasharray="3 3" />
            </g>
          ))}
          <rect x={314} y={66} width={54} height={46} rx={5} fill={p.accent} fillOpacity={0.12} stroke={p.accent} strokeWidth={1.6} />
          <text x={341} y={93} textAnchor="middle" fill={p.accent} fontSize="9" fontFamily="Source Code Pro, monospace">
            MERGE
          </text>
        </g>
      );
    case 'arch':
      return (
        <g>
          <rect x={54} y={38} width={118} height={102} rx={5} fill={p.accent} fillOpacity={0.08} stroke={p.accent} strokeWidth={1.4} strokeDasharray="4 3" />
          <text x={113} y={62} textAnchor="middle" fill={p.accent} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            RAW 128K
          </text>
          <rect x={70} y={76} width={86} height={7} rx={2} fill={p.accent} fillOpacity={0.28} />
          <rect x={70} y={91} width={76} height={7} rx={2} fill={p.accent} fillOpacity={0.22} />
          <rect x={70} y={106} width={82} height={7} rx={2} fill={p.accent} fillOpacity={0.18} />
          <line x1={172} y1={89} x2={224} y2={89} stroke={p.primary} strokeWidth={2} />
          <rect x={224} y={50} width={122} height={78} rx={5} fill={p.bg} stroke={p.primary} strokeWidth={1.8} />
          <text x={285} y={76} textAnchor="middle" fill={p.primary} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            DISTILLED 1.8K
          </text>
          <rect x={240} y={90} width={90} height={8} rx={2} fill={p.secondary} fillOpacity={0.4} />
          <rect x={240} y={104} width={68} height={8} rx={2} fill={p.primary} fillOpacity={0.35} />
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
          {[0, 1, 2, 3, 4].map((i) => {
            const w = 48 + ((s + i * 29) % 130);
            return (
              <g key={i}>
                <rect x={54} y={36 + i * 22} width={w} height={12} rx={2} fill={i % 2 === 0 ? p.primary : p.secondary} fillOpacity={0.28 + (i % 3) * 0.12} />
                <rect x={62 + w} y={36 + i * 22} width={Math.max(24, 232 - w)} height={12} rx={2} fill={p.grid} fillOpacity={0.75} />
              </g>
            );
          })}
        </g>
      );
    case 'prism':
    default:
      return (
        <g>
          <rect x={44} y={40} width={96} height={36} rx={4} fill={p.bg} stroke={p.ink} strokeWidth={1.5} />
          <text x={92} y={62} textAnchor="middle" fill={p.ink} fontSize="9.5" fontFamily="Source Code Pro, monospace">
            THINK DEPTH
          </text>
          <line x1={140} y1={58} x2={228} y2={46} stroke={p.primary} strokeWidth={1.8} />
          <line x1={140} y1={58} x2={228} y2={88} stroke={p.secondary} strokeWidth={1.8} />
          <line x1={140} y1={58} x2={228} y2={130} stroke={p.accent} strokeWidth={1.8} />
          {[
            { y: 32, label: 'Carbon / Neon', color: p.primary },
            { y: 74, label: 'Hydrogen', color: p.secondary },
            { y: 116, label: '3.8 Flash 1M', color: p.accent },
          ].map((tier) => (
            <g key={tier.label}>
              <rect x={228} y={tier.y} width={128} height={28} rx={4} fill={tier.color} fillOpacity={0.12} stroke={tier.color} strokeWidth={1.4} />
              <text x={292} y={tier.y + 18} textAnchor="middle" fill={p.ink} fontSize="9.5" fontFamily="Source Code Pro, monospace">
                {tier.label}
              </text>
            </g>
          ))}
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
      className={`relative overflow-hidden select-none bg-light-surface-container-low ${className}`}
    >
      <svg
        viewBox="0 0 400 180"
        preserveAspectRatio="xMidYMid meet"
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
        <rect width="400" height="180" fill={p.bg} />
        <rect width="400" height="180" fill={`url(#grid-${spec.seed})`} />
        {renderMotifSvg(spec, p)}
        <text
          x="18"
          y="22"
          fill={p.ink}
          fillOpacity="0.6"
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
          fillOpacity="0.78"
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
