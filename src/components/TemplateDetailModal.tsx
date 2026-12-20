import React, { useEffect, useRef, useState } from 'react';
import type { SjTemplate } from '../data/sjGalleryData';
import { getTemplateDetail } from '../data/sjTemplateDetails';
import { LiveTemplateStage } from './LiveTemplateStage';
import { OwnProductCover, OwnProductIcon } from './OwnProductCover';
import { CopyButton } from './PortalUI';

export function TemplateDetailModal({
  template,
  onClose,
  selectedSkillSlugs = [],
  onToggleSkill,
  onApplyTemplate,
  onOpenTakeoffPack,
}: {
  template: SjTemplate | null;
  onClose: () => void;
  selectedSkillSlugs?: string[];
  onToggleSkill?: (slug: string) => void;
  onApplyTemplate: (tpl: SjTemplate, paletteIdx: number) => void;
  onOpenTakeoffPack: (tpl: SjTemplate, paletteIdx: number) => void;
}) {
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'mobile'>('desktop');
  const [stageTab, setStageTab] = useState<'live' | 'cover' | 'sub0' | 'sub1'>('live');
  const [paletteIdx, setPaletteIdx] = useState(0);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!template) return;
    setDeviceMode('desktop');
    setPaletteIdx(0);
    setStageTab(template.liveDemoKind || template.ownProductUrl ? 'live' : 'cover');
  }, [template]);

  useEffect(() => {
    if (!template) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      openerRef.current?.focus();
    };
  }, [template, onClose]);

  if (!template) return null;

  const detail = getTemplateDetail(template);
  const activePalette = detail.palettes[paletteIdx] || detail.palettes[0];
  const stageBg = activePalette?.bg || template.defaultColors.bg;
  const activeAccent = activePalette?.accent || template.defaultColors.accent;
  const isDarkStage =
    stageBg.startsWith('#0') || stageBg.startsWith('#1') || stageBg.startsWith('#2');

  const coverSrc =
    stageTab === 'sub0'
      ? template.secondaryImgs[0] || template.img
      : stageTab === 'sub1'
      ? template.secondaryImgs[1] || template.img
      : template.img;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tpl-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/50 backdrop-blur-[3px]"
    >
      <div className="w-full max-w-[1180px] h-[92vh] max-h-[840px] rounded-2xl bg-white border border-black/10 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Stage: Live interactive demo / static artwork + Desktop/Mobile toggle */}
        <div
          className="lg:col-span-7 relative flex flex-col justify-between p-4 sm:p-6 min-h-[300px] lg:min-h-0 transition-colors duration-300 overflow-hidden"
          style={{ backgroundColor: stageBg }}
        >
          {/* Top view switcher */}
          <div className="flex items-center justify-between gap-2 z-10">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/85 backdrop-blur-md border border-black/5 shadow-sm">
              {(template.liveDemoKind || template.ownProductUrl) && (
                <button
                  type="button"
                  onClick={() => setStageTab('live')}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                    stageTab === 'live'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                    play_circle
                  </span>
                  <span>{template.ownProductUrl ? '产品动态' : '动态演示'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setStageTab('cover')}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  stageTab === 'cover'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                主封面
              </button>
              {template.secondaryImgs[0] && (
                <button
                  type="button"
                  onClick={() => setStageTab('sub0')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors hidden sm:inline-flex ${
                    stageTab === 'sub0'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  细节 1
                </button>
              )}
              {template.secondaryImgs[1] && (
                <button
                  type="button"
                  onClick={() => setStageTab('sub1')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors hidden sm:inline-flex ${
                    stageTab === 'sub1'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  细节 2
                </button>
              )}
            </div>

            {template.gradeStage && (
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-md ${
                  isDarkStage
                    ? 'bg-white/15 text-white border border-white/15'
                    : 'bg-white/85 text-slate-700 border border-black/5'
                }`}
              >
                {template.gradeStage}
              </span>
            )}
          </div>

          {/* Center Preview Viewport (Desktop vs Mobile with smooth Manus-style morph + blurred cover backdrop) */}
          <div className="relative flex-1 flex items-center justify-center py-4 min-h-0">
            <img
              src={coverSrc}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-125 blur-[20px] opacity-25 transition-opacity duration-500 ease-out"
            />
            <div
              className={`relative z-10 transition-[width,height,padding,border-radius,background-color,box-shadow] duration-350 ease-out overflow-hidden shadow-xl border ${
                isDarkStage ? 'border-white/15' : 'border-black/10'
              } ${
                deviceMode === 'mobile'
                  ? 'w-[285px] sm:w-[310px] h-full max-h-[540px] rounded-[28px] bg-white ring-4 ring-slate-900/10'
                  : 'w-full h-full max-h-[540px] rounded-xl bg-white'
              }`}
            >
              {deviceMode === 'mobile' && (
                <div className="h-5 bg-slate-900 flex items-center justify-center shrink-0">
                  <span className="w-12 h-1 rounded-full bg-slate-600" />
                </div>
              )}
              <div className={`w-full ${deviceMode === 'mobile' ? 'h-[calc(100%-20px)]' : 'h-full'}`}>
                {stageTab === 'live' && template.ownProductUrl ? (
                  <OwnProductCover template={template} hovered large />
                ) : stageTab === 'live' && template.liveDemoKind ? (
                  <LiveTemplateStage
                    template={template}
                    deviceMode={deviceMode}
                    accent={activeAccent}
                  />
                ) : (
                  <img
                    src={coverSrc}
                    alt={template.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Bottom floating bar matching reference screenshot */}
          <div className="flex items-center justify-between gap-2 z-10">
            <span
              className={`text-[11px] font-medium truncate ${
                isDarkStage ? 'text-white/70' : 'text-slate-600'
              }`}
            >
              {template.ownProductUrl
                ? '站长自研产品 · 右侧有说明，底部可直达在线演示'
                : stageTab === 'live' && template.liveDemoKind
                ? '可直接在左侧点击、滑动体验交互效果'
                : `${template.style} · ${template.privacy}`}
            </span>

            <div className="inline-flex items-center p-1 rounded-xl bg-white/95 backdrop-blur-md border border-black/10 shadow-md shrink-0">
              <button
                type="button"
                aria-label="桌面端预览"
                onClick={() => setDeviceMode('desktop')}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
                  deviceMode === 'desktop'
                    ? 'bg-slate-900/10 text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  desktop_windows
                </span>
              </button>
              <button
                type="button"
                aria-label="手机端预览"
                onClick={() => setDeviceMode('mobile')}
                className={`w-8 h-8 rounded-lg inline-flex items-center justify-center transition-colors ${
                  deviceMode === 'mobile'
                    ? 'bg-slate-900/10 text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  smartphone
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Editorial Panel */}
        <div className="lg:col-span-5 flex flex-col min-h-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/80">
          {/* Sticky Top Header */}
          <header className="px-6 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
            <span className="text-sm font-medium text-slate-500 truncate">
              {template.shortTitle}
            </span>
            <button
              ref={closeBtnRef}
              type="button"
              aria-label="关闭详情"
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-slate-100 inline-flex items-center justify-center text-slate-500 hover:text-slate-900 transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          {/* Scrollable Editorial Body */}
          <div className="flex-1 overflow-y-auto px-6 py-5 pb-20 lg:pb-6 flex flex-col gap-6">
            {/* Title + Curator + Tagline + Tags */}
            <div className="flex flex-col gap-2.5">
              <h2
                id="tpl-detail-title"
                className="font-headline text-[22px] sm:text-[25px] leading-snug font-semibold text-slate-900"
              >
                {detail.headline}
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span
                  className="w-5 h-5 rounded-full text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0"
                  style={{ backgroundColor: detail.curatorColor }}
                >
                  {detail.curatorInitial}
                </span>
                <span className="font-semibold text-slate-800">{detail.curator}</span>
                <span aria-hidden="true">·</span>
                <span>{detail.categoryLabel}</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed pt-0.5">{detail.tagline}</p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {template.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs"
                  >
                    {tag}
                  </span>
                ))}
                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs">
                  {template.style}
                </span>
              </div>
            </div>

            {/* 自研产品说明 */}
            {template.ownProductUrl && (
              <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-sm ring-1 ring-black/5"
                    style={{ color: template.defaultColors.accent }}
                  >
                    <OwnProductIcon kind={template.ownProductIcon || 'ai-assistant'} className="w-6 h-6" />
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className="text-sm font-bold text-slate-900">站长自研 · 在线产品</span>
                    <span className="text-[11px] text-slate-500">真实部署的演示环境，不是效果图</span>
                  </div>
                  <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                    在线
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-slate-600">
                  这是站长多年 HIS / 医疗信息化经验沉淀下来的自研产品之一。下方是它的功能说明与核心模块，点「打开在线产品」即可进入演示环境亲自体验；演示数据为示例数据，请勿录入真实患者信息。
                </p>
                <a
                  href={template.ownProductUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  打开在线产品
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
              </section>
            )}

            {/* 创作者手记 */}
            <section className="flex flex-col gap-2">
              <h3 className="text-[15px] font-bold text-slate-900">
                {template.ownProductUrl ? '产品说明' : '创作者手记'}
              </h3>
              {detail.creatorNotes.map((note, idx) => (
                <p key={idx} className="text-[13.5px] leading-[1.72] text-slate-600">
                  {note}
                </p>
              ))}
            </section>

            {/* 亮点拆解 + 内嵌图 */}
            {detail.highlights.map((hl, idx) => {
              const previewImg =
                hl.previewIndex !== undefined ? template.secondaryImgs[hl.previewIndex] : undefined;
              return (
                <section key={idx} className="flex flex-col gap-2">
                  <h3 className="text-[15px] font-bold text-slate-900">{hl.heading}</h3>
                  <p className="text-[13.5px] leading-[1.7] text-slate-600">{hl.body}</p>
                  {previewImg && (
                    <figure className="mt-1 flex flex-col gap-1.5">
                      <div className="rounded-xl overflow-hidden border border-slate-200/80 bg-slate-50 aspect-[16/10]">
                        <img
                          src={previewImg}
                          alt={hl.caption || hl.heading}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {hl.caption && (
                        <figcaption className="text-[11px] text-slate-400">{hl.caption}</figcaption>
                      )}
                    </figure>
                  )}
                </section>
              );
            })}

            {/* 页面包含模块 */}
            <section className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">页面包含模块</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {detail.pageModules.map((mod) => (
                  <div
                    key={mod}
                    className="flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg"
                  >
                    <span className="material-symbols-outlined text-[14px] text-emerald-600 shrink-0" aria-hidden="true">
                      check_circle
                    </span>
                    <span className="truncate">{mod}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* 试穿配色 */}
            <section className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">试穿配色（左侧舞台即时预览）</h3>
              <div className="flex flex-wrap gap-2">
                {detail.palettes.map((p, idx) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setPaletteIdx(idx)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-all ${
                      paletteIdx === idx
                        ? 'border-slate-900 bg-slate-900 text-white font-semibold'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                      style={{ backgroundColor: p.accent }}
                    />
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* 搭配局部动效 */}
            {template.recommendedSkills.length > 0 && (
              <section className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                <h3 className="text-sm font-bold text-slate-900">推荐搭配的局部动效</h3>
                <div className="flex flex-wrap gap-2">
                  {template.recommendedSkills.map((slug) => {
                    const added = selectedSkillSlugs.includes(slug);
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => onToggleSkill?.(slug)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono border transition-colors ${
                          added
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                          {added ? 'check' : 'add'}
                        </span>
                        <span>{slug}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 规格与适用人群 */}
            <section className="flex flex-col text-xs divide-y divide-slate-100 border-y border-slate-100">
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="text-slate-400 shrink-0">适用人群</span>
                <span className="text-slate-700 text-right">{detail.audience}</span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="text-slate-400 shrink-0">
                  {template.ownProductUrl ? '产品状态' : '预计出稿'}
                </span>
                <span className="text-slate-700">
                  {template.ownProductUrl ? '在线演示 · 可直接打开体验' : detail.estimatedTime}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between gap-3">
                <span className="text-slate-400 shrink-0">隐私与托管</span>
                <span className="text-slate-700">
                  {template.privacy} · {template.deploy}
                </span>
              </div>
            </section>

            {/* 可直接复制的同款提示词 */}
            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">同款提示词（复制给任意 AI 即可开做）</h3>
                <CopyButton
                  text={template.prompt}
                  label="复制"
                  copiedLabel="已复制"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
                />
              </div>
              <p className="rounded-xl bg-slate-900 text-slate-100 p-3.5 text-xs leading-relaxed font-mono">
                {template.prompt}
              </p>
            </section>
          </div>

          {/* Sticky Footer CTA matching reference screenshot */}
          <footer className="px-6 py-3.5 border-t border-slate-200/80 bg-white flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onApplyTemplate(template, paletteIdx)}
              title="仅添加到本地起飞清单，不会公开发布"
              className="text-xs sm:text-sm font-medium text-slate-600 hover:text-slate-900 inline-flex flex-col items-start transition-colors whitespace-nowrap"
            >
              <span>仅加入本地清单</span>
              <span className="text-[10px] font-normal text-slate-400">不会公开发布</span>
            </button>
            {template.ownProductUrl ? (
              <a
                href={template.ownProductUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shadow-sm"
              >
                <span>打开在线产品</span>
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  open_in_new
                </span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onOpenTakeoffPack(template, paletteIdx)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shadow-sm"
              >
                <span>打开起飞包</span>
                <span className="px-1.5 py-0.5 rounded bg-blue-500/90 text-white text-[10px] font-bold">
                  免费
                </span>
              </button>
            )}
          </footer>
        </div>
      </div>
    </div>
  );
}
