import React, { useEffect, useState } from 'react';
import { AppIcon } from './AppIcon';
import { CopyButton } from './PortalUI';
import { ShaderCanvas, type ShaderKind } from './ShaderGalleryEngine';
import { DisintegrateCanvas } from './DisintegrateCanvas';
import { TransitionShowcase } from './TransitionShowcase';

interface ShaderShowcaseItem {
  id: string;
  label: string;
  name: string;
  repo: string;
  url: string;
  demoUrl?: string;
  category: 'atmosphere' | 'texture' | 'glass';
  categoryLabel: string;
  kind: ShaderKind | 'disintegrate';
  desc: string;
  installCmd: string;
  prompt: string;
}

/* 4 flagship switchable Hero visuals — zero overlap with gallery below! */
const HERO_VISUALS: ShaderShowcaseItem[] = [
  {
    id: 'disintegrate',
    label: '粒子消散',
    name: 'Vanilla Disintegrate',
    repo: 'uvarov-frontend/vanilla-disintegrate',
    url: 'https://github.com/uvarov-frontend/vanilla-disintegrate',
    demoUrl: 'https://disintegrate.uvarov.tech/zh/',
    category: 'glass',
    categoryLabel: '粒子物理',
    kind: 'disintegrate',
    desc: '经典响指级 DOM 像素粒子消散与逆向重聚效果，内置轻尘、微风、雾气与棱镜绽散四种物理预设，零框架依赖且支持减少动态模式。',
    installCmd: 'npm install vanilla-disintegrate',
    prompt: '使用 uvarov-frontend/vanilla-disintegrate 为浅色磨砂卡片添加粒子消散与逆向重聚效果，支持 dust / wind / vapor / scatter 预设切换。',
  },
  {
    id: 'mesh-breeze',
    label: '微风渐变场',
    name: 'Mesh Breeze Gradient',
    repo: 'ruucm/shadergradient',
    url: 'https://github.com/ruucm/shadergradient',
    category: 'atmosphere',
    categoryLabel: '动态背景',
    kind: 'mesh-breeze',
    desc: '柔和呼吸感四点渐变网格，融合雾白、冰川蓝、钴蓝与薄荷青，可直接用作 SaaS 官网与产品发布页首屏背景。',
    installCmd: 'npm install shadergradient',
    prompt: '参考 ruucm/shadergradient 用 GLSL 实现四色柔和呼吸渐变背景（雾白 / 天青 / 钴蓝 / 薄荷青），搭配细微胶片颗粒防色带。',
  },
  {
    id: 'sunlit-caustics',
    label: '晴空波光',
    name: 'Sunlit Water Caustics',
    repo: 'paper-design/shaders',
    url: 'https://github.com/paper-design/shaders',
    category: 'texture',
    categoryLabel: '光影纹理',
    kind: 'sunlit-caustics',
    desc: '澄澈晴空下的瓷白与冰蓝水波焦散纹理，温和通透不抢文字焦点，适合高端品牌站、文档站与极简落地页背景。',
    installCmd: 'npm install @paper-design/shaders-react',
    prompt: '参考 paper-design/shaders 用多层旋转正弦波合成浅瓷白与冰蓝调的晴空水波焦散光网背景。',
  },
  {
    id: 'ink-marble',
    label: '云母流金',
    name: 'Pearl & Gold Marbling',
    repo: 'pbakaus/radiant',
    url: 'https://github.com/pbakaus/radiant',
    category: 'texture',
    categoryLabel: '光影纹理',
    kind: 'ink-marble',
    desc: '珍珠象牙白、雾蓝与细密流金脉络在流体扭曲中缓缓晕染，适合设计师作品集、画廊与文化品牌页头图。',
    installCmd: 'git clone https://github.com/pbakaus/radiant.git',
    prompt: '用多层 FBM 域扭曲合成珍珠白、靛蓝与细金脉络交融的温润云母大理石动态背景。',
  },
];

