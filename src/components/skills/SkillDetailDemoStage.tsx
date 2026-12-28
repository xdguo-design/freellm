import React, { useMemo, useState } from 'react';
import { renderLiveDemo, type UnifiedDemoKind } from '../../views/skills/skillsViewHelpers';
import { SkillRealScenePreview } from './SkillRealScenePreview';
import gifAurora from '../../assets/images/demo_skill_aurora.gif';
import gifBorderBeam from '../../assets/images/demo_skill_border_beam.gif';
import gifConstellation from '../../assets/images/demo_skill_constellation.gif';
import gifRipple from '../../assets/images/demo_skill_ripple.gif';

type StageMode = 'live' | 'scene' | 'gif';

const CONSTELLATION_FAMILY = new Set<string>([
  'constellation',
  'meteors',
  'confetti',
  'matrix-rain',
  'sonar-radar',
  'wave-dots',
  'audio-eq-ring',
  'starfield-warp',
  'repulsion-dust',
  'winter-frost',
]);

const BEAM_FAMILY = new Set<string>([
  'beam',
  'conic-border',
  'moving-border',
  'orbiting',
  'shine-button',
  'retro-grid',
  'grid-pulse',
  'radial-dot-fade',
  'bento-grid',
  'split-compare',
]);

const RIPPLE_FAMILY = new Set<string>([
  'water-ripple',
  'button-ripple',
  'liquid-button',
  'magnetic-btn',
  'morph-icon',
  'spring-tooltip',
  'copy-morph',
  'elastic-accordion',
  'dock',
  'shared-tab-pill',
]);

function pickMatchingGif(demoKind: string): { src: string; caption: string } {
  if (CONSTELLATION_FAMILY.has(demoKind)) {
    return {
      src: gifConstellation,
      caption: '同类星空微粒效果实录（流畅循环）',
    };
  }
  if (BEAM_FAMILY.has(demoKind)) {
    return {
      src: gifBorderBeam,
      caption: '同类流光描边效果实录（流畅循环）',
    };
  }
  if (RIPPLE_FAMILY.has(demoKind)) {
    return {
      src: gifRipple,
      caption: '同类水波纹交互效果实录（流畅循环）',
    };
  }
  return {
    src: gifAurora,
    caption: '同类极光柔光效果实录（流畅循环）',
  };
}

export function SkillDetailDemoStage({
  demoKind,
  title,
  summary,
}: {
  demoKind: string;
  title: string;
  summary?: string;
}) {
  const [effectEnabled, setEffectEnabled] = useState(true);
  const [mode, setMode] = useState<StageMode>('live');

  const gifMeta = useMemo(() => pickMatchingGif(demoKind), [demoKind]);

  return (
    <section
      aria-label="效果实时预览区"
      className="rounded-2xl overflow-hidden border border-slate-800/80 bg-[#0B1220] shadow-lg"
    >
      {/* Top pill toggles: mobile-safe wrap for 390px */}
      <div className="px-3.5 py-2.5 border-b border-white/10 bg-[#0F172A] flex flex-wrap items-center justify-between gap-2">
        <div
          role="group"
          aria-label="对比开关"
          className="inline-flex p-0.5 rounded-full bg-white/10 border border-white/10"
        >
          <button
            type="button"
            onClick={() => setEffectEnabled(true)}
            aria-pressed={effectEnabled}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              effectEnabled
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            有特效
          </button>
          <button
            type="button"
            onClick={() => setEffectEnabled(false)}
            aria-pressed={!effectEnabled}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              !effectEnabled
                ? 'bg-slate-200 text-slate-900 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            无特效
          </button>
        </div>

        <div
          role="group"
          aria-label="预览模式切换"
          className="inline-flex flex-wrap p-0.5 rounded-full bg-white/10 border border-white/10 gap-0.5"
        >
          <button
            type="button"
            onClick={() => setMode('live')}
            aria-pressed={mode === 'live'}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'live'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            实时画布
          </button>
          <button
            type="button"
            onClick={() => setMode('scene')}
            aria-pressed={mode === 'scene'}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'scene'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            真实场景
          </button>
          <button
            type="button"
            onClick={() => setMode('gif')}
            aria-pressed={mode === 'gif'}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              mode === 'gif'
                ? 'bg-amber-400 text-slate-950 shadow-xs'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            看实录 GIF
          </button>
        </div>
      </div>

      {/* Stage body */}
      <div className="p-3 sm:p-4 min-h-[220px] flex items-center justify-center">
        {mode === 'scene' ? (
          <SkillRealScenePreview demoKind={demoKind} effectEnabled={effectEnabled} />
        ) : mode === 'gif' ? (
          <figure className="w-full flex flex-col gap-2">
            <div className="relative rounded-xl overflow-hidden border border-white/10 bg-[#070B14]">
              <img
                src={gifMeta.src}
                alt={`${title} 实录动态演示`}
                className="w-full max-h-[280px] object-cover block"
              />
            </div>
            <figcaption className="text-[11px] text-slate-300 text-center">
              {gifMeta.caption}
            </figcaption>
          </figure>
        ) : effectEnabled ? (
          <div className="w-full rounded-xl overflow-hidden border border-white/10 bg-[#070B14] min-h-[220px] [&>*]:!w-full [&>*]:!min-h-[220px] [&>*]:!rounded-none [&>*]:!border-0">
            {renderLiveDemo(demoKind as UnifiedDemoKind)}
          </div>
        ) : (
          <div className="w-full min-h-[220px] rounded-xl border border-dashed border-slate-600/80 bg-slate-900/70 p-6 flex flex-col items-center justify-center gap-3 text-center">
            <span className="px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[11px]">
              无特效 · 普通静态状态
            </span>
            <h4 className="text-base font-semibold text-slate-100">{title}</h4>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              {summary || '关闭特效后，页面仅保留普通文字与静态色块。点击上方「有特效」即可直观看到动效对注意力的提升。'}
            </p>
            <button
              type="button"
              onClick={() => setEffectEnabled(true)}
              className="mt-1 px-4 py-1.5 rounded-full bg-sky-500 hover:bg-sky-400 text-white text-xs font-medium transition-colors"
            >
              立即开启特效对比
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export default SkillDetailDemoStage;
