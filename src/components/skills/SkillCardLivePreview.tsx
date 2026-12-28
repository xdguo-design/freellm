import React, { useRef, useState } from 'react';
import { useRafVisibility } from '../../hooks/useRafVisibility';
import './skillCardMotion.css';

type HoverKind = 'shine' | 'beam' | 'aurora' | 'ripple';

const BEAM_KINDS = new Set([
  'beam',
  'conic-border',
  'moving-border',
  'orbiting',
  'retro-grid',
  'grid-pulse',
  'radial-dot-fade',
]);

const RIPPLE_KINDS = new Set([
  'water-ripple',
  'button-ripple',
  'liquid-button',
  'magnetic-btn',
  'morph-icon',
  'copy-morph',
  'elastic-accordion',
]);

const AURORA_KINDS = new Set([
  'aurora',
  'lamp',
  'glass',
  'hologram',
  'gradient-text-flow',
  'constellation',
  'meteors',
  'starfield-warp',
  'repulsion-dust',
]);

function pickHoverKind(demoKind: string): HoverKind {
  if (BEAM_KINDS.has(demoKind)) return 'beam';
  if (RIPPLE_KINDS.has(demoKind)) return 'ripple';
  if (AURORA_KINDS.has(demoKind)) return 'aurora';
  return 'shine';
}

export function SkillCardLivePreview({
  demoKind,
  children,
  hintText = '移上去看效果',
}: {
  demoKind: string;
  children: React.ReactNode;
  hintText?: string;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { shouldAnimate } = useRafVisibility(wrapRef, '100px');
  const [hovered, setHovered] = useState(false);

  const hoverKind = pickHoverKind(demoKind);
  const hoverClass = shouldAnimate ? `skp-card-hover-${hoverKind}` : '';

  return (
    <div
      ref={wrapRef}
      className="skp-card-frame"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <div className={`relative w-full h-full ${hoverClass}`}>
        {children}
      </div>
      <span className="skp-card-overlay-pill" aria-hidden="true">
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            hovered ? 'bg-white' : 'bg-sky-400'
          }`}
        />
        <span>{hovered ? '点击可玩' : hintText}</span>
      </span>
    </div>
  );
}

export default SkillCardLivePreview;
