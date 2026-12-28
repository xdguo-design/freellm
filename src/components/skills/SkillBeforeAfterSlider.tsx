import React, { useCallback, useRef, useState } from 'react';
import './skillCompareSlider.css';

const SNAP_POINTS = [
  { value: 0, label: '0% 全静态' },
  { value: 50, label: '50% 对半看' },
  { value: 100, label: '100% 全特效' },
];

function clampPercent(val: number): number {
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function SkillBeforeAfterSlider({
  beforeContent,
  afterContent,
  beforeLabel = '纯静态原版',
  afterLabel = '加特效后',
  initialPercent = 52,
  ariaLabel = '左右拖拽对比纯静态原版与加特效后的效果',
}: {
  beforeContent: React.ReactNode;
  afterContent: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  initialPercent?: number;
  ariaLabel?: string;
}) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const [percent, setPercent] = useState<number>(() => clampPercent(initialPercent));

  const updateFromClientX = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    setPercent(clampPercent(ratio));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-snap]')) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPercent((p) => clampPercent(p - (e.shiftKey ? 10 : 4)));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPercent((p) => clampPercent(p + (e.shiftKey ? 10 : 4)));
    } else if (e.key === 'Home') {
      e.preventDefault();
      setPercent(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setPercent(100);
    }
  };

  return (
    <div className="flex flex-col gap-2.5 w-full">
      <div
        ref={trackRef}
        className="skc-slider-shell border border-slate-300/60 shadow-sm bg-slate-950/5"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="skc-layer-base">{beforeContent}</div>

        <div
          className="skc-layer-after"
          style={{ clipPath: `inset(0 0 0 ${percent}%)` }}
          aria-hidden="true"
        >
          {afterContent}
        </div>

        <span className="skc-corner-badge skc-badge-before">{beforeLabel}</span>
        <span className="skc-corner-badge skc-badge-after">{afterLabel}</span>

        <div
          className="skc-divider-line"
          style={{ left: `${percent}%` }}
          aria-hidden="true"
        />

        <button
          type="button"
          role="slider"
          aria-label={ariaLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`左侧纯静态 ${percent}%，右侧加特效 ${100 - percent}%`}
          onKeyDown={handleKeyDown}
          className="skc-handle-btn"
          style={{ left: `${percent}%` }}
        >
          <span aria-hidden="true" className="text-xs font-bold leading-none select-none">
            ↔
          </span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="inline-flex flex-wrap items-center gap-1.5" role="group" aria-label="快捷对比位置">
          {SNAP_POINTS.map((snap) => {
            const active = percent === snap.value;
            return (
              <button
                key={snap.value}
                type="button"
                data-snap={snap.value}
                aria-pressed={active}
                onClick={() => setPercent(snap.value)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors whitespace-nowrap border ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                {snap.label}
              </button>
            );
          })}
        </div>
        <span className="text-[11px] text-slate-500 tabular-nums">
          当前分割线：{percent}%
        </span>
      </div>
    </div>
  );
}

export default SkillBeforeAfterSlider;
