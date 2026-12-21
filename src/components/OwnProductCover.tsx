import React from 'react';
import type { SjTemplate } from '../data/sjGalleryData';
import { OwnProductRealCover } from './OwnProductRealCover';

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

/**
 * 自研产品封面：真实页面复刻（OwnProductRealCover）+ 悬停缓推 + 左下角图标徽章。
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
  return (
    <div className="relative w-full h-full overflow-hidden bg-white [container-type:size]">
      <div className={`absolute inset-0 transition-transform duration-[1400ms] ease-out motion-reduce:transition-none ${hovered ? 'scale-[1.03]' : 'scale-100'}`}>
        <OwnProductRealCover kind={kind} large={large} />
      </div>
      {/* 左下角精致图标徽章（不遮挡真实界面主体） */}
      <span
        className={`pointer-events-none absolute bottom-2 left-2 inline-flex items-center justify-center rounded-lg bg-white/92 shadow-md ring-1 ring-black/5 backdrop-blur-md ${large ? 'w-10 h-10' : 'w-7 h-7'}`}
        style={{ color: template.defaultColors.accent }}
      >
        <OwnProductIcon kind={kind} className={large ? 'w-6 h-6' : 'w-4 h-4'} />
      </span>
    </div>
  );
}
