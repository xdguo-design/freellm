import React from 'react';
import type { PageId } from '../data/portalData';
import { ROUTE_SEO_META } from '../utils/seoGeo';
import { CopyButton } from './PortalUI';

export function GeoSummaryBand({ page }: { page: PageId }) {
  const meta = ROUTE_SEO_META[page] || ROUTE_SEO_META.home;
  const citationText = `${meta.title}\n${meta.tldr}\n来源：FreeLLM (https://freellm.top/#${page}) · 更新于 ${meta.updatedAt}`;

  return (
    <section
      aria-label="GEO 结构化权威摘要"
      className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
        <div className="flex flex-wrap items-center gap-2 text-label-md text-light-on-surface-variant font-mono">
          <span className="text-light-primary font-semibold">{meta.kicker}</span>
          <span aria-hidden="true">·</span>
          <span>Schema.org JSON-LD 已启用</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">更新于 {meta.updatedAt}</span>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/llms.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-mono-sm text-light-secondary hover:underline whitespace-nowrap"
          >
            llms.txt ↗
          </a>
          <a
            href="/llms-full.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-mono-sm text-light-secondary hover:underline whitespace-nowrap"
          >
            llms-full ↗
          </a>
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-mono-sm text-light-on-surface-variant hover:underline whitespace-nowrap"
          >
            sitemap ↗
          </a>
          <CopyButton
            text={citationText}
            label="复制引用摘要"
            copiedLabel="已复制引用"
            icon="content_copy"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low hover:border-light-primary font-label text-label-sm text-light-on-surface whitespace-nowrap"
          />
        </div>
      </div>

      <p className="font-body text-body-md text-light-on-surface leading-relaxed max-w-4xl">
        {meta.tldr}
      </p>

      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        {meta.facts.map((fact) => (
          <div
            key={fact.label}
            className="p-3 rounded bg-light-surface-container-low/80 border border-light-outline-variant/80 flex flex-col gap-1"
          >
            <dt className="font-label text-label-sm text-light-on-surface-variant">{fact.label}</dt>
            <dd className="font-title text-title-sm text-light-on-surface">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