/* 6 strictly distinct website-ready GLSL background shaders (clean 3×2 grid, ZERO overlap with Hero!) */
const GALLERY_SHADERS: ShaderShowcaseItem[] = [
  {
    id: 'mist-silk',
    label: '晨雾丝绸',
    name: 'Domain-Warped Mist Silk',
    repo: 'pmndrs/react-three-fiber',
    url: 'https://github.com/pmndrs/react-three-fiber',
    category: 'atmosphere',
    categoryLabel: '动态背景',
    kind: 'mist-silk',
    desc: '云白、冰川蓝、灰蓝与淡香槟色交织出的丝绸褶皱流动感，像苹果与 Linear 官网那样高级且不刺眼。',
    installCmd: 'npm install @react-three/fiber three',
    prompt: '用多层 FBM domain warping 实现浅色晨雾丝绸动态背景，融合云白、冰川蓝与香槟高光并支持鼠标轻柔扰动。',
  },
  {
    id: 'glacier-aurora',
    label: '冰川极光',
    name: 'Nordic Glacier Aurora',
    repo: 'leisurelyleon/aurora',
    url: 'https://github.com/leisurelyleon/aurora',
    category: 'atmosphere',
    categoryLabel: '动态背景',
    kind: 'glacier-aurora',
    desc: '低饱和北欧冰川蓝与柔和薄荷光幕渐变，既有呼吸氛围又不会喧宾夺主，可直接在上方叠加白色大标题。',
    installCmd: 'git clone https://github.com/leisurelyleon/aurora.git',
    prompt: '参考 leisurelyleon/aurora 实现低饱和北欧灰蓝与青雾色三层柔和极光帷幕背景。',
  },
  {
    id: 'topo-paper',
    label: '素纸等高线',
    name: 'Alabaster Topo Lines',
    repo: 'hughsk/glsl-noise',
    url: 'https://github.com/hughsk/glsl-noise',
    category: 'texture',
    categoryLabel: '光影纹理',
    kind: 'topo-paper',
    desc: '温润素白纸面上缓缓起伏的灰蓝与钴蓝等高线，极适合建筑、工程、咨询与数据产品官网背景。',
    installCmd: 'npm install glsl-noise',
    prompt: '对 FBM 噪声标量场取主次等高线，渲染素白雾纸底色与钴蓝/石板灰动态地形等高线纹理。',
  },
  {
    id: 'frosted-bokeh',
    label: '柔光焦外斑',
    name: 'Frosted Lens Bokeh',
    repo: 'tengbao/vanta',
    url: 'https://github.com/tengbao/vanta',
    category: 'glass',
    categoryLabel: '光学玻璃',
    kind: 'frosted-bokeh',
    desc: '半透明天蓝、薄荷与暖香槟色光学虚化光斑在雾白底色上缓慢漂浮，适合登录页与引导卡片背景。',
    installCmd: 'npm install vanta three',
    prompt: '用 GLSL 绘制 7 枚边缘带柔白光圈的半透明浅色光学虚化光斑，随鼠标产生柔和视差。',
  },
  {
    id: 'pearl-chrome',
    label: '珍珠液态银',
    name: 'Liquid Pearl Metaballs',
    repo: 'oframe/ogl',
    url: 'https://github.com/oframe/ogl',
    category: 'glass',
    categoryLabel: '光学玻璃',
    kind: 'pearl-chrome',
    desc: '浅灰雾面上的液态珍珠银融合水滴，自带细腻菲涅耳青蓝反光与鼠标磁吸跟随，适合科技硬件官网。',
    installCmd: 'npm install ogl',
    prompt: '用 WebGL 隐式曲面 Metaballs 计算法线与 Fresnel 边缘反射，渲染浅色雾面上的珍珠银液态融合球。',
  },
  {
    id: 'obsidian-silk',
    label: '曜石暗光幕',
    name: 'Midnight Slate Silk',
    repo: 'patriciogonzalezvivo/lygia',
    url: 'https://github.com/patriciogonzalezvivo/lygia',
    category: 'atmosphere',
    categoryLabel: '动态背景',
    kind: 'obsidian-silk',
    desc: '全页唯一克制保留的深色建站底幕：午夜石板蓝叠合低饱和青碧丝光，适合深色页脚与夜间模式头图。',
    installCmd: 'git clone https://github.com/patriciogonzalezvivo/lygia.git',
    prompt: '用 FBM 域扭曲合成低饱和午夜石板蓝与暗青丝光背景，边缘点缀柔和银蓝高光。',
  },
];

const SHADER_FILTERS: { id: 'all' | ShaderShowcaseItem['category']; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'atmosphere', label: '动态背景' },
  { id: 'texture', label: '光影纹理' },
  { id: 'glass', label: '光学玻璃' },
];

