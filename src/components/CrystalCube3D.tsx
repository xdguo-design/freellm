import React from 'react';

export type CrystalThemeId = 'ice' | 'amber' | 'aurora' | 'obsidian';

export interface CrystalThemeSpec {
  id: CrystalThemeId;
  label: string;
  swatch: string;
  shellBg: string;
  shellBorder: string;
  shellEdge: string;
  bevelTint: string;
  coreBg: string;
  coreBorder: string;
  coreGlow: string;
  shadowColor: string;
  prismShift?: boolean;
}

export const CRYSTAL_THEMES: Record<CrystalThemeId, CrystalThemeSpec> = {
  ice: {
    id: 'ice',
    label: '冰蓝暖芯',
    swatch: '#9EC5DE',
    shellBg:
      'linear-gradient(135deg, rgba(255,255,255,0.68) 0%, rgba(196,220,238,0.40) 38%, rgba(132,169,198,0.34) 70%, rgba(235,244,252,0.58) 100%)',
    shellBorder: 'rgba(104, 138, 166, 0.56)',
    shellEdge: 'rgba(255, 255, 255, 0.92)',
    bevelTint: 'rgba(116, 152, 180, 0.34)',
    coreBg:
      'linear-gradient(140deg, rgba(255,248,236,0.92) 0%, rgba(254,215,170,0.78) 52%, rgba(251,191,146,0.72) 100%)',
    coreBorder: 'rgba(255, 240, 219, 0.95)',
    coreGlow: 'radial-gradient(circle, rgba(255,226,188,0.95) 0%, rgba(253,186,116,0.45) 45%, transparent 74%)',
    shadowColor: 'rgba(71, 95, 118, 0.42)',
  },
  amber: {
    id: 'amber',
    label: '琥珀琉璃',
    swatch: '#E5B07E',
    shellBg:
      'linear-gradient(135deg, rgba(255,250,240,0.72) 0%, rgba(244,205,164,0.42) 40%, rgba(194,132,82,0.32) 72%, rgba(255,245,230,0.56) 100%)',
    shellBorder: 'rgba(166, 108, 62, 0.52)',
    shellEdge: 'rgba(255, 251, 242, 0.92)',
    bevelTint: 'rgba(166, 108, 62, 0.30)',
    coreBg:
      'linear-gradient(140deg, rgba(255,252,240,0.95) 0%, rgba(251,191,36,0.82) 55%, rgba(234,88,12,0.70) 100%)',
    coreBorder: 'rgba(255, 237, 213, 0.95)',
    coreGlow: 'radial-gradient(circle, rgba(253,224,71,0.92) 0%, rgba(249,115,22,0.42) 46%, transparent 74%)',
    shadowColor: 'rgba(120, 74, 38, 0.36)',
  },
  aurora: {
    id: 'aurora',
    label: '极光幻彩',
    swatch: '#7DD3C8',
    shellBg:
      'linear-gradient(135deg, rgba(240,253,250,0.70) 0%, rgba(153,246,228,0.38) 38%, rgba(165,180,252,0.36) 72%, rgba(245,243,255,0.62) 100%)',
    shellBorder: 'rgba(79, 134, 158, 0.52)',
    shellEdge: 'rgba(255, 255, 255, 0.92)',
    bevelTint: 'rgba(99, 148, 178, 0.30)',
    coreBg:
      'linear-gradient(140deg, rgba(236,254,255,0.92) 0%, rgba(94,234,212,0.80) 48%, rgba(129,140,248,0.78) 100%)',
    coreBorder: 'rgba(224, 242, 254, 0.95)',
    coreGlow: 'radial-gradient(circle, rgba(167,243,208,0.95) 0%, rgba(129,140,248,0.48) 46%, transparent 74%)',
    shadowColor: 'rgba(55, 86, 118, 0.38)',
    prismShift: true,
  },
  obsidian: {
    id: 'obsidian',
    label: '曜石银辉',
    swatch: '#64748B',
    shellBg:
      'linear-gradient(135deg, rgba(241,245,249,0.62) 0%, rgba(100,116,139,0.36) 42%, rgba(30,41,59,0.42) 74%, rgba(203,213,225,0.52) 100%)',
    shellBorder: 'rgba(51, 65, 85, 0.62)',
    shellEdge: 'rgba(241, 245, 249, 0.85)',
    bevelTint: 'rgba(51, 65, 85, 0.38)',
    coreBg:
      'linear-gradient(140deg, rgba(248,250,252,0.94) 0%, rgba(148,163,184,0.80) 50%, rgba(56,189,248,0.72) 100%)',
    coreBorder: 'rgba(226, 232, 240, 0.92)',
    coreGlow: 'radial-gradient(circle, rgba(224,242,254,0.92) 0%, rgba(56,189,248,0.42) 48%, transparent 74%)',
    shadowColor: 'rgba(15, 23, 42, 0.45)',
  },
};

const FACE_TRANSFORMS = [
  { key: 'front', rot: 'rotateY(0deg)' },
  { key: 'back', rot: 'rotateY(180deg)' },
  { key: 'right', rot: 'rotateY(90deg)' },
  { key: 'left', rot: 'rotateY(-90deg)' },
  { key: 'top', rot: 'rotateX(90deg)' },
  { key: 'bottom', rot: 'rotateX(-90deg)' },
] as const;

/**
 * Pure CSS 3D segmented translucent glass crystal cube with counter-rotating glowing core.
 * Zero WebGL overhead — safe to render inside dense gallery card grids and interactive modals.
 */
