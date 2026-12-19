import React, { useEffect, useState } from 'react';
import {
  THEME_UNIVERSE,
  type FontPersonalityId,
  type ThemeUniverseItem,
} from '../data/themeUniverse';
import { FONT_LABELS } from '../utils/siteRecipe';

function getFontFamily(font: FontPersonalityId): string {
  switch (font) {
    case 'serif':
      return '"Noto Serif SC", "Songti SC", Georgia, serif';
    case 'rounded':
      return '"Nunito", "PingFang SC", "Hiragino Maru Gothic ProN", sans-serif';
    case 'mono':
      return '"JetBrains Mono", "Fira Code", ui-monospace, monospace';
    default:
      return 'inherit';
  }
}

export function ThemeWireframePreview({
  theme,
  paletteIndex = 0,
  fontOverride,
  expanded = false,
  mobileFrame = false,
}: {
  theme: ThemeUniverseItem;
  paletteIndex?: number;
  fontOverride?: FontPersonalityId;
  expanded?: boolean;
  mobileFrame?: boolean;
}) {
  const palette = theme.palettes[paletteIndex] || theme.palettes[0];
  const fontFamily = getFontFamily(fontOverride || theme.defaultFont);
  const brutal = theme.style === 'neo-brutal' || theme.style === 'pixel-arcade';
  const radiusClass = brutal
    ? 'rounded-[3px]'
    : theme.style === 'picture-book' || theme.style === 'bento' || theme.style === 'dopamine'
      ? 'rounded-lg'
      : 'rounded-md';
  const borderStyle = brutal ? `2px solid ${palette.border}` : `1px solid ${palette.border}`;

  const basePad = expanded ? (mobileFrame ? 'p-4' : 'p-6') : 'p-3';
  const minH = expanded ? (mobileFrame ? 'min-h-[420px]' : 'min-h-[380px]') : 'h-36';

  return (
    <div
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        fontFamily,
        border: borderStyle,
      }}
      className={`w-full ${minH} ${radiusClass} ${basePad} flex flex-col justify-between overflow-hidden select-none transition-colors`}
    >
      {/* Top Mock Navigation */}
      <div
        className="flex items-center justify-between gap-2 pb-1.5"
        style={{ borderBottom: `1px solid ${palette.border}` }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className="w-2.5 h-2.5 rounded-sm shrink-0"
            style={{ backgroundColor: palette.accent }}
          />
          <span className={`${expanded ? 'text-[12px]' : 'text-[9px]'} font-semibold truncate`}>
            {theme.name.slice(0, 6)}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {!mobileFrame && expanded && (
            <div className="flex items-center gap-3 text-[11px] mr-2" style={{ color: palette.muted }}>
              <span>首页</span>
              <span>精选</span>
              <span>关于</span>
            </div>
          )}
          <span
            className={`${expanded ? 'px-2.5 py-0.5 text-[11px]' : 'px-1.5 py-0.5 text-[8px]'} rounded-sm font-medium`}
            style={{
              backgroundColor: palette.accent,
              color: palette.dark ? '#0B111A' : '#FFFFFF',
            }}
          >
            {theme.sampleCta.slice(0, expanded ? 8 : 4)}
          </span>
        </div>
      </div>

      {/* Distinct Layout Blueprints */}
      {theme.layout === 'polaroid' && (
        <div className={`flex flex-col ${expanded ? 'gap-4 my-auto' : 'gap-1.5 my-auto'}`}>
          <div className="text-center">
            <div
              className={`${expanded ? 'text-[11px]' : 'text-[8px]'} tracking-wider uppercase`}
              style={{ color: palette.accent }}
            >
              {theme.sampleEyebrow}
            </div>
            <div className={`${expanded ? 'text-xl font-bold mt-1' : 'text-[11px] font-bold mt-0.5'} line-clamp-1`}>
              {theme.sampleTitle}
            </div>
            {expanded && (
              <p className="text-[13px] mt-1 max-w-md mx-auto" style={{ color: palette.muted }}>
                {theme.sampleSubtitle}
              </p>
            )}
          </div>
          <div className={`grid ${mobileFrame ? 'grid-cols-2' : 'grid-cols-3'} ${expanded ? 'gap-3' : 'gap-1.5'}`}>
            {theme.sampleCards.map((c, idx) => (
              <div
                key={c}
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.border}`,
                  transform: idx === 1 ? 'rotate(1.5deg)' : idx === 0 ? 'rotate(-1.5deg)' : 'rotate(-0.8deg)',
                }}
                className={`${expanded ? 'p-2 pb-4 shadow-md' : 'p-1 pb-2'} rounded-sm flex flex-col gap-1`}
              >
                <div
                  className={`w-full ${expanded ? 'h-20' : 'h-7'} rounded-[2px] flex items-center justify-center`}
                  style={{ backgroundColor: palette.accentSoft }}
                >
                  <span className={`${expanded ? 'text-[11px]' : 'text-[7px]'} font-mono`} style={{ color: palette.accent }}>
                    PHOTO 0{idx + 1}
                  </span>
                </div>
                <span className={`${expanded ? 'text-[11px]' : 'text-[7px]'} text-center truncate`} style={{ color: palette.text }}>
                  {c}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {theme.layout === 'arcade' && (
        <div className={`flex flex-col ${expanded ? 'gap-4 my-auto' : 'gap-1.5 my-auto'}`}>
          <div
            className={`${expanded ? 'p-4' : 'p-2'} ${radiusClass} flex flex-col items-center text-center gap-1`}
            style={{
              backgroundColor: palette.surface,
              border: borderStyle,
            }}
          >
            <span className={`${expanded ? 'text-[11px]' : 'text-[7px]'} font-mono font-bold`} style={{ color: palette.accent }}>
              ★ {theme.sampleEyebrow} ★
            </span>
            <span className={`${expanded ? 'text-xl font-bold' : 'text-[11px] font-bold'} line-clamp-1`}>
              {theme.sampleTitle}
            </span>
            {expanded && (
              <span className="text-[12px]" style={{ color: palette.muted }}>
                {theme.sampleSubtitle}
              </span>
            )}
            <span
              className={`mt-1 ${expanded ? 'px-4 py-1.5 text-[12px]' : 'px-2 py-0.5 text-[8px]'} rounded-sm font-mono font-bold`}
              style={{
                backgroundColor: palette.accent,
                color: palette.dark ? '#0B111A' : '#FFFFFF',
                border: brutal ? `2px solid ${palette.border}` : undefined,
              }}
            >
              ▶ {theme.sampleCta}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {theme.sampleCards.map((c) => (
              <div
                key={c}
                style={{ backgroundColor: palette.accentSoft, border: borderStyle }}
                className={`${expanded ? 'py-2 text-[11px]' : 'py-1 text-[7px]'} rounded-sm text-center font-mono font-semibold truncate px-1`}
              >
                {c}
              </div>
            ))}
          </div>
        </div>
      )}

      {theme.layout === 'bento' && (
        <div className={`grid ${mobileFrame ? 'grid-cols-2' : 'grid-cols-3'} ${expanded ? 'gap-3 my-auto' : 'gap-1.5 my-auto'}`}>
          <div
            style={{ backgroundColor: palette.surface, border: borderStyle }}
            className={`col-span-2 ${expanded ? 'p-4' : 'p-2'} ${radiusClass} flex flex-col justify-between gap-1`}
          >
            <span className={`${expanded ? 'text-[10px]' : 'text-[7px]'} font-mono`} style={{ color: palette.accent }}>
              {theme.sampleEyebrow}
            </span>
            <span className={`${expanded ? 'text-lg font-bold' : 'text-[10px] font-bold'} line-clamp-2`}>
              {theme.sampleTitle}
            </span>
            {expanded && (
              <span className="text-[12px]" style={{ color: palette.muted }}>
                {theme.sampleSubtitle}
              </span>
            )}
          </div>
          <div
            style={{ backgroundColor: palette.accentSoft, border: borderStyle }}
            className={`${mobileFrame ? 'hidden' : 'flex'} ${expanded ? 'p-3' : 'p-1.5'} ${radiusClass} flex-col justify-between`}
          >
            <span className={`${expanded ? 'text-[10px]' : 'text-[7px]'} font-mono`} style={{ color: palette.accent }}>
              HIGHLIGHT
            </span>
            <span className={`${expanded ? 'text-base font-bold' : 'text-[9px] font-bold'}`} style={{ color: palette.accent }}>
              {theme.sampleCards[0]}
            </span>
          </div>
          {theme.sampleCards.map((c, idx) => (
            <div
              key={c}
              style={{ backgroundColor: palette.surface, border: borderStyle }}
              className={`${expanded ? 'p-3' : 'p-1.5'} ${radiusClass} flex flex-col gap-0.5`}
            >
              <span className={`${expanded ? 'text-[10px]' : 'text-[6px]'} font-mono`} style={{ color: palette.muted }}>
                0{idx + 1}
              </span>
              <span className={`${expanded ? 'text-[12px]' : 'text-[8px]'} font-semibold truncate`}>{c}</span>
            </div>
          ))}
        </div>
      )}

      {theme.layout === 'card-stack' && (
        <div className={`flex flex-col items-center justify-center ${expanded ? 'gap-3 my-auto py-2' : 'gap-1 my-auto'}`}>
          <div className="relative w-full max-w-[92%]">
            <div
              className={`absolute inset-0 translate-y-1.5 translate-x-1.5 ${radiusClass} opacity-60`}
              style={{ backgroundColor: palette.accentSoft, border: borderStyle }}
            />
            <div
              className={`relative ${radiusClass} ${expanded ? 'p-5' : 'p-2.5'} text-center flex flex-col gap-1.5`}
              style={{ backgroundColor: palette.surface, border: borderStyle }}
            >
              <span className={`${expanded ? 'text-[11px]' : 'text-[7px]'} font-mono`} style={{ color: palette.accent }}>
                {theme.sampleEyebrow}
              </span>
              <span className={`${expanded ? 'text-xl font-bold' : 'text-[10px] font-bold'} line-clamp-1`}>
                {theme.sampleTitle}
              </span>
              {expanded && (
                <p className="text-[12px] max-w-sm mx-auto" style={{ color: palette.muted }}>
                  {theme.sampleSubtitle}
                </p>
              )}
              <div className="flex items-center justify-center gap-1.5 mt-1">
                {theme.sampleCards.map((c) => (
                  <span
                    key={c}
                    style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
                    className={`${expanded ? 'px-2.5 py-1 text-[11px]' : 'px-1.5 py-0.5 text-[7px]'} rounded-sm truncate`}
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {theme.layout === 'split-hero' && (
        <div className={`grid ${mobileFrame ? 'grid-cols-1 gap-3' : 'grid-cols-12 gap-2.5'} my-auto items-center`}>
          <div className={`${mobileFrame ? '' : 'col-span-7'} flex flex-col gap-1`}>
            <span className={`${expanded ? 'text-[10px]' : 'text-[7px]'} font-mono`} style={{ color: palette.accent }}>
              {theme.sampleEyebrow}
            </span>
            <span className={`${expanded ? 'text-xl font-bold leading-snug' : 'text-[10px] font-bold leading-tight'} line-clamp-2`}>
              {theme.sampleTitle}
            </span>
            {expanded && (
              <p className="text-[12px] mt-0.5" style={{ color: palette.muted }}>
                {theme.sampleSubtitle}
              </p>
            )}
          </div>
          <div
            className={`${mobileFrame ? 'h-28' : expanded ? 'col-span-5 h-36' : 'col-span-5 h-16'} ${radiusClass} p-2 flex flex-col justify-between`}
            style={{ backgroundColor: palette.surface, border: borderStyle }}
          >
            <div className="w-full h-1/2 rounded-sm" style={{ backgroundColor: palette.accentSoft }} />
            <div className="grid grid-cols-2 gap-1">
              <div className="h-2 rounded-sm" style={{ backgroundColor: palette.accent, opacity: 0.7 }} />
              <div className="h-2 rounded-sm" style={{ backgroundColor: palette.border }} />
            </div>
          </div>
        </div>
      )}

      {theme.layout === 'editorial' && (
        <div className={`flex flex-col ${expanded ? 'gap-3 my-auto' : 'gap-1.5 my-auto'}`}>
          <span className={`${expanded ? 'text-[10px]' : 'text-[7px]'} font-mono`} style={{ color: palette.accent }}>
            {theme.sampleEyebrow}
          </span>
          <div className={`${expanded ? 'text-2xl font-bold leading-snug' : 'text-[11px] font-bold leading-tight'} line-clamp-2`}>
            {theme.sampleTitle}
          </div>
          {expanded && (
            <p className="text-[13px] max-w-md" style={{ color: palette.muted }}>
              {theme.sampleSubtitle}
            </p>
          )}
          <div
            className={`grid grid-cols-3 ${expanded ? 'gap-3 pt-3 mt-1' : 'gap-1.5 pt-1.5'}`}
            style={{ borderTop: `1px solid ${palette.border}` }}
          >
            {theme.sampleCards.map((c, idx) => (
              <div key={c} className="min-w-0">
                <div className={`${expanded ? 'text-[10px]' : 'text-[6px]'} font-mono`} style={{ color: palette.muted }}>
                  0{idx + 1}
                </div>
                <div className={`${expanded ? 'text-[12px] mt-0.5' : 'text-[7px]'} font-semibold truncate`}>
                  {c}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subtle Footer Line */}
      <div
        className="pt-1 flex items-center justify-between text-[7px] font-mono"
        style={{ color: palette.muted, borderTop: expanded ? `1px solid ${palette.border}` : undefined }}
      >
        <span className={expanded ? 'text-[10px]' : 'text-[7px]'}>{theme.styleLabel}</span>
        <span className={expanded ? 'text-[10px]' : 'text-[7px]'}>{palette.label}</span>
      </div>
    </div>
  );
}

export function ThemePreviewModal({
  theme,
  initialPaletteIndex = 0,
  initialFont,
  isCompared,
  compareFull,
  onClose,
  onApply,
  onToggleCompare,
}: {
  theme: ThemeUniverseItem | null;
  initialPaletteIndex?: number;
  initialFont?: FontPersonalityId;
  isCompared: boolean;
  compareFull: boolean;
  onClose: () => void;
  onApply: (themeId: string, paletteIndex: number, font: FontPersonalityId) => void;
  onToggleCompare: (themeId: string) => void;
}) {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [paletteIdx, setPaletteIdx] = useState(initialPaletteIndex);
  const [fontStyle, setFontStyle] = useState<FontPersonalityId>(initialFont || 'modern');

  useEffect(() => {
    if (!theme) return;
    setPaletteIdx(initialPaletteIndex);
    setFontStyle(initialFont || theme.defaultFont);
    setViewport('desktop');
  }, [theme, initialPaletteIndex, initialFont]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (theme) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [theme, onClose]);

  if (!theme) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`预览主题：${theme.name}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/55 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-light-outline-variant">
          <div>
            <div className="font-mono text-[11px] text-light-secondary">
              {theme.sceneLabel} · {theme.styleLabel} · 样板实时预览
            </div>
            <h3 className="font-headline text-headline-sm text-light-on-surface mt-0.5">
              {theme.name}
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {theme.tagline}（适合：{theme.bestFor}）
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭主题预览"
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-light-surface-container text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Live Switch Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2 rounded-md bg-light-surface-container-low border border-light-outline-variant/80">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface-variant mr-1">配色变体：</span>
            {theme.palettes.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPaletteIdx(idx)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-label-sm font-label border whitespace-nowrap ${
                  paletteIdx === idx
                    ? 'bg-light-surface-container-lowest border-light-primary text-light-primary'
                    : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-sm border border-black/15"
                  style={{ backgroundColor: p.accent }}
                />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1">
            {(['desktop', 'mobile'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewport(mode)}
                className={`px-2.5 py-1 rounded font-mono text-[11px] whitespace-nowrap ${
                  viewport === mode
                    ? 'bg-light-on-surface text-light-surface'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {mode === 'desktop' ? '桌面 1440' : '手机 390'}
              </button>
            ))}
          </div>
        </div>

        {/* Live Wireframe Stage */}
        <div className="p-4 rounded-md bg-light-surface-container-low/70 border border-light-outline-variant/60 flex justify-center">
          <div className={viewport === 'mobile' ? 'w-[340px] max-w-full' : 'w-full'}>
            <ThemeWireframePreview
              theme={theme}
              paletteIndex={paletteIdx}
              fontOverride={fontStyle}
              expanded
              mobileFrame={viewport === 'mobile'}
            />
          </div>
        </div>

        {/* Font Personality Row + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-label text-label-sm text-light-on-surface-variant">字体性格：</span>
            {(['modern', 'serif', 'rounded', 'mono'] as FontPersonalityId[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFontStyle(f)}
                className={`px-2.5 py-1 rounded border text-label-sm font-label whitespace-nowrap ${
                  fontStyle === f
                    ? 'border-light-primary bg-light-primary/10 text-light-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {FONT_LABELS[f]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!isCompared && compareFull}
              onClick={() => onToggleCompare(theme.id)}
              className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary disabled:opacity-45 font-label text-label-sm text-light-on-surface whitespace-nowrap"
            >
              {isCompared ? '移出 PK 对比' : compareFull ? '对比已满 3 套' : '+ 加入 PK 对比'}
            </button>
            <button
              type="button"
              onClick={() => {
                onApply(theme.id, paletteIdx, fontStyle);
                onClose();
              }}
              className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary hover:opacity-95 font-label text-label-md whitespace-nowrap"
            >
              套用这套主题
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemeCompareModal({
  compareIds,
  onClose,
  onPick,
  onRemove,
}: {
  compareIds: string[];
  onClose: () => void;
  onPick: (themeId: string) => void;
  onRemove: (themeId: string) => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (compareIds.length > 0) window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [compareIds.length, onClose]);

  const items = compareIds
    .map((id) => THEME_UNIVERSE.find((t) => t.id === id))
    .filter((t): t is ThemeUniverseItem => Boolean(t));

  if (items.length === 0) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="主题并排 PK 对比"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-scrim/55 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant">
          <div>
            <h3 className="font-headline text-headline-sm text-light-on-surface">
              主题并排 PK 对比（{items.length} / 3）
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              放在一起直观对比视觉气质、版式和适用场景，点「就选它」直接套用。
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭对比弹窗"
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-light-surface-container text-light-on-surface-variant"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className={`grid grid-cols-1 ${items.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}>
          {items.map((t) => (
            <div
              key={t.id}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-low/40 p-3 flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-2.5">
                <ThemeWireframePreview theme={t} paletteIndex={0} />
                <div>
                  <div className="font-mono text-[11px] text-light-secondary">
                    {t.sceneLabel} · {t.styleLabel}
                  </div>
                  <div className="font-title text-title-sm text-light-on-surface mt-0.5">
                    {t.name}
                  </div>
                  <p className="font-body text-label-md text-light-on-surface-variant mt-1">
                    {t.tagline}
                  </p>
                </div>
                <div className="text-[12px] font-body text-light-on-surface-variant border-t border-light-outline-variant/75 pt-2">
                  <div>适合：{t.bestFor}</div>
                  <div className="mt-1">字体：{FONT_LABELS[t.defaultFont]}</div>
                  <div className="flex items-center gap-1 mt-1.5">
                    <span>配色：</span>
                    {t.palettes.map((p) => (
                      <span
                        key={p.id}
                        title={p.label}
                        className="w-3.5 h-3.5 rounded-sm border border-black/15"
                        style={{ backgroundColor: p.accent }}
                      />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant/75">
                <button
                  type="button"
                  onClick={() => onRemove(t.id)}
                  className="px-2.5 py-1.5 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-error font-label text-label-sm whitespace-nowrap"
                >
                  移除
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onPick(t.id);
                    onClose();
                  }}
                  className="flex-1 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-95 whitespace-nowrap"
                >
                  就选它
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
