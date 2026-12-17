import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { VpsRouteCanvas } from '../components/InteractiveCanvases';
import { CopyButton } from '../components/PortalUI';
import { EditorialCover } from '../components/EditorialCover';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { AdSenseSlot } from '../components/AdSenseSlot';
import { GeoSummaryBand } from '../components/GeoSummaryBand';
import { assignUniqueCovers, BESPOKE_IMAGES } from '../utils/mediaRegistry';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

const ROUTE_TEXT: Record<'tokyo' | 'sg' | 'lax', string> = {
  tokyo: '当前选中：Tokyo CN2 GIA · 晚高峰 RTT 38ms · 丢包 0.1%',
  sg: '当前选中：Singapore BGP · 晚高峰 RTT 52ms · 丢包 0.3%',
  lax: '当前选中：US-West AS9929 · 晚高峰 RTT 142ms · 直连北美 API',
};

const VPS_CARDS = [
  {
    id: 'vps-tokyo',
    badge: '亚太优化',
    spec: '38ms · 2C4G',
    title: '东京 CN2 GIA 轻量 AI 节点',
    desc: '三网直连 CN2 GIA，晚高峰丢包 0.1%，4GB 内存可常驻 API 聚合网关与 SQLite-vec。',
    price: '$29.9 / 年',
    btnText: '展开评测摘要',
  },
  {
    id: 'vps-arm64',
    badge: '边缘硬件',
    spec: '10Gbps · 11W',
    title: 'RK3588 / N100 边缘推理软路由',
    desc: '家用/工作室 7×24 小时本地向量库 + Tailscale 组网神器，静音无风扇满载仅 11W。',
    price: '¥380 整机',
    btnText: '展开硬件摘要',
  },
  {
    id: 'vps-lax',
    badge: '北美直连',
    spec: '142ms · 4C8G',
    title: '美西 AS9929 大内存计算节点',
    desc: '直连 OpenAI / Anthropic / Google 官方端点零中转，8GB 内存适合部署 OpenHands 沙箱。',
    price: '$39.0 / 年',
    btnText: '展开评测摘要',
  },
];

const VPS_ROWS = [
  {
    node: '东京轻量节点 A',
    line: '三网 CN2 GIA',
    lineColor: 'text-light-secondary',
    spec: '2 vCPU · 4GB · 500Mbps',
    rtt: '38ms (0.1% 丢包)',
    rttColor: 'text-light-secondary',
    price: '$29.9 / 年',
  },
  {
    node: '新加坡 BGP 节点',
    line: '直连 BGP 优化',
    lineColor: 'text-light-primary',
    spec: '2 vCPU · 4GB · 1Gbps',
    rtt: '52ms (0.3% 丢包)',
    rttColor: 'text-light-primary',
    price: '$34.0 / 年',
  },
  {
    node: '美西大内存节点',
    line: '联通 AS9929',
    lineColor: 'text-light-on-surface-variant',
    spec: '4 vCPU · 8GB · 1Gbps',
    rtt: '142ms (0.2% 丢包)',
    rttColor: 'text-light-on-surface-variant',
    price: '$39.0 / 年',
  },
  {
    node: 'ARM64 边缘软路由',
    line: 'RK3588 / 6TOPS NPU',
    lineColor: 'text-light-secondary',
    spec: '8 核 · 8GB · 双 2.5G 网口',
    rtt: '< 1ms (局域网)',
    rttColor: 'text-light-secondary',
    price: '¥380 整机',
  },
];

function verdictLabel(verdict: string): { label: string; colorClass: string } {
  if (verdict === 'reachable' || verdict === 'ok') {
    return { label: '直连可用', colorClass: 'text-light-secondary' };
  }
  if (verdict === 'needs_key') {
    return { label: '直连通畅 (需 Key)', colorClass: 'text-light-primary' };
  }
  return { label: verdict || '待复测', colorClass: 'text-light-on-surface-variant' };
}