export function SkillsVfxShowcase({
  onJumpToCatalog,
  onJumpToVerified,
  onJumpToOptical,
}: {
  onJumpToCatalog: () => void;
  onJumpToVerified: () => void;
  onJumpToOptical: () => void;
}) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [cat, setCat] = useState<'all' | ShaderShowcaseItem['category']>('all');
  const [detailItem, setDetailItem] = useState<ShaderShowcaseItem | null>(null);

  useEffect(() => {
    if (!detailItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDetailItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailItem]);

  const activeHero = HERO_VISUALS[heroIdx] ?? HERO_VISUALS[0];
  const visibleShaders =
    cat === 'all' ? GALLERY_SHADERS : GALLERY_SHADERS.filter((s) => s.category === cat);

  return (
    <div className="flex flex-col gap-8">
      {/* === 1. UNIFIED LIGHT EDITORIAL SPLIT HERO === */}
      <section className="rounded-3xl bg-white/88 backdrop-blur-md border border-slate-200/85 shadow-[0_6px_30px_rgba(15,23,42,0.05)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left: Calm, airy editorial hierarchy matching FreeLLM's Home & Models pages */}
        <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-medium text-light-secondary">建站视觉与转场库</span>
              <span aria-hidden="true">·</span>
              <span>开源可直接复用</span>
            </div>

            <h1 className="font-headline text-3xl sm:text-[2.35rem] leading-[1.18] text-slate-900 tracking-tight text-balance">
              好看、克制、真正适合建站的网页变化
            </h1>

            <p className="text-sm text-slate-600 leading-relaxed max-w-[42ch]">
              精选适合官网首屏、页面切换与交互反馈的开源视觉效果。卡片外只看效果与名称，点「详情」再复制源码与提示词。
            </p>
          </div>

          <div className="flex flex-col gap-4">
            {/* Switchable flagship visual tabs */}
            <div
              role="tablist"
              aria-label="切换首屏动态演示"
              className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-slate-100/90 w-fit"
            >
              {HERO_VISUALS.map((s, idx) => {
                const active = idx === heroIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setHeroIdx(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => setDetailItem(activeHero)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-light-primary text-white text-xs font-medium hover:bg-light-primary-container transition-colors whitespace-nowrap"
              >
                <span>查看当前详情</span>
                <span aria-hidden="true">→</span>
              </button>
              <div className="flex items-center gap-3 text-xs text-slate-600">
                <button
                  type="button"
                  onClick={onJumpToOptical}
                  className="hover:text-light-primary transition-colors whitespace-nowrap"
                >
                  光学舞台
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={onJumpToCatalog}
                  className="hover:text-light-primary transition-colors whitespace-nowrap"
                >
                  动效积木
                </button>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button
                  type="button"
                  onClick={onJumpToVerified}
                  className="hover:text-light-primary transition-colors whitespace-nowrap"
                >
                  技能合集
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Matching-height crisp interactive live canvas */}
        <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[340px] lg:min-h-[380px] border-t lg:border-t-0 lg:border-l border-slate-200/70 overflow-hidden bg-[#EAF3F7]">
          {activeHero.kind === 'disintegrate' ? (
            <DisintegrateCanvas />
          ) : (
            <ShaderCanvas key={activeHero.id} kind={activeHero.kind} />
          )}
        </div>
      </section>

      {/* === 2. 6 WEBSITE-READY OPEN-SOURCE TRANSITIONS === */}
      <TransitionShowcase />

      {/* === 3. 6 SERENE WEBSITE-READY GLSL BACKGROUND SHADERS === */}
      <section className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-headline text-xl sm:text-2xl text-slate-900 tracking-tight">
              建站动态背景
            </h2>
            <span className="text-xs text-slate-500">6 款 · 柔光耐看不刺眼</span>
          </div>

          <div
            role="tablist"
            aria-label="动态背景分类"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-white/85 border border-slate-200/85"
          >
            {SHADER_FILTERS.map((f) => {
              const active = cat === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCat(f.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleShaders.map((item) => (
            <article
              key={item.id}
              className="group rounded-2xl bg-white/92 backdrop-blur-md border border-slate-200/85 overflow-hidden shadow-[0_2px_14px_rgba(15,23,42,0.04)] hover:shadow-[0_14px_30px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className="h-52 sm:h-56 overflow-hidden">
                {item.kind === 'disintegrate' ? (
                  <DisintegrateCanvas compact />
                ) : (
                  <ShaderCanvas kind={item.kind} />
                )}
              </div>
              <div className="px-4 py-2.5 border-t border-slate-100 bg-white flex items-center justify-between gap-2">
                <span className="text-[13px] font-medium text-slate-900 truncate">
                  {item.label}
                </span>
                <button
                  type="button"
                  onClick={() => setDetailItem(item)}
                  className="px-3 py-1 rounded-full bg-slate-100 hover:bg-light-primary hover:text-white text-[11px] font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors"
                >
                  详情
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* === MATCHING LIGHT DETAIL MODAL === */}
      {detailItem && (
        <div
          className="fixed inset-0 z-[70] bg-slate-900/45 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={detailItem.label}
          onClick={() => setDetailItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl bg-white text-slate-900 border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="h-[260px] sm:h-[320px] border-b border-slate-100">
              {detailItem.kind === 'disintegrate' ? (
                <DisintegrateCanvas autoLoop />
              ) : (
                <ShaderCanvas key={detailItem.id} kind={detailItem.kind} />
              )}
            </div>
            <div className="p-5 sm:p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono text-light-secondary truncate">{detailItem.repo}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{detailItem.categoryLabel}</span>
                  </div>
                  <h3 className="font-headline text-2xl text-slate-900 mt-1">
                    {detailItem.label} · {detailItem.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600"
                  aria-label="关闭详情"
                >
                  <AppIcon name="close" className="text-[18px]" />
                </button>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{detailItem.desc}</p>

              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 font-mono text-xs text-slate-800 overflow-x-auto">
                {detailItem.installCmd}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CopyButton
                    text={detailItem.installCmd}
                    label="复制安装命令"
                    copiedLabel="已复制"
                    icon="terminal"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-light-primary text-white text-xs font-medium hover:bg-light-primary-container transition-colors"
                  />
                  <CopyButton
                    text={detailItem.prompt}
                    label="复制提示词"
                    copiedLabel="已复制"
                    icon="content_copy"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium transition-colors"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {detailItem.demoUrl && (
                    <a
                      href={detailItem.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-light-secondary hover:underline"
                    >
                      <span>在线工坊</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <a
                    href={detailItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-light-primary hover:underline"
                  >
                    <span>打开 GitHub 源码</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