export function CrystalCube3D({
  size = 56,
  theme = 'ice',
  exploded = false,
  autoSpin = true,
  manualRotX,
  manualRotY,
  className = '',
  showShadow = true,
  prismPulse = true,
}: {
  size?: number;
  theme?: CrystalThemeId;
  exploded?: boolean;
  autoSpin?: boolean;
  manualRotX?: number;
  manualRotY?: number;
  className?: string;
  showShadow?: boolean;
  prismPulse?: boolean;
}) {
  const spec = CRYSTAL_THEMES[theme];
  const half = size / 2;
  const explodeOffset = exploded ? size * 0.24 : 0;
  const faceZ = half + explodeOffset;

  const coreSize = size * 0.46;
  const coreHalf = coreSize / 2;
  const radius = Math.max(3, Math.round(size * 0.105));
  const coreRadius = Math.max(2, Math.round(coreSize * 0.12));

  const isManual = typeof manualRotX === 'number' && typeof manualRotY === 'number';

  return (
    <div
      className={`relative select-none flex items-center justify-center ${
        prismPulse && spec.prismShift ? 'anim-crystal-prism motion-reduce:animate-none' : ''
      } ${className}`}
      style={{
        width: size * 1.9,
        height: size * 1.9,
        perspective: `${size * 5.2}px`,
      }}
    >
      {/* Dynamic soft floor cast shadow */}
      {showShadow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 rounded-full anim-crystal-shadow motion-reduce:animate-none"
          style={{
            bottom: `${size * 0.14}px`,
            width: `${size * (exploded ? 1.38 : 1.18)}px`,
            height: `${size * 0.26}px`,
            background: `radial-gradient(ellipse at center, ${spec.shadowColor} 0%, transparent 72%)`,
            filter: `blur(${Math.max(4, size * 0.08)}px)`,
            transition: 'width 450ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />
      )}

      {/* Floating wrapper */}
      <div
        className={`relative flex items-center justify-center ${
          autoSpin && !isManual ? 'anim-crystal-float motion-reduce:animate-none' : ''
        }`}
        style={{
          width: size,
          height: size,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Outer rotating segmented crystal cube */}
        <div
          className={`relative ${
            autoSpin && !isManual ? 'anim-crystal-spin motion-reduce:animate-none' : ''
          }`}
          style={{
            width: size,
            height: size,
            transformStyle: 'preserve-3d',
            transform: isManual
              ? `rotateX(${manualRotX}deg) rotateY(${manualRotY}deg)`
              : autoSpin
              ? undefined
              : 'rotateX(-24deg) rotateY(38deg)',
            transition: isManual ? 'transform 60ms linear' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Ambient inner optical core halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-22%] rounded-full anim-crystal-glow motion-reduce:animate-none"
            style={{
              background: spec.coreGlow,
              filter: `blur(${Math.max(4, size * 0.14)}px)`,
              transform: 'translateZ(0px)',
            }}
          />

          {/* Counter-rotating warm glowing inner core cube */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 anim-crystal-core-spin motion-reduce:animate-none"
            style={{
              width: coreSize,
              height: coreSize,
              marginLeft: -coreHalf,
              marginTop: -coreHalf,
              transformStyle: 'preserve-3d',
            }}
          >
            {FACE_TRANSFORMS.map((f) => (
              <div
                key={`core-${f.key}`}
                className="absolute inset-0"
                style={{
                  borderRadius: coreRadius,
                  background: spec.coreBg,
                  border: `1px solid ${spec.coreBorder}`,
                  boxShadow: `inset 0 0 ${Math.max(4, coreSize * 0.25)}px rgba(255,255,255,0.85)`,
                  transform: `${f.rot} translateZ(${coreHalf}px)`,
                }}
              />
            ))}
          </div>

          {/* 6 outer frosted glass crystal faces with chamfered 2x2 etched bevel lines */}
          {FACE_TRANSFORMS.map((f) => (
            <div
              key={f.key}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{
                borderRadius: radius,
                background: spec.shellBg,
                border: `1.2px solid ${spec.shellBorder}`,
                boxShadow: `inset 0 0 ${Math.max(6, size * 0.22)}px rgba(255,255,255,0.68), inset 1.5px 1.5px 0 ${spec.shellEdge}, inset -1px -1px 0 ${spec.bevelTint}`,
                transform: `${f.rot} translateZ(${faceZ}px)`,
                transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Diagonal glass specular sheen */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(128deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.12) 28%, transparent 46%, rgba(255,255,255,0.22) 72%, rgba(255,255,255,0.5) 100%)',
                }}
              />
              {/* 2x2 segmented architectural glass seam lines matching original showroom cube */}
              <div
                className="absolute inset-y-[6%] left-1/2 -translate-x-1/2 w-[1.2px]"
                style={{
                  background: `linear-gradient(to bottom, transparent, ${spec.shellBorder} 18%, ${spec.shellEdge} 52%, ${spec.shellBorder} 82%, transparent)`,
                  opacity: 0.58,
                }}
              />
              <div
                className="absolute inset-x-[6%] top-1/2 -translate-y-1/2 h-[1.2px]"
                style={{
                  background: `linear-gradient(to right, transparent, ${spec.shellBorder} 18%, ${spec.shellEdge} 52%, ${spec.shellBorder} 82%, transparent)`,
                  opacity: 0.58,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