export function VpsView({
  searchQuery,
  activeSubMenu,
  onOpenBrief,
  wechatLinks,
  onOpenPoolManager,
}: {
  searchQuery: string;
  activeSubMenu: string;
  onOpenBrief: (id: string) => void;
  wechatLinks: WeChatLinkEntry[];
  onOpenPoolManager?: () => void;
}) {
  const [activeRoute, setActiveRoute] = useState<'tokyo' | 'sg' | 'lax'>('tokyo');
  const [latencyFilter, setLatencyFilter] = useState<'all' | 'fast' | 'medium'>('all');

  const q = searchQuery.trim().toLowerCase();
  const matches = (txt: string) => !q || txt.toLowerCase().includes(q);

  const sortedProviders = useMemo(() => {
    const list = [...(freellmData.latency?.providers || [])];
    return list.sort((a, b) => (a.ms ?? 99999) - (b.ms ?? 99999));
  }, []);

  const filteredProviders = sortedProviders.filter((p) => {
    const ms = typeof p.ms === 'number' ? p.ms : 99999;
    const speedOk =
      latencyFilter === 'all' ||
      (latencyFilter === 'fast' && ms <= 250) ||
      (latencyFilter === 'medium' && ms > 250);
    const searchOk = matches(`${p.provider} ${p.endpoint} ${p.verdict} ${p.status}`);
    return speedOk && searchOk;
  });

  const filteredCards = VPS_CARDS.filter((c) =>
    matches(`${c.title} ${c.desc} ${c.badge} ${c.spec} ${c.price}`)
  );
  const filteredRows = VPS_ROWS.filter((r) =>
    matches(`${r.node} ${r.line} ${r.spec} ${r.rtt} ${r.price}`)
  );

  // Guaranteed unique covers across all 3 VPS / Hardware cards
  const vpsCoverMap = useMemo(
    () =>
      assignUniqueCovers(
        VPS_CARDS.map((c) => ({
          id: c.id,
          title: c.title,
          categoryLabel: c.badge,
        })),
        {
          'vps-arm64': BESPOKE_IMAGES.vpsGateway,
        }
      ),
    []
  );

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'vps');

  return (
    <>
      {/* Interactive Dark-Tech Global Route & Latency Topology Hero */}
      <section
        id="section-route-lab"
        aria-label="全球 AI 网关路由与延迟拓扑"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 overflow-hidden min-h-[380px] lg:min-h-[430px]">
          <VpsRouteCanvas activeRoute={activeRoute} />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-5 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-mono text-mono-sm text-dark-secondary tabular-nums">
                <span>真实端点延迟实测</span>
                <span aria-hidden="true">·</span>
                <span className="text-dark-on-surface-variant">
                  {sortedProviders.length} 家官方 API · {freellmData.latency?.checkedAt}
                </span>
              </div>
              <div className="flex items-center gap-1.5 pointer-events-auto">
                {(
                  [
                    { id: 'tokyo', label: '东京 CN2' },
                    { id: 'sg', label: '新加坡' },
                    { id: 'lax', label: '美西 9929' },
                  ] as const
                ).map((route) => {
                  const active = activeRoute === route.id;
                  return (
                    <button
                      key={route.id}
                      type="button"
                      onClick={() => setActiveRoute(route.id)}
                      className={`px-2.5 py-1 rounded font-label text-label-md transition-colors ${
                        active
                          ? 'bg-dark-primary text-dark-on-primary'
                          : 'bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface'
                      }`}
                    >
                      {route.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 my-auto max-w-md">
              <span className="font-mono text-mono-sm text-dark-secondary">
                API RTT BENCHMARK · VPS · AI GATEWAY
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                VPS 与 AI 网络：20 家模型 API 延迟实测与中转方案
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                稳定出口既决定 API 延迟，也直接影响 Gemini 等国际账号风控概率。下方提供 20 家端点大陆直连 RTT 实测与轻量网关方案。
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dark-outline-variant pointer-events-auto">
              <span className="font-mono text-mono-sm text-dark-secondary tabular-nums">
                {ROUTE_TEXT[activeRoute]}
              </span>
              <CopyButton
                text="docker compose up -d vps-ai-gateway"
                label="复制一键网关脚本"
                copiedLabel="已复制脚本"
                icon="content_copy"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-dark-secondary text-dark-on-secondary font-label text-label-md hover:opacity-90"
              />
            </div>
          </div>
        </article>

        {/* Right Quick Deploy Panel */}
        <aside
          aria-label="AI 网关一键部署脚本"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-6 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              自部署 AI 网关速查
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary">Docker · WireGuard</span>
          </div>

          <div className="flex flex-col gap-2.5">
            {(
              [
                { id: 'tokyo' as const, label: '1. 东京 CN2 GIA (华东/华南首选)', ms: '38ms' },
                { id: 'sg' as const, label: '2. 新加坡 BGP (东南亚/多模型中转)', ms: '52ms' },
                { id: 'lax' as const, label: '3. 美西 AS9929 (直连北美 API 零中转)', ms: '142ms' },
              ]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveRoute(item.id)}
                className={`p-3 rounded border flex items-center justify-between text-left transition-colors ${
                  activeRoute === item.id
                    ? 'bg-light-surface-container border-light-primary'
                    : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
                }`}
              >
                <span className="font-title text-title-sm text-light-on-surface">{item.label}</span>
                <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                  {item.ms}
                </span>
              </button>
            ))}
          </div>

          <pre className="p-3.5 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
{`# 一键启动多模型聚合网关 + Tailscale 子网路由
docker compose up -d vps-ai-gateway
tailscale up --advertise-routes=10.10.0.0/24`}
          </pre>

          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              当前焦点：{activeSubMenu || 'endpoint-latency'}
            </span>
            <button
              type="button"
              onClick={() => onOpenBrief('gateway-guide')}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              查看组网要点 →
            </button>
          </div>
        </aside>
      </section>

      {/* Section 1: 20 Official API Endpoint RTT Benchmarks */}
      <section
        id="section-endpoint-latency"
        aria-label="20 家模型服务商 API 端点直连延迟实测"
        className="flex flex-col gap-4 scroll-mt-24"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
              模型 API 网关大陆直连延迟实测 ({filteredProviders.length}/{sortedProviders.length})
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              测试环境：{freellmData.latency?.vantage} · {freellmData.latency?.note}
            </p>
          </div>
          <div className="flex items-center gap-1.5" role="tablist" aria-label="延迟区间筛选">
            {(
              [
                { id: 'all', label: '全部端点' },
                { id: 'fast', label: '极速 ≤ 250ms' },
                { id: 'medium', label: '> 250ms' },
              ] as const
            ).map((tab) => {
              const active = latencyFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setLatencyFilter(tab.id)}
                  className={`px-3 py-1 rounded font-label text-label-md transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">服务商</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">官方 API 探测端点</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">免费模型数</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">连通结论</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">往返延迟 (RTT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredProviders.map((item) => {
                const v = verdictLabel(item.verdict);
                const msVal = typeof item.ms === 'number' ? item.ms : null;
                const msColor =
                  msVal === null
                    ? 'text-light-error'
                    : msVal <= 150
                    ? 'text-light-secondary'
                    : msVal <= 350
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant';
                const endpointOrigin = isSafeExternalUrl(item.endpoint) ? item.endpoint : '';
                return (
                  <tr key={item.providerId} className="hover:bg-light-surface-container-low/60">
                    <td className="py-3 px-4">
                      <div className="font-title text-title-sm text-light-on-surface">{item.provider}</div>
                      <div className="font-mono text-label-sm text-light-on-surface-variant">
                        HTTP {item.status ?? '—'} · {item.checkedAt}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2 max-w-md">
                        <code className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                          {item.endpoint}
                        </code>
                        {endpointOrigin && (
                          <CopyButton
                            text={endpointOrigin}
                            label="复制"
                            icon="content_copy"
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-label text-label-sm shrink-0 hover:border-light-primary"
                          />
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {item.modelCount} 款
                    </td>
                    <td className={`py-3 px-4 font-label text-label-sm ${v.colorClass}`}>
                      {v.label}
                    </td>
                    <td
                      className={`py-3 px-4 text-right font-mono text-mono-md font-semibold tabular-nums ${msColor}`}
                    >
                      {msVal !== null ? `${msVal} ms` : '超时/不可达'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <AdSenseSlot placement="feed" />

      {/* Section 2: VPS & Edge Hardware Cards (Guaranteed Non-Repeating Covers) */}
      <section
        id="section-vps-hardware"
        aria-label="精选 VPS 节点与边缘网络设备"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            高性价比 VPS 与边缘网络硬件评测
          </h2>
          <span className="hidden sm:inline font-mono text-label-sm text-light-secondary">
            含晚高峰丢包率与功耗实测
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {filteredCards.map((card) => (
            <article
              key={card.id}
              className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant"
            >
              <div className="flex flex-col gap-3">
                <div className="overflow-hidden rounded border border-light-outline-variant">
                  <EditorialCover
                    cover={vpsCoverMap.get(card.id)!}
                    alt={card.title}
                    className="w-full h-36 object-cover"
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-label-sm">
                  <span className="text-light-secondary font-semibold">{card.badge}</span>
                  <span className="text-light-on-surface-variant tabular-nums">{card.spec}</span>
                </div>
                <h3 className="font-title text-title-lg text-light-on-surface">{card.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{card.desc}</p>
              </div>
              <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant">
                <span className="font-mono text-mono-md text-light-primary tabular-nums">
                  {card.price}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenBrief(card.id)}
                  className="font-label text-label-md text-light-primary hover:underline"
                >
                  {card.btnText} →
                </button>
              </footer>
            </article>
          ))}
        </div>

        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">节点 / 设备</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">线路 / 芯片</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">规格与带宽</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">晚高峰延迟</th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">参考价格</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredRows.map((row) => (
                <tr key={row.node} className="hover:bg-light-surface-container-low/60">
                  <td className="py-3 px-4 font-title text-title-sm text-light-on-surface">{row.node}</td>
                  <td className={`py-3 px-4 font-mono text-mono-sm ${row.lineColor}`}>{row.line}</td>
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{row.spec}</td>
                  <td className={`py-3 px-4 font-mono text-mono-sm tabular-nums ${row.rttColor}`}>{row.rtt}</td>
                  <td className="py-3 px-4 text-right font-mono text-mono-sm text-light-primary tabular-nums">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {channelWechatLinks.length > 0 && (
        <WeChatLinkGrid
          title="我的公众号 · VPS 测评与网关配置"
          links={channelWechatLinks}
          searchQuery={searchQuery}
          onOpenPoolManager={onOpenPoolManager}
        />
      )}

      <GeoSummaryBand page="vps" />
    </>
  );
}
