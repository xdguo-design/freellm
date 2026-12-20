import React, { useMemo, useState } from 'react';
import { isSafeExternalUrl, type MediaType, type WeChatLinkEntry } from '../lib/firebase';
import { EditorialCover } from './EditorialCover';
import { assignUniqueCovers } from '../utils/mediaRegistry';

const MEDIA_LABELS: Record<MediaType, { label: string; actionText: string }> = {
  article: {
    label: '我的公众号文章',
    actionText: '阅读公众号原文',
  },
  image: {
    label: '公众号图片素材',
    actionText: '查看原图链接',
  },
  video: {
    label: '公众号视频',
    actionText: '观看公众号视频',
  },
  tool: {
    label: '工具 / 参考外链',
    actionText: '打开链接',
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
  preferredPhotos,
}: {
  id?: string;
  title: string;
  subtitle?: string;
  links: WeChatLinkEntry[];
  searchQuery: string;
  onOpenPoolManager?: () => void;
  emptyHint?: string;
  preferredPhotos?: Record<string, string>;
}) {
  const [mediaFilter, setMediaFilter] = useState<'all' | MediaType>('all');
  const q = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    return links.filter((item) => {
      const mediaOk = mediaFilter === 'all' || item.mediaType === mediaFilter;
      const searchOk =
        !q ||
        `${item.title} ${item.summary} ${item.sourceAccount} ${item.tags.join(' ')} ${item.subMenu}`
          .toLowerCase()
          .includes(q);
      return mediaOk && searchOk;
    });
  }, [links, mediaFilter, q]);

  // Mathematically guarantee zero duplicate cover images or SVG motifs across the entire grid
  const coverMap = useMemo(
    () =>
      assignUniqueCovers(
        filtered.map((item) => ({
          id: item.id,
          title: item.title,
          coverImage: item.coverImage,
          sourceAccount: item.sourceAccount,
          categoryLabel: item.tags[0] || item.sourceAccount,
        })),
        preferredPhotos
      ),
    [filtered, preferredPhotos]
  );

  return (
    <section id={id} aria-label={title} className="flex flex-col gap-4 scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-2.5">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              {title}
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
              {filtered.length} 条
            </span>
          </div>
          {subtitle && (
            <p className="font-body text-body-sm text-light-on-surface-variant">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="tablist" aria-label="素材类型筛选" className="flex items-center gap-1">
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
                  className={`px-2.5 py-1 rounded font-label text-label-md transition-colors whitespace-nowrap ${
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
          {onOpenPoolManager && (
            <button
              type="button"
              onClick={onOpenPoolManager}
              className="inline-flex items-center gap-1 px-3 py-1 rounded border border-light-secondary bg-light-secondary-container/40 text-light-on-secondary-container hover:bg-light-secondary-container font-label text-label-md whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                add_link
              </span>
              <span>新增我的公众号链接</span>
            </button>
          )}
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
                {emptyHint || '当前筛选条件下暂无已发布的公众号内容'}
              </span>
              {onOpenPoolManager && (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  将您自己公众号的文章、封面原图或视频链接粘贴到「公众号链接池」，即可优先展示并替换默认扩展卡片。
                </span>
              )}
            </div>
          </div>
          {onOpenPoolManager && (
            <button
              type="button"
              onClick={onOpenPoolManager}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md shrink-0"
            >
              打开采集台
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filtered.map((item) => {
            const meta = MEDIA_LABELS[item.mediaType] || MEDIA_LABELS.article;
            const hasValidHref = isSafeExternalUrl(item.url);
            const assignedCover = coverMap.get(item.id)!;
            return (
              <article
                key={item.id}
                className="h-full flex flex-col justify-between rounded-lg overflow-hidden bg-light-surface-container-lowest border border-light-outline-variant/85 hover:border-light-primary/60 transition-colors"
              >
                <div>
                  {hasValidHref ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block relative overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <EditorialCover
                        cover={assignedCover}
                        alt={item.title}
                        className="w-full aspect-video object-cover group-hover:scale-[1.03] transition-transform duration-300"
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
                  ) : (
                    <div className="block relative overflow-hidden border-b border-light-outline-variant/75 bg-[#0B111A]">
                      <EditorialCover
                        cover={assignedCover}
                        alt={item.title}
                        className="w-full aspect-video object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5 flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-3">
                      {hasValidHref ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-title text-title-md text-light-on-surface hover:text-light-primary line-clamp-1 min-w-0"
                        >
                          {item.title}
                        </a>
                      ) : (
                        <span className="font-title text-title-md text-light-on-surface line-clamp-1 min-w-0">
                          {item.title}
                        </span>
                      )}
                      <span className="font-mono text-[11px] text-light-secondary shrink-0 whitespace-nowrap">
                        {item.sourceAccount}
                      </span>
                    </div>

                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-1">
                      {item.summary || meta.label}
                    </p>
                  </div>
                </div>

                <footer className="flex items-center justify-between px-5 py-3 bg-light-surface-container-low/45 border-t border-light-outline-variant/75 gap-2">
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {item.createdAtIso.slice(0, 10)}
                  </span>
                  {hasValidHref ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline whitespace-nowrap"
                    >
                      <span>{meta.actionText}</span>
                      <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  ) : (
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      暂未关联原文链接
                    </span>
                  )}
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
