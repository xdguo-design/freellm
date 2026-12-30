import React, { useEffect, useRef, useState } from 'react';
import { AppIcon } from './AppIcon';
import type { SjTemplate } from '../data/sjGalleryData';
import { getTemplateDetail } from '../data/sjTemplateDetails';
import { LiveTemplateStage } from './LiveTemplateStage';
import { OwnProductCover, OwnProductIcon } from './OwnProductCover';
import { CopyButton } from './PortalUI';
import { TemplateInteractiveWidget } from './TemplateInteractiveWidget';
import { NewMediaShareSheet } from './NewMediaShareSheet';

function hexToHairline(hex: string, alpha = 0.28): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(28, 25, 23, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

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
  const [activeAnchor, setActiveAnchor] = useState<string>('tpl-sec-story');
  const [shareOpen, setShareOpen] = useState(false);
  const shareOpenRef = useRef(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    shareOpenRef.current = shareOpen;
  }, [shareOpen]);

  useEffect(() => {
    if (!template) return;
    setDeviceMode('desktop');
    setPaletteIdx(0);
    setActiveAnchor('tpl-sec-story');
    setShareOpen(false);
    setStageTab('live');
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [template]);

  useEffect(() => {
    if (!template) return;
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    window.requestAnimationFrame(() => closeBtnRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (shareOpenRef.current) {
          setShareOpen(false);
        } else {
          onClose();
        }
      }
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

  const isEditorial = Boolean(detail.issueNo || detail.pullQuote);
  const accentRule = hexToHairline(activeAccent, 0.34);

  const navChapters = [
    { id: 'tpl-sec-story', label: '故事' },
    { id: 'tpl-sec-highlights', label: '亮点' },
    ...(detail.interactiveWidget ? [{ id: 'tpl-sec-widget', label: '互动' }] : []),
    ...(detail.pitfalls?.length ? [{ id: 'tpl-sec-pitfalls', label: '避坑' }] : []),
    { id: 'tpl-sec-prompt', label: '提示词' },
  ];

  const handleJumpTo = (sectionId: string) => {
    setActiveAnchor(sectionId);
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#${sectionId}`);
    if (!target) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const top = Math.max(0, target.offsetTop - 52);
    container.scrollTo({ top, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tpl-detail-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="motion-modal-backdrop fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/50 backdrop-blur-[3px]"
    >
      <div className="motion-modal-panel w-full max-w-[1180px] h-[92vh] max-h-[840px] rounded-2xl bg-white border border-black/10 shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left Stage: Live interactive demo / static artwork + Desktop/Mobile toggle */}
        <div
          className="lg:col-span-7 relative flex flex-col justify-between p-4 sm:p-6 min-h-[300px] lg:min-h-0 transition-colors duration-300 overflow-hidden"
          style={{ backgroundColor: stageBg }}
        >
          {/* Top view switcher */}
          <div className="flex items-center justify-between gap-2 z-10">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/85 backdrop-blur-md border border-black/5 shadow-sm">
              <button
                type="button"
                onClick={() => setStageTab('live')}
                className={`motion-pill px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 ${
                  stageTab === 'live'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <AppIcon name="play_circle" className="text-[13px]" />
                <span>
                  {template.ownProductIcon
                    ? '产品动态'
                    : template.liveDemoKind
                    ? '动态演示'
                    : '短片对比'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setStageTab('cover')}
                className={`motion-pill px-3 py-1 rounded-full text-[11px] font-semibold ${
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
              <div key={`${stageTab}-${paletteIdx}`}
                className={`motion-stage-fade w-full ${deviceMode === 'mobile' ? 'h-[calc(100%-20px)]' : 'h-full'}`}>
                {stageTab === 'live' && template.ownProductIcon ? (
                  <OwnProductCover template={template} hovered large />
                ) : stageTab === 'live' ? (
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
              {template.ownProductIcon
                ? '站长自研产品 · 右侧有功能说明与核心模块'
                : stageTab === 'live' && template.liveDemoKind
                ? '可直接在左侧点击、滑动体验交互效果'
                : stageTab === 'live'
                ? '可切换短片分镜、纸媒对比与新媒体滑屏，也支持换上本地素材'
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
                <AppIcon name="desktop_windows" className="text-[18px]" />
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
                <AppIcon name="smartphone" className="text-[18px]" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Editorial Panel */}
        <div className="lg:col-span-5 flex flex-col min-h-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200/80">
          {/* Sticky Top Header */}
          <header className="px-6 py-3 border-b border-stone-200/80 bg-[#FFFFFF] flex items-center justify-between gap-2 shrink-0">
            <span className="text-sm font-medium text-stone-500 truncate">
              {template.shortTitle}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="motion-pill inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 bg-[#FAF8F4] hover:bg-stone-100 text-stone-800 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <AppIcon name="share" className="text-[15px]" />
                <span>传播海报</span>
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="关闭详情"
                onClick={onClose}
                className="motion-pill w-8 h-8 rounded-lg hover:bg-stone-100 inline-flex items-center justify-center text-stone-500 hover:text-stone-900 shrink-0"
              >
                <AppIcon name="close" className="text-[20px]" />
              </button>
            </div>
          </header>

          {/* Hairline Chapter Anchor Navigation */}
          <nav
            aria-label="详情章节导航"
            className="px-6 border-b border-stone-200/70 bg-[#FAF8F4]/85 flex items-center gap-5 overflow-x-auto shrink-0"
          >
            {navChapters.map((chap) => {
              const active = activeAnchor === chap.id;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => handleJumpTo(chap.id)}
                  className="py-2.5 text-xs whitespace-nowrap border-b-[1.5px] transition-colors"
                  style={
                    active
                      ? { borderColor: activeAccent, color: '#1C1917', fontWeight: 600 }
                      : { borderColor: 'transparent', color: '#78716C' }
                  }
                >
                  {chap.label}
                </button>
              );
            })}
          </nav>

          {/* Scrollable Editorial Body */}
          <div
            ref={scrollContainerRef}
            className="relative flex-1 overflow-y-auto px-6 py-6 pb-20 lg:pb-8 flex flex-col gap-7 bg-[#FFFFFF]"
          >
            {/* Quiet Masthead + Title + Curator + Tagline */}
            <div className="flex flex-col gap-3">
              {(detail.issueNo || detail.readTime) && (
                <div className="flex flex-wrap items-center gap-2 text-[11px] tracking-[0.08em] uppercase text-stone-500 tabular-nums">
                  {detail.issueNo && (
                    <span className="font-semibold" style={{ color: activeAccent }}>
                      {detail.issueNo}
                    </span>
                  )}
                  {detail.issueNo && <span aria-hidden="true">·</span>}
                  <span>{detail.categoryLabel}</span>
                  {detail.readTime && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{detail.readTime}</span>
                    </>
                  )}
                </div>
              )}
              <h2
                id="tpl-detail-title"
                className="font-headline text-[23px] sm:text-[26px] leading-[1.3] font-semibold text-stone-900 tracking-[-0.01em]"
              >
                {detail.headline}
              </h2>
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <span
                  className="w-5 h-5 rounded-full text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0"
                  style={{ backgroundColor: detail.curatorColor }}
                >
                  {detail.curatorInitial}
                </span>
                <span className="font-semibold text-stone-800">{detail.curator}</span>
                {!detail.issueNo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{detail.categoryLabel}</span>
                  </>
                )}
              </div>
              <p className="text-[14px] text-stone-600 leading-[1.72] pt-0.5">{detail.tagline}</p>
              <p className="text-[11.5px] text-stone-400 tracking-wide pt-0.5">
                {[...template.tags, template.style].join(' · ')}
              </p>
            </div>

            {/* 自研产品说明 */}
            {template.ownProductIcon && (
              <section className="rounded-2xl border border-emerald-200/90 bg-emerald-50/60 p-4 flex flex-col gap-2.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white shadow-sm ring-1 ring-black/5"
                    style={{ color: template.defaultColors.accent }}
                  >
                    <OwnProductIcon kind={template.ownProductIcon || 'ai-assistant'} className="w-6 h-6" />
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className="text-sm font-bold text-stone-900">站长自研产品</span>
                    <span className="text-[11px] text-stone-500">多年 HIS / 医疗信息化实战沉淀</span>
                  </div>
                  <span className="ml-auto text-[11px] font-semibold text-emerald-700">
                    自研
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed text-stone-600">
                  这是站长多年 HIS / 医疗信息化经验沉淀下来的自研产品之一。下方是它的功能说明、核心模块与适用场景。
                </p>
              </section>
            )}

            {/* 导语金句（上下细线，无粗左边框） + 创作者手记 */}
            <section id="tpl-sec-story" className="flex flex-col gap-4">
              {detail.pullQuote && (
                <blockquote
                  className="py-4 my-0.5 text-[16px] sm:text-[17px] leading-[1.68] font-headline italic text-stone-800"
                  style={{
                    borderTop: `1px solid ${accentRule}`,
                    borderBottom: `1px solid ${accentRule}`,
                  }}
                >
                  “{detail.pullQuote}”
                </blockquote>
              )}
              <div className="flex flex-col gap-3">
                <h3 className="text-[15px] font-semibold text-stone-900">
                  {template.ownProductIcon ? '产品说明' : '创作者手记'}
                </h3>
                {detail.creatorNotes.map((note, idx) => (
                  <p
                    key={idx}
                    className={`text-[14px] leading-[1.82] text-stone-700 ${
                      isEditorial && idx === 0
                        ? 'first-letter:text-[38px] first-letter:font-headline first-letter:font-semibold first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:leading-[0.9] first-letter:text-stone-900'
                        : ''
                    }`}
                  >
                    {note}
                  </p>
                ))}
              </div>
            </section>

            {/* 亮点拆解 + 编号设计细节 */}
            <div id="tpl-sec-highlights" className="flex flex-col gap-6">
              {detail.highlights.map((hl, idx) => {
                const previewImg =
                  hl.previewIndex !== undefined ? template.secondaryImgs[hl.previewIndex] : undefined;
                return (
                  <section key={idx} className="flex flex-col gap-2">
                    <h3 className="text-[15px] font-semibold text-stone-900">{hl.heading}</h3>
                    <p className="text-[13.5px] leading-[1.78] text-stone-600">{hl.body}</p>
                    {previewImg && (
                      <figure className="mt-1.5 flex flex-col gap-1.5">
                        <div className="rounded-xl overflow-hidden border border-stone-200/80 bg-stone-50 aspect-[16/10]">
                          <img
                            src={previewImg}
                            alt={hl.caption || hl.heading}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {hl.caption && (
                          <figcaption className="text-[11px] text-stone-400">{hl.caption}</figcaption>
                        )}
                      </figure>
                    )}
                  </section>
                );
              })}

              {detail.designDetails && detail.designDetails.length > 0 && (
                <section className="flex flex-col gap-1 pt-2 border-t border-stone-200/75">
                  <h3 className="text-sm font-semibold text-stone-900 pb-1.5">
                    3 个值得留意的用心细节
                  </h3>
                  <div className="divide-y divide-stone-200/70">
                    {detail.designDetails.map((item, idx) => (
                      <div key={item.title} className="py-3 flex items-start gap-3.5">
                        <span
                          className="font-headline text-[18px] leading-tight tabular-nums shrink-0 w-7"
                          style={{ color: activeAccent }}
                        >
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="flex flex-col gap-1">
                          <span className="text-[13.5px] font-semibold text-stone-900">
                            {item.title}
                          </span>
                          <p className="text-[13px] leading-[1.7] text-stone-600">{item.why}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {detail.beyondPaper && detail.beyondPaper.length > 0 && (
                <section className="flex flex-col gap-2.5 pt-3 border-t border-stone-200/75">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-stone-900">比纸媒强在哪</h3>
                    <span className="text-[11px] text-stone-400">纸媒 / PDF vs 网页互动版</span>
                  </div>
                  <div className="rounded-2xl border border-stone-200/80 bg-[#FAF8F4] divide-y divide-stone-200/70 overflow-hidden">
                    {detail.beyondPaper.map((row) => (
                      <div key={row.dimension} className="p-3.5 flex flex-col gap-1.5">
                        <span
                          className="text-[11px] font-semibold tracking-wide"
                          style={{ color: activeAccent }}
                        >
                          {row.dimension}
                        </span>
                        <p className="text-xs leading-relaxed text-stone-500">
                          <span className="text-stone-400 mr-1.5">纸媒局限：</span>
                          {row.paper}
                        </p>
                        <p className="text-[13px] leading-relaxed text-stone-900 font-medium">
                          <span className="font-normal text-stone-500 mr-1.5">网页破局：</span>
                          {row.web}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* 专属可交互小组件 */}
            {detail.interactiveWidget && (
              <section id="tpl-sec-widget" className="pt-1">
                <TemplateInteractiveWidget
                  templateId={template.id}
                  widget={detail.interactiveWidget}
                  accent={activeAccent}
                />
              </section>
            )}

            {/* 避坑与真实资料核对 */}
            {detail.pitfalls && detail.pitfalls.length > 0 && (
              <section
                id="tpl-sec-pitfalls"
                className="rounded-2xl border border-amber-200/85 bg-[#FDF9F0] p-4 flex flex-col gap-2.5"
              >
                <h3 className="text-sm font-semibold text-stone-900">上线前与真实资料核对</h3>
                <ul className="flex flex-col gap-2">
                  {detail.pitfalls.map((tip, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-[13px] leading-[1.7] text-stone-700"
                    >
                      <span className="text-amber-700 font-semibold tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* 页面包含模块 */}
            <section className="flex flex-col gap-2.5 pt-2 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">页面包含模块</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {detail.pageModules.map((mod) => (
                  <div
                    key={mod}
                    className="flex items-center gap-1.5 text-xs text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg"
                  >
                    <AppIcon name="check_circle" className="text-[14px] text-emerald-600 shrink-0" />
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
                        <AppIcon name={added ? 'check' : 'add'} className="text-[13px]" />
                        <span>{slug}</span>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 设计 DNA 与规格说明 */}
            <dl className="flex flex-col text-xs divide-y divide-stone-200/70 border-y border-stone-200/80">
              {detail.designDna && (
                <>
                  <div className="py-2.5 flex items-start justify-between gap-4">
                    <dt className="text-stone-400 shrink-0">主色灵感</dt>
                    <dd className="text-stone-700 text-right leading-relaxed">
                      {detail.designDna.paletteInspiration}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-start justify-between gap-4">
                    <dt className="text-stone-400 shrink-0">排版节奏</dt>
                    <dd className="text-stone-700 text-right leading-relaxed">
                      {detail.designDna.typographyRhythm}
                    </dd>
                  </div>
                  <div className="py-2.5 flex items-start justify-between gap-4">
                    <dt className="text-stone-400 shrink-0">手机与长辈友好</dt>
                    <dd className="text-stone-700 text-right leading-relaxed">
                      {detail.designDna.mobileFriendliness}
                    </dd>
                  </div>
                </>
              )}
              <div className="py-2.5 flex items-start justify-between gap-4">
                <dt className="text-stone-400 shrink-0">适用人群</dt>
                <dd className="text-stone-700 text-right">{detail.audience}</dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-stone-400 shrink-0">
                  {template.ownProductIcon ? '产品状态' : '预计出稿'}
                </dt>
                <dd className="text-stone-700">
                  {template.ownProductIcon ? '自研产品 · 私有化部署' : detail.estimatedTime}
                </dd>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <dt className="text-stone-400 shrink-0">隐私与托管</dt>
                <dd className="text-stone-700">
                  {template.privacy} · {template.deploy}
                </dd>
              </div>
            </dl>

            {/* 可直接复制的同款提示词 */}
            <section id="tpl-sec-prompt" className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">同款提示词（复制给任意 AI 即可开做）</h3>
                <CopyButton
                  text={template.prompt}
                  label="复制"
                  copiedLabel="已复制"
                  trackSurface="template_detail"
                  trackItemId={template.id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-colors"
                />
              </div>
              <p className="rounded-xl bg-stone-900 text-stone-100 p-3.5 text-xs leading-relaxed font-mono">
                {template.prompt}
              </p>

              {/* New-Media Viral Share Studio CTA */}
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="mt-2 w-full rounded-xl border border-stone-200/90 bg-[#FAF8F4] hover:bg-stone-100 px-4 py-3 flex items-center justify-between gap-3 text-left transition-colors"
              >
                <div className="min-w-0">
                  <span className="block text-[13px] font-semibold text-stone-900">
                    生成 3:4 小红书封面 / 9:16 朋友圈海报
                  </span>
                  <span className="block text-[11px] text-stone-500 mt-0.5 truncate">
                    含配套图文与 15 秒短视频口播脚本，一键导出 PNG
                  </span>
                </div>
                <span
                  className="text-xs font-semibold shrink-0"
                  style={{ color: activeAccent }}
                >
                  打开 →
                </span>
              </button>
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
          </footer>
        </div>
      </div>

      <NewMediaShareSheet
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        template={template}
        detail={detail}
        accent={activeAccent}
      />
    </div>
  );
}
