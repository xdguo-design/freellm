import React from 'react';
import type { SjTemplate } from '../data/sjGalleryData';

export type OwnProductIconKind = NonNullable<SjTemplate['ownProductIcon']>;

/** 精致描边图标：每个自研产品一个专属符号 */
export function OwnProductIcon({
  kind,
  className = 'w-5 h-5',
}: {
  kind: OwnProductIconKind;
  className?: string;
}) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true,
  };
  if (kind === 'ai-assistant') {
    return (
      <svg {...common}>
        <path d="M12 3v3" />
        <circle cx="12" cy="2.4" r="0.6" fill="currentColor" stroke="none" />
        <rect x="4.5" y="7" width="15" height="11" rx="3.5" />
        <path d="M12 10.2v4.6M9.7 12.5h4.6" />
        <path d="M2.8 12.5h1.7M19.5 12.5h1.7" />
        <path d="M8.5 21h7" />
      </svg>
    );
  }
  if (kind === 'ehr') {
    return (
      <svg {...common}>
        <rect x="5" y="3.5" width="14" height="17" rx="2.5" />
        <path d="M9 3.5h6v3H9z" />
        <path d="M8.2 13.2h2.1l1.2-2.4 1.7 4 1.1-1.6h2.5" />
        <path d="M8.2 17.6h7.6" />
      </svg>
    );
  }
  if (kind === 'appointment') {
    return (
      <svg {...common}>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 9.8h17M8 3v4M16 3v4" />
        <circle cx="15.8" cy="15.6" r="3.4" fill="currentColor" stroke="none" opacity="0.16" />
        <path d="M15.8 13.7v1.9l1.4 1" />
        <path d="M7 13.4h2.4M7 16.8h2.4" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 20.5v-9.2L12 4l8 7.3v9.2" />
      <path d="M2.8 20.5h18.4" />
      <path d="M12 9.4v6.2M8.9 12.5h6.2" />
      <path d="M9.2 20.5v-2.6h5.6v2.6" />
    </svg>
  );
}

const ACCENTS: Record<OwnProductIconKind, string> = {
  'ai-assistant': '#2DD4BF',
  ehr: '#38BDF8',
  appointment: '#34D399',
  'internet-hospital': '#FB923C',
};

/**
 * 自研产品动态封面：封面图缓推 + 呼吸光晕 + 图标徽章 + 在线状态点，
 * 每类产品叠一层专属微动效（对话点 / 心电线 / 号源格 / 问诊脉冲）。
 */
export function OwnProductCover({
  template,
  hovered = false,
  large = false,
}: {
  template: SjTemplate;
  hovered?: boolean;
  large?: boolean;
}) {
  const kind = template.ownProductIcon || 'ai-assistant';
  const accent = ACCENTS[kind];
  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      <img
        src={template.img}
        alt={template.title}
        referrerPolicy="no-referrer"
        loading={large ? 'eager' : 'lazy'}
        className={`w-full h-full object-cover transition-transform duration-[1400ms] ease-out motion-reduce:transition-none ${
          hovered ? 'scale-[1.07]' : 'scale-[1.02]'
        }`}
      />
      {/* 呼吸光晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-screen anim-aurora-breathe-slow motion-reduce:animate-none"
        style={{
          background: `radial-gradient(ellipse 55% 45% at 50% 62%, ${accent}33 0%, transparent 70%)`,
        }}
      />
      {/* 底部渐隐，保证徽章可读 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent"
      />

      {/* 专属微动效 */}
      {kind === 'ai-assistant' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[7%] top-[10%] flex items-center gap-1 rounded-full bg-slate-950/55 px-2.5 py-1.5 backdrop-blur-md"
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full animate-bounce motion-reduce:animate-none"
              style={{ backgroundColor: accent, animationDelay: `${i * 180}ms` }}
            />
          ))}
        </div>
      )}
      {kind === 'ehr' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 28"
          className="pointer-events-none absolute right-[5%] top-[8%] w-[34%] max-w-[150px] opacity-90"
          fill="none"
        >
          <path
            d="M2 16h22l5-9 7 16 5-7h18l5-9 7 16 5-7h42"
            stroke={accent}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="220"
            className="anim-own-ecg motion-reduce:animate-none"
          />
        </svg>
      )}
      {kind === 'appointment' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[6%] top-[9%] grid grid-cols-4 gap-1 rounded-lg bg-slate-950/45 p-1.5 backdrop-blur-md"
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className="w-2.5 h-2.5 rounded-[3px] anim-own-slot motion-reduce:animate-none"
              style={{
                backgroundColor: i === 5 ? accent : 'rgba(255,255,255,0.28)',
                animationDelay: `${i * 260}ms`,
              }}
            />
          ))}
        </div>
      )}
      {kind === 'internet-hospital' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-[8%] top-[10%] flex items-center justify-center"
        >
          <span
            className="w-6 h-6 rounded-full animate-ping motion-reduce:animate-none"
            style={{ backgroundColor: `${accent}55`, animationDuration: '2.4s' }}
          />
          <span
            className="absolute w-2.5 h-2.5 rounded-full ring-2 ring-white/80"
            style={{ backgroundColor: accent }}
          />
        </span>
      )}

      {/* 图标徽章 + 自研产品标识 */}
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 flex items-center gap-2">
        <span
          className={`inline-flex items-center justify-center rounded-xl bg-white/92 text-slate-900 shadow-lg ring-1 ring-black/5 backdrop-blur-md ${
            large ? 'w-12 h-12' : 'w-9 h-9'
          }`}
          style={{ color: template.defaultColors.accent }}
        >
          <OwnProductIcon kind={kind} className={large ? 'w-7 h-7' : 'w-5 h-5'} />
        </span>
        <span className="flex flex-col leading-tight">
          <span className={`font-semibold text-white drop-shadow ${large ? 'text-base' : 'text-[12px]'}`}>
            {template.shortTitle}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-white/85">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse motion-reduce:animate-none" />
            自研产品 · 在线可体验
          </span>
        </span>
      </div>
    </div>
  );
}
