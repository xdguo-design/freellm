import React from 'react';
import { freellmSyncedData } from '../data/freellmSyncedData';

/**
 * 免费模型板块顶部「今日更新」——Cindy 2026-12-22：「该是哪个板块就放到哪个板块去」
 * 每日头条与 top offers 属于 #models 板块，不放首页画廊门面。
 * 数据全部来自 synced 每日更新（dailyHeadline + offers），不写死文案。
 * 卡片点击在模型页内定位到 offers 表对应渠道，不跳回自己。
 */
export function ModelsDailyUpdate({
  onJumpToOffer,
  onJumpToOffers,
}: {
  onJumpToOffer: (query: string) => void;
  onJumpToOffers: () => void;
}) {
  const headline = freellmSyncedData.dailyHeadline;
  const today = headline?.date || freellmSyncedData.syncedAt;

  const offers = [...freellmSyncedData.offers]
    .filter(
      (o) =>
        o.lastVerifiedAt === today &&
        !(o.badges || []).some((b) => b.includes('已缩减') || b.includes('已取消'))
    )
    .sort((a, b) => (b.rankingScore || 0) - (a.rankingScore || 0))
    .slice(0, 4);

  if (!headline && offers.length === 0) return null;


  return (
    <section
      aria-label="今日免费模型更新"
      className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 text-white shadow-lg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-5 p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-slate-900 opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-slate-900" />
            </span>
            今日更新
          </span>
          <span className="text-sm font-medium tabular-nums text-teal-200">{today}</span>
          <span className="text-xs text-slate-400">免费模型与优惠 · 每日核查官方页更新</span>
          <button
            type="button"
            onClick={onJumpToOffers}
            className="ml-auto inline-flex items-center gap-1 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:bg-teal-100"
          >
            全部免费模型
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>

        <button type="button" onClick={onJumpToOffers} className="group text-left">
          <h2 className="font-headline text-xl font-semibold leading-snug tracking-tight text-balance group-hover:text-teal-100 sm:text-2xl">
            {headline.titleZh}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
            {headline.summaryZh}
          </p>
        </button>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {offers.map((offer) => (
            <button
              key={offer.id}
              type="button"
              onClick={() => onJumpToOffer(offer.provider || offer.name)}
              className="group flex min-w-0 flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.06] p-4 text-left transition-colors hover:border-teal-300/40 hover:bg-white/[0.1]"
            >
              <div className="flex flex-wrap gap-1.5">
                {(offer.badges || []).slice(0, 2).map((badge) => (
                  <span
                    key={badge}
                    className="rounded-full bg-teal-400/15 px-2 py-0.5 text-[11px] font-semibold text-teal-200"
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <span className="text-[15px] font-semibold leading-snug text-white group-hover:text-teal-100">
                {offer.name}
              </span>
              <span className="line-clamp-3 text-[13px] leading-relaxed text-slate-300">
                {offer.freeSummary}
              </span>
              <span className="mt-auto inline-flex items-center gap-1 pt-1 text-xs font-semibold text-amber-300">
                查看额度与入口
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  arrow_outward
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
