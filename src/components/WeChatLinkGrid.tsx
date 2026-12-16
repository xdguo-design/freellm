import React, { useState } from 'react';
import { isSafeExternalUrl, type MediaType, type WeChatLinkEntry } from '../lib/firebase';
import { ResilientImage } from './PortalUI';
import { IMAGES } from '../data/portalData';

const MEDIA_LABELS: Record<MediaType, { label: string; icon: string; badgeClass: string }> = {
  article: {
    label: '公众号文章',
    icon: 'article',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  image: {
    label: '公众号图片',
    icon: 'image',
    badgeClass: 'bg-light-surface-variant text-light-on-surface-variant',
  },
  video: {
    label: '公众号视频',
    icon: 'smart_display',
    badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container',
  },
  tool: {
    label: '工具 / 链接',
    icon: 'link',
    badgeClass: 'bg-light-surface-container-high text-light-on-surface',
  },
};

export function WeChatLinkGrid({
  id,
  title,
  subtitle,
  links,
  searchQuery,
  onOpenPoolManager,
  emptyHint,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  links: WeChatLinkEntry[];
  searchQuery: string;
  onOpenPoolManager: () => void;
  emptyHint?: string;
}) {
  const [mediaFilter, setMediaFilter] = useState<'all' | MediaType>('all');
  const q = searchQuery.trim().toLowerCase();

  const filtered = links.filter((item) => {
    const mediaOk = mediaFilter === 'all' || item.mediaType === mediaFilter;
    const searchOk =
      !q ||
      `${item.title} ${item.summary} ${item.sourceAccount} ${item.tags.join(' ')} ${item.subMenu}`
        .toLowerCase()
        .includes(q);
    return mediaOk && searchOk;
  });

  return (
    <section id={id} aria-label={title} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-2.5">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              {title}
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm tabular-nums">
              {filtered.length} 条
            </span>
          </div>
          {subtitle && (
            <p className="font-body text-body-sm text-light-on-surface-variant">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="素材类型筛选" className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: '全部' },
                { id: 'article', label: '文章' },
                { id: 'image', label: '图片' },
                { id: 'video', label: '视频' },
                { id: 'tool', label: '外链' },
              ] as const
            ).map((tab) => {
              const active = mediaFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMediaFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-full font-label text-label-md transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onOpenPoolManager}
            className="inline-flex items-center gap-1 px-3 py-1 rounded border border-light-secondary bg-light-secondary-container/40 text-light-on-secondary-container hover:bg-light-secondary-container font-label text-label-md"
          >
            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
              add_link
            </span>
            <span>新增公众号链接</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 rounded-md bg-light-surface-container-lowest border border-dashed border-light-outline-variant flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span
              className="material-symbols-outlined text-headline-md text-light-secondary"
              aria-hidden="true"
            >
              rss_feed
            </span>
            <div className="flex flex-col">
              <span className="font-title text-title-sm text-light-on-surface">
                {emptyHint || '当前筛选条件下暂无自定义公众号链接'}
              </span>
              <span className="font-body text-body-sm text-light-on-surface-variant">
                文章、图片或视频先上传到微信公众号，复制链接粘贴到「公众号链接池」即可即时上线。
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPoolManager}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md shrink-0"
          >
            打开采集台
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filtered.map((item) => {
            const meta = MEDIA_LABELS[item.mediaType] || MEDIA_LABELS.article;
            const validHref = isSafeExternalUrl(item.url) ? item.url : '#';
            const coverSrc = item.coverImage || IMAGES.heroOntology;
            return (
              <article
                key={item.id}
                className="h-full flex flex-col justify-between gap-3.5 p-4 lg:p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm hover:border-light-primary/60 transition-colors"
              >
                <div className="flex flex-col gap-3">
                  <a
                    href={validHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block relative overflow-hidden rounded border border-light-outline-variant group"
                  >
                    <ResilientImage
                      src={coverSrc}
                      alt={item.title}
                      fallbackLabel={item.sourceAccount}
                      className="w-full h-36 object-cover group-hover:scale-[1.02] transition-transform"
                    />
                    {item.mediaType === 'video' && (
                      <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-dark-surface-container-lowest/85 text-dark-on-surface font-mono text-label-sm">
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          play_circle
                        </span>
                        视频直达
                      </span>
                    )}
                  </a>

                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm ${meta.badgeClass}`}
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        {meta.icon}
                      </span>
                      {meta.label}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                      {item.sourceAccount}
                    </span>
                  </div>

                  <a
                    href={validHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-title text-title-md text-light-on-surface hover:text-light-primary text-balance line-clamp-2"
                  >
                    {item.title}
                  </a>

                  {item.summary && (
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                      {item.summary}
                    </p>
                  )}

                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.tags.slice(0, 4).map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant gap-2">
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {item.createdAtIso.slice(0, 10)}
                  </span>
                  <a
                    href={validHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
                  >
                    <span>
                      {item.mediaType === 'video'
                        ? '观看公众号视频'
                        : item.mediaType === 'image'
                        ? '查看原图链接'
                        : '阅读公众号原文'}
                    </span>
                    <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
