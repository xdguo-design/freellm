import React, { useMemo, useState } from 'react';
import freellmData from '../data/freellmSyncedData.json';
import { IMAGES } from '../data/portalData';
import { VpsRouteCanvas } from '../components/InteractiveCanvases';
import { CopyButton, ResilientImage } from '../components/PortalUI';
import { WeChatLinkGrid } from '../components/WeChatLinkGrid';
import { isSafeExternalUrl, type WeChatLinkEntry } from '../lib/firebase';

const ROUTE_TEXT: Record<'tokyo' | 'sg' | 'lax', string> = {
  tokyo: '当前选中：Tokyo CN2 GIA · 晚高峰 RTT 38ms · 丢包 0.1%',
  sg: '当前选中：Singapore BGP · 晚高峰 RTT 52ms · 丢包 0.3%',
  lax: '当前选中：US-West AS9929 · 晚高峰 RTT 142ms · 直连北美 API',
};

const VPS_CARDS = [
  {
    id: 'vps-tokyo',
    image: IMAGES.vpsNetwork,
    alt: '东京 CN2 GIA 轻量节点',
    fallback: 'Tokyo CN2 GIA',
    badge: '亚太优化',
    badgeClass: 'bg-light-secondary-container text-light-on-secondary-container',
    spec: '38ms · 2C4G',
    title: '东京 CN2 GIA 轻量 AI 节点',
    desc: '三网直连 CN2 GIA，晚高峰丢包 0.1%，4GB 内存可常驻 API 聚合网关与 SQLite-vec。',
    price: '$29.9 / 年',
    btnText: '展开评测摘要',
  },
  {
    id: 'vps-arm64',
    image: IMAGES.agentHub,
    alt: 'RK3588 与 N100 边缘推理软路由',
    fallback: 'RK3588 / N100 Edge',
    badge: '边缘硬件',
    badgeClass: 'bg-light-surface-variant text-light-on-surface-variant',
    spec: '10Gbps · 11W',
    title: 'RK3588 / N100 边缘推理软路由',
    desc: '家用/工作室 7×24 小时本地向量库 + Tailscale 组网神器，静音无风扇满载仅 11W。',
    price: '¥380 整机',
    btnText: '展开硬件摘要',
  },
  {
    id: 'vps-lax',
    image: IMAGES.mcpGit,
    alt: '美西 AS9929 大带宽 GPU/MCP 中转节点',
    fallback: 'US-West AS9929',
    badge: '限时 7 折',
    badgeClass: 'bg-light-tertiary-container text-light-on-tertiary-container',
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

function verdictLabel(verdict: string): { label: string; style: string } {
  if (verdict === 'reachable' || verdict === 'ok') {
    return {
      label: '直连可用',
      style: 'bg-light-secondary-container text-light-on-secondary-container',
    };
  }
  if (verdict === 'needs_key') {
    return {
      label: '直连通畅 (需 Key)',
      style: 'bg-light-secondary-container/70 text-light-on-secondary-container',
    };
  }
  return {
    label: verdict || '待复测',
    style: 'bg-light-surface-variant text-light-on-surface-variant',
  };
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
  onOpenPoolManager: () => void;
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

  const channelWechatLinks = wechatLinks.filter((l) => l.channel === 'vps');

  return (
    <>
      {/* Interactive Dark-Tech Global Route & Latency Topology Hero */}
      <section
        id="section-route-lab"
        aria-label="全球 AI 网关路由与延迟拓扑"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch scroll-mt-24"
      >
        {/* Left Animated Network Routing Canvas (7 cols) */}
        <article className="lg:col-span-7 relative flex flex-col justify-between rounded-md bg-dark-surface-container-lowest text-dark-on-surface border border-dark-primary/40 shadow-lg overflow-hidden min-h-[380px] lg:min-h-[440px]">
          <VpsRouteCanvas activeRoute={activeRoute} />
          <div className="relative z-10 p-5 lg:p-6 flex flex-col justify-between gap-5 flex-1 pointer-events-none">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  role="status"
                  className="inline-flex items-center shrink-0 px-2.5 py-0.5 rounded-full bg-dark-secondary-container text-dark-on-secondary-container whitespace-nowrap"
                >
                  <span className="font-label text-label-md whitespace-nowrap">真实端点延迟实测</span>
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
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
                      className={`px-2.5 py-1 rounded font-label text-label-md transition-colors duration-state-change ${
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

            <div className="flex flex-col gap-3 my-auto max-w-sm">
              <span className="font-mono text-mono-sm text-dark-secondary">
                API RTT BENCHMARK × VPS × AI GATEWAY
              </span>
              <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-on-surface text-balance">
                VPS 与 AI 网络：20 家模型 API 延迟实测与中转方案
              </h1>
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                同步自 freellm.top 的大陆直连 RTT 基准测试，配合低延迟 VPS 网关与边缘硬件，稳定挂载多模型免费端点。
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

        {/* Right Quick Deploy & Latency Probe Panel (5 cols) */}
        <aside
          aria-label="AI 网关一键部署脚本"
          className="lg:col-span-5 flex flex-col justify-between rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm p-6 gap-4"
        >
          <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
            <h2 className="font-headline text-headline-sm text-light-on-surface">
              自部署 AI 网关速查
            </h2>
            <span className="font-mono text-mono-sm text-light-secondary">Docker · WireGuard</span>
          </div>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setActiveRoute('tokyo')}
              className={`p-3 rounded border flex items-center justify-between text-left transition-colors ${
                activeRoute === 'tokyo'
                  ? 'bg-light-surface-container border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <span className="font-title text-title-sm text-light-on-surface">
                1. 东京 CN2 GIA (华东/华南首选)
              </span>
              <span className="font-mono text-mono-sm text-light-secondary tabular-nums">38ms</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('sg')}
              className={`p-3 rounded border flex items-center justify-between text-left transition-colors ${
                activeRoute === 'sg'
                  ? 'bg-light-surface-container border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <span className="font-title text-title-sm text-light-on-surface">
                2. 新加坡 BGP (东南亚/多模型中转)
              </span>
              <span className="font-mono text-mono-sm text-light-primary tabular-nums">52ms</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('lax')}
              className={`p-3 rounded border flex items-center justify-between text-left transition-colors ${
                activeRoute === 'lax'
                  ? 'bg-light-surface-container border-light-primary'
                  : 'bg-light-surface-container-low border-light-outline-variant hover:border-light-primary/60'
              }`}
            >
              <span className="font-title text-title-sm text-light-on-surface">
                3. 美西 AS9929 (直连北美 API 零中转)
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                142ms
              </span>
            </button>
          </div>

          <pre className="p-3.5 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-mono-sm overflow-x-auto leading-relaxed">
{`# 一键启动多模型聚合网关 + Tailscale 子网路由
docker compose up -d vps-ai-gateway
tailscale up --advertise-routes=10.10.0.0/24`}
          </pre>

          <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant">
            <span className="font-body text-body-sm text-light-on-surface-variant">
              当前二级栏目：{activeSubMenu || 'endpoint-latency'}
            </span>
            <button
              type="button"
              onClick={() => onOpenBrief('gateway-guide')}
              className="font-label text-label-md text-light-primary hover:underline"
            >
              查看组网要点
            </button>
          </div>
        </aside>
      </section>

      {/* Section 1: Real 20 Official API Endpoint RTT Benchmarks */}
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
                  className={`px-3 py-1 rounded-full font-label text-label-md transition-colors ${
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

        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  服务商
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  官方 API 探测端点
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  免费模型数
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant">
                  连通结论
                </th>
                <th className="py-3 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  往返延迟 (RTT)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredProviders.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 px-4 text-center font-body text-body-sm text-light-on-surface-variant"
                  >
                    未找到匹配的 API 端点实测记录。
                  </td>
                </tr>
              ) : (
                filteredProviders.map((item) => {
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
                        <div className="font-title text-title-sm text-light-on-surface">
                          {item.provider}
                        </div>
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
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${v.style}`}
                        >
                          {v.label}
                        </span>
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-mono text-mono-md font-semibold tabular-nums ${msColor}`}
                      >
                        {msVal !== null ? `${msVal} ms` : '超时/不可达'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Channel-specific WeChat Official Account Link Pool */}
      <WeChatLinkGrid
        title="公众号 · VPS 测评与网关配置链接"
        subtitle="存放在公众号池子里的线路测速截图、组网文章与视频演示"
        links={channelWechatLinks}
        searchQuery={searchQuery}
        onOpenPoolManager={onOpenPoolManager}
        emptyHint="当前「VPS 网络」频道暂无新增的公众号自定义链接"
      />

      {/* Section 2: VPS & Edge Hardware Cards + Benchmark Matrix */}
      <section
        id="section-vps-hardware"
        aria-label="精选 VPS 节点与边缘网络设备"
        className="flex flex-col gap-5 scroll-mt-24"
      >
        <div className="flex items-baseline justify-between border-b border-light-outline-variant pb-2">
          <h2 className="font-headline text-headline-sm lg:text-headline-md text-light-on-surface">
            高性价比 VPS 与边缘网络硬件评测
          </h2>
          <span className="hidden sm:inline font-label text-label-md text-light-primary">
            含晚高峰丢包率与功耗实测
          </span>
        </div>

        {filteredCards.length === 0 ? (
          <div className="p-6 rounded-md bg-light-surface-container-lowest border border-light-outline-variant text-center font-body text-body-md text-light-on-surface-variant">
            未找到匹配「{searchQuery}」的 VPS 节点或硬件方案。
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {filteredCards.map((card) => (
              <article
                key={card.id}
                className="h-full flex flex-col justify-between gap-4 p-5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm"
              >
                <div className="flex flex-col gap-3">
                  <ResilientImage
                    src={card.image}
                    alt={card.alt}
                    fallbackLabel={card.fallback}
                    className="w-full h-36 object-cover rounded border border-light-outline-variant"
                  />
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${card.badgeClass}`}
                    >
                      {card.badge}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {card.spec}
                    </span>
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
                    {card.btnText}
                  </button>
                </footer>
              </article>
            ))}
          </div>
        )}

        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low">
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  节点 / 设备
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  线路 / 芯片
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  规格与带宽
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant">
                  晚高峰延迟
                </th>
                <th className="py-3.5 px-4 font-label text-label-md text-light-on-surface-variant text-right">
                  参考价格
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant">
              {filteredRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 px-4 text-center font-body text-body-sm text-light-on-surface-variant"
                  >
                    暂无匹配的线路参数记录。
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => (
                  <tr key={row.node} className="hover:bg-light-surface-container-low/60">
                    <td className="py-3.5 px-4 font-title text-title-sm text-light-on-surface">
                      {row.node}
                    </td>
                    <td className={`py-3.5 px-4 font-mono text-mono-sm ${row.lineColor}`}>
                      {row.line}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-mono-sm text-light-on-surface-variant">
                      {row.spec}
                    </td>
                    <td
                      className={`py-3.5 px-4 font-mono text-mono-sm tabular-nums ${row.rttColor}`}
                    >
                      {row.rtt}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono text-mono-sm text-light-primary tabular-nums">
                      {row.price}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
