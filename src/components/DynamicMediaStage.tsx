import React, { useEffect, useRef, useState } from 'react';
import type { SjTemplate } from '../data/sjGalleryData';
import { getTemplateDetail } from '../data/sjTemplateDetails';

const SCENE_DURATION_MS = 4200;

export function DynamicMediaStage({
  template,
  deviceMode,
  accent,
}: {
  template: SjTemplate;
  deviceMode: 'desktop' | 'mobile';
  accent: string;
}) {
  const detail = getTemplateDetail(template);
  const mobile = deviceMode === 'mobile';
  const [stageMode, setStageMode] = useState<'reel' | 'compare' | 'feed'>('reel');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [compareSide, setCompareSide] = useState<'web' | 'paper'>('web');
  const [localMedia, setLocalMedia] = useState<{ url: string; kind: 'image' | 'video'; name: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Build authentic documentary reel scenes from template's own images + copy
  const uniqueImgs = Array.from(new Set([template.img, ...template.secondaryImgs].filter(Boolean)));
  const scenes = [
    {
      img: uniqueImgs[0] || template.img,
      chapter: '01 首屏定调',
      caption: detail.pullQuote || detail.tagline,
      origin: 'origin-center',
    },
    {
      img: uniqueImgs[1] || uniqueImgs[0] || template.img,
      chapter: '02 网页亮点',
      caption: detail.designDetails?.[0]?.title
        ? `${detail.designDetails[0].title}——${detail.designDetails[0].why}`
        : template.featureLabel,
      origin: 'origin-left',
    },
    {
      img: uniqueImgs[2] || uniqueImgs[1] || uniqueImgs[0] || template.img,
      chapter: '03 传播与转化',
      caption: detail.shareKit?.hook || `${template.style} · ${template.privacy} · 支持一键导出传播海报`,
      origin: 'origin-right',
    },
  ];

  useEffect(() => {
    setSceneIdx(0);
    setProgress(0);
    setStageMode('reel');
    setCompareSide('web');
  }, [template.id]);

  useEffect(() => {
    return () => {
      if (localMedia?.url) URL.revokeObjectURL(localMedia.url);
    };
  }, [localMedia]);

  useEffect(() => {
    if (stageMode !== 'reel' || !playing || localMedia) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const tick = 80;
    const step = (tick / SCENE_DURATION_MS) * 100;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          setSceneIdx((s) => (s + 1) % scenes.length);
          return 0;
        }
        return prev + step;
      });
    }, tick);
    return () => window.clearInterval(id);
  }, [stageMode, playing, localMedia, scenes.length]);

  const handleLocalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const kind = file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : null;
    if (!kind) return;
    if (localMedia?.url) URL.revokeObjectURL(localMedia.url);
    setLocalMedia({ url: URL.createObjectURL(file), kind, name: file.name });
    setStageMode('reel');
    e.target.value = '';
  };

  const currentScene = scenes[sceneIdx] ?? scenes[0];

  return (
    <div className="w-full h-full flex flex-col bg-[#141311] text-white rounded-xl overflow-hidden">
      {/* Compact top mode switcher */}
      <div className="px-3 py-2 bg-[#1A1816] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="inline-flex items-center gap-0.5 rounded-lg bg-white/10 p-0.5 text-[10.5px]">
          {(
            [
              { id: 'reel', label: '短片分镜' },
              { id: 'compare', label: '纸媒 vs 网页' },
              { id: 'feed', label: '新媒体滑屏' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setStageMode(m.id)}
              className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                stageMode === m.id ? 'bg-white text-stone-900 font-semibold' : 'text-white/75 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          className="hidden"
          onChange={handleLocalFile}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="text-[10px] text-amber-200 hover:text-white underline underline-offset-2 whitespace-nowrap"
        >
          {localMedia ? '更换我的素材' : '换上我的图 / 视频'}
        </button>
      </div>

      {/* Mode 1: Multi-scene Documentary Reel */}
      {stageMode === 'reel' && (
        <div className="relative flex-1 min-h-0 overflow-hidden bg-stone-950">
          {localMedia?.kind === 'video' ? (
            <video src={localMedia.url} controls playsInline className="w-full h-full object-cover" />
          ) : (
            <img
              key={localMedia?.url || `${template.id}-${sceneIdx}`}
              src={localMedia?.url || currentScene.img}
              alt={template.title}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover transition-transform duration-[4200ms] ease-linear ${
                playing && !localMedia ? 'scale-[1.06]' : 'scale-100'
              } ${currentScene.origin}`}
            />
          )}

          {/* Soft cinematic bottom gradient for crisp subtitles */}
          {localMedia?.kind !== 'video' && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/88 via-black/48 to-transparent" />
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 text-[10px]">
                <span className="px-2.5 py-1 rounded bg-black/50 backdrop-blur-sm text-white/95 font-medium tabular-nums">
                  {localMedia ? `本地预览 · ${localMedia.name}` : `${detail.issueNo || 'FEATURE'} · ${currentScene.chapter}`}
                </span>
                {!localMedia && (
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="px-2.5 py-1 rounded bg-black/55 hover:bg-black/75 backdrop-blur-sm text-white font-semibold transition-colors"
                  >
                    {playing ? '暂停' : '继续播放'}
                  </button>
                )}
              </div>

              <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-amber-200">
                    {template.shortTitle} · {detail.categoryLabel}
                  </span>
                  <p className={`${mobile ? 'text-xs' : 'text-[13.5px]'} leading-relaxed text-white font-medium line-clamp-3`}>
                    {currentScene.caption}
                  </p>
                </div>

                {localMedia ? (
                  <button
                    type="button"
                    onClick={() => {
                      URL.revokeObjectURL(localMedia.url);
                      setLocalMedia(null);
                    }}
                    className="self-start text-[10.5px] text-amber-200 hover:text-white underline underline-offset-2"
                  >
                    恢复模板默认画面
                  </button>
                ) : (
                  <div className="grid grid-cols-3 gap-1.5 pt-0.5">
                    {scenes.map((s, idx) => {
                      const fill = idx < sceneIdx ? 100 : idx === sceneIdx ? progress : 0;
                      return (
                        <button
                          key={s.chapter}
                          type="button"
                          onClick={() => {
                            setSceneIdx(idx);
                            setProgress(0);
                          }}
                          className="flex flex-col gap-1 text-left group"
                        >
                          <div className="h-1 w-full rounded-full bg-white/30 overflow-hidden">
                            <span
                              className="block h-full transition-[width] duration-75"
                              style={{ width: `${fill}%`, backgroundColor: accent || '#F59E0B' }}
                            />
                          </div>
                          <span
                            className={`text-[9.5px] truncate ${
                              idx === sceneIdx ? 'text-white font-semibold' : 'text-white/60 group-hover:text-white/90'
                            }`}
                          >
                            {s.chapter}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Mode 2: Beyond Paper Side-by-Side Comparison */}
      {stageMode === 'compare' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#FAF8F4] text-stone-900 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200">
            <div>
              <h4 className="font-headline text-base sm:text-lg font-semibold text-stone-900">
                纸媒 / PDF 做不到的地方
              </h4>
              <p className="text-[11px] text-stone-500 mt-0.5">
                同一个「{template.shortTitle}」，换一种媒介，传播力和体验差在哪里
              </p>
            </div>
            {mobile && (
              <div className="inline-flex rounded-md border border-stone-200 bg-white p-0.5 text-[10.5px]">
                <button
                  type="button"
                  onClick={() => setCompareSide('paper')}
                  className={`px-2 py-0.5 rounded ${compareSide === 'paper' ? 'bg-stone-800 text-white' : 'text-stone-500'}`}
                >
                  传统纸媒
                </button>
                <button
                  type="button"
                  onClick={() => setCompareSide('web')}
                  className="px-2 py-0.5 rounded"
                  style={compareSide === 'web' ? { backgroundColor: accent, color: '#fff' } : { color: '#78716C' }}
                >
                  互动网页
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {(detail.beyondPaper || []).map((row) => (
              <div
                key={row.dimension}
                className="rounded-xl border border-stone-200/80 bg-white p-3 flex flex-col gap-2"
              >
                <span className="text-[11px] font-semibold text-stone-500 tracking-wide">
                  {row.dimension}
                </span>
                <div className={`grid gap-2 ${mobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
                  {(!mobile || compareSide === 'paper') && (
                    <div className="rounded-lg bg-stone-100/80 px-3 py-2 text-xs leading-relaxed text-stone-500">
                      <span className="block text-[10px] text-stone-400 mb-0.5">传统纸媒 / 长文字</span>
                      {row.paper}
                    </div>
                  )}
                  {(!mobile || compareSide === 'web') && (
                    <div
                      className="rounded-lg px-3 py-2 text-xs leading-relaxed text-stone-900 font-medium border"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.9)',
                        borderColor: accent,
                      }}
                    >
                      <span className="block text-[10px] mb-0.5 font-semibold" style={{ color: accent }}>
                        网页新媒体方案
                      </span>
                      {row.web}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mode 3: Social Feed Preview (How it looks shared on Xiaohongshu / Moments) */}
      {stageMode === 'feed' && (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-[#F2EFE9] text-stone-900 flex items-start justify-center">
          <article className="w-full max-w-[330px] rounded-2xl overflow-hidden bg-white border border-stone-200 shadow-lg flex flex-col">
            <div className="relative aspect-[4/3] overflow-hidden bg-stone-900">
              <img
                src={template.img}
                alt={template.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <span
                className="absolute bottom-2.5 left-3 text-[10px] font-semibold px-2 py-0.5 rounded text-white"
                style={{ backgroundColor: accent }}
              >
                {detail.issueNo || '精选特辑'}
              </span>
            </div>
            <div className="p-3.5 flex flex-col gap-2">
              <h4 className="font-headline text-[15px] font-semibold leading-snug text-stone-900">
                {detail.shareKit?.hook || detail.headline}
              </h4>
              <p className="text-[11.5px] leading-relaxed text-stone-600">
                “{detail.pullQuote || detail.tagline}”
              </p>
              <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[10px] text-stone-400">
                <span className="truncate">{detail.shareKit?.hashtags.slice(0, 3).join(' ')}</span>
                <span className="shrink-0 font-medium text-stone-600">互动预览</span>
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
