import React, { useEffect, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { CopyButton } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import type { WeChatLinkEntry } from '../lib/firebase';

type OfferFilter = 'all' | 'api' | 'open' | 'coding' | 'china';

export function ModelsView({
  searchQuery,
  activeSubMenu,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager: () => void;
}) {
  const [catFilter, setCatFilter] = useState<OfferFilter>('all');

  useEffect(() => {
    if (activeSubMenu === 'all-offers') setCatFilter('all');
    else if (activeSubMenu === 'free-api') setCatFilter('api');
    else if (activeSubMenu === 'china-api') setCatFilter('china');
    else if (activeSubMenu === 'open-weights') setCatFilter('open');
  }, [activeSubMenu]);

  const q = searchQuery.trim().toLowerCase();

  const filteredOffers = freellmData.offers.filter((o) => {
    const typeList = [...o.types, o.productType].map((x) => x.toLowerCase());
    const region = `${o.originCountry} ${o.availability} ${o.access}`.toLowerCase();
    const catOk =
      catFilter === 'all' ||
      (catFilter === 'api' && typeList.some((t) => t.includes('api'))) ||
      (catFilter === 'open' &&
        (typeList.some((t) => t.includes('open') || t.includes('weight')) ||
          o.name.toLowerCase().includes('open') ||
          o.model.toLowerCase().includes('qwen') ||
          o.model.toLowerCase().includes('deepseek') ||
          o.model.toLowerCase().includes('llama'))) ||
      (catFilter === 'coding' &&
        `${o.name} ${o.freeSummary} ${o.why} ${o.productType}`.toLowerCase().match(/code|ide|coding|编程|cursor|cli/)) ||
      (catFilter === 'china' &&
        (region.includes('china') || region.includes('cn') || region.includes('国内') || region.includes('中国')));

    const searchOk =
      !q ||
      `${o.name} ${o.provider} ${o.model} ${o.freeSummary} ${o.why} ${o.access}`
        .toLowerCase()
        .includes(q);
    return catOk && searchOk;
  });

  const filteredCurated = freellmData.curatedModels.filter((m) => {
    const regionOk =
      catFilter !== 'china' ||
      m.accessRegion.toLowerCase().includes('china') ||
      m.provider.toLowerCase().includes('zhipu') ||
      m.provider.toLowerCase().includes('intern') ||
      m.provider.toLowerCase().includes('aliyun') ||
      m.provider.toLowerCase().includes('silicon');
    const searchOk =
      !q ||
      `${m.model} ${m.provider} ${m.note} ${m.accessEndpoint} ${m.modality.join(' ')}`
        .toLowerCase()
        .includes(q);
    return regionOk && searchOk;
  });

  const channelLinks = wechatLinks.filter((l) => l.channel === 'models');

  const tabs: Array<{ id: OfferFilter; desktop: string; mobile: string }> = [
    { id: 'all', desktop: `全部核验优惠 (${freellmData.offers.length}/${freellmData.stats.totalOffers})`, mobile: '全部' },
    { id: 'api', desktop: '免费 API 额度', mobile: '免费 API' },
    { id: 'china', desktop: '国内直连免费 API', mobile: '国内直连' },
    { id: 'open', desktop: '开源权重模型', mobile: '开源权重' },
    { id: 'coding', desktop: 'AI 编程与免费 IDE', mobile: '编程/IDE' },
  ];

  return (
    <>
      {/* Dark-Tech Summary Banner */}
      <section className="rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant p-4 lg:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 lg:gap-6">
        <div className="flex flex-col gap-2 max-w-2xl">
          <div className="flex items-center gap-2">
            <span
              role="status"
              className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container font-label text-label-md"
            >
              FreeLLM 实测核验 · {freellmData.syncedAt}
            </span>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
              源仓库：xdguo-design/freellm
            </span>
          </div>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
            免费大模型 API、开源权重与国内直连额度总览
          </h1>
          <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
            按新鲜度 35% + 免费价值 30% + 热度 20% 综合排序，每条均提供官方申请入口、API 端点与免登录复制命令。
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 lg:gap-3 shrink-0">
          <div className="p-2.5 lg:p-3.5 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-0.5 lg:gap-1">
            <span className="font-mono text-title-md lg:text-headline-sm text-dark-secondary tabular-nums">
              {freellmData.stats.totalOffers}
            </span>
            <span className="font-label text-label-sm lg:text-label-md text-dark-on-surface-variant">
              免费优惠总数
            </span>
          </div>
          <div className="p-2.5 lg:p-3.5 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-0.5 lg:gap-1">
            <span className="font-mono text-title-md lg:text-headline-sm text-dark-primary tabular-nums">
              {freellmData.stats.totalCuratedModels}
            </span>
            <span className="font-label text-label-sm lg:text-label-md text-dark-on-surface-variant">
              官方核验模型
            </span>
          </div>
          <div className="p-2.5 lg:p-3.5 rounded bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-0.5 lg:gap-1">
            <span className="font-mono text-title-md lg:text-headline-sm text-dark-on-surface tabular-nums">
              ¥0
            </span>
            <span className="font-label text-label-sm lg:text-label-md text-dark-on-surface-variant">
              起步调用成本
            </span>
          </div>
        </div>
      </section>

      {/* Category Filter Tabs */}
      <section aria-label="按类型筛选免费模型" className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="模型类别" className="flex items-center gap-2 overflow-x-auto pb-1">
          {tabs.map((tab) => {
            const active = catFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCatFilter(tab.id)}
                className={`px-3.5 lg:px-4 py-1.5 rounded-full font-label text-label-md whitespace-nowrap transition-colors duration-state-change ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                }`}
              >
                <span className="lg:hidden">{tab.mobile}</span>
                <span className="hidden lg:inline">{tab.desktop}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden lg:inline font-body text-body-sm text-light-on-surface-variant">
          当前匹配 {filteredOffers.length} 条优惠资源 · {filteredCurated.length} 款核验模型
        </span>
      </section>

      {/* Main Real Offers Comparison Table */}
      <section id="section-offers-table" aria-label="FreeLLM 免费资源排行表" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            核验免费模型与 API 额度排行榜
          </h2>
          <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
            offers-ranked.json
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  资源名称 / 服务商
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  免费额度与政策
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  接入条件 / 核验日期
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredOffers.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 px-4 text-center font-body text-body-md text-light-on-surface-variant"
                  >
                    未找到匹配「{searchQuery}」的免费模型优惠，请切换分类或清空搜索词。
                  </td>
                </tr>
              ) : (
                filteredOffers.map((offer) => (
                  <tr
                    key={offer.id}
                    className="hover:bg-light-surface-container-low/60 transition-colors duration-state-change"
                  >
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-title text-title-sm text-light-on-surface">
                          {offer.name}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">
                          {offer.productType}
                        </span>
                      </div>
                      <div className="font-body text-body-sm text-light-on-surface-variant truncate">
                        {offer.provider} {offer.model ? `· ${offer.model}` : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-md">
                      <div className="font-body text-body-sm text-light-on-surface">
                        {offer.freeSummary || offer.why}
                      </div>
                      {offer.validity && (
                        <div className="font-mono text-label-sm text-light-secondary mt-0.5">
                          {offer.validity}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-body text-body-sm text-light-on-surface-variant">
                        {offer.access || offer.availability || '官方注册可用'}
                      </div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant tabular-nums mt-0.5">
                        核验：{offer.lastVerifiedAt || '近期'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {(offer.endpoint || offer.curlExample) && (
                          <CopyButton
                            text={offer.endpoint || offer.curlExample}
                            label="复制端点"
                            icon="content_copy"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary font-label text-label-md"
                          />
                        )}
                        {offer.registerUrl && (
                          <a
                            href={offer.registerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-label-md"
                          >
                            <span>直达</span>
                            <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                              open_in_new
                            </span>
                          </a>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card Stack */}
        <div className="md:hidden flex flex-col gap-3">
          {filteredOffers.map((offer) => (
            <article
              key={offer.id}
              className="p-4 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm flex flex-col gap-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-title text-title-md text-light-on-surface">{offer.name}</h3>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {offer.provider}
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm shrink-0">
                  {offer.productType}
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface">
                {offer.freeSummary || offer.why}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
                <span className="font-mono text-label-sm text-light-on-surface-variant">
                  核验：{offer.lastVerifiedAt || '近期'}
                </span>
                {offer.registerUrl && (
                  <a
                    href={offer.registerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-md text-light-primary"
                  >
                    官方直达 ↗
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Curated Official Models Matrix (models-curated.json) */}
      <section id="section-curated-models" aria-label="官方核验模型参数库" className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            官方核验免费模型参数与端点库 ({filteredCurated.length} 款)
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            models-curated.json
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filteredCurated.map((m) => (
            <article
              key={m.id}
              className="h-full flex flex-col justify-between gap-3 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {m.accessRegion === 'china' ? '国内直连' : m.accessRegion || 'Global'}
                  </span>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                    {m.context ? `${Math.round(Number(m.context) / 1000)}K ctx` : '长上下文'}
                  </span>
                </div>
                <h3 className="font-title text-title-md text-light-on-surface">{m.model}</h3>
                <span className="font-mono text-label-md text-light-on-surface-variant">
                  {m.provider} · {m.rateLimit}
                </span>
                {m.note && (
                  <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-3">
                    {m.note}
                  </p>
                )}
                {m.accessEndpoint && (
                  <div className="px-2.5 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface truncate">
                    {m.accessEndpoint}
                  </div>
                )}
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant gap-2">
                {m.sourceUrl ? (
                  <a
                    href={m.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-label-md text-light-primary hover:underline"
                  >
                    官方文档 ↗
                  </a>
                ) : (
                  <span className="font-mono text-label-sm text-light-on-surface-variant">
                    {m.lastVerifiedAt}
                  </span>
                )}
                {m.accessEndpoint && (
                  <CopyButton
                    text={m.accessEndpoint}
                    label="复制 API"
                    icon="content_copy"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary font-label text-label-md"
                  />
                )}
              </footer>
            </article>
          ))}
        </div>
      </section>

      {/* Channel-Specific WeChat Link Pool */}
      {channelLinks.length > 0 && (
        <WeChatLinkGrid
          title="模型与免费 · 公众号实测文章与视频"
          links={channelLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}
    </>
  );
}
